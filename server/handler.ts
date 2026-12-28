import { LIMITS, readRequest, type FailReason, type StreamEvent } from '../src/ai/contract.js'
import { askGemini } from './gemini.js'

/** POST /api/ask. The only place that sees the API key. */

const PER_MINUTE = 10
const PER_DAY = 150
const DAY = 86_400_000
const visits = new Map<string, number[]>()

/** Counts per address, in memory. Each server instance counts on its own, so this slows abuse but is not a hard cap. */
export function allowed(address: string, now = Date.now()): boolean {
  const recent = (visits.get(address) ?? []).filter((time) => now - time < DAY)
  const lastMinute = recent.filter((time) => now - time < 60_000).length
  if (lastMinute >= PER_MINUTE || recent.length >= PER_DAY) return false
  if (visits.size > 5000) visits.clear()
  visits.set(address, [...recent, now])
  return true
}

const fail = (status: number, reason: FailReason) =>
  new Response(`${JSON.stringify({ type: 'error', reason } satisfies StreamEvent)}\n`, { status, headers: { 'Content-Type': 'application/x-ndjson', 'Cache-Control': 'no-store' } })

export async function handleAsk(request: Request): Promise<Response> {
  if (request.headers.get('sec-fetch-site') === 'cross-site') return fail(403, 'failed')
  const address = request.headers.get('x-real-ip') ?? request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'local'
  if (!allowed(address)) return fail(429, 'limit')

  const body = await request.text()
  if (body.length > LIMITS.bodyBytes) return fail(413, 'failed')
  let ask: ReturnType<typeof readRequest> = null
  try {
    ask = readRequest(JSON.parse(body))
  } catch {
    // Not JSON: refused below.
  }
  if (!ask) return fail(400, 'failed')
  if (!process.env.GEMINI_API_KEY?.trim()) return fail(503, 'no-key')

  const valid = ask
  const stopped = new AbortController()
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const encoder = new TextEncoder()
      const send = (event: StreamEvent) => {
        if (!stopped.signal.aborted) controller.enqueue(encoder.encode(`${JSON.stringify(event)}\n`))
      }
      try {
        send(await askGemini(valid, (stage) => send({ type: 'stage', stage }), stopped.signal))
      } catch (error) {
        console.error(`Gemini call failed: ${error instanceof Error ? error.name : 'unknown'}`)
        send({ type: 'error', reason: 'failed' })
      }
      if (!stopped.signal.aborted) controller.close()
    },
    cancel: () => stopped.abort(),
  })
  return new Response(stream, { headers: { 'Content-Type': 'application/x-ndjson', 'Cache-Control': 'no-store' } })
}
