// Cloudflare Worker version
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";

/**
 * Servidor MCP para Cloudflare Workers
 * 
 * Esta versão usa HTTP em vez de stdio.
 * Mantenha as ferramentas sincronizadas com src/index.ts
 */

const server = new Server(
  {
    name: "mcp-cloudflare-workers-template",
    version: "1.0.0",
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

// Registrar ferramentas
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      {
        name: "echo",
        description: "Retorna o texto enviado como entrada",
        inputSchema: {
          type: "object",
          properties: {
            message: {
              type: "string",
              description: "Mensagem para ecoar",
            },
          },
          required: ["message"],
        },
      },
      {
        name: "get_time",
        description: "Retorna a data e hora atual",
        inputSchema: {
          type: "object",
          properties: {},
        },
      },
    ],
  };
});

// Implementar ferramentas
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  switch (name) {
    case "echo":
      return {
        content: [
          {
            type: "text",
            text: `Echo: ${(args as any).message}`,
          },
        ],
      };

    case "get_time":
      return {
        content: [
          {
            type: "text",
            text: `Hora atual: ${new Date().toISOString()}`,
          },
        ],
      };

    default:
      throw new Error(`Ferramenta desconhecida: ${name}`);
  }
});

export default {
  async fetch(request: Request): Promise<Response> {
    const url = new URL(request.url);

    // CORS headers
    const corsHeaders = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    };

    if (request.method === "OPTIONS") {
      return new Response(null, { headers: corsHeaders });
    }

    // Health check
    if (url.pathname === "/health") {
      return new Response(
        JSON.stringify({ status: "ok", timestamp: new Date().toISOString() }),
        {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    // SSE endpoint para streaming
    if (url.pathname === "/sse") {
      const encoder = new TextEncoder();
      let intervalId: number;

      const stream = new ReadableStream({
        start(controller) {
          // Mensagem inicial
          const initialData = JSON.stringify({
            type: "connected",
            message: "Conexão estabelecida",
          });
          controller.enqueue(encoder.encode(`data: ${initialData}\n\n`));

          // Enviar atualizações periódicas
          intervalId = setInterval(() => {
            const data = JSON.stringify({
              type: "update",
              timestamp: new Date().toISOString(),
              message: "Atualização do servidor",
            });
            controller.enqueue(encoder.encode(`data: ${data}\n\n`));
          }, 5000) as unknown as number;
        },
        cancel() {
          if (intervalId) {
            clearInterval(intervalId);
          }
        },
      });

      return new Response(stream, {
        headers: {
          ...corsHeaders,
          "Content-Type": "text/event-stream",
          "Cache-Control": "no-cache",
          "Connection": "keep-alive",
        },
      });
    }

    // Endpoint para chamar ferramentas
    if (url.pathname.startsWith("/tools/") && request.method === "POST") {
      const toolName = url.pathname.split("/tools/")[1];
      const args = await request.json();

      try {
        const result = await server.request(
          {
            method: "tools/call",
            params: {
              name: toolName,
              arguments: args,
            },
          },
          CallToolRequestSchema
        );

        return new Response(JSON.stringify(result), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      } catch (error: any) {
        return new Response(JSON.stringify({ error: error.message }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
    }

    return new Response("Not Found", { status: 404, headers: corsHeaders });
  },
};
