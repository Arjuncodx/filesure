import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { accounts, fileWith, realJson } from '../test/helpers'
import { App } from './App'
// The app loads the charts as a separate piece. Loading them here first keeps the tests from waiting on it.
import '../shared/charts/ProfitChart'
import '../shared/charts/RevenueChart'

const respond = (body: string, status = 200) => vi.stubGlobal('fetch', vi.fn(() => Promise.resolve(new Response(body, { status }))))
const open = (path = '/') =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  )
/** Opens the company menu, as a visitor would, and picks a file there. */
const chooseFile = async (content: string, name = 'mine.json') => {
  const menu = screen.getByRole('button', { name: 'Company menu' })
  await userEvent.click(menu)
  const input = within(menu.parentElement as HTMLElement).getByLabelText('Filings file (JSON)')
  fireEvent.change(input, { target: { files: [new File([content], name)] } })
}

beforeEach(() => {
  vi.stubGlobal('scrollTo', vi.fn())
  respond(realJson)
})
afterEach(() => vi.unstubAllGlobals())

describe('Overview', () => {
  it('answers the main questions from the sample filings', async () => {
    open()
    expect(await screen.findByRole('heading', { level: 1, name: /Revenue grew 76% in two years/ })).toBeInTheDocument()
    const card = (name: string) => screen.getByRole('region', { name }).textContent?.replaceAll('\u00a0', ' ')
    expect(card('Revenue')).toMatch(/₹11\.25 Cr.*\+76% against FY23.*FY23: ₹6\.38 Cr/)
    expect(card('Profit')).toMatch(/₹1\.02 Cr.*\+89% against FY23.*FY23: ₹54 L/)
    expect(card('Profit margin')).toMatch(/9\.1%.*FY23: 8\.5%/)
    expect(card('Money raised')).toMatch(/₹1\.66 Cr.*loan dates do not add up/)
    expect(card('Shareholders')).toMatch(/5.*FY18: 2/)
    const links = within(screen.getByRole('region', { name: 'Data Quality' })).getAllByRole('link')
    expect(links.map((link) => link.getAttribute('href')).slice(0, 3)).toEqual(['/quality#issue-missing-years-1', '/quality#issue-units-1', '/quality#issue-dates-1'])
  })

  it('opens the story of a chosen year, moves between years and closes', async () => {
    open()
    await userEvent.click(await screen.findByRole('button', { name: /^FY2019-20: revenue ₹1.98\sCr, loss ₹22.6\sL/ }))
    const story = await screen.findByRole('dialog', { name: 'Profit turns to loss' })
    expect(within(story).getByText(/This date looks wrong/)).toBeInTheDocument()
    await userEvent.click(within(story).getByRole('button', { name: 'Year after' }))
    expect(await screen.findByRole('dialog', { name: 'The missing year' })).toBeInTheDocument()
    await userEvent.click(within(story).getByRole('button', { name: 'Close' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
  })

  it('shows a missing year as not reported, never as zero', async () => {
    open()
    await userEvent.click(await screen.findByRole('button', { name: /^FY2020-21: no accounts/ }))
    const story = await screen.findByRole('dialog')
    expect(within(story).getByText('Not reported')).toBeInTheDocument()
    expect(within(story).queryByText(/₹0/)).toBeNull()
  })

  it('keeps the doubtful year as filed and says so', async () => {
    open()
    await userEvent.click(await screen.findByRole('button', { name: /^FY2023-24: revenue ₹8.91\sL.*unit in doubt/ }))
    expect(within(await screen.findByRole('dialog')).getByText('Revenue, as filed')).toBeInTheDocument()
  })

  it('shows where a figure came from', async () => {
    open()
    await userEvent.click(await screen.findByRole('button', { name: /^FY2024-25/ }))
    expect(within(await screen.findByRole('dialog')).getByText('1124.6 lakhs')).toBeInTheDocument()
    expect(screen.getAllByText(/filings\[18\]/).length).toBeGreaterThan(0)
  })

  it('offers the chart as a table', async () => {
    open()
    await userEvent.click(await screen.findByRole('button', { name: 'Table' }))
    expect(within(screen.getByRole('region', { name: 'Every year as a table' })).getAllByRole('row')).toHaveLength(10)
  })
})

describe('Financial performance', () => {
  it('tells one chapter per year, with a link to each', async () => {
    open('/performance')
    expect(await screen.findByRole('heading', { level: 1, name: /Revenue went from ₹18.4\sL to ₹11.25\sCr/ })).toBeInTheDocument()
    expect(within(screen.getByRole('navigation', { name: 'Years' })).getAllByRole('link')).toHaveLength(9)
    const missing = screen.getByRole('region', { name: 'The missing year' })
    expect(within(missing).getByText('Not reported')).toBeInTheDocument()
    expect(within(missing).queryByText(/₹0/)).toBeNull()
    expect(within(screen.getByRole('region', { name: 'Profit turns to loss' })).getByText(/This date looks wrong/)).toBeInTheDocument()
  })
})

describe('Data quality', () => {
  it('lets a visitor see the doubtful year as if it meant crores, without changing the filed figure', async () => {
    open('/quality')
    expect(await screen.findByRole('heading', { level: 1, name: '5 things in the filings need a second look' })).toBeInTheDocument()
    expect(screen.getByText(/^₹8.91\sL$/, { selector: 'strong' })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('switch', { name: /as if they meant crores/ }))
    expect(screen.getByText(/^₹8.91\sCr$/, { selector: 'strong' })).toBeInTheDocument()
    expect(screen.getByText(/only a “what if”/)).toBeInTheDocument()
  })
})

describe('Compare years', () => {
  it('starts with the latest two reliable years and gives a verdict', async () => {
    open('/performance/compare')
    expect(await screen.findByRole('heading', { level: 1, name: '2024-25 had 76% more revenue and 89% more profit than 2022-23.' })).toBeInTheDocument()
    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'with' }), '2019-20')
    expect(screen.getByRole('heading', { level: 1, name: /From 2019-20 to 2022-23, the company went from loss to profit/ })).toBeInTheDocument()
  })
  it('will not compare a year whose unit is in doubt, or a missing one', async () => {
    open('/performance/compare?a=2022-23&b=2023-24')
    expect(await screen.findByRole('heading', { level: 1, name: /Don’t compare these yet/ })).toBeInTheDocument()
    expect(screen.getAllByText('Can’t compare')).toHaveLength(3)
    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'with' }), '2020-21')
    expect(screen.getByRole('heading', { level: 1, name: /2020-21 is not reported/ })).toBeInTheDocument()
    expect(screen.queryByText(/₹0/)).toBeNull()
  })
})

