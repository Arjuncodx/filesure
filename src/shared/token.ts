/** Reads a design token for code that cannot use CSS variables, such as charts. */
export const token = (name: string): string =>
  getComputedStyle(document.documentElement).getPropertyValue(name).trim()
