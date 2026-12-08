/**
 * GET /api/link-preview?url=… → { name, imageUrl, price, currency, site }
 *
 * Função de servidor para o site publicado (Vercel). É a mesma rota que o
 * `yarn dev` atende pelo vite.config.ts, e as duas usam server/linkPreview.ts:
 * ./_lib/linkPreview.js é gerado a partir dele por `yarn build:api`.
 */
import { LinkPreviewError, fetchLinkPreview } from './_lib/linkPreview.js'

export default async function handler(req, res) {
  const send = (status, body) => {
    res.statusCode = status
    res.setHeader('Content-Type', 'application/json; charset=utf-8')
    res.setHeader('Cache-Control', 'no-store')
    res.end(JSON.stringify(body))
  }

  if (req.method !== 'GET') return send(405, { error: 'Método não permitido.' })

  const target = new URL(req.url ?? '/', 'http://localhost').searchParams.get('url')
  if (!target) return send(400, { error: 'Informe o link do produto.' })

  try {
    send(200, await fetchLinkPreview(target))
  } catch (err) {
    if (err instanceof LinkPreviewError) return send(err.status, { error: err.message })
    console.error('[link-preview]', err)
    send(500, { error: 'Não conseguimos ler esta página.' })
  }
}