describe('Revenue & Profit', () => {
  it('follows the years chosen in the header', async () => {
    open('/revenue')
    expect(await screen.findByRole('heading', { name: 'From revenue to profit, FY 2024–25' })).toBeInTheDocument()
    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Financial year' }), '2019')
    expect(screen.getByRole('heading', { name: 'From revenue to profit, FY 2019–20' })).toBeInTheDocument()
    expect(screen.getByRole('region', { name: 'Loss' }).textContent).toMatch(/₹22\.6\sL/)
    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Financial year' }), '2020')
    expect(screen.getByText(/There are no accounts for FY 2020–21/)).toBeInTheDocument()
    expect(screen.queryByText(/₹0/)).toBeNull()
  })
  it('will not measure change against a year whose unit is in doubt', async () => {
    open('/revenue')
    await userEvent.selectOptions(await screen.findByRole('combobox', { name: 'Compare with' }), '2023')
    expect(screen.getByRole('region', { name: 'Revenue' }).textContent).toMatch(/Can’t compare/)
  })
})

describe('Balance Sheet and Cash Flow', () => {
  it('shows what the filings record and names what they do not', async () => {
    open('/balance-sheet')
    expect((await screen.findByRole('region', { name: 'Paid in for shares' })).textContent).toMatch(/₹46\sL/)
    expect(screen.getByRole('region', { name: 'Total assets' }).textContent).toMatch(/Not reported/)
    expect(screen.getByText('We can’t say.')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('link', { name: 'Cash Flow' }))
    expect((await screen.findByRole('region', { name: 'Cash from operations' })).textContent).toMatch(/Not reported/)
    expect(screen.getByRole('region', { name: 'Profits added up' }).textContent).toMatch(/₹1\.83\sCr.*Leaves out FY21 and FY24/)
  })
})

describe('header search', () => {
  it('finds a filing and opens it', async () => {
    open()
    await userEvent.type(await screen.findByRole('combobox', { name: 'Search years, filings and problems' }), 'S1190')
    await userEvent.keyboard('{Enter}')
    expect(await screen.findByText(/^1 of \d+ match/)).toBeInTheDocument()
  })
})

describe('Filings', () => {
  it('lists every record, including the repeated copy, and filters them', async () => {
    open('/filings')
    const total = (JSON.parse(realJson) as { filings: unknown[] }).filings.length
    expect(await screen.findByRole('heading', { level: 1, name: `${total - 1} filings tell this story` })).toBeInTheDocument()
    expect(screen.getAllByText('Repeated copy, not counted')).toHaveLength(1)
    await userEvent.type(screen.getByRole('searchbox'), 'loan')
    expect(await screen.findByText(`2 of ${total} match`)).toBeInTheDocument()
    await userEvent.type(screen.getByRole('searchbox'), ' zebra')
    await userEvent.click(await screen.findByRole('button', { name: 'Show all filings' }))
    await userEvent.click(screen.getByRole('button', { name: 'Table' }))
    expect(screen.getAllByRole('row')).toHaveLength(total + 1)
  })
})

