import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { allowed, handleAsk } from './handler'

const KEY = 'test-key-that-must-not-leak'
const facts = [{ id: 'sales-2024-25', text: 'Revenue in 2024-25 was ₹11.25 crore.' }]
let visitor = 0
const post = (body: unknown, headers: Record<string, string> = {}) =>
  handleAsk(new Request('http://localhost/api/ask', { method: 'POST', body: typeof body === 'string' ? body : JSON.stringify(body), headers: { 'x-real-ip': `10.0.0.${visitor}`, ...headers } }))
const ask = { kind: 'ask', question: 'How much was revenue?', history: [], facts }
const reply = (answer: string, fact_ids = ['sales-2024-25']) =>
  new Response(JSON.stringify({ steps: [{ type: 'thought' }, { type: 'model_output', content: [{ type: 'text', text: JSON.stringify({ answer, fact_ids, view: 'cards', years: [] }) }] }] }))
const lastLine = async (response: Response) => JSON.parse((await response.text()).trim().split('\n').at(-1) ?? '')

beforeEach(() => {
  visitor += 1
  vi.stubEnv('GEMINI_API_KEY', KEY)
  vi.spyOn(console, 'error').mockImplementation(() => undefined)
})
afterEach(() => {
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('/api/ask', () => {
  it('returns a checked answer and never the key', async () => {
    const gemini = vi.fn(() => Promise.resolve(reply('Revenue was ₹11.25 crore.')))
    vi.stubGlobal('fetch', gemini)
    const text = await (await post(ask)).text()
    expect(text).toContain('₹11.25 crore')
    expect(text).not.toContain(KEY)
    expect(JSON.stringify(gemini.mock.calls)).toContain('\\"store\\":false')
  })
  it('gives a wrong figure one more chance, then uses the corrected answer', async () => {
    const gemini = vi.fn().mockResolvedValueOnce(reply('Revenue was ₹12 crore.')).mockResolvedValueOnce(reply('Revenue was ₹11.25 crore.'))
    vi.stubGlobal('fetch', gemini)
    expect(await lastLine(await post(ask))).toMatchObject({ type: 'answer' })
    expect(gemini).toHaveBeenCalledTimes(2)
  })
  it('refuses an answer that keeps inventing figures', async () => {
    vi.stubGlobal('fetch', vi.fn(() => Promise.resolve(reply('Revenue was ₹12 crore.'))))
    expect(await lastLine(await post(ask))).toEqual({ type: 'error', reason: 'rejected' })
  })
  it('moves to the second model when the first is over its limit', async () => {
    const gemini = vi.fn().mockResolvedValueOnce(new Response('', { status: 429 })).mockResolvedValueOnce(reply('Revenue was ₹11.25 crore.'))
    vi.stubGlobal('fetch', gemini)
    expect(await lastLine(await post(ask))).toMatchObject({ type: 'answer' })
    vi.stubGlobal('fetch', vi.fn(() => Promise.resolve(new Response('', { status: 429 }))))
    expect(await lastLine(await post(ask))).toEqual({ type: 'error', reason: 'limit' })
  })
  it('says so when there is no key', async () => {
    vi.stubEnv('GEMINI_API_KEY', '')
    const response = await post(ask)
    expect(response.status).toBe(503)
    expect(await lastLine(response)).toEqual({ type: 'error', reason: 'no-key' })
  })
  it('refuses bad, oversized and cross-site requests without calling Gemini', async () => {
    const gemini = vi.fn()
    vi.stubGlobal('fetch', gemini)
    expect((await post('{oops')).status).toBe(400)
    expect((await post({ ...ask, question: 'x'.repeat(401) })).status).toBe(400)
    expect((await post('x'.repeat(80_001))).status).toBe(413)
    expect((await post(ask, { 'sec-fetch-site': 'cross-site' })).status).toBe(403)
    expect(gemini).not.toHaveBeenCalled()
  })
  it('allows ten questions a minute from one address', () => {
    const results = Array.from({ length: 11 }, () => allowed('rate-test', 1_000_000))
    expect(results.filter(Boolean)).toHaveLength(10)
    expect(allowed('rate-test', 1_061_000)).toBe(true)
  })
})
