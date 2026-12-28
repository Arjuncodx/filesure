import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { accounts, fileWith, realJson } from '../test/helpers'
import { App } from './App'

vi.mock('../shared/chart/Chart', () => ({ Chart: ({ label }: { label: string }) => <div role="img" aria-label={label} /> }))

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
    expect(await screen.findByText(/is growing and profitable/)).toBeInTheDocument()
    const attention = screen.getByRole('region', { name: 'Needs attention' })
    const links = within(attention).getAllByRole('link')
    expect(links).toHaveLength(3)
    for (const link of links) {
      expect(document.querySelector(link.getAttribute('href') ?? '')).not.toBeNull()
    }
    expect(screen.getByText(/Total assets and total liabilities: Not reported/)).toBeInTheDocument()
  })

  it('changes every figure with the selected year', async () => {
    open()
    const select = await screen.findByRole('combobox', { name: 'Financial year' })
    await userEvent.selectOptions(select, '2019')
    expect(screen.getByRole('button', { name: /^Revenue: ₹1.98 crore/ })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /^Net profit: −₹22.6 lakh/ })).toBeInTheDocument()
    expect(screen.getByText('Moved from profit to loss since', { exact: false })).toBeInTheDocument()
  })

  it('shows a missing year as not reported, never as zero', async () => {
    open()
    await userEvent.selectOptions(await screen.findByRole('combobox'), '2020')
    const figures = within(screen.getByRole('region', { name: 'Key figures' }))
    expect(figures.getAllByText('Not reported')).toHaveLength(2)
    expect(figures.queryByText(/₹0/)).toBeNull()
  })

  it('shows where a figure came from, and closes with Escape', async () => {
    open()
    await userEvent.click(await screen.findByRole('button', { name: /^Revenue:/ }))
    expect(screen.getByText('₹11,24,60,000')).toBeInTheDocument()
    expect(screen.getByText('filings[18].revenue')).toBeInTheDocument()
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByText('₹11,24,60,000')).toBeNull())
  })

  it('offers the chart as a table', async () => {
    open()
    await userEvent.click(await screen.findByRole('button', { name: 'Table' }))
    expect(screen.getAllByRole('row')).toHaveLength(10)
  })
})

describe('other files', () => {
  it.each([
    ['', 'This file is empty'],
    ['{"oops', 'This file isn’t valid JSON'],
    ['{"company":"A","filings":[]}', 'There are no filings yet'],
  ])('explains the problem and offers a way back: %s', async (content, title) => {
    open()
    await screen.findByText(/is growing/)
    chooseFile(content)
    expect(await screen.findByRole('heading', { name: title })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Back to the sample company' }))
    expect(await screen.findByText(/is growing/)).toBeInTheDocument()
  })

  it('limits a very long history and can show the rest', async () => {
    open()
    await screen.findByText(/is growing/)
    chooseFile(JSON.stringify(fileWith(accounts(Array.from({ length: 40 }, (_, i) => [100 + i, 10]), 1980))))
    await userEvent.click(await screen.findByRole('button', { name: 'Show 25 earlier years' }))
    expect(screen.getByText('FY1980-81', { selector: 'p' })).toBeInTheDocument()
  })

  it('shows filings that have no accounts', async () => {
    open()
    await screen.findByText(/is growing/)
    chooseFile(JSON.stringify(fileWith([{ id: '1', form: 'Director joined', name: 'A Rao', filed: '2020-05-01' }])))
    expect(await screen.findByText(/no yearly accounts/)).toBeInTheDocument()
    expect(screen.getByText(/A Rao joined the board/)).toBeInTheDocument()
  })
})

describe('when things go wrong', () => {
  it('offers to try again when the filings do not load', async () => {
    respond('', 500)
    open()
    expect(await screen.findByRole('heading', { name: 'The filings didn’t load' })).toBeInTheDocument()
    respond(realJson)
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }))
    expect(await screen.findByText(/is growing/)).toBeInTheDocument()
  })
  it('handles an unknown address', () => {
    open('/nowhere')
    expect(screen.getByRole('link', { name: 'Go to the company story' })).toBeInTheDocument()
  })
})
