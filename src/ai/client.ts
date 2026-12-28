import type { Fact } from '../narrative/facts'
import type { AskRequest, FailReason, StreamEvent } from './contract'

const FAILS: Record<string, true> = { 'no-key': true, limit: true, rejected: true, failed: true }

/** Sends a request and reports each line of the reply as it arrives. Always ends with an answer, insights or an error. */
export async function askServer(request: Omit<AskRequest, 'facts'>, facts: Fact[], onEvent: (event: StreamEvent) => void, signal?: AbortSignal): Promise<void> {
  let finished = false
  const read = (line: string) => {
    if (!line.trim()) return
    const event = JSON.parse(line) as StreamEvent
    if (event.type === 'error' && !FAILS[event.reason]) throw new Error('Unknown reply')
    finished ||= event.type !== 'stage'
    onEvent(event)
  }
  const fail = (reason: FailReason) => {
    if (!finished && !signal?.aborted) onEvent({ type: 'error', reason })
  }
  try {
    const response = await fetch(`${import.meta.env.BASE_URL}api/ask`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...request, facts: facts.map(({ id, text }) => ({ id, text })) }),
      ...(signal ? { signal } : {}),
    })
    if (!response.body || !response.headers.get('content-type')?.includes('ndjson')) {
      fail('failed')
      return
    }
    const reader = response.body.pipeThrough(new TextDecoderStream()).getReader()
    let rest = ''
    for (;;) {
      const { done, value } = await reader.read()
      if (done) break
      const lines = (rest + value).split('\n')
      rest = lines.pop() ?? ''
      lines.forEach(read)
    }
    read(rest)
    fail('failed')
  } catch {
    fail('failed')
  }
}
