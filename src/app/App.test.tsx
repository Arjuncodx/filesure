import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { accounts, fileWith, realJson } from '../test/helpers'
import { App } from './App'

const respond = (body: string, status = 200) => vi.stubGlobal('fetch', vi.fn(() => Promise.resolve(new Response(body, { status }))))
const open = (path = '/') =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  )
const chooseFile = (content: string, name = 'mine.json') => {
  const input = document.querySelector<HTMLInputElement>('input[type=file]')
  if (!input) throw new Error('No file input')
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
    expect(await screen.findByRole('heading', { level: 1, name: /Sales grew 76% in two years/ })).toBeInTheDocument()
    expect(screen.getByRole('region', { name: 'Sales in 2024-25' })).toHaveTextContent('₹11.25 crore76% morevs 2022-23')
    expect(screen.getByRole('region', { name: 'Profit' })).toHaveTextContent('₹1.02 crore89% morevs 2022-23')
    expect(screen.getByRole('region', { name: 'Kept from every ₹100' })).toHaveTextContent('₹9.10')
    const links = within(screen.getByRole('region', { name: '3 things to check' })).getAllByRole('link')
    expect(links.map((link) => link.getAttribute('href'))).toEqual([
      '/problems#issue-missing-years-1',
      '/problems#issue-units-1',
      '/problems#issue-dates-1',
    ])
  })

  it('opens the story of a chosen year, moves between years and closes', async () => {
    open()
    await userEvent.click(await screen.findByRole('button', { name: /^FY2019-20: sales ₹1.98 crore, loss ₹22.6 lakh/ }))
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
    await userEvent.click(await screen.findByRole('button', { name: /^FY2023-24: sales ₹8.91 lakh.*unit in doubt/ }))
    expect(within(await screen.findByRole('dialog')).getByText('Sales, as filed')).toBeInTheDocument()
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
    expect(screen.getAllByRole('row')).toHaveLength(10)
  })
})

describe('Year by year', () => {
  it('tells one chapter per year, with a link to each', async () => {
    open('/story')
    expect(await screen.findByRole('heading', { level: 1, name: 'Sales went from ₹18.4 lakh to ₹11.25 crore' })).toBeInTheDocument()
    expect(within(screen.getByRole('navigation', { name: 'Years' })).getAllByRole('link')).toHaveLength(9)
    const missing = screen.getByRole('region', { name: 'The missing year' })
    expect(within(missing).getByText('Not reported')).toBeInTheDocument()
    expect(within(missing).queryByText(/₹0/)).toBeNull()
    expect(within(screen.getByRole('region', { name: 'Profit turns to loss' })).getByText(/This date looks wrong/)).toBeInTheDocument()
  })
})

describe('Problems found', () => {
  it('lets a visitor see the doubtful year as if it meant crores, without changing the filed figure', async () => {
    open('/problems')
    expect(await screen.findByRole('heading', { level: 1, name: '5 things in the filings need a second look' })).toBeInTheDocument()
    expect(screen.getByText('₹8.91 lakh', { selector: 'strong' })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('switch', { name: /as if they meant crores/ }))
    expect(screen.getByText('₹8.91 cr', { selector: 'strong' })).toBeInTheDocument()
    expect(screen.getByText(/only a “what if”/)).toBeInTheDocument()
  })
})

describe('Compare years', () => {
  it('starts with the latest two reliable years and gives a verdict', async () => {
    open('/compare')
    expect(await screen.findByRole('heading', { level: 1, name: '2024-25 had 76% more sales and 89% more profit than 2022-23.' })).toBeInTheDocument()
    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'with' }), '2019-20')
    expect(screen.getByRole('heading', { level: 1, name: /From 2019-20 to 2022-23, the company went from loss to profit/ })).toBeInTheDocument()
  })
  it('will not compare a year whose unit is in doubt, or a missing one', async () => {
    open('/compare?a=2022-23&b=2023-24')
    expect(await screen.findByRole('heading', { level: 1, name: /Don’t compare these yet/ })).toBeInTheDocument()
    expect(screen.getAllByText('Can’t compare')).toHaveLength(3)
    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'with' }), '2020-21')
    expect(screen.getByRole('heading', { level: 1, name: /2020-21 is not reported/ })).toBeInTheDocument()
    expect(screen.queryByText(/₹0/)).toBeNull()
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
    await screen.findByText(/Sales grew 76%/)
    await userEvent.click(screen.getByRole('button', { name: 'Ask about this company' }))
    vi.stubGlobal('fetch', vi.fn(() => Promise.resolve(new Response('{"type":"error","reason":"no-key"}\n', { status: 503, headers: { 'Content-Type': 'application/x-ndjson' } }))))
    await userEvent.type(await screen.findByRole('textbox', { name: 'Your question' }), 'Compare 2022-23 and 2024-25{Enter}')
    const chat = screen.getByRole('dialog', { name: 'Ask about this company' })
    expect(await within(chat).findByText(/AI is not set up here/)).toBeInTheDocument()
    expect(within(chat).getByText(/76% more sales and 89% more profit/)).toBeInTheDocument()
    await userEvent.click(within(chat).getByRole('button', { name: 'Add to Overview' }))
    expect(await screen.findByRole('region', { name: 'Answers you saved' })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Remove: Compare 2022-23 and 2024-25' }))
    expect(screen.queryByRole('region', { name: 'Answers you saved' })).toBeNull()
  })
  it('never sends a visitor’s own file for insights without being asked', async () => {
    open()
    await screen.findByText(/Sales grew 76%/)
    chooseFile(JSON.stringify(fileWith(accounts([[100, 10], [120, 12]]))))
    const chat = await screen.findByRole('button', { name: 'Ask about this company' })
    if (chat.getAttribute('aria-expanded') === 'false') await userEvent.click(chat)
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
    await screen.findByText(/Sales grew 76%/)
    chooseFile(content)
    expect(await screen.findByRole('heading', { name: title })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Back to the sample company' }))
    expect(await screen.findByText(/Sales grew 76%/)).toBeInTheDocument()
  })

  it('limits a very long history and can show the rest', async () => {
    open()
    await screen.findByText(/Sales grew 76%/)
    chooseFile(JSON.stringify(fileWith(accounts(Array.from({ length: 40 }, (_, i) => [100 + i, 10]), 1980))))
    expect(await screen.findByText(/The latest 12 of 40 years/)).toBeInTheDocument()
    await userEvent.click(screen.getByRole('link', { name: 'Year by year' }))
    await userEvent.click(await screen.findByRole('button', { name: 'Show 25 earlier years' }))
    expect(screen.getByText('1980-81', { selector: 'p' })).toBeInTheDocument()
  })

  it('shows filings that have no accounts', async () => {
    open()
    await screen.findByText(/Sales grew 76%/)
    chooseFile(JSON.stringify(fileWith([{ id: '1', form: 'Director joined', name: 'A Rao', filed: '2020-05-01' }])))
    expect(await screen.findByText(/no yearly accounts/)).toBeInTheDocument()
    await userEvent.click(screen.getByRole('link', { name: 'Year by year' }))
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
    expect(await screen.findByText(/Sales grew 76%/)).toBeInTheDocument()
  })
  it('handles an unknown address', () => {
    open('/nowhere')
    expect(screen.getByRole('link', { name: 'Go to the company story' })).toBeInTheDocument()
  })
})
