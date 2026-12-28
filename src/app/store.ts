import { create } from 'zustand'
import { THRESHOLDS } from '../config/thresholds'
import { analyze, type Analysis } from '../data/analyze'

type View =
  | { status: 'loading' }
  | { status: 'ready'; analysis: Analysis }
  | { status: 'error'; title: string; detail: string }

interface CompanyStore {
  view: View
  /** Name of the visitor's own file, or null while the sample is shown. */
  fileName: string | null
  selectedYear: number | null
  loadSample: () => Promise<void>
  openFile: (file: File) => Promise<void>
  selectYear: (year: number) => void
}

export const SAMPLE_URL = `${import.meta.env.BASE_URL}data/filings.json`

export const useCompany = create<CompanyStore>((set) => {
  const show = (source: string, fileName: string | null) => {
    const result = analyze(source)
    if (result.ok) {
      const { analysis } = result
      set({ view: { status: 'ready', analysis }, fileName, selectedYear: analysis.latestYear })
    } else {
      set({ view: { status: 'error', title: result.title, detail: result.detail }, fileName, selectedYear: null })
    }
  }

  return {
    view: { status: 'loading' },
    fileName: null,
    selectedYear: null,
    loadSample: async () => {
      set({ view: { status: 'loading' }, fileName: null })
      try {
        const response = await fetch(SAMPLE_URL)
        if (!response.ok) throw new Error(String(response.status))
        show(await response.text(), null)
      } catch {
        set({
          view: {
            status: 'error',
            title: 'The filings didn’t load',
            detail: 'Check your internet connection, then try again.',
          },
        })
      }
    },
    openFile: async (file) => {
      if (file.size > THRESHOLDS.maxFileBytes) {
        set({
          fileName: file.name,
          view: {
            status: 'error',
            title: 'This file is too large to open here',
            detail: 'The limit is 5 MB. Split the file or remove records you do not need.',
          },
        })
        return
      }
      show(await file.text(), file.name)
    },
    selectYear: (year) => set({ selectedYear: year }),
  }
})
