import { create } from 'zustand'
import { askServer } from '../../ai/client'
import { LIMITS, type Answer, type FailReason } from '../../ai/contract'
import { answerByRules } from '../../ai/rules'
import type { Analysis } from '../../data/analyze'
import { buildFacts } from '../../narrative/facts'

/** Shared state: "Explain simply" buttons on every page open the chat, and pinned answers show on the Overview. */

export interface Reply {
  id: string
  question: string
  status: 'thinking' | 'checking' | 'done' | 'stopped'
  answer: Answer | null
  /** Why there is no AI answer. The answer shown is then rule-based. */
  fallback: FailReason | null
}

interface Assistant {
  open: boolean
  /** True once the chat has been opened, so its code is only loaded when needed. */
  used: boolean
  replies: Reply[]
  pins: Reply[]
  company: string
  setOpen: (open: boolean) => void
  /** Clears the chat and loads the pins when another company is opened. */
  startCompany: (company: string) => void
  ask: (question: string, analysis: Analysis) => void
  stop: () => void
  togglePin: (reply: Reply) => void
}

const keyOf = (company: string) => `filesure-pins:${company}`
const MOST_PINS = 6

function loadPins(company: string): Reply[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(keyOf(company)) ?? '[]')
    return Array.isArray(saved)
      ? saved.filter((item): item is Reply => typeof item?.id === 'string' && typeof item?.question === 'string' && typeof item?.answer?.text === 'string' && Array.isArray(item.answer.factIds) && Array.isArray(item.answer.years))
      : []
  } catch {
    return []
  }
}
function savePins(company: string, pins: Reply[]) {
  try {
    localStorage.setItem(keyOf(company), JSON.stringify(pins))
  } catch {
    // Storage can be blocked. The pins then last until the page closes.
  }
}

let running: AbortController | null = null

export const useAssistant = create<Assistant>((set, get) => {
  const update = (id: string, change: Partial<Reply>) => set(({ replies }) => ({ replies: replies.map((reply) => (reply.id === id ? { ...reply, ...change } : reply)) }))
  return {
    open: false,
    used: false,
    replies: [],
    pins: [],
    company: '',
    setOpen: (open) => set(open ? { open, used: true } : { open }),
    startCompany: (company) => {
      if (company === get().company) return
      running?.abort()
      set({ company, replies: [], pins: loadPins(company) })
    },
    ask: (question, analysis) => {
      const text = question.trim().slice(0, LIMITS.question)
      if (!text) return
      get().stop()
      const history = get()
        .replies.filter((reply) => reply.answer)
        .slice(-LIMITS.history / 2)
        .flatMap((reply) => [
          { role: 'visitor' as const, text: reply.question.slice(0, LIMITS.historyText) },
          { role: 'assistant' as const, text: (reply.answer?.text ?? '').slice(0, LIMITS.historyText) },
        ])
      const id = `${Date.now()}-${get().replies.length}`
      set({ open: true, used: true, replies: [...get().replies, { id, question: text, status: 'thinking', answer: null, fallback: null }] })
      running = new AbortController()
      const facts = buildFacts(analysis)
      void askServer(
        { kind: 'ask', question: text, history },
        facts,
        (event) => {
          if (event.type === 'stage') update(id, { status: event.stage })
          if (event.type === 'answer') update(id, { status: 'done', answer: event.answer })
          if (event.type === 'error') update(id, { status: 'done', answer: answerByRules(text, analysis, facts), fallback: event.reason })
        },
        running.signal,
      )
    },
    stop: () => {
      running?.abort()
      running = null
      set(({ replies }) => ({ replies: replies.map((reply) => (reply.status === 'thinking' || reply.status === 'checking' ? { ...reply, status: 'stopped' } : reply)) }))
    },
    togglePin: (reply) => {
      const { pins, company } = get()
      const next = pins.some((pin) => pin.id === reply.id) ? pins.filter((pin) => pin.id !== reply.id) : [...pins, reply].slice(-MOST_PINS)
      savePins(company, next)
      set({ pins: next })
    },
  }
})
