import { useId, type ReactNode } from 'react'
import { useCompany } from './store'

/** Lets any button open a filings file. The file is read in this browser and is not uploaded. */
export function FilePicker({ children, onChosen }: { children: (choose: () => void) => ReactNode; onChosen?: () => void }) {
  const id = useId()
  const openFile = useCompany((state) => state.openFile)
  return (
    <>
      {children(() => document.getElementById(id)?.click())}
      <input
        id={id}
        type="file"
        accept=".json,application/json"
        aria-label="Filings file (JSON)"
        hidden
        onChange={(event) => {
          const file = event.target.files?.[0]
          event.target.value = ''
          if (!file) return
          onChosen?.()
          window.scrollTo(0, 0)
          void openFile(file)
        }}
      />
    </>
  )
}
