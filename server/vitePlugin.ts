import type { IncomingMessage, ServerResponse } from 'node:http'
import { Readable } from 'node:stream'
import type { ReadableStream as NodeStream } from 'node:stream/web'
import { loadEnv, type Connect, type Plugin } from 'vite'
import { handleAsk } from './handler.js'

/** Runs the same function at /api/ask during development and preview, with the key from .env.local. */
export function askApi(): Plugin {
  const answer = async (req: IncomingMessage, res: ServerResponse) => {
    if (req.method !== 'POST') {
      res.writeHead(405).end()
      return
    }
    const chunks: Buffer[] = []
    for await (const chunk of req) chunks.push(chunk as Buffer)
    const site = req.headers['sec-fetch-site']
    const response = await handleAsk(
      new Request('http://localhost/api/ask', { method: 'POST', body: Buffer.concat(chunks).toString('utf8'), headers: typeof site === 'string' ? { 'sec-fetch-site': site } : {} }),
    )
    res.writeHead(response.status, Object.fromEntries(response.headers))
    if (!response.body) {
      res.end()
      return
    }
    const body = Readable.fromWeb(response.body as NodeStream)
    res.on('close', () => body.destroy())
    body.on('error', () => res.end())
    body.pipe(res)
  }
  const attach = (middlewares: Connect.Server) => {
    middlewares.use('/api/ask', (req, res) => void answer(req, res))
  }
  return {
    name: 'ask-api',
    config(_, { mode }) {
      const key = loadEnv(mode, process.cwd(), 'GEMINI_').GEMINI_API_KEY
      if (key) process.env.GEMINI_API_KEY ??= key
    },
    configureServer: ({ middlewares }) => attach(middlewares),
    configurePreviewServer: ({ middlewares }) => attach(middlewares),
  }
}
