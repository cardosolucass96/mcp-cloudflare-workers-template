# MCP TypeScript Template

Template profissional para desenvolvimento de servidores MCP (Model Context Protocol) com TypeScript, Inspector e suporte para Cloudflare Workers.

## 🚀 Início Rápido

### Instalação

```bash
npm install
```

### Desenvolvimento com Inspector

```bash
npm run dev
```

Este comando:
1. ✅ Compila o TypeScript automaticamente
2. ✅ Inicia o servidor MCP
3. ✅ Abre o Inspector
4. ✅ Abre o navegador e conecta automaticamente

O Inspector abrirá no navegador, permitindo testar suas ferramentas MCP em tempo real.

## 📁 Estrutura do Projeto

```
mcp-typescript-template/
├── src/
│   ├── index.ts          # Servidor MCP via stdio (para Inspector)
│   └── worker.ts         # Versão Cloudflare Workers
├── dist/                 # Código compilado (gerado)
## 🔧 Comandos Disponíveis

| Comando | Descrição |
|---------|-----------|
| `npm run dev` | **Desenvolvimento completo** - Compila, inicia servidor e abre Inspector |
| `npm run build` | Compila o código TypeScript |
| `npm run inspector` | Abre o Inspector (mesmo que `npm run dev`) |
| `npm run cf:dev` | Testa localmente com Cloudflare Workers |
| `npm run cf:deploy` | Deploy para Cloudflare Workers |
| Comando | Descrição |
|---------|-----------|
| `npm run build` | Compila o código TypeScript |
| `npm run inspector` | Abre o Inspector para debug local |
| `npm run cf:dev` | Testa localmente com Cloudflare Workers |
| `npm run cf:deploy` | Deploy para Cloudflare Workers |

## 🛠️ Desenvolvimento

### 1. Adicionar Novas Ferramentas

Edite `src/index.ts` e `src/worker.ts`:

```typescript
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      {
        name: "sua_ferramenta",
        description: "Descrição da sua ferramenta",
        inputSchema: {
          type: "object",
          properties: {
            // Defina os parâmetros aqui
          },
          required: ["campo_obrigatorio"],
        },
      },
    ],
  };
});
```

### 2. Implementar Lógica das Ferramentas

```typescript
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  switch (name) {
    case "sua_ferramenta":
      return {
        content: [
          {
            type: "text",
            text: `Resultado: ${(args as any).parametro}`,
          },
        ],
      };
  }
});
```
### 3. Testar com Inspector

```bash
npm run dev
```

O Inspector permite:
- ✅ Testar ferramentas em tempo real
- ✅ Ver mensagens JSON entre cliente/servidor
- ✅ Debug de requisições e respostas
- ✅ Validar schemas de entrada/saída

**Tudo abre automaticamente!** Compile, servidor e navegador.
- ✅ Validar schemas de entrada/saída

## ☁️ Deploy para Cloudflare Workers

### 1. Login na Cloudflare

```bash
npx wrangler login
```

### 2. Testar Localmente

```bash
npm run cf:dev
```

### 3. Deploy

```bash
npm run cf:deploy
```

Sua aplicação estará disponível em:
```
https://mcp-typescript-template.<seu-usuario>.workers.dev
```

## 📋 Diferenças: Local vs Cloudflare

| Recurso | Local (index.ts) | Cloudflare (worker.ts) |
|---------|------------------|------------------------|
| Inspector | ✅ Funciona | ❌ Não disponível |
| Transport | stdio | HTTP |
| Debug | Completo | Via logs |
| Deploy | - | Global CDN |

## 🔌 Integração com Aplicações

### Via Stdio (Local)

```typescript
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

const transport = new StdioClientTransport({
  command: "node",
  args: ["dist/index.js"],
});

const client = new Client(
  { name: "my-client", version: "1.0.0" },
  { capabilities: {} }
);

await client.connect(transport);
```

### Via HTTP (Cloudflare)

```bash
curl -X POST https://your-worker.workers.dev/tools/echo \
  -H "Content-Type: application/json" \
  -d '{"message": "Hello MCP!"}'
```

## 📚 Recursos

- [MCP Documentation](https://modelcontextprotocol.io)
- [MCP SDK TypeScript](https://github.com/modelcontextprotocol/typescript-sdk)
- [Cloudflare Workers](https://workers.cloudflare.com)

## 🤝 Contribuindo

1. Fork este template
2. Crie sua feature branch
3. Commit suas mudanças
4. Push para a branch
5. Abra um Pull Request

## 📄 Licença
---

**Pronto para começar?** Execute `npm run dev` e comece a desenvolver! 🚀
---

**Pronto para começar?** Execute `npm run inspector` e comece a desenvolver! 🚀
