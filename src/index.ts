import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";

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

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main().catch((error) => {
  console.error("Erro ao iniciar servidor:", error);
  process.exit(1);
});
