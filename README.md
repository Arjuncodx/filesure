# FileSure: a company's story from its filings

One JSON file of a company's government filings goes in. A story a shop owner can follow comes out: how revenue and profit moved, what happened each year, and which numbers should not be trusted yet.

The sample company, Tarangini Packaging Private Limited, is made up. You can open your own file from the round company button at the top right. It is read in your browser. If you ask the AI about it, the figures worked out from it, with names and dates, go to Google Gemini. The app says so first.

![Overview](docs/screenshots/1-overview-1440.png)

## Run it

Needs Node 20.19 or later.

```
npm install
npm run dev
```

| Command | What it does |
|---|---|
| `npm run dev` | The site and the AI function together |
| `npm run build`, `npm run preview` | The production build, with the AI function |
| `npm test` | All tests |
| `npm run lint`, `npm run typecheck` | Code checks |

**AI is optional.** Copy `.env.example` to `.env.local` and put a Gemini key after `GEMINI_API_KEY=`. Without it, fixed rules answer instead and the page says so.

## Pages

| Page | What it answers |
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

## How it is built

```
filings.json
  -> src/data        read, check, convert to rupees, find problems    (no React)
  -> src/narrative   turn results into plain sentences and facts      (no React)
  -> src/features    one folder per page
  -> src/shared      charts and small pieces used by several pages

question + facts
  -> src/ai          the request and the checks, shared by browser and server
  -> server/         calls Gemini, checks the answer, limits use
  -> api/ask.ts      the same function, for Vercel
```

`analyze(text)` in `src/data/analyze.ts` is the only way into the data layer. Limits such as "how big a change is unusual" are all in `src/config/thresholds.ts`.

### How the AI is kept honest

1. Our code works out every number and sends them as short facts, each with an id.
2. Gemini must reply in a fixed format and name the facts it used.
3. The server refuses a reply with any figure that is not in those facts. It tries once more, then falls back to fixed rules.
4. Each answer is labelled as AI and links to the filings behind it. Charts in answers are drawn from our data, not by the AI.

The key is only read on the server. Requests are limited to 10 a minute and 150 a day per address, and by size.

## Decisions

- **Nothing is silently corrected.** 2023-24 looks filed in the wrong unit. It is shown as filed, marked, and left out of every growth figure. Growth is measured from 2022-23 instead.
- **A gap stays a gap.** 2020-21 has no accounts, so it says "Not reported", never zero.
- **Corrected filings win.** 2021-22 was filed twice. The later version is used and the earlier one is still listed.
- **Repeated copies count once.** Filing S1081 is in the data twice.
- **Facts and guesses look different.** Anything we infer is labelled "Possible explanation".
- **Missing panels say so.** The file has no assets, EBITDA, segments, company number (CIN) or cash flow statement. Those lines read "Not reported" instead of an estimate.
- **Two scales are never mixed.** Revenue and profit each have their own chart, and the margin has its own strip.
- **Charts wait for the words.** Each chart loads as it nears the screen. On a slowed test computer the page is still 0.1 to 0.3 seconds slower than the earlier hand-drawn version.
- **Fonts are hosted with the site.** Inter for text, JetBrains Mono for filing numbers.

Packages beyond React, Router and Vite: `zustand` (the open file and the chat are shared by pages), `lucide-react` (icons), `recharts` (axes, tooltips and resizing for the charts), two `@fontsource` packages (fonts).

## Assumptions

- A financial year runs from April to March.
- "Costs" means revenue minus profit, because the file has no cost figures.
- When a year has several filings, the one marked revised, or else the latest, is right.
- Amounts are shown rounded, such as ₹11.25 Cr (crore) or ₹54 L (lakh). Sums use the exact values.

## Limits

- The figure check proves that a number exists in the facts the AI named. It cannot prove that the sentence around it is right, and it does not catch numbers written as words.
- The request limit is counted in memory by each server copy, so it slows abuse but is not a hard cap. A shared store would fix that.
- On Gemini's free plan, Google may use what is sent to improve its products.
- Two companies cannot be compared side by side.
- An opened file is forgotten when the page is reloaded.

## Connecting a real backend

The app loads its sample from `public/`, in `src/app/store.ts`. Point that request at an endpoint that returns the same JSON and everything after it stays the same. If the format differs, change only `src/data/parse.ts` and `src/data/normalize.ts`. For shared limits, replace `allowed()` in `server/handler.ts`.

## Deploying to Vercel

Import the repository, add `GEMINI_API_KEY` under Environment Variables, and deploy. `vercel.json` sends page addresses to the app and leaves `/api` alone.