describe('asking questions', () => {
  it('falls back to fixed rules, says so, and can keep the answer on the Overview', async () => {
    open()
    await screen.findByRole('heading', { level: 1, name: /Revenue grew 76%/ })
    await userEvent.click(screen.getByRole('button', { name: 'Ask FileSure' }))
    vi.stubGlobal('fetch', vi.fn(() => Promise.resolve(new Response('{"type":"error","reason":"no-key"}\n', { status: 503, headers: { 'Content-Type': 'application/x-ndjson' } }))))
    await userEvent.type(await screen.findByRole('textbox', { name: 'Your question' }), 'Compare 2022-23 and 2024-25{Enter}')
    const chat = screen.getByRole('dialog', { name: 'FileSure Analyst' })
    expect(await within(chat).findByText(/AI is not set up here/)).toBeInTheDocument()
    expect(within(chat).getByText(/76% more revenue and 89% more profit/)).toBeInTheDocument()
    await userEvent.click(within(chat).getByRole('button', { name: 'Add to Overview' }))
    expect(await screen.findByRole('region', { name: 'Answers you saved' })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Remove: Compare 2022-23 and 2024-25' }))
    expect(screen.queryByRole('region', { name: 'Answers you saved' })).toBeNull()
  })
  it('never sends a visitor’s own file for insights without being asked', async () => {
    open()
    await screen.findByRole('heading', { level: 1, name: /Revenue grew 76%/ })
    await chooseFile(JSON.stringify(fileWith(accounts([[100, 10], [120, 12]]))))
    await userEvent.click(screen.getByRole('link', { name: 'AI Insights' }))
    expect(await screen.findByRole('button', { name: 'Show insights' })).toBeInTheDocument()
  })
})

describe('other files', () => {
  it.each([
    ['', 'This file is empty'],
    ['{"oops', 'This file isn’t valid JSON'],
    ['{"company":"A","filings":[]}', 'There are no filings yet'],
  ])('explains the problem and offers a way back: %s', async (content, title) => {
    open()
    await screen.findByRole('heading', { level: 1, name: /Revenue grew 76%/ })
    await chooseFile(content)
    expect(await screen.findByRole('heading', { name: title })).toBeInTheDocument()
    await userEvent.click(screen.getAllByRole('button', { name: 'Back to the sample company' })[0] as HTMLElement)
    expect(await screen.findByRole('heading', { level: 1, name: /Revenue grew 76%/ })).toBeInTheDocument()
  })

  it('limits a very long history and can show the rest', async () => {
    open()
    await screen.findByRole('heading', { level: 1, name: /Revenue grew 76%/ })
    await chooseFile(JSON.stringify(fileWith(accounts(Array.from({ length: 40 }, (_, i) => [100 + i, 10]), 1980))))
    expect(await screen.findByText(/latest 12 of 40/)).toBeInTheDocument()
    await userEvent.click(screen.getByRole('link', { name: 'Financial Performance' }))
    await userEvent.click(await screen.findByRole('button', { name: 'Show 25 earlier years' }))
    expect(screen.getByText('1980-81', { selector: 'p' })).toBeInTheDocument()
  })

  it('shows filings that have no accounts', async () => {
    open()
    await screen.findByRole('heading', { level: 1, name: /Revenue grew 76%/ })
    await chooseFile(JSON.stringify(fileWith([{ id: '1', form: 'Director joined', name: 'A Rao', filed: '2020-05-01' }])))
    expect(await screen.findByRole('heading', { level: 1, name: /no yearly accounts/ })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('link', { name: 'Financial Performance' }))
    expect(screen.getByText(/A Rao became a director/)).toBeInTheDocument()
  })
})

describe('when things go wrong', () => {
  it('offers to try again when the filings do not load', async () => {
    respond('', 500)
    open()
    expect(await screen.findByRole('heading', { name: 'The filings didn’t load' })).toBeInTheDocument()
    respond(realJson)
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }))
    expect(await screen.findByRole('heading', { level: 1, name: /Revenue grew 76%/ })).toBeInTheDocument()
  })
  it('handles an unknown address', () => {
    open('/nowhere')
    expect(screen.getByRole('link', { name: 'Go to the overview' })).toBeInTheDocument()
  })
})
