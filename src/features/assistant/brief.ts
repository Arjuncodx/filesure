import type { Analysis } from '../../data/analyze'
import type { Fact } from '../../narrative/facts'
import { citedBy } from './AnswerView'
import type { Reply } from './store'

/** One answer as a short Markdown note, with the facts and filings it rests on. */
export function briefOf(reply: Reply, analysis: Analysis, facts: Fact[]): string {
  if (!reply.answer) return ''
  const cited = citedBy(reply.answer, facts, analysis)
  return [
    `# ${reply.question}`,
    '',
    `Company: ${analysis.company.name ?? 'Name not reported'}`,
    `Written by: ${reply.fallback ? 'fixed rules' : 'AI, with every figure checked against the filings'}`,
    '',
    reply.answer.text,
    '',
    ...(cited.length > 0 ? ['## Based on', '', ...cited.map((fact) => `- ${fact.text}${fact.sources.length > 0 ? ` (${fact.sources.length === 1 ? 'filing' : 'filings'} ${fact.sources.map(({ id }) => id).join(' and ')})` : ''}`), ''] : []),
  ].join('\n')
}

export function download(name: string, text: string) {
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([text], { type: 'text/markdown' }))
  link.download = name
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 1000)
}
