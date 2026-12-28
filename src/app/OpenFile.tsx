import { FolderOpen } from 'lucide-react'
import { useRef } from 'react'
import { useCompany } from './store'

export function OpenFile({ className }: { className: string | undefined }) {
  const input = useRef<HTMLInputElement>(null)
  const openFile = useCompany((state) => state.openFile)
  return (
    <>
      <button type="button" className={className} title="JSON files only. The file stays in this browser." onClick={() => input.current?.click()}>
        <FolderOpen size={18} aria-hidden />
        <span>Open a file</span>
      </button>
      <input
        ref={input}
        type="file"
        accept=".json,application/json"
        aria-label="Filings file (JSON)"
        hidden
        onChange={(event) => {
          const file = event.target.files?.[0]
          event.target.value = ''
          if (!file) return
          window.scrollTo(0, 0)
          void openFile(file)
        }}
      />
    </>
  )
}
