# FileSure: chat with every step, part 3 of 3

Exported from the Claude Code desktop app with its own Export command, then converted to Markdown by a script. Every message is copied word for word and in order; none were rewritten.

Not included: what Claude's commands printed, Claude's private reasoning, and automatic app notices, including the summaries the app makes when a chat gets long. A private email address inside Claude's commands is replaced by "[email hidden]". Images are marked where they were attached. Times are Indian Standard Time.

Click a step to open it. The easy-to-read version is [claude-code-chat.md](claude-code-chat.md).

<details><summary>Bash: </summary>

```
command: cd C:/dev/filesure/src; cat data/story.ts config/thresholds.ts app/global.css app/tokens.css app/OpenFile.tsx main.tsx test/*.ts ../package.json ../vite.config.ts ../index.html; cat narrative/plain.ts narrative/compare.ts
```

</details>

<details><summary>Bash: </summary>

```
command: cd C:/dev/filesure/src; cat narrative/{chapters,findings,facts,filingList,moments}.ts
```

</details>

<details><summary>Bash: </summary>

```
command: cd C:/dev/filesure/src; cat ai/{contract,rules,client}.ts features/assistant/store.ts features/assistant/Chat.tsx features/assistant/ChatButton.tsx
```

</details>

<details><summary>Bash: </summary>

```
command: cd C:/dev/filesure/src/features; sed -n 55,100p assistant/AnswerView.tsx; cat assistant/{Insights,ExplainButton,Pinned}.tsx overview/{Overview,YearDialog,TrendTable}.tsx overview/{scale,yearText}.ts ../shared/*/*.tsx ../shared/ui/useMedia.ts
```

</details>

<details><summary>Bash: </summary>

```
command: cd C:/dev/filesure/src/features; sed -n 42,122p compare/Compare.tsx; cat filings/Filings.tsx problems/Problems.tsx; cat ../app/App.test.tsx ../app/useScrollToTarget.ts
```

</details>

<details><summary>Bash: </summary>

```
command: cd C:/dev/filesure/src/features; cat problems/pictures.tsx story/YearStory.tsx story/useActiveId.ts; cat assistant/Chat.module.css assistant/AnswerView.module.css
```

</details>

<details><summary>Bash: </summary>

```
command: cd C:/dev/filesure/src; sed -n 95,400p data/story.ts | head -20; cat config/thresholds.ts app/global.css app/tokens.css app/OpenFile.tsx main.tsx test/*.ts ../package.json ../vite.config.ts ../index.html
```

</details>

<details><summary>Bash: </summary>

```
command: cd C:/dev/filesure/src; cat narrative/plain.ts narrative/compare.ts features/overview/{Overview,YearDialog}.tsx features/overview/yearText.ts
```

</details>

<details><summary>Bash: </summary>

```
command: cd C:/dev/filesure/src; cat features/assistant/{Insights,ExplainButton,Pinned}.tsx features/assistant/*Pinned.module.css shared/*/*.tsx shared/ui/*.module.css shared/viz/Columns.module.css shared/viz/crystal.module.css features/overview/YearDialog.module.css features/overview/ProblemDrawing.tsx; sed -n 1,54p features/assistant/AnswerView.tsx | tail -14; grep -rnE "[Ss]ales" narrative data ai ../server --include=*.ts | grep -v test | wc -l; git -C .. log --oneline | head; date
```

</details>

<details><summary>Bash: </summary>

```
command: cd C:/dev/filesure/src; cat features/problems/*.css features/filings/Filings.module.css
```

</details>

<details><summary>Bash: </summary>

```
command: cd C:/dev/filesure/src; cat features/story/YearStory.module.css features/compare/Compare.module.css; cat ../server/gemini.ts | head -70; npm view recharts version dist.unpackedSize; grep -rnE "[Ss]ales" narrative data ai ../server --include=*.ts
```

</details>

<details><summary>Bash: Create the branch, install the chart library, and add tested calculations</summary>

```
command: cd C:/dev/filesure && git checkout -q -b copper-look && npm install recharts @fontsource-variable/jetbrains-mono --no-fund --no-audit 2>&1 | tail -3 && npm uninstall @fontsource-variable/bricolage-grotesque @fontsource-variable/plus-jakarta-sans --no-fund --no-audit 2>&1 | tail -1
cat src/features/overview/scale.ts src/features/overview/scale.test.ts; ls node_modules/@fontsource-variable/inter/files | grep latin; ls node_modules/@fontsource-variable/jetbrains-mono/files | grep latin; grep -n "findOutOfSequence" -A6 src/data/quality.ts | head -12; grep -n "BarShapeProps" -r node_modules/recharts/types/index.d.ts; grep -n "events" src/data/normalize.ts | head
mkdir -p src/shared/charts src/features/{performance,money}
cat > src/data/funding.ts <<'E'
import { findOutOfSequence } from './quality'
import type { Filing, NormalizedCompany } from './types'

/** Money that came from owners and lenders, read from the filings that record it. */

export type FundingKind = 'capital' | 'shares' | 'loan' | 'repaid'

export interface FundingEntry {
  kind: FundingKind
  /** Always positive. A repayment is money going out. */
  inr: number
  /** Financial year the filing was made in. */
  year: number
  filing: Filing
  dateInDoubt: boolean
}

export interface Funding {
  /** Oldest first, except that a repayment never comes before the loan it repays. */
  entries: FundingEntry[]
  paidIn: number
  borrowed: number
  repaid: number
  raised: number
  sharesIssued: number | null
}

const FORMS: Record<string, [FundingKind, string]> = {
  incorporation: ['capital', 'capital_inr'],
  'share allotment': ['shares', 'raised_inr'],
  'loan registered': ['loan', 'amount_inr'],
  'loan repaid': ['repaid', 'amount_inr'],
}
const isAmount = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value) && value > 0

export function fundingOf({ events, filings }: NormalizedCompany): Funding {
  const doubtful = findOutOfSequence(filings)
  const entries = events
    .flatMap(({ filing, year }): FundingEntry[] => {
      const [kind, field] = FORMS[filing.form.toLowerCase()] ?? []
      const inr = field && filing.raw[field]
      return kind && isAmount(inr) ? [{ kind, inr, year, filing, dateInDoubt: doubtful.has(filing) }] : []
    })
    .sort((a, b) => Number(a.kind === 'repaid') - Number(b.kind === 'repaid') || (a.filing.filed.iso ?? '').localeCompare(b.filing.filed.iso ?? ''))
  const sum = (...kinds: FundingKind[]) => entries.filter((entry) => kinds.includes(entry.kind)).reduce((total, entry) => total + entry.inr, 0)
  const shares = entries.filter((entry) => entry.kind === 'shares').map((entry) => entry.filing.raw.shares)
  return {
    entries,
    paidIn: sum('capital', 'shares'),
    borrowed: sum('loan'),
    repaid: sum('repaid'),
    raised: sum('capital', 'shares', 'loan'),
    sharesIssued: shares.length > 0 && shares.every(isAmount) ? shares.reduce((total, count) => total + count, 0) : null,
  }
}

export interface ShareholderCount {
  year: number
  count: number
  filing: Filing
}

/** Number of shareholders in each annual return, oldest first. */
export const shareholdersOf = ({ events }: NormalizedCompany): ShareholderCount[] =>
  events
    .flatMap(({ filing }) => {
      const count = filing.raw.shareholders
      return filing.form.toLowerCase() === 'annual return' && filing.year !== null && isAmount(count) ? [{ year: filing.year, count, filing }] : []
    })
    .sort((a, b) => a.year - b.year)
E
python - <<'E'
import re
p='src/data/derive.ts'; s=open(p,encoding='utf8').read()
s=s.replace("function compareRecords(","/** Compares any two years by the same rules. Withheld when either unit is in doubt. */\nexport function compareRecords(")
s+='''
/** True when a year's figures are present, in a believable unit and safe to compare. */
export const isReliable = (record: YearRecord): boolean => record.revenue !== null && record.unitSuspicion === null

export interface GrowthRate {
  /** Average growth a year, compounded. 0.42 means 42%. */
  rate: number
  from: YearRecord
  to: YearRecord
}

/** Compound yearly growth between the first and last reliable full years. Years left out in between do not change it. */
export function growthRate(years: YearRecord[]): GrowthRate | null {
  const usable = years.filter((record) => isReliable(record) && record.startedOn === null)
  const [from, to] = [usable[0], usable.at(-1)]
  if (!from?.revenue || !to?.revenue || from.year === to.year || from.revenue.inr <= 0 || to.revenue.inr <= 0) return null
  return { rate: (to.revenue.inr / from.revenue.inr) ** (1 / (to.year - from.year)) - 1, from, to }
}

export interface ProfitTotal {
  year: number
  profit: number | null
  /** Running total. Null when nothing was added, because the year is missing or in doubt. */
  total: number | null
}

/** Profits and losses added up year by year, leaving out years that are missing or in doubt. */
export function runningProfit(years: YearRecord[]): ProfitTotal[] {
  let total = 0
  return years.map((record) => {
    const profit = record.unitSuspicion ? null : valueOf(record, 'profit')
    if (profit === null) return { year: record.year, profit: null, total: null }
    total += profit
    return { year: record.year, profit, total }
  })
}
'''
open(p,'w',encoding='utf8',newline='\n').write(s)
p='src/data/format.ts'; s=open(p,encoding='utf8').read()
s=s.replace("/** 0.763 ->","""/** Money in words for sentences becomes the short form for tables and cards: "₹11.25 crore" -> "₹11.25 Cr". */
export const shortUnits = (text: string): string => text.replace(/ crore\\b/g, '\\u00a0Cr').replace(/ lakh\\b/g, '\\u00a0L')

/** 112460000 -> ₹11.25 Cr */
export const formatShort = (inr: number): string => shortUnits(formatMoney(inr))

/** 0.763 ->""",1)
s=s.replace("export const formatDate =","""/** 2024 -> FY25 */
export const formatFy = (year: number): string => `FY${String((year + 1) % 100).padStart(2, '0')}`

/** 2024 -> FY 2024–25 */
export const formatFyLong = (year: number): string => `FY ${year}–${String((year + 1) % 100).padStart(2, '0')}`

export const formatDate =""",1)
open(p,'w',encoding='utf8',newline='\n').write(s)

# wording: "sales" -> "revenue" everywhere a visitor reads it; fact ids and the data itself do not change
def sub(p,pairs):
    s=open(p,encoding='utf8').read()
    for a,b in pairs: 
        assert a in s,(p,a); s=s.replace(a,b)
    open(p,'w',encoding='utf8',newline='\n').write(s)
N='src/narrative/'
sub(N+'chapters.ts',[("Sales doubled","Revenue doubled"),("Sales more than doubled","Revenue more than doubled"),("A big jump in sales","A big jump in revenue"),("Sales slipped","Revenue slipped"),("Sales held level","Revenue held level"),("so sales and profit are","so revenue and profit are"),("Sales were","Revenue was"),("Sales are not","Revenue is not"),("Sales would","Revenue would"),("label: 'Sales'","label: 'Revenue'")])
sub(N+'compare.ts',[("name: 'Sales'","name: 'Revenue'"),("half(sales, 'sales')","half(sales, 'revenue')"),("row('Sales'","row('Revenue'")])
sub(N+'facts.ts',[("Sales and profit for","Revenue and profit for"),("Sales in ${year} were","Revenue in ${year} was"),("Sales in ${year} are not","Revenue in ${year} is not"),("Sales in ${year}`","Revenue in ${year}`"),("is sales minus profit","is revenue minus profit"),("₹100 of sales","₹100 of revenue"),("['revenue', 'Sales']","['revenue', 'Revenue']"),("['profit', 'Profit']","['profit', 'Profit']"),("add(`${word.toLowerCase()}-change`","add(metric === 'revenue' ? 'sales-change' : 'profit-change'"),("${word === 'Sales' ? 'were' : 'was'}","was")])
sub(N+'filingList.ts',[("'Sales'","'Revenue'")])
sub(N+'findings.ts',[("${label} sales look","${label} revenue looks"),("'Sales'","'Revenue'"),("Sales would","Revenue would")])
sub(N+'moments.ts',[("report of sales and","report of revenue and")])
s=open(N+'plain.ts',encoding='utf8').read()
s=re.sub(r"export const plainWords.*?\n\n","export const plainWords = (text: string): string => text.replace(/FY(?=\\\\d{4}-\\\\d{2})/g, '')\n\n",s,flags=re.S)
s=s.replace("Sales stayed","Revenue stayed").replace("`Sales ${","`Revenue ${").replace("₹100 of sales","₹100 of revenue")
open(N+'plain.ts','w',encoding='utf8',newline='\n').write(s)
sub('src/ai/rules.ts',[("about sales,","about revenue,"),("How sales moved","How revenue moved")])
sub('server/gemini.ts',[("Say sales, profit, costs and \"kept from every ₹100 of sales\"","Say revenue, profit, costs and \"kept from every ₹100 of revenue\"")])
E
grep -n "plainWords" -A2 src/narrative/plain.ts | head
description: Create the branch, install the chart library, and add tested calculations
timeout: 170000
```

</details>

<details><summary>update_plan: </summary>

```
advance: true
```

</details>

Next: the tokens, the frame (sidebar, header, search, year pickers), the shared cards and the charts.

<details><summary>Bash: Set up the copper tokens, logo, year selection and comparison wording</summary>

```
command: cd C:/dev/filesure
git rm -q --cached -r src/shared/viz/*.svg src/app/calm.css src/app/Shell.tsx src/app/Shell.module.css src/features/overview/YearCharts.tsx src/features/overview/YearCharts.module.css src/features/overview/Visuals.tsx src/features/overview/Visuals.module.css src/features/overview/ProblemDrawing.tsx src/features/overview/ProblemDrawing.module.css src/features/overview/TrendTable.tsx src/features/overview/TrendTable.module.css
rm -f src/shared/viz/*.svg src/app/calm.css src/app/Shell.* src/features/overview/{YearCharts,Visuals,ProblemDrawing,TrendTable}.*
git mv src/features/overview/scale.ts src/shared/charts/scale.ts; git mv src/features/overview/scale.test.ts src/shared/charts/scale.test.ts
cat > src/shared/charts/fix.tmp <<'E'
E
rm src/shared/charts/fix.tmp
python - <<'E'
import re,glob
for f in glob.glob('src/**/*.css',recursive=True):
    s=open(f,encoding='utf8').read()
    for a,b in [('--violet-deep','--accent-dark'),('--violet-pale','--accent-tint'),('--violet-mid','--accent-line'),('--violet','--accent'),('--sky-pale','--accent-tint'),('--sky','--accent-tint'),('--green-lift','--accent-light'),('--clay','--bad'),('--gold-pale','--warn-pale'),('--gold','--warn')]: s=s.replace(a,b)
    s=re.sub(r'var\(--green\)','var(--accent)',s)
    open(f,'w',encoding='utf8',newline='\n').write(s)
f='src/shared/charts/scale.ts'; s=open(f,encoding='utf8').read()
s=s.replace("name: '₹ crore'","name: '₹ Cr'").replace("name: '₹ lakh'","name: '₹ L'")
s+='''
/** Round gridline values that cover every amount and always include zero. */
export function ticksFor(values: number[], most = 5): number[] {
  const [low, high] = [Math.min(0, ...values), Math.max(0, ...values)]
  const step = roundStep(high - low, most - 1)
  const [first, last] = [Math.floor(low / step + 1e-9), Math.ceil(high / step - 1e-9)]
  return Array.from({ length: last - first + 1 }, (_, index) => Number(((first + index) * step).toPrecision(12)))
}
'''
open(f,'w',encoding='utf8',newline='\n').write(s)
f='src/shared/charts/scale.test.ts'; s=open(f,encoding='utf8').read()
s=s.replace("'₹ crore'","'₹ Cr'").replace("'₹ lakh'","'₹ L'").replace("import { inUnit, roundStep, unitFor }","import { inUnit, roundStep, ticksFor, unitFor }")
s=s.rstrip()[:-2].rstrip()+'''
  it('always draws a zero line and covers losses', () => {
    expect(ticksFor([11.246], 5)).toEqual([0, 3, 6, 9, 12])
    expect(ticksFor([-22.6, 102.3], 5)).toEqual([-50, 0, 50, 100, 150])
    expect(ticksFor([])).toEqual([0])
  })
})
'''
open(f,'w',encoding='utf8',newline='\n').write(s)
# global css
f='src/app/global.css'; s=open(f,encoding='utf8').read()
s=s.replace("  letter-spacing: -0.03em;\n  text-wrap: balance;","  letter-spacing: -0.015em;\n  text-wrap: balance;").replace("/ 1.05 var(--head)","/ 1.25 var(--head)").replace("letter-spacing: -0.045em;","letter-spacing: -0.02em;").replace("  line-height: 1.02;","  line-height: 1.15;")
s=s.replace("  font: var(--regular) var(--t-body) / 1.5 var(--sans);\n}\nh1,","  font: var(--regular) var(--t-body) / 1.5 var(--sans);\n  font-variant-numeric: tabular-nums lining-nums;\n}\nh1,")
s=s.replace("min-height: 46px;\n  padding: var(--s2) 1.125rem;\n  border: 1.5px solid var(--accent-line);","min-height: 40px;\n  padding: 6px 14px;\n  border: 1px solid var(--line-strong);").replace("  border-color: var(--accent);\n  background: var(--accent);\n  color: #fff;\n}\n.button[data-strong]:hover {\n  background: var(--accent-dark);","  border-color: var(--accent-press);\n  background: var(--accent-press);\n  color: #fff;\n}\n.button[data-strong]:hover {\n  background: var(--accent-dark);")
s=s.replace(".button:hover {\n  background: var(--accent-tint);",".button:hover {\n  border-color: var(--accent-line);\n  background: var(--accent-tint);")
s=s.replace(".title {\n  max-width: 24em;\n  padding: 1.75rem 0 1.375rem;",".title {\n  max-width: 40em;\n  padding: 0 0 1rem;").replace("margin: -0.75rem 0 var(--s6);","margin: -0.625rem 0 var(--s5);").replace(".section {\n  margin-top: var(--s8);",".section {\n  margin-top: var(--s6);").replace(".section > h2 {\n  margin-bottom: var(--s5);",".section > h2 {\n  margin-bottom: var(--s4);")
s=s.replace("border-radius: 6px;\n  background: var(--accent-tint);","border-radius: 20px;\n  background: var(--accent-tint);")
s=s.replace("a {\n  color: var(--accent);","a {\n  color: var(--accent-dark);").replace("  .section {\n    margin-top: var(--s7);","  .section {\n    margin-top: var(--s5);")
s+='''
.mono {
  font-family: var(--mono);
  font-size: 0.92em;
  letter-spacing: -0.01em;
}
/* Phones: fingers need more room than a mouse. */
@media (max-width: 999px) {
  .button {
    min-height: 44px;
  }
}
'''
open(f,'w',encoding='utf8',newline='\n').write(s)
for f,p in {'src/features/story/YearStory.module.css':[('top: 88px','top: 96px')]}.items():
    s=open(f,encoding='utf8').read()
    for a,b in p: assert a in s; s=s.replace(a,b)
    open(f,'w',encoding='utf8',newline='\n').write(s)
E
cat > src/app/tokens.css <<'E'
/* From DESIGN_TOKENS.json: one accent, burnished copper, with charcoal neutrals. */
@font-face {
  font-family: 'Inter Rupee';
  src: url('./fonts/inter-rupee.woff2') format('woff2-variations');
  font-weight: 100 900;
  font-display: swap;
  unicode-range: U+20B9;
}
:root {
  /* Sidebar */
  --side-bg: #17161b;
  --side-edge: #26242c;
  --side-active: rgb(200 90 50 / 0.14);
  --side-text: #c8c6ce;

  /* Surfaces and text */
  --ground: #f6f5f2;
  --surface: #ffffff;
  --sunk: #faf9f6;
  --line: #e6e3dc;
  --line-strong: #d8d4cb;
  --ink: #16161a;
  --ink-soft: #5c5b63;

  /* The accent and its tones */
  --accent: #c85a32;
  /* White text on plain copper is just under the AA contrast limit, so filled buttons are a shade deeper. */
  --accent-press: #b84f2a;
  --accent-dark: #8f3d1e;
  --accent-light: #d97a54;
  --accent-sand: #eed8ce;
  --accent-tint: #fbf1ec;
  --accent-line: #eed2c5;

  /* Second series and benchmarks */
  --slate-1: #3f3e46;
  --slate-2: #787680;
  --slate-3: #b5b3bc;

  --bad: #a63a2b;
  --bad-ink: #a63a2b;
  --bad-pale: #f9ecea;
  --warn: #9e6b1e;
  --warn-ink: #84570f;
  --warn-pale: #f8f0e2;

  /* Type */
  --sans: 'Inter Rupee', 'Inter Variable', system-ui, sans-serif;
  --head: var(--sans);
  --mono: 'JetBrains Mono Variable', ui-monospace, monospace;
  --regular: 400;
  --bold: 600;
  --heavy: 650;
  --t-label: 0.75rem;
  --t-small: 0.8125rem;
  --t-body: 0.875rem;
  --t-card: 0.9375rem;
  --t-section: 1rem;
  --t-page: 1.375rem;
  --t-medium: 1.625rem;
  --t-number: 1.875rem;

  /* Space */
  --s1: 0.25rem;
  --s2: 0.5rem;
  --s3: 0.75rem;
  --s4: 1rem;
  --s5: 1.25rem;
  --s6: 1.75rem;
  --s7: 2.5rem;
  --s8: 4rem;
  --gutter: 1rem;

  /* Shape and depth */
  --radius-sm: 9px;
  --radius-lg: 14px;
  --shadow-card: 0 1px 2px rgb(23 22 27 / 0.04), 0 6px 18px rgb(23 22 27 / 0.03);
  --shadow-float: 0 1px 3px rgb(23 22 27 / 0.08), 0 14px 34px rgb(23 22 27 / 0.14);

  /* Motion: transform and opacity only */
  --quick: 150ms;
  --panel: 260ms;
  --ease: cubic-bezier(0.2, 0.8, 0.2, 1);
}
E
cat > src/main.tsx <<'E'
import '@fontsource-variable/inter/index.css'
import '@fontsource-variable/jetbrains-mono/index.css'
import './app/tokens.css'
import './app/global.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import { App } from './app/App'

const root = document.getElementById('root')
if (!root) throw new Error('The page is missing its root element')

createRoot(root).render(
  <StrictMode>
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <App />
    </BrowserRouter>
  </StrictMode>,
)
E
cat > src/shared/brand/Logo.tsx <<'E'
/** Original mark: two ledger brackets that lock into a hexagon, with a stepped entry between them. */
export function LogoMark({ size = 32 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" strokeWidth="3.2" strokeLinejoin="miter" aria-hidden>
      <path d="M18.500 3.600 16 2.200 4.200 9v14l5.300 3.100" stroke="#C85A32" />
      <path d="M13.500 28.400 16 29.800 27.800 23V9l-5.300-3.100" stroke="#E08968" />
      <path d="M10.200 20.500V13l8.300-4.800M21.800 11.500V19l-8.300 4.800" stroke="#C85A32" strokeWidth="2.8" />
      <path d="m12.800 17 6.400-3.700" stroke="#E08968" strokeWidth="2.800" />
    </svg>
  )
}
E
cat > src/narrative/period.ts <<'E'
import type { Analysis } from '../data/analyze'
import { compareRecords, impliedCosts, isReliable, marginOf } from '../data/derive'
import { formatFy, formatMargin, formatPercent, formatShort, shortUnits } from '../data/format'
import { fundingOf, shareholdersOf } from '../data/funding'
import type { Change, YearRecord } from '../data/types'
import { compareAmounts } from '../data/derive'

/** The year on screen and the earlier year it is measured against. Both are chosen in the header. */
export interface Period {
  now: YearRecord
  before: YearRecord | null
}

export const defaultBefore = (years: YearRecord[], year: number): YearRecord | null => years.filter((record) => record.year < year && isReliable(record)).at(-1) ?? null

export function periodOf({ company: { years } }: Analysis, year: number | null, against: number | null): Period | null {
  const now = years.find((record) => record.year === year) ?? years.at(-1)
  if (!now) return null
  const chosen = years.find((record) => record.year === against && record.year < now.year)
  return { now, before: chosen ?? defaultBefore(years, now.year) }
}

export interface Badge {
  text: string
  tone: 'accent' | 'bad' | 'warn' | 'plain'
  /** The whole statement, for screen readers. */
  spoken: string
}

const against = ({ now, before }: Period): string => (!before ? '' : before.year === now.year - 1 ? 'YoY' : `vs ${formatFy(before.year)}`)

function badgeOf(change: Change, period: Period, goodWhenUp = true): Badge | null {
  const base = against(period)
  if (change.kind === 'percent') {
    const text = `${change.ratio > 0 ? '+' : ''}${formatPercent(change.ratio)} ${base}`
    return { text, spoken: text, tone: change.ratio === 0 ? 'plain' : change.ratio > 0 === goodWhenUp ? 'accent' : 'bad' }
  }
  if (change.kind === 'described') return { text: change.text, spoken: `${change.text}, ${base}`, tone: change.direction === 'up' ? 'accent' : 'bad' }
  if (change.kind === 'withheld') return { text: 'Can’t compare', spoken: change.reason, tone: 'warn' }
  return null
}

export interface Kpi {
  label: string
  value: string
  loss: boolean
  badge: Badge | null
  note: string
}

const missingValue = 'Not reported'
const noteFor = (before: YearRecord | null, text: string | null): string => (before ? `${formatFy(before.year)}: ${text ?? missingValue}` : 'No earlier year to compare')
const doubtBadge = (record: YearRecord): Badge | null => (record.unitSuspicion ? { text: 'Unit in doubt', spoken: 'As filed. The unit looks wrong.', tone: 'warn' } : null)

export function amountKpi(period: Period, metric: 'revenue' | 'profit'): Kpi {
  const { now, before } = period
  const inr = now[metric]?.inr ?? null
  const loss = metric === 'profit' && inr !== null && inr < 0
  const was = before?.[metric]?.inr ?? null
  return {
    label: metric === 'revenue' ? 'Revenue' : loss ? 'Loss' : 'Profit',
    value: inr === null ? missingValue : formatShort(loss ? Math.abs(inr) : inr),
    loss,
    badge: doubtBadge(now) ?? (before ? badgeOf(compareRecords(now, before, metric).change, period) : null),
    note: noteFor(before, was === null ? null : formatShort(was)),
  }
}

export function costsKpi(period: Period): Kpi {
  const { now, before } = period
  const [costs, was] = [impliedCosts(now), before ? impliedCosts(before) : null]
  const compared = [now, before].every((record) => record && isReliable(record))
  return {
    label: 'Costs',
    value: costs === null ? missingValue : formatShort(costs),
    loss: false,
    badge: doubtBadge(now) ?? (compared ? badgeOf(compareAmounts(costs, was), period, false) : null),
    note: noteFor(before, was === null ? null : formatShort(was)),
  }
}

export function marginKpi({ now, before }: Period): Kpi {
  const [margin, was] = [marginOf(now), before ? marginOf(before) : null]
  const points = margin === null || was === null ? null : (margin - was) * 100
  const text = points === null ? '' : `${points > 0 ? '+' : points < 0 ? '−' : ''}${Math.abs(points).toFixed(1)} pts`
  return {
    label: 'Profit margin',
    value: margin === null ? missingValue : formatMargin(margin),
    loss: margin !== null && margin < 0,
    badge: points === null ? null : { text, spoken: `${text}: percentage points`, tone: points < 0 ? 'bad' : 'accent' },
    note: noteFor(before, was === null ? null : formatMargin(was)),
  }
}

export function fundingKpi({ company }: Analysis): Kpi {
  const { paidIn, borrowed, raised, entries } = fundingOf(company)
  return {
    label: 'Money raised',
    value: raised > 0 ? formatShort(raised) : missingValue,
    loss: false,
    badge: entries.some((entry) => entry.dateInDoubt) ? { text: 'Check loan dates', spoken: 'The loan dates do not add up', tone: 'warn' } : null,
    note: raised > 0 ? [paidIn > 0 && `Shares ${formatShort(paidIn)}`, borrowed > 0 && `Loan ${formatShort(borrowed)}`].filter(Boolean).join(', ') : 'No share or loan filings',
  }
}

export function shareholdersKpi({ company }: Analysis): Kpi {
  const counts = shareholdersOf(company)
  const [last, previous] = [counts.at(-1), counts.at(-2)]
  return {
    label: 'Shareholders',
    value: last ? String(last.count) : missingValue,
    loss: false,
    badge: last ? { text: `As of ${formatFy(last.year)}`, spoken: `From the ${formatFy(last.year)} annual return`, tone: 'plain' } : null,
    note: previous ? `${formatFy(previous.year)}: ${previous.count}` : last ? 'One annual return on file' : 'No annual returns',
  }
}

export interface Signal {
  title: string
  detail: string
  kind: 'Opportunity' | 'Strength' | 'Watch' | 'Check'
  href: string
}

/** What the figures point to, by fixed rules. Each one restates a calculation; none is a prediction. */
export function buildSignals(period: Period): Signal[] {
  const { now, before } = period
  if (!before || !isReliable(now) || !isReliable(before)) return []
  const [sales, profit] = (['revenue', 'profit'] as const).map((metric) => compareRecords(now, before, metric).change)
  const [margin, was] = [marginOf(now), marginOf(before)]
  const base = formatFy(before.year)
  const signals: Signal[] = []
  if (sales?.kind === 'percent' && profit?.kind === 'percent') {
    const faster = profit.ratio > sales.ratio
    signals.push({
      title: faster ? 'Profit is growing faster than revenue' : 'Profit is growing slower than revenue',
      detail: `Profit ${profit.ratio < 0 ? 'fell' : 'rose'} ${formatPercent(Math.abs(profit.ratio))} and revenue ${sales.ratio < 0 ? 'fell' : 'rose'} ${formatPercent(Math.abs(sales.ratio))} since ${base}`,
      kind: faster ? 'Opportunity' : 'Watch',
      href: '/revenue',
    })
  } else if (profit?.kind === 'described') signals.push({ title: profit.text, detail: `${formatFy(now.year)} against ${base}`, kind: profit.direction === 'up' ? 'Strength' : 'Watch', href: '/revenue' })
  if (margin !== null && was !== null && margin !== was)
    signals.push({ title: margin > was ? 'Keeping more of each sale' : 'Keeping less of each sale', detail: `Margin went from ${formatMargin(was)} to ${formatMargin(margin)}`, kind: margin > was ? 'Strength' : 'Watch', href: '/revenue' })
  return signals
}

export { shortUnits }
E
sed -i "s/^export { shortUnits }$//; s/, shortUnits } from/ } from/; /^import { compareAmounts } from/d; s/import { compareRecords, impliedCosts/import { compareAmounts, compareRecords, impliedCosts/" src/narrative/period.ts
python - <<'E'
f='src/app/store.ts'; s=open(f,encoding='utf8').read()
def r(a,b):
    global s
    assert a in s,a; s=s.replace(a,b)
r("  selectedYear: number | null\n","  /** The year on screen and the earlier one it is compared with. Null means the best default. */\n  selectedYear: number | null\n  againstYear: number | null\n")
r("  selectYear: (year: number) => void\n","  selectYear: (year: number) => void\n  selectAgainst: (year: number) => void\n")
r("selectedYear: analysis.latestYear })","selectedYear: plainOverview(analysis)?.record.year ?? analysis.latestYear, againstYear: null })")
r("fileName, selectedYear: null })","fileName, selectedYear: null, againstYear: null })")
r("    selectedYear: null,\n    loadSample","    selectedYear: null,\n    againstYear: null,\n    loadSample")
r("selectYear: (year) => set({ selectedYear: year }),","selectYear: (year) => set({ selectedYear: year, againstYear: null }),\n    selectAgainst: (year) => set({ againstYear: year }),")
r("import { analyze, type Analysis } from '../data/analyze'\n","import { analyze, type Analysis } from '../data/analyze'\nimport { plainOverview } from '../narrative/plain'\n")
open(f,'w',encoding='utf8',newline='\n').write(s)
E
description: Set up the copper tokens, logo, year selection and comparison wording
```

</details>

<details><summary>Bash: Write the sidebar, header, search and year pickers</summary>

```
command: cd C:/dev/filesure
cat > src/app/pages.ts <<'E'
import { ArrowLeftRight, ChartColumn, Database, FileText, Files, Landmark, LayoutGrid, Lightbulb, TrendingUp, type LucideIcon } from 'lucide-react'

export interface PageLink {
  to: string
  label: string
  Icon: LucideIcon
}

export const PAGES: PageLink[] = [
  { to: '/', label: 'Overview', Icon: LayoutGrid },
  { to: '/performance', label: 'Financial Performance', Icon: ChartColumn },
  { to: '/revenue', label: 'Revenue & Profit', Icon: TrendingUp },
  { to: '/balance-sheet', label: 'Balance Sheet', Icon: Landmark },
  { to: '/cash-flow', label: 'Cash Flow', Icon: ArrowLeftRight },
  { to: '/filings', label: 'Filing History', Icon: Files },
  { to: '/quality', label: 'Data Quality', Icon: Database },
  { to: '/insights', label: 'AI Insights', Icon: Lightbulb },
]
export const FILE_ICON = FileText
E
sed -i '/FILE_ICON/d; s/ FileText,//' src/app/pages.ts
cat > src/app/search.ts <<'E'
import type { Analysis } from '../data/analyze'
import { formatFyLong, shortUnits } from '../data/format'
import { buildFilingList } from '../narrative/filingList'
import { buildFindings } from '../narrative/findings'
import { PAGES } from './pages'

export interface Hit {
  kind: 'Page' | 'Year' | 'Filing' | 'Problem'
  title: string
  detail: string
  to: string
}

const MOST = 7

/** Everything the search box can find: pages, years, filings and problems. */
export function searchable(analysis: Analysis): (Hit & { text: string })[] {
  const hits: Hit[] = [
    ...PAGES.map((page): Hit => ({ kind: 'Page', title: page.label, detail: 'Open the page', to: page.to })),
    ...analysis.company.years.toReversed().map((record): Hit => ({
      kind: 'Year',
      title: formatFyLong(record.year),
      detail: record.status === 'missing' ? 'No accounts on file' : 'What happened that year',
      to: `/performance#year-${record.year}`,
    })),
    ...buildFindings(analysis).map((finding): Hit => ({ kind: 'Problem', title: finding.short, detail: 'Data quality', to: `/quality#${finding.id}` })),
    ...buildFilingList(analysis).map((entry): Hit => ({ kind: 'Filing', title: `${entry.id ?? 'No number'}: ${shortUnits(entry.what)}`, detail: entry.date, to: `/filings?q=${encodeURIComponent(entry.id ?? entry.what)}` })),
  ]
  return hits.map((hit) => ({ ...hit, text: `${hit.kind} ${hit.title} ${hit.title.replace('–', '-')} ${hit.detail}`.toLowerCase() }))
}

export function find(all: (Hit & { text: string })[], question: string): Hit[] {
  const words = question.toLowerCase().split(/\s+/).filter(Boolean)
  return words.length === 0 ? [] : all.filter((hit) => words.every((word) => hit.text.includes(word))).slice(0, MOST)
}
E
cat > src/app/Header.tsx <<'E'
import { Bell, ChevronDown, FolderOpen, Menu, RotateCcw, Search } from 'lucide-react'
import { useEffect, useMemo, useRef, useState, type ReactNode, type Ref } from 'react'
import { Link, useNavigate } from 'react-router'
import type { Analysis } from '../data/analyze'
import { formatDate, formatFy, formatFyLong, shortCompanyName } from '../data/format'
import { buildFindings } from '../narrative/findings'
import { periodOf } from '../narrative/period'
import type { YearRecord } from '../data/types'
import { FilePicker } from './OpenFile'
import styles from './Header.module.css'
import { find, searchable } from './search'
import { useCompany } from './store'

/** Closes a small panel on Escape or on a press outside it. */
function useDismiss(open: boolean, close: () => void) {
  const box = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const outside = (event: PointerEvent) => {
      if (event.target instanceof Node && !box.current?.contains(event.target)) close()
    }
    document.addEventListener('pointerdown', outside)
    return () => document.removeEventListener('pointerdown', outside)
  }, [open, close])
  return box
}

function SearchBox({ analysis }: { analysis: Analysis }) {
  const [text, setText] = useState('')
  const [at, setAt] = useState(0)
  const [open, setOpen] = useState(false)
  const all = useMemo(() => searchable(analysis), [analysis])
  const hits = useMemo(() => find(all, text), [all, text])
  const navigate = useNavigate()
  const close = useMemo(() => () => setOpen(false), [])
  const box = useDismiss(open, close)
  const shown = open && text.trim() !== ''
  const go = (to: string | undefined) => {
    if (!to) return
    setText('')
    setOpen(false)
    void navigate(to)
  }
  return (
    <div ref={box} className={styles.search}>
      <Search size={17} strokeWidth={1.8} aria-hidden />
      <input
        type="search"
        role="combobox"
        aria-label="Search years, filings and problems"
        aria-expanded={shown}
        aria-controls="search-results"
        aria-activedescendant={shown && hits[at] ? `hit-${at}` : undefined}
        placeholder="Search a year, filing or page…"
        maxLength={80}
        value={text}
        onFocus={() => setOpen(true)}
        onChange={(event) => {
          setText(event.target.value)
          setAt(0)
          setOpen(true)
        }}
        onKeyDown={(event) => {
          if (event.key === 'Escape') setOpen(false)
          if (event.key === 'Tab') setOpen(false)
          if (event.key === 'Enter') go(hits[at]?.to)
          if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
            event.preventDefault()
            setAt((now) => (hits.length === 0 ? 0 : (now + (event.key === 'ArrowDown' ? 1 : -1) + hits.length) % hits.length))
          }
        }}
      />
      <ul id="search-results" role="listbox" aria-label="Results" className={styles.results} hidden={!shown}>
        {hits.map((hit, index) => (
          <li key={`${hit.kind}-${hit.to}-${index}`} id={`hit-${index}`} role="option" aria-selected={index === at} onPointerMove={() => setAt(index)} onClick={() => go(hit.to)}>
            <span>{hit.kind}</span>
            <strong>{hit.title}</strong>
            <small>{hit.detail}</small>
          </li>
        ))}
        {shown && hits.length === 0 && <li className={styles.nothing}>Nothing matches. Try a year, a form or a name.</li>}
      </ul>
    </div>
  )
}

const optionText = (record: YearRecord, text: string) => `${text}${record.status === 'missing' ? ' (missing)' : record.unitSuspicion ? ' (unit in doubt)' : ''}`

function YearPickers({ analysis }: { analysis: Analysis }) {
  const { selectedYear, againstYear, selectYear, selectAgainst } = useCompany()
  const period = periodOf(analysis, selectedYear, againstYear)
  const { years } = analysis.company
  if (!period) return null
  const earlier = years.filter((record) => record.year < period.now.year)
  return (
    <div className={styles.pickers}>
      <label>
        <span className="sr-only">Financial year</span>
        <select value={period.now.year} onChange={(event) => selectYear(Number(event.target.value))}>
          {years.toReversed().map((record) => (
            <option key={record.year} value={record.year}>
              {optionText(record, formatFyLong(record.year))}
            </option>
          ))}
        </select>
        <ChevronDown size={14} aria-hidden />
      </label>
      <label data-second>
        <span className="sr-only">Compare with</span>
        <select value={period.before?.year ?? ''} disabled={earlier.length === 0} onChange={(event) => selectAgainst(Number(event.target.value))}>
          {earlier.length === 0 && <option value="">No earlier year</option>}
          {earlier.toReversed().map((record) => (
            <option key={record.year} value={record.year}>
              {optionText(record, `vs. ${formatFyLong(record.year)}`)}
            </option>
          ))}
        </select>
        <ChevronDown size={14} aria-hidden />
      </label>
    </div>
  )
}

function Popup({ label, className, button, children }: { label: string; className: string | undefined; button: ReactNode; children: (close: () => void) => ReactNode }) {
  const [open, setOpen] = useState(false)
  const close = useMemo(() => () => setOpen(false), [])
  const box = useDismiss(open, close)
  const trigger = useRef<HTMLButtonElement>(null)
  return (
    <div
      ref={box}
      className={styles.popup}
      onKeyDown={(event) => {
        if (event.key !== 'Escape' || !open) return
        close()
        trigger.current?.focus()
      }}
    >
      <button ref={trigger} type="button" className={className} aria-label={label} aria-expanded={open} onClick={() => setOpen(!open)}>
        {button}
      </button>
      {open && <div className={styles.panel}>{children(close)}</div>}
    </div>
  )
}

const initials = (name: string) =>
  name
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join('')

/** The company, the search, the two years every page follows, the alerts and the company menu. */
export function Header({ analysis, onMenu, menuRef, ask }: { analysis: Analysis | null; onMenu: () => void; menuRef: Ref<HTMLButtonElement>; ask: ReactNode }) {
  const { fileName, loadSample } = useCompany()
  const company = analysis?.company
  const name = company ? (company.name ?? 'Company name not reported') : ''
  const serious = useMemo(() => (analysis ? buildFindings(analysis).filter((finding) => finding.serious) : []), [analysis])
  const started = company?.filings.find((filing) => filing.form.toLowerCase() === 'incorporation')?.filed.iso
  const [first, last] = [company?.years[0], company?.years.at(-1)]
  return (
    <header className={styles.header}>
      <button ref={menuRef} type="button" className={styles.menu} aria-label="Open the menu" onClick={onMenu}>
        <Menu size={21} aria-hidden />
      </button>
      <div className={styles.company}>
        <p className={styles.name}>
          <strong title={name}>{name}</strong>
          {company?.note && fileName === null && <span title={company.note}>Made-up sample</span>}
          {fileName !== null && <span title={fileName}>Your file</span>}
        </p>
        {company && (
          <p className={styles.ids}>
            {started && `Registered ${formatDate(started)} · `}
            {company.filings.length} filings{first && last && ` · ${formatFy(first.year)}–${formatFy(last.year)}`}
            <i> · CIN not in this file</i>
          </p>
        )}
      </div>
      {analysis && (
        <>
          <SearchBox key={name} analysis={analysis} />
          <YearPickers analysis={analysis} />
          {ask}
          <Popup
            label={serious.length === 0 ? 'Alerts: none' : `Alerts: ${serious.length} to check`}
            className={styles.round}
            button={
              <>
                <Bell size={18} strokeWidth={1.8} aria-hidden />
                {serious.length > 0 && <i aria-hidden />}
              </>
            }
          >
            {(close) => (
              <>
                <h2>{serious.length === 0 ? 'Nothing needs a check' : `${serious.length} to check`}</h2>
                <ul>
                  {serious.map((finding) => (
                    <li key={finding.id}>
                      <Link to={`/quality#${finding.id}`} onClick={close}>
                        {finding.short}
                      </Link>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </Popup>
        </>
      )}
      <Popup label="Company menu" className={styles.avatar} button={<span aria-hidden>{company?.name ? initials(company.name) : '–'}</span>}>
        {(close) => (
          <>
            <h2>{company?.name ? shortCompanyName(company.name) : 'No company open'}</h2>
            <p>{fileName === null ? 'The sample company' : `From ${fileName}`}</p>
            <FilePicker onChosen={close}>
              {(choose) => (
                <button type="button" onClick={choose}>
                  <FolderOpen size={17} aria-hidden />
                  Open a filings file (JSON)
                </button>
              )}
            </FilePicker>
            {fileName !== null && (
              <button
                type="button"
                onClick={() => {
                  close()
                  void loadSample()
                }}
              >
                <RotateCcw size={17} aria-hidden />
                Back to the sample company
              </button>
            )}
          </>
        )}
      </Popup>
    </header>
  )
}
E
cat > src/app/OpenFile.tsx <<'E'
import { useRef, type ReactNode } from 'react'
import { useCompany } from './store'

/** Lets any button open a filings file. The file is read in this browser and is not uploaded. */
export function FilePicker({ children, onChosen }: { children: (choose: () => void) => ReactNode; onChosen?: () => void }) {
  const input = useRef<HTMLInputElement>(null)
  const openFile = useCompany((state) => state.openFile)
  return (
    <>
      {children(() => input.current?.click())}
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
          onChosen?.()
          window.scrollTo(0, 0)
          void openFile(file)
        }}
      />
    </>
  )
}
E
cat > src/app/Frame.tsx <<'E'
import { X } from 'lucide-react'
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Link, NavLink, useLocation } from 'react-router'
import { formatDate } from '../data/format'
import { ChatButton } from '../features/assistant/ChatButton'
import { useAssistant } from '../features/assistant/store'
import { buildFindings } from '../narrative/findings'
import { LogoMark } from '../shared/brand/Logo'
import styles from './Frame.module.css'
import { Header } from './Header'
import { PAGES } from './pages'
import { useCompany } from './store'

/** The page frame: links on the left, the company on top, and the analyst docked on the right edge. */
export function Frame({ children }: { children: ReactNode }) {
  const { view, fileName } = useCompany()
  const { pathname } = useLocation()
  const [menu, setMenu] = useState(false)
  const opener = useRef<HTMLButtonElement>(null)
  const side = useRef<HTMLDivElement>(null)
  const analysis = view.status === 'ready' ? view.analysis : null
  const problems = useMemo(() => (analysis ? buildFindings(analysis).filter((finding) => finding.serious).length : 0), [analysis])
  const newest = useMemo(() => analysis?.company.filings.flatMap((filing) => filing.filed.iso ?? []).sort().at(-1), [analysis])

  const startCompany = useAssistant((state) => state.startCompany)
  const chatName = analysis && `${analysis.company.name ?? ''}:${fileName ?? 'sample'}`
  useEffect(() => {
    if (chatName !== null) startCompany(chatName)
  }, [chatName, startCompany])
  useEffect(() => {
    if (menu) side.current?.querySelector('button')?.focus()
  }, [menu])
  const close = () => {
    setMenu(false)
    opener.current?.focus()
  }

  return (
    <div className={styles.frame} data-menu={menu}>
      <a className={styles.skip} href="#main">
        Skip to content
      </a>
      <div ref={side} className={styles.side} onKeyDown={(event) => event.key === 'Escape' && menu && close()}>
        <div className={styles.brand}>
          <Link to="/" aria-label="FileSure, go to the overview" onClick={() => setMenu(false)}>
            <LogoMark size={32} />
            <span>
              FileSure
              <small>Financial intelligence</small>
            </span>
          </Link>
          <button type="button" aria-label="Close the menu" onClick={close}>
            <X size={20} aria-hidden />
          </button>
        </div>
        <nav aria-label="Main">
          {PAGES.map(({ to, label, Icon }) => (
            <NavLink key={to} to={to} end={to === '/'} aria-label={label} onClick={() => setMenu(false)}>
              <Icon size={18} strokeWidth={1.7} aria-hidden />
              {label}
              {to === '/quality' && problems > 0 && <b aria-hidden>{problems}</b>}
              <i aria-hidden />
            </NavLink>
          ))}
        </nav>
        {newest && (
          <p className={styles.foot}>
            <i aria-hidden />
            Latest filing · {formatDate(newest)}
          </p>
        )}
      </div>
      <button type="button" className={styles.shade} aria-hidden tabIndex={-1} onClick={close} />
      <div className={styles.body}>
        <Header analysis={analysis} menuRef={opener} onMenu={() => setMenu(true)} ask={analysis && <ChatButton analysis={analysis} ownFile={fileName !== null} />} />
        <main id="main" tabIndex={-1} className={styles.main}>
          <div key={pathname} className={styles.page}>
            {children}
          </div>
        </main>
      </div>
    </div>
  )
}
E
cat > src/app/Frame.module.css <<'E'
.frame {
  --side: 14.75rem;
  min-height: 100vh;
}
.skip {
  position: fixed;
  top: var(--s2);
  left: var(--s2);
  z-index: 80;
  padding: var(--s3) var(--s4);
  border-radius: var(--radius-sm);
  background: var(--surface);
  transform: translateY(-200%);
}
.skip:focus {
  transform: none;
}
.side {
  position: fixed;
  inset: 0 auto 0 0;
  z-index: 40;
  display: flex;
  flex-direction: column;
  width: var(--side);
  border-right: 1px solid var(--side-edge);
  background: var(--side-bg);
  color: var(--side-text);
}
.side :focus-visible {
  outline-color: #e08968;
}
.brand {
  display: flex;
  align-items: center;
  height: 78px;
  padding: 0 1.25rem;
  border-bottom: 1px solid var(--side-edge);
}
.brand a {
  display: flex;
  flex: 1;
  align-items: center;
  gap: 11px;
  color: #fff;
  font-size: 1.0625rem;
  font-weight: var(--heavy);
  line-height: 1.2;
  text-decoration: none;
}
.brand small {
  display: block;
  color: #a19fa9;
  font-size: 0.75rem;
  font-weight: var(--regular);
}
.brand button {
  display: none;
}
.side nav {
  display: grid;
  gap: 3px;
  padding: 1rem;
  overflow-y: auto;
}
.side nav a {
  display: flex;
  align-items: center;
  gap: 11px;
  min-height: 38px;
  padding: 0 11px;
  border-radius: 8px;
  color: var(--side-text);
  font-size: 0.84375rem;
  text-decoration: none;
  white-space: nowrap;
}
.side nav a:hover {
  background: rgb(255 255 255 / 0.05);
}
.side nav a[aria-current] {
  background: var(--side-active);
  color: #fff;
}
.side nav a[aria-current] svg {
  color: #e08968;
}
.side nav svg {
  flex: none;
}
.side nav b {
  display: grid;
  place-content: center;
  min-width: 22px;
  height: 20px;
  margin-left: auto;
  border: 1px solid rgb(200 90 50 / 0.5);
  border-radius: 10px;
  background: var(--side-active);
  color: #efa98e;
  font-size: 0.75rem;
  font-weight: var(--bold);
}
.side nav a > i {
  display: none;
  width: 7px;
  height: 7px;
  margin-left: auto;
  border-radius: 50%;
  background: var(--accent);
}
.side nav a[aria-current] > i {
  display: block;
}
.side nav b + i {
  margin-left: 0;
}
.foot {
  display: flex;
  align-items: center;
  gap: 9px;
  margin-top: auto;
  padding: 0.875rem 1.25rem;
  border-top: 1px solid var(--side-edge);
  color: #a19fa9;
  font-size: 0.75rem;
}
.foot i {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--accent);
}
.shade {
  display: none;
}
.body {
  padding-left: var(--side);
}
/* The right side leaves room for the docked button, so it never sits on top of the page. */
.main {
  max-width: 106rem;
  margin: 0 auto;
  padding: 1.375rem 3.75rem 2.5rem 1.5rem;
}
.main:focus {
  outline: none;
}
.page {
  container: page / inline-size;
}
@media (max-width: 999px) {
  .body {
    padding-left: 0;
  }
  .side {
    z-index: 70;
    width: min(17rem, 85vw);
    visibility: hidden;
    transform: translateX(-100%);
    transition:
      transform var(--panel) var(--ease),
      visibility 0s var(--panel);
  }
  .frame[data-menu='true'] .side {
    visibility: visible;
    transform: none;
    transition: transform var(--panel) var(--ease);
  }
  .frame[data-menu='true'] .shade {
    position: fixed;
    inset: 0;
    z-index: 65;
    display: block;
    border: 0;
    background: rgb(23 22 27 / 0.45);
  }
  .brand {
    padding-right: 0.5rem;
  }
  .brand button {
    display: grid;
    place-content: center;
    width: 44px;
    height: 44px;
    border: 0;
    background: none;
    color: #fff;
  }
  .side nav a {
    min-height: 46px;
    font-size: 0.9375rem;
  }
  .main {
    padding: 1rem 1rem 2.5rem;
  }
}
E
cat > src/app/Header.module.css <<'E'
.header {
  position: sticky;
  top: 0;
  z-index: 30;
  display: flex;
  align-items: center;
  gap: 12px;
  height: 78px;
  padding: 0 1.5rem;
  border-bottom: 1px solid var(--line);
  background: var(--surface);
}
.menu {
  display: none;
}
.company {
  flex: 1 1 14rem;
  min-width: 0;
}
.name {
  display: flex;
  align-items: center;
  gap: 10px;
}
.name strong {
  overflow: hidden;
  font-size: 1.1875rem;
  font-weight: var(--heavy);
  letter-spacing: -0.015em;
  line-height: 1.35;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.name span {
  flex: none;
  padding: 2px 9px;
  border-radius: 20px;
  background: var(--accent-tint);
  color: var(--accent-dark);
  font-size: 0.75rem;
  font-weight: 500;
}
.ids {
  overflow: hidden;
  color: var(--ink-soft);
  font-family: var(--mono);
  font-size: 0.75rem;
  letter-spacing: -0.02em;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.ids i {
  font-style: normal;
}
.search {
  position: relative;
  display: flex;
  flex: 0 1 16.5rem;
  align-items: center;
  gap: 8px;
  min-width: 9rem;
  height: 38px;
  padding: 0 12px;
  border: 1px solid var(--line-strong);
  border-radius: 9px;
  background: var(--surface);
  color: var(--ink-soft);
}
.search:focus-within {
  border-color: var(--accent);
  box-shadow: 0 0 0 2px var(--accent-line);
}
.search svg {
  flex: none;
}
.search input {
  flex: 1;
  width: 100%;
  min-width: 0;
  height: 100%;
  border: 0;
  outline: 0;
  background: none;
  color: var(--ink);
  font-size: var(--t-small);
}
.search input::placeholder {
  color: var(--ink-soft);
  opacity: 1;
}
.results,
.panel {
  position: absolute;
  top: calc(100% + 8px);
  right: 0;
  z-index: 5;
  border: 1px solid var(--line);
  border-radius: 12px;
  background: var(--surface);
  box-shadow: var(--shadow-float);
  color: var(--ink);
}
.results {
  width: max(100%, 24rem);
  padding: 6px;
}
.results[hidden] {
  display: none;
}
.results li {
  display: grid;
  grid-template-columns: 4rem minmax(0, 1fr) auto;
  align-items: center;
  gap: 8px;
  min-height: 40px;
  padding: 4px 10px;
  border-radius: 8px;
  font-size: var(--t-small);
  cursor: pointer;
}
.results li[aria-selected='true'] {
  background: var(--accent-tint);
}
.results li span,
.results li small {
  color: var(--ink-soft);
  font-size: 0.75rem;
}
.results strong {
  overflow: hidden;
  font-weight: 500;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.results .nothing {
  display: block;
  padding: 10px;
  color: var(--ink-soft);
  cursor: default;
}
.pickers {
  display: flex;
  flex: none;
  padding: 3px;
  border-radius: 10px;
  background: #f1efea;
}
.pickers label {
  position: relative;
  display: flex;
  align-items: center;
}
.pickers select {
  height: 32px;
  max-width: 9.75rem;
  padding: 0 26px 0 11px;
  border: 1px solid transparent;
  border-radius: 8px;
  background: none;
  font-size: var(--t-small);
  font-weight: 500;
  text-overflow: ellipsis;
  appearance: none;
}
.pickers label:first-child select {
  border-color: var(--line);
  background: var(--surface);
  box-shadow: 0 1px 2px rgb(23 22 27 / 0.06);
}
.pickers [data-second] select {
  color: var(--ink-soft);
  font-weight: var(--regular);
}
.pickers svg {
  position: absolute;
  right: 8px;
  pointer-events: none;
}
.popup {
  position: relative;
  flex: none;
}
.round,
.avatar {
  position: relative;
  display: grid;
  place-content: center;
  width: 38px;
  height: 38px;
  border: 1px solid var(--line-strong);
  border-radius: 50%;
  background: var(--surface);
}
.round:hover {
  background: var(--sunk);
}
.round i {
  position: absolute;
  top: 8px;
  right: 9px;
  width: 8px;
  height: 8px;
  border: 1.5px solid #fff;
  border-radius: 50%;
  background: var(--accent);
}
.avatar {
  border-color: var(--accent);
  background: var(--accent-tint);
  color: var(--accent-dark);
  font-size: var(--t-small);
  font-weight: var(--bold);
}
.panel {
  width: 18rem;
  padding: 14px 8px 8px;
}
.panel h2,
.panel p {
  padding: 0 10px;
}
.panel h2 {
  font-size: var(--t-body);
}
.panel p {
  margin-bottom: 6px;
  overflow: hidden;
  color: var(--ink-soft);
  font-size: 0.75rem;
  text-overflow: ellipsis;
}
.panel a,
.panel button {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  min-height: 42px;
  padding: 0 10px;
  border: 0;
  border-radius: 8px;
  background: none;
  color: var(--ink);
  font-size: var(--t-small);
  text-align: left;
  text-decoration: none;
}
.panel :is(a, button):hover {
  background: var(--accent-tint);
}
.panel svg {
  color: var(--accent);
}
@media (max-width: 1279px) {
  .ids i {
    display: none;
  }
  .search {
    flex-basis: 11rem;
  }
}
@media (max-width: 999px) {
  .header {
    flex-wrap: wrap;
    gap: 8px;
    height: auto;
    padding: 8px 1rem 10px;
  }
  .menu {
    display: grid;
    flex: none;
    place-content: center;
    width: 44px;
    height: 44px;
    margin-left: -10px;
    border: 0;
    background: none;
  }
  .company {
    flex: 1 1 0;
  }
  .name strong {
    font-size: 1rem;
  }
  .round,
  .avatar {
    width: 44px;
    height: 44px;
  }
  .search {
    flex: 1 1 10rem;
    order: 5;
    height: 44px;
  }
  .pickers {
    order: 6;
  }
  .pickers select {
    height: 38px;
  }
  .results {
    right: auto;
    left: 0;
    width: min(24rem, calc(100vw - 2rem));
  }
}
@media (max-width: 599px) {
  .name span {
    display: none;
  }
  .search {
    display: none;
  }
  .pickers {
    flex: 1 0 100%;
  }
  .pickers label {
    flex: 1;
  }
  .pickers select {
    width: 100%;
    max-width: none;
  }
  .panel {
    position: fixed;
    top: 64px;
    right: 1rem;
  }
}
E
description: Write the sidebar, header, search and year pickers
```

</details>

Now the charts: bevelled bars, revenue and trend line, profit area with the margin line below, bridges, donut, and radar.

<details><summary>Bash: Write the chart components</summary>

```
command: cd C:/dev/filesure/src/shared/charts
cat > theme.tsx <<'E'
import type { ReactNode } from 'react'
import styles from './charts.module.css'

export const COLOR = {
  copper: '#c85a32',
  bronze: '#8f3d1e',
  terracotta: '#d97a54',
  sand: '#eed8ce',
  slate: '#3f3e46',
  slateMid: '#787680',
  bad: '#a63a2b',
  warn: '#9e6b1e',
  grid: '#ebe8e1',
  axis: '#d8d4cb',
  text: '#5c5b63',
} as const

export const TICK = { fill: COLOR.text, fontSize: 12 } as const
/** Bars grow in once, briefly. Nothing moves for people who prefer less motion. */
export const still = (): boolean => window.matchMedia('(prefers-reduced-motion: reduce)').matches

export type Tone = 'copper' | 'bronze' | 'slate' | 'sand' | 'bad'
const LIGHT: Record<Tone, [string, string]> = {
  copper: ['#d9764f', '#b84f2a'],
  bronze: ['#a5502f', '#7c3318'],
  slate: ['#56555e', '#35343b'],
  sand: ['#f3e2da', '#e6cbbe'],
  bad: ['#b9503f', '#98321f'],
}

/** Shared fills. Each chart has its own copy, so its ids carry the chart's name. */
export function Fills({ id }: { id: string }) {
  return (
    <defs>
      {(Object.keys(LIGHT) as Tone[]).map((tone) => (
        <linearGradient key={tone} id={`${id}-${tone}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={LIGHT[tone][0]} />
          <stop offset="1" stopColor={LIGHT[tone][1]} />
        </linearGradient>
      ))}
      <linearGradient id={`${id}-fade`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={COLOR.bronze} stopOpacity="0.26" />
        <stop offset="1" stopColor={COLOR.bronze} stopOpacity="0.02" />
      </linearGradient>
      <pattern id={`${id}-doubt`} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <rect width="6" height="6" fill="#f8f0e2" />
        <rect width="3" height="6" fill={COLOR.warn} />
      </pattern>
    </defs>
  )
}

interface BlockProps {
  x: number
  y: number
  width: number
  height: number
  fill: string
  /** Which corners are rounded: the top, the bottom for a loss, or all four for a floating step. */
  round?: 'top' | 'bottom' | 'all'
}

/** One bar with softly rounded corners and a fine light edge along its top and left. */
export function Block({ x, y, width, height, fill, round = 'top' }: BlockProps) {
  if (height <= 0 || width <= 0) return null
  const r = Math.min(6, height / (round === 'all' ? 2 : 1), width / 2)
  const [top, bottom] = [round === 'bottom' ? 0 : r, round === 'top' ? 0 : r]
  const [right, low] = [x + width, y + height]
  const shape = `M${x} ${low - bottom}V${y + top}Q${x} ${y} ${x + top} ${y}H${right - top}Q${right} ${y} ${right} ${y + top}V${low - bottom}Q${right} ${low} ${right - bottom} ${low}H${x + bottom}Q${x} ${low} ${x} ${low - bottom}Z`
  return (
    <>
      <path d={shape} fill={fill} />
      {height > 12 && round !== 'bottom' && (
        <path d={`M${x + 1.5} ${low - bottom - 2}V${y + top}Q${x + 1.5} ${y + 1.5} ${x + top} ${y + 1.5}H${right - top}`} fill="none" stroke="#fff" strokeOpacity="0.32" strokeWidth="1.5" />
      )}
    </>
  )
}

/** The white card that follows the pointer. */
export function HoverCard({ title, rows, note }: { title: string; rows: [string, string][]; note?: string | null }) {
  return (
    <div className={styles.hover}>
      <p>{title}</p>
      <dl>
        {rows.map(([name, value]) => (
          <div key={name}>
            <dt>{name}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      {note && <small>{note}</small>}
    </div>
  )
}

/** What Recharts hands to a drawing function, reduced to what is used here. */
export interface Drawn<Row> {
  x: number
  y: number
  width: number
  height: number
  payload: Row
  background?: { x: number; y: number; width: number; height: number }
}

/** The row under the pointer, or null. */
export const hovered = <Row,>(active: unknown, payload: unknown): Row | null => {
  if (active !== true || !Array.isArray(payload)) return null
  const [first] = payload as { payload?: Row }[]
  return first?.payload ?? null
}

export const Frame = ({ height, label, children }: { height: string; label: string; children: ReactNode }) => (
  <div className={styles.frame} style={{ height }} role="group" aria-label={label}>
    {children}
  </div>
)
E
cat > charts.module.css <<'E'
.frame {
  position: relative;
  width: 100%;
  min-width: 0;
}
.frame svg {
  overflow: visible;
}
.frame :global(.recharts-surface):focus {
  outline: none;
}
.hover {
  min-width: 11rem;
  padding: 10px 12px;
  border: 1px solid var(--line);
  border-radius: 10px;
  background: #fff;
  box-shadow: var(--shadow-float);
  color: var(--ink);
  font-size: var(--t-small);
}
.hover p {
  color: var(--ink-soft);
  font-size: 0.75rem;
}
.hover dl > div {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  padding-top: 3px;
}
.hover dd {
  font-weight: var(--bold);
  white-space: nowrap;
}
.hover small {
  display: block;
  max-width: 14rem;
  margin-top: 5px;
  color: var(--ink-soft);
  font-size: 0.75rem;
}
.year {
  cursor: pointer;
  outline: none;
}
.year .hit {
  fill: transparent;
}
.year:focus-visible .hit {
  stroke: var(--accent);
  stroke-width: 2;
}
.value {
  fill: var(--ink);
  font-size: 12.5px;
  font-weight: 600;
  text-anchor: middle;
  paint-order: stroke;
  stroke: #fff;
  stroke-width: 4px;
  stroke-linejoin: round;
}
.value[data-now='true'] {
  font-size: 14px;
}
.value[data-loss='true'] {
  fill: var(--bad-ink);
}
.value[data-doubt='true'] {
  fill: var(--warn-ink);
}
.gap {
  fill: none;
  stroke: var(--slate-3);
  stroke-dasharray: 4 3;
}
.gapText {
  fill: var(--ink-soft);
  font-size: 11.5px;
  text-anchor: middle;
}
.pair {
  display: grid;
  gap: 2px;
}
.caption {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 2px 1.125rem;
  color: var(--ink-soft);
  font-size: 0.75rem;
}
.caption span::before {
  display: inline-block;
  width: 16px;
  margin-right: 7px;
  border-top: 2.5px solid var(--key);
  vertical-align: middle;
  content: '';
}
.caption [data-dash]::before {
  border-top-style: dashed;
}
.caption [data-block]::before {
  width: 10px;
  height: 10px;
  border: 0;
  border-radius: 3px;
  background: var(--key);
}
.middle {
  position: absolute;
  inset: 0;
  display: grid;
  align-content: center;
  justify-items: center;
  pointer-events: none;
}
.middle strong {
  font-size: 1.0625rem;
  font-weight: var(--heavy);
}
.middle span {
  color: var(--ink-soft);
  font-size: 0.75rem;
}
E
cat > RevenueChart.tsx <<'E'
import { Bar, CartesianGrid, ComposedChart, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import type { TrendPoint } from '../../data/chart'
import { formatFy, formatFyLong, formatMargin, formatShort } from '../../data/format'
import styles from './charts.module.css'
import { inUnit, ticksFor, unitFor } from './scale'
import { Block, COLOR, Drawn, Fills, Frame, HoverCard, hovered, still, TICK } from './theme'

interface Row {
  point: TrendPoint
  name: string
  /** Bar height in the chart's unit. A missing year has no height and is drawn as a dashed gap. */
  value: number
  /** Joins only years that can be compared, so it breaks at a gap or a doubtful year. */
  line: number | null
}

const spoken = (point: TrendPoint): string => {
  if (point.missing) return `${point.label}: no accounts on file. Open the year`
  const money = (inr: number | null, word: string) => (inr === null ? `${word} not reported` : `${inr < 0 ? 'loss' : word} ${formatShort(Math.abs(inr))}`)
  return `${point.label}: ${money(point.revenue, 'revenue')}, ${money(point.profit, 'profit')}${point.ifLikelyUnit ? ', unit in doubt' : ''}. Open the year`
}

/** Revenue by year. Each year is a button that opens its story. */
export default function RevenueChart({ points, current, height = '20rem', onOpen }: { points: TrendPoint[]; current: number; height?: string; onOpen: (year: number, from: Element) => void }) {
  const unit = unitFor(points.map((point) => point.revenue ?? 0))
  const rows = points.map((point): Row => {
    const value = point.revenue === null ? 0 : point.revenue / unit.size
    return { point, name: formatFy(point.year), value, line: point.revenue === null || point.ifLikelyUnit ? null : value }
  })
  const ticks = ticksFor(rows.map((row) => row.value))
  const many = rows.length > 7

  const draw = (raw: unknown) => {
    const { x, y, width, height: tall, payload, background } = raw as Drawn<Row>
    const { point } = payload
    const area = background ?? { x, y, width, height: tall }
    const floor = area.y + area.height
    const doubt = point.ifLikelyUnit !== null
    const now = point.year === current
    const middle = x + width / 2
    const open = (target: Element) => onOpen(point.year, target)
    return (
      <g
        className={styles.year}
        role="button"
        tabIndex={0}
        aria-label={spoken(point)}
        onClick={(event) => open(event.currentTarget)}
        onKeyDown={(event) => {
          if (event.key !== 'Enter' && event.key !== ' ') return
          event.preventDefault()
          open(event.currentTarget)
        }}
      >
        <rect className={styles.hit} x={area.x} y={area.y} width={area.width} height={area.height + 26} rx="6" />
        {point.revenue === null ? (
          <>
            <rect className={styles.gap} x={x + 0.5} y={floor - 92} width={width - 1} height={92} rx="6" />
            <text className={styles.gapText} transform={`translate(${middle + 4} ${floor - 46}) rotate(-90)`}>
              {point.missing ? 'No accounts' : 'Not reported'}
            </text>
          </>
        ) : (
          <>
            <Block x={x} y={Math.min(y, floor - 3)} width={width} height={Math.max(tall, 3)} fill={`url(#revenue-${doubt ? 'doubt' : 'copper'})`} />
            <text className={styles.value} data-now={now} data-doubt={doubt} x={middle} y={Math.min(y, floor - 3) - (payload.line === null ? 8 : 13)}>
              {doubt ? (many && width < 40 ? 'Unit?' : 'Unit in doubt') : inUnit(point.revenue, unit)}
            </text>
          </>
        )}
      </g>
    )
  }

  return (
    <Frame height={height} label={`Revenue by year in ${unit.name}`}>
      <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 640, height: 320 }}>
        <ComposedChart data={rows} margin={{ top: 26, right: 4, bottom: 0, left: 0 }} accessibilityLayer={false}>
          <Fills id="revenue" />
          <CartesianGrid vertical={false} stroke={COLOR.grid} />
          <XAxis dataKey="name" interval={0} tickLine={false} axisLine={{ stroke: COLOR.axis }} tick={{ ...TICK, fontSize: many ? 11.5 : 12 }} tickMargin={8} height={28} />
          <YAxis width={42} ticks={ticks} domain={[0, ticks.at(-1) ?? 1]} tickLine={false} axisLine={false} tick={TICK} tickMargin={6} />
          <Tooltip
            cursor={{ fill: '#17161b', fillOpacity: 0.035 }}
            isAnimationActive={false}
            content={({ active, payload }) => {
              const row = hovered<Row>(active, payload)
              if (!row) return null
              const { point } = row
              return (
                <HoverCard
                  title={formatFyLong(point.year)}
                  rows={[
                    ['Revenue', point.revenue === null ? 'Not reported' : formatShort(point.revenue)],
                    [(point.profit ?? 0) < 0 ? 'Loss' : 'Profit', point.profit === null ? 'Not reported' : formatShort(Math.abs(point.profit))],
                    ...(point.margin === null ? [] : ([['Margin', formatMargin(point.margin)]] as [string, string][])),
                  ]}
                  note={point.ifLikelyUnit ? 'Shown as filed. The unit looks wrong.' : 'Click for the full story'}
                />
              )
            }}
          />
          <Bar dataKey="value" shape={draw} maxBarSize={66} isAnimationActive={!still()} animationDuration={550} />
          <Line dataKey="line" stroke={COLOR.slate} strokeWidth={2} dot={{ r: 4, fill: COLOR.slate, stroke: '#fff', strokeWidth: 2 }} activeDot={false} connectNulls={false} isAnimationActive={false} style={{ pointerEvents: 'none' }} />
        </ComposedChart>
      </ResponsiveContainer>
    </Frame>
  )
}
E
sed -i 's/Block, COLOR, Drawn, Fills/Block, COLOR, type Drawn, Fills/' RevenueChart.tsx
cat > ProfitChart.tsx <<'E'
import { Area, AreaChart, CartesianGrid, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import type { CSSProperties } from 'react'
import type { TrendPoint } from '../../data/chart'
import { formatFy, formatFyLong, formatMargin, formatShort } from '../../data/format'
import styles from './charts.module.css'
import { inUnit, ticksFor, unitFor } from './scale'
import { COLOR, Fills, Frame, HoverCard, hovered, still, TICK } from './theme'

interface Row {
  point: TrendPoint
  name: string
  profit: number | null
  margin: number | null
}
interface DotProps {
  cx?: number
  cy?: number
  index?: number
  payload?: Row
}

const card = (active: unknown, payload: unknown) => {
  const row = hovered<Row>(active, payload)
  if (!row) return null
  const { point } = row
  return (
    <HoverCard
      title={formatFyLong(point.year)}
      rows={[
        [(point.profit ?? 0) < 0 ? 'Loss' : 'Profit', point.profit === null ? 'Not reported' : formatShort(Math.abs(point.profit))],
        ['Margin', point.margin === null ? 'Not reported' : formatMargin(point.margin)],
      ]}
      note={point.ifLikelyUnit ? 'Left out of the line: the unit looks wrong.' : null}
    />
  )
}

/** Profit on its own scale, with the margin in a separate strip below. The two never share an axis. */
export default function ProfitChart({ points, height = '11rem', marginHeight = '6.25rem' }: { points: TrendPoint[]; height?: string; marginHeight?: string }) {
  const unit = unitFor(points.map((point) => (point.ifLikelyUnit ? 0 : (point.profit ?? 0))))
  const rows = points.map(
    (point): Row => ({
      point,
      name: formatFy(point.year),
      profit: point.profit === null || point.ifLikelyUnit ? null : point.profit / unit.size,
      margin: point.margin === null ? null : point.margin * 100,
    }),
  )
  const ticks = ticksFor(rows.map((row) => row.profit ?? 0), 4)
  const percent = ticksFor(rows.map((row) => row.margin ?? 0), 3)
  const last = rows.findLastIndex((row) => row.profit !== null)
  const axis = { interval: 0 as const, tickLine: false, axisLine: false, tick: { ...TICK, fontSize: 11 }, tickMargin: 6 }

  const dot = ({ cx, cy, index = 0, payload }: DotProps) => {
    const value = payload?.point.profit
    if (cx === undefined || cy === undefined || payload?.profit === null || value === null || value === undefined) return <g key={index} />
    const loss = value < 0
    return (
      <g key={index}>
        <circle cx={cx} cy={cy} r={index === last ? 5 : 4} fill={loss ? COLOR.bad : COLOR.bronze} stroke="#fff" strokeWidth={2} />
        <text className={styles.value} data-loss={loss} x={cx} y={loss ? cy + 18 : cy - 10} textAnchor="middle">
          {inUnit(value, unit)}
        </text>
      </g>
    )
  }

  return (
    <div className={styles.pair}>
      <Frame height={height} label={`Profit by year in ${unit.name}`}>
        <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 420, height: 176 }}>
          <AreaChart data={rows} syncId="profit" margin={{ top: 20, right: 18, bottom: 4, left: 0 }} accessibilityLayer={false}>
            <Fills id="profit" />
            <CartesianGrid vertical={false} stroke={COLOR.grid} />
            <XAxis dataKey="name" hide padding={{ left: 14, right: 6 }} />
            <YAxis width={38} ticks={ticks} domain={[ticks[0] ?? 0, ticks.at(-1) ?? 1]} tickLine={false} axisLine={false} tick={TICK} />
            <ReferenceLine y={0} stroke={COLOR.slateMid} strokeOpacity={0.6} />
            <Tooltip cursor={{ stroke: COLOR.axis }} isAnimationActive={false} content={({ active, payload }) => card(active, payload)} />
            <Area type="monotone" dataKey="profit" baseValue={0} stroke={COLOR.bronze} strokeWidth={2.2} fill="url(#profit-fade)" dot={dot} activeDot={false} connectNulls={false} isAnimationActive={!still()} animationDuration={550} />
          </AreaChart>
        </ResponsiveContainer>
      </Frame>
      <Frame height={marginHeight} label="Profit margin by year, in percent">
        <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 420, height: 100 }}>
          <LineChart data={rows} syncId="profit" margin={{ top: 8, right: 18, bottom: 0, left: 0 }} accessibilityLayer={false}>
            <CartesianGrid vertical={false} stroke={COLOR.grid} />
            <XAxis dataKey="name" {...axis} height={24} padding={{ left: 14, right: 6 }} />
            <YAxis width={38} ticks={percent} domain={[percent[0] ?? 0, percent.at(-1) ?? 1]} tickFormatter={(value: number) => `${value}%`} tickLine={false} axisLine={false} tick={TICK} />
            <Tooltip cursor={{ stroke: COLOR.axis }} isAnimationActive={false} content={({ active, payload }) => (active ? <span hidden>{String(payload.length)}</span> : null)} />
            <Line type="monotone" dataKey="margin" stroke={COLOR.slate} strokeWidth={2} strokeDasharray="5 4" dot={{ r: 3.5, fill: COLOR.slate, stroke: '#fff', strokeWidth: 1.5, strokeDasharray: '0' }} activeDot={false} connectNulls={false} isAnimationActive={false} />
          </LineChart>
        </ResponsiveContainer>
      </Frame>
      <p className={styles.caption} aria-hidden>
        <span style={{ '--key': COLOR.bronze } as CSSProperties}>Profit ({unit.name})</span>
        <span data-dash style={{ '--key': COLOR.slate } as CSSProperties}>
          Margin (%)
        </span>
      </p>
    </div>
  )
}
E
cat > Bridge.tsx <<'E'
import { Bar, BarChart, CartesianGrid, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { formatShort } from '../../data/format'
import styles from './charts.module.css'
import { inUnit, ticksFor, unitFor } from './scale'
import { Block, COLOR, Fills, Frame, HoverCard, hovered, still, TICK, type Drawn, type Tone } from './theme'

export interface Step {
  name: string
  /** For a total, the amount itself. For a step, the change, which may be negative. */
  inr: number
  total?: boolean
  tone: Tone
  note?: string
}
interface Row {
  step: Step
  name: string
  span: [number, number]
  end: number
}

/** A bridge: totals stand on the zero line, and each step starts where the one before it ended. */
export default function Bridge({ steps, label, height = '20rem' }: { steps: Step[]; label: string; height?: string }) {
  let level = 0
  const spans = steps.map((step): [number, number, number] => {
    const from = step.total ? 0 : level
    level = step.total ? step.inr : level + step.inr
    return [Math.min(from, level), Math.max(from, level), level]
  })
  const unit = unitFor(spans.flat())
  const rows = steps.map((step, index): Row => {
    const [low = 0, high = 0, end = 0] = spans[index] ?? []
    return { step, name: step.name, span: [low / unit.size, high / unit.size], end: end / unit.size }
  })
  const ticks = ticksFor(rows.flatMap((row) => row.span), 5)
  const [floor, roof] = [ticks[0] ?? 0, ticks.at(-1) ?? 1]

  const draw = (raw: unknown) => {
    const { x, y, width, height: tall, payload, background } = raw as Drawn<Row>
    const { step } = payload
    const down = step.inr < 0
    const area = background ?? { x, y, width, height: tall }
    const yOf = (value: number) => area.y + ((roof - value) / (roof - floor)) * area.height
    const isLast = payload === rows.at(-1)
    const size = Math.max(Math.abs(tall), 3)
    const top = Math.min(y, y + tall)
    return (
      <g>
        {!isLast && <path d={`M${x + width} ${yOf(payload.end)}H${area.x + area.width + (area.width - width) / 2}`} stroke={COLOR.slateMid} strokeDasharray="4 3" fill="none" />}
        <Block x={x} y={top} width={width} height={size} fill={`url(#bridge-${step.tone})`} round={step.total ? (down ? 'bottom' : 'top') : 'all'} />
        <text className={styles.value} data-loss={down} x={x + width / 2} y={down ? top + size + 17 : top - 8}>
          {step.total || down ? inUnit(step.inr, unit) : `+${inUnit(step.inr, unit)}`}
        </text>
      </g>
    )
  }

  return (
    <Frame height={height} label={`${label}, in ${unit.name}`}>
      <ul className="sr-only">
        {steps.map((step) => (
          <li key={step.name}>
            {step.name}: {formatShort(step.inr)}
          </li>
        ))}
      </ul>
      <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 640, height: 320 }}>
        <BarChart data={rows} margin={{ top: 26, right: 4, bottom: 0, left: 0 }} accessibilityLayer={false}>
          <Fills id="bridge" />
          <CartesianGrid vertical={false} stroke={COLOR.grid} />
          <XAxis dataKey="name" interval={0} tickLine={false} axisLine={{ stroke: COLOR.axis }} tick={TICK} tickMargin={8} height={34} />
          <YAxis width={42} ticks={ticks} domain={[floor, roof]} tickLine={false} axisLine={false} tick={TICK} tickMargin={6} />
          {floor < 0 && <ReferenceLine y={0} stroke={COLOR.slateMid} />}
          <Tooltip
            cursor={{ fill: '#17161b', fillOpacity: 0.035 }}
            isAnimationActive={false}
            content={({ active, payload }) => {
              const row = hovered<Row>(active, payload)
              return row && <HoverCard title={row.name} rows={[[row.step.total ? 'Amount' : 'Change', formatShort(row.step.inr)]]} note={row.step.note ?? null} />
            }}
          />
          <Bar dataKey="span" shape={draw} maxBarSize={92} isAnimationActive={!still()} animationDuration={550} />
        </BarChart>
      </ResponsiveContainer>
    </Frame>
  )
}
E
cat > Donut.tsx <<'E'
import { Pie, PieChart, ResponsiveContainer } from 'recharts'
import styles from './charts.module.css'
import { Fills, Frame, still, type Tone } from './theme'

export interface Slice {
  name: string
  inr: number
  tone: Tone
}

/** A ring with its total in the middle. The amounts are always listed beside it. */
export default function Donut({ slices, middle, caption, size = '9.5rem' }: { slices: Slice[]; middle: string; caption: string; size?: string }) {
  const rows = slices.map((slice) => ({ name: slice.name, value: slice.inr, fill: `url(#donut-${slice.tone})` }))
  return (
    <div style={{ width: size, flex: 'none' }}>
      <Frame height={size} label={caption}>
        <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 152, height: 152 }}>
          <PieChart accessibilityLayer={false}>
            <Fills id="donut" />
            <Pie data={rows} dataKey="value" innerRadius="70%" outerRadius="98%" startAngle={90} endAngle={-270} minAngle={4} paddingAngle={rows.length > 1 ? 1.5 : 0} cornerRadius={3} stroke="none" rootTabIndex={-1} isAnimationActive={!still()} animationDuration={550} />
          </PieChart>
        </ResponsiveContainer>
        <div className={styles.middle}>
          <strong>{middle}</strong>
          <span>{caption}</span>
        </div>
      </Frame>
    </div>
  )
}
E
cat > StackChart.tsx <<'E'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import type { CSSProperties } from 'react'
import { formatFy, formatFyLong, formatShort } from '../../data/format'
import styles from './charts.module.css'
import { inUnit, ticksFor, unitFor } from './scale'
import { Block, COLOR, Fills, Frame, HoverCard, hovered, still, TICK, type Drawn } from './theme'

export interface StackPoint {
  year: number
  lower: number
  upper: number
}
interface Row {
  point: StackPoint
  name: string
  lower: number
  upper: number
}

/** Two amounts stacked by year, with the total on top. */
export default function StackChart({ points, names, label, height = '19rem' }: { points: StackPoint[]; names: [string, string]; label: string; height?: string }) {
  const unit = unitFor(points.map((point) => point.lower + point.upper))
  const rows = points.map((point): Row => ({ point, name: formatFy(point.year), lower: point.lower / unit.size, upper: point.upper / unit.size }))
  const ticks = ticksFor(rows.map((row) => row.lower + row.upper))
  const part = (which: 'lower' | 'upper') => (raw: unknown) => {
    const { x, y, width, height: tall, payload } = raw as Drawn<Row>
    const { point } = payload
    const isTop = which === 'upper' ? point.upper > 0 : point.upper === 0
    if (point[which] === 0) return <g />
    const size = Math.max(tall - (which === 'upper' ? 2 : 0), 3)
    const top = Math.min(y, y + tall - size)
    return (
      <g>
        <Block x={x} y={top} width={width} height={size} fill={`url(#stack-${which === 'lower' ? 'copper' : 'slate'})`} round="top" />
        {isTop && (
          <text className={styles.value} x={x + width / 2} y={top - 8}>
            {inUnit(point.lower + point.upper, unit)}
          </text>
        )}
      </g>
    )
  }
  return (
    <>
      <Frame height={height} label={`${label}, in ${unit.name}`}>
        <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 640, height: 300 }}>
          <BarChart data={rows} margin={{ top: 26, right: 4, bottom: 0, left: 0 }} accessibilityLayer={false}>
            <Fills id="stack" />
            <CartesianGrid vertical={false} stroke={COLOR.grid} />
            <XAxis dataKey="name" interval={0} tickLine={false} axisLine={{ stroke: COLOR.axis }} tick={{ ...TICK, fontSize: 11.5 }} tickMargin={8} height={28} />
            <YAxis width={42} ticks={ticks} domain={[0, ticks.at(-1) ?? 1]} tickLine={false} axisLine={false} tick={TICK} tickMargin={6} />
            <Tooltip
              cursor={{ fill: '#17161b', fillOpacity: 0.035 }}
              isAnimationActive={false}
              content={({ active, payload }) => {
                const row = hovered<Row>(active, payload)
                if (!row) return null
                const { lower, upper, year } = row.point
                return <HoverCard title={`Up to ${formatFyLong(year)}`} rows={[[names[0], formatShort(lower)], [names[1], formatShort(upper)], ['Total', formatShort(lower + upper)]]} />
              }}
            />
            <Bar dataKey="lower" stackId="all" shape={part('lower')} maxBarSize={60} isAnimationActive={!still()} animationDuration={550} />
            <Bar dataKey="upper" stackId="all" shape={part('upper')} maxBarSize={60} isAnimationActive={!still()} animationDuration={550} />
          </BarChart>
        </ResponsiveContainer>
      </Frame>
      <p className={styles.caption} aria-hidden style={{ justifyContent: 'center', marginTop: 8 }}>
        <span data-block style={{ '--key': COLOR.copper } as CSSProperties}>{names[0]}</span>
        <span data-block style={{ '--key': COLOR.slate } as CSSProperties}>{names[1]}</span>
      </p>
    </>
  )
}
E
cat > YearRadar.tsx <<'E'
import type { CSSProperties } from 'react'
import { PolarAngleAxis, PolarGrid, PolarRadiusAxis, Radar, RadarChart, ResponsiveContainer } from 'recharts'
import styles from './charts.module.css'
import { COLOR, Frame, still, TICK } from './theme'

export interface RadarAxis {
  name: string
  /** Share of the company's own best year, 0 to 100. A loss sits at the centre. */
  now: number
  before: number
}

/** One year against another, with every measure scaled to the company's own best year. */
export default function YearRadar({ axes, names, height = '17rem' }: { axes: RadarAxis[]; names: [string, string]; height?: string }) {
  return (
    <>
      <p className={styles.caption} aria-hidden>
        <span style={{ '--key': COLOR.copper } as CSSProperties}>{names[0]}</span>
        <span data-dash style={{ '--key': COLOR.slate } as CSSProperties}>
          {names[1]}
        </span>
      </p>
      <Frame height={height} label={`${names[0]} against ${names[1]}, each as a share of the best year`}>
        <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 420, height: 270 }}>
          <RadarChart data={axes} outerRadius="76%" cy="56%" accessibilityLayer={false}>
            <PolarGrid stroke={COLOR.axis} />
            <PolarAngleAxis dataKey="name" tick={{ ...TICK, fontSize: 12.5 }} />
            <PolarRadiusAxis angle={90} domain={[0, 100]} tickCount={6} tick={{ ...TICK, fontSize: 11 }} axisLine={false} />
            <Radar dataKey="now" stroke={COLOR.copper} strokeWidth={2.2} fill={COLOR.copper} fillOpacity={0.16} dot={{ r: 4, fill: COLOR.copper, fillOpacity: 1, stroke: '#fff', strokeWidth: 1.5 }} isAnimationActive={!still()} animationDuration={550} />
            <Radar dataKey="before" stroke={COLOR.slate} strokeWidth={2} strokeDasharray="5 4" fill="none" isAnimationActive={false} />
          </RadarChart>
        </ResponsiveContainer>
      </Frame>
    </>
  )
}
E
cat > Sparks.tsx <<'E'
/** Small drawings for number cards. Decorative: the card always prints the figures. */

const [W, H] = [88, 36]

export function SparkBars({ values }: { values: (number | null)[] }) {
  const tallest = Math.max(1, ...values.map((value) => Math.abs(value ?? 0)))
  const slot = W / Math.max(values.length, 1)
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} aria-hidden>
      {values.map((value, index) => {
        const tall = Math.max(2, (Math.abs(value ?? 0) / tallest) * H)
        const last = index === values.length - 1
        return value === null ? (
          <rect key={index} x={index * slot + 1.5} y={H - 13} width={slot - 3} height={12.5} rx="1.5" fill="none" stroke="#b5b3bc" strokeDasharray="2 2" />
        ) : (
          <rect key={index} x={index * slot + 1} y={H - tall} width={slot - 2} height={tall} rx="1.5" fill={last ? '#c85a32' : '#e4b8a4'} />
        )
      })}
    </svg>
  )
}

/** Breaks where a year is missing or cannot be compared. */
export function SparkLine({ values, color = '#8f3d1e' }: { values: (number | null)[]; color?: string }) {
  const known = values.filter((value) => value !== null)
  if (known.length === 0) return null
  const [low, high] = [Math.min(0, ...known), Math.max(0, ...known)]
  const at = (value: number, index: number): [number, number] => [4 + (index / Math.max(values.length - 1, 1)) * (W - 8), 4 + ((high - value) / (high - low || 1)) * (H - 8)]
  const runs = values.reduce<[number, number][][]>((all, value, index) => {
    if (value === null) return [...all, []]
    return [...all.slice(0, -1), [...(all.at(-1) ?? []), at(value, index)]]
  }, [[]])
  const zero = at(0, 0)[1]
  const lastRun = runs.findLast((run) => run.length > 0)
  const end = lastRun?.at(-1)
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} aria-hidden>
      <path d={`M0 ${zero}H${W}`} stroke="#d8d4cb" />
      {runs
        .filter((run) => run.length > 1)
        .map((run, index) => {
          const line = run.map(([x, y]) => `${x} ${y}`).join('L')
          return (
            <g key={index}>
              <path d={`M${run[0]?.[0] ?? 0} ${zero}L${line}L${run.at(-1)?.[0] ?? 0} ${zero}Z`} fill={color} fillOpacity="0.13" />
              <path d={`M${line}`} fill="none" stroke={color} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
            </g>
          )
        })}
      {end && <circle cx={end[0]} cy={end[1]} r="3.200" fill={color} stroke="#fff" strokeWidth="1.500" />}
    </svg>
  )
}

const arc = (share: number): string => {
  const angle = Math.PI * (1 - Math.max(0.001, Math.min(1, share)))
  return `M8 40A28 28 0 0 1 ${36 + 28 * Math.cos(angle)} ${40 - 28 * Math.sin(angle)}`
}

/** A half-circle gauge. `share` runs from 0 to 1. */
export function MiniGauge({ share, title }: { share: number; title: string }) {
  const angle = Math.PI * (1 - Math.max(0, Math.min(1, share)))
  return (
    <svg width="72" height="46" viewBox="0 0 72 46" aria-hidden>
      <title>{title}</title>
      <path d={arc(1)} fill="none" stroke="#e6e3dc" strokeWidth="8" />
      {share > 0 && <path d={arc(share)} fill="none" stroke="#c85a32" strokeWidth="8" />}
      <path d={`M36 40L${36 + 20 * Math.cos(angle)} ${40 - 20 * Math.sin(angle)}`} stroke="#3f3e46" strokeWidth="2.500" strokeLinecap="round" />
      <circle cx="36" cy="40" r="3.500" fill="#3f3e46" />
    </svg>
  )
}

/** One bar split into parts. */
export function SplitBar({ parts }: { parts: { inr: number; color: string }[] }) {
  const total = parts.reduce((sum, part) => sum + part.inr, 0)
  if (total <= 0) return null
  return (
    <span style={{ display: 'flex', gap: 2, width: W, height: 12 }} aria-hidden>
      {parts.map((part, index) => (
        <i key={index} style={{ flex: `${part.inr} 0 3px`, borderRadius: 3, background: part.color }} />
      ))}
    </span>
  )
}

/** Filled dots, one per person or year. */
export function Dots({ count, of }: { count: number; of: number }) {
  return (
    <span style={{ display: 'flex', gap: 4 }} aria-hidden>
      {Array.from({ length: Math.min(of, 9) }, (_, index) => (
        <i key={index} style={{ width: 10, height: 10, borderRadius: '50%', background: index < count ? '#c85a32' : '#e6e3dc' }} />
      ))}
    </span>
  )
}

/** A ring that shows a part of a whole. */
export function Ring({ share, size = 18, width = 3 }: { share: number; size?: number; width?: number }) {
  const r = (size - width) / 2
  const around = 2 * Math.PI * r
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden>
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#e6e3dc" strokeWidth={width} />
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#c85a32" strokeWidth={width} strokeLinecap="round" strokeDasharray={`${around * share} ${around}`} transform={`rotate(-90 ${size / 2} ${size / 2})`} />
    </svg>
  )
}
E
cat > index.tsx <<'E'
import { lazy, Suspense, type ComponentProps, type ReactNode } from 'react'

/** The chart library is large, so it loads beside the page instead of before it. Every chart keeps its space while it loads. */
const load = {
  revenue: () => import('./RevenueChart'),
  profit: () => import('./ProfitChart'),
  bridge: () => import('./Bridge'),
  donut: () => import('./Donut'),
  stack: () => import('./StackChart'),
  radar: () => import('./YearRadar'),
}
const LazyRevenue = lazy(load.revenue)
const LazyProfit = lazy(load.profit)
const LazyBridge = lazy(load.bridge)
const LazyDonut = lazy(load.donut)
const LazyStack = lazy(load.stack)
const LazyRadar = lazy(load.radar)

const Hold = ({ height, width, children }: { height: string; width?: string; children: ReactNode }) => (
  <Suspense fallback={<div style={{ height, width, flex: 'none' }} role="status" aria-label="Drawing the chart" />}>{children}</Suspense>
)

export const RevenueChart = (props: ComponentProps<typeof LazyRevenue>) => <Hold height={props.height ?? '20rem'}><LazyRevenue {...props} /></Hold>
export const ProfitChart = (props: ComponentProps<typeof LazyProfit>) => <Hold height="18.75rem"><LazyProfit {...props} /></Hold>
export const Bridge = (props: ComponentProps<typeof LazyBridge>) => <Hold height={props.height ?? '20rem'}><LazyBridge {...props} /></Hold>
export const Donut = (props: ComponentProps<typeof LazyDonut>) => <Hold height={props.size ?? '9.5rem'} width={props.size ?? '9.5rem'}><LazyDonut {...props} /></Hold>
export const StackChart = (props: ComponentProps<typeof LazyStack>) => <Hold height="21rem"><LazyStack {...props} /></Hold>
export const YearRadar = (props: ComponentProps<typeof LazyRadar>) => <Hold height="18.5rem"><LazyRadar {...props} /></Hold>

/** Starts fetching the Overview's charts while the filings are still loading. */
export const preloadCharts = () => void Promise.all([load.revenue(), load.profit(), load.donut()]).catch(() => undefined)
E
description: Write the chart components
```

</details>

<details><summary>update_plan: </summary>

```
advance: true
```

</details>

Now the pages.

<details><summary>Bash: Write the shared cards and the Overview, and restyle the shared bars</summary>

```
command: cd C:/dev/filesure/src
cat > shared/ui/kit.module.css <<'E'
/* Pieces every page is built from: number cards, panels, tables and labels. */
.kpis {
  display: grid;
  grid-template-columns: repeat(var(--count, 4), minmax(0, 1fr));
  gap: 1rem;
  margin-bottom: 1rem;
}
.kpi,
.panel {
  min-width: 0;
  border: 1px solid var(--line);
  border-radius: var(--radius-lg);
  background: var(--surface);
  box-shadow: var(--shadow-card);
}
.kpi {
  display: grid;
  grid-template-rows: auto auto 1fr;
  gap: 5px;
  min-height: 7.75rem;
  padding: 0.875rem 1rem;
}
.kpi h2 {
  color: var(--ink-soft);
  font-size: 0.8125rem;
  font-weight: 500;
  letter-spacing: 0;
}
.kpi > div {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 2px 8px;
}
.kpi strong {
  font-size: 1.4375rem;
  font-weight: var(--heavy);
  letter-spacing: -0.025em;
  line-height: 1.25;
  white-space: nowrap;
}
.kpi strong[data-loss='true'] {
  color: var(--bad-ink);
}
.kpi strong[data-none='true'] {
  color: var(--ink-soft);
  font-size: 1.0625rem;
  font-weight: 500;
  letter-spacing: -0.01em;
  line-height: 1.69;
}
.kpi > .foot {
  flex-wrap: nowrap;
  align-items: flex-end;
}
.kpi .foot p {
  color: var(--ink-soft);
  font-size: 0.75rem;
}
.kpi .foot > :last-child:not(p) {
  flex: none;
}
.badge {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  width: fit-content;
  padding: 2px 8px;
  border-radius: 20px;
  background: var(--accent-tint);
  color: var(--accent-dark);
  font-size: 0.75rem;
  font-weight: 500;
  line-height: 1.45;
  white-space: nowrap;
}
.badge[data-tone='bad'] {
  background: var(--bad-pale);
  color: var(--bad-ink);
}
.badge[data-tone='warn'] {
  background: var(--warn-pale);
  color: var(--warn-ink);
}
.badge[data-tone='plain'] {
  background: #f1efea;
  color: var(--slate-1);
}
.panel {
  display: flex;
  flex-direction: column;
  padding: 1.125rem 1.25rem 1.25rem;
}
.top {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  justify-content: space-between;
  gap: 8px 12px;
  margin-bottom: 0.75rem;
}
.top h2 {
  font-size: 0.9375rem;
  letter-spacing: -0.008em;
  line-height: 1.4;
}
.top p {
  color: var(--ink-soft);
  font-size: var(--t-small);
}
.tools {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}
.grid {
  display: grid;
  grid-template-columns: minmax(0, 1.52fr) minmax(0, 1fr);
  gap: 1rem;
  margin-bottom: 1rem;
}
.grid[data-even] {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}
.grid[data-three] {
  grid-template-columns: repeat(3, minmax(0, 1fr));
}
.stack {
  display: grid;
  gap: 1rem;
  align-content: start;
}
.switch {
  display: flex;
  padding: 3px;
  border-radius: 9px;
  background: #f1efea;
}
.switch button,
.switch a {
  display: grid;
  place-content: center;
  min-height: 28px;
  padding: 0 11px;
  border: 1px solid transparent;
  border-radius: 7px;
  background: none;
  color: var(--ink-soft);
  font-size: 0.75rem;
  font-weight: 500;
  text-decoration: none;
}
.switch :is([aria-pressed='true'], [aria-current='page']) {
  border-color: var(--line);
  background: var(--surface);
  box-shadow: 0 1px 2px rgb(23 22 27 / 0.06);
  color: var(--ink);
}
.scroll {
  overflow-x: auto;
}
.table {
  width: 100%;
  border-collapse: collapse;
  font-size: var(--t-small);
}
.table :is(th, td) {
  padding: 9px 10px;
  border-bottom: 1px solid var(--line);
  font-weight: var(--regular);
  text-align: left;
  vertical-align: middle;
}
.table thead th {
  background: var(--sunk);
  color: var(--ink-soft);
  font-size: 0.75rem;
  font-weight: 500;
  white-space: nowrap;
}
.table [data-num] {
  text-align: right;
  white-space: nowrap;
}
.table [data-loss='true'] {
  color: var(--bad-ink);
}
.table [data-none='true'] {
  color: var(--ink-soft);
}
.table tr[data-total] :is(th, td) {
  background: var(--sunk);
  font-weight: var(--bold);
}
.table tr:last-child > * {
  border-bottom: 0;
}
.note {
  margin-top: 0.75rem;
  color: var(--ink-soft);
  font-size: 0.75rem;
}
.rows {
  display: grid;
  gap: 8px;
}
.rows li > :is(a, div) {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  align-items: center;
  gap: 0 12px;
  min-height: 52px;
  padding: 8px 12px 8px 14px;
  border: 1px solid var(--line);
  border-left: 3px solid var(--edge, var(--accent));
  border-radius: 9px;
  background: var(--sunk);
  color: var(--ink);
  font-size: var(--t-small);
  text-decoration: none;
}
.rows a:hover {
  border-color: var(--accent-line);
  border-left-color: var(--edge, var(--accent));
  background: var(--accent-tint);
}
.rows strong {
  display: block;
}
.rows small {
  display: block;
  color: var(--ink-soft);
  font-size: 0.75rem;
}
.rows [data-tone='warn'] {
  --edge: var(--warn);
}
.rows [data-tone='bad'] {
  --edge: var(--bad);
}
.rows [data-tone='slate'] {
  --edge: var(--slate-1);
}
.more {
  width: fit-content;
  margin-top: auto;
  padding-top: 10px;
  color: var(--accent-dark);
  font-size: var(--t-small);
  font-weight: 500;
  text-decoration: none;
}
.more:hover {
  text-decoration: underline;
}
@container page (max-width: 1080px) {
  .grid,
  .grid[data-three] {
    grid-template-columns: minmax(0, 1fr);
  }
  .kpis {
    grid-template-columns: repeat(auto-fit, minmax(14rem, 1fr));
  }
}
@container page (max-width: 719px) {
  .grid[data-even] {
    grid-template-columns: minmax(0, 1fr);
  }
  .kpis {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 10px;
  }
  .kpi {
    padding: 0.75rem;
  }
  .kpi strong {
    font-size: 1.25rem;
  }
  .kpis > :last-child:nth-child(odd) {
    grid-column: 1 / -1;
  }
  .panel {
    padding: 1rem;
  }
}
@media (max-width: 999px) {
  .switch :is(button, a) {
    min-height: 38px;
    padding: 0 14px;
  }
  .more {
    padding: 12px 0 4px;
  }
}
E
cat > shared/ui/Kit.tsx <<'E'
import type { CSSProperties, ReactNode } from 'react'
import type { Badge, Kpi } from '../../narrative/period'
import styles from './kit.module.css'

export function BadgeLabel({ badge }: { badge: Badge }) {
  return (
    <span className={styles.badge} data-tone={badge.tone}>
      <span aria-hidden>{badge.text}</span>
      <span className="sr-only">{badge.spoken}</span>
    </span>
  )
}

export function KpiCard({ kpi, children }: { kpi: Kpi; children?: ReactNode }) {
  return (
    <section className={styles.kpi} aria-label={kpi.label}>
      <h2>{kpi.label}</h2>
      <div>
        <strong data-loss={kpi.loss} data-none={kpi.value === 'Not reported'}>
          {kpi.value}
        </strong>
        {kpi.badge && <BadgeLabel badge={kpi.badge} />}
      </div>
      <div className={styles.foot}>
        <p>{kpi.note}</p>
        {children}
      </div>
    </section>
  )
}

export const KpiRow = ({ children, count }: { children: ReactNode; count: number }) => (
  <div className={styles.kpis} style={{ '--count': count } as CSSProperties}>
    {children}
  </div>
)

export function Panel({ id, title, sub, tools, children }: { id: string; title: string; sub?: ReactNode; tools?: ReactNode; children: ReactNode }) {
  return (
    <section className={styles.panel} aria-labelledby={id}>
      <div className={styles.top}>
        <div>
          <h2 id={id}>{title}</h2>
          {sub && <p>{sub}</p>}
        </div>
        {tools && <div className={styles.tools}>{tools}</div>}
      </div>
      {children}
    </section>
  )
}

export function Switch<Value extends string>({ label, options, value, onChange }: { label: string; options: [Value, string][]; value: Value; onChange: (value: Value) => void }) {
  return (
    <div className={styles.switch} role="group" aria-label={label}>
      {options.map(([key, text]) => (
        <button key={key} type="button" aria-pressed={key === value} onClick={() => onChange(key)}>
          {text}
        </button>
      ))}
    </div>
  )
}

/** A line for something the filings do not contain. */
export const notInFilings = (label: string, note: string): Kpi => ({ label, value: 'Not reported', loss: false, badge: null, note })
E
cat > shared/viz/crystal.module.css <<'E'
/* Plain bars. The parent sets the full size and hides what slides past its edge, so only transform moves. */
.column,
.row {
  position: absolute;
  inset: 0;
  background: var(--fill);
  transition: transform var(--panel) var(--ease);
}
.column {
  border-radius: 6px 6px 0 0;
  box-shadow: inset 1.5px 1.5px 0 rgb(255 255 255 / 0.3);
  transform: translateY(calc((1 - var(--share)) * 100%));
}
.row {
  border-radius: 0 6px 6px 0;
  transform: translateX(calc((var(--share) - 1) * 100%));
}
.flat {
  border-radius: 0;
  box-shadow: none;
}
.sales {
  --fill: linear-gradient(#d9764f, #b84f2a);
}
.profit {
  --fill: linear-gradient(#a5502f, #7c3318);
}
.loss {
  --fill: repeating-linear-gradient(135deg, var(--bad) 0 4px, #c4705f 4px 6px);
}
.warn {
  --fill: repeating-linear-gradient(135deg, var(--warn) 0 3px, var(--warn-pale) 3px 6px);
}
E
git mv shared/viz/Crystal.tsx shared/viz/Bar.tsx; mv shared/viz/crystal.module.css shared/viz/Bar.module.css
cat > shared/viz/Bar.tsx <<'E'
import type { CSSProperties } from 'react'
import styles from './Bar.module.css'

export type Tone = 'sales' | 'profit' | 'loss' | 'warn'

interface Props {
  /** Size as a share of the largest value, 0 to 1. */
  share: number
  tone: Tone
  lying?: boolean
  /** Square corners, for a part that sits inside another bar. */
  flat?: boolean
  className?: string
}

export function Bar({ share, tone, lying = false, flat = false, className = '' }: Props) {
  return <span aria-hidden className={[lying ? styles.row : styles.column, flat && styles.flat, styles[tone], className].filter(Boolean).join(' ')} style={{ '--share': share } as CSSProperties} />
}
E
for f in shared/viz/Columns.tsx features/compare/Compare.tsx features/problems/pictures.tsx; do
sed -i "s/<Crystal /<Bar /g; s/import { Crystal, type Cut } from '\(.*\)Crystal'/import { Bar, type Tone } from '\1Bar'/; s/import { Crystal } from '\(.*\)Crystal'/import { Bar } from '\1Bar'/; s/\bcut=/tone=/g; s/\bcut?: Cut/tone?: Tone/; s/item\.cut/item.tone/; s/: Cut/: Tone/g; s/'solid'/'profit'/g; s/\"solid\"/\"profit\"/g; s/A few crystals/A few bars/; s/cutOf/toneOf/g" $f; done
python - <<'E'
import re
def sub(p,pairs):
    s=open(p,encoding='utf8').read()
    for a,b in pairs:
        assert a in s,(p,a); s=s.replace(a,b)
    open(p,'w',encoding='utf8',newline='\n').write(s)
sub('shared/ui/Prose.tsx',[("/** Text that never breaks a financial year or an amount across two lines. */","import { shortUnits } from '../../data/format'\n\n/** Text that never breaks a year or an amount across two lines. Amounts get their short units here: ₹11.25 Cr. */"),("          {part}\n        </span>","          {shortUnits(part)}\n        </span>")])
sub('shared/ui/BigMoney.tsx',[("import { formatMoney }","import { formatShort }"),("formatMoney(inr)","formatShort(inr)")])
sub('shared/ui/Sources.tsx',[("revenue: 'Sales'","revenue: 'Revenue'"),("Filing ${source.filingId}, ","Filing ${source.filingId}, ")])
sub('shared/viz/Columns.tsx',[("import { formatMoney } from '../../data/format'","import { formatShort } from '../../data/format'"),("const short = (inr: number) => formatMoney(inr).replace(' crore', ' cr')\n\n",""),("short(item.inr)","formatShort(item.inr)")])
sub('features/problems/pictures.tsx',[("formatMoney","formatShort")])
sub('features/compare/Compare.tsx',[("formatMoney","formatShort"),("₹100 of sales","₹100 of revenue"),("Costs are sales minus","Costs are revenue minus"),("/** Any two","/** Any two")])
sub('features/story/YearStory.tsx',[("formatMoney","formatShort"),("`Sales went","`Revenue went"),("₹100 of sales","₹100 of revenue"),(">Sales</li>",">Revenue</li>"),(": 'sales'}",": 'revenue'}")])
sub('features/overview/YearDialog.tsx',[("formatMoney","formatShort"),('name="Sales"','name="Revenue"'),("₹100 of sales","₹100 of revenue"),("from: HTMLElement","from: HTMLElement") if False else ("formatShort(Math.abs(inr))","formatShort(Math.abs(inr))")])
sub('features/filings/Filings.tsx',[('<th scope="col">Sales</th>','<th scope="col">Revenue</th>'),("'Sales'","'Revenue'"),("const [sales,","const [revenue,"),("{sales?.text}","{revenue && shortUnits(revenue.text)}"),("{figure.text}","{shortUnits(figure.text)}"),("(profit.loss ? `−${profit.text}` : profit.text)","`${profit.loss ? '−' : ''}${shortUnits(profit.text)}`"),("import type { Analysis } from '../../data/analyze'\n","import type { Analysis } from '../../data/analyze'\nimport { shortUnits } from '../../data/format'\n"),("{entry.what} <Notes","<Prose>{entry.what}</Prose> <Notes"),("<td>{entry.id ?? 'None'}</td>","<td className=\"mono\">{entry.id ?? 'None'}</td>"),("<span>{entry.id ?? 'No number'}</span>","<span className=\"mono\">{entry.id ?? 'No number'}</span>"),("useState('')","useState(params.get('q') ?? '')"),("  const all = useMemo(() => buildFilingList(analysis), [analysis])\n","  const [params] = useSearchParams()\n  const all = useMemo(() => buildFilingList(analysis), [analysis])\n"),("import { useDeferredValue, useMemo, useState } from 'react'\n","import { useDeferredValue, useMemo, useState } from 'react'\nimport { useSearchParams } from 'react-router'\n")])
for p in ['narrative/facts.ts','features/problems/Problems.tsx','features/assistant/AnswerView.tsx']:
    s=open(p,encoding='utf8').read()
    s=s.replace('/story#','/performance#').replace('/problems#','/quality#').replace('/compare?','/performance/compare?')
    open(p,'w',encoding='utf8',newline='\n').write(s)
# css shapes
sub('shared/viz/Columns.module.css',[("font: var(--bold) 1rem / 1.2 var(--head);","font: var(--bold) 0.875rem / 1.2 var(--head);"),("border-bottom: 2px solid var(--accent-line);","border-bottom: 1px solid var(--line-strong);"),("border: 2px dashed var(--accent);\n  border-radius: 8px;\n  color: var(--accent-dark);","border: 1px dashed var(--slate-3);\n  border-radius: 6px;\n  color: var(--ink-soft);")])
for p in ['features/story/YearStory.module.css','features/compare/Compare.module.css','features/filings/Filings.module.css','features/problems/Problems.module.css','features/problems/pictures.module.css']:
    s=open(p,encoding='utf8').read()
    s=s.replace('1.5px solid','1px solid').replace('3px solid var(--accent-tint)','2px solid var(--accent-sand)').replace('font: var(--bold) 1.375rem','font: var(--bold) 1.0625rem').replace('font: var(--bold) 1.125rem','font: var(--bold) 0.9375rem').replace('font: var(--bold) 1.0625rem / 1.25','font: var(--bold) 0.875rem / 1.25').replace('font: var(--bold) 1.0625rem / 1.3','font: var(--bold) 0.875rem / 1.3').replace('font: var(--heavy) 1.75rem','font: var(--heavy) 1.25rem').replace('min-height: 50px','min-height: 42px').replace('min-height: 48px','min-height: 42px').replace('height: 46px','height: 40px')
    open(p,'w',encoding='utf8',newline='\n').write(s)
sub('features/story/YearStory.module.css',[("[data-key='profit']::before {\n  background: var(--accent)","[data-key='profit']::before {\n  background: var(--accent-dark)"),("  border-radius: 3px;\n  background: var(--accent-line);","  border-radius: 3px;\n  background: var(--accent);"),("grid-template-columns: 7rem minmax(0, 1fr);\n  align-items: start;","grid-template-columns: 6rem minmax(0, 1fr);\n  align-items: start;")])
sub('features/filings/Filings.module.css',[(".switch [aria-pressed='true'] {\n  background: var(--accent);\n  color: #fff;",".switch [aria-pressed='true'] {\n  background: var(--surface);\n  box-shadow: 0 1px 2px rgb(23 22 27 / 0.1);\n  color: var(--ink);"),("  border-radius: 12px;\n  background: var(--accent-tint);","  border-radius: 10px;\n  background: #f1efea;"),("  border-color: var(--accent);\n  background: var(--accent);\n  color: #fff;","  border-color: var(--accent);\n  background: var(--accent-tint);\n  color: var(--accent-dark);")])
E
grep -n "min-height: 44px" features/filings/Filings.module.css | head
cat > features/overview/Overview.tsx <<'E'
import { memo, useCallback, useMemo, useState, type ReactNode } from 'react'
import { Link } from 'react-router'
import type { Analysis } from '../../data/analyze'
import type { TrendPoint } from '../../data/chart'
import { growthRate, isReliable, marginOf } from '../../data/derive'
import { formatDate, formatFy, formatFyLong, formatMargin, formatPercent, formatShort } from '../../data/format'
import { fundingOf, shareholdersOf } from '../../data/funding'
import { summarize } from '../../data/story'
import { buildChapters, type Chapter } from '../../narrative/chapters'
import { buildFilingList } from '../../narrative/filingList'
import { buildFindings } from '../../narrative/findings'
import { amountKpi, fundingKpi, marginKpi, shareholdersKpi, type Period } from '../../narrative/period'
import { plainOverview, plainWords } from '../../narrative/plain'
import { Donut, ProfitChart, RevenueChart } from '../../shared/charts'
import { Dots, MiniGauge, Ring, SparkBars, SparkLine, SplitBar } from '../../shared/charts/Sparks'
import { KpiCard, KpiRow, Panel, Switch } from '../../shared/ui/Kit'
import kit from '../../shared/ui/kit.module.css'
import { Prose } from '../../shared/ui/Prose'
import { ExplainButton } from '../assistant/ExplainButton'
import { Pinned } from '../assistant/Pinned'
import styles from './Overview.module.css'
import { YearDialog } from './YearDialog'

/** The chart stays readable up to this many years. Older ones are on the Financial Performance page. */
const YEARS_SHOWN = 12
type Range = 'all' | '5' | '3'

function TrendTable({ points }: { points: TrendPoint[] }) {
  const cell = (inr: number | null) => (
    <td data-num data-none={inr === null} data-loss={(inr ?? 0) < 0}>
      {inr === null ? 'Not reported' : formatShort(inr)}
    </td>
  )
  return (
    <div className={kit.scroll} tabIndex={0} role="region" aria-label="Every year as a table">
      <table className={kit.table}>
        <thead>
          <tr>
            <th scope="col">Year</th>
            <th scope="col" data-num>Revenue</th>
            <th scope="col" data-num>Profit</th>
            <th scope="col" data-num>Margin</th>
          </tr>
        </thead>
        <tbody>
          {points.map((point) => (
            <tr key={point.year}>
              <th scope="row">
                {formatFyLong(point.year)} {point.ifLikelyUnit && <span className={kit.badge} data-tone="warn">Unit in doubt</span>}
              </th>
              {cell(point.revenue)}
              {cell(point.profit)}
              <td data-num data-none={point.margin === null} data-loss={(point.margin ?? 0) < 0}>
                {point.margin === null ? 'Not reported' : formatMargin(point.margin)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function Kpis({ analysis, period }: { analysis: Analysis; period: Period }) {
  const points = analysis.trend.filter((point) => point.year <= period.now.year).slice(-7)
  const margin = marginOf(period.now)
  const funding = fundingOf(analysis.company)
  const holders = shareholdersOf(analysis.company).at(-1)?.count ?? 0
  // The smallest round gauge that fits this margin.
  const top = [0.2, 0.5, 1].find((limit) => (margin ?? 0) <= limit) ?? 1
  return (
    <KpiRow count={5}>
      <KpiCard kpi={amountKpi(period, 'revenue')}>
        <SparkBars values={points.map((point) => point.revenue)} />
      </KpiCard>
      <KpiCard kpi={amountKpi(period, 'profit')}>
        <SparkLine values={points.map((point) => (point.ifLikelyUnit ? null : point.profit))} />
      </KpiCard>
      <KpiCard kpi={marginKpi(period)}>{margin !== null && <MiniGauge share={margin / top} title={`Gauge from 0% to ${top * 100}%`} />}</KpiCard>
      <KpiCard kpi={fundingKpi(analysis)}>
        <SplitBar parts={[{ inr: funding.paidIn, color: '#c85a32' }, { inr: funding.borrowed, color: '#3f3e46' }]} />
      </KpiCard>
      <KpiCard kpi={shareholdersKpi(analysis)}>
        <Dots count={holders} of={holders} />
      </KpiCard>
    </KpiRow>
  )
}

function FundingPanel({ analysis }: { analysis: Analysis }) {
  const { entries, raised } = fundingOf(analysis.company)
  if (raised === 0) return null
  const amount = (kind: string) => entries.filter((entry) => entry.kind === kind).reduce((sum, entry) => sum + entry.inr, 0)
  const slices = [
    { name: 'New shares', inr: amount('shares'), tone: 'copper' as const, color: '#c85a32' },
    { name: 'Bank loan', inr: amount('loan'), tone: 'slate' as const, color: '#3f3e46' },
    { name: 'Starting capital', inr: amount('capital'), tone: 'bronze' as const, color: '#8f3d1e' },
  ].filter((slice) => slice.inr > 0)
  return (
    <Panel id="funding" title="Where the money came from" sub="Every share and loan filing so far">
      <div className={styles.donut}>
        <Donut slices={slices} middle={formatShort(raised)} caption="raised" />
        <dl>
          {slices.map((slice) => (
            <div key={slice.name}>
              <dt style={{ color: slice.color }}>
                <span>{slice.name}</span>
              </dt>
              <dd>{formatShort(slice.inr)}</dd>
              <dd>{formatPercent(slice.inr / raised)}</dd>
            </div>
          ))}
        </dl>
      </div>
    </Panel>
  )
}

function StoryPanel({ chapters, headline }: { chapters: Chapter[]; headline: string | null }) {
  return (
    <Panel id="story" title="Financial Story">
      {headline && (
        <p className={styles.lead}>
          <Prose>{headline}</Prose>
        </p>
      )}
      <ol className={styles.story}>
        {chapters
          .toReversed()
          .slice(0, 4)
          .map((chapter) => (
            <li key={chapter.year} data-tone={chapter.tone}>
              <Link to={`/performance#year-${chapter.year}`}>
                {formatFyLong(chapter.year)}: {chapter.title}
              </Link>
              <p>
                <Prose>{chapter.sentences[0] ?? ''}</Prose>
              </p>
            </li>
          ))}
      </ol>
      <Link to="/performance" className={kit.more}>
        Every year
      </Link>
    </Panel>
  )
}

function FilingsPanel({ analysis }: { analysis: Analysis }) {
  const entries = useMemo(() => buildFilingList(analysis), [analysis])
  return (
    <Panel id="filing-history" title="Filing History">
      <div className={kit.scroll} tabIndex={0} role="region" aria-label="Latest filings">
        <table className={kit.table}>
          <thead>
            <tr>
              <th scope="col">Filing</th>
              <th scope="col">Type</th>
              <th scope="col">Filed on</th>
              <th scope="col">Status</th>
            </tr>
          </thead>
          <tbody>
            {entries.slice(0, 8).map((entry) => {
              const note = entry.notes.find((item) => item.tone === 'warn') ?? entry.notes[0]
              return (
                <tr key={entry.key}>
                  <td className="mono">
                    <Link to={`/filings?q=${encodeURIComponent(entry.id ?? entry.form)}`}>{entry.id ?? 'None'}</Link>
                  </td>
                  <td>
                    {entry.form} {entry.year && <small>{entry.year}</small>}
                  </td>
                  <td>{entry.iso ? formatDate(entry.iso) : 'Not reported'}</td>
                  <td>
                    <span className={kit.badge} data-tone={note ? (note.tone === 'warn' ? 'warn' : 'accent') : 'plain'}>
                      {note?.text ?? 'As filed'}
                    </span>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      <Link to="/filings" className={kit.more}>
        All {entries.length} records
      </Link>
    </Panel>
  )
}

function QualityPanel({ analysis }: { analysis: Analysis }) {
  const findings = useMemo(() => buildFindings(analysis), [analysis])
  const { years } = analysis.company
  const clear = years.filter(isReliable).length
  return (
    <Panel
      id="data-quality"
      title="Data Quality"
      tools={
        years.length > 0 && (
          <span className={kit.badge}>
            <Ring share={clear / years.length} size={14} width={2.5} />
            {clear} of {years.length} years usable
          </span>
        )
      }
    >
      {findings.length === 0 ? (
        <p>Nothing in the filings looks wrong.</p>
      ) : (
        <ul className={kit.rows}>
          {findings.slice(0, 5).map((finding) => (
            <li key={finding.id}>
              <Link to={`/quality#${finding.id}`} data-tone={finding.serious ? 'bad' : 'warn'}>
                <span>
                  <strong>{finding.short}</strong>
                  <small>
                    <Prose>{finding.done}</Prose>
                  </small>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
      <Link to="/quality" className={kit.more}>
        Every check
      </Link>
    </Panel>
  )
}

interface PageProps {
  analysis: Analysis
  period: Period | null
  chapters: Chapter[]
  onOpen: (year: number, from: Element) => void
}

function Charts({ analysis, period, onOpen }: { analysis: Analysis; period: Period; onOpen: PageProps['onOpen'] }) {
  const { trend, company } = analysis
  const [range, setRange] = useState<Range>('all')
  const [asTable, setAsTable] = useState(false)
  const points = useMemo(() => trend.slice(range === 'all' ? -YEARS_SHOWN : -Number(range)), [trend, range])
  const growth = growthRate(company.years.filter((record) => record.year >= (points[0]?.year ?? 0)))
  const [first, last] = [points[0], points.at(-1)]
  const sub: ReactNode = growth
    ? `${formatPercent(growth.rate)} a year on average, ${formatFy(growth.from.year)} to ${formatFy(growth.to.year)}`
    : first && last && `${formatFyLong(first.year)} to ${formatFyLong(last.year)}`
  return (
    <div className={kit.grid}>
      <Panel
        id="revenue-trend"
        title={`Revenue by year${trend.length > points.length && range === 'all' ? `: latest ${points.length} of ${trend.length}` : ''}`}
        sub={sub}
        tools={
          <>
            <ExplainButton analysis={analysis} question="Explain how revenue changed over the years" />
            <Switch
              label="Years shown"
              value={range}
              onChange={setRange}
              options={[['all', 'All'], ...(trend.length > 5 ? ([['5', '5Y']] as [Range, string][]) : []), ...(trend.length > 3 ? ([['3', '3Y']] as [Range, string][]) : [])]}
            />
            <Switch label="Show as" value={asTable ? 'table' : 'chart'} onChange={(value) => setAsTable(value === 'table')} options={[['chart', 'Chart'], ['table', 'Table']]} />
          </>
        }
      >
        {asTable ? <TrendTable points={range === 'all' ? trend : points} /> : <RevenueChart points={points} current={period.now.year} height="27.5rem" onOpen={onOpen} />}
      </Panel>
      <div className={kit.stack}>
        <Panel id="profit-trend" title="Profit and margin by year">
          <ProfitChart points={points} height="10rem" marginHeight="5.5rem" />
        </Panel>
        <FundingPanel analysis={analysis} />
      </div>
    </div>
  )
}

/** Everything except the open story. Memoised, so opening a year never redraws the page behind it. */
const Page = memo(function Page({ analysis, period, chapters, onOpen }: PageProps) {
  const plain = useMemo(() => plainOverview(analysis), [analysis])
  const headline = plain?.headline ?? plainWords(summarize(analysis.company, analysis.latestYear).sentence)
  return (
    <>
      <h1 className="sr-only">Overview: {headline}</h1>
      {period ? (
        <>
          <Kpis analysis={analysis} period={period} />
          <Charts analysis={analysis} period={period} onOpen={onOpen} />
        </>
      ) : (
        <p className={styles.none}>{headline}</p>
      )}
      <div className={kit.grid} data-three>
        <StoryPanel chapters={chapters} headline={period && headline} />
        <FilingsPanel analysis={analysis} />
        <QualityPanel analysis={analysis} />
      </div>
      <Pinned analysis={analysis} />
    </>
  )
})

export function Overview({ analysis, period }: { analysis: Analysis; period: Period | null }) {
  const chapters = useMemo(() => buildChapters(analysis), [analysis])
  const [story, setStory] = useState<{ year: number; from: DOMRect | null }>({ year: chapters.at(-1)?.year ?? 0, from: null })
  const openYear = useCallback((year: number, from: Element) => setStory({ year, from: from.getBoundingClientRect() }), [])
  return (
    <>
      <Page analysis={analysis} period={period} chapters={chapters} onOpen={openYear} />
      <YearDialog chapters={chapters} year={story.year} from={story.from} onChange={(year) => setStory({ ...story, year })} onClose={() => setStory({ ...story, from: null })} />
    </>
  )
}
E
cat > features/overview/Overview.module.css <<'E'
.donut {
  display: flex;
  align-items: center;
  gap: 1.25rem;
}
.donut dl {
  flex: 1;
  min-width: 0;
}
.donut dl > div {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto 2.5rem;
  align-items: center;
  gap: 8px;
  padding: 9px 0;
  border-bottom: 1px solid var(--line);
  font-size: var(--t-small);
}
.donut dl > div:last-child {
  border-bottom: 0;
}
/* The dot takes the slice's colour; the words stay in the text colour. */
.donut dt::before {
  display: inline-block;
  width: 9px;
  height: 9px;
  margin-right: 8px;
  border-radius: 50%;
  background: currentcolor;
  content: '';
}
.donut dt span {
  color: var(--ink);
}
.donut dd {
  font-weight: var(--bold);
  text-align: right;
}
.donut dd:last-child {
  color: var(--ink-soft);
  font-weight: var(--regular);
}
.lead {
  margin-bottom: 0.875rem;
  font-size: 1rem;
  font-weight: var(--bold);
  letter-spacing: -0.012em;
  line-height: 1.4;
  text-wrap: pretty;
}
.story li {
  position: relative;
  padding: 0 0 0.875rem 1.375rem;
  font-size: var(--t-small);
}
.story li::before {
  position: absolute;
  top: 9px;
  bottom: -7px;
  left: 4px;
  border-left: 2px solid var(--accent-sand);
  content: '';
}
.story li:last-child::before {
  display: none;
}
.story li::after {
  position: absolute;
  top: 5px;
  left: 0;
  width: 10px;
  height: 10px;
  border: 2px solid var(--surface);
  border-radius: 50%;
  background: var(--accent);
  box-shadow: 0 0 0 1.5px var(--accent-line);
  content: '';
}
.story li[data-tone='warning']::after {
  background: var(--slate-3);
}
.story li[data-tone='bad']::after {
  background: var(--bad);
}
.story a {
  color: var(--ink);
  font-weight: var(--bold);
  text-decoration: none;
}
.story a:hover {
  color: var(--accent-dark);
  text-decoration: underline;
}
.story p {
  color: var(--ink-soft);
}
.none {
  padding: 1rem 0 1.5rem;
  font-size: 1.125rem;
  font-weight: var(--bold);
}
@media (max-width: 599px) {
  .donut {
    flex-direction: column;
    align-items: stretch;
  }
  .donut > :first-child {
    align-self: center;
  }
}
E
rm -f features/overview/yearText.ts
description: Write the shared cards and the Overview, and restyle the shared bars
```

</details>

<details><summary>Bash: Write the revenue, balance sheet, cash flow and insights pages</summary>

```
command: cd C:/dev/filesure/src
cat > features/money/RevenueProfit.tsx <<'E'
import { useState } from 'react'
import type { Analysis } from '../../data/analyze'
import { impliedCosts, isReliable, marginOf } from '../../data/derive'
import { formatFy, formatFyLong, formatMargin, formatShort } from '../../data/format'
import type { YearRecord } from '../../data/types'
import { amountKpi, costsKpi, marginKpi, type Badge, type Period } from '../../narrative/period'
import { keptFrom100 } from '../../narrative/plain'
import { Bridge, ProfitChart } from '../../shared/charts'
import type { Step } from '../../shared/charts/Bridge'
import { MiniGauge, SparkBars, SparkLine } from '../../shared/charts/Sparks'
import { BadgeLabel, KpiCard, KpiRow, Panel, Switch } from '../../shared/ui/Kit'
import kit from '../../shared/ui/kit.module.css'
import { ExplainButton } from '../assistant/ExplainButton'
import styles from './money.module.css'

function yearSteps(record: YearRecord): Step[] | null {
  const costs = impliedCosts(record)
  if (!record.revenue || !record.profit || costs === null) return null
  const loss = record.profit.inr < 0
  return [
    { name: 'Revenue', inr: record.revenue.inr, total: true, tone: 'copper' },
    { name: 'All costs', inr: -costs, tone: 'slate', note: 'Worked out as revenue minus profit. The filings do not list the costs.' },
    { name: loss ? 'Loss' : 'Profit', inr: record.profit.inr, total: true, tone: loss ? 'bad' : 'bronze' },
  ]
}

function changeSteps({ now, before }: Period): Step[] | null {
  if (!before || !isReliable(now) || !isReliable(before)) return null
  const [costs, was] = [impliedCosts(now), impliedCosts(before)]
  if (!now.revenue || !before.revenue || !now.profit || !before.profit || costs === null || was === null) return null
  const [sales, spent] = [now.revenue.inr - before.revenue.inr, was - costs]
  const tone = (inr: number) => (inr < 0 ? ('bad' as const) : ('bronze' as const))
  return [
    { name: `Profit ${formatFy(before.year)}`, inr: before.profit.inr, total: true, tone: tone(before.profit.inr) },
    { name: sales < 0 ? 'Less revenue' : 'More revenue', inr: sales, tone: 'copper' },
    { name: spent < 0 ? 'More costs' : 'Less costs', inr: spent, tone: 'slate', note: 'Costs are revenue minus profit.' },
    { name: `Profit ${formatFy(now.year)}`, inr: now.profit.inr, total: true, tone: tone(now.profit.inr) },
  ]
}

function BridgePanel({ period }: { period: Period }) {
  const [view, setView] = useState<'year' | 'change'>('year')
  const change = changeSteps(period)
  const steps = view === 'change' ? change : yearSteps(period.now)
  const { now, before } = period
  return (
    <Panel
      id="bridge"
      title={view === 'year' ? `From revenue to profit, ${formatFyLong(now.year)}` : `Why profit changed, ${formatFy(before?.year ?? now.year)} to ${formatFy(now.year)}`}
      sub={now.unitSuspicion ? 'Shown as filed. The unit looks wrong.' : 'Costs are worked out: revenue minus profit'}
      tools={before && <Switch label="Bridge" value={view} onChange={setView} options={[['year', 'This year'], ['change', `Since ${formatFy(before.year)}`]]} />}
    >
      {steps ? (
        <Bridge steps={steps} label="Bridge from revenue to profit" height="21rem" />
      ) : (
        <p className={styles.empty}>
          {now.status === 'missing' ? `There are no accounts for ${formatFyLong(now.year)} in the data.` : view === 'change' ? 'These two years can’t be compared. One is missing or its unit is in doubt.' : 'Revenue or profit is not reported for this year.'}
        </p>
      )}
    </Panel>
  )
}

/** Costs and profit out of every ₹100, one bar per year. */
function Hundred({ years }: { years: YearRecord[] }) {
  const rows = years.filter((record) => marginOf(record) !== null).slice(-6).toReversed()
  return (
    <Panel id="hundred" title="Where every ₹100 of revenue goes" sub="Latest years with accounts">
      <ul className={styles.hundred}>
        {rows.map((record) => {
          const margin = marginOf(record) ?? 0
          return (
            <li key={record.year}>
              <p>
                <span>{formatFyLong(record.year)}</span>
                <strong data-loss={margin < 0}>
                  {keptFrom100(Math.abs(margin))} {margin < 0 ? 'lost' : 'kept'}
                </strong>
              </p>
              <span className={styles.track} data-loss={margin < 0} aria-hidden>
                <i style={{ width: `${Math.min(100, Math.abs(margin) * 100)}%` }} />
              </span>
            </li>
          )
        })}
      </ul>
      <p className={kit.note}>The rest went on costs. The filings do not split costs, or revenue by product.</p>
    </Panel>
  )
}

function SummaryTable({ period }: { period: Period }) {
  const { now, before } = period
  const money = (inr: number | null | undefined) => (
    <td data-num data-none={inr === null || inr === undefined} data-loss={(inr ?? 0) < 0}>
      {inr === null || inr === undefined ? 'Not reported' : formatShort(inr)}
    </td>
  )
  const percent = (share: number | null) => (
    <td data-num data-none={share === null} data-loss={(share ?? 0) < 0}>
      {share === null ? 'Not reported' : formatMargin(share)}
    </td>
  )
  const badge = (item: Badge | null) => <td data-num>{item ? <BadgeLabel badge={item} /> : <span className="sr-only">No change to show</span>}</td>
  return (
    <Panel id="summary" title="Annual summary">
      <div className={kit.scroll} tabIndex={0} role="region" aria-label="Annual summary table">
        <table className={kit.table}>
          <thead>
            <tr>
              <th scope="col">Line</th>
              <th scope="col" data-num>{formatFyLong(now.year)}</th>
              {before && <th scope="col" data-num>{formatFyLong(before.year)}</th>}
              <th scope="col" data-num>Change</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">Revenue</th>
              {money(now.revenue?.inr)}
              {before && money(before.revenue?.inr)}
              {badge(amountKpi(period, 'revenue').badge)}
            </tr>
            <tr>
              <th scope="row">Costs (revenue minus profit)</th>
              {money(impliedCosts(now))}
              {before && money(impliedCosts(before))}
              {badge(costsKpi(period).badge)}
            </tr>
            <tr>
              <th scope="row">Materials, staff, tax, EBITDA</th>
              {money(null)}
              {before && money(null)}
              {badge(null)}
            </tr>
            <tr data-total>
              <th scope="row">Profit</th>
              {money(now.profit?.inr)}
              {before && money(before.profit?.inr)}
              {badge(amountKpi(period, 'profit').badge)}
            </tr>
            <tr>
              <th scope="row">Profit margin</th>
              {percent(marginOf(now))}
              {before && percent(marginOf(before))}
              {badge(marginKpi(period).badge)}
            </tr>
          </tbody>
        </table>
      </div>
    </Panel>
  )
}

export function RevenueProfit({ analysis, period }: { analysis: Analysis; period: Period }) {
  const points = analysis.trend.filter((point) => point.year <= period.now.year).slice(-7)
  const { years } = analysis.company
  const margin = marginOf(period.now)
  const top = [0.2, 0.5, 1].find((limit) => (margin ?? 0) <= limit) ?? 1
  return (
    <>
      <h1 className="sr-only">Revenue and profit</h1>
      <KpiRow count={4}>
        <KpiCard kpi={amountKpi(period, 'revenue')}>
          <SparkBars values={points.map((point) => point.revenue)} />
        </KpiCard>
        <KpiCard kpi={costsKpi(period)}>
          <SparkLine color="#3f3e46" values={points.map((point) => (point.ifLikelyUnit || point.revenue === null || point.profit === null ? null : point.revenue - point.profit))} />
        </KpiCard>
        <KpiCard kpi={amountKpi(period, 'profit')}>
          <SparkLine values={points.map((point) => (point.ifLikelyUnit ? null : point.profit))} />
        </KpiCard>
        <KpiCard kpi={marginKpi(period)}>{margin !== null && <MiniGauge share={margin / top} title={`Gauge from 0% to ${top * 100}%`} />}</KpiCard>
      </KpiRow>
      <div className={kit.grid}>
        <BridgePanel period={period} />
        <Hundred years={years} />
      </div>
      <div className={kit.grid} data-even>
        <Panel id="margin-trend" title="Profit and margin by year" tools={<ExplainButton analysis={analysis} question="Explain how much of its revenue the company keeps as profit" />}>
          <ProfitChart points={analysis.trend.slice(-12)} height="10.5rem" />
        </Panel>
        <SummaryTable period={period} />
      </div>
    </>
  )
}
E
cat > features/money/words.ts <<'E'
import { formatDate } from '../../data/format'
import type { FundingEntry, FundingKind } from '../../data/funding'

export const FUNDING_NAMES: Record<FundingKind, string> = {
  capital: 'Starting capital',
  shares: 'New shares sold',
  loan: 'Loan registered',
  repaid: 'Loan marked repaid',
}
export const filedText = ({ filing }: FundingEntry): string => (filing.filed.iso ? formatDate(filing.filed.iso) : 'Not reported')
E
cat > features/money/FundingTable.tsx <<'E'
import { Link } from 'react-router'
import { formatShort } from '../../data/format'
import type { FundingEntry } from '../../data/funding'
import kit from '../../shared/ui/kit.module.css'
import { filedText, FUNDING_NAMES } from './words'

/** Each filing that moved money between the company and its owners or lenders. */
export function FundingTable({ entries }: { entries: FundingEntry[] }) {
  return (
    <div className={kit.scroll} tabIndex={0} role="region" aria-label="Share and loan filings">
      <table className={kit.table}>
        <thead>
          <tr>
            <th scope="col">What happened</th>
            <th scope="col">Filed on</th>
            <th scope="col">Filing</th>
            <th scope="col" data-num>Amount</th>
          </tr>
        </thead>
        <tbody>
          {entries.map((entry) => (
            <tr key={entry.filing.path}>
              <th scope="row">{FUNDING_NAMES[entry.kind]}</th>
              <td>
                {filedText(entry)} {entry.dateInDoubt && <span className={kit.badge} data-tone="warn">Date looks wrong</span>}
              </td>
              <td className="mono">{entry.filing.id ? <Link to={`/filings?q=${encodeURIComponent(entry.filing.id)}`}>{entry.filing.id}</Link> : 'None'}</td>
              <td data-num>
                {entry.kind === 'repaid' ? '−' : ''}
                {formatShort(entry.inr)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
E
cat > features/money/BalanceSheet.tsx <<'E'
import { Link } from 'react-router'
import type { Analysis } from '../../data/analyze'
import { formatCount, formatFyLong, formatShort } from '../../data/format'
import { fundingOf } from '../../data/funding'
import { buildFindings } from '../../narrative/findings'
import type { Period } from '../../narrative/period'
import { StackChart } from '../../shared/charts'
import { SparkLine, SplitBar } from '../../shared/charts/Sparks'
import { KpiCard, KpiRow, notInFilings, Panel } from '../../shared/ui/Kit'
import kit from '../../shared/ui/kit.module.css'
import { Prose } from '../../shared/ui/Prose'
import { ExplainButton } from '../assistant/ExplainButton'
import { FundingTable } from './FundingTable'
import styles from './money.module.css'

type Line = [name: string, value: string | null, note?: string]

function Ledger({ title, lines }: { title: string; lines: Line[] }) {
  return (
    <div>
      <h3>{title}</h3>
      <div className={kit.scroll} tabIndex={0} role="region" aria-label={title}>
        <table className={kit.table}>
          <thead>
            <tr>
              <th scope="col">Item</th>
              <th scope="col" data-num>From the filings</th>
            </tr>
          </thead>
          <tbody>
            {lines.map(([name, value, note]) => (
              <tr key={name}>
                <th scope="row">
                  {name}
                  {note && <small className={styles.small}>{note}</small>}
                </th>
                <td data-num data-none={value === null}>
                  {value ?? 'Not reported'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

/** The filings hold no balance sheet, so this page shows the parts of one that other filings record, and names the rest. */
export function BalanceSheet({ analysis, period }: { analysis: Analysis; period: Period | null }) {
  const { company } = analysis
  const { entries, paidIn, borrowed, repaid, raised, sharesIssued } = fundingOf(company)
  const loanProblem = buildFindings(analysis).find((finding) => finding.check === 'dates' && finding.serious)
  const years = [...new Set([...company.years.map((record) => record.year), ...entries.map((entry) => entry.year)])].sort((a, b) => a - b)
  const upTo = (year: number, kinds: string[]) => entries.filter((entry) => entry.year <= year && kinds.includes(entry.kind)).reduce((sum, entry) => sum + entry.inr, 0)
  const points = years.map((year) => ({ year, lower: upTo(year, ['capital', 'shares']), upper: upTo(year, ['loan']) })).slice(-12)
  const newShares = entries.filter((entry) => entry.kind === 'shares').reduce((sum, entry) => sum + entry.inr, 0)

  return (
    <>
      <h1 className="sr-only">Balance sheet</h1>
      <KpiRow count={4}>
        {raised > 0 ? (
          <KpiCard kpi={{ label: 'Paid in for shares', value: formatShort(paidIn), loss: false, badge: null, note: 'Starting capital and new shares' }}>
            <SparkLine color="#c85a32" values={points.map((point) => point.lower)} />
          </KpiCard>
        ) : (
          <KpiCard kpi={notInFilings('Paid in for shares', 'No share filings')} />
        )}
        <KpiCard
          kpi={
            borrowed > 0
              ? { label: 'Loans registered', value: formatShort(borrowed), loss: false, badge: loanProblem ? { text: 'Dates don’t add up', spoken: loanProblem.title, tone: 'warn' } : null, note: repaid > 0 ? `${formatShort(repaid)} marked repaid` : 'No repayment on file' }
              : notInFilings('Loans registered', 'No loan filings')
          }
        >
          {borrowed > 0 && <SplitBar parts={[{ inr: borrowed, color: '#3f3e46' }]} />}
        </KpiCard>
        <KpiCard
          kpi={
            sharesIssued !== null
              ? { label: 'New shares sold', value: formatCount(sharesIssued), loss: false, badge: { text: `${formatShort(newShares / sharesIssued)} each`, spoken: `${formatShort(newShares / sharesIssued)} a share`, tone: 'accent' }, note: `Raised ${formatShort(newShares)}` }
              : notInFilings('New shares sold', 'No share allotments')
          }
        />
        <KpiCard kpi={notInFilings('Total assets', 'No balance sheet in this file')} />
      </KpiRow>

      <div className={kit.grid}>
        <Panel id="raised" title="Money raised to date" sub="Adds up every share and loan filing. Repayments are not taken off." tools={<ExplainButton analysis={analysis} question="How did the company raise money?" />}>
          {raised > 0 ? <StackChart points={points} names={['Paid in for shares', 'Loans registered']} label="Money raised to date" height="19rem" /> : <p className={styles.empty}>No share or loan filings in this file.</p>}
        </Panel>
        <Panel id="loans" title="Is anything still owed?">
          {borrowed === 0 ? (
            <p>No loan is registered in these filings.</p>
          ) : (
            <>
              <p className={styles.answer}>{loanProblem ? 'We can’t say.' : repaid >= borrowed ? 'Not going by these filings.' : `Up to ${formatShort(borrowed - repaid)}.`}</p>
              <dl className={styles.owed}>
                <div>
                  <dt>Loans registered</dt>
                  <dd>{formatShort(borrowed)}</dd>
                  <span aria-hidden><i style={{ width: '100%', background: 'var(--slate-1)' }} /></span>
                </div>
                <div>
                  <dt>Marked repaid</dt>
                  <dd>{formatShort(repaid)}</dd>
                  <span aria-hidden><i style={{ width: `${Math.min(100, (repaid / borrowed) * 100)}%` }} /></span>
                </div>
              </dl>
              {loanProblem && (
                <div className={styles.doubt}>
                  <p>
                    <strong>{loanProblem.title}.</strong> <Prose>{loanProblem.meaning}</Prose>
                  </p>
                  {loanProblem.possible && (
                    <p>
                      <strong>Possible explanation:</strong> <Prose>{loanProblem.possible}</Prose>
                    </p>
                  )}
                  <Link to={`/quality#${loanProblem.id}`}>See the dates</Link>
                </div>
              )}
            </>
          )}
        </Panel>
      </div>

      <Panel id="ledger" title={`Balance sheet${period ? `, up to ${formatFyLong(period.now.year)}` : ''}`} sub="Most lines are not in this file. We say so instead of guessing.">
        <div className={styles.ledger}>
          <Ledger
            title="Assets"
            lines={[
              ['Property and equipment', null],
              ['Stock', null],
              ['Money customers owe', null],
              ['Cash in the bank', null],
              ['Total assets', null],
            ]}
          />
          <Ledger
            title="Owners’ money and debts"
            lines={[
              ['Paid in for shares', paidIn > 0 ? formatShort(paidIn) : null],
              ['Profits kept in the business', null],
              ['Bank loans', borrowed > 0 ? formatShort(borrowed) : null, repaid > 0 ? `${formatShort(repaid)} marked repaid` : undefined].filter((item) => item !== undefined) as Line,
              ['Money owed to suppliers', null],
              ['Total', null],
            ]}
          />
        </div>
        {entries.length > 0 && (
          <div className={styles.source}>
            <h3>The filings behind these figures</h3>
            <FundingTable entries={entries} />
          </div>
        )}
      </Panel>
    </>
  )
}
E
cat > features/money/CashFlow.tsx <<'E'
import type { Analysis } from '../../data/analyze'
import { runningProfit } from '../../data/derive'
import { formatFy, formatShort, joinWords } from '../../data/format'
import { fundingOf } from '../../data/funding'
import { Bridge } from '../../shared/charts'
import type { Step } from '../../shared/charts/Bridge'
import { SparkBars, SparkLine } from '../../shared/charts/Sparks'
import { KpiCard, KpiRow, notInFilings, Panel } from '../../shared/ui/Kit'
import kit from '../../shared/ui/kit.module.css'
import { ExplainButton } from '../assistant/ExplainButton'
import { FundingTable } from './FundingTable'
import styles from './money.module.css'

const STEP: Record<string, [string, Step['tone']]> = {
  capital: ['Start', 'bronze'],
  shares: ['Shares', 'copper'],
  loan: ['Loan in', 'copper'],
  repaid: ['Loan out', 'slate'],
}

/** The filings hold no cash flow statement. This shows the money movements they do record, and the profits beside them. */
export function CashFlow({ analysis }: { analysis: Analysis }) {
  const { company } = analysis
  const { entries, raised, repaid } = fundingOf(company)
  const running = runningProfit(company.years)
  const counted = running.filter((item) => item.total !== null)
  const total = counted.at(-1)?.total ?? null
  const left = running.filter((item) => item.total === null).map((item) => formatFy(item.year))
  const doubtful = entries.some((entry) => entry.dateInDoubt)

  // One bar per kind, so a company with many filings still fits.
  const steps = Object.entries(STEP).flatMap(([kind, [name, tone]]): Step[] => {
    const inr = entries.filter((entry) => entry.kind === kind).reduce((sum, entry) => sum + entry.inr, 0)
    return inr === 0 ? [] : [{ name, inr: kind === 'repaid' ? -inr : inr, tone }]
  })
  const net: Step = { name: 'Net', inr: raised - repaid, total: true, tone: 'bronze' }
  const recent = running.slice(-9)
  const largest = Math.max(1, ...recent.map((item) => Math.abs(item.profit ?? 0)))

  return (
    <>
      <h1 className="sr-only">Cash flow</h1>
      <KpiRow count={4}>
        <KpiCard kpi={raised > 0 ? { label: 'Money raised', value: formatShort(raised), loss: false, badge: null, note: 'Shares and loans, all years' } : notInFilings('Money raised', 'No share or loan filings')}>
          <SparkBars values={entries.filter((entry) => entry.kind !== 'repaid').map((entry) => entry.inr)} />
        </KpiCard>
        <KpiCard
          kpi={
            repaid > 0
              ? { label: 'Marked repaid', value: formatShort(repaid), loss: false, badge: doubtful ? { text: 'Date looks wrong', spoken: 'The repayment date looks wrong', tone: 'warn' } : null, note: 'Loan filings, all years' }
              : notInFilings('Marked repaid', 'No repayment on file')
          }
        />
        <KpiCard
          kpi={total === null ? notInFilings('Profits added up', 'No usable accounts') : { label: total < 0 ? 'Losses added up' : 'Profits added up', value: formatShort(Math.abs(total)), loss: total < 0, badge: null, note: left.length > 0 ? `Leaves out ${joinWords(left.slice(-3))}` : `${counted.length} years` }}
        >
          <SparkLine values={running.map((item) => item.total)} />
        </KpiCard>
        <KpiCard kpi={notInFilings('Cash from operations', 'No cash flow statement here')} />
      </KpiRow>

      <div className={kit.grid}>
        <Panel id="moves" title="Money in from owners and lenders" sub="Every share and loan filing since the start" tools={<ExplainButton analysis={analysis} question="Is the loan paid back?" />}>
          {steps.length > 0 ? <Bridge steps={[...steps, net]} label="Money in and out" height="20rem" /> : <p className={styles.empty}>No share or loan filings in this file.</p>}
          {doubtful && <p className={kit.note}>The loan was marked repaid before it was registered. We show both as filed.</p>}
        </Panel>
        <Panel id="earned" title="Profit and loss, year by year" sub={total === null ? undefined : `${formatShort(total)} in total`}>
          <ul className={styles.earned}>
            {recent.toReversed().map((item) => (
              <li key={item.year}>
                <span>{formatFy(item.year)}</span>
                <span className={styles.lane} aria-hidden>
                  {item.profit !== null && <i data-loss={item.profit < 0} style={{ width: `${(Math.abs(item.profit) / largest) * 100}%` }} />}
                </span>
                <strong data-loss={(item.profit ?? 0) < 0} data-none={item.profit === null}>
                  {item.profit === null ? 'Left out' : formatShort(item.profit)}
                </strong>
              </li>
            ))}
          </ul>
          <p className={kit.note}>Profit is not cash. Customers may pay later, and stock ties money up.</p>
        </Panel>
      </div>

      <div className={kit.grid} data-even>
        <Panel id="filings" title="The filings behind these figures">
          {entries.length > 0 ? <FundingTable entries={entries} /> : <p>None in this file.</p>}
        </Panel>
        <Panel id="absent" title="Cash flow statement">
          <div className={kit.scroll} tabIndex={0} role="region" aria-label="Cash flow statement">
            <table className={kit.table}>
              <thead>
                <tr>
                  <th scope="col">Line</th>
                  <th scope="col" data-num>From the filings</th>
                </tr>
              </thead>
              <tbody>
                {[
                  ['Cash from daily business', null],
                  ['Spent on equipment and property', null],
                  ['From owners and lenders, net', entries.length > 0 ? formatShort(raised - repaid) : null],
                  ['Days to turn stock into cash', null],
                  ['Cash in the bank', null],
                ].map(([name, value]) => (
                  <tr key={name}>
                    <th scope="row">{name}</th>
                    <td data-num data-none={value === null}>
                      {value ?? 'Not reported'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      </div>
    </>
  )
}
E
cat > features/money/money.module.css <<'E'
.empty {
  display: grid;
  place-content: center;
  flex: 1;
  min-height: 12rem;
  color: var(--ink-soft);
  text-align: center;
}
.hundred {
  display: grid;
  flex: 1;
  align-content: space-between;
  gap: 0.875rem;
}
.hundred p {
  display: flex;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 6px;
  font-size: var(--t-small);
}
.hundred strong[data-loss='true'],
.earned strong[data-loss='true'] {
  color: var(--bad-ink);
}
.track,
.owed span {
  display: block;
  height: 12px;
  overflow: hidden;
  border-radius: 6px;
  background: #eceae4;
}
.track i,
.owed i {
  display: block;
  height: 100%;
  min-width: 5px;
  border-radius: 6px;
  background: linear-gradient(#d9764f, #b84f2a);
  box-shadow: inset 0 1px 0 rgb(255 255 255 / 0.35);
}
.track[data-loss='true'] i {
  background: repeating-linear-gradient(135deg, var(--bad) 0 4px, #c4705f 4px 6px);
}
.answer {
  font-size: 1.375rem;
  font-weight: var(--heavy);
  letter-spacing: -0.015em;
}
.owed {
  display: grid;
  gap: 1rem;
  margin: 1rem 0 1.25rem;
}
.owed > div {
  display: grid;
  grid-template-columns: 1fr auto;
  gap: 6px;
  font-size: var(--t-small);
}
.owed dd {
  font-weight: var(--bold);
}
.owed span {
  grid-column: 1 / -1;
}
.doubt {
  display: grid;
  gap: 8px;
  padding: 12px 14px;
  border: 1px solid var(--line);
  border-left: 3px solid var(--warn);
  border-radius: 9px;
  background: var(--sunk);
  font-size: var(--t-small);
}
.ledger {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1.25rem 2rem;
}
.ledger h3,
.source h3 {
  margin-bottom: 8px;
  font-size: var(--t-body);
}
.source {
  margin-top: 1.5rem;
}
.small {
  display: block;
  color: var(--ink-soft);
  font-size: 0.75rem;
}
.earned {
  display: grid;
  flex: 1;
  align-content: space-between;
  gap: 6px;
}
.earned li {
  display: grid;
  grid-template-columns: 2.75rem minmax(0, 1fr) 5rem;
  align-items: center;
  gap: 10px;
  font-size: var(--t-small);
}
.earned strong {
  text-align: right;
}
.earned strong[data-none='true'] {
  color: var(--ink-soft);
  font-weight: var(--regular);
}
.lane {
  height: 16px;
  border-radius: 0 5px 5px 0;
  background: #f4f2ed;
}
.lane i {
  display: block;
  height: 100%;
  min-width: 3px;
  border-radius: 0 5px 5px 0;
  background: linear-gradient(#a5502f, #7c3318);
}
.lane i[data-loss='true'] {
  background: repeating-linear-gradient(135deg, var(--bad) 0 4px, #c4705f 4px 6px);
}
@container page (max-width: 719px) {
  .ledger {
    grid-template-columns: minmax(0, 1fr);
  }
}
E
cat > features/performance/Tabs.tsx <<'E'
import { NavLink } from 'react-router'
import kit from '../../shared/ui/kit.module.css'
import styles from './Tabs.module.css'

/** The two views of Financial Performance. */
export function Tabs() {
  return (
    <nav className={styles.tabs} aria-label="Financial performance">
      <div className={kit.switch}>
        <NavLink to="/performance" end>
          Year by year
        </NavLink>
        <NavLink to="/performance/compare">Compare two years</NavLink>
      </div>
    </nav>
  )
}
E
cat > features/performance/Tabs.module.css <<'E'
.tabs {
  display: flex;
  margin-bottom: 1rem;
}
E
mkdir -p features/insights
cat > features/insights/AiInsights.tsx <<'E'
import { ArrowRight } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router'
import { LIMITS } from '../../ai/contract'
import type { Analysis } from '../../data/analyze'
import { isReliable, marginOf } from '../../data/derive'
import { formatFy } from '../../data/format'
import { buildFacts } from '../../narrative/facts'
import { buildFindings } from '../../narrative/findings'
import { buildSignals, type Period, type Signal } from '../../narrative/period'
import { YearRadar } from '../../shared/charts'
import { Ring } from '../../shared/charts/Sparks'
import { LogoMark } from '../../shared/brand/Logo'
import { Panel } from '../../shared/ui/Kit'
import kit from '../../shared/ui/kit.module.css'
import { Prose } from '../../shared/ui/Prose'
import { Citations } from '../assistant/AnswerView'
import { Insights } from '../assistant/Insights'
import { useAssistant } from '../assistant/store'
import styles from './AiInsights.module.css'

const TONES: Record<Signal['kind'], string> = { Opportunity: 'accent', Strength: 'slate', Watch: 'warn', Check: 'bad' }

function YearsInProfit({ analysis }: { analysis: Analysis }) {
  const usable = analysis.company.years.filter((record) => isReliable(record) && record.profit !== null)
  const good = usable.filter((record) => (record.profit?.inr ?? 0) > 0).length
  if (usable.length === 0) return null
  const left = analysis.company.years.length - usable.length
  return (
    <div className={styles.score}>
      <h2>Years in profit</h2>
      <div>
        <Ring share={good / usable.length} size={118} width={13} />
        <p>
          <strong>{good}</strong>
          <span>of {usable.length}</span>
        </p>
      </div>
      <small>{left > 0 ? `${left} ${left === 1 ? 'year' : 'years'} left out: missing or in doubt` : 'Every year on file'}</small>
    </div>
  )
}

function Benchmark({ analysis, period }: { analysis: Analysis; period: Period }) {
  const { now, before } = period
  const years = analysis.company.years.filter(isReliable)
  const usable = before && isReliable(now) && isReliable(before)
  const axes = (
    [
      ['Revenue', (record: typeof now) => record.revenue?.inr ?? 0],
      ['Profit', (record: typeof now) => record.profit?.inr ?? 0],
      ['Margin', (record: typeof now) => marginOf(record) ?? 0],
    ] as const
  ).map(([name, pick]) => {
    const best = Math.max(...years.map(pick))
    const share = (record: typeof now) => (best > 0 ? Math.max(0, Math.round((pick(record) / best) * 100)) : 0)
    return { name, now: share(now), before: usable ? share(before) : 0 }
  })
  return (
    <Panel id="benchmark" title="Against its own best year" sub="100 is the company’s best. No other companies are in this file.">
      {usable ? (
        <>
          <YearRadar axes={axes} names={[formatFy(now.year), formatFy(before.year)]} height="16rem" />
          <table className="sr-only">
            <caption>Share of the best year, in percent</caption>
            <tbody>
              {axes.map((axis) => (
                <tr key={axis.name}>
                  <th scope="row">{axis.name}</th>
                  <td>
                    {formatFy(now.year)}: {axis.now}
                  </td>
                  <td>
                    {formatFy(before.year)}: {axis.before}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      ) : (
        <p>Choose two years with clear accounts at the top of the page.</p>
      )}
    </Panel>
  )
}

function AskBar({ analysis }: { analysis: Analysis }) {
  const ask = useAssistant((state) => state.ask)
  const [text, setText] = useState('')
  const facts = useMemo(() => buildFacts(analysis), [analysis])
  const cards = [facts.filter((fact) => fact.id === 'directors'), facts.filter((fact) => fact.id.startsWith('event') && /loan|shares/i.test(fact.text)).slice(0, 3)].filter((list) => list.length > 0)
  const titles = ['Who runs the company', 'Shares and loans']
  return (
    <Panel id="ask" title="Ask about these filings" sub="Every figure in an answer is checked against the file">
      <form
        className={styles.ask}
        onSubmit={(event) => {
          event.preventDefault()
          if (!text.trim()) return
          ask(text, analysis)
          setText('')
        }}
      >
        <LogoMark size={20} />
        <input value={text} maxLength={LIMITS.question} aria-label="Your question about the filings" placeholder="Ask about revenue, the loan or a missing year…" onChange={(event) => setText(event.target.value)} />
        <button type="submit" className="button" data-strong disabled={!text.trim()}>
          Ask <ArrowRight size={16} aria-hidden />
        </button>
      </form>
      <div className={kit.grid} data-even style={{ marginBottom: 0 }}>
        {cards.map((list, index) => (
          <article key={index} className={styles.card}>
            <Citations cited={list} />
            <h3>{list[0]?.id === 'directors' ? titles[0] : titles[1]}</h3>
            {list.map((fact) => (
              <p key={fact.id}>
                <Prose>{fact.text}</Prose>
              </p>
            ))}
          </article>
        ))}
      </div>
    </Panel>
  )
}

export function AiInsights({ analysis, period, ownFile }: { analysis: Analysis; period: Period | null; ownFile: boolean }) {
  const findings = useMemo(() => buildFindings(analysis), [analysis])
  const signals: Signal[] = [
    ...(period ? buildSignals(period) : []),
    ...findings.filter((finding) => finding.serious).slice(0, 3).map((finding): Signal => ({ title: finding.short, detail: finding.meaning, kind: 'Check', href: `/quality#${finding.id}` })),
  ].slice(0, 5)
  return (
    <>
      <h1 className="sr-only">AI insights</h1>
      <div className={`${kit.panel} ${styles.hero}`}>
        <YearsInProfit analysis={analysis} />
        <Insights analysis={analysis} ownFile={ownFile} />
      </div>
      <div className={kit.grid} data-even>
        {period && <Benchmark analysis={analysis} period={period} />}
        <Panel id="signals" title="Risks and opportunities" sub="From fixed rules, not AI">
          {signals.length === 0 && <p>Nothing stands out in these filings.</p>}
          <ul className={kit.rows}>
            {signals.map((signal) => (
              <li key={signal.title}>
                <Link to={signal.href} data-tone={TONES[signal.kind]}>
                  <span>
                    <strong>{signal.title}</strong>
                    <small>
                      <Prose>{signal.detail}</Prose>
                    </small>
                  </span>
                  <span className={kit.badge} data-tone={signal.kind === 'Strength' ? 'plain' : signal.kind === 'Watch' ? 'warn' : signal.kind === 'Check' ? 'bad' : 'accent'}>
                    {signal.kind}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </Panel>
      </div>
      <AskBar analysis={analysis} />
    </>
  )
}
E
cat > features/insights/AiInsights.module.css <<'E'
.hero {
  display: grid;
  grid-template-columns: 17rem minmax(0, 1fr);
  margin-bottom: 1rem;
  padding: 1.125rem 0;
  border-top: 4px solid var(--accent);
}
.hero > section {
  padding: 0 1.5rem;
  border-left: 1px solid var(--line);
}
.hero > section:first-child {
  border: 0;
}
.score {
  display: grid;
  justify-items: center;
  gap: 10px;
  padding: 0 1.25rem;
}
.score h2 {
  justify-self: start;
  font-size: 0.9375rem;
}
.score > div {
  position: relative;
}
.score > div p {
  position: absolute;
  inset: 0;
  display: grid;
  align-content: center;
  justify-items: center;
}
.score svg {
  display: block;
}
.score strong {
  font-size: 1.875rem;
  font-weight: var(--heavy);
  line-height: 1.1;
}
.score span,
.score small {
  color: var(--ink-soft);
  font-size: 0.75rem;
}
.score small {
  text-align: center;
}
.ask {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 1rem;
  padding: 5px 5px 5px 12px;
  border: 1px solid var(--line-strong);
  border-radius: 11px;
}
.ask:focus-within {
  border-color: var(--accent);
  box-shadow: 0 0 0 2px var(--accent-line);
}
.ask svg {
  flex: none;
}
.ask input {
  flex: 1;
  min-width: 0;
  height: 40px;
  border: 0;
  outline: 0;
  background: none;
}
.ask input::placeholder {
  color: var(--ink-soft);
  opacity: 1;
}
.ask button:disabled {
  opacity: 1;
  border-color: var(--line);
  background: #f1efea;
  color: var(--ink-soft);
  cursor: default;
}
.card {
  display: grid;
  align-content: start;
  gap: 8px;
  padding: 1rem;
  border: 1px solid var(--line);
  border-radius: 11px;
  background: var(--sunk);
  font-size: var(--t-small);
}
.card h3 {
  font-size: var(--t-body);
}
@container page (max-width: 900px) {
  .hero {
    grid-template-columns: minmax(0, 1fr);
    gap: 1.25rem;
  }
  .hero > section {
    padding: 1.25rem 1rem 0;
    border-top: 1px solid var(--line);
    border-left: 0;
  }
}
E
description: Write the revenue, balance sheet, cash flow and insights pages
```

</details>

<details><summary>update_plan: </summary>

```
advance: true
```

</details>

Now the FileSure Analyst drawer: docked button, answer cards with bars and citation chips, brief export, and the routes.

<details><summary>Bash: Write the analyst drawer, wire up every page, then type-check and lint</summary>

```
command: cd C:/dev/filesure/src
python - <<'E'
def sub(p,pairs):
    s=open(p,encoding='utf8').read()
    for a,b in pairs:
        assert a in s,(p,a); s=s.replace(a,b)
    open(p,'w',encoding='utf8',newline='\n').write(s)
sub('narrative/chapters.ts',[("  dateInDoubt: boolean\n}","  dateInDoubt: boolean\n  filingId: string | null\n  form: string\n}"),("          dateInDoubt: doubtful.has(event.filing),","          dateInDoubt: doubtful.has(event.filing),\n          filingId: event.filing.id,\n          form: event.filing.form,")])
sub('narrative/facts.ts',[
("  href: string\n}","  href: string\n  /** The filing it comes from, for a citation. Null when no single filing says it. */\n  source: { id: string; name: string } | null\n}"),
("  const add = (kind: string,","  const source = record.filing?.id ? { id: record.filing.id, name: `Accounts ${year}` } : null\n  const add = (kind: string,"),
("figure, text, href })\n","figure, text, href, source })\n"),
("  let last: number | null = null\n","  let last: number | null = null\n  let source: Fact['source'] = null\n"),
("    last = year\n","    last = year\n    source = filing.id ? { id: filing.id, name: filing.form } : null\n"),
("text, href: `/performance#year-${last}` }]","text, href: `/performance#year-${last}`, source }]"),
("      href: `/quality#${finding.id}`,\n","      href: `/quality#${finding.id}`,\n      source: finding.sources[0]?.filingId ? { id: finding.sources[0].filingId, name: 'Data quality' } : null,\n"),
("        href: `/performance#year-${chapter.year}`,\n","        href: `/performance#year-${chapter.year}`,\n        source: moment.filingId ? { id: moment.filingId, name: moment.form } : null,\n"),
])
sub('features/assistant/ExplainButton.tsx',[("import { Sparkles } from 'lucide-react'\n",""),("      <Sparkles size={16} aria-hidden />\n","      <LogoMark size={15} />\n"),("import styles from","import { LogoMark } from '../../shared/brand/Logo'\nimport styles from"),("      Explain simply","      Explain")])
sub('features/assistant/Insights.tsx',[("import { Sparkles } from 'lucide-react'\n",""),("import { FactLinks } from","import { Citations } from"),
('className="section" aria-labelledby="insights"','className={styles.section} aria-labelledby="insights"'),
("            <Sparkles size={14} aria-hidden /> AI explanation","            AI explanation"),
("<Sparkles size={17} aria-hidden /> Show insights","Show insights"),
("<div className={`card ${styles.ask}`}>","<div className={styles.ask}>"),
('<li key={insight.title} className="card">','<li key={insight.title}>'),
("<FactLinks cited","<Citations cited"),
("className={`card ${styles.loading}`}","className={styles.loading}")])
sub('features/assistant/Pinned.tsx',[("<h2 id=\"pinned\">Answers you saved</h2>","<h2 id=\"pinned\">Answers you saved</h2>")])
sub('features/assistant/Pinned.module.css',[("  padding: var(--s5);","  padding: var(--s4) var(--s5);")])
E
cat features/assistant/ExplainButton.module.css features/assistant/Insights.module.css
cat > features/assistant/ExplainButton.module.css <<'E'
.explain {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 34px;
  padding: 0 11px;
  border: 1px solid var(--line-strong);
  border-radius: 9px;
  background: var(--surface);
  color: var(--ink);
  font-size: 0.75rem;
  font-weight: 500;
  white-space: nowrap;
}
.explain:hover {
  border-color: var(--accent);
  background: var(--accent-tint);
}
@media (max-width: 999px) {
  .explain {
    min-height: 44px;
  }
}
E
sed -i "s/, onDark = false }: { question: string; analysis: Analysis; onDark?: boolean }/ }: { question: string; analysis: Analysis }/; s/ data-dark={onDark}//" features/assistant/ExplainButton.tsx
cat > features/assistant/Insights.module.css <<'E'
.section {
  min-width: 0;
}
.top {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px 10px;
  margin-bottom: 0.625rem;
}
.top h2 {
  font-size: 0.9375rem;
}
.list > li {
  position: relative;
  padding: 0.625rem 0 0.75rem 1.25rem;
  border-bottom: 1px solid var(--line);
  font-size: var(--t-small);
}
.list > li:last-child {
  padding-bottom: 0;
  border-bottom: 0;
}
.list > li::before {
  position: absolute;
  top: 1.05rem;
  left: 0;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--accent);
  content: '';
}
.list h3 {
  font-size: var(--t-body);
}
.list p + p {
  margin-top: 6px;
}
.loading i {
  display: block;
  width: 88%;
  height: 11px;
  margin: 5px 0;
  border-radius: 5px;
  background: #eceae4;
  animation: wait 900ms ease-in-out infinite alternate;
}
.loading i:first-of-type {
  width: 45%;
}
@keyframes wait {
  to {
    opacity: 0.45;
  }
}
.ask {
  display: grid;
  justify-items: start;
  gap: var(--s3);
  max-width: 40rem;
}
E
cat > features/assistant/AnswerView.tsx <<'E'
import { Link } from 'react-router'
import type { Answer } from '../../ai/contract'
import type { Analysis } from '../../data/analyze'
import { formatFy, formatShort, shortUnits } from '../../data/format'
import type { YearRecord } from '../../data/types'
import { compareYears } from '../../narrative/compare'
import type { Fact } from '../../narrative/facts'
import { shortYear } from '../../narrative/plain'
import { Prose } from '../../shared/ui/Prose'
import styles from './AnswerView.module.css'

const MOST_YEARS = 5

/** One measure as a row of bars. Revenue and profit each get their own scale. */
function Bars({ name, records, metric }: { name: string; records: YearRecord[]; metric: 'revenue' | 'profit' }) {
  const largest = Math.max(1, ...records.map((record) => Math.abs(record[metric]?.inr ?? 0)))
  return (
    <div className={styles.bars}>
      <h3>{name}</h3>
      <dl>
        {records.map((record) => {
          const inr = record[metric]?.inr ?? null
          return (
            <div key={record.year}>
              <dt>{formatFy(record.year)}</dt>
              <dd aria-hidden>
                {inr !== null && <i data-metric={metric} data-loss={inr < 0} data-doubt={record.unitSuspicion !== null} style={{ width: `${(Math.abs(inr) / largest) * 100}%` }} />}
              </dd>
              <dd data-loss={(inr ?? 0) < 0}>{inr === null ? 'Not reported' : formatShort(inr)}</dd>
            </div>
          )
        })}
      </dl>
    </div>
  )
}

/** Drawn from our own figures. The AI only chooses which years and which kind of picture. */
function Picture({ answer, analysis, cited }: { answer: Answer; analysis: Analysis; cited: Fact[] }) {
  const { years } = analysis.company
  const records = years.filter((record) => answer.years.includes(shortYear(record.label)))
  const [first, last] = [records[0], records.at(-1)]
  const comparison = answer.view === 'compare' && first && last && first !== last ? compareYears(analysis, shortYear(first.label), shortYear(last.label)) : null
  const shown = comparison ? [comparison.first, comparison.second] : answer.view === 'trend' ? (records.length >= 2 ? records : years).slice(-MOST_YEARS) : []
  if (shown.length > 0) {
    return (
      <div className={styles.picture}>
        <Bars name="Revenue" metric="revenue" records={shown} />
        <Bars name="Profit" metric="profit" records={shown} />
        {shown.some((record) => record.unitSuspicion) && <small>Striped: shown as filed, but the unit is in doubt.</small>}
      </div>
    )
  }
  const cards = cited.filter((fact) => fact.figure).slice(0, 4)
  if (answer.view === 'none' || cards.length === 0) return null
  return (
    <ul className={styles.cards}>
      {cards.map((fact) => (
        <li key={fact.id}>
          <span>{fact.label}</span>
          <strong>{shortUnits(fact.figure ?? '')}</strong>
        </li>
      ))}
    </ul>
  )
}

/** The filings behind a statement. Each opens that filing; one without a filing opens the page that explains it. */
export function Citations({ cited, onFollow }: { cited: Fact[]; onFollow?: () => void }) {
  const chips = new Map(cited.map((fact) => (fact.source ? [`${fact.source.id} · ${fact.source.name}`, `/filings?q=${encodeURIComponent(fact.source.id)}`] : [fact.label, fact.href])))
  if (chips.size === 0) return null
  return (
    <p className={styles.chips}>
      <span className="sr-only">Sources:</span>
      {[...chips].slice(0, 4).map(([label, to]) => (
        <Link key={label} to={to} onClick={onFollow}>
          {label}
        </Link>
      ))}
    </p>
  )
}

export const citedBy = (answer: Answer, facts: Fact[]): Fact[] => answer.factIds.flatMap((id) => facts.find((fact) => fact.id === id) ?? [])

export function AnswerView({ answer, analysis, facts, onFollow }: { answer: Answer; analysis: Analysis; facts: Fact[]; onFollow?: () => void }) {
  const cited = citedBy(answer, facts)
  return (
    <div className={styles.answer}>
      <p className={styles.text}>
        <Prose>{answer.text}</Prose>
      </p>
      <Picture answer={answer} analysis={analysis} cited={cited} />
      <Citations cited={cited} {...(onFollow ? { onFollow } : {})} />
    </div>
  )
}
E
cat > features/assistant/AnswerView.module.css <<'E'
.answer {
  display: grid;
  gap: 12px;
}
.text {
  text-wrap: pretty;
}
.picture {
  display: grid;
  gap: 12px;
  padding: 12px;
  border: 1px solid var(--line);
  border-radius: 10px;
  background: var(--sunk);
}
.picture small {
  color: var(--ink-soft);
  font-size: 0.75rem;
}
.bars h3 {
  margin-bottom: 4px;
  color: var(--ink-soft);
  font-size: 0.75rem;
  font-weight: 500;
}
.bars dl {
  display: grid;
  gap: 5px;
}
.bars dl > div {
  display: grid;
  grid-template-columns: 2.4rem minmax(0, 1fr) 5.75rem;
  align-items: center;
  gap: 8px;
  font-size: var(--t-small);
}
.bars dd:nth-child(2) {
  height: 10px;
  border-radius: 0 4px 4px 0;
  background: #eceae4;
}
.bars i {
  display: block;
  height: 100%;
  min-width: 2px;
  border-radius: 0 4px 4px 0;
  background: var(--accent);
}
.bars i[data-metric='profit'] {
  background: var(--accent-dark);
}
.bars i[data-loss='true'] {
  background: repeating-linear-gradient(135deg, var(--bad) 0 3px, #c4705f 3px 5px);
}
.bars i[data-doubt='true'] {
  background: repeating-linear-gradient(135deg, var(--warn) 0 3px, var(--warn-pale) 3px 6px);
}
.bars dd:last-child {
  font-weight: var(--bold);
  text-align: right;
  white-space: nowrap;
}
.bars dd[data-loss='true'] {
  color: var(--bad-ink);
}
.cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(8rem, 1fr));
  gap: 8px;
}
.cards li {
  padding: 10px 12px;
  border: 1px solid var(--line);
  border-radius: 10px;
  background: var(--sunk);
}
.cards span {
  display: block;
  color: var(--ink-soft);
  font-size: 0.75rem;
}
.cards strong {
  font-size: 1.125rem;
  font-weight: var(--heavy);
  letter-spacing: -0.015em;
}
.chips {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.chips a {
  max-width: 100%;
  padding: 4px 9px;
  border: 1px solid var(--line-strong);
  border-radius: 7px;
  background: var(--surface);
  color: var(--slate-1);
  font-family: var(--mono);
  font-size: 0.71875rem;
  letter-spacing: -0.02em;
  text-decoration: none;
}
.chips a:hover {
  border-color: var(--accent);
  background: var(--accent-tint);
  color: var(--accent-dark);
}
@media (max-width: 999px) {
  .chips a {
    display: grid;
    align-items: center;
    min-height: 36px;
  }
}
E
cat > features/assistant/brief.ts <<'E'
import type { Analysis } from '../../data/analyze'
import type { Fact } from '../../narrative/facts'
import { citedBy } from './AnswerView'
import type { Reply } from './store'

/** One answer as a short Markdown note, with the facts and filings it rests on. */
export function briefOf(reply: Reply, analysis: Analysis, facts: Fact[]): string {
  if (!reply.answer) return ''
  const cited = citedBy(reply.answer, facts)
  return [
    `# ${reply.question}`,
    '',
    `Company: ${analysis.company.name ?? 'Name not reported'}`,
    `Written by: ${reply.fallback ? 'fixed rules' : 'AI, with every figure checked against the filings'}`,
    '',
    reply.answer.text,
    '',
    ...(cited.length > 0 ? ['## Based on', '', ...cited.map((fact) => `- ${fact.text}${fact.source ? ` (filing ${fact.source.id})` : ''}`), ''] : []),
  ].join('\n')
}

export function download(name: string, text: string) {
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([text], { type: 'text/markdown' }))
  link.download = name
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 1000)
}
E
cat > features/assistant/ChatButton.tsx <<'E'
import { lazy, Suspense, useEffect, useRef } from 'react'
import type { Analysis } from '../../data/analyze'
import { LogoMark } from '../../shared/brand/Logo'
import styles from './Chat.module.css'
import { useAssistant } from './store'

const loadChat = () => import('./Chat')
const Chat = lazy(loadChat)

/** The button docked to the right edge, and the drawer it opens. */
export function ChatButton({ analysis, ownFile }: { analysis: Analysis; ownFile: boolean }) {
  const { open, used, setOpen } = useAssistant()
  const button = useRef<HTMLButtonElement>(null)
  const wasOpen = useRef(false)

  useEffect(() => {
    if (!open && wasOpen.current) button.current?.focus({ preventScroll: true })
    wasOpen.current = open
  }, [open])
  useEffect(() => {
    // Fetched once the page is quiet, so the first question opens at once.
    const timer = setTimeout(() => void loadChat().catch(() => undefined), 3000)
    return () => clearTimeout(timer)
  }, [])

  return (
    <>
      <button ref={button} type="button" className={styles.dock} aria-expanded={open} aria-controls="chat" onClick={() => setOpen(!open)}>
        <LogoMark size={19} />
        <span>Ask FileSure</span>
      </button>
      {used && (
        <Suspense fallback={null}>
          <Chat analysis={analysis} ownFile={ownFile} />
        </Suspense>
      )}
    </>
  )
}
E
python - <<'E'
p='features/assistant/Chat.tsx'; s=open(p,encoding='utf8').read()
a=s.index("function ReplyCard"); head=s[:a]
head=head.replace("import { ArrowUp, Pin, PinOff, RotateCcw, Sparkles, Square, X } from 'lucide-react'","import { ArrowUp, Download, Maximize2, Minimize2, Paperclip, Pin, PinOff, RotateCcw, Square, X } from 'lucide-react'")
head=head.replace("import { buildFacts,","import { formatFy, formatFyLong, shortCompanyName } from '../../data/format'\nimport { buildFacts,").replace("import { AnswerView } from './AnswerView'\n","import { FilePicker } from '../../app/OpenFile'\nimport { LogoMark } from '../../shared/brand/Logo'\nimport { AnswerView, citedBy } from './AnswerView'\nimport { briefOf, download } from './brief'\n").replace("import { Insights } from './Insights'\n","").replace("import { useEffect,","import { Link } from 'react-router'\nimport { useEffect,")
head+='''/** The page that shows more about an answer. */
function pageFor(cited: Fact[], view: string): [string, string] | null {
  const ids = cited.map((fact) => fact.id).join(' ')
  if (view === 'compare' || view === 'trend' || /\\b(sales|profit|kept|costs)-/.test(ids)) return ['/revenue', 'Open Revenue & Profit']
  if (cited.some((fact) => /loan|shares/i.test(fact.text))) return ['/balance-sheet', 'Open Balance Sheet']
  if (/problem-|missing-/.test(ids)) return ['/quality', 'Open Data Quality']
  return cited.length > 0 ? ['/performance', 'Open Financial Performance'] : null
}

'''
body='''function ReplyCard({ reply, analysis, facts, onFollow }: { reply: Reply; analysis: Analysis; facts: Fact[]; onFollow: () => void }) {
  const { ask, pins, togglePin } = useAssistant()
  const pinned = pins.some((pin) => pin.id === reply.id)
  const waiting = reply.status === 'thinking' || reply.status === 'checking'
  const page = reply.answer && pageFor(citedBy(reply.answer, facts), reply.answer.view)
  return (
    <li>
      <p className={styles.question}>{reply.question}</p>
      <div className={styles.reply}>
        {waiting && (
          <p className={styles.waiting}>
            <i aria-hidden />
            {reply.status === 'thinking' ? 'Reading the filings…' : 'Checking every figure…'}
          </p>
        )}
        {reply.status === 'stopped' && <p>Stopped.</p>}
        {reply.answer && (
          <>
            <p className={styles.kind} data-rules={reply.fallback !== null}>
              {reply.fallback ? WHY[reply.fallback] : 'AI explanation'}
            </p>
            <AnswerView answer={reply.answer} analysis={analysis} facts={facts} onFollow={onFollow} />
          </>
        )}
        {!waiting && (
          <div className={styles.actions}>
            {page && (
              <Link to={page[0]} onClick={onFollow}>
                {page[1]}
              </Link>
            )}
            {reply.answer && (
              <>
                <button type="button" onClick={() => download('filesure-brief.md', briefOf(reply, analysis, facts))}>
                  <Download size={14} aria-hidden />
                  Export brief
                </button>
                <button type="button" aria-pressed={pinned} onClick={() => togglePin(reply)}>
                  {pinned ? <PinOff size={14} aria-hidden /> : <Pin size={14} aria-hidden />}
                  {pinned ? 'Remove from Overview' : 'Add to Overview'}
                </button>
              </>
            )}
            {(reply.status === 'stopped' || reply.fallback) && (
              <button type="button" onClick={() => ask(reply.question, analysis)}>
                <RotateCcw size={14} aria-hidden />
                Try again
              </button>
            )}
          </div>
        )}
      </div>
    </li>
  )
}

/** The analyst drawer. Loaded the first time it is opened. */
export default function Chat({ analysis, ownFile }: { analysis: Analysis; ownFile: boolean }) {
  const { open, replies, setOpen, ask, stop } = useAssistant()
  const [text, setText] = useState('')
  const [wide, setWide] = useState(false)
  const facts = useMemo(() => buildFacts(analysis), [analysis])
  const suggestions = useMemo(() => suggestionsFor(analysis), [analysis])
  const field = useRef<HTMLTextAreaElement>(null)
  const list = useRef<HTMLDivElement>(null)
  const last = replies.at(-1)
  const busy = last?.status === 'thinking' || last?.status === 'checking'
  const { years, name, filings } = analysis.company
  const [firstYear, lastYear] = [years[0], years.at(-1)]

  useEffect(() => {
    if (open) field.current?.focus({ preventScroll: true })
  }, [open])
  useEffect(() => {
    const item = list.current?.querySelector<HTMLElement>('ol > li:last-child')
    if (list.current && item) list.current.scrollTop = item.offsetTop - 12
  }, [last?.id, last?.status])

  const close = () => setOpen(false)
  const send = () => {
    if (!text.trim() || busy) return
    ask(text, analysis)
    setText('')
  }

  return (
    <section
      id="chat"
      className={styles.panel}
      data-wide={wide}
      role="dialog"
      aria-label="FileSure Analyst"
      hidden={!open}
      onKeyDown={(event) => {
        if (event.key === 'Escape') close()
      }}
    >
      <header>
        <LogoMark size={30} />
        <div>
          <h2>FileSure Analyst</h2>
          <p>MCA filing intelligence{lastYear && ` · ${formatFyLong(lastYear.year)}`}</p>
        </div>
        <button type="button" className={styles.widen} aria-label={wide ? 'Make narrower' : 'Make wider'} onClick={() => setWide(!wide)}>
          {wide ? <Minimize2 size={17} aria-hidden /> : <Maximize2 size={17} aria-hidden />}
        </button>
        <button type="button" aria-label="Close" onClick={close}>
          <X size={19} aria-hidden />
        </button>
      </header>
      <p className={styles.scope}>
        Scope: {name ? shortCompanyName(name) : 'this company'}
        {firstYear && lastYear && ` · ${formatFy(firstYear.year)}–${formatFy(lastYear.year)}`} · {filings.length} filings
      </p>
      <div ref={list} className={styles.list}>
        {replies.length === 0 ? (
          <div className={styles.start}>
            <h3>What would you like to know?</h3>
            <p>Ask in English, தமிழ், हिन्दी or your own language. Every figure is checked against the filings.</p>
          </div>
        ) : (
          <ol aria-live="polite">
            {replies.map((reply) => (
              <ReplyCard
                key={reply.id}
                reply={reply}
                analysis={analysis}
                facts={facts}
                onFollow={() => {
                  if (window.matchMedia('(max-width: 999px)').matches) setOpen(false)
                }}
              />
            ))}
          </ol>
        )}
      </div>
      <ul className={styles.prompts} aria-label="Suggested questions" data-start={replies.length === 0}>
        {suggestions.map((question) => (
          <li key={question}>
            <button type="button" disabled={busy} onClick={() => ask(question, analysis)}>
              {question}
            </button>
          </li>
        ))}
      </ul>
      <form
        onSubmit={(event) => {
          event.preventDefault()
          send()
        }}
      >
        <FilePicker>
          {(choose) => (
            <button type="button" className={styles.attach} aria-label="Open another filings file (JSON)" title="Open another filings file (JSON)" onClick={choose}>
              <Paperclip size={18} aria-hidden />
            </button>
          )}
        </FilePicker>
        <textarea
          ref={field}
          rows={1}
          maxLength={LIMITS.question}
          value={text}
          placeholder="Ask about these filings"
          aria-label="Your question"
          onChange={(event) => setText(event.target.value)}
          onKeyDown={(event) => {
            if (event.key !== 'Enter' || event.shiftKey || event.nativeEvent.isComposing) return
            event.preventDefault()
            send()
          }}
        />
        {busy ? (
          <button type="button" className={styles.send} aria-label="Stop" onClick={stop}>
            <Square size={15} fill="currentColor" aria-hidden />
          </button>
        ) : (
          <button type="submit" className={styles.send} aria-label="Send" disabled={!text.trim()}>
            <ArrowUp size={19} aria-hidden />
          </button>
        )}
      </form>
      <p className={styles.notice}>
        {ownFile ? 'Your question and the figures and names in your file are sent to Google’s Gemini, which may use them to improve its products.' : 'Questions go to Google’s Gemini, which may use them to improve its products. Don’t share private details.'}
      </p>
    </section>
  )
}
'''
open(p,'w',encoding='utf8',newline='\n').write(head+body)
E
cat > features/assistant/Chat.module.css <<'E'
/* A slim tab on the right edge. The page keeps a margin there, so it never covers anything. */
.dock {
  position: fixed;
  top: 50%;
  right: 0;
  z-index: 35;
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 14px 9px;
  border: 1px solid var(--accent);
  border-right: 0;
  border-radius: 12px 0 0 12px;
  background: var(--side-bg);
  box-shadow: 0 4px 14px rgb(23 22 27 / 0.18);
  color: #fff;
  font-size: var(--t-small);
  font-weight: 500;
  transform: translateY(-50%);
  writing-mode: vertical-rl;
}
.dock:hover {
  background: #232128;
}
.dock[aria-expanded='true'] {
  visibility: hidden;
}
.panel {
  position: fixed;
  inset: 0 0 0 auto;
  z-index: 60;
  display: flex;
  flex-direction: column;
  width: 440px;
  border-left: 1px solid var(--line);
  background: var(--ground);
  box-shadow: -12px 0 34px rgb(23 22 27 / 0.1);
  animation: slide var(--panel) var(--ease);
}
.panel[data-wide='true'] {
  width: min(760px, 70vw);
}
.panel[hidden] {
  display: none;
}
@keyframes slide {
  from {
    transform: translateX(60px);
    opacity: 0;
  }
}
.panel header {
  display: flex;
  align-items: center;
  gap: 11px;
  padding: 14px 10px 14px 18px;
  border-bottom: 1px solid var(--line);
  background: var(--surface);
}
.panel header > div {
  flex: 1;
  min-width: 0;
}
.panel h2 {
  font-size: 1rem;
  line-height: 1.3;
}
.panel header p {
  color: var(--ink-soft);
  font-size: 0.75rem;
}
.panel header button {
  display: grid;
  place-content: center;
  width: 40px;
  height: 40px;
  border: 0;
  border-radius: 9px;
  background: none;
}
.panel header button:hover {
  background: var(--accent-tint);
}
.scope {
  overflow: hidden;
  padding: 8px 18px;
  border-bottom: 1px solid var(--line);
  background: var(--sunk);
  color: var(--ink-soft);
  font-family: var(--mono);
  font-size: 0.71875rem;
  letter-spacing: -0.02em;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.list {
  position: relative;
  flex: 1;
  overflow-y: auto;
  overscroll-behavior: contain;
  padding: 18px;
}
.list ol {
  display: grid;
  gap: 1.25rem;
}
.start {
  display: grid;
  gap: 6px;
}
.start h3 {
  font-size: 1.125rem;
  letter-spacing: -0.012em;
}
.start p {
  color: var(--ink-soft);
}
.question {
  width: fit-content;
  max-width: 88%;
  margin: 0 0 10px auto;
  padding: 8px 13px;
  border-radius: 12px 12px 3px 12px;
  background: var(--slate-1);
  color: #fff;
}
.reply {
  padding: 13px 15px;
  border: 1px solid var(--line);
  border-left: 2px solid var(--accent);
  border-radius: 3px 12px 12px 3px;
  background: var(--surface);
  box-shadow: var(--shadow-card);
}
.kind {
  margin-bottom: 5px;
  color: var(--accent-dark);
  font-size: 0.75rem;
  font-weight: 500;
}
.kind[data-rules='true'] {
  padding: 5px 9px;
  border-radius: 7px;
  background: var(--warn-pale);
  color: var(--warn-ink);
}
.waiting {
  display: flex;
  align-items: center;
  gap: 10px;
}
.waiting i {
  width: 9px;
  height: 9px;
  border-radius: 2px;
  background: var(--accent);
  animation: turn 1.1s var(--ease) infinite;
}
@keyframes turn {
  to {
    transform: rotate(180deg);
  }
}
.actions {
  display: flex;
  flex-wrap: wrap;
  gap: 7px;
  margin-top: 13px;
  padding-top: 12px;
  border-top: 1px solid var(--line);
}
.actions > * {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 32px;
  padding: 0 10px;
  border: 1px solid var(--line-strong);
  border-radius: 8px;
  background: var(--surface);
  color: var(--ink);
  font-size: 0.75rem;
  font-weight: 500;
  text-decoration: none;
}
.actions > a {
  border-color: var(--accent-line);
  background: var(--accent-tint);
  color: var(--accent-dark);
}
.actions > *:hover {
  border-color: var(--accent);
}
.prompts {
  display: flex;
  flex: none;
  gap: 7px;
  overflow-x: auto;
  padding: 4px 18px 12px;
  scrollbar-width: none;
}
.prompts[data-start='true'] {
  flex-wrap: wrap;
}
.prompts button {
  min-height: 34px;
  padding: 0 12px;
  border: 1px solid var(--line-strong);
  border-radius: 9px;
  background: var(--surface);
  font-size: 0.75rem;
  white-space: nowrap;
}
.prompts button:hover:enabled {
  border-color: var(--accent);
  background: var(--accent-tint);
}
.panel form {
  display: flex;
  align-items: flex-end;
  gap: 4px;
  margin: 0 18px;
  padding: 5px;
  border: 1px solid var(--line-strong);
  border-radius: 12px;
  background: var(--surface);
}
.panel form:focus-within {
  border-color: var(--accent);
  box-shadow: 0 0 0 2px var(--accent-line);
}
.panel textarea {
  flex: 1;
  min-width: 0;
  max-height: 7rem;
  padding: 8px 4px;
  border: 0;
  outline: 0;
  background: none;
  field-sizing: content;
  resize: none;
}
.panel textarea::placeholder {
  color: var(--ink-soft);
  opacity: 1;
}
.panel form button {
  display: grid;
  flex: none;
  place-content: center;
  width: 38px;
  height: 38px;
  border: 0;
  border-radius: 9px;
}
.attach {
  background: none;
  color: var(--ink-soft);
}
.attach:hover {
  background: var(--accent-tint);
  color: var(--accent-dark);
}
.send {
  background: var(--accent);
  color: #fff;
}
.send:hover {
  background: var(--accent-press);
}
.send:disabled {
  background: #ece9e2;
  color: var(--slate-2);
  cursor: default;
}
.notice {
  padding: 8px 18px 12px;
  color: var(--ink-soft);
  font-size: 0.71875rem;
  line-height: 1.4;
}
/* Small screens have no margin to spare, so the button moves into the top bar. */
@media (max-width: 999px) {
  .dock {
    position: static;
    justify-content: center;
    width: 44px;
    height: 44px;
    padding: 0;
    border-right: 1px solid var(--accent);
    border-radius: 12px;
    box-shadow: none;
    transform: none;
    writing-mode: horizontal-tb;
  }
  .dock span {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
  }
  .panel header button,
  .panel form button {
    width: 44px;
    height: 44px;
  }
  .actions > *,
  .prompts button {
    min-height: 44px;
  }
}
@media (max-width: 719px) {
  .panel,
  .panel[data-wide='true'] {
    width: auto;
    left: 0;
    border: 0;
  }
  .widen {
    display: none !important;
  }
}
E
python - <<'E'
p='app/App.tsx'; s=open(p,encoding='utf8').read()
def r(a,b):
    global s
    assert a in s,a; s=s.replace(a,b)
r("import { StatusMessage }","import { Tabs } from '../features/performance/Tabs'\nimport { periodOf, type Period } from '../narrative/period'\nimport { preloadCharts } from '../shared/charts'\nimport { StatusMessage }")
r("import { Shell } from './Shell'","import { Frame } from './Frame'")
r("  filings: () => import('../features/filings/Filings'),\n}","  filings: () => import('../features/filings/Filings'),\n  revenue: () => import('../features/money/RevenueProfit'),\n  balance: () => import('../features/money/BalanceSheet'),\n  cash: () => import('../features/money/CashFlow'),\n  insights: () => import('../features/insights/AiInsights'),\n}\npreloadCharts()")
r("default: page.Filings })))\n","default: page.Filings })))\nconst RevenueProfit = lazy(() => pages.revenue().then((page) => ({ default: page.RevenueProfit })))\nconst BalanceSheet = lazy(() => pages.balance().then((page) => ({ default: page.BalanceSheet })))\nconst CashFlow = lazy(() => pages.cash().then((page) => ({ default: page.CashFlow })))\nconst AiInsights = lazy(() => pages.insights().then((page) => ({ default: page.AiInsights })))\n")
r("function WithCompany({ children }: { children: (analysis: Analysis) => ReactNode }) {\n  const { view, fileName, loadSample } = useCompany()","function WithCompany({ children }: { children: (analysis: Analysis, period: Period | null) => ReactNode }) {\n  const { view, fileName, loadSample, selectedYear, againstYear } = useCompany()\n  const analysis = view.status === 'ready' ? view.analysis : null\n  const period = useMemo(() => analysis && periodOf(analysis, selectedYear, againstYear), [analysis, selectedYear, againstYear])")
r("{children(view.analysis)}","{children(view.analysis, period)}")
r("import { lazy, Suspense, useEffect, type","import { lazy, Suspense, useEffect, useMemo, type")
r("  const name = useCompany","  const ownFile = useCompany((state) => state.fileName !== null)\n  const name = useCompany")
r("company story` : 'Company story'","FileSure` : 'FileSure'")
r("${name}: FileSure","${name} · FileSure")
i=s.index("    <Shell>"); 
s=s[:i]+'''    <Frame>
      <Routes>
        <Route path="/" element={<WithCompany>{(analysis, period) => <Overview key={analysis.company.name} analysis={analysis} period={period} />}</WithCompany>} />
        <Route
          path="/performance"
          element={
            <WithCompany>
              {(analysis) => (
                <>
                  <Tabs />
                  <YearStory analysis={analysis} />
                </>
              )}
            </WithCompany>
          }
        />
        <Route
          path="/performance/compare"
          element={
            <WithCompany>
              {(analysis) => (
                <>
                  <Tabs />
                  <Compare analysis={analysis} />
                </>
              )}
            </WithCompany>
          }
        />
        <Route path="/revenue" element={<WithCompany>{(analysis, period) => (period ? <RevenueProfit analysis={analysis} period={period} /> : <NoAccounts />)}</WithCompany>} />
        <Route path="/balance-sheet" element={<WithCompany>{(analysis, period) => <BalanceSheet analysis={analysis} period={period} />}</WithCompany>} />
        <Route path="/cash-flow" element={<WithCompany>{(analysis) => <CashFlow analysis={analysis} />}</WithCompany>} />
        <Route path="/filings" element={<WithCompany>{(analysis) => <Filings key={`${analysis.company.name ?? ''}${search}`} analysis={analysis} />}</WithCompany>} />
        <Route path="/quality" element={<WithCompany>{(analysis) => <Problems analysis={analysis} />}</WithCompany>} />
        <Route path="/insights" element={<WithCompany>{(analysis, period) => <AiInsights key={analysis.company.name} analysis={analysis} period={period} ownFile={ownFile} />}</WithCompany>} />
        <Route
          path="*"
          element={
            <StatusMessage title="There is no page here" detail="The address may be mistyped or out of date.">
              <Link className="button" to="/">
                Go to the overview
              </Link>
            </StatusMessage>
          }
        />
      </Routes>
    </Frame>
  )
}
'''
r("export function App() {","const NoAccounts = () => <StatusMessage title=\"No yearly accounts\" detail=\"This file has no accounts filings, so there is no revenue or profit to show.\" />\n\nexport function App() {\n  const { search } = useLocation()")
r("import { Link, Route, Routes } from","import { Link, Route, Routes, useLocation } from")
open(p,'w',encoding='utf8',newline='\n').write(s)
E
cd .. ; npx tsc --noEmit -p . | head -40; npx eslint . | tail -30
description: Write the analyst drawer, wire up every page, then type-check and lint
```

</details>

<details><summary>update_plan: </summary>

```
advance: true
```

</details>

> *The chat got long here, so Claude Code summarised the earlier part for itself and carried on. That automatic summary is not shown.*

## Claude · 28 Dec 2026, 15:19

The types pass, leaving two lint errors. I'll fix those, then run the tests and get the first screenshots.

<details><summary>Bash: Look at the file picker, config, test setup and screenshot script</summary>

```
command: cd C:/dev/filesure; cat src/app/OpenFile.tsx package.json tsconfig.json; cat src/test/setup.ts; git status --short | head -80; sed -n 1,60p "C:/Users/arjun/AppData/Local/Temp/claude/s/190650357906/scratchpad/shots/calm.cjs"; curl -s -o /dev/null -w "%{http_code}\n" localhost:5173/
description: Look at the file picker, config, test setup and screenshot script
```

</details>

<details><summary>Bash: Type-check every project config and run the tests</summary>

```
command: cd C:/dev/filesure; npx tsc -b --noEmit 2>&1 | head -40; npx vitest run 2>&1 | grep -vE "^\s+(at |❯)" | tail -150 | cut -c1-220
description: Type-check every project config and run the tests
```

</details>

The 23 failures look like old wording and old layout. I'll confirm that per test rather than assume it, and meanwhile fix the lint errors and take the first screenshots.

<details><summary>Bash: Fix the two lint errors, re-check, and take a screenshot of every page</summary>

```
command: cd C:/dev/filesure
python - <<'E'
def sub(p,pairs):
    s=open(p,encoding='utf8').read()
    for a,b in pairs:
        assert a in s,(p,a); s=s.replace(a,b)
    open(p,'w',encoding='utf8',newline='\n').write(s)
sub('src/app/OpenFile.tsx',[
("import { useRef, type ReactNode } from 'react'","import { useId, type ReactNode } from 'react'"),
("  const input = useRef<HTMLInputElement>(null)\n","  const id = useId()\n"),
("{children(() => input.current?.click())}","{children(() => document.getElementById(id)?.click())}"),
("        ref={input}\n","        id={id}\n")])
sub('src/shared/charts/Bridge.tsx',[("""  let level = 0
  const spans = steps.map((step): [number, number, number] => {
    const from = step.total ? 0 : level
    level = step.total ? step.inr : level + step.inr
    return [Math.min(from, level), Math.max(from, level), level]
  })
""","""  const spans = steps.reduce<[number, number, number][]>((all, step) => {
    const from = step.total ? 0 : (all.at(-1)?.[2] ?? 0)
    const end = from + step.inr
    return [...all, [Math.min(from, end), Math.max(from, end), end]]
  }, [])
"""),("  const unit = unitFor(spans.flat())","  const unit = unitFor(spans.flat())")])
E
S=C:/Users/arjun/AppData/Local/Temp/claude/s/190650357906/scratchpad/shots
cat > $S/cop.cjs <<'E'
// node cop.cjs <width> [names...]  full-page shot of each page
const p=require('puppeteer-core'),fs=require('fs');const exe=['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','C:/Program Files/Google/Chrome/Application/chrome.exe'].find(f=>fs.existsSync(f));
const port=process.env.PORT||5173,w=+process.argv[2]||1440;const P={overview:'/',performance:'/performance',compare:'/performance/compare',revenue:'/revenue',balance:'/balance-sheet',cash:'/cash-flow',filings:'/filings',quality:'/quality',insights:'/insights'};
const want=process.argv.slice(3).length?process.argv.slice(3):Object.keys(P);const m=w<800,H=m?844:900;
(async()=>{const b=await p.launch({executablePath:exe,headless:true});const q=[...want];
const work=async()=>{while(q.length){const k=q.shift();const g=await b.newPage();const errs=[];g.on('console',x=>['error','warn'].includes(x.type())&&errs.push(x.text().slice(0,300)));g.on('pageerror',e=>errs.push(String(e).slice(0,300)));
await g.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'reduce'}]);await g.setViewport({width:w,height:H,deviceScaleFactor:m?2:1.25,isMobile:m,hasTouch:m});await g.goto(`http://localhost:${port}${P[k]}`,{waitUntil:'load'});await g.waitForSelector('main h1',{timeout:20000}).catch(()=>errs.push('no h1'));await g.evaluate(()=>document.fonts.ready);await new Promise(r=>setTimeout(r,1500));
const h=await g.evaluate(()=>document.documentElement.scrollHeight);await g.setViewport({width:w,height:h,deviceScaleFactor:m?2:1.25,isMobile:m,hasTouch:m});await new Promise(r=>setTimeout(r,500));await g.screenshot({path:`k-${k}-${w}.png`});
const o=await g.evaluate(()=>document.documentElement.scrollWidth-innerWidth);console.log(k,'h',h,'over',o,[...new Set(errs)].join(' | ')||'clean');await g.close()}};
await Promise.all([work(),work(),work()]);await b.close()})().catch(e=>{console.error(e);process.exit(1)})
E
(npx eslint . | tail -15) & (npx tsc --noEmit -p . | head) & (cd $S && node cop.cjs 1440) & wait
cat src/app/App.test.tsx; cat src/narrative/findings.test.ts | head -40
description: Fix the two lint errors, re-check, and take a screenshot of every page
timeout: 150000
```

</details>

<details><summary>Bash: Take a screenshot of every page at desktop width</summary>

```
command: cd C:/Users/arjun/AppData/Local/Temp/claude/s/190650357906/scratchpad/shots && node cop.cjs 1440 | cut -c1-900
description: Take a screenshot of every page at desktop width
timeout: 120000
```

</details>

<details><summary>Bash: Read the header and find leftover old wording</summary>

```
command: cd C:/dev/filesure; cat src/app/Header.tsx | sed -n 1,400p; grep -rn "Sales\|sales" src/narrative/*.test.ts src/ai/*.test.ts server/*.test.ts | cut -c1-220 | head -60; grep -rnE "[Ss]ales" src --include=*.tsx --include=*.ts | grep -v test | cut -c1-170 | head -60
description: Read the header and find leftover old wording
```

</details>

All nine pages load with no console errors or overflow. Comparing the key screens with their mockups.

<details><summary>Read: C:/Users/arjun/AppData/Local/Temp/claude/s/190650357906/scratchpad/shots/k-overview-1440.png</summary>

```
file_path: C:/Users/arjun/AppData/Local/Temp/claude/s/190650357906/scratchpad/shots/k-overview-1440.png
```

</details>

<details><summary>Read: C:/Users/arjun/AppData/Local/Temp/claude/s/190650357906/scratchpad/kit/screens/01_overview.png</summary>

```
file_path: C:/Users/arjun/AppData/Local/Temp/claude/s/190650357906/scratchpad/kit/screens/01_overview.png
```

</details>

<details><summary>Read: C:/Users/arjun/AppData/Local/Temp/claude/s/190650357906/scratchpad/shots/k-revenue-1440.png</summary>

```
file_path: C:/Users/arjun/AppData/Local/Temp/claude/s/190650357906/scratchpad/shots/k-revenue-1440.png
```

</details>

<details><summary>Read: C:/Users/arjun/AppData/Local/Temp/claude/s/190650357906/scratchpad/shots/k-insights-1440.png</summary>

```
file_path: C:/Users/arjun/AppData/Local/Temp/claude/s/190650357906/scratchpad/shots/k-insights-1440.png
```

</details>

<details><summary>Read: C:/Users/arjun/AppData/Local/Temp/claude/s/190650357906/scratchpad/shots/k-balance-1440.png</summary>

```
file_path: C:/Users/arjun/AppData/Local/Temp/claude/s/190650357906/scratchpad/shots/k-balance-1440.png
```

</details>

<details><summary>Read: C:/Users/arjun/AppData/Local/Temp/claude/s/190650357906/scratchpad/shots/k-cash-1440.png</summary>

```
file_path: C:/Users/arjun/AppData/Local/Temp/claude/s/190650357906/scratchpad/shots/k-cash-1440.png
```

</details>

<details><summary>Read: C:/Users/arjun/AppData/Local/Temp/claude/s/190650357906/scratchpad/shots/k-performance-1440.png</summary>

```
file_path: C:/Users/arjun/AppData/Local/Temp/claude/s/190650357906/scratchpad/shots/k-performance-1440.png
```

</details>

<details><summary>Read: C:/Users/arjun/AppData/Local/Temp/claude/s/190650357906/scratchpad/shots/k-quality-1440.png</summary>

```
file_path: C:/Users/arjun/AppData/Local/Temp/claude/s/190650357906/scratchpad/shots/k-quality-1440.png
```

</details>

<details><summary>Read: C:/Users/arjun/AppData/Local/Temp/claude/s/190650357906/scratchpad/shots/k-filings-1440.png</summary>

```
file_path: C:/Users/arjun/AppData/Local/Temp/claude/s/190650357906/scratchpad/shots/k-filings-1440.png
```

</details>

<details><summary>Read: C:/Users/arjun/AppData/Local/Temp/claude/s/190650357906/scratchpad/shots/k-compare-1440.png</summary>

```
file_path: C:/Users/arjun/AppData/Local/Temp/claude/s/190650357906/scratchpad/shots/k-compare-1440.png
```

</details>

<details><summary>Bash: Read the number-card wording, header styles and filing notes</summary>

```
command: cd C:/dev/filesure; cat src/narrative/period.ts src/app/Header.module.css src/features/story/YearStory.module.css; grep -n "notes.push\|text:" src/narrative/filingList.ts
description: Read the number-card wording, header styles and filing notes
```

</details>

<details><summary>Bash: List every colour in use and read the files that need fixes</summary>

```
command: cd C:/dev/filesure; grep -rnoiE "#[0-9a-f]{6}\b|rgb\([^)]*\)" src index.html public --include=*.css --include=*.html --include=*.svg --include=*.tsx | sed 's/^\([^:]*\):[0-9]*:/\1 /' | sort | uniq -c | sort -k2 | awk '{print $2,$3,$4,$5,$6,$7}' | grep -viE "fff" ; cat src/shared/ui/BigMoney*; cat src/app/Frame.module.css | head -120; cat src/app/Frame.tsx; sed -n 60,130p src/features/problems/pictures.tsx; sed -n 1,30p src/features/compare/Compare.tsx; ls public; cat index.html
description: List every colour in use and read the files that need fixes
```

</details>

<details><summary>Bash: Apply the visual fixes across the pages, then type-check and lint</summary>

```
command: cd C:/dev/filesure
cat src/shared/brand/Logo.tsx; sed -n 25,60p src/features/problems/pictures.tsx; sed -n 1,50p src/narrative/filingList.ts; grep -n "number" src/app/global.css
python - <<'E'
import re
def sub(p,pairs):
    s=open(p,encoding='utf8').read()
    for a,b in pairs:
        assert a in s,(p,a); s=s.replace(a,b)
    open(p,'w',encoding='utf8',newline='\n').write(s)
# badges: the note already names the year
sub('src/narrative/period.ts',[
("const against = ({ now, before }: Period): string => (!before ? '' : before.year === now.year - 1 ? 'YoY' : `vs ${formatFy(before.year)}`)\n","const against = ({ before }: Period): string => (before ? `against ${formatFy(before.year)}` : '')\n"),
("formatPercent(change.ratio)} ${base}`\n    return { text, spoken: text,","formatPercent(change.ratio)}`\n    return { text, spoken: `${text} ${base}`,"),
("'Check loan dates'","'Check dates'"),
("raised > 0 ? [paidIn > 0 && `Shares ${formatShort(paidIn)}`, borrowed > 0 && `Loan ${formatShort(borrowed)}`].filter(Boolean).join(', ') :","raised > 0 ? [paidIn > 0 && 'Shares', borrowed > 0 && 'loan'].filter(Boolean).join(' and ') :"),
])
sub('src/shared/charts/Sparks.tsx',[("const [W, H] = [88, 36]","const [W, H] = [76, 34]"),
("      {runs\n        .filter((run) => run.length > 1)","      {/* A dashed link marks years that are left out. */}\n      {segments.slice(1).map((run, index) => {\n        const [from, to] = [segments[index]?.at(-1), run[0]]\n        return from && to && <path key={`gap-${index}`} d={`M${from[0]} ${from[1]}L${to[0]} ${to[1]}`} stroke={color} strokeOpacity=\"0.45\" strokeWidth=\"1.500\" strokeDasharray=\"2 3\" />\n      })}\n      {segments\n        .filter((run) => run.length > 1)"),
("  const lastRun = runs.findLast((run) => run.length > 0)\n  const end = lastRun?.at(-1)","  const segments = runs.filter((run) => run.length > 0)\n  const end = segments.at(-1)?.at(-1)"),
('"3.200"','"3.2"'),('"1.500"','"1.5"'),('"2.500"','"2.5"'),('"3.500"','"3.5"')])
# charts
sub('src/shared/charts/theme.tsx',[
("export const Frame = ({ height, label, children }: { height: string; label: string; children: ReactNode }) => (\n  <div className={styles.frame} style={{ height }} role=\"group\" aria-label={label}>\n    {children}\n  </div>\n)",
"""/** Holds a chart at a set height. With `fill`, that is the least height, and it grows to the height of its card. */
export const Frame = ({ height, label, fill = false, children }: { height: string; label: string; fill?: boolean; children: ReactNode }) => (
  <div className={styles.frame} style={fill ? { flex: 1, minHeight: height } : { height }} role="group" aria-label={label}>
    {fill ? <div className={styles.fill}>{children}</div> : children}
  </div>
)""")])
sub('src/shared/charts/charts.module.css',[(".frame svg {",".fill {\n  position: absolute;\n  inset: 0;\n}\n.frame svg {"),(".pair {\n  display: grid;\n  gap: 2px;",".pair {\n  display: grid;\n  gap: 10px;")])
sub('src/shared/charts/RevenueChart.tsx',[
("height = '20rem', onOpen }: { points: TrendPoint[]; current: number; height?: string;","height = '20rem', fill = false, onOpen }: { points: TrendPoint[]; current: number; height?: string; fill?: boolean;"),
("<Frame height={height} label","<Frame height={height} fill={fill} label"),
("""            <text className={styles.value} data-now={now} data-doubt={doubt} x={middle} y={Math.min(y, floor - 3) - (payload.line === null ? 8 : 13)}>
              {doubt ? (many && width < 40 ? 'Unit?' : 'Unit in doubt') : inUnit(point.revenue, unit)}
            </text>
""","""            {doubt && (
              <text className={styles.value} data-doubt x={middle} y={floor - 25}>
                <tspan x={middle}>Unit in</tspan>
                <tspan x={middle} dy="15">
                  doubt
                </tspan>
              </text>
            )}
"""),
("    const now = point.year === current\n",""),
("  return (\n    <Frame","""  /** The figures are drawn with the line's dots, so the line never crosses them. */
  const dot = ({ cx, cy, index = 0, payload }: { cx?: number; cy?: number; index?: number; payload?: Row }) => {
    const revenue = payload?.point.revenue
    if (cx === undefined || cy === undefined || revenue === null || revenue === undefined || payload?.line === null) return <g key={index} />
    return (
      <g key={index}>
        <circle cx={cx} cy={cy} r={4.5} fill={COLOR.slate} stroke="#fff" strokeWidth={2} />
        <text className={styles.value} data-now={payload?.point.year === current} x={cx} y={cy - 13} aria-hidden>
          {inUnit(revenue, unit)}
        </text>
      </g>
    )
  }

  return (
    <Frame"""),
("dot={{ r: 4, fill: COLOR.slate, stroke: '#fff', strokeWidth: 2 }}","dot={dot}")])
sub('src/shared/charts/index.tsx',[("<Hold height={props.height ?? '20rem'}><LazyRevenue","<Hold height={props.height ?? '20rem'}><LazyRevenue")])
sub('src/shared/charts/ProfitChart.tsx',[("tickLine={false} axisLine={false} tick={TICK} />","interval={0} tickLine={false} axisLine={false} tick={TICK} />"),("tickFormatter={(value: number) => `${value}%`}","tickFormatter={(value: number) => `${String(value).replace('-', '−')}%`}")])
for p in ['ProfitChart','Bridge']:
    s=open(f'src/shared/charts/{p}.tsx',encoding='utf8').read()
    s=re.sub(r"<YAxis width=\{(38|42)\} ticks=\{ticks\}", r"<YAxis width={\1} ticks={ticks} tickFormatter={(value: number) => String(value).replace('-', '−')}", s)
    open(f'src/shared/charts/{p}.tsx','w',encoding='utf8',newline='\n').write(s)
sub('src/shared/charts/YearRadar.tsx',[('outerRadius="76%" cy="56%"','outerRadius="88%" cy="62%" margin={{ top: 18, right: 0, bottom: 0, left: 0 }}'),("tickCount={6} tick={{ ...TICK, fontSize: 11 }}","tickCount={6} tick={false}")])
sub('src/features/insights/AiInsights.tsx',[('height="16rem"','height="21rem"')])
# overview
sub('src/features/overview/Overview.tsx',[
('height="27.5rem" onOpen','height="26rem" fill onOpen'),
("          .slice(0, 4)\n","          .slice(0, 5)\n"),
("""              <th scope="col">Filing</th>
              <th scope="col">Type</th>""","""              <th scope="col">Year</th>
              <th scope="col">Type</th>"""),
("""                  <td className="mono">
                    <Link to={`/filings?q=${encodeURIComponent(entry.id ?? entry.form)}`}>{entry.id ?? 'None'}</Link>
                  </td>
                  <td>
                    {entry.form} {entry.year && <small>{entry.year}</small>}
                  </td>""","""                  <td>{entry.year ? formatFy(Number(entry.year.slice(0, 4))) : <span className="sr-only">No year</span>}</td>
                  <td>
                    <Link to={`/filings?q=${encodeURIComponent(entry.id ?? entry.form)}`}>{entry.form}</Link>
                  </td>"""),
("{note?.text ?? 'As filed'}","{note?.short ?? 'As filed'}"),
("<table className={kit.table}>\n          <thead>\n            <tr>\n              <th scope=\"col\">Year","<table className={`${kit.table} ${styles.tight}`}>\n          <thead>\n            <tr>\n              <th scope=\"col\">Year"),
("<div className={kit.grid} data-three>","<div className={`${kit.grid} ${styles.bottom}`}>"),
])
s=open('src/features/overview/Overview.module.css',encoding='utf8').read()
s=".bottom {\n  grid-template-columns: minmax(0, 1fr) minmax(0, 1.12fr) minmax(0, 1fr);\n}\n.tight :is(th, td) {\n  padding-inline: 7px;\n  white-space: nowrap;\n}\n.tight a {\n  color: var(--ink);\n  text-decoration-color: var(--line-strong);\n}\n.tight a:hover {\n  color: var(--accent-dark);\n}\n@container page (max-width: 1080px) {\n  .bottom {\n    grid-template-columns: minmax(0, 1fr);\n  }\n}\n"+s
open('src/features/overview/Overview.module.css','w',encoding='utf8',newline='\n').write(s)
sub('src/narrative/filingList.ts',[
("notes: { text: string; tone","notes: { text: string; short: string; tone"),
("text: 'Repeated copy, not counted',","text: 'Repeated copy, not counted', short: 'Copy',"),
("text: 'Replaced by a later version',","text: 'Replaced by a later version', short: 'Replaced',"),
("text: 'Corrected version',","text: 'Corrected version', short: 'Corrected',"),
("text: 'Unit in doubt',","text: 'Unit in doubt', short: 'Unit in doubt',"),
("text: 'Date looks wrong',","text: 'Date looks wrong', short: 'Date in doubt',")])
# header
sub('src/app/Header.tsx',[
("            {started && `Registered ${formatDate(started)} · `}\n            {company.filings.length} filings{first && last && ` · ${formatFy(first.year)}–${formatFy(last.year)}`}\n            <i> · CIN not in this file</i>\n","            CIN not reported{started && ` · Began ${formatDate(started)}`} · {company.filings.length} filings\n"),
("  const [first, last] = [company?.years[0], company?.years.at(-1)]\n",""),
("formatDate, formatFy, formatFyLong","formatDate, formatFyLong"),
("          <YearPickers analysis={analysis} />","          {FOLLOWS_YEAR.includes(pathname) && <YearPickers analysis={analysis} />}"),
("import { Link, useNavigate }","import { Link, useLocation, useNavigate }"),
("  const { fileName, loadSample } = useCompany()\n  const company","  const { fileName, loadSample } = useCompany()\n  const { pathname } = useLocation()\n  const company"),
("/** The company, the search, the two years every page follows,","/** The pages that change with the chosen years. The others always show every year, so they get no pickers. */\nconst FOLLOWS_YEAR = ['/', '/revenue', '/insights']\n\n/** The company, the search, the two years to compare,")])
sub('src/app/Header.module.css',[(".ids i {\n  font-style: normal;\n}\n",""),("  .ids i {\n    display: none;\n  }\n",""),("  flex: 0 1 16.5rem;","  flex: 0 1 18rem;")])
sub('src/app/Frame.module.css',[(".side nav {\n  display: grid;",".side nav {\n  display: grid;\n  grid-template-columns: minmax(0, 1fr);"),("  padding: 1rem;\n  overflow-y","  padding: 1rem 0.75rem;\n  overflow-y")])
sub('src/features/money/BalanceSheet.tsx',[("title={`Balance sheet${period ? `, up to ${formatFyLong(period.now.year)}` : ''}`}",'title="Balance sheet lines"'),("{ analysis, period }: { analysis: Analysis; period: Period | null }","{ analysis }: { analysis: Analysis }"),("import type { Period } from '../../narrative/period'\n",""),("formatCount, formatFyLong, formatShort","formatCount, formatShort")])
sub('src/app/App.tsx',[("{(analysis, period) => <BalanceSheet analysis={analysis} period={period} />}","{(analysis) => <BalanceSheet analysis={analysis} />}")])
# bars
sub('src/shared/viz/Bar.tsx',[("export type Tone = 'sales' |","export type Tone = 'sales' | 'costs' | 'earlier' |")])
sub('src/shared/viz/Bar.module.css',[(".loss {",".costs {\n  --fill: linear-gradient(#56555e, #35343b);\n}\n.earlier {\n  --fill: linear-gradient(#ead0c4, #dfbbab);\n}\n.loss {")])
sub('src/features/compare/Compare.tsx',[("(inr < 0 ? 'loss' : 'profit') : 'sales'","(inr < 0 ? 'loss' : 'profit') : name === 'Costs' ? 'costs' : 'sales'")])
sub('src/features/problems/pictures.tsx',[("tone={row.before < 0 ? 'loss' : 'sales'}",'tone="earlier"'),("tone={row.after < 0 ? 'loss' : 'profit'}","tone={row.after < 0 ? 'loss' : 'sales'}"),("              {row[pick]}","              {shortUnits(row[pick])}"),("import { formatShort }","import { formatShort, shortUnits }") if "import { formatShort }" in open('src/features/problems/pictures.tsx',encoding='utf8').read() else ("formatShort,","formatShort, shortUnits,")])
s=open('src/features/problems/pictures.tsx',encoding='utf8').read()
s=s.replace("{amount}","{shortUnits(amount)}"); open('src/features/problems/pictures.tsx','w',encoding='utf8',newline='\n').write(s)
sub('src/features/problems/pictures.module.css',[("#8b7fa6","var(--slate-2)")])
sub('src/features/overview/YearDialog.module.css',[("rgb(18 41 38 / 0.5)","rgb(23 22 27 / 0.45)")])
sub('src/shared/ui/BigMoney.tsx',[("      <small>{sign}₹</small>\n      {digits}","      {sign}₹{digits}"),("large digits and a smaller ₹ and unit","large digits and a smaller unit")])
sub('src/features/filings/Filings.module.css',[("  background: #f1efea;","  background: #f1efea;")])
sub('index.html',[('#FAF7F4','#17161B'),("<title>Company story</title>","<title>FileSure</title>")])
E
grep -n "PageKit\|sources" src/features/filings/Filings.tsx | head -3; cat src/features/filings/Filings.module.css | sed -n 30,80p
npx tsc --noEmit -p . | head -20; npx eslint . | tail
description: Apply the visual fixes across the pages, then type-check and lint
```

</details>

<details><summary>update_plan: </summary>

```
advance: true
```

</details>

One replacement didn't match, so the rest of that script didn't run. I'll finish it, and update the tests to the new wording, addresses and button names.

<details><summary>Bash: Finish the fixes, update the tests, then run types, lint, tests and screenshots together</summary>

```
command: cd C:/dev/filesure
python - <<'E'
import re
def sub(p,pairs):
    s=open(p,encoding='utf8').read()
    for a,b in pairs:
        assert a in s,(p,a); s=s.replace(a,b)
    open(p,'w',encoding='utf8',newline='\n').write(s)
s=open('src/features/problems/pictures.tsx',encoding='utf8').read()
s=re.sub(r"import \{ ([^}]*)formatShort([^}]*)\} from '../../data/format'",r"import { \1formatShort, shortUnits\2} from '../../data/format'",s)
open('src/features/problems/pictures.tsx','w',encoding='utf8',newline='\n').write(s)
sub('src/features/problems/pictures.tsx',[("tone={row.before < 0 ? 'loss' : 'sales'}",'tone="earlier"'),("tone={row.after < 0 ? 'loss' : 'profit'}","tone={row.after < 0 ? 'loss' : 'sales'}"),("              {row[pick]}","              {shortUnits(row[pick])}"),("<em>{amount}</em>","<em>{shortUnits(amount)}</em>")])
sub('src/features/problems/pictures.module.css',[("#8b7fa6","var(--slate-2)")])
sub('src/features/overview/YearDialog.module.css',[("rgb(18 41 38 / 0.5)","rgb(23 22 27 / 0.45)")])
sub('src/shared/ui/BigMoney.tsx',[("      <small>{sign}₹</small>\n      {digits}","      {sign}₹{digits}"),("large digits and a smaller ₹ and unit","large digits and a smaller unit")])
sub('index.html',[('#FAF7F4','#17161B'),("<title>Company story</title>","<title>FileSure</title>")])
open('public/favicon.svg','w',newline='\n').write('''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40" fill="none">
  <rect width="40" height="40" rx="9" fill="#17161B"/>
  <g transform="translate(5.6 5.6) scale(.9)" stroke-width="3.4">
    <path d="M18.5 3.6 16 2.2 4.200 9v14l5.300 3.100" stroke="#C85A32"/>
    <path d="M13.5 28.4 16 29.800 27.800 23V9l-5.300-3.100" stroke="#E08968"/>
    <path d="M10.2 20.5V13l8.300-4.800M21.800 11.500V19l-8.300 4.800" stroke="#C85A32"/>
  </g>
</svg>
''')
# ---- tests
for p in ['src/narrative/chapters.test.ts']:
    sub(p,[("Sales more than doubled","Revenue more than doubled"),("A big jump in sales","A big jump in revenue"),("'Sales slipped'","'Revenue slipped'"),("Sales grew","Revenue grew")])
sub('src/narrative/findings.test.ts',[("  it('uses everyday words and keeps every issue'","  it('uses one word for revenue and keeps every issue'"),("not.toMatch(/revenue/i)","not.toMatch(/\\bsales\\b|turnover/i)")])
s=open('src/ai/contract.test.ts',encoding='utf8').read()
s=s.replace('more sales and','more revenue and').replace('How are sales growing','How is revenue growing')
s=re.sub(r"\bSales in 2024-25 were\b","Revenue in 2024-25 was",s); s=re.sub(r"'Sales were","'Revenue was",s); s=s.replace("'Sales rose","'Revenue rose").replace("'Sales grew'","'Revenue grew'")
open('src/ai/contract.test.ts','w',encoding='utf8',newline='\n').write(s)
s=open('server/handler.test.ts',encoding='utf8').read()
s=s.replace("Sales in 2024-25 were","Revenue in 2024-25 was").replace("How much were sales?","How much was revenue?").replace("Sales were","Revenue was")
open('server/handler.test.ts','w',encoding='utf8',newline='\n').write(s)
sub('src/app/App.test.tsx',[
("Sales grew 76%","Revenue grew 76%"),
("""    expect(screen.getByRole('region', { name: 'Sales in 2024-25' })).toHaveTextContent('₹11.25 crore76% morevs 2022-23')
    expect(screen.getByRole('region', { name: 'Profit' })).toHaveTextContent('₹1.02 crore89% morevs 2022-23')
    expect(screen.getByRole('region', { name: 'Kept from every ₹100' })).toHaveTextContent('₹9.10')
    const links = within(screen.getByRole('region', { name: '3 things to check' })).getAllByRole('link')
    expect(links.map((link) => link.getAttribute('href'))).toEqual([
      '/problems#issue-missing-years-1',
      '/problems#issue-units-1',
      '/problems#issue-dates-1',
    ])""","""    const card = (name: string) => screen.getByRole('region', { name }).textContent?.replaceAll('\\u00a0', ' ')
    expect(card('Revenue')).toMatch(/₹11\\.25 Cr.*\\+76% against FY23.*FY23: ₹6\\.38 Cr/)
    expect(card('Profit')).toMatch(/₹1\\.02 Cr.*\\+89% against FY23.*FY23: ₹54 L/)
    expect(card('Profit margin')).toMatch(/9\\.1%.*FY23: 8\\.5%/)
    expect(card('Money raised')).toMatch(/₹1\\.66 Cr.*loan dates do not add up/)
    expect(card('Shareholders')).toMatch(/5.*FY18: 2/)
    const links = within(screen.getByRole('region', { name: 'Data Quality' })).getAllByRole('link')
    expect(links.map((link) => link.getAttribute('href')).slice(0, 3)).toEqual(['/quality#issue-missing-years-1', '/quality#issue-units-1', '/quality#issue-dates-1'])"""),
("/^FY2019-20: sales ₹1.98 crore, loss ₹22.6 lakh/","/^FY2019-20: revenue ₹1.98\\sCr, loss ₹22.6\\sL/"),
("/^FY2023-24: sales ₹8.91 lakh.*unit in doubt/","/^FY2023-24: revenue ₹8.91\\sL.*unit in doubt/"),
("'Sales, as filed'","'Revenue, as filed'"),
("    expect(screen.getAllByRole('row')).toHaveLength(10)","    expect(within(screen.getByRole('region', { name: 'Every year as a table' })).getAllByRole('row')).toHaveLength(10)"),
("open('/story')","open('/performance')"),
("name: 'Sales went from ₹18.4 lakh to ₹11.25 crore'","name: /Revenue went from ₹18.4\\sL to ₹11.25\\sCr/"),
("open('/problems')","open('/quality')"),
("getByText('₹8.91 lakh', { selector: 'strong' })","getByText(/^₹8.91\\sL$/, { selector: 'strong' })"),
("getByText('₹8.91 cr', { selector: 'strong' })","getByText(/^₹8.91\\sCr$/, { selector: 'strong' })"),
("open('/compare')","open('/performance/compare')"),("open('/compare?","open('/performance/compare?"),
("76% more sales and 89%","76% more revenue and 89%"),
("getByRole('searchbox')","getByRole('searchbox', { name: 'Search filings' })"),
("name: 'Ask about this company'","name: 'Ask FileSure'"),
("getByRole('dialog', { name: 'Ask FileSure' })","getByRole('dialog', { name: 'FileSure Analyst' })"),
("""    const chat = await screen.findByRole('button', { name: 'Ask FileSure' })
    if (chat.getAttribute('aria-expanded') === 'false') await userEvent.click(chat)
""","""    await userEvent.click(screen.getByRole('link', { name: 'AI Insights' }))
"""),
("""    await userEvent.click(screen.getByRole('link', { name: 'Year by year' }))
    await userEvent.click(await screen.findByRole('button', { name: 'Show 25""","""    await userEvent.click(screen.getByRole('link', { name: 'Financial Performance' }))
    await userEvent.click(await screen.findByRole('button', { name: 'Show 25"""),
("""    await userEvent.click(screen.getByRole('link', { name: 'Year by year' }))
    expect(screen.getByText(/A Rao""","""    await userEvent.click(screen.getByRole('link', { name: 'Financial Performance' }))
    expect(screen.getByText(/A Rao"""),
("findByText(/The latest 12 of 40 years/)","findByText(/latest 12 of 40/)"),
("'Go to the company story'","'Go to the overview'"),
("describe('Problems found'","describe('Data quality'"),("describe('Year by year'","describe('Financial performance'"),
("await userEvent.click(screen.getByRole('button', { name: 'Back to the sample company' }))","await userEvent.click(screen.getAllByRole('button', { name: 'Back to the sample company' })[0] as HTMLElement)"),
])
s=open('src/app/App.test.tsx',encoding='utf8').read()
s=s.replace("describe('Filings', () => {","""describe('Revenue & Profit', () => {
  it('follows the years chosen in the header', async () => {
    open('/revenue')
    expect(await screen.findByRole('heading', { name: 'From revenue to profit, FY 2024–25' })).toBeInTheDocument()
    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Financial year' }), '2019')
    expect(screen.getByRole('heading', { name: 'From revenue to profit, FY 2019–20' })).toBeInTheDocument()
    expect(screen.getByRole('region', { name: 'Loss' }).textContent).toMatch(/₹22\\.6\\sL/)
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
    expect((await screen.findByRole('region', { name: 'Paid in for shares' })).textContent).toMatch(/₹46\\sL/)
    expect(screen.getByRole('region', { name: 'Total assets' }).textContent).toMatch(/Not reported/)
    expect(screen.getByText('We can’t say.')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('link', { name: 'Cash Flow' }))
    expect((await screen.findByRole('region', { name: 'Cash from operations' })).textContent).toMatch(/Not reported/)
    expect(screen.getByRole('region', { name: 'Profits added up' }).textContent).toMatch(/₹1\\.83\\sCr.*Leaves out FY21 and FY24/)
  })
})

describe('header search', () => {
  it('finds a filing and opens it', async () => {
    open()
    await userEvent.type(await screen.findByRole('combobox', { name: 'Search years, filings and problems' }), 'S1190')
    await userEvent.keyboard('{Enter}')
    expect(await screen.findByText(/^1 of \\d+ match/)).toBeInTheDocument()
  })
})

describe('Filings', () => {""",1)
open('src/app/App.test.tsx','w',encoding='utf8',newline='\n').write(s)
s=open('src/test/setup.ts',encoding='utf8').read()
s+='''
// jsdom lays nothing out, so charts are told they have a size.
globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
}
'''
open('src/test/setup.ts','w',encoding='utf8',newline='\n').write(s)
E
grep -n "searchbox\|type=\"search\"\|aria-label" src/features/filings/Filings.tsx
S=C:/Users/arjun/AppData/Local/Temp/claude/s/190650357906/scratchpad/shots
(npx tsc --noEmit -p . | head -20; npx eslint . | tail) & (npx vitest run 2>&1 | sed 's/\x1b\[[0-9;]*m//g' | grep -E "✗|×|FAIL|Error:|Tests|Unable|Expected|Received|^\s+[-+] " | cut -c1-260 | head -70) & (cd $S && node cop.cjs 1440 overview revenue insights quality compare | cut -c1-500) & wait
description: Finish the fixes, update the tests, then run types, lint, tests and screenshots together
timeout: 150000
```

</details>

<details><summary>Bash: Give the test environment real sizes, fix the test queries, and rerun</summary>

```
command: cd C:/dev/filesure
python - <<'E'
p='src/test/setup.ts'; s=open(p,encoding='utf8').read()
a=s.index("if (typeof window.matchMedia"); b=s.index("Element.prototype.animate")
s=s[:a]+"// Reduced motion, so charts draw at their final size at once.\nwindow.matchMedia = (query) => ({ matches: query.includes('reduced-motion'), media: query, addEventListener: () => undefined, removeEventListener: () => undefined }) as unknown as MediaQueryList\n"+s[b:]
s=s.replace("// jsdom lays nothing out, so charts are told they have a size.\n","// jsdom lays nothing out, so everything is given a size for the charts to fill.\nElement.prototype.getBoundingClientRect = () => new DOMRect(0, 0, 640, 320)\n")
open(p,'w',encoding='utf8',newline='\n').write(s)
p='src/app/App.test.tsx'; s=open(p,encoding='utf8').read()
s=s.replace("await screen.findByText(/Revenue grew 76%/)","await screen.findByRole('heading', { level: 1, name: /Revenue grew 76%/ })").replace("getByRole('searchbox', { name: 'Search filings' })","getByRole('searchbox')")
open(p,'w',encoding='utf8',newline='\n').write(s)
p='src/features/overview/Overview.tsx'; s=open(p,encoding='utf8').read()
s=s.replace("<p className={styles.lead}>","<p className={styles.lead} aria-hidden>"); open(p,'w',encoding='utf8',newline='\n').write(s)
E
(npx tsc --noEmit -p . | head) & (npx vitest run 2>&1 | sed 's/\x1b\[[0-9;]*m//g' | grep -E "×|FAIL|Error:|Tests|Unable|Duration" | cut -c1-260 | head -50) & wait
description: Give the test environment real sizes, fix the test queries, and rerun
timeout: 90000
```

</details>

<details><summary>Read: C:/Users/arjun/AppData/Local/Temp/claude/s/190650357906/scratchpad/shots/k-overview-1440.png</summary>

```
file_path: C:/Users/arjun/AppData/Local/Temp/claude/s/190650357906/scratchpad/shots/k-overview-1440.png
```

</details>

<details><summary>Read: C:/Users/arjun/AppData/Local/Temp/claude/s/190650357906/scratchpad/shots/k-insights-1440.png</summary>

```
file_path: C:/Users/arjun/AppData/Local/Temp/claude/s/190650357906/scratchpad/shots/k-insights-1440.png
```

</details>

The Overview now sits very close to the mockup. Remaining there: the company name is cut off, and one badge still wraps. Next I'll find out why the tests can't see the year bars.

<details><summary>Bash: Tidy the header and badge, and see what the chart draws in the test environment</summary>

```
command: cd C:/dev/filesure
sed -i "s/text: 'Check dates'/text: 'Check'/" src/narrative/period.ts
sed -i "s/  flex: 0 1 18rem;/  flex: 0 1 15.5rem;/; " src/app/Header.module.css
sed -i 's/height="21rem"/height="19rem"/' src/features/insights/AiInsights.tsx
grep -n "font-size: 1.1875rem" src/app/Header.module.css
cat > src/app/tmp.test.tsx <<'E'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { it, vi } from 'vitest'
import { realJson } from '../test/helpers'
import { App } from './App'
it('x', async () => {
  vi.stubGlobal('fetch', vi.fn(() => Promise.resolve(new Response(realJson))))
  render(<MemoryRouter><App /></MemoryRouter>)
  const g = await screen.findByRole('group', { name: /^Revenue by year/ })
  await new Promise((r) => setTimeout(r, 1200))
  console.log(g.innerHTML.slice(0, 6000))
})
E
npx vitest run src/app/tmp.test.tsx 2>&1 | sed 's/\x1b\[[0-9;]*m//g' | cut -c1-5000 | head -40; rm src/app/tmp.test.tsx; grep -n "label" src/data/chart.ts
description: Tidy the header and badge, and see what the chart draws in the test environment
timeout: 60000
```

</details>

Only a timing issue: the chart library loads as a separate piece, and in the tests that takes longer than the one-second wait. I'll load it before the tests start.

<details><summary>Bash: Rerun the checks, then ask the live assistant and take drawer, tooltip and phone shots</summary>

```
command: cd C:/dev/filesure
python - <<'E'
p='src/app/App.test.tsx'; s=open(p,encoding='utf8').read()
s=s.replace("import { App } from './App'\n","import { App } from './App'\n// The app loads the charts as a separate piece. Loading them here first keeps the tests from waiting on it.\nimport '../shared/charts/ProfitChart'\nimport '../shared/charts/RevenueChart'\n",1)
s=s.replace("expect(await screen.findByText(/no yearly accounts/)).toBeInTheDocument()","expect(await screen.findByRole('heading', { level: 1, name: /no yearly accounts/ })).toBeInTheDocument()")
open(p,'w',encoding='utf8',newline='\n').write(s)
E
S=C:/Users/arjun/AppData/Local/Temp/claude/s/190650357906/scratchpad/shots
cat > $S/chat.cjs <<'E'
// live AI in the drawer, story dialog, tooltip, phone menu
const p=require('puppeteer-core'),fs=require('fs');const exe=['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','C:/Program Files/Google/Chrome/Application/chrome.exe'].find(f=>fs.existsSync(f));
const port=process.env.PORT||5173,want=process.argv.slice(2);(async()=>{const b=await p.launch({executablePath:exe,headless:true});const wait=t=>new Promise(r=>setTimeout(r,t));
const open=async(w,h,path='/')=>{const g=await b.newPage();g.errs=[];g.on('console',m=>m.type()==='error'&&g.errs.push(m.text().slice(0,200)));g.on('pageerror',e=>g.errs.push(String(e).slice(0,200)));await g.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'reduce'}]);const m=w<500;await g.setViewport({width:w,height:h,deviceScaleFactor:m?2:1.5,isMobile:m,hasTouch:m});await g.goto(`http://localhost:${port}${path}`,{waitUntil:'load'});await g.waitForSelector('main h1');await wait(1200);return g};
const ask=async(g,q)=>{await g.click('button[aria-controls=chat]');await g.waitForSelector('#chat textarea');await wait(300);if(q){await g.type('#chat textarea',q);await g.keyboard.press('Enter');await g.waitForFunction(()=>/Export brief/.test(document.querySelector('#chat').innerText),{timeout:25000}).catch(()=>console.log('NO ANSWER'));await wait(400);console.log((await g.$eval('#chat ol',e=>e.innerText)).replace(/\n+/g,' / ').slice(0,700))}};
const J={start:async()=>{const g=await open(1440,900);await ask(g);await g.screenshot({path:'d-start.png'});return g},
answer:async()=>{const g=await open(1440,900);await ask(g,'Compare 2022-23 and 2024-25');await g.screenshot({path:'d-answer.png'});return g},
loan:async()=>{const g=await open(1440,900);await ask(g,'Is the loan paid back?');await g.click('button[aria-label="Make wider"]');await wait(300);await g.screenshot({path:'d-loan.png'});return g},
phonechat:async()=>{const g=await open(390,844);await ask(g,'How did revenue change over the years?');await g.screenshot({path:'d-phone.png'});return g},
insights:async()=>{const g=await open(1440,1300,'/insights');await g.waitForFunction(()=>!document.querySelector('[class*=loading]'),{timeout:20000}).catch(()=>console.log('no insights'));await wait(300);await g.screenshot({path:'d-insights.png'});return g},
hover:async()=>{const g=await open(1440,900);const q=await g.$$('main svg [role=button]');console.log('year buttons',q.length);const box=await q[8].boundingBox();await g.mouse.move(box.x+box.width/2,box.y+box.height*.6);await wait(300);await g.screenshot({path:'d-hover.png'});await q[3].click();await wait(700);await g.screenshot({path:'d-story.png'});return g},
menu:async()=>{const g=await open(390,844);await g.click('button[aria-label="Open the menu"]');await wait(400);await g.screenshot({path:'d-menu.png'});return g}};
const q=(want.length?want:Object.keys(J)).slice();const work=async()=>{while(q.length){const k=q.shift();try{const g=await J[k]();console.log('##',k,g.errs.join('|')||'clean');await g.close()}catch(e){console.log('##',k,'FAILED',String(e).slice(0,300))}}};await Promise.all([work(),work(),work()]);await b.close()})()
E
(npx tsc --noEmit -p . | head; npx eslint . | tail -5) & (npx vitest run 2>&1 | sed 's/\x1b\[[0-9;]*m//g' | grep -E "×|FAIL|Error:|Tests|Unable|Duration" | cut -c1-260 | head -30) & (cd $S; node chat.cjs) & wait; cd $S && node cop.cjs 390 | cut -c1-400
description: Rerun the checks, then ask the live assistant and take drawer, tooltip and phone shots
timeout: 170000
```

</details>

<details><summary>Bash: Render the chart alone in the test environment</summary>

```
command: cd C:/dev/filesure
cat > src/app/tmp.test.tsx <<'E'
import { render } from '@testing-library/react'
import { it } from 'vitest'
import { analyze } from '../data/analyze'
import { analysisOf, realJson } from '../test/helpers'
import RevenueChart from '../shared/charts/RevenueChart'
it('x', async () => {
  void analyze
  const { container } = render(<RevenueChart points={analysisOf(realJson).trend} current={2024} onOpen={() => undefined} />)
  await new Promise((r) => setTimeout(r, 300))
  console.log(container.innerHTML.length, container.innerHTML.replace(/<defs>.*?<\/defs>/g, '').slice(0, 2500))
})
E
npx vitest run src/app/tmp.test.tsx 2>&1 | sed 's/\x1b\[[0-9;]*m//g' | cut -c1-2600 | head -30; rm src/app/tmp.test.tsx; grep -n "getContainerSize\|getBoundingClientRect\|clientWidth\|initialDimension" -r node_modules/recharts/es6/component/ResponsiveContainer.js | head
description: Render the chart alone in the test environment
timeout: 60000
```

</details>

<details><summary>Read: C:/Users/arjun/AppData/Local/Temp/claude/s/190650357906/scratchpad/shots/d-loan.png</summary>

```
file_path: C:/Users/arjun/AppData/Local/Temp/claude/s/190650357906/scratchpad/shots/d-loan.png
```

</details>

<details><summary>Read: C:/Users/arjun/AppData/Local/Temp/claude/s/190650357906/scratchpad/shots/d-answer.png</summary>

```
file_path: C:/Users/arjun/AppData/Local/Temp/claude/s/190650357906/scratchpad/shots/d-answer.png
```

</details>

<details><summary>Read: C:/Users/arjun/AppData/Local/Temp/claude/s/190650357906/scratchpad/shots/d-story.png</summary>

```
file_path: C:/Users/arjun/AppData/Local/Temp/claude/s/190650357906/scratchpad/shots/d-story.png
```

</details>

<details><summary>Read: C:/Users/arjun/AppData/Local/Temp/claude/s/190650357906/scratchpad/shots/d-hover.png</summary>

```
file_path: C:/Users/arjun/AppData/Local/Temp/claude/s/190650357906/scratchpad/shots/d-hover.png
```

</details>

<details><summary>Read: C:/Users/arjun/AppData/Local/Temp/claude/s/190650357906/scratchpad/shots/k-overview-390.png</summary>

```
file_path: C:/Users/arjun/AppData/Local/Temp/claude/s/190650357906/scratchpad/shots/k-overview-390.png
```

</details>

<details><summary>Bash: Fix the hover line, phone labels and test setup, and find where citations are built</summary>

```
command: cd C:/dev/filesure
python - <<'E'
import re
def sub(p,pairs):
    s=open(p,encoding='utf8').read()
    for a,b in pairs:
        assert a in s,(p,a); s=s.replace(a,b)
    open(p,'w',encoding='utf8',newline='\n').write(s)
p='src/test/setup.ts'; s=open(p,encoding='utf8').read()
s=s[:s.index("\n// jsdom lays nothing out")]+"\n"; open(p,'w',encoding='utf8',newline='\n').write(s.rstrip()+"\n")
sub('src/shared/charts/RevenueChart.tsx',[
("            cursor={{ fill: '#17161b', fillOpacity: 0.035 }}\n","            cursor={false}\n"),
("import styles from './charts.module.css'","import { useState } from 'react'\nimport styles from './charts.module.css'"),
("  const many = rows.length > 7\n","  // Nine years do not fit across a phone as FY17, FY18… so they shorten to ’17, ’18…\n  const [width, setWidth] = useState(640)\n  const tight = width / rows.length < 44\n"),
("<ResponsiveContainer width=\"100%\" height=\"100%\" initialDimension={{ width: 640, height: 320 }}>","<ResponsiveContainer width=\"100%\" height=\"100%\" initialDimension={{ width: 640, height: 320 }} onResize={setWidth}>"),
("tick={{ ...TICK, fontSize: many ? 11.5 : 12 }}","tick={{ ...TICK, fontSize: rows.length > 7 ? 11.5 : 12 }} tickFormatter={(name: string) => (tight ? name.replace('FY', '’') : name)}"),
("            {doubt && (\n              <text className={styles.value} data-doubt x={middle} y={floor - 25}>\n                <tspan x={middle}>Unit in</tspan>\n                <tspan x={middle} dy=\"15\">\n                  doubt\n                </tspan>\n              </text>\n            )}","""            {doubt && (
              <text className={styles.value} data-doubt x={middle} y={floor - (tight ? 10 : 25)}>
                <tspan x={middle}>{tight ? '?' : 'Unit in'}</tspan>
                {!tight && (
                  <tspan x={middle} dy="15">
                    doubt
                  </tspan>
                )}
              </text>
            )}"""),
])
sub('src/shared/charts/charts.module.css',[(".year:focus-visible .hit {",".year:hover .hit {\n  fill: rgb(23 22 27 / 0.035);\n}\n.year:focus-visible .hit {")])
sub('src/narrative/filingList.ts',[("short: 'Unit in doubt'","short: 'Check unit'"),("short: 'Date in doubt'","short: 'Check date'")])
sub('src/shared/ui/kit.module.css',[("  .kpi strong {\n    font-size: 1.25rem;","  .kpi strong {\n    font-size: 1.125rem;")])
s=open('src/features/overview/Overview.module.css',encoding='utf8').read()
s=s.replace("@media (max-width: 599px) {\n","@media (max-width: 599px) {\n  .tight :is(th, td) {\n    padding-inline: 5px;\n  }\n",1)
open('src/features/overview/Overview.module.css','w',encoding='utf8',newline='\n').write(s)
sub('src/features/assistant/AnswerView.tsx',[(".slice(0, 4).map(([label, to])",".slice(0, 6).map(([label, to])")])
E
grep -n "finding.sources\|export function buildFacts" -A3 src/narrative/facts.ts
python - <<'E'
p='C:/dev/filesure/src/narrative/facts.ts'; s=open(p,encoding='utf8').read()
a="source: finding.sources[0]?.filingId ? { id: finding.sources[0].filingId, name: 'Data quality' } : null,"
assert a in s
s=s.replace(a,"source: sourceOf(finding.sources[0]?.filingId),")
import re
m=re.search(r"export function buildFacts\([^\n]*\n",s); print(m.group(0))
E
description: Fix the hover line, phone labels and test setup, and find where citations are built
```

</details>

<details><summary>Bash: Name citations by filing type, then rerun types, lint, tests and phone shots</summary>

```
command: cd C:/dev/filesure
sed -n 94,108p src/narrative/facts.ts
python - <<'E'
p='src/narrative/facts.ts'; s=open(p,encoding='utf8').read()
s=s.replace("source: finding.sources[0]?.filingId ? { id: finding.sources[0].filingId, name: 'Data quality' } : null,","source: sourceOf(analysis, finding.sources[0]?.filingId),")
i=s.index("function listFacts")
s=s[:i]+"function sourceOf({ company }: Analysis, id: string | null | undefined): Fact['source'] {\n  const filing = company.filings.find((item) => item.id !== null && item.id === id)\n  return filing?.id ? { id: filing.id, name: filing.form } : null\n}\n\n"+s[i:]
open(p,'w',encoding='utf8',newline='\n').write(s)
E
S=C:/Users/arjun/AppData/Local/Temp/claude/s/190650357906/scratchpad/shots
(npx tsc --noEmit -p . | head -20; npx eslint . | tail -8) & (npx vitest run 2>&1 | sed 's/\x1b\[[0-9;]*m//g' | grep -E "×|FAIL|Error:|Tests|Unable|Duration" | cut -c1-260 | head -30) & (cd $S; node cop.cjs 390 overview insights; node cop.cjs 820 overview revenue) & wait
description: Name citations by filing type, then rerun types, lint, tests and phone shots
timeout: 110000
```

</details>

<details><summary>Bash: Tile the phone screenshots and look at the audit script</summary>

```
command: cd C:/Users/arjun/AppData/Local/Temp/claude/s/190650357906/scratchpad; python - <<'E'
from PIL import Image
import glob
def sheet(names,out,h=2200):
    ims=[Image.open(n).convert('RGB') for n in names]
    w=max(i.width for i in ims); parts=[]
    for i in ims:
        for y in range(0,i.height,h):
            parts.append(i.crop((0,y,i.width,min(y+h,i.height))))
    W=sum(p.width+20 for p in parts); s=Image.new('RGB',(W,h),(120,120,120)); x=0
    for p in parts: s.paste(p,(x,0)); x+=p.width+20
    s.thumbnail((3000,1800)); s.save(out); print(out,s.size)
sheet(['shots/k-revenue-390.png','shots/k-balance-390.png'],'p1.png')
sheet(['shots/k-cash-390.png','shots/k-insights-390.png'],'p2.png')
E
cat shots/audit2.cjs | head -60
description: Tile the phone screenshots and look at the audit script
```

</details>

All 140 tests pass. Next: the production build with the key check, then an audit of every page at six widths, plus odd files (40 years, one year, no accounts, broken).

<details><summary>Bash: Build for production and confirm the key is absent from the output</summary>

```
command: cd C:/Users/arjun/AppData/Local/Temp/claude/s/190650357906/scratchpad
cat keycheck.sh; bash keycheck.sh dist-k 2>&1 | tail -45
cat C:/dev/filesure/vite.config.ts | head -60
description: Build for production and confirm the key is absent from the output
timeout: 90000
```

</details>

<details><summary>Read: C:/Users/arjun/AppData/Local/Temp/claude/s/190650357906/scratchpad/p1.png</summary>

```
file_path: C:/Users/arjun/AppData/Local/Temp/claude/s/190650357906/scratchpad/p1.png
```

</details>

<details><summary>Read: C:/Users/arjun/AppData/Local/Temp/claude/s/190650357906/scratchpad/p2.png</summary>

```
file_path: C:/Users/arjun/AppData/Local/Temp/claude/s/190650357906/scratchpad/p2.png
```

</details>

<details><summary>Read: C:/Users/arjun/AppData/Local/Temp/claude/s/190650357906/scratchpad/shots/d-phone.png</summary>

```
file_path: C:/Users/arjun/AppData/Local/Temp/claude/s/190650357906/scratchpad/shots/d-phone.png
```

</details>

<details><summary>Read: C:/Users/arjun/AppData/Local/Temp/claude/s/190650357906/scratchpad/shots/d-insights.png</summary>

```
file_path: C:/Users/arjun/AppData/Local/Temp/claude/s/190650357906/scratchpad/shots/d-insights.png
```

</details>

<details><summary>Read: C:/Users/arjun/AppData/Local/Temp/claude/s/190650357906/scratchpad/shots/k-overview-820.png</summary>

```
file_path: C:/Users/arjun/AppData/Local/Temp/claude/s/190650357906/scratchpad/shots/k-overview-820.png
```

</details>

<details><summary>Bash: Fix the tablet header, ring, phone tables and labels, then rebuild and extend the audit</summary>

```
command: cd C:/dev/filesure
grep -n "title" server/gemini.ts src/ai/contract.ts | head
python - <<'E'
import re
def sub(p,pairs):
    s=open(p,encoding='utf8').read()
    for a,b in pairs:
        assert a in s,(p,a); s=s.replace(a,b)
    open(p,'w',encoding='utf8',newline='\n').write(s)
sub('src/app/Header.module.css',[("  .company {\n    flex: 1 1 0;\n  }","  /* Fills the first row beside the four buttons, so the search and the years go below. */\n  .company {\n    flex: 1 1 calc(100% - 13.5rem);\n  }"),("    flex: 1 1 10rem;\n    order: 5;","    flex: 1 1 14rem;\n    order: 5;")])
sub('src/features/insights/AiInsights.module.css',[("  display: grid;\n  justify-items: center;\n  gap: 10px;\n  padding: 0 1.25rem;","  display: grid;\n  grid-template-rows: auto 1fr auto;\n  justify-items: center;\n  gap: 10px;\n  padding: 0 1.25rem;"),(".score > div {\n  position: relative;",".score > div {\n  position: relative;\n  align-self: center;")])
sub('src/features/money/RevenueProfit.tsx',[
("<th scope=\"col\" data-num>{formatFyLong(now.year)}</th>","<th scope=\"col\" data-num>{formatFy(now.year)}</th>"),
("<th scope=\"col\" data-num>{formatFyLong(before.year)}</th>","<th scope=\"col\" data-num>{formatFy(before.year)}</th>"),
("<th scope=\"row\">Costs (revenue minus profit)</th>","<th scope=\"row\">\n                Costs <small className={styles.small}>Revenue minus profit</small>\n              </th>")])
sub('src/features/money/FundingTable.tsx',[(">Date looks wrong</span>",">Check date</span>")])
sub('src/shared/ui/kit.module.css',[("  .panel {\n    padding: 1rem;\n  }\n","  .panel {\n    padding: 1rem;\n  }\n  .table :is(th, td) {\n    padding-inline: 5px;\n  }\n")])
# shared: shorten year labels when they would touch
sub('src/shared/charts/theme.tsx',[("import type { ReactNode } from 'react'","import { useState, type ReactNode } from 'react'"),("/** The white card","""/** Nine years do not fit across a phone as FY17, FY18… so they shorten to ’17, ’18… */
export function useYearLabels(count: number) {
  const [width, setWidth] = useState(640)
  const tight = width / count < 44
  return { tight, onResize: setWidth, yearLabel: (name: string) => (tight ? name.replace('FY', '’') : name) }
}

/** The white card""")])
sub('src/shared/charts/RevenueChart.tsx',[("import { useState } from 'react'\n",""),("  // Nine years do not fit across a phone as FY17, FY18… so they shorten to ’17, ’18…\n  const [width, setWidth] = useState(640)\n  const tight = width / rows.length < 44\n","  const { tight, onResize, yearLabel } = useYearLabels(rows.length)\n"),("onResize={setWidth}","onResize={onResize}"),("tickFormatter={(name: string) => (tight ? name.replace('FY', '’') : name)}","tickFormatter={yearLabel}"),("still, TICK }","still, TICK, useYearLabels }")])
sub('src/shared/charts/StackChart.tsx',[("  const ticks =","  const { tight, onResize, yearLabel } = useYearLabels(rows.length)\n  const ticks ="),("initialDimension={{ width: 640, height: 300 }}>","initialDimension={{ width: 640, height: 300 }} onResize={onResize}>"),("tick={{ ...TICK, fontSize: 11.5 }}","tick={{ ...TICK, fontSize: 11.5 }} tickFormatter={yearLabel}"),("still, TICK, type Drawn","still, TICK, useYearLabels, type Drawn"),("        {isTop && (","        {isTop && (!tight || point === rows.at(-1)?.point || point.lower + point.upper !== total(points[points.indexOf(point) + 1])) && ("),("/** Two amounts","const total = (point: StackPoint | undefined): number | null => (point ? point.lower + point.upper : null)\n\n/** Two amounts")])
sub('src/shared/charts/ProfitChart.tsx',[("  const ticks =","  const { onResize, yearLabel } = useYearLabels(rows.length)\n  const ticks ="),("initialDimension={{ width: 420, height: 100 }}>","initialDimension={{ width: 420, height: 100 }} onResize={onResize}>"),('<XAxis dataKey="name" {...axis}','<XAxis dataKey="name" {...axis} tickFormatter={yearLabel}'),("still, TICK }","still, TICK, useYearLabels }")])
E
S=C:/Users/arjun/AppData/Local/Temp/claude/s/190650357906/scratchpad
python - <<'E'
p=r'C:/Users/arjun/AppData/Local/Temp/claude/s/190650357906/scratchpad/shots/audit2.cjs'
s=open(p,encoding='utf8').read()
s=s.replace("return[250,247,244]","return[246,245,242]").replace("const jobs=[];","const jobs=[];const PG=['performance','performance/compare','revenue','balance-sheet','cash-flow','filings','quality','insights'];for(const q of PG)for(const[w,h]of[[1440,900],[1024,768],[768,1024],[390,844],[320,700]])jobs.push([q,w,h]);for(const f of['t-long.json','t-one.json','t-noacc.json'])for(const q of['revenue','balance-sheet','cash-flow','insights','performance','quality','filings'])jobs.push([q,390,844,f]);")
s=s.replace("Promise.all([0,1,2,3]","Promise.all([0,1,2,3,4,5]").replace("e.closest('script,style,option')","e.closest('script,style,option,[hidden],.sr-only')")
s=s.replace("document.querySelector(`nav a[href=\"/${q}\"]`).click()","document.querySelector(`nav a[href=\"/${q}\"]`).click()")
open(p.replace('audit2','audit3'),'w',encoding='utf8').write(s)
E
(npx tsc --noEmit -p . | head -20; npx eslint . | tail -8) & (cd $S && bash keycheck.sh dist-k 2>&1 | grep -v "^grep") & wait
cd $S/shots; sed -n 1,20p ../serve.cjs 2>/dev/null; ls .. | head -40
description: Fix the tablet header, ring, phone tables and labels, then rebuild and extend the audit
timeout: 100000
```

</details>

The build landed inside the project folder, and lint then scanned it. I'll move that build out to my scratch folder and serve it from there for the audit.

<details><summary>Bash: Move my build out of the project, ask the AI for sentence-style titles, and lint again</summary>

```
command: cd C:/dev/filesure; S=C:/Users/arjun/AppData/Local/Temp/claude/s/190650357906/scratchpad
git status --short | grep '^??'; rm -rf "$S/dist-k"; mv dist-k "$S/dist-k" && ls "$S/dist-k"
sed -i "30s/Each has a title of at most 7 words that says the point/Each has a title of at most 7 words that says the point, written like a sentence with only the first word and names capitalised/" server/gemini.ts; sed -n 28,31p server/gemini.ts
npx eslint . | tail -8
description: Move my build out of the project, ask the AI for sentence-style titles, and lint again
```

</details>

<details><summary>Bash: Serve the production build for the audit</summary>

```
command: cd C:/dev/filesure && npx vite preview --port 4181 --strictPort --outDir C:/Users/arjun/AppData/Local/Temp/claude/s/190650357906/scratchpad/dist-k
description: Serve the production build for the audit
run_in_background: true
```

</details>

<details><summary>Bash: Audit every page and odd file for overflow, contrast, small text and tap size</summary>

```
command: sleep 5; cd C:/Users/arjun/AppData/Local/Temp/claude/s/190650357906/scratchpad/shots; time node audit3.cjs 2>&1 | cut -c1-600 | sort | uniq
description: Audit every page and odd file for overflow, contrast, small text and tap size
timeout: 150000
```

</details>

The move was refused, so the server had nothing to show and those results mean nothing. I'll build straight into the scratch folder and rerun.

<details><summary>ToolSearch: select:TaskStop</summary>

```
query: select:TaskStop
```

</details>

<details><summary>Bash: Rebuild into the scratch folder, recheck the key, and lint</summary>

```
command: cd C:/dev/filesure; S=C:/Users/arjun/AppData/Local/Temp/claude/s/190650357906/scratchpad
rm -rf dist-k; ls -d dist* 2>/dev/null; bash $S/keycheck.sh "$S/dist-k" 2>&1 | grep -v "^grep"; ls $S/dist-k; npx eslint . | tail -5
description: Rebuild into the scratch folder, recheck the key, and lint
timeout: 90000
```

</details>

<details><summary>TaskStop: </summary>

```
task_id: b2il66prn
```

</details>

<details><summary>Bash: Serve the production build for the audit</summary>

```
command: cd C:/dev/filesure && npx vite preview --port 4181 --strictPort --outDir C:/Users/arjun/AppData/Local/Temp/claude/s/190650357906/scratchpad/dist-k
description: Serve the production build for the audit
run_in_background: true
```

</details>

<details><summary>Bash: Audit every page and odd file, printing only the ones that need a look</summary>

```
command: sleep 5; curl -s -o /dev/null -w "%{http_code}\n" localhost:4181/; cd C:/Users/arjun/AppData/Local/Temp/claude/s/190650357906/scratchpad/shots; node audit3.cjs 2>&1 | cut -c1-560 | sort | uniq | awk '/^OK/{n++;next}{print}END{print n" OK"}'
description: Audit every page and odd file, printing only the ones that need a look
timeout: 150000
```

</details>

<details><summary>Bash: Check how tests reach the file picker, and list small text and short buttons</summary>

```
command: cd C:/dev/filesure; grep -n "chooseFile\|input\[type=file\]" -A3 src/app/App.test.tsx | head -40; grep -rn "FilePicker" src --include=*.tsx | grep -v import; grep -rnE "0\.(6|70|71|72|73|74)[0-9]*rem|1[01](\.[0-9]+)?px;|fontSize: 1[01]" src | grep -iE "font" ; grep -n "0.92em\|font-size" src/app/global.css | head -20; grep -rn "min-height: 38px\|min-height: 42px\|height: 38px" src --include=*.css
description: Check how tests reach the file picker, and list small text and short buttons
```

</details>

<details><summary>Bash: Fix text sizes, phone buttons and the test's file picker, then rerun every check and the audit</summary>

```
command: cd C:/dev/filesure; S=C:/Users/arjun/AppData/Local/Temp/claude/s/190650357906/scratchpad
sed -i 's/0\.71875rem/0.75rem/' src/features/assistant/AnswerView.module.css src/features/assistant/Chat.module.css
sed -i 's/font-size: 11.5px/font-size: 12px/' src/shared/charts/charts.module.css
sed -i 's/tick: { ...TICK, fontSize: 11 }/tick: TICK/' src/shared/charts/ProfitChart.tsx
sed -i 's/tick={{ ...TICK, fontSize: 11.5 }}/tick={TICK}/' src/shared/charts/StackChart.tsx
sed -i 's/tick={{ ...TICK, fontSize: rows.length > 7 ? 11.5 : 12 }}/tick={TICK}/' src/shared/charts/RevenueChart.tsx
sed -i '208s/0.92em/max(12px, 0.92em)/' src/app/global.css
sed -i '293s/38px/44px/' src/shared/ui/kit.module.css
sed -i '294s/38px/44px/' src/app/Header.module.css
python - <<'E'
import re
def app(p,css):
    s=open(p,encoding='utf8').read().rstrip()+"\n"+css; open(p,'w',encoding='utf8',newline='\n').write(s)
s=open('src/features/compare/Compare.module.css',encoding='utf8').read()
i=s.index('min-height: 42px'); s=s[:i]+'min-height: 44px'+s[i+16:]; open('src/features/compare/Compare.module.css','w',encoding='utf8',newline='\n').write(s)
s=open('src/features/problems/pictures.module.css',encoding='utf8').read()
m=re.search(r"\.switch \{\n",s); assert m; s=s[:m.end()]+"  min-height: 44px;\n"+s[m.end():]; open('src/features/problems/pictures.module.css','w',encoding='utf8',newline='\n').write(s)
p='src/app/App.test.tsx'; s=open(p,encoding='utf8').read()
s=s.replace("""const chooseFile = (content: string, name = 'mine.json') => {
  const input = document.querySelector<HTMLInputElement>('input[type=file]')
  if (!input) throw new Error('No file input')
  fireEvent.change(""","""/** Opens the company menu, as a visitor would, and picks a file there. */
const chooseFile = async (content: string, name = 'mine.json') => {
  await userEvent.click(screen.getByRole('button', { name: 'Company menu' }))
  const input = within(screen.getByRole('banner')).getByLabelText('Filings file (JSON)')
  fireEvent.change(""").replace("    chooseFile(","    await chooseFile(")
open(p,'w',encoding='utf8',newline='\n').write(s)
p=r'C:/Users/arjun/AppData/Local/Temp/claude/s/190650357906/scratchpad/shots/audit3.cjs'
s=open(p,encoding='utf8').read()
s=s.replace("await(await g.$('input[type=file]')).uploadFile(file)","await g.click('button[aria-label=\"Company menu\"]');await(await g.$('header input[type=file]')).uploadFile(file)")
s=s.replace("if(path)await g.evaluate(q=>document.querySelector(`nav a[href=\"/${q}\"]`).click(),path)","if(path)await g.evaluate(q=>document.querySelector(`nav a[href=\"/${q}\"]`).click(),path)")
open(p,'w',encoding='utf8').write(s)
E
sed -n '/\.switch {/,/}/p' src/features/problems/pictures.module.css
(npx tsc --noEmit -p . | head; npx eslint . | tail -4) & (npx vitest run 2>&1 | sed 's/\x1b\[[0-9;]*m//g' | grep -E "×|FAIL|Error:|Tests|Unable|Duration" | cut -c1-260 | head -30) & (bash $S/keycheck.sh "$S/dist-k" 2>&1 | grep -E "^key|server|rror") & wait
cd $S/shots; node audit3.cjs 2>&1 | cut -c1-520 | sort | uniq | awk '/^OK/{n++;next}{print}END{print n" OK"}'
description: Fix text sizes, phone buttons and the test's file picker, then rerun every check and the audit
timeout: 170000
```

</details>

<details><summary>Bash: Fix the switch and test query, then run the tests and a keyboard walk-through</summary>

```
command: cd C:/dev/filesure; S=C:/Users/arjun/AppData/Local/Temp/claude/s/190650357906/scratchpad
python - <<'E'
p='src/features/problems/pictures.module.css'; s=open(p,encoding='utf8').read()
s=s.replace(".switch {\n  min-height: 44px;\n",".switch {\n").replace("  gap: 10px;\n  min-height: 40px;\n  margin-top: var(--s4);","  gap: 10px;\n  min-height: 44px;\n  margin-top: var(--s4);"); open(p,'w',encoding='utf8',newline='\n').write(s)
p='src/app/App.test.tsx'; s=open(p,encoding='utf8').read()
s=s.replace("  await userEvent.click(screen.getByRole('button', { name: 'Company menu' }))\n  const input = within(screen.getByRole('banner')).getByLabelText('Filings file (JSON)')\n","  const menu = screen.getByRole('button', { name: 'Company menu' })\n  await userEvent.click(menu)\n  const input = within(menu.parentElement as HTMLElement).getByLabelText('Filings file (JSON)')\n"); open(p,'w',encoding='utf8',newline='\n').write(s)
E
cat > $S/shots/keys3.cjs <<'E'
const p=require('puppeteer-core'),fs=require('fs');const exe=['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','C:/Program Files/Google/Chrome/Application/chrome.exe'].find(f=>fs.existsSync(f));
(async()=>{const b=await p.launch({executablePath:exe,headless:true});const g=await b.newPage();await g.setViewport({width:1440,height:900});await g.goto('http://localhost:4181/',{waitUntil:'load'});await g.waitForSelector('main svg [role=button]');await new Promise(r=>setTimeout(r,900));
const who=()=>g.evaluate(()=>{const e=document.activeElement,s=getComputedStyle(e);const hit=e.querySelector?.('.hit,[class*=hit]');return (e.getAttribute('aria-label')||e.textContent||e.tagName).trim().slice(0,46)+(s.outlineStyle!=='none'||(hit&&getComputedStyle(hit).stroke!=='none')||s.boxShadow!=='none'||getComputedStyle(e.parentElement).boxShadow!=='none'?'':' [NO RING]')});
const seen=[];for(let i=0;i<48;i++){await g.keyboard.press('Tab');seen.push(await who())}console.log(seen.join(' > '));
const t=async(n,f)=>console.log((await f())?'PASS':'FAIL',n);const w=ms=>new Promise(r=>setTimeout(r,ms));
await t('Enter on a year opens its story, Escape closes and focus returns',async()=>{await g.focus('main svg [role=button]');await g.keyboard.press('Enter');await w(500);const o=await g.$eval('dialog',d=>d.open);await g.keyboard.press('Escape');await w(500);return o&&!(await g.$eval('dialog',d=>d.open))&&/2016-17/.test(await who())});
await t('alerts popup opens and Escape returns focus',async()=>{await g.focus('button[aria-label^=Alerts]');await g.keyboard.press('Enter');await w(100);const o=await g.$eval('button[aria-label^=Alerts]',e=>e.ariaExpanded);await g.keyboard.press('Tab');await g.keyboard.press('Escape');return o==='true'&&/Alerts/.test(await who())});
await t('search with arrows and Enter goes to a filing',async()=>{await g.focus('input[role=combobox]');await g.keyboard.type('S1190');await g.keyboard.press('ArrowDown');await g.keyboard.press('ArrowUp');await g.keyboard.press('Enter');await w(500);return g.url().includes('/filings')});
await t('drawer opens focused in the box, Escape returns focus',async()=>{await g.focus('button[aria-controls=chat]');await g.keyboard.press('Enter');await w(700);const a=await g.evaluate(()=>document.activeElement.tagName);await g.keyboard.press('Escape');await w(200);return a==='TEXTAREA'&&/Ask FileSure/.test(await who())});
await t('year picker changes the page',async()=>{await g.goto('http://localhost:4181/revenue');await g.waitForSelector('header select');await g.select('header select','2019');await w(300);return /₹22\.6/.test(await g.$eval('main',e=>e.innerText))});
await g.setViewport({width:390,height:844,isMobile:true,hasTouch:true});await t('phone menu: opens, closes with Escape, focus returns',async()=>{await g.focus('button[aria-label="Open the menu"]');await g.keyboard.press('Enter');await w(400);const a=await who();await g.keyboard.press('Escape');await w(300);return /Close/.test(a)&&/Open the menu/.test(await who())});
const drawn=await g.goto('http://localhost:4181/').then(()=>w(1500)).then(()=>g.evaluate(()=>[...document.querySelectorAll('a,button')].filter(e=>e.checkVisibility()&&!(e.ariaLabel||e.textContent.trim())).length));console.log('controls without a name:',drawn);await b.close()})()
E
sed -n 1,40p $S/shots/abn.cjs | cut -c1-1500; ls $S/v $S/clone | head
(npx vitest run 2>&1 | sed 's/\x1b\[[0-9;]*m//g' | grep -E "×|FAIL|Error:|Tests|Unable|Duration" | cut -c1-260 | head -20) & (cd $S/shots; node keys3.cjs) & wait
description: Fix the switch and test query, then run the tests and a keyboard walk-through
timeout: 90000
```

</details>

<details><summary>Bash: Tile the odd-file screenshots</summary>

```
command: cd C:/Users/arjun/AppData/Local/Temp/claude/s/190650357906/scratchpad; python - <<'E'
from PIL import Image
import os
n=['long-home-1440','one-home-1440','noacc-home-1440','long-revenue-390','one-revenue-390','one-insights-390','long-home-390','noacc-cash-flow-390','one-balance-sheet-390']
ims=[Image.open(f'shots/sc-{x}.png').convert('RGB') for x in n if os.path.exists(f'shots/sc-{x}.png')]
W=sum(i.width+16 for i in ims); s=Image.new('RGB',(W,900),(110,110,110)); x=0
for i in ims: s.paste(i,(x,0)); x+=i.width+16
s1=s.crop((0,0,3*1456,900)); s1.thumbnail((2600,900)); s1.save('odd1.png'); s2=s.crop((3*1456,0,W,900)); s2.save('odd2.png'); print(s2.size)
E
description: Tile the odd-file screenshots
```

</details>

<details><summary>Bash: Run the keyboard checks</summary>

```
command: cd C:/Users/arjun/AppData/Local/Temp/claude/s/190650357906/scratchpad/shots
sed -i "s/await g.focus('main svg \[role=button\]')/await g.evaluate(()=>document.querySelector('main svg [role=button]').focus())/" keys3.cjs
sed "s/button\[data-kind\]:nth-of-type(7)/button[data-kind]:nth-of-type(7), main svg [role=button]/" abn.cjs > abn3.cjs
node keys3.cjs | tail -8
ls ../clone/dist ../dist-k/assets | head -60; du -ck ../dist-k/assets/*.js | tail -1
description: Run the keyboard checks
timeout: 60000
```

</details>

<details><summary>Bash: Compare load speed with the published version, one width at a time</summary>

```
command: sleep 14; cd C:/Users/arjun/AppData/Local/Temp/claude/s/190650357906/scratchpad/shots; (N=5 node abn3.cjs 1440 ../clone/dist ../dist-k); (N=5 node abn3.cjs 390 ../clone/dist ../dist-k)
description: Compare load speed with the published version, one width at a time
timeout: 140000
```

</details>

<details><summary>Read: C:/Users/arjun/AppData/Local/Temp/claude/s/190650357906/scratchpad/odd1.png</summary>

```
file_path: C:/Users/arjun/AppData/Local/Temp/claude/s/190650357906/scratchpad/odd1.png
```

</details>

<details><summary>Read: C:/Users/arjun/AppData/Local/Temp/claude/s/190650357906/scratchpad/odd2.png</summary>

```
file_path: C:/Users/arjun/AppData/Local/Temp/claude/s/190650357906/scratchpad/odd2.png
```

</details>

<details><summary>Bash: Trace focus in the drawer and the phone menu, and find count wording</summary>

```
command: cd C:/dev/filesure; S=C:/Users/arjun/AppData/Local/Temp/claude/s/190650357906/scratchpad
cat > $S/shots/k4.cjs <<'E'
const p=require('puppeteer-core'),fs=require('fs');const exe=['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','C:/Program Files/Google/Chrome/Application/chrome.exe'].find(f=>fs.existsSync(f));
(async()=>{const b=await p.launch({executablePath:exe,headless:true});const w=ms=>new Promise(r=>setTimeout(r,ms));const g=await b.newPage();const who=()=>g.evaluate(()=>{const e=document.activeElement;return e.tagName+' '+(e.ariaLabel||e.textContent.slice(0,30))});
await g.setViewport({width:1440,height:900});await g.goto('http://localhost:4181/filings',{waitUntil:'load'});await w(1200);await g.focus('button[aria-controls=chat]');await g.keyboard.press('Enter');for(const t of[100,400,800]){await w(t);console.log('open+',t,await who())}await g.keyboard.press('Escape');await w(200);console.log('esc',await who());await w(500);console.log('esc later',await who());
await g.setViewport({width:390,height:844,isMobile:true,hasTouch:true});await g.goto('http://localhost:4181/',{waitUntil:'load'});await w(1200);await g.focus('button[aria-label="Open the menu"]');console.log('focus',await who());await g.keyboard.press('Enter');for(const t of[50,400]){await w(t);console.log('menu',await who())}await g.keyboard.press('Escape');await w(300);console.log('closed',await who());await b.close()})()
E
node $S/shots/k4.cjs; sed -n 120,220p src/app/Frame.module.css; grep -n "yearPickers\|Pickers" src/app/Header.tsx; grep -n "\.length} records\|filings\`\|} filings" -r src --include=*.tsx --include=*.ts | grep -v test
description: Trace focus in the drawer and the phone menu, and find count wording
timeout: 60000
```

</details>

<details><summary>Bash: Look at the shared transition rules</summary>

```
command: cd C:/dev/filesure; grep -n "transition" -B6 -A3 src/app/global.css src/app/tokens.css | head -60; cat src/shared/ui/plural* 2>/dev/null; grep -rn "function plural\|countWord\|=== 1 ?" src --include=*.ts* | head
description: Look at the shared transition rules
```

</details>

> *The chat got long here, so Claude Code summarised the earlier part for itself and carried on. That automatic summary is not shown.*

## Claude · 28 Dec 2026, 15:34

<details><summary>update_plan: I'm fixing what the checks found in the copper design, then retesting, saving it locally and sending you screenshots.</summary>

```
intro: I'm fixing what the checks found in the copper design, then retesting, saving it locally and sending you screenshots.
scope: continuation
items: [{"content": "Build the copper look on every page", "status": "completed"}, {"content": "Fix tablet, phone and text-size issues", "status": "completed"}, {"content": "Fix lost keyboard focus and wording", "status": "in_progress"}, {"content": "Speed up loading", "status": "pending"}, {"content": "Retest pages, keyboard and live AI", "status": "pending"}, {"content": "Update README and save locally", "status": "pending"}, {"content": "Compare with mockups, send screenshots", "status": "pending"}]
```

</details>

<details><summary>Bash: Read the frame, app and chat focus code</summary>

```
command: cd C:/dev/filesure; cat src/app/Frame.tsx src/app/App.tsx src/features/assistant/ChatButton.tsx; grep -n "focus\|Escape\|onClose\|useEffect" src/features/assistant/Chat.tsx; sed -n 1,66p src/app/Frame.module.css
description: Read the frame, app and chat focus code
```

</details>

<details><summary>Bash: Read how charts are loaded and drawn on the first page</summary>

```
command: cd C:/dev/filesure; cat src/shared/charts/index.tsx src/shared/charts/RevenueChart.tsx src/shared/charts/theme.tsx; grep -n "Chart\|Sparks\|lazy\|Suspense\|minHeight\|height" src/features/overview/Overview.tsx src/shared/ui/Kit.tsx | head -60; cat src/shared/charts/Sparks.tsx
description: Read how charts are loaded and drawn on the first page
```

</details>

<details><summary>Bash: Find why focus is lost and which tasks slow the first load</summary>

```
command: cd C:/dev/filesure; S=C:/Users/arjun/AppData/Local/Temp/claude/s/190650357906/scratchpad
grep -n "\.dock" -A22 src/features/assistant/Chat.module.css | head -60; grep -n "visibility\|transition" -r src --include=*.css | head -40
cat > $S/shots/dbg.cjs <<'E'
const p=require('puppeteer-core'),fs=require('fs');const exe=['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','C:/Program Files/Google/Chrome/Application/chrome.exe'].find(f=>fs.existsSync(f));const w=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const b=await p.launch({executablePath:exe,headless:true});
{const g=await b.newPage();await g.setViewport({width:390,height:844,isMobile:true,hasTouch:true});await g.goto('http://localhost:4181/',{waitUntil:'load'});await w(1200);await g.focus('button[aria-label="Open the menu"]');await g.keyboard.press('Enter');await w(400);
console.log(await g.evaluate(()=>{const s=document.querySelector('[data-menu]'),d=s.children[1],x=d.querySelector('button');const r={menu:s.dataset.menu,side:getComputedStyle(d).visibility,btn:getComputedStyle(x).visibility+getComputedStyle(x).display,tr:getComputedStyle(x).transition};x.focus();r.after=document.activeElement.ariaLabel;return JSON.stringify(r)}));await g.close()}
for(const wd of[1440,390]){const g=await b.newPage(),c=await g.createCDPSession();await g.setViewport({width:wd,height:900,deviceScaleFactor:1.5,isMobile:wd<500,hasTouch:wd<500});await c.send('Emulation.setCPUThrottlingRate',{rate:4});
await g.evaluateOnNewDocument(()=>{window.m={t:[],s:[],l:[]};const o=(t,f)=>new PerformanceObserver(q=>q.getEntries().forEach(f)).observe({type:t,buffered:true});o('longtask',e=>m.t.push([Math.round(e.startTime),Math.round(e.duration)]));o('largest-contentful-paint',e=>m.l.push([Math.round(e.startTime),(e.element?.textContent||'').slice(0,40)]));o('layout-shift',e=>m.s.push([Math.round(e.startTime),e.value.toFixed(3),...e.sources.map(s=>(s.node?.className||s.node?.nodeName||'')+' '+(s.node?.textContent||'').slice(0,20)+' y'+s.previousRect.y+'>'+s.currentRect.y+' h'+s.previousRect.height+'>'+s.currentRect.height)]))});
await g.goto('http://localhost:4181/',{waitUntil:'load'});await w(2200);console.log(wd,JSON.stringify(await g.evaluate(()=>m),null,0));await g.close()}
await b.close()})()
E
node $S/shots/dbg.cjs
description: Find why focus is lost and which tasks slow the first load
timeout: 60000
```

</details>

<details><summary>Bash: Read the page shell, profit chart, header and old bundle sizes</summary>

```
command: cd C:/dev/filesure; cat index.html; grep -rn "filings.json" src vite.config.ts | grep -v test; grep -rn "transitionend\|onTransitionEnd\|onAnimationEnd" src; cat src/shared/charts/ProfitChart.tsx; grep -n "ResponsiveContainer\|<Frame" -r src/shared/charts; grep -n "YearPickers" -B3 -A34 src/app/Header.tsx | sed -n 1,75p; sed -n 165,235p src/app/Header.tsx; cat src/shared/charts/charts.module.css | sed -n 1,30p; sed -n 60,75p src/main.tsx 2>/dev/null; cat src/main.tsx; git show main:package.json | grep -A12 '"dependencies"'; grep -A14 '"dependencies"' package.json; ls -la C:/Users/arjun/AppData/Local/Temp/claude/s/190650357906/scratchpad/clone/dist/assets | grep "js"
description: Read the page shell, profit chart, header and old bundle sizes
```

</details>

<details><summary>Bash: Draw charts only when near the screen, fix focus and the count wording</summary>

```
command: cd C:/dev/filesure
cat > src/shared/charts/index.tsx <<'E'
import { lazy, Suspense, useEffect, useRef, useState, type ComponentProps, type ReactNode } from 'react'
import { StartWidth } from './startWidth'

/** The chart library is large, so it loads after the page's words, and only for charts near the screen. */
const LazyRevenue = lazy(() => import('./RevenueChart'))
const LazyProfit = lazy(() => import('./ProfitChart'))
const LazyBridge = lazy(() => import('./Bridge'))
const LazyDonut = lazy(() => import('./Donut'))
const LazyStack = lazy(() => import('./StackChart'))
const LazyRadar = lazy(() => import('./YearRadar'))

/** Browsers without this feature, and tests, draw every chart straight away. */
const canWatch = typeof IntersectionObserver !== 'undefined'

/** Keeps a chart's space until it is needed. The space also gives the chart its width, so it is drawn once, not twice. */
function Hold({ height, width, fill = false, children }: { height: string; width?: string; fill?: boolean; children: ReactNode }) {
  const space = useRef<HTMLDivElement>(null)
  const [near, setNear] = useState<{ width: number | null } | null>(canWatch ? null : { width: null })

  useEffect(() => {
    if (!space.current || near) return
    const watch = new IntersectionObserver(
      (entries) => {
        const seen = entries.find((entry) => entry.isIntersecting)
        if (seen) setNear({ width: seen.boundingClientRect.width })
      },
      { rootMargin: '300px' },
    )
    watch.observe(space.current)
    const all = () => setNear({ width: null })
    window.addEventListener('beforeprint', all)
    return () => {
      watch.disconnect()
      window.removeEventListener('beforeprint', all)
    }
  }, [near])

  const empty = <div ref={space} style={fill ? { flex: 1, minHeight: height } : { height, width, flex: 'none' }} role="status" aria-label="Drawing the chart" />
  if (!near) return empty
  return (
    <StartWidth.Provider value={near.width}>
      <Suspense fallback={empty}>{children}</Suspense>
    </StartWidth.Provider>
  )
}

export const RevenueChart = (props: ComponentProps<typeof LazyRevenue>) => <Hold height={props.height ?? '20rem'} fill={props.fill}><LazyRevenue {...props} /></Hold>
export const ProfitChart = (props: ComponentProps<typeof LazyProfit>) => <Hold height={`calc(${props.height ?? '11rem'} + ${props.marginHeight ?? '6.25rem'} + 1.9rem)`}><LazyProfit {...props} /></Hold>
export const Bridge = (props: ComponentProps<typeof LazyBridge>) => <Hold height={props.height ?? '20rem'}><LazyBridge {...props} /></Hold>
export const Donut = (props: ComponentProps<typeof LazyDonut>) => <Hold height={props.size ?? '9.5rem'} width={props.size ?? '9.5rem'}><LazyDonut {...props} /></Hold>
export const StackChart = (props: ComponentProps<typeof LazyStack>) => <Hold height="21rem"><LazyStack {...props} /></Hold>
export const YearRadar = (props: ComponentProps<typeof LazyRadar>) => <Hold height="18.5rem"><LazyRadar {...props} /></Hold>
E
cat > src/shared/charts/startWidth.ts <<'E'
import { createContext, useContext } from 'react'

/** The width measured before a chart is drawn, or null when it is not known. */
export const StartWidth = createContext<number | null>(null)

/** The size a chart is first drawn at. */
export const useStart = (width: number, height: number) => ({ width: useContext(StartWidth) ?? width, height })
E
python - <<'E'
import re
def sub(p,pairs):
    s=open(p,encoding='utf8').read()
    for a,b in pairs:
        assert a in s,(p,a); s=s.replace(a,b,1)
    open(p,'w',encoding='utf8',newline='\n').write(s)
C='src/shared/charts/'
sub(C+'theme.tsx',[("import { useState, type ReactNode } from 'react'\nimport styles from './charts.module.css'","import { useContext, useState, type ReactNode } from 'react'\nimport styles from './charts.module.css'\nimport { StartWidth } from './startWidth'"),("useState(640)","useState(useContext(StartWidth) ?? 640)")])
sub(C+'RevenueChart.tsx',[("initialDimension={{ width: 640, height: 320 }}","initialDimension={start}"),("  const { tight, onResize","  const start = useStart(640, parseFloat(height) * 16)\n  const { tight, onResize"),("import { Block,","import { useStart } from './startWidth'\nimport { Block,")])
sub(C+'ProfitChart.tsx',[("initialDimension={{ width: 420, height: 176 }}","initialDimension={start}"),("initialDimension={{ width: 420, height: 100 }}","initialDimension={{ ...start, height: parseFloat(marginHeight) * 16 }}"),("  const { onResize","  const start = useStart(420, parseFloat(height) * 16)\n  const { onResize"),("import { COLOR,","import { useStart } from './startWidth'\nimport { COLOR,")])
sub(C+'Bridge.tsx',[("initialDimension={{ width: 640, height: 320 }}","initialDimension={start}")])
sub(C+'StackChart.tsx',[("initialDimension={{ width: 640, height: 300 }}","initialDimension={start}"),("  const { tight, onResize","  const start = useStart(640, parseFloat(height) * 16)\n  const { tight, onResize")])
sub(C+'YearRadar.tsx',[("initialDimension={{ width: 420, height: 270 }}","initialDimension={start}")])
sub('src/app/App.tsx',[("import { preloadCharts } from '../shared/charts'\n",""),("preloadCharts()\n","")])
s=open('src/app/global.css',encoding='utf8').read()
s=s.replace("    transition-duration: 0.01ms !important;","    /* Not a tiny duration: that would keep a menu hidden at the moment it should take the focus. */\n    transition: none !important;")
open('src/app/global.css','w',encoding='utf8',newline='\n').write(s)
sub('src/app/Header.tsx',[("· {company.filings.length} filings","· {company.filings.length} {company.filings.length === 1 ? 'filing' : 'filings'}"),
("      <Popup label=\"Company menu\"","      {!analysis && loading && FOLLOWS_YEAR.includes(pathname) && <div className={styles.pickers} data-wait aria-hidden />}\n      <Popup label=\"Company menu\"")])
sub('src/features/assistant/Chat.tsx',[("· {filings.length} filings","· {filings.length} {filings.length === 1 ? 'filing' : 'filings'}")])
sub('src/features/overview/Overview.tsx',[("All {entries.length} records","{entries.length === 1 ? 'See the record' : `All ${entries.length} records`}")])
E
sed -n 40,60p src/shared/charts/Bridge.tsx; sed -n 1,24p src/shared/charts/YearRadar.tsx; sed -n 25,50p src/shared/charts/StackChart.tsx; sed -n 124,164p src/app/Header.tsx; grep -n "pickers" -A16 src/app/Header.module.css; grep -n "value}" src/shared/charts/RevenueChart.tsx; cat src/shared/charts/Donut.tsx | head -30; grep -n "\.value" -A12 src/shared/charts/charts.module.css
description: Draw charts only when near the screen, fix focus and the count wording
```

</details>

<details><summary>Bash: Finish the chart and header changes, then run types, lint, tests, build and a load trace</summary>

```
command: cd C:/dev/filesure; S=C:/Users/arjun/AppData/Local/Temp/claude/s/190650357906/scratchpad
python - <<'E'
def sub(p,pairs):
    s=open(p,encoding='utf8').read()
    for a,b in pairs:
        assert a in s,(p,a); s=s.replace(a,b,1)
    open(p,'w',encoding='utf8',newline='\n').write(s)
C='src/shared/charts/'
sub(C+'Bridge.tsx',[("  return (\n    <Frame height={height}","  return (\n    <Frame height={height}")])
s=open(C+'Bridge.tsx',encoding='utf8').read()
i=s.index("  const draw") if "  const draw" in s else -1
assert i>0; s=s[:i]+"  const start = useStart(640, parseFloat(height) * 16)\n"+s[i:]
s=s.replace("} from './theme'","} from './theme'\nimport { useStart } from './startWidth'",1); open(C+'Bridge.tsx','w',encoding='utf8',newline='\n').write(s)
sub(C+'YearRadar.tsx',[("height?: string }) {\n","height?: string }) {\n  const start = useStart(420, parseFloat(height) * 16)\n"),("import { COLOR,","import { useStart } from './startWidth'\nimport { COLOR,")])
sub(C+'StackChart.tsx',[("} from './theme'","} from './theme'\nimport { useStart } from './startWidth'")])
sub(C+'theme.tsx',[("  return { tight, onResize","  /** On the narrowest charts only every other figure fits, counted from the one that matters most. */\n  const fits = (index: number, from: number) => width / count >= 32 || (index - from) % 2 === 0\n  return { tight, fits, onResize")])
sub(C+'RevenueChart.tsx',[("const { tight, onResize","const { tight, fits, onResize"),("        <text className={styles.value} data-now={payload?.point.year === current} x={cx} y={cy - 13} aria-hidden>\n          {inUnit(revenue, unit)}\n        </text>","        {fits(index, currentAt) && (\n          <text className={styles.value} data-now={index === currentAt} x={cx} y={cy - 13} aria-hidden>\n            {inUnit(revenue, unit)}\n          </text>\n        )}"),("  const ticks = ","  const currentAt = rows.findIndex((row) => row.point.year === current)\n  const ticks = ")])
sub(C+'ProfitChart.tsx',[("const { onResize","const { fits, onResize"),("        <text className={styles.value} data-loss={loss} x={cx} y={loss ? cy + 18 : cy - 10} textAnchor=\"middle\">\n          {inUnit(value, unit)}\n        </text>","        {fits(index, last) && (\n          <text className={styles.value} data-loss={loss} x={cx} y={loss ? cy + 18 : cy - 10} textAnchor=\"middle\">\n            {inUnit(value, unit)}\n          </text>\n        )}")])
sub('src/app/Header.tsx',[("const { fileName, loadSample } = useCompany()","const { view, fileName, loadSample } = useCompany()"),("!analysis && loading &&","view.status === 'loading' &&")])
s=open('src/app/Header.module.css',encoding='utf8').read()
s=s.replace(".popup {\n  position: relative;","/* Keeps the second row of a narrow header while the filings load, so the page does not jump. */\n.pickers[data-wait] {\n  display: none;\n}\n.popup {\n  position: relative;",1)
s=s.replace("  .pickers {\n    order: 6;\n  }\n","  .pickers {\n    order: 6;\n  }\n  .pickers[data-wait] {\n    display: block;\n    flex: 1 0 100%;\n    height: 50px;\n  }\n",1)
open('src/app/Header.module.css','w',encoding='utf8',newline='\n').write(s)
E
(npx tsc --noEmit -p . | head; npx eslint . | tail -8) & (npx vitest run 2>&1 | sed 's/\x1b\[[0-9;]*m//g' | grep -E "×|FAIL|Error:|Tests|Duration" | cut -c1-240 | head -20) & (bash $S/keycheck.sh "$S/dist-k" 2>&1 | grep -E "^key|server|rror|index") & wait
node $S/shots/dbg.cjs
description: Finish the chart and header changes, then run types, lint, tests, build and a load trace
timeout: 120000
```

</details>

<details><summary>Bash: Compare load speed with the published version, then walk through with the keyboard</summary>

```
command: cd C:/dev/filesure; sed -i 's/+ 1.9rem)/+ 2.375rem)/' src/shared/charts/index.tsx; cd C:/Users/arjun/AppData/Local/Temp/claude/s/190650357906/scratchpad/shots
sed -i "s/await g.focus('button\[aria-controls=chat\]');await g.keyboard.press('Enter');await w(700)/await g.focus('button[aria-controls=chat]');await g.keyboard.press('Enter');await g.waitForSelector('#chat textarea');await w(500)/" keys3.cjs
N=3 node abn3.cjs 1440 ../clone/dist ../dist-k; N=3 node abn3.cjs 390 ../clone/dist ../dist-k; node keys3.cjs | tail -7
description: Compare load speed with the published version, then walk through with the keyboard
timeout: 110000
```

</details>

<details><summary>Bash: Check how my screenshot scripts are called</summary>

```
command: cd C:/Users/arjun/AppData/Local/Temp/claude/s/190650357906/scratchpad/shots; cat cop.cjs | head -30 | cut -c1-900; echo ----; cut -c1-1800 chat.cjs | head -40; curl -s -o /dev/null -w "%{http_code}\n" localhost:5173/
description: Check how my screenshot scripts are called
```

</details>

<details><summary>update_plan: </summary>

```
done: [3, 4]
start: 5
```

</details>

<details><summary>Bash: Ask the live AI the comparison alone, then shoot tablet, phone and insights views</summary>

```
command: cd C:/Users/arjun/AppData/Local/Temp/claude/s/190650357906/scratchpad/shots; node chat.cjs answer; (node cop.cjs 820 overview insights) ; node cop.cjs 390; node chat.cjs insights
python - <<'E'
from PIL import Image
n=['overview','revenue','balance','cash','insights','filings','quality','performance']
ims=[Image.open(f'k-{x}-390.png').convert('RGB') for x in n]
for t,g in (('A',ims[:4]),('B',ims[4:])):
    H=min(4600,max(i.height for i in g)); W=sum(i.width+30 for i in g); s=Image.new('RGB',(W,H),(110,110,110)); x=0
    for i in g: s.paste(i,(x,0)); x+=i.width+30
    s.thumbnail((1700,2400)); s.save(f'phone{t}.png'); print(s.size)
a=Image.open('k-overview-820.png').convert('RGB'); a.thumbnail((900,2000)); a.save('tab.png'); print(a.size)
E
description: Ask the live AI the comparison alone, then shoot tablet, phone and insights views
timeout: 150000
```

</details>

The live comparison works on its own. It only cites the 2024-25 filing though, even though it also shows 2022-23 figures, so I'll look at that. First, the screenshots.

<details><summary>Read: C:/Users/arjun/AppData/Local/Temp/claude/s/190650357906/scratchpad/shots/tab.png</summary>

```
file_path: C:/Users/arjun/AppData/Local/Temp/claude/s/190650357906/scratchpad/shots/tab.png
```

</details>

<details><summary>Read: C:/Users/arjun/AppData/Local/Temp/claude/s/190650357906/scratchpad/shots/phoneA.png</summary>

```
file_path: C:/Users/arjun/AppData/Local/Temp/claude/s/190650357906/scratchpad/shots/phoneA.png
```

</details>

<details><summary>Read: C:/Users/arjun/AppData/Local/Temp/claude/s/190650357906/scratchpad/shots/phoneB.png</summary>

```
file_path: C:/Users/arjun/AppData/Local/Temp/claude/s/190650357906/scratchpad/shots/phoneB.png
```

</details>

<details><summary>Bash: See how an answer picks its cited filings</summary>

```
command: cd C:/dev/filesure; grep -n "source" src/narrative/facts.ts | head -40; grep -n "citedBy\|Citations" -A16 src/features/assistant/AnswerView.tsx | head -60
description: See how an answer picks its cited filings
```

</details>

<details><summary>Bash: Check that every chart is really drawn on both servers after scrolling</summary>

```
command: cd C:/Users/arjun/AppData/Local/Temp/claude/s/190650357906/scratchpad/shots; cat > blank.cjs <<'E'
const p=require('puppeteer-core'),fs=require('fs');const exe=['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','C:/Program Files/Google/Chrome/Application/chrome.exe'].find(f=>fs.existsSync(f));const w=t=>new Promise(r=>setTimeout(r,t));
(async()=>{const b=await p.launch({executablePath:exe,headless:true});for(const port of (process.argv[2]||'4181,5173').split(','))for(const wd of[1440,390])for(const u of['/','/revenue','/balance-sheet','/cash-flow','/insights']){const g=await b.newPage();const e=[];g.on('pageerror',x=>e.push(String(x).slice(0,150)));g.on('console',m=>m.type()==='error'&&e.push(m.text().slice(0,150)));await g.setViewport({width:wd,height:844,isMobile:wd<500,hasTouch:wd<500});await g.goto(`http://localhost:${port}${u}`,{waitUntil:'load'});await g.waitForSelector('main h1');
const st=()=>g.evaluate(()=>({wait:document.querySelectorAll('[aria-label="Drawing the chart"]').length,svg:document.querySelectorAll('main .recharts-surface').length,empty:[...document.querySelectorAll('main .recharts-surface')].filter(s=>s.querySelectorAll('path,text').length<5).length}));
await w(700);const a=await st();const H=await g.evaluate(()=>document.documentElement.scrollHeight);for(let y=0;y<H;y+=700){await g.evaluate(y=>scrollTo(0,y),y);await w(120)}await w(500);const c=await st();console.log(port,wd,u,JSON.stringify(a),'after scroll',JSON.stringify(c),e[0]||'');await g.close()}await b.close()})()
E
node blank.cjs
description: Check that every chart is really drawn on both servers after scrolling
timeout: 110000
```

</details>

<details><summary>Bash: Read the fact sources and reshoot the tablet pages</summary>

```
command: cd C:/dev/filesure; sed -n 8,135p src/narrative/facts.ts; grep -rn "\.source\b\|source:" src --include=*.ts --include=*.tsx | grep -v "^src/narrative/facts.ts\|^src/data"; sed -n 20,68p src/features/assistant/AnswerView.tsx; grep -n "narrow\|columns\|grid" src/shared/ui/kit.module.css | head -30; (cd C:/Users/arjun/AppData/Local/Temp/claude/s/190650357906/scratchpad/shots && node cop.cjs 820 overview revenue)
description: Read the fact sources and reshoot the tablet pages
timeout: 60000
```

</details>

<details><summary>Bash: Tile the tablet shots</summary>

```
command: cd C:/Users/arjun/AppData/Local/Temp/claude/s/190650357906/scratchpad/shots; sleep 1; python -c "
from PIL import Image
ims=[Image.open(f'k-{n}-820.png').convert('RGB') for n in ('overview','revenue')]
s=Image.new('RGB',(sum(i.width for i in ims)+30,1900),(110,110,110));x=0
for i in ims: s.paste(i,(x,0)); x+=i.width+30
s.save('tab.png');print(s.size)"
description: Tile the tablet shots
```

</details>

<details><summary>Read: C:/Users/arjun/AppData/Local/Temp/claude/s/190650357906/scratchpad/shots/tab.png</summary>

```
file_path: C:/Users/arjun/AppData/Local/Temp/claude/s/190650357906/scratchpad/shots/tab.png
```

</details>

The cold start wasn't the cause: the tablet Overview is blank again, so this fault is real under some condition. I'll reproduce it step by step.

<details><summary>Bash: Reproduce the blank charts with one tab and with several tabs open</summary>

```
command: cd C:/Users/arjun/AppData/Local/Temp/claude/s/190650357906/scratchpad/shots; cat > blank2.cjs <<'E'
const p=require('puppeteer-core'),fs=require('fs');const exe=['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','C:/Program Files/Google/Chrome/Application/chrome.exe'].find(f=>fs.existsSync(f));const w=t=>new Promise(r=>setTimeout(r,t));
(async()=>{const b=await p.launch({executablePath:exe,headless:true});
const run=async(port,wd,n)=>{const pages=[];for(let i=0;i<n;i++)pages.push((async()=>{const g=await b.newPage();const e=[];g.on('pageerror',x=>e.push(String(x).slice(0,200)));g.on('console',m=>['error','warn'].includes(m.type())&&e.push(m.text().slice(0,200)));await g.setViewport({width:wd,height:900,deviceScaleFactor:1.25});await g.goto(`http://localhost:${port}/`,{waitUntil:'load'});await g.waitForSelector('main h1');
const st=()=>g.evaluate(()=>document.visibilityState+' wait '+document.querySelectorAll('[aria-label="Drawing the chart"]').length+' svg '+document.querySelectorAll('main .recharts-surface').length+' h '+[...document.querySelectorAll('main .recharts-surface')].map(s=>s.getAttribute('width')+'x'+s.getAttribute('height')+':'+s.querySelectorAll('path,text').length));
const out=[];await w(1500);out.push(await st());const h=await g.evaluate(()=>document.documentElement.scrollHeight);await g.setViewport({width:wd,height:h,deviceScaleFactor:1.25});await w(600);out.push(await st());await g.bringToFront();await w(500);out.push('front: '+await st());console.log(port,wd,'tabs',n,out.join(' || '),e.join('|'));await g.close()})());await Promise.all(pages)};
await run(4181,820,1);await run(5173,820,1);await run(4181,820,3);await run(5173,820,3);await b.close()})()
E
node blank2.cjs
description: Reproduce the blank charts with one tab and with several tabs open
timeout: 60000
```

</details>

<details><summary>Bash: Let a comparison cite both filings, and read the card grid rules</summary>

```
command: cd C:/dev/filesure; sed -n 1,16p src/shared/ui/kit.module.css; sed -n 245,300p src/shared/ui/kit.module.css; grep -n "\.source\b\|source" src/features/insights/AiInsights.tsx src/features/assistant/*.test.ts* src/narrative/*.test.ts src/ai/*.ts | head; grep -n "TODO\|KpiRow" src/shared/ui/Kit.tsx
python - <<'E'
def sub(p,pairs):
    s=open(p,encoding='utf8').read()
    for a,b in pairs:
        assert a in s,(p,a); s=s.replace(a,b)
    open(p,'w',encoding='utf8',newline='\n').write(s)
sub('src/narrative/facts.ts',[
("  /** The filing it comes from, for a citation. Null when no single filing says it. */\n  source: { id: string; name: string } | null\n}","  /** The filings it comes from, for citations. A comparison of two years has two; a missing year has none. */\n  sources: Source[]\n}\n\nexport interface Source {\n  id: string\n  name: string\n}\n\nconst accountsOf = (record: YearRecord | undefined): Source[] => (record?.filing?.id ? [{ id: record.filing.id, name: `Accounts ${shortYear(record.label)}` }] : [])"),
("  const source = record.filing?.id ? { id: record.filing.id, name: `Accounts ${year}` } : null\n",""),
("(kind: string, label: string, figure: string | null, text: string) => facts.push({ id: `${kind}-${year}`, label, figure, text, href, source })","(kind: string, label: string, figure: string | null, text: string, sources = accountsOf(record)) => facts.push({ id: `${kind}-${year}`, label, figure, text, href, sources })"),
("size, `${word} in ${year} was ${size} than in ${from}.`)","size, `${word} in ${year} was ${size} than in ${from}.`, [...accountsOf(record), ...accountsOf(years.find((item) => item.label === comparison.from))])"),
("  let source: Fact['source'] = null\n","  let sources: Source[] = []\n"),
("    source = filing.id ? { id: filing.id, name: filing.form } : null","    sources = filing.id ? [{ id: filing.id, name: filing.form }] : []"),
("href: `/performance#year-${last}`, source }]","href: `/performance#year-${last}`, sources }]"),
("function sourceOf({ company }: Analysis, id: string | null | undefined): Fact['source'] {","function sourcesOf({ company }: Analysis, id: string | null | undefined): Source[] {"),
("  return filing?.id ? { id: filing.id, name: filing.form } : null","  return filing?.id ? [{ id: filing.id, name: filing.form }] : []"),
("source: sourceOf(analysis, finding.sources[0]?.filingId)","sources: sourcesOf(analysis, finding.sources[0]?.filingId)"),
("source: moment.filingId ? { id: moment.filingId, name: moment.form } : null","sources: moment.filingId ? [{ id: moment.filingId, name: moment.form }] : []")])
sub('src/features/assistant/AnswerView.tsx',[("cited.map((fact) => (fact.source ? [`${fact.source.id} · ${fact.source.name}`, `/filings?q=${encodeURIComponent(fact.source.id)}`] : [fact.label, fact.href]))","cited.flatMap((fact): [string, string][] => (fact.sources.length > 0 ? fact.sources.map(({ id, name }) => [`${id} · ${name}`, `/filings?q=${encodeURIComponent(id)}`]) : [[fact.label, fact.href]]))")])
sub('src/features/assistant/brief.ts',[("${fact.source ? ` (filing ${fact.source.id})` : ''}","${fact.sources.length > 0 ? ` (${fact.sources.length === 1 ? 'filing' : 'filings'} ${fact.sources.map(({ id }) => id).join(' and ')})` : ''}")])
E
npx tsc --noEmit -p . | head; grep -n "from:" src/data/analyze.ts src/data/growth.ts 2>/dev/null | head
description: Let a comparison cite both filings, and read the card grid rules
```

</details>

<details><summary>Bash: Even out the tablet cards and make my screenshot scripts use one tab</summary>

```
command: cd C:/dev/filesure; S=C:/Users/arjun/AppData/Local/Temp/claude/s/190650357906/scratchpad; sed -n 28,42p src/shared/ui/Kit.tsx; ls src/narrative/*.test.ts src/ai/*.test.ts
python - <<'E'
import re
p='src/shared/ui/kit.module.css'; s=open(p,encoding='utf8').read()
a="  .kpis {\n    grid-template-columns: repeat(auto-fit, minmax(14rem, 1fr));\n  }\n}\n"
assert a in s
s=s.replace(a,"""  .kpis {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  /* Five cards: three above two, with no empty corner. */
  .kpis[data-count='5'] {
    grid-template-columns: repeat(6, minmax(0, 1fr));
  }
  .kpis[data-count='5'] > * {
    grid-column: span 2;
  }
  .kpis[data-count='5'] > :nth-child(n + 4) {
    grid-column: span 3;
  }
}
@container page (max-width: 860px) {
  .grid[data-even] {
    grid-template-columns: minmax(0, 1fr);
  }
}
""")
s=s.replace("""@container page (max-width: 719px) {
  .grid[data-even] {
    grid-template-columns: minmax(0, 1fr);
  }
  .kpis {
    grid""","""@container page (max-width: 719px) {
  .kpis,
  .kpis[data-count='5'] {
    grid""")
s=s.replace("  .kpis > :last-child:nth-child(odd) {","  .kpis[data-count='5'] > :nth-child(n) {\n    grid-column: auto;\n  }\n  .kpis[data-count] > :last-child:nth-child(odd) {")
open(p,'w',encoding='utf8',newline='\n').write(s)
p='src/shared/ui/Kit.tsx'; s=open(p,encoding='utf8').read()
i=s.index("export const KpiRow"); j=s.index("className={styles.kpis}",i); s=s[:j]+"className={styles.kpis} data-count={count}"+s[j+len("className={styles.kpis}"):]; open(p,'w',encoding='utf8',newline='\n').write(s)
E
sed -n 28,42p src/shared/ui/Kit.tsx; grep -rln "buildFacts" src --include=*.test.*; grep -n "buildFacts" -B3 -A12 $(grep -rln "buildFacts" src --include=*.test.* | head -1) | head -40
sed -i 's/const g=await b.newPage();const errs/const g=await b.newPage();await g.bringToFront();const errs/; s/Promise.all(\[work(),work(),work()\])/work()/' $S/shots/cop.cjs; sed -i 's/Promise.all(\[work(),work(),work()\])/work()/' $S/shots/chat.cjs
description: Even out the tablet cards and make my screenshot scripts use one tab
```

</details>

<details><summary>Bash: Test the new citations with every check, and read the README</summary>

```
command: cd C:/dev/filesure; S=C:/Users/arjun/AppData/Local/Temp/claude/s/190650357906/scratchpad
cat > src/narrative/facts.test.ts <<'E'
import { describe, expect, it } from 'vitest'
import { analysisOf, realJson } from '../test/helpers'
import { buildFacts } from './facts'

const facts = buildFacts(analysisOf(realJson))
const cites = (id: string) => facts.find((fact) => fact.id === id)?.sources.map((source) => source.id)

describe('the filings a fact cites', () => {
  it('names one filing for a figure of one year', () => {
    expect(cites('sales-2024-25')).toEqual(['S1266'])
  })
  it('names both filings when two years are compared', () => {
    expect(cites('sales-change-2024-25')).toEqual(['S1266', 'S1204'])
    expect(cites('profit-change-2024-25')).toEqual(['S1266', 'S1204'])
  })
  it('names none for a year with no accounts', () => {
    expect(cites('missing-2020-21')).toEqual([])
  })
})
E
(npx tsc --noEmit -p . | head; npx eslint . | tail -8) & (npx vitest run 2>&1 | sed 's/\x1b\[[0-9;]*m//g' | grep -E "×|FAIL|Error:|Expected|Received|Tests|Duration" | cut -c1-240 | head -20) & (bash $S/keycheck.sh "$S/dist-k" 2>&1 | grep -E "^key|server|rror") & cat README.md; wait; ls docs
description: Test the new citations with every check, and read the README
timeout: 90000
```

</details>

<details><summary>Bash: Audit the new build again on every page, width and odd file</summary>

```
command: cd C:/Users/arjun/AppData/Local/Temp/claude/s/190650357906/scratchpad/shots; (node audit3.cjs 2>&1 | cut -c1-420 | sort -u | awk '/^OK/{n++;next}{print}END{print n" OK"}')
description: Audit the new build again on every page, width and odd file
timeout: 100000
```

</details>

<details><summary>Bash: Ask the comparison again and reshoot tablet and phone pages one at a time</summary>

```
command: cd C:/Users/arjun/AppData/Local/Temp/claude/s/190650357906/scratchpad/shots; node chat.cjs answer; node cop.cjs 820 overview revenue; node cop.cjs 390 overview revenue; python -c "
from PIL import Image
n=[('overview',820),('revenue',820),('overview',390),('revenue',390)]
ims=[Image.open(f'k-{a}-{b}.png').convert('RGB') for a,b in n]
s=Image.new('RGB',(sum(i.width for i in ims)+90,2900),(110,110,110));x=0
for i in ims: s.paste(i,(x,0)); x+=i.width+30
s.thumbnail((2000,2000)); s.save('tab.png');print(s.size)"
description: Ask the comparison again and reshoot tablet and phone pages one at a time
timeout: 80000
```

</details>

<details><summary>Read: C:/Users/arjun/AppData/Local/Temp/claude/s/190650357906/scratchpad/shots/tab.png</summary>

```
file_path: C:/Users/arjun/AppData/Local/Temp/claude/s/190650357906/scratchpad/shots/tab.png
```

</details>

Tablet and phone are now tidy, all 77 audited views pass, 143 of 143 tests pass, and the comparison cites both filings. Next I'll shoot the desktop pages and put each one beside its mockup.

<details><summary>update_plan: </summary>

```
done: [5]
start: 7
```

</details>

<details><summary>Bash: Shoot all desktop pages and the drawer, and place each beside its mockup</summary>

```
command: cd C:/Users/arjun/AppData/Local/Temp/claude/s/190650357906/scratchpad; ls kit/screens; (cd shots; node cop.cjs 1440; node chat.cjs loan insights phonechat) ; python - <<'E'
from PIL import Image
import glob
kit=sorted(glob.glob('kit/screens/0*_*.png')); print(kit,[Image.open(k).size for k in kit])
mine=['overview','revenue','balance','cash','insights']
for k,m in zip(kit,mine):
    a=Image.open(k).convert('RGB'); b=Image.open(f'shots/k-{m}-1440.png').convert('RGB')
    W=1000; a=a.resize((W,a.height*W//a.width),Image.LANCZOS); b=b.resize((W,b.height*W//b.width),Image.LANCZOS)
    s=Image.new('RGB',(2*W+20,max(a.height,b.height)),(110,110,110)); s.paste(a,(0,0)); s.paste(b,(W+20,0)); s.save(f'shots/beside-{m}.png'); print(m,s.size)
E
cd C:/dev/filesure; ls -la docs/screenshots; git ls-files docs; cat .gitignore | head -30
description: Shoot all desktop pages and the drawer, and place each beside its mockup
timeout: 120000
```

</details>

<details><summary>Bash: Cite every filing behind a problem, then test and ask the live AI again</summary>

```
command: cd C:/dev/filesure; python - <<'E'
def sub(p,pairs):
    s=open(p,encoding='utf8').read()
    for a,b in pairs:
        assert a in s,(p,a); s=s.replace(a,b)
    open(p,'w',encoding='utf8',newline='\n').write(s)
sub('src/narrative/facts.ts',[("""function sourcesOf({ company }: Analysis, id: string | null | undefined): Source[] {
  const filing = company.filings.find((item) => item.id !== null && item.id === id)
  return filing?.id ? [{ id: filing.id, name: filing.form }] : []
""","""/** Every filing a problem was found in, each named once. */
function sourcesOf({ company }: Analysis, ids: (string | null | undefined)[]): Source[] {
  return [...new Set(ids)].flatMap((id) => {
    const filing = company.filings.find((item) => item.id !== null && item.id === id)
    return filing?.id ? [{ id: filing.id, name: filing.form }] : []
  })
"""),("sourcesOf(analysis, finding.sources[0]?.filingId)","sourcesOf(analysis, finding.sources.map((source) => source.filingId))")])
sub('src/features/assistant/AnswerView.tsx',[("[...chips].slice(0, 6)","[...chips].slice(-MOST_CHIPS)"),("/** The filings behind a statement.","/** Enough for one filing a year in a long answer. If there are more, the newest are kept. */\nconst MOST_CHIPS = 10\n\n/** The filings behind a statement.")])
sub('src/narrative/facts.test.ts',[("  it('names none for","  it('names the loan and its repayment when their dates do not add up', () => {\n    const loan = facts.find((fact) => fact.id.startsWith('problem') && /paid back before/.test(fact.label))\n    expect(loan?.sources.map((source) => source.id).sort()).toEqual(['S1102', 'S1190'])\n  })\n  it('names none for")])
E
(npx tsc --noEmit -p . | head; npx eslint . | tail -5) & (npx vitest run 2>&1 | sed 's/\x1b\[[0-9;]*m//g' | grep -E "×|FAIL|Error:|Expected|Received|Tests|Duration|^ *[-+] " | cut -c1-240 | head -20) & wait
cd C:/Users/arjun/AppData/Local/Temp/claude/s/190650357906/scratchpad/shots; node chat.cjs loan phonechat | cut -c1-900
description: Cite every filing behind a problem, then test and ask the live AI again
timeout: 90000
```

</details>

<details><summary>Read: C:/Users/arjun/AppData/Local/Temp/claude/s/190650357906/scratchpad/shots/beside-overview.png</summary>

```
file_path: C:/Users/arjun/AppData/Local/Temp/claude/s/190650357906/scratchpad/shots/beside-overview.png
```

</details>

<details><summary>Read: C:/Users/arjun/AppData/Local/Temp/claude/s/190650357906/scratchpad/shots/beside-revenue.png</summary>

```
file_path: C:/Users/arjun/AppData/Local/Temp/claude/s/190650357906/scratchpad/shots/beside-revenue.png
```

</details>

<details><summary>Read: C:/Users/arjun/AppData/Local/Temp/claude/s/190650357906/scratchpad/shots/beside-balance.png</summary>

```
file_path: C:/Users/arjun/AppData/Local/Temp/claude/s/190650357906/scratchpad/shots/beside-balance.png
```

</details>

<details><summary>Read: C:/Users/arjun/AppData/Local/Temp/claude/s/190650357906/scratchpad/shots/beside-cash.png</summary>

```
file_path: C:/Users/arjun/AppData/Local/Temp/claude/s/190650357906/scratchpad/shots/beside-cash.png
```

</details>

<details><summary>Read: C:/Users/arjun/AppData/Local/Temp/claude/s/190650357906/scratchpad/shots/beside-insights.png</summary>

```
file_path: C:/Users/arjun/AppData/Local/Temp/claude/s/190650357906/scratchpad/shots/beside-insights.png
```

</details>

<details><summary>update_plan: </summary>

```
start: 6
```

</details>

<details><summary>Bash: Cite every year that an answer draws, and check types</summary>

```
command: cd C:/dev/filesure; S=C:/Users/arjun/AppData/Local/Temp/claude/s/190650357906/scratchpad
python - <<'E'
def sub(p,pairs):
    s=open(p,encoding='utf8').read()
    for a,b in pairs:
        assert a in s,(p,a[:60]); s=s.replace(a,b,1)
    open(p,'w',encoding='utf8',newline='\n').write(s)
sub('src/features/assistant/AnswerView.tsx',[
("""/** Drawn from our own figures. The AI only chooses which years and which kind of picture. */
function Picture({ answer, analysis, cited }: { answer: Answer; analysis: Analysis; cited: Fact[] }) {
  const { years } = analysis.company
""","""/** The years an answer draws as bars. The AI only chooses which years and which kind of picture. */
function yearsDrawn(answer: Answer, analysis: Analysis): YearRecord[] {
  const { years } = analysis.company
"""),
("  const shown = comparison ? [comparison.first, comparison.second] : answer.view === 'trend' ? (records.length >= 2 ? records : years).slice(-MOST_YEARS) : []\n","""  if (comparison) return [comparison.first, comparison.second]
  return answer.view === 'trend' ? (records.length >= 2 ? records : years).slice(-MOST_YEARS) : []
}

/** Drawn from our own figures, never by the AI. */
function Picture({ answer, shown, cited }: { answer: Answer; shown: YearRecord[]; cited: Fact[] }) {
"""),
("export const citedBy = (answer: Answer, facts: Fact[]): Fact[] => answer.factIds.flatMap((id) => facts.find((fact) => fact.id === id) ?? [])","""/** The facts the AI named, and the accounts of every year that is drawn. */
export function citedBy(answer: Answer, facts: Fact[], analysis: Analysis): Fact[] {
  const drawn = yearsDrawn(answer, analysis).map((record) => `${record.status === 'missing' ? 'missing' : 'sales'}-${shortYear(record.label)}`)
  return [...new Set([...answer.factIds, ...drawn])].flatMap((id) => facts.find((fact) => fact.id === id) ?? [])
}"""),
("citedBy(answer, facts)","citedBy(answer, facts, analysis)"),
("<Picture answer={answer} analysis={analysis} cited={cited} />","<Picture answer={answer} shown={yearsDrawn(answer, analysis)} cited={cited} />")])
E
grep -rn "citedBy(" src; grep -n "^import" src/features/assistant/AnswerView.tsx; npx tsc --noEmit -p . | head; git log --oneline | head -4; grep -n "vercel\|perDay\|PER_" server/handler.ts | head
description: Cite every year that an answer draws, and check types
```

</details>

<details><summary>Bash: See the two callers to update</summary>

```
command: cd C:/dev/filesure; S=C:/Users/arjun/AppData/Local/Temp/claude/s/190650357906/scratchpad
sed -n 1,30p src/features/assistant/brief.ts; sed -n 36,75p src/features/assistant/Chat.tsx; grep -n "briefFor\|pageFor\|exportBrief\|brief(" src -r
description: See the two callers to update
```

</details>

<details><summary>Bash: Update the README, then rerun types, lint, tests, build and key check</summary>

```
command: cd C:/dev/filesure; S=C:/Users/arjun/AppData/Local/Temp/claude/s/190650357906/scratchpad
sed -i 's/citedBy(reply.answer, facts)/citedBy(reply.answer, facts, analysis)/' src/features/assistant/brief.ts src/features/assistant/Chat.tsx
python - <<'E'
def sub(p,pairs):
    s=open(p,encoding='utf8').read()
    for a,b in pairs:
        assert a in s,(p,a[:60]); s=s.replace(a,b,1)
    open(p,'w',encoding='utf8',newline='\n').write(s)
s=open('README.md',encoding='utf8').read()
i,j=s.index('| Page | What it answers |'),s.index('## How it is built')
s=s[:i]+"""| Page | What it answers |
|---|---|
| Overview | How is the company doing, in one screen? |
| Financial Performance | What happened, one chapter per year. A second tab puts any two years side by side |
| Revenue & Profit | How much came in, what was left, and how that changed |
| Balance Sheet | What owners and lenders put in, and whether anything is still owed |
| Cash Flow | Money in from shares and loans, beside each year's profit or loss |
| Filing History | Every record, with search, filters and a table |
| Data Quality | What looks wrong, what we did, what you can do |
| AI Insights | Three things that stand out, and a place to ask |

**Ask FileSure** opens the analyst on every page. "Explain" sits beside the charts and problems. The two years at the top drive Overview, Revenue & Profit and AI Insights; the other pages always show every year.

"""+s[j:]
open('README.md','w',encoding='utf8',newline='\n').write(s)
sub('README.md',[
("how sales and profit moved","how revenue and profit moved"),
("You can open your own file with **Open a file**.","You can open your own file from the round company button at the top right."),
("4. Each answer is labelled as AI and links to the figures behind it.","4. Each answer is labelled as AI and links to the filings behind it."),
("- **Charts are SVG and CSS.** An earlier 3D version was slow, so it was replaced.\n","""- **Missing panels say so.** The file has no assets, EBITDA, segments, company number (CIN) or cash flow statement. Those lines read "Not reported" instead of an estimate.
- **Two scales are never mixed.** Revenue and profit each have their own chart, and the margin has its own strip.
- **Charts wait for the words.** Each chart loads as it nears the screen. On a slowed test computer the page is still 0.1 to 0.3 seconds slower than the earlier hand-drawn version.
"""),
("- **Fonts are hosted with the site.** Headings are Bricolage Grotesque. Body text is Plus Jakarta Sans because Hanken Grotesk, the first choice, has no ₹ sign.","- **Fonts are hosted with the site.** Inter for text, JetBrains Mono for filing numbers."),
("`lucide-react` (icons), two `@fontsource` packages (fonts).","`lucide-react` (icons), `recharts` (axes, tooltips and resizing for the charts), two `@fontsource` packages (fonts)."),
('"Costs" means sales minus profit','"Costs" means revenue minus profit'),
("rounded, such as ₹11.25 crore. Sums","rounded, such as ₹11.25 Cr (crore) or ₹54 L (lakh). Sums")])
E
(npx tsc --noEmit -p . | head; npx eslint . | tail -5) & (npx vitest run 2>&1 | sed 's/\x1b\[[0-9;]*m//g' | grep -E "×|FAIL|Error:|Tests|Duration" | cut -c1-240 | head -20) & (bash $S/keycheck.sh "$S/dist-k" 2>&1 | grep -E "^key|server|rror") & wait
grep -n "sales\|Sales\|Year by year\|Problems found" README.md
description: Update the README, then rerun types, lint, tests, build and key check
timeout: 90000
```

</details>

<details><summary>Bash: Final live check of the drawer, insights and hover card</summary>

```
command: cd C:/Users/arjun/AppData/Local/Temp/claude/s/190650357906/scratchpad/shots; node chat.cjs phonechat insights loan hover | cut -c1-900
description: Final live check of the drawer, insights and hover card
timeout: 90000
```

</details>

<details><summary>Bash: Audit the final build once more and tile the live AI views</summary>

```
command: cd C:/Users/arjun/AppData/Local/Temp/claude/s/190650357906/scratchpad/shots; node cop.cjs 1440 overview performance filings quality; node audit3.cjs 2>&1 | cut -c1-300 | sort -u | awk '/^OK/{n++;next}{print}END{print n" OK"}'; python -c "
from PIL import Image
a=[Image.open(f).convert('RGB') for f in ('d-loan.png','d-insights.png','d-phone.png')]
a=[i.resize((i.width*900//i.height,900)) for i in a]
s=Image.new('RGB',(sum(i.width for i in a)+40,900),(110,110,110));x=0
for i in a: s.paste(i,(x,0)); x+=i.width+20
s.save('last.png');print(s.size)"
description: Audit the final build once more and tile the live AI views
timeout: 110000
```

</details>

<details><summary>Read: C:/Users/arjun/AppData/Local/Temp/claude/s/190650357906/scratchpad/shots/last.png</summary>

```
file_path: C:/Users/arjun/AppData/Local/Temp/claude/s/190650357906/scratchpad/shots/last.png
```

</details>

Everything holds on the final build. I'll refresh the README screenshots, run the keyboard check on this last build, and save it as a local commit.

<details><summary>Bash: Run the keyboard check, refresh README screenshots and commit locally</summary>

```
command: cd C:/dev/filesure; S=C:/Users/arjun/AppData/Local/Temp/claude/s/190650357906/scratchpad/shots
(cd $S && node keys3.cjs | tail -7)
(cd $S && node cop.cjs 390 performance compare filings quality insights balance cash >/dev/null)
python - "$S" <<'E'
import sys
from PIL import Image
S=sys.argv[1]; D='docs/screenshots/'
def save(src,dst,w):
    i=Image.open(f'{S}/{src}.png').convert('RGB')
    if i.width>w: i=i.resize((w,i.height*w//i.width),Image.LANCZOS)
    i.quantize(256,method=Image.Quantize.MEDIANCUT,dither=Image.Dither.NONE).save(D+dst+'.png',optimize=True)
for n,k in enumerate(['overview','performance','revenue','balance','cash','filings','quality','insights','compare'],1):
    if k=='insights': save('d-insights',f'{n}-insights-1440',1440)
    else: save(f'k-{k}-1440',f'{n}-{k}-1440',1440)
    save(f'k-{k}-390',f'{n}-{k}-390',780)
save('d-answer','10-ask-filesure-1440',1440); save('d-phone','10-ask-filesure-390',780)
E
git rm -q --cached docs/screenshots/2-year-by-year-*.png docs/screenshots/3-problems-*.png docs/screenshots/4-compare-*.png docs/screenshots/5-filings-*.png
rm docs/screenshots/2-year-by-year-*.png docs/screenshots/3-problems-*.png docs/screenshots/4-compare-*.png docs/screenshots/5-filings-*.png
ls docs/screenshots; du -sh docs/screenshots
git add -A; git status --short | grep -iE "env|kit/|kaveri|dist" ; git diff --cached --stat | tail -1
git commit -q -F - <<'E'
Copper redesign: five new pages, Recharts, and the FileSure Analyst drawer

One copper accent, dark sidebar and white cards, from the supplied design kit.
Lines the filings do not contain read "Not reported" instead of an estimate.
Answers cite every filing behind the figures they show.

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
E
git log --oneline | head -2; git status --short | wc -l; git branch --show-current
description: Run the keyboard check, refresh README screenshots and commit locally
timeout: 100000
```

</details>

<details><summary>Bash: Confirm the key is not in the commit and prepare the comparison pictures</summary>

```
command: cd C:/dev/filesure; S=C:/Users/arjun/AppData/Local/Temp/claude/s/190650357906/scratchpad; K=$(sed -n 's/^GEMINI_API_KEY=//p' .env.local | tr -d '"\r'); [ -n "$K" ] && echo "key present"; echo "key in last commit: $(git grep -lF "$K" HEAD | wc -l) files"; cd $S/shots; python - <<'E'
from PIL import Image
ims=[Image.open(f'k-{n}-390.png').convert('RGB') for n in ('overview','revenue','balance','insights')]+[Image.open('d-phone.png').convert('RGB')]
s=Image.new('RGB',(sum(i.width for i in ims)+120,2600),(110,110,110));x=0
for i in ims: s.paste(i,(x,0)); x+=i.width+30
s.thumbnail((2000,2000)); s.save('phones.png')
E
python - <<'E'
from PIL import Image
a=Image.open('../kit/screens/05_ai_insights.png').convert('RGB'); b=Image.open('d-insights.png').convert('RGB'); W=1000
a=a.resize((W,a.height*W//a.width)); b=b.resize((W,b.height*W//b.width)); s=Image.new('RGB',(2020,max(a.height,b.height)),(110,110,110)); s.paste(a,(0,0)); s.paste(b,(1020,0)); s.save('beside-insights.png')
E
ls phones.png d-answer.png beside-*.png
description: Confirm the key is not in the commit and prepare the comparison pictures
```

</details>

<details><summary>TaskStop: </summary>

```
task_id: bp3f9t3hz
```

</details>

The commit touches 162 files, more than I expected. Before I suggest publishing it, I'll check exactly what went in.

<details><summary>Bash: List what the commit contains by folder</summary>

```
command: cd C:/dev/filesure; git show --name-status --format= HEAD | awk '{split($NF,a,"/"); d=a[1]"/"a[2]"/"a[3]; c[$1" "d]++} END{for(k in c)print c[k],k}' | sort -k3 | head -90
description: List what the commit contains by folder
```

</details>

<details><summary>SendUserFile: </summary>

```
files: ["C:/Users/arjun/AppData/Local/Temp/claude/s/190650357906/scratchpad/shots/beside-overview.png", "C:/Users/arjun/AppData/Local/Temp/claude/s/190650357906/scratchpad/shots/beside-revenue.png", "C:/Users/arjun/AppData/Local/Temp/claude/s/190650357906/scratchpad/shots/beside-balance.png", "C:/Users/arjun/AppData/Local/Temp/claude/s/190650357906/scratchpad/shots/beside-cash.png", "C:/Users/arjun/AppData/Local/Temp/claude/s/190650357906/scratchpad/shots/beside-insights.png", "C:/Users/arjun/AppData/Local/Temp/claude/s/190650357906/scratchpad/shots/d-answer.png", "C:/Users/arjun/AppData/Local/Temp/claude/s/190650357906/scratchpad/shots/phones.png"]
caption: Mockup on the left, the real site on the right. Then the Ask FileSure drawer and the phone pages.
status: normal
display: render
```

</details>

The copper redesign is finished on all your pages and saved on this computer. It isn't on GitHub yet. You can open it at http://localhost:5173, and the pictures above show each page next to its mockup.

**Different from the mockups, on purpose**
- **Your company, not theirs:** the site shows Tarangini Packaging from your filings, not the mockups' "Kaveri Precision".
- **Missing figures:** your file has no assets, EBITDA, revenue by segment, CIN or cash flow statement. Those lines say "Not reported", or the panel shows something the filings do contain.
- **No invented scores or rivals:** instead of "88/100" you see "5 of 7 years in profit". The radar chart compares the company with its own best year.
- **One accent colour:** the mockups also use blue and gold, but your brief said copper only, so I followed the brief.

**Fixed in this last round**
- The tablet header, and tables that were cut off on phones and tablets.
- Keyboard focus getting lost in the chat and the phone menu for people who turn animations off.
- Chat answers now list every filing behind the figures they show.

**Checks**
- All 144 tests pass.
- I checked 77 page views for overflow, contrast, text size and button size, including odd files, and found no problems.
- The live AI answered with sources. When three questions ran at once earlier, one fell back to the fixed rules, and the page said so.
- Your Gemini key is not in the built site or in Git.

**Worth knowing**
- On a deliberately slowed computer, the main content appears 0.1 to 0.3 seconds later than in the version on GitHub, because Recharts is a large library.
- I haven't tested a real phone, Safari, Firefox, a screen reader or a live Vercel site.

**Still yours to do before tomorrow night's deadline:** export the AI chats into `ai-chats/`, add your key in Vercel when we deploy, and record the video.

Do you want me to merge the copper redesign into main and push it to your public GitHub repository, filesure?

## You · 28 Dec 2026, 16:36

Merge and push
I merge into main and push to filesure. No Vercel deploy yet

## Claude · 28 Dec 2026, 16:36

<details><summary>Bash: Merge the copper redesign into main, push it to GitHub, and confirm they match</summary>

```
command: cd C:/dev/filesure; git status --short | wc -l; git remote -v; git fetch origin 2>&1; git log --oneline -1 origin/main; git log --oneline origin/main..copper-look; git merge-base --is-ancestor origin/main copper-look && echo "fast-forward ok"; git switch main 2>&1 && git merge --ff-only copper-look 2>&1 | tail -2 && git push origin main 2>&1 | tail -4; git fetch origin; git rev-parse --short main origin/main; git status -sb | head -2
description: Merge the copper redesign into main, push it to GitHub, and confirm they match
timeout: 90000
```

</details>

The push went through. Since reviewers will start from a fresh copy, I'll download the public repository and check that it installs, passes its tests and builds.

<details><summary>Bash: Confirm GitHub matches, then install, test and build a fresh copy</summary>

```
command: cd C:/dev/filesure; echo "$(git rev-parse main) $(git rev-parse origin/main) $(git ls-remote origin refs/heads/main | cut -c1-40)"
T=C:/Users/arjun/AppData/Local/Temp/claude/s/190650357906/scratchpad/fresh; git clone -q --depth 1 https://github.com/Arjuncodx/filesure.git $T && cd $T && ls -a | grep -i env; npm ci --no-audit --no-fund 2>&1 | tail -2; (npm run build 2>&1 | grep -E "built|rror") & (npx vitest run 2>&1 | sed 's/\x1b\[[0-9;]*m//g' | grep -E "FAIL|Tests") & (npm run typecheck 2>&1 | grep -E "error" ; npm run lint 2>&1 | grep -E "error|problem") & wait
description: Confirm GitHub matches, then install, test and build a fresh copy
timeout: 180000
```

</details>

The copper redesign is now on `main` in your public repository: https://github.com/Arjuncodx/filesure. Nothing was deployed to Vercel.

I downloaded a fresh copy from GitHub, as a reviewer would. It installs, all 144 tests pass, and it builds without errors. It contains only the empty `.env.example`, not your key.

**Left before the deadline (29 December, 11:59 pm)**
1. **Live link:** this is required, so we still need the Vercel deploy. Tell me when you're ready. You'll need to add `GEMINI_API_KEY` in Vercel yourself; without it the site still works, but answers come from fixed rules instead of the AI.
2. **AI chats:** export the full, unedited chats as Markdown into the `ai-chats/` folder. I can then check them for your key or private details before they go public.
3. **Video:** record the 5 to 10 minute walkthrough, ideally after the site is live so you can show the real link.

I'd do the deploy first, so there's time to fix anything that only shows up on the live site.

## You · 28 Dec 2026, 16:38

deploy to Vercel now

## Claude · 28 Dec 2026, 16:38

<details><summary>update_plan: I'm putting the site live on Vercel, then checking the live link works.</summary>

```
intro: I'm putting the site live on Vercel, then checking the live link works.
scope: continuation
items: [{"content": "Check Vercel access and project setup", "status": "in_progress"}, {"content": "Deploy the site from main", "status": "pending"}, {"content": "You add the Gemini key in Vercel", "status": "pending"}, {"content": "Test the live link and the AI", "status": "pending"}]
```

</details>

<details><summary>Skill: deploy-to-vercel</summary>

```
skill: deploy-to-vercel
```

</details>

<details><summary>Bash: Check the Vercel command, sign-in and project settings</summary>

```
command: cd C:/dev/filesure; git status -sb | head -3; ls -a .vercel 2>/dev/null; cat vercel.json; cat api/ask.ts; grep -n '"node"\|"engines"' -A2 package.json; (command -v vercel && vercel --version && vercel whoami) 2>&1 | tail -3; ls "$APPDATA/com.vercel.cli" "$APPDATA/xdg.data/com.vercel.cli" 2>/dev/null; cat .vercelignore 2>/dev/null
description: Check the Vercel command, sign-in and project settings
timeout: 30000
```

</details>

The Vercel tool isn't installed, but there's an old settings folder for it, so you may already be signed in. I'll check that without installing anything permanently.

<details><summary>Bash: Check whether this computer is signed in to Vercel</summary>

```
command: cd C:/Users/arjun/AppData/Local/Temp/claude/s/190650357906/scratchpad; find "$APPDATA/com.vercel.cli" -type f 2>/dev/null | sed 's/.*com.vercel.cli/…/' ; npx --yes vercel@latest whoami < /dev/null 2>&1 | tail -5
description: Check whether this computer is signed in to Vercel
timeout: 60000
```

</details>

<details><summary>preview_start: </summary>

```
url: https://vercel.com/new/import?s=https%3A%2F%2Fgithub.com%2FArjuncodx%2Ffilesure
```

</details>

<details><summary>ToolSearch: select:mcp__ccd_view__show_pane</summary>

```
query: select:mcp__ccd_view__show_pane
```

</details>

The browser is already signed in to Vercel, and it found your repository. I'll look at the form before touching anything.

<details><summary>show_pane: </summary>

```
pane: preview
```

</details>

<details><summary>read_page: </summary>

```
tabId: tab-1
```

</details>

<details><summary>computer: </summary>

```
action: screenshot
tabId: tab-1
```

</details>

I was wrong a moment ago: you aren't signed in. The import page showed briefly, then Vercel sent it to its sign-up page. Nothing is deployed yet, and I can't create an account, sign in or accept Vercel's terms for you.

**In the browser pane beside this chat (vercel.com):**
1. Click **Continue with GitHub** and sign in as **Arjuncodx**. That also lets Vercel see your repository and redeploy each time we push.
2. If Vercel asks to install its GitHub app, allow only the **filesure** repository.
3. If it asks for a plan, pick **Hobby**, the free one.
4. You should land on **New Project** with `filesure` selected. If not, tell me and I'll open it again.

**Then add your key on that page, before deploying:**
1. Open **Environment Variables**.
2. Name: `GEMINI_API_KEY`
3. Value: paste your key. It's in `C:\dev\filesure\.env.local`, after the `=` sign. Please don't paste it in this chat.

Leave the other settings as they are. The repository already tells Vercel how to build the site.

If you'd rather use your normal browser, this link opens the same page: https://vercel.com/new/import?s=https%3A%2F%2Fgithub.com%2FArjuncodx%2Ffilesure

You can click **Deploy** yourself, or stop there and I'll do it. Once it's live, I'll test every page, the AI answers and the phone layout on the real link, and check that your key isn't exposed.

Tell me when you're signed in and the key is added. Should I click Deploy then, or will you?

## You · 28 Dec 2026, 16:58

ok downald the claude chat so i can submit

## Claude · 28 Dec 2026, 16:58

I'll use the app's own export, so the chat comes out complete and in its original words rather than retyped by me. I'll also look for other chats about this project.

<details><summary>ToolSearch: select:mcp__ccd_session_mgmt__export_transcript,mcp__ccd_session_mgmt__list_sessions,mcp__ccd_session_mgmt__get_session</summary>

```
query: select:mcp__ccd_session_mgmt__export_transcript,mcp__ccd_session_mgmt__list_sessions,mcp__ccd_session_mgmt__get_session
```

</details>

<details><summary>Bash: See which chats exist for this project</summary>

```
command: cd C:/dev/filesure; ls -la ai-chats 2>/dev/null; ls -la --time-order 2>/dev/null; for d in "$HOME/.claude/projects"/*ilesure*; do echo "$d"; ls -la "$d" | grep jsonl; done
description: See which chats exist for this project
```

</details>
