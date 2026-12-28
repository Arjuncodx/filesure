import { createContext, useContext } from 'react'

/** The width measured before a chart is drawn, or null when it is not known. */
export const StartWidth = createContext<number | null>(null)

/** The size a chart is first drawn at. */
export const useStart = (width: number, height: number) => ({ width: useContext(StartWidth) ?? width, height })
