import type { IncomingMessage, ServerResponse } from "node:http";
import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import { LinkPreviewError, fetchLinkPreview } from "./server/linkPreview.ts";

/**
 * GET /api/link-preview?url=… → { name, imageUrl, price, currency, site }
 *
 * Funciona em `npm run dev` e `npm run preview`. Em uma hospedagem só de
 * arquivos estáticos, publique a mesma função (server/linkPreview.ts) como
 * rota de API ou função serverless neste mesmo caminho.
 */
function linkPreviewApi(): Plugin {
  async function handler(req: IncomingMessage, res: ServerResponse) {
    const send = (status: number, body: unknown) => {
      res.statusCode = status;
      res.setHeader("Content-Type", "application/json; charset=utf-8");
      res.setHeader("Cache-Control", "no-store");
      res.end(JSON.stringify(body));
    };

    if (req.method !== "GET")
      return send(405, { error: "Método não permitido." });

    const target = new URL(req.url ?? "/", "http://localhost").searchParams.get(
      "url",
    );
    if (!target) return send(400, { error: "Informe o link do produto." });

    try {
      send(200, await fetchLinkPreview(target));
    } catch (err) {
      if (err instanceof LinkPreviewError)
        return send(err.status, { error: err.message });
      console.error("[link-preview]", err);
      send(500, { error: "Não conseguimos ler esta página." });
    }
  }

  return {
    name: "link-preview-api",
    configureServer(server) {
      server.middlewares.use("/api/link-preview", handler);
    },
    configurePreviewServer(server) {
      server.middlewares.use("/api/link-preview", handler);
    },
  };
}

export default defineConfig({
  plugins: [react(), linkPreviewApi()],
  server: { port: 5173 },
});
