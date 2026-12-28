# FileSure: chat with every step, part 1 of 3

Exported from the Claude Code desktop app with its own Export command, then converted to Markdown by a script. Every message is copied word for word and in order; none were rewritten.

Not included: what Claude's commands printed, Claude's private reasoning, and automatic app notices, including the summaries the app makes when a chat gets long. A private email address inside Claude's commands is replaced by "[email hidden]". Images are marked where they were attached. Times are Indian Standard Time.

Click a step to open it. The easy-to-read version is [claude-code-chat.md](claude-code-chat.md).

## You · 28 Dec 2026, 12:05

*[Image attached]*

*[Image attached]*

*[Image attached]*

# FileSure: Financial Intelligence Web App

## 1. Goal

Build a frontend web app that turns an Indian company's MCA filing data into something a business owner can understand in about one minute.

The user is a business owner, not an accountant. Within a minute of opening a company they should be able to answer:

1. Is the company growing, and is it profitable?
2. What changed since last year, and by how much?
3. What should I pay attention to?
4. Can I trust this data, or is something missing or inconsistent?

This is a take-home engineering assignment. Reviewers will judge product thinking, data handling, code quality and design. Depth beats breadth: a few excellent screens are better than many shallow ones.

## 2. Inputs

- **Assignment brief** (attached): overrides this document wherever they conflict.
- **FileSure JSON** (attached): the only source of financial data.
- **Four reference images** (attached): inspiration, not templates.
  - Image 1: KPI arrangement and financial overview.
  - Image 2: glass surfaces and depth.
  - Image 3: dashboard composition and chart approach.
  - Image 4: sidebar, typography and structured layout.
- **Existing repository**, if there is one. Understand it before changing it.

If any input is missing, say so in Phase 0. Do not guess what it contains.

## 3. Rules that override everything else

1. **Never invent data.** A missing value is shown as "Not reported", never as 0 and never estimated.
2. **Never silently correct source data.** Keep raw values intact and mark normalized or calculated values as such.
3. **Never state a cause the data does not prove.** Label every insight as either *Fact* (from the figures) or *Possible explanation*.
4. **Never fake functionality.** If something is not implemented, leave it out. No dead buttons, invented notifications or invented API endpoints.
5. **Never claim something works unless you ran it.**

## 4. How to work

### Phase 0: Inspect and propose, then STOP

Write no application code yet. Reply with:

- A data report: companies, financial years, fields, units, nesting, filing records, gaps and anomalies found in the JSON.
- A table of each feature in section 5, marked *Supported*, *Partly supported* or *Not supported* by the data.
- The proposed navigation, containing only sections the data supports.
- The design direction in at most 10 lines: palette, typefaces, and what you take from each image.
- The folder structure, plus any risks or questions.

**Wait for my approval.**

### Phase 1: Foundation and Overview, then STOP

Build the data layer with its tests, the design tokens, the app shell and the Overview screen, all using the real JSON. Give me screenshots at 1440px and 390px wide. **Wait for my design feedback.**

### Phase 2: Remaining features

Continue without stopping, in this order: financial story, data quality and filings, analytics charts, assistant, company comparison. Run the type check, lint, tests and build after each one, and fix failures before moving on.

### Phase 3: Review

Work through section 10, fix what fails, then write the README.

If time or context runs short, cut from the end of the Phase 2 list. Never leave a feature half-built.

## 5. Features

### Must have

**App shell.** Compact sidebar, company identity, financial year selector and assistant entry point. Add a company selector only if the JSON has more than one company. Sidebar becomes a drawer on mobile.

**Overview** (the most important screen), in this order:
1. One plain-language sentence summarising the company's position.
2. KPIs: revenue, net profit, profit margin, total assets, total liabilities. Each shows the current value, previous year, absolute change, percentage change and direction. Revenue growth and profit change belong inside these KPIs, not in separate cards.
3. One main chart: revenue and net profit across all available years.
4. "Needs attention": up to three of the most important concerns, each linking to its evidence.

**Financial story.** A year-by-year timeline. Each entry shows what changed, by how much, why it may matter, and the source figures behind it. Example: "Revenue rose 12% in FY2023-24 while net profit fell 8%. Expenses grew faster than revenue." Generate entries from rules, not hardcoded text.

**Data quality.** Run the checks in section 6 on the actual data. Each issue shows severity, financial year, field, explanation and suggested action. If a check finds nothing, say it passed.

**Assistant.** See section 7.

### Build only if the JSON supports it

- **Analytics:** revenue vs expenses, margin trend, assets vs liabilities, cash flow. Choose the chart type to suit each metric. Support tooltips, series toggles and click-to-inspect. Add zoom only where there are enough years to need it.
- **Filing history:** form type, financial year, filing date, status and document metadata.
- **Company comparison:** side by side, clearly flagging different reporting periods and unavailable metrics.

## 6. Data layer

Keep these stages in separate modules, with no calculations inside React components:

`raw JSON → validated → normalized → derived metrics → chart data / assistant context`

Every normalized value keeps its source path, original value and original unit, so the UI can show where a number came from.

### Calculation rules

| Case | Behaviour |
|---|---|
| Previous value is missing | No change shown; say "No prior year data" |
| Previous value is zero | Show absolute change only |
| Previous value is negative | No percentage; describe it, e.g. "Loss narrowed by ₹12 lakh" or "Moved from loss to profit" |
| Revenue is zero or missing | Margin is "Not available" |
| Years are not consecutive | Do not label the change year-over-year; name both years |
| Reporting periods differ in length | Show a warning beside the comparison |
| Margin change | Show in percentage points, not percent |

### Indian filing traps to check

- "Total equity and liabilities" is not total liabilities. If liabilities must be calculated, exclude equity and mark the value as calculated.
- "Revenue from operations" and "Total income" are different. Pick one for the revenue KPI, label it and use it everywhere.
- Do not mix standalone and consolidated figures.
- Do not count an original and a revised filing as two separate years.
- Do not call a filing late unless the data contains what is needed to establish that.

### Data-quality checks

Missing years, duplicate records, inconsistent units, missing fields, invalid numbers, invalid or inconsistent dates, totals that do not add up (allowing for rounding), and unusual changes. Treat a year-over-year change above 50% as unusual. Keep all thresholds in one config file.

### Formatting

- ₹ with Indian digit grouping, shortened to lakh or crore, with the exact value in the tooltip.
- Financial years as `FY2023-24`.
- Negative values distinguishable without relying on colour alone.

The app must also handle empty, malformed and incomplete JSON without crashing.

## 7. Assistant

There is no AI backend yet. Build a real, working, rule-based assistant that a live model can replace later.

**Label it "Demo mode: rule-based" in the UI.** Never imply that a live AI model is connected.

Supported questions:

| Intent | Example | Workspace result |
|---|---|---|
| Compare years | "Compare revenue and profit between FY2023 and FY2024" | Comparison chart and table |
| Show trend | "Show revenue over the last five years" | Line chart |
| Explain profit change | "Why did profit fall when revenue rose?" | Revenue vs expense breakdown |
| Data quality | "Is anything missing from the filings?" | Data-quality report |
| Compare companies | "Compare these two companies" | Side-by-side view, if supported |

Behaviour:

- Results open as panels in the **main workspace**. The chat shows a short explanation and a link to the panel.
- New results never replace existing ones. Users can close, reopen and keep panels during the session.
- If fewer years exist than requested, show what exists and say so.
- If the data cannot explain a change, say exactly what is missing.
- For unsupported questions, say so and suggest supported ones.
- Suggested questions come from the selected company's actual data.

The UI depends only on this interface, never on the demo implementation:

```ts
interface AssistantService {
  ask(question: string, context: AssistantContext): Promise<AssistantResponse>;
}

interface AssistantResponse {
  message: string;
  results: AssistantResult[];
}

interface ResultBase {
  id: string;
  title: string;
  description: string;
  sources: SourceRef[];   // company, financial year, field, JSON path
  warnings: string[];     // missing years, differing periods, etc.
}

type AssistantResult = ResultBase & (
  | { type: "chart"; data: ChartData; config: ChartConfig }
  | { type: "comparison"; data: ComparisonData; config: ChartConfig }
  | { type: "kpi"; data: KpiData[] }
  | { type: "table"; data: TableData }
  | { type: "timeline"; data: TimelineEntry[] }
  | { type: "quality-report"; data: QualityIssue[] }
  | { type: "summary"; data: SummaryData }
);
```

The future backend will be FastAPI, LangGraph and Gemini with Pydantic schemas, so keep these types JSON-serialisable. Do not build that backend or invent its endpoints.

## 8. Design

The feel is a calm, precise financial tool, closer to a well-set annual report than a crypto dashboard.

- Define tokens first: colour, type scale, spacing, radius, shadow, chart palette, motion. Components use tokens only.
- Numbers are the hero: large KPI figures and tabular numerals, right-aligned in tables.
- Use glass only on surfaces that float above content: the assistant panel, overlays and popovers. KPI cards, charts and tables sit on solid surfaces.
- Use one accent colour. Reserve green and red for good and bad outcomes, and remember that rising expenses or liabilities are not automatically good.
- Keep motion under 250ms, only to explain a change of state, and respect `prefers-reduced-motion`.
- Avoid purple-blue gradients, glowing borders, a decorative icon on every card, identical card grids and filler text.
- Desktop first, and fully usable at 768px and 390px. On mobile the assistant is full-screen and wide tables scroll inside their own container.
- Meet WCAG AA contrast, with full keyboard access, visible focus, and a table alternative for every chart.
- Design the loading, empty and error states too.

## 9. Technical requirements

- React 19, Vite 7, React Router 7, TypeScript in strict mode with no `any`.
- Zustand only for state shared across screens: selected company and year, chat, and open result panels.
- Apache ECharts with modular imports, behind one shared chart component.
- Motion for animation, Lucide React for icons, Vitest and React Testing Library for tests.
- Justify any other dependency in one line.
- Organise code by feature, with the data layer independent of React.

Required tests:

- Every rule in the calculation table.
- Every data-quality check, with one passing and one failing case.
- Unit normalization and Indian number formatting.
- Assistant intent parsing, including unsupported questions.
- One flow: ask a question, a panel opens, ask another, and the first panel is still there.

## 10. Definition of done

- [ ] Type check, lint, tests and production build all pass.
- [ ] Every KPI on the Overview has been checked by hand against the raw JSON; show me the comparison.
- [ ] Every visible control does something.
- [ ] No console errors on any screen.
- [ ] No page-level horizontal scroll or clipped charts at 1440px, 768px and 390px.
- [ ] Empty, malformed and incomplete JSON each show a helpful state.
- [ ] The Overview answers the four questions in section 1 without scrolling at 1440 × 900.

The README covers setup, architecture, key decisions, assumptions about the data, known limitations, and how to connect the future backend.

Finish with a short summary: what was built, what was left out and why, and what you tested.

 do all

## Claude · 28 Dec 2026, 12:05

I'll start with Phase 0 by checking which inputs are actually here, because everything else depends on the JSON.

<details><summary>update_plan: I'll find the brief and the FileSure JSON, then profile the data before designing anything.</summary>

```
intro: I'll find the brief and the FileSure JSON, then profile the data before designing anything.
scope: first_task
items: [{"content": "Locate brief, JSON and existing code", "status": "in_progress"}, {"content": "Profile the data and report anomalies", "status": "pending"}, {"content": "Propose features, navigation and design", "status": "pending"}]
```

</details>

<details><summary>Skill: superpowers:brainstorming</summary>

```
skill: superpowers:brainstorming
```

</details>

<details><summary>Bash: List project files, attached images and tool versions</summary>

```
command: cd "C:/Users/arjun/OneDrive/Desktop/Filesure" && ls -la && find . -path ./node_modules -prune -o -type f -print | grep -v '/\.git/' | head -100; echo "--- images dir"; ls -la "C:/Users/arjun/AppData/Local/Temp/claude/4c6be2dbad00a457/7a0c7a8c-e152-40af-87c0-bfb6ae3faab6/images/"; echo "--- memory"; ls -la "C:/Users/arjun/.claude/projects/C--Users-arjun-OneDrive-Desktop-Filesure/memory/"; node -v; npm -v
description: List project files, attached images and tool versions
```

</details>

<details><summary>Bash: Look for FileSure files by name in Desktop, Downloads and Documents</summary>

```
command: cd "C:/Users/arjun" && find Desktop Downloads Documents OneDrive/Desktop OneDrive/Documents OneDrive/Downloads -maxdepth 3 -not -path '*/node_modules*' \( -iname '*filesure*' -o -iname '*file_sure*' -o -iname '*mca*.json' -o -iname '*assignment*' \) 2>/dev/null | head -40
description: Look for FileSure files by name in Desktop, Downloads and Documents
```

</details>

The project folder is empty, and nothing FileSure-related turned up by name. I'll do one more search by content, in case the files have generic names.

<details><summary>Bash: Search user document folders for the assignment brief and financial JSON by content</summary>

```
command: cd "C:/Users/arjun"; D="Desktop Downloads Documents OneDrive/Desktop OneDrive/Documents OneDrive/Downloads"
echo "JSON mentioning MCA/financial terms:"; find $D -maxdepth 4 -name node_modules -prune -o -type f \( -iname '*.json' -o -iname '*.zip' -o -iname '*.txt' -o -iname '*.md' \) -size -30M -print 2>/dev/null | tr '\n' '\0' | xargs -0 grep -liE 'filesure|"cin"|AOC-?4|MGT-?7|revenue_?from_?operations|balance_?sheet' 2>/dev/null | head -20
echo "Existing search dirs:"; ls -d $D 2>/dev/null
echo "Recent (14d) json/pdf/docx/zip in top folders:"; find $D -maxdepth 2 -name node_modules -prune -o -type f -mtime -14 \( -iname '*.json' -o -iname '*.pdf' -o -iname '*.docx' -o -iname '*.zip' \) -print 2>/dev/null | head -30
description: Search user document folders for the assignment brief and financial JSON by content
```

</details>

`Downloads/filings.json` looks like a strong candidate, so I'll profile it.

<details><summary>Bash: Profile the structure of the candidate filings JSON</summary>

```
command: cd "C:/Users/arjun/Downloads"; ls -la --time-style=full-iso filings.json; ls -lat | head -15; cat > "C:/Users/arjun/AppData/Local/Temp/claude/s/190650357906/scratchpad/p.js" <<'E'
const fs=require('fs');const t=fs.readFileSync(process.argv[2],'utf8');console.log('len',t.length);
let j;try{j=JSON.parse(t)}catch(e){console.log('PARSE ERR',e.message);console.log(t.slice(0,1500));process.exit()}
const m=new Map();
(function w(v,p){const ty=v===null?'null':Array.isArray(v)?'array':typeof v;const e=m.get(p)||{n:0,t:{},ex:new Set()};e.n++;e.t[ty]=(e.t[ty]||0)+1;if(ty!=='object'&&ty!=='array'&&e.ex.size<6)e.ex.add(String(v).slice(0,50));if(ty==='array')e.ex.add('len'+v.length);m.set(p,e);
if(ty==='array')v.forEach(x=>w(x,p+'[]'));else if(ty==='object')for(const k in v)w(v[k],p+'.'+k)})(j,'$');
for(const[k,e]of m)console.log(k,e.n,JSON.stringify(e.t),[...e.ex].slice(0,6).join(' | '));
E
node "C:/Users/arjun/AppData/Local/Temp/claude/s/190650357906/scratchpad/p.js" filings.json | head -250
description: Profile the structure of the candidate filings JSON
```

</details>

Downloaded 20 minutes before the project folder was created, and it has filings, mixed units and a revision. This is very likely the file, and it's small enough to read in full.

<details><summary>Bash: Read the filings JSON and check whether nearby web pages are the brief</summary>

```
command: cat "C:/Users/arjun/Downloads/filings.json"; for f in "C:/Users/arjun/Downloads/download (1).htm" "C:/Users/arjun/Downloads/download (2).htm" "C:/Users/arjun/Downloads/download (3).htm"; do echo; echo "$f"; grep -oi '<title>[^<]*' "$f" | head -2; grep -ciE 'filesure|assignment' "$f"; done
description: Read the filings JSON and check whether nearby web pages are the brief
```

</details>

<details><summary>update_plan: </summary>

```
advance: true
```

</details>

**Phase 0 is done and no code is written.** I read "do all" as all the phases, but with your approval stops kept. Two inputs are missing, and the data file is my best guess.

## Inputs
| Input | Status |
|---|---|
| Assignment brief | **Missing.** It overrides your spec, so please send it. |
| JSON | Not attached. I found `Downloads/filings.json`, saved today at 11:45, and used that. |
| Images | 3 of 4 arrived: glass dashboard, Wallet and Coinview. |
| Repository | None; the folder is empty. |

## Data report
The file covers one company, Tarangini Packaging Private Limited, and says its figures are made up. It has 19 flat filing records: 10 accounts, 3 annual returns and 6 company events.

| Year | Revenue (₹ lakh) | Profit (₹ lakh) | Issue |
|---|---|---|---|
| 2016-17 | 18.4 | -3.1 | Filed in rupees; incorporated July 2016, so probably a short first year |
| 2017-18 | 96.4 | 4.1 | |
| 2018-19 | 214.7 | 18.2 | S1081 appears twice, once dated `29/10/2019` |
| 2019-20 | 198.3 | -22.6 | |
| 2020-21 | Not reported | Not reported | No accounts in the file |
| 2021-22 | 412.9 | 29.8 | Revised; originally 402.9 and 31.5 |
| 2022-23 | 638 | 54 | Filed in crores |
| **2023-24** | **8.91** | **0.77** | **Labelled lakhs, but probably crores** |
| 2024-25 | 1,124.6 | 102.3 | |

- **Suspect unit:** taken literally, revenue fell 98.6% in 2023-24, then rose about 126-fold. This affects the latest year's headline comparison.
- **Loan dates:** the ₹1.2 crore loan is marked repaid in June 2019, before it was registered in January 2020.
- **Annual returns:** there are none for 2018-19 to 2021-22, 2023-24 or 2024-25. That shows a gap in this file, not that they were never filed.
- **Not in the file:** assets, liabilities, expenses, cash flow, filing status, due dates, and whether figures are standalone or consolidated. "Revenue" and "profit" aren't defined further.

## Features
| Feature | Support | Plan |
|---|---|---|
| App shell | Supported | No company selector |
| Overview | Partly | Three full KPIs; assets and liabilities in one "Not reported" line |
| Financial story | Supported | Includes share, loan and director events |
| Data quality | Partly | No balance sheet totals to check |
| Assistant | Partly | Can't fully explain profit changes; says what is missing |
| Analytics | Partly | Margin trend and growth; no assets or cash flow |
| Filing history | Partly | No status field |
| Company comparison | Not supported | Left out |

**Navigation:** Overview, Financial story, Analytics, Filings, Data quality, plus an assistant button.

## Handling 2023-24
- Show ₹8.91 lakh as filed, clearly flagged, and withhold growth percentages that depend on it.
- Lead with a comparison that avoids it: **2024-25 revenue is 76% above 2022-23, and profit is 89% higher.**
- Show "if this was meant to be crores, revenue grew 26% in 2024-25" as a *Possible explanation*.

## Design
- **Palette:** cool off-white, near-black ink and one petrol-blue accent. Green and red mark outcomes only; amber marks data warnings.
- **Type:** Source Serif 4 for the summary sentence, IBM Plex Sans with tabular numerals elsewhere.
- **Wallet:** KPI hierarchy and compact controls, without the gradients.
- **Glass dashboard:** translucency on the assistant and popovers only.
- **Coinview:** slim dark sidebar and structured tables.
- **Main chart:** revenue bars above a separate profit panel, with a visible gap at 2020-21.

## Structure
```
src/
  data/       raw, validate, normalize, derive, quality, story, chart (no React)
  config/     thresholds
  assistant/  service interface, demo implementation
  features/   overview, story, analytics, filings, quality, assistant
  shared/     chart, UI, formatting
  app/        shell, routes, store, tokens
```

**Risk:** the folder is in OneDrive, which may slow installs or lock files while syncing `node_modules`. Moving it somewhere like `C:\dev\filesure` avoids that.

If you want me to skip the Phase 1 design stop too, say so in your reply.

Is `Downloads/filings.json` the right file, and do you approve this plan so I can start Phase 1?

## You · 28 Dec 2026, 12:08

@"C:\Users\arjun\Downloads\filings.json"

I have attached the FileSure JSON. First check whether it is identical to
Downloads/filings.json. If it differs, use the attached one, redo the data
report and stop for my approval.

If it is the same, your plan is approved. Start Phase 1:
- Keep 2023-24 as filed with a clear warning. Never convert it silently.
- Move the project to C:\dev\filesure before installing anything.
- If I attached the assignment brief, check the plan against it first and
  tell me about any conflicts before you write code.
- Stop after the Overview screen and show me screenshots. company’s story
Thank you for applying to FileSure. This is your take-home project: one task, about 3 hours.
FileSure (filesure.in) holds the official records of every Indian company and LLP: master data, directors, financials, filings and the original MCA documents. A small team builds it with the best AI tools available.
Use AI. We expect it. Claude, ChatGPT, Cursor, Copilot, anything you like. We are not testing whether you can work without AI. We are testing how well you work with it: how you prompt it, how you check it, and what you make with it.
There is one task. It takes about 3 hours. Send everything from the [Send your work](https://careers.filesure.in/project/send) tab by Tuesday, 29 December at 11:59 pm India time.
The task: tell a company’s story
Companies file forms every year, and the raw list is hard to read. Build a page that turns one made-up company’s filings into a story a business owner understands in a minute. It should:

* Show what happened to the company, year by year
* Show how revenue and profit changed
* Find the problems hidden in the data, and tell the reader how you handled them
* Make it work as well on a phone as on a laptop

[Download the filings (JSON)](https://careers.filesure.in/public/data/filings.json)
Then put the page online on any free host (GitHub Pages, Vercel, Netlify, …).
How we assess the project. AI steering 35 points, system architecture 20, functionality 20, presentation 15 and design 10. We use automated checks and AI to assess submissions and rank qualified projects for interview slots. Design it as if it were going live on filesure.in tomorrow, for CAs, lawyers and business owners. We will judge:

* How clear and pleasant it is to use, the first time, with no instructions
* Layout, typography, spacing and colour
* How it looks and works on a phone as well as on a laptop
* What it shows when the input is empty, wrong, or very long

What to send

1. Live link to the page. It must open for anyone, without signing in.
2. Code repository. A public GitHub link, with all your code pushed.
3. Your full AI chats. Every conversation you had with AI for this task, unedited. We read them to see how you prompt. For Claude.ai or ChatGPT, share links to the chats, and also save each chat as a Markdown file (.md) in a folder named ai-chats in your repository. Use a chat-export browser extension: it saves the whole chat as Markdown in one click. We need Markdown, not PDF or screenshots. Open the file and check it shows your own messages in full. Don’t ask the AI to write out the chat for you: that is a rewrite, not the chat. We can’t always open share links, and a chat we can’t read counts as not sent. For Claude Code, Cursor or another editor, export the chat history into that same folder.
4. A video where you show us your project, as you would in a live interview. About 5 minutes, 10 at most. How to make it is just below.

Without the AI chats and the video, the project is not reviewed.
The video: show us your project, as you would in a live interview
Imagine we are sitting across from you and we say, “Show us what you built.” Share your screen, turn your camera on, and talk us through it. About 5 minutes is enough, 10 at most.
We’d like to hear the story of your project:

* What you built. Open the page and use it, the way a customer would.
* How the parts connect. Trace one example from input to result. What could go wrong and how would you check it? You can use AI throughout. You don’t need to write or explain individual lines of code.
* The decisions you made. What did you choose, and why? What did you decide against?
* How you steered the AI. What did you ask for, and where did you have to change its direction?
* What the AI got wrong. Show us a real example.
* How you fixed it. How did you notice, and what did you do?

Talk to us, don’t read to us. In an interview you wouldn’t read your answers from a page, so please don’t do it here, and don’t ask AI to write a script. A few points on paper are fine. So are pauses, small mistakes and simple English. You built this, so nobody can explain it better than you.
If you read from a script, we can’t take your project forward, because we can’t tell what you understand.
The next round: live, with your AI tools
If we shortlist you, we meet for 30 minutes on a video call. You share your screen, and we ask you to change something in your own page, live, using whatever AI tools you like, while you talk us through it.
What we look at

* Does it work? We know every problem we put in the data. We’ll check which ones you found.
* Is it well designed? Would a first-time visitor understand it and enjoy it?
* How do you prompt? Clear asks, good context, steering the AI when it goes wrong, not just accepting its first answer.
* Do you understand what you built? Can you explain it simply?

## Claude · 28 Dec 2026, 12:09

I'll check the file first, then the brief, before any code.

<details><summary>update_plan: I'll confirm the JSON matches, check the plan against the brief, then build the data layer and Overview.</summary>

```
intro: I'll confirm the JSON matches, check the plan against the brief, then build the data layer and Overview.
scope: continuation
items: [{"content": "Verify JSON and check brief for conflicts", "status": "in_progress"}, {"content": "Set up project in C:\\dev\\filesure", "status": "pending"}, {"content": "Build and test the data layer", "status": "pending"}, {"content": "Build tokens, app shell and Overview", "status": "pending"}, {"content": "Test empty, wrong and long input", "status": "pending"}, {"content": "Hand-check KPIs and take screenshots", "status": "pending"}]
```

</details>

<details><summary>Bash: Fingerprint the attached JSON and check the target folder</summary>

```
command: cd C:/Users/arjun/Downloads; stat -c '%s bytes, modified %y' filings.json; sha256sum filings.json; ls filings*.json; ls -la C:/dev 2>&1 | head; ls -la C:/dev/filesure 2>&1 | head; git config --global user.name >/dev/null && echo git-identity-set
description: Fingerprint the attached JSON and check the target folder
```

</details>

<details><summary>Skill: dataviz</summary>

```
skill: dataviz
```

</details>

<details><summary>Skill: frontend-design:frontend-design</summary>

```
skill: frontend-design:frontend-design
```

</details>

<details><summary>ToolSearch: select:mcp__ccd_directory__change_directory,mcp__ccd_directory__request_directory</summary>

```
query: select:mcp__ccd_directory__change_directory,mcp__ccd_directory__request_directory
```

</details>

<details><summary>update_plan: </summary>

```
advance: true
```

</details>

<details><summary>Bash: Create the project folder, copy the JSON and install dependencies</summary>

```
command: mkdir -p C:/dev/filesure && cd C:/dev/filesure && mkdir -p public/data src/{config,data,shared,app,test} src/features/overview && cp C:/Users/arjun/Downloads/filings.json public/data/filings.json && sha256sum public/data/filings.json
cat > package.json <<'E'
{
  "name": "filesure-company-story",
  "private": true,
  "version": "0.1.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
    "preview": "vite preview",
    "typecheck": "tsc -b",
    "lint": "eslint .",
    "test": "vitest run"
  }
}
E
npm i react@19 react-dom@19 react-router@7 zustand echarts motion lucide-react @fontsource-variable/source-serif-4 @fontsource/ibm-plex-sans 2>&1 | tail -5
npm i -D vite@7 @vitejs/plugin-react@5 typescript@5.9 vitest@3 jsdom @testing-library/react @testing-library/user-event @testing-library/jest-dom @types/react@19 @types/react-dom@19 @types/node eslint@9 @eslint/js@9 typescript-eslint eslint-plugin-react-hooks 2>&1 | tail -8
npm ls --depth=0; ls node_modules/@fontsource/ibm-plex-sans/*.css | head -30; ls node_modules/@fontsource-variable/source-serif-4/*.css; grep -o 'unicode-range:[^;]*20[AB][0-9A-F]*[^;]*' node_modules/@fontsource/ibm-plex-sans/400.css | head
description: Create the project folder, copy the JSON and install dependencies
timeout: 400000
```

</details>

<details><summary>change_directory: </summary>

```
path: C:\dev\filesure
```

</details>

<details><summary>Bash: Validate chart colours and read chart pitfalls</summary>

```
command: cd "C:/Users/arjun/AppData/Local/Temp/claude/bundled-skills/2.1.358/0543537e113a5d8dead7ea985a39becb/dataviz"; node scripts/validate_palette.js "#0B6E8A,#B3261E" --mode light --surface "#FFFFFF"; cat references/anti-patterns.md | head -80
description: Validate chart colours and read chart pitfalls
```

</details>

The dev dependencies hit a peer conflict. I'll find which package caused it rather than force the install.

<details><summary>Bash: Read the dependency conflict report, check peer ranges, recheck chart colours</summary>

```
command: cd C:/dev/filesure; head -30 /c/Users/arjun/AppData/Local/npm-cache/_logs/2026-12-28T06_40_47_954Z-eresolve-report.txt; for p in vitest@3 vitest@4 @vitejs/plugin-react@5 typescript-eslint eslint-plugin-react-hooks; do (echo "$p $(npm view $p version peerDependencies --json 2>/dev/null | tr -d '\n ' | tail -c 420)") & done; wait
cd "C:/Users/arjun/AppData/Local/Temp/claude/bundled-skills/2.1.358/0543537e113a5d8dead7ea985a39becb/dataviz"; node scripts/validate_palette.js "#00739B,#B3261E" --mode light --surface "#FFFFFF" | grep -E 'PASS|FAIL'
description: Read the dependency conflict report, check peer ranges, recheck chart colours
```

</details>

jest-dom 8 needs Vitest 5, so jest-dom 6 with Vitest 4 is the clean match for Vite 7. I'll install that in the background while I write the data layer.

<details><summary>Bash: Install compatible dev dependencies</summary>

```
command: cd C:/dev/filesure && npm i -D vite@7 @vitejs/plugin-react@5 typescript@5.9 vitest@4 jsdom @testing-library/dom @testing-library/react @testing-library/user-event @testing-library/jest-dom@6 @types/react@19 @types/react-dom@19 @types/node@24 eslint@9 @eslint/js@9 typescript-eslint eslint-plugin-react-hooks 2>&1 | tail -8
description: Install compatible dev dependencies
run_in_background: true
```

</details>

<details><summary>Bash: Write project config, types, parser, value readers and formatters</summary>

```
command: cd C:/dev/filesure
cat > .gitignore <<'E'
node_modules
dist
*.tsbuildinfo
*.local
.DS_Store
E
cat > tsconfig.json <<'E'
{
  "compilerOptions": {
    "target": "ES2022",
    "lib": ["ES2023", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "moduleResolution": "bundler",
    "jsx": "react-jsx",
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noUncheckedIndexedAccess": true,
    "noFallthroughCasesInSwitch": true,
    "erasableSyntaxOnly": true,
    "verbatimModuleSyntax": true,
    "skipLibCheck": true,
    "noEmit": true,
    "types": ["vite/client", "node"]
  },
  "include": ["src", "vite.config.ts"]
}
E
cat > vite.config.ts <<'E'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  // Set BASE_PATH when hosting under a sub-folder, e.g. /repo-name/ on GitHub Pages.
  base: process.env.BASE_PATH ?? '/',
  plugins: [react()],
  test: {
    environment: 'jsdom',
    setupFiles: './src/test/setup.ts',
  },
})
E
cat > eslint.config.js <<'E'
import js from '@eslint/js'
import reactHooks from 'eslint-plugin-react-hooks'
import tseslint from 'typescript-eslint'

export default tseslint.config(
  { ignores: ['dist', 'node_modules'] },
  js.configs.recommended,
  ...tseslint.configs.strict,
  {
    files: ['src/**/*.{ts,tsx}'],
    plugins: { 'react-hooks': reactHooks },
    rules: { ...reactHooks.configs.recommended.rules },
  },
  {
    // The data layer must stay usable without React.
    files: ['src/data/**/*.ts', 'src/config/**/*.ts'],
    rules: {
      'no-restricted-imports': ['error', { patterns: ['react*', 'zustand*', 'echarts*', '**/features/**', '**/app/**'] }],
    },
  },
)
E
cat > index.html <<'E'
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="description" content="A company's MCA filings, told as a story a business owner can understand in a minute." />
    <link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='7' fill='%23123440'/%3E%3Cpath d='M8 23V16M16 23V12M24 23V7' stroke='white' stroke-width='4'/%3E%3C/svg%3E" />
    <title>Company story</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
E
cat > src/config/thresholds.ts <<'E'
/** Every tunable rule in one place. Nothing else in the app hardcodes a limit. */
export const THRESHOLDS = {
  /** A year-over-year change above this share is reported as unusual. */
  unusualChange: 0.5,

  /** Unit check: how many reported years on each side to compare a year with. */
  unitNeighbours: 3,
  /** Unit check: at least this many other years are needed to judge scale. */
  unitMinReferences: 2,
  /** Unit check: suspicious when at least this many times off from its neighbours... */
  unitScaleGap: 20,
  /** ...and another unit would bring it within this many times. */
  unitPlausibleGap: 5,

  /** Accounts filed this many days beyond the company's own usual gap are mentioned. */
  filingDelayDays: 60,
  /** Years needed before "usual gap" means anything. */
  filingDelayMinYears: 3,
  /** A filing number this many days out of date order is mentioned as a clue. */
  sequenceGapDays: 180,

  /** Years outside this range are treated as typing errors. */
  minYear: 1900,
  maxYear: 2100,
  /** Largest file the page will open, in bytes. */
  maxFileBytes: 5_000_000,

  /** Display limits for very long files. */
  storyInitialYears: 15,
  issuesInitial: 8,
  eventsPerYear: 6,
  chartZoomFrom: 16,
} as const
E
cat > src/data/types.ts <<'E'
/** Shared types. All of them are JSON-serialisable. */

export type JsonObject = Record<string, unknown>

/** Stage 1 -> 2: a filing whose shape has been checked but whose values are untouched. */
export interface ValidFiling {
  /** Where it sits in the source file, e.g. `filings[6]`. */
  path: string
  id: string | null
  form: string
  raw: JsonObject
}

export interface ShapeProblem {
  path: string
  field: string
  message: string
}

export interface ValidDocument {
  company: string | null
  note: string | null
  filings: ValidFiling[]
  problems: ShapeProblem[]
}

export type ParseResult =
  | { ok: true; document: ValidDocument }
  | { ok: false; title: string; detail: string }

export interface SourceRef {
  filingId: string | null
  path: string
  field: string
  /** The value exactly as filed. */
  original: string
  unit: string | null
}

/** A rupee amount that remembers where it came from. */
export interface Money {
  inr: number
  source: SourceRef
}

export type DateFormat = 'iso' | 'day-first' | 'invalid' | 'missing'

export interface FilingDate {
  /** ISO date, or null when it could not be read. */
  iso: string | null
  original: string | null
  format: DateFormat
}

export type UnitName = 'rupees' | 'lakhs' | 'crores'

export interface Filing {
  path: string
  id: string | null
  form: string
  filed: FilingDate
  /** First calendar year of the financial year: 2023 means FY2023-24. */
  year: number | null
  yearOriginal: string | null
  unit: UnitName | null
  unitOriginal: string | null
  revenue: Money | null
  profit: Money | null
  revised: boolean
  raw: JsonObject
}

export interface FieldProblem {
  filing: Filing
  kind: 'missing-field' | 'invalid-number' | 'invalid-date' | 'invalid-year' | 'invalid-unit'
  field: string
  message: string
}

export interface DuplicateGroup {
  id: string
  kept: Filing
  dropped: Filing[]
  /** True when copies share an id but their figures disagree. */
  conflicting: boolean
}

export interface UnitSuspicion {
  filedUnit: UnitName
  likelyUnit: UnitName
  /** How many times smaller or larger than nearby years. */
  timesOff: number
  revenueIfLikely: number
  profitIfLikely: number | null
}

export interface YearRecord {
  year: number
  label: string
  status: 'reported' | 'missing'
  filing: Filing | null
  /** Earlier versions replaced by the filing in use. */
  superseded: Filing[]
  revenue: Money | null
  profit: Money | null
  unitSuspicion: UnitSuspicion | null
  /** Set when the company did not exist for the whole year. */
  startedOn: string | null
}

export interface CompanyEvent {
  filing: Filing
  /** Financial year the event is shown in. */
  year: number
  text: string
}

export interface NormalizedCompany {
  name: string | null
  note: string | null
  years: YearRecord[]
  filings: Filing[]
  events: CompanyEvent[]
  duplicates: DuplicateGroup[]
  fieldProblems: FieldProblem[]
  shapeProblems: ShapeProblem[]
}

export type Direction = 'up' | 'down' | 'flat'

/** Result of comparing two values. The kind decides what may be shown. */
export type Change =
  | { kind: 'none'; reason: string }
  | { kind: 'withheld'; reason: string }
  | { kind: 'absolute'; amount: number; direction: Direction; reason: string }
  | { kind: 'described'; amount: number; direction: Direction; text: string }
  | { kind: 'percent'; amount: number; ratio: number; direction: Direction }

export interface Comparison {
  from: string | null
  to: string
  consecutive: boolean
  change: Change
  warnings: string[]
}

export interface MarginComparison {
  from: string | null
  to: string
  consecutive: boolean
  /** Percentage points, or null when either margin is unavailable. */
  points: number | null
  reason: string | null
}

export type Severity = 'high' | 'medium' | 'low'

export type CheckId =
  | 'missing-years'
  | 'units'
  | 'duplicates'
  | 'revisions'
  | 'missing-fields'
  | 'invalid-numbers'
  | 'dates'
  | 'totals'
  | 'unusual-changes'
  | 'short-periods'
  | 'annual-returns'

export interface QualityIssue {
  id: string
  check: CheckId
  severity: Severity
  years: string[]
  field: string
  title: string
  /** What the filings say. */
  explanation: string
  /** What this page did about it. */
  handled: string
  /** What the reader can do. */
  action: string
  /** A reading the data suggests but does not prove. */
  possible: string | null
  sources: SourceRef[]
}

export interface QualityCheck {
  id: CheckId
  title: string
  status: 'passed' | 'found' | 'not-possible'
  detail: string
  issues: QualityIssue[]
}

export interface StoryEntry {
  year: number
  label: string
  tone: 'good' | 'bad' | 'neutral' | 'warning'
  headline: string
  facts: string[]
  why: string | null
  possible: string | null
  events: string[]
  sources: SourceRef[]
}
E
cat > src/data/parse.ts <<'E'
import { THRESHOLDS } from '../config/thresholds'
import type { JsonObject, ParseResult, ShapeProblem, ValidFiling } from './types'

const isObject = (value: unknown): value is JsonObject =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

const text = (value: unknown): string | null =>
  typeof value === 'string' && value.trim() !== '' ? value.trim() : null

const fail = (title: string, detail: string): ParseResult => ({ ok: false, title, detail })

/**
 * Raw text -> validated document. Checks shape only: values are never changed,
 * and one bad filing never prevents the rest from being read.
 */
export function parseFilings(source: string): ParseResult {
  if (source.trim() === '') {
    return fail('This file is empty', 'Choose a filings file that contains a company name and a list of filings.')
  }
  if (source.length > THRESHOLDS.maxFileBytes) {
    return fail('This file is too large to open here', 'The limit is 5 MB. Split the file or remove records you do not need.')
  }

  let data: unknown
  try {
    data = JSON.parse(source.replace(/^\uFEFF/, ''))
  } catch {
    return fail(
      'This file isn’t valid JSON',
      'It may be cut off or be a different type of file. Download the filings again and reopen them.',
    )
  }

  if (!isObject(data)) {
    return fail('This file isn’t laid out as expected', 'It should hold one company with a “filings” list.')
  }
  if (!Array.isArray(data.filings)) {
    return fail('There is no filings list in this file', 'It should have a “filings” list next to the company name.')
  }
  if (data.filings.length === 0) {
    return fail('There are no filings yet', 'The file opened correctly, but its filings list is empty.')
  }

  const filings: ValidFiling[] = []
  const problems: ShapeProblem[] = []
  data.filings.forEach((item: unknown, index) => {
    const path = `filings[${index}]`
    if (!isObject(item)) {
      problems.push({ path, field: 'record', message: 'This entry is not a filing record, so it was skipped.' })
      return
    }
    const form = text(item.form)
    if (form === null) {
      problems.push({ path, field: 'form', message: 'This record does not say which form it is.' })
    }
    const id = typeof item.id === 'number' ? String(item.id) : text(item.id)
    if (id === null) problems.push({ path, field: 'id', message: 'This record has no filing number.' })
    filings.push({ path, id, form: form ?? 'Unnamed form', raw: item })
  })

  const company = text(data.company)
  if (company === null) {
    problems.push({ path: 'company', field: 'company', message: 'The company name is not reported.' })
  }
  return { ok: true, document: { company, note: text(data.note), filings, problems } }
}
E
cat > src/data/values.ts <<'E'
import { THRESHOLDS } from '../config/thresholds'
import type { FilingDate, UnitName } from './types'

/** Readers for single values: units, dates and financial years. */

export const RUPEES_PER: Record<UnitName, number> = { rupees: 1, lakhs: 1e5, crores: 1e7 }

const UNIT_NAMES: Record<string, UnitName> = {
  rupee: 'rupees',
  rupees: 'rupees',
  inr: 'rupees',
  lakh: 'lakhs',
  lakhs: 'lakhs',
  crore: 'crores',
  crores: 'crores',
}

export function readUnit(value: unknown): UnitName | null {
  return typeof value === 'string' ? (UNIT_NAMES[value.trim().toLowerCase()] ?? null) : null
}

/** Rounded to the rupee, which also removes floating point dust (96.4 x 1,00,000). */
export const toRupees = (value: number, unit: UnitName): number => Math.round(value * RUPEES_PER[unit])

function toIso(year: number, month: number, day: number): string | null {
  if (year < THRESHOLDS.minYear || year > THRESHOLDS.maxYear) return null
  const date = new Date(Date.UTC(year, month - 1, day))
  const real = date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day
  return real ? date.toISOString().slice(0, 10) : null
}

/** Reads ISO dates and Indian day-first dates (29/10/2019). Anything else is invalid. */
export function readDate(value: unknown): FilingDate {
  if (value === undefined || value === null || value === '') return { iso: null, original: null, format: 'missing' }
  const original = String(value)
  const iso = /^(\d{4})-(\d{2})-(\d{2})$/.exec(original.trim())
  if (iso) {
    const read = toIso(Number(iso[1]), Number(iso[2]), Number(iso[3]))
    return { iso: read, original, format: read ? 'iso' : 'invalid' }
  }
  const dayFirst = /^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/.exec(original.trim())
  if (dayFirst) {
    const read = toIso(Number(dayFirst[3]), Number(dayFirst[2]), Number(dayFirst[1]))
    return { iso: read, original, format: read ? 'day-first' : 'invalid' }
  }
  return { iso: null, original, format: 'invalid' }
}

/** `2023-24` -> 2023. The two halves must be consecutive years. */
export function readFinancialYear(value: unknown): number | null {
  if (typeof value !== 'string') return null
  const match = /^(?:FY\s*)?(\d{4})-(\d{2}|\d{4})$/i.exec(value.trim())
  if (!match) return null
  const start = Number(match[1])
  const end = match[2] ?? ''
  const expected = String(start + 1)
  if (start < THRESHOLDS.minYear || start > THRESHOLDS.maxYear) return null
  return end === (end.length === 2 ? expected.slice(2) : expected) ? start : null
}

/** The Indian financial year (April to March) that a date falls in. */
export function financialYearOf(iso: string): number {
  const year = Number(iso.slice(0, 4))
  return Number(iso.slice(5, 7)) >= 4 ? year : year - 1
}

export const daysBetween = (from: string, to: string): number =>
  Math.round((Date.parse(to) - Date.parse(from)) / 86_400_000)
E
cat > src/data/format.ts <<'E'
/** Indian number, date and year formatting. */

const grouped = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 })
const short = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 2 })
const MINUS = '\u2212'

const sign = (value: number): string => (value < 0 ? MINUS : '')

/** 112460000 -> ₹11,24,60,000 */
export const formatExact = (inr: number): string => `${sign(inr)}₹${grouped.format(Math.abs(inr))}`

/** 112460000 -> ₹11.25 crore */
export function formatMoney(inr: number): string {
  const size = Math.abs(inr)
  // Compare the rounded lakh figure so 99.999 lakh reads as 1 crore, not "100 lakh".
  if (Math.round(size / 1e3) / 100 >= 100) return `${sign(inr)}₹${short.format(size / 1e7)} crore`
  if (size >= 1e5) return `${sign(inr)}₹${short.format(size / 1e5)} lakh`
  return formatExact(inr)
}

/** 0.763 -> 76%, 0.0765 -> 7.7% */
export function formatPercent(ratio: number): string {
  const percent = Math.abs(ratio * 100)
  const digits = percent < 10 ? 1 : 0
  return `${sign(ratio)}${new Intl.NumberFormat('en-IN', { maximumFractionDigits: digits }).format(percent)}%`
}

export const formatMargin = (ratio: number): string => `${sign(ratio)}${Math.abs(ratio * 100).toFixed(1)}%`

export const formatPoints = (points: number): string =>
  `${Math.abs(points).toFixed(1)} percentage ${Math.abs(points).toFixed(1) === '1.0' ? 'point' : 'points'}`

export const formatYear = (year: number): string => `FY${year}-${String((year + 1) % 100).padStart(2, '0')}`

export const formatDate = (iso: string): string =>
  new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(
    new Date(iso),
  )

export const formatCount = (value: number): string => grouped.format(value)

export const joinWords = (items: string[]): string =>
  items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} and ${items.at(-1) ?? ''}`

/** "Tarangini Packaging Private Limited" -> "Tarangini Packaging" */
export const shortCompanyName = (name: string): string =>
  name.replace(/\s+(private limited|pvt\.? ltd\.?|limited|ltd\.?|llp)$/i, '') || name
E
description: Write project config, types, parser, value readers and formatters
```

</details>

<details><summary>Bash: Write normalization, calculation rules, chart data and quality checks</summary>

```
command: cd C:/dev/filesure
cat > src/data/normalize.ts <<'E'
import { THRESHOLDS } from '../config/thresholds'
import { formatCount, formatMoney, formatYear, joinWords } from './format'
import type {
  CompanyEvent,
  DuplicateGroup,
  FieldProblem,
  Filing,
  JsonObject,
  Money,
  NormalizedCompany,
  UnitSuspicion,
  UnitName,
  ValidDocument,
  ValidFiling,
  YearRecord,
} from './types'
import { financialYearOf, readDate, readFinancialYear, readUnit, RUPEES_PER, toRupees } from './values'

const isForm = (filing: Filing, form: string): boolean => filing.form.toLowerCase() === form
export const isAccounts = (filing: Filing): boolean => isForm(filing, 'accounts')
export const isAnnualReturn = (filing: Filing): boolean => isForm(filing, 'annual return')

const absent = (value: unknown): boolean => value === undefined || value === null || value === ''

function normalizeFiling(source: ValidFiling, problems: FieldProblem[]): Filing {
  const { raw, path, id, form } = source
  const unit = readUnit(raw.unit)
  const filing: Filing = {
    path,
    id,
    form,
    filed: readDate(raw.filed),
    year: readFinancialYear(raw.financial_year),
    yearOriginal: absent(raw.financial_year) ? null : String(raw.financial_year),
    unit,
    unitOriginal: absent(raw.unit) ? null : String(raw.unit),
    revenue: null,
    profit: null,
    revised: typeof raw.note === 'string' && /revis/i.test(raw.note),
    raw,
  }
  const report = (kind: FieldProblem['kind'], field: string, message: string) =>
    problems.push({ filing, kind, field, message })

  if (filing.filed.format === 'missing') report('missing-field', 'filed', 'The filing date is not reported.')
  if (filing.filed.format === 'invalid') {
    report('invalid-date', 'filed', `“${filing.filed.original ?? ''}” is not a date that can be read.`)
  }
  if (filing.yearOriginal !== null && filing.year === null) {
    report('invalid-year', 'financial_year', `“${filing.yearOriginal}” is not a valid financial year.`)
  }
  if (!isAccounts(filing)) return filing

  if (filing.yearOriginal === null) report('missing-field', 'financial_year', 'These accounts do not say which year they cover.')
  if (filing.unitOriginal === null) {
    report('missing-field', 'unit', 'The unit is not reported, so the amounts cannot be read.')
  } else if (unit === null) {
    report('invalid-unit', 'unit', `“${filing.unitOriginal}” is not a known unit, so the amounts cannot be read.`)
  }

  const readMoney = (field: 'revenue' | 'profit'): Money | null => {
    const value = raw[field]
    if (absent(value)) {
      report('missing-field', field, `${field === 'revenue' ? 'Revenue' : 'Profit'} is not reported.`)
      return null
    }
    if (typeof value !== 'number' || !Number.isFinite(value)) {
      report('invalid-number', field, `“${String(value)}” is not a number.`)
      return null
    }
    if (field === 'revenue' && value < 0) {
      report('invalid-number', field, `Revenue is negative (${value}), which is not possible.`)
      return null
    }
    if (unit === null) return null
    return {
      inr: toRupees(value, unit),
      source: { filingId: id, path: `${path}.${field}`, field, original: String(value), unit: filing.unitOriginal },
    }
  }
  filing.revenue = readMoney('revenue')
  filing.profit = readMoney('profit')
  return filing
}

/** Everything except how the date was written, so 29/10/2019 equals 2019-10-29. */
const fingerprint = (filing: Filing): string => {
  const entries = Object.entries(filing.raw).filter(([key]) => key !== 'filed')
  return JSON.stringify([filing.filed.iso, entries.sort(([a], [b]) => a.localeCompare(b))])
}

function removeDuplicates(filings: Filing[]): { unique: Filing[]; duplicates: DuplicateGroup[] } {
  const groups = new Map<string, Filing[]>()
  for (const filing of filings) {
    const key = filing.id === null ? filing.path : `${filing.id}|${filing.form}`
    const group = groups.get(key)
    if (group) group.push(filing)
    else groups.set(key, [filing])
  }
  const duplicates: DuplicateGroup[] = []
  const unique: Filing[] = []
  for (const group of groups.values()) {
    const standard = group.filter((filing) => filing.filed.format === 'iso')
    const kept = standard.at(-1) ?? group.at(-1)
    if (!kept) continue
    unique.push(kept)
    if (group.length > 1) {
      duplicates.push({
        id: kept.id ?? kept.path,
        kept,
        dropped: group.filter((filing) => filing !== kept),
        conflicting: new Set(group.map(fingerprint)).size > 1,
      })
    }
  }
  return { unique, duplicates }
}

/** A revised filing wins; otherwise the one filed last. */
const byAuthority = (a: Filing, b: Filing): number =>
  Number(a.revised) - Number(b.revised) || (a.filed.iso ?? '').localeCompare(b.filed.iso ?? '')

function buildYears(accounts: Filing[], startedOn: string | null): YearRecord[] {
  const byYear = new Map<number, Filing[]>()
  for (const filing of accounts) {
    if (filing.year !== null) byYear.set(filing.year, [...(byYear.get(filing.year) ?? []), filing])
  }
  if (byYear.size === 0) return []
  const reported = [...byYear.keys()].sort((a, b) => a - b)
  const first = reported[0] ?? 0
  const last = reported.at(-1) ?? 0

  return Array.from({ length: last - first + 1 }, (_, index): YearRecord => {
    const year = first + index
    const versions = (byYear.get(year) ?? []).sort(byAuthority)
    const filing = versions.at(-1) ?? null
    const partYear = startedOn !== null && financialYearOf(startedOn) === year && startedOn > `${year}-04-01`
    return {
      year,
      label: formatYear(year),
      status: filing ? 'reported' : 'missing',
      filing,
      superseded: versions.slice(0, -1),
      revenue: filing?.revenue ?? null,
      profit: filing?.profit ?? null,
      unitSuspicion: null,
      startedOn: partYear ? startedOn : null,
    }
  })
}

const median = (values: number[]): number => {
  const sorted = [...values].sort((a, b) => a - b)
  const middle = Math.floor(sorted.length / 2)
  const upper = sorted[middle] ?? 0
  // Geometric midpoint: amounts are compared by scale, not by difference.
  return sorted.length % 2 ? upper : Math.sqrt(upper * (sorted[middle - 1] ?? 0))
}

const timesApart = (a: number, b: number): number => (a > b ? a / b : b / a)

/**
 * Finds a year whose unit is probably mislabelled: far from nearby years as filed,
 * but in line with them under another unit. The filed value is never changed.
 */
export function findUnitSuspicion(years: YearRecord[], year: number): UnitSuspicion | null {
  const usable = years.filter((record) => record.revenue !== null && record.revenue.inr > 0)
  const index = usable.findIndex((record) => record.year === year)
  const record = usable[index]
  const filedUnit = record?.filing?.unit
  if (!record?.revenue || !filedUnit) return null

  const span = THRESHOLDS.unitNeighbours
  const nearby = [...usable.slice(Math.max(0, index - span), index), ...usable.slice(index + 1, index + 1 + span)]
  if (nearby.length < THRESHOLDS.unitMinReferences) return null

  const typical = median(nearby.map((other) => other.revenue?.inr ?? 0))
  const timesOff = timesApart(record.revenue.inr, typical)
  if (timesOff < THRESHOLDS.unitScaleGap) return null

  const candidates = (Object.keys(RUPEES_PER) as UnitName[])
    .filter((unit) => unit !== filedUnit)
    .map((unit) => {
      const factor = RUPEES_PER[unit] / RUPEES_PER[filedUnit]
      const revenueIfLikely = Math.round((record.revenue?.inr ?? 0) * factor)
      return { unit, factor, revenueIfLikely, gap: timesApart(revenueIfLikely, typical) }
    })
    .sort((a, b) => a.gap - b.gap)
  const best = candidates[0]
  if (!best || best.gap > THRESHOLDS.unitPlausibleGap) return null
  return {
    filedUnit,
    likelyUnit: best.unit,
    timesOff,
    revenueIfLikely: best.revenueIfLikely,
    profitIfLikely: record.profit ? Math.round(record.profit.inr * best.factor) : null,
  }
}

const words = (value: unknown): string | null => (typeof value === 'string' && value.trim() ? value.trim() : null)
const amount = (value: unknown): string | null =>
  typeof value === 'number' && Number.isFinite(value) ? formatMoney(value) : null

function describeEvent(filing: Filing): string {
  const { raw } = filing
  switch (filing.form.toLowerCase()) {
    case 'incorporation': {
      const directors = Array.isArray(raw.directors) ? raw.directors.filter((name) => typeof name === 'string') : []
      const capital = amount(raw.capital_inr)
      return [
        'Company registered',
        capital && ` with ${capital} of capital`,
        directors.length > 0 && `. Directors: ${joinWords(directors)}`,
      ]
        .filter(Boolean)
        .join('')
    }
    case 'share allotment': {
      const raised = amount(raw.raised_inr)
      const shares = typeof raw.shares === 'number' ? ` by issuing ${formatCount(raw.shares)} new shares` : ''
      return raised ? `Raised ${raised}${shares}` : 'New shares issued; the amount raised is not reported'
    }
    case 'loan registered':
      return `Loan of ${amount(raw.amount_inr) ?? 'an unreported amount'} from ${words(raw.lender) ?? 'an unnamed lender'} registered`
    case 'loan repaid':
      return `Loan of ${amount(raw.amount_inr) ?? 'an unreported amount'} from ${words(raw.lender) ?? 'an unnamed lender'} marked as repaid`
    case 'director left':
      return `${words(raw.name) ?? 'A director (name not reported)'} left the board`
    case 'director joined':
      return `${words(raw.name) ?? 'A director (name not reported)'} joined the board`
    case 'annual return':
      return typeof raw.shareholders === 'number'
        ? `Annual return lists ${formatCount(raw.shareholders)} shareholders`
        : 'Annual return filed; shareholder count not reported'
    default:
      return `${filing.form} filed`
  }
}

function buildEvents(filings: Filing[]): CompanyEvent[] {
  return filings
    .filter((filing) => !isAccounts(filing))
    .flatMap((filing) => {
      const year = filing.year ?? (filing.filed.iso ? financialYearOf(filing.filed.iso) : null)
      return year === null ? [] : [{ filing, year, text: describeEvent(filing) }]
    })
    .sort((a, b) => (a.filing.filed.iso ?? '').localeCompare(b.filing.filed.iso ?? ''))
}

/** Validated document -> rupee amounts, real dates and one record per financial year. */
export function normalize(document: ValidDocument): NormalizedCompany {
  const fieldProblems: FieldProblem[] = []
  const filings = document.filings.map((filing) => normalizeFiling(filing, fieldProblems))
  const { unique, duplicates } = removeDuplicates(filings)
  const startedOn = unique.find((filing) => isForm(filing, 'incorporation'))?.filed.iso ?? null
  const years = buildYears(unique.filter(isAccounts), startedOn)
  return {
    name: document.company,
    note: document.note,
    years: years.map((record) => ({ ...record, unitSuspicion: findUnitSuspicion(years, record.year) })),
    filings: unique,
    events: buildEvents(unique),
    duplicates,
    fieldProblems,
    shapeProblems: document.problems,
  }
}
E
cat > src/data/derive.ts <<'E'
import { formatDate, formatMoney } from './format'
import type { Change, Comparison, Direction, MarginComparison, YearRecord } from './types'

export type Metric = 'revenue' | 'profit'

const directionOf = (amount: number): Direction => (amount > 0 ? 'up' : amount < 0 ? 'down' : 'flat')

/** The calculation rules for comparing two amounts. */
export function compareAmounts(current: number | null, previous: number | null): Change {
  if (current === null) return { kind: 'none', reason: 'Not reported' }
  if (previous === null) return { kind: 'none', reason: 'No prior year data' }
  const amount = current - previous
  const direction = directionOf(amount)
  if (previous === 0) return { kind: 'absolute', amount, direction, reason: 'No percentage: the earlier figure was zero' }
  if (previous < 0) {
    const size = formatMoney(Math.abs(amount))
    const text =
      current > 0
        ? 'Moved from loss to profit'
        : current === 0
          ? 'Moved from loss to break-even'
          : amount > 0
            ? `Loss narrowed by ${size}`
            : amount < 0
              ? `Loss widened by ${size}`
              : 'Loss unchanged'
    return { kind: 'described', amount, direction, text }
  }
  if (current < 0) return { kind: 'described', amount, direction, text: 'Moved from profit to loss' }
  return { kind: 'percent', amount, ratio: amount / previous, direction }
}

const valueOf = (record: YearRecord | undefined, metric: Metric): number | null => record?.[metric]?.inr ?? null

const periodWarnings = (records: (YearRecord | undefined)[]): string[] =>
  records.flatMap((record) =>
    record?.startedOn
      ? [`${record.label} was probably a short first year: the company was registered on ${formatDate(record.startedOn)}.`]
      : [],
  )

function compareRecords(current: YearRecord, previous: YearRecord | undefined, metric: Metric): Comparison {
  const doubtful = [current, previous].find((record) => record?.unitSuspicion)
  const change = compareAmounts(valueOf(current, metric), valueOf(previous, metric))
  return {
    from: previous && change.kind !== 'none' ? previous.label : null,
    to: current.label,
    consecutive: previous !== undefined && previous.year === current.year - 1,
    change:
      doubtful && change.kind !== 'none'
        ? { kind: 'withheld', reason: `Not shown: the ${doubtful.label} unit looks wrong` }
        : change,
    warnings: change.kind === 'none' ? [] : periodWarnings([current, previous]),
  }
}

const find = (years: YearRecord[], year: number): YearRecord | undefined => years.find((record) => record.year === year)

/** Compares with the financial year immediately before, and only that one. */
export function compareWithPriorYear(years: YearRecord[], year: number, metric: Metric): Comparison | null {
  const current = find(years, year)
  return current ? compareRecords(current, find(years, year - 1), metric) : null
}

/** Compares with the latest earlier year whose figures are present and not in doubt. */
export function compareWithLastReliableYear(years: YearRecord[], year: number, metric: Metric): Comparison | null {
  const current = find(years, year)
  if (!current || current.unitSuspicion || valueOf(current, metric) === null) return null
  const previous = years
    .filter((record) => record.year < year && !record.unitSuspicion && valueOf(record, metric) !== null)
    .at(-1)
  return previous ? compareRecords(current, previous, metric) : null
}

/** Profit as a share of revenue. A wrong unit cancels out, because both figures share it. */
export function marginOf(record: YearRecord | undefined): number | null {
  const revenue = valueOf(record, 'revenue')
  const profit = valueOf(record, 'profit')
  return revenue === null || profit === null || revenue === 0 ? null : profit / revenue
}

export function compareMargins(years: YearRecord[], year: number): MarginComparison | null {
  const current = find(years, year)
  if (!current) return null
  const previous = find(years, year - 1)
  const now = marginOf(current)
  const before = marginOf(previous)
  const points = now === null || before === null ? null : (now - before) * 100
  return {
    from: points === null ? null : (previous?.label ?? null),
    to: current.label,
    consecutive: true,
    points,
    reason: points !== null ? null : now === null ? 'Not available' : 'No prior year data',
  }
}

/** Revenue minus profit: every cost and tax, less any other income. A calculated figure. */
export function impliedCosts(record: YearRecord | undefined): number | null {
  const revenue = valueOf(record, 'revenue')
  const profit = valueOf(record, 'profit')
  return revenue === null || profit === null ? null : revenue - profit
}
E
cat > src/data/chart.ts <<'E'
import { marginOf } from './derive'
import type { YearRecord } from './types'

export interface TrendPoint {
  year: number
  label: string
  revenue: number | null
  profit: number | null
  margin: number | null
  missing: boolean
  /** Revenue and profit under the more likely unit. Shown only on request, never by default. */
  ifLikelyUnit: { unit: string; revenue: number; profit: number | null } | null
}

export const buildTrend = (years: YearRecord[]): TrendPoint[] =>
  years.map((record) => ({
    year: record.year,
    label: record.label,
    revenue: record.revenue?.inr ?? null,
    profit: record.profit?.inr ?? null,
    margin: marginOf(record),
    missing: record.status === 'missing',
    ifLikelyUnit: record.unitSuspicion
      ? {
          unit: record.unitSuspicion.likelyUnit,
          revenue: record.unitSuspicion.revenueIfLikely,
          profit: record.unitSuspicion.profitIfLikely,
        }
      : null,
  }))
E
cat > src/data/quality.ts <<'E'
import { THRESHOLDS } from '../config/thresholds'
import { compareWithPriorYear } from './derive'
import { formatDate, formatMoney, formatPercent, formatYear, joinWords } from './format'
import { isAccounts, isAnnualReturn } from './normalize'
import type { CheckId, Filing, NormalizedCompany, QualityCheck, QualityIssue, Severity, SourceRef } from './types'
import { daysBetween } from './values'

/** Runs every data-quality check. Each one reports what it found, or that it passed. */

const show = (value: unknown): string =>
  value === undefined || value === null ? 'not reported' : typeof value === 'object' ? JSON.stringify(value) : String(value)

export const sourceOf = (filing: Filing, field: string): SourceRef => ({
  filingId: filing.id,
  path: `${filing.path}.${field}`,
  field,
  original: show(filing.raw[field]),
  unit: field === 'revenue' || field === 'profit' ? filing.unitOriginal : null,
})

const nameOf = (filing: Filing): string => (filing.id ? `Filing ${filing.id}` : `The record at ${filing.path}`)
const yearsOf = (filing: Filing): string[] => (filing.year === null ? [] : [formatYear(filing.year)])
const dateOf = (filing: Filing): string => (filing.filed.iso ? formatDate(filing.filed.iso) : 'an unknown date')

type Draft = Omit<QualityIssue, 'id' | 'check' | 'possible'> & { possible?: string }

function check(id: CheckId, title: string, passed: string, drafts: Draft[]): QualityCheck {
  const issues = drafts.map((draft, index) => ({
    ...draft,
    possible: draft.possible ?? null,
    check: id,
    id: `issue-${id}-${index + 1}`,
  }))
  const found = issues.length === 1 ? '1 thing to know' : `${issues.length} things to know`
  return { id, title, status: issues.length > 0 ? 'found' : 'passed', detail: issues.length > 0 ? found : passed, issues }
}

function missingYears({ years }: NormalizedCompany): QualityCheck {
  const missing = years.filter((record) => record.status === 'missing')
  const drafts = missing.map((record): Draft => ({
    severity: 'high',
    years: [record.label],
    field: 'Accounts',
    title: `No accounts for ${record.label}`,
    explanation: `There are accounts before and after ${record.label}, but none for the year itself.`,
    handled: 'We show the year as “Not reported” and leave a gap in the chart. Nothing is estimated.',
    action: `Ask the company or its accountant for the ${record.label} accounts.`,
    sources: [],
  }))
  const passed =
    years.length === 0 ? 'No accounts to check.' : 'Every year between the first and last accounts is present.'
  return check('missing-years', 'Every year is present', passed, drafts)
}

function units({ years }: NormalizedCompany): QualityCheck {
  const drafts = years.flatMap((record): Draft[] => {
    const { unitSuspicion: doubt, filing, revenue } = record
    if (!doubt || !filing || !revenue) return []
    const size = Math.round(doubt.timesOff)
    const smaller = doubt.revenueIfLikely > revenue.inr
    return [
      {
        severity: 'high',
        years: [record.label],
        field: 'Unit',
        title: `${record.label} looks filed in the wrong unit`,
        explanation: `Revenue is filed as ${revenue.source.original} ${doubt.filedUnit}. That is about ${size} times ${smaller ? 'smaller' : 'larger'} than nearby years.`,
        handled: `We kept the figure as filed, marked it, and left it out of every growth figure.`,
        possible: `The unit should say ${doubt.likelyUnit}. Revenue would then be ${formatMoney(doubt.revenueIfLikely)}, in line with nearby years.`,
        action: `Check the unit on the ${record.label} accounts${filing.id ? ` (${filing.id})` : ''}. If it is wrong, ask for a correction.`,
        sources: [sourceOf(filing, 'unit'), sourceOf(filing, 'revenue'), sourceOf(filing, 'profit')],
      },
    ]
  })
  const reported = years.flatMap((record) => (record.filing?.unit ? [record.filing] : []))
  const used = [...new Set(reported.map((filing) => filing.unit))].filter((unit) => unit !== null)
  if (used.length > 1) {
    drafts.push({
      severity: 'low',
      years: [],
      field: 'Unit',
      title: `Accounts use ${used.length} different units`,
      explanation: `Some years are filed in ${joinWords(used)}, so the raw numbers cannot be compared directly.`,
      handled: 'We converted every amount to rupees, then show it in lakh or crore. Open any figure to see the original.',
      action: 'Nothing to do.',
      sources: reported
        .filter((filing, index) => reported.findIndex((other) => other.unit === filing.unit) === index)
        .map((filing) => sourceOf(filing, 'unit')),
    })
  }
  return check('units', 'Units are consistent', 'Every year uses the same unit, at a believable scale.', drafts)
}

function duplicates({ duplicates: groups }: NormalizedCompany): QualityCheck {
  const drafts = groups.map((group): Draft => {
    const all = [...group.dropped, group.kept]
    const dates = [...new Set(all.map((filing) => filing.filed.original ?? 'no date'))]
    const times = all.length === 2 ? 'twice' : `${all.length} times`
    return {
      severity: group.conflicting ? 'high' : 'medium',
      years: yearsOf(group.kept),
      field: group.kept.form,
      title: group.conflicting ? `${group.id} appears ${times} with different details` : `${group.id} is listed ${times}`,
      explanation: group.conflicting
        ? 'The copies share a filing number but do not agree with each other.'
        : dates.length > 1
          ? `The copies match, except that the date is written as ${joinWords(dates)}.`
          : 'The copies are identical.',
      handled: group.conflicting ? 'We used the last copy and ignored the others.' : 'We counted it once.',
      action: group.conflicting ? `Check which copy of ${group.id} is correct.` : 'Nothing to do.',
      sources: all.map((filing) => sourceOf(filing, 'filed')),
    }
  })
  return check('duplicates', 'No filing is counted twice', 'Every filing number appears once.', drafts)
}

function revisions({ years }: NormalizedCompany): QualityCheck {
  const drafts = years.flatMap((record): Draft[] => {
    const { filing, superseded } = record
    const before = superseded.at(-1)
    if (!filing || !before) return []
    const change = (field: 'revenue' | 'profit'): string => {
      const [was, now] = [before[field], filing[field]]
      if (!was || !now || was.inr === now.inr) return ''
      return `${field} from ${formatMoney(was.inr)} to ${formatMoney(now.inr)}`
    }
    const changes = [change('revenue'), change('profit')].filter(Boolean)
    const effect = changes.length > 0 ? ` It changed ${joinWords(changes)}.` : ' The amounts did not change.'
    return [
      {
        severity: 'medium',
        years: [record.label],
        field: 'Accounts',
        title: filing.revised ? `${record.label} accounts were revised` : `${record.label} has more than one set of accounts`,
        explanation: filing.revised
          ? `A revised version was filed on ${dateOf(filing)}.${effect}`
          : `Neither version is marked as a revision. The later one is dated ${dateOf(filing)}.${effect}`,
        handled: `We used the ${filing.revised ? 'revised' : 'later'} version and counted the year once.`,
        action: filing.revised
          ? 'If you have used the earlier figures anywhere, update them.'
          : `Confirm which ${record.label} accounts are final.`,
        sources: [...superseded, filing].flatMap((version) => [sourceOf(version, 'revenue'), sourceOf(version, 'profit')]),
      },
    ]
  })
  return check('revisions', 'One set of accounts per year', 'No year has more than one set of accounts.', drafts)
}

function missingFields({ fieldProblems, shapeProblems }: NormalizedCompany): QualityCheck {
  const drafts = shapeProblems.map((problem): Draft => ({
    severity: problem.field === 'record' ? 'medium' : 'low',
    years: [],
    field: problem.field,
    title: `Incomplete entry: ${problem.path}`,
    explanation: problem.message,
    handled: problem.field === 'record' ? 'We skipped it.' : 'We show it as not reported.',
    action: 'Check this entry in the original filings.',
    sources: [],
  }))
  for (const problem of fieldProblems.filter((item) => item.kind === 'missing-field')) {
    drafts.push({
      severity: isAccounts(problem.filing) ? 'high' : 'low',
      years: yearsOf(problem.filing),
      field: problem.field,
      title: `${nameOf(problem.filing)} is missing a value`,
      explanation: problem.message,
      handled: 'We show it as “Not reported” and do not estimate it.',
      action: 'Look up the value in the original filing.',
      sources: [sourceOf(problem.filing, problem.field)],
    })
  }
  return check('missing-fields', 'No values are missing', 'Every filing has the values it should.', drafts)
}

function invalidNumbers({ fieldProblems }: NormalizedCompany): QualityCheck {
  const drafts = fieldProblems
    .filter((item) => item.kind === 'invalid-number' || item.kind === 'invalid-unit')
    .map((problem): Draft => ({
      severity: 'high',
      years: yearsOf(problem.filing),
      field: problem.field,
      title: `${nameOf(problem.filing)} has an unreadable ${problem.field}`,
      explanation: problem.message,
      handled: 'We left the value out rather than guess it.',
      action: 'Check the figure in the original filing.',
      sources: [sourceOf(problem.filing, problem.field)],
    }))
  return check('invalid-numbers', 'Every amount can be read', 'Every amount is a valid number.', drafts)
}

/** Filing numbers normally rise over time, so a number can hint at the real date. */
export function dateFromSequence(filings: Filing[], target: Filing): { after: Filing; before: Filing } | null {
  const numbered = filings
    .flatMap((filing) => {
      const digits = /(\d+)$/.exec(filing.id ?? '')?.[1]
      return digits && filing.filed.iso ? [{ filing, number: Number(digits), date: filing.filed.iso }] : []
    })
    .sort((a, b) => a.number - b.number)
  const index = numbered.findIndex((item) => item.filing === target)
  const [previous, current, next] = [numbered[index - 1], numbered[index], numbered[index + 1]]
  if (!previous || !current || !next || previous.date > next.date) return null
  const gap = THRESHOLDS.sequenceGapDays
  const outside = daysBetween(current.date, previous.date) > gap || daysBetween(next.date, current.date) > gap
  return outside ? { after: previous.filing, before: next.filing } : null
}

function loanDates(company: NormalizedCompany): { drafts: Draft[]; used: Set<Filing> } {
  const ofForm = (form: string) => company.filings.filter((filing) => filing.form.toLowerCase() === form)
  const used = new Set<Filing>()
  const drafts = ofForm('loan repaid').flatMap((repaid): Draft[] => {
    const loan = ofForm('loan registered').find(
      (item) => item.raw.lender === repaid.raw.lender && item.raw.amount_inr === repaid.raw.amount_inr,
    )
    if (!loan?.filed.iso || !repaid.filed.iso || repaid.filed.iso >= loan.filed.iso) return []
    used.add(repaid)
    const clue = dateFromSequence(company.filings, repaid)
    const size = typeof loan.raw.amount_inr === 'number' ? `${formatMoney(loan.raw.amount_inr)} ` : ''
    return [
      {
        severity: 'high',
        years: [],
        field: 'Filing date',
        title: `${size}loan was “repaid” before it was taken`,
        explanation: `The repayment is dated ${dateOf(repaid)}, but the loan was registered on ${dateOf(loan)}. Both dates cannot be right.`,
        handled: 'We kept both dates as filed and do not say whether the loan is still open.',
        ...(clue
          ? {
              possible: `The repayment date is wrong. Its number (${repaid.id ?? ''}) falls between filings from ${dateOf(clue.after)} and ${dateOf(clue.before)}, so it was probably repaid then.`,
            }
          : {}),
        action: 'Ask the lender or the company for the repayment date, and confirm that the loan is closed.',
        sources: [sourceOf(loan, 'filed'), sourceOf(repaid, 'filed')],
      },
    ]
  })
  return { drafts, used }
}

function unusualDelays({ years }: NormalizedCompany): Draft[] {
  const delays = years.flatMap((record) => {
    const original = record.superseded[0] ?? record.filing
    if (!original?.filed.iso) return []
    return [{ record, original, days: daysBetween(`${record.year + 1}-03-31`, original.filed.iso) }]
  })
  if (delays.length < THRESHOLDS.filingDelayMinYears) return []
  const sorted = delays.map((item) => item.days).sort((a, b) => a - b)
  const usual = sorted[Math.floor(sorted.length / 2)] ?? 0
  return delays
    .filter((item) => item.days - usual > THRESHOLDS.filingDelayDays)
    .map(({ record, original, days }) => ({
      severity: 'low',
      years: [record.label],
      field: 'Filing date',
      title: `${record.label} accounts came later than this company’s usual`,
      explanation: `They were filed on ${dateOf(original)}, about ${Math.round((days - usual) / 7)} weeks later in the year than usual.`,
      handled: 'We do not call them late, because this file has no due dates.',
      action: 'Ask the accountant whether a late fee applied.',
      sources: [sourceOf(original, 'filed')],
    }))
}

function dates(company: NormalizedCompany): QualityCheck {
  const { drafts, used } = loanDates(company)
  for (const filing of company.filings) {
    const clue = used.has(filing) ? null : dateFromSequence(company.filings, filing)
    if (!clue) continue
    drafts.push({
      severity: 'medium',
      years: yearsOf(filing),
      field: 'Filing date',
      title: `${nameOf(filing)} has a date out of order`,
      explanation: `It is dated ${dateOf(filing)}, but the filings numbered around it are from ${dateOf(clue.after)} and ${dateOf(clue.before)}.`,
      handled: 'We kept the date as filed.',
      action: 'Check the date on the original filing.',
      sources: [sourceOf(filing, 'filed')],
    })
  }
  for (const { filing, kind, field, message } of company.fieldProblems) {
    if (kind !== 'invalid-date' && kind !== 'invalid-year') continue
    drafts.push({
      severity: 'medium',
      years: yearsOf(filing),
      field,
      title: `${nameOf(filing)} has an unreadable ${kind === 'invalid-date' ? 'date' : 'financial year'}`,
      explanation: message,
      handled: kind === 'invalid-date' ? 'We show the date as not reported.' : 'We left it out of the yearly figures.',
      action: 'Check the original filing.',
      sources: [sourceOf(filing, field)],
    })
  }
  const all = [...company.filings, ...company.duplicates.flatMap((group) => group.dropped)]
  const dayFirst = all.filter((filing) => filing.filed.format === 'day-first')
  if (dayFirst.length > 0) {
    drafts.push({
      severity: 'low',
      years: [...new Set(dayFirst.flatMap(yearsOf))],
      field: 'Filing date',
      title: 'Dates are written in two styles',
      explanation: `${dayFirst.length === 1 ? 'One date is' : `${dayFirst.length} dates are`} written day first, such as ${dayFirst[0]?.filed.original ?? ''}. The others start with the year.`,
      handled: 'We read them as day/month/year, the usual Indian order.',
      action: 'Nothing to do.',
      sources: dayFirst.slice(0, 5).map((filing) => sourceOf(filing, 'filed')),
    })
  }
  drafts.push(...unusualDelays(company))
  return check('dates', 'Dates make sense', 'Every date can be read and is in a sensible order.', drafts)
}

function totals(): QualityCheck {
  return {
    id: 'totals',
    title: 'Totals add up',
    status: 'not-possible',
    detail: 'Not possible here. The filings give revenue and profit only, with no expenses, assets or liabilities to add up.',
    issues: [],
  }
}

function unusualChanges({ years }: NormalizedCompany): QualityCheck {
  const found = years.flatMap((record) =>
    (['revenue', 'profit'] as const).flatMap((metric) => {
      const result = compareWithPriorYear(years, record.year, metric)
      if (result?.change.kind !== 'percent' || Math.abs(result.change.ratio) <= THRESHOLDS.unusualChange) return []
      const { ratio } = result.change
      return [{ record, metric, text: `${metric} ${ratio > 0 ? 'up' : 'down'} ${formatPercent(Math.abs(ratio))} in ${record.label}` }]
    }),
  )
  const shown = found.slice(0, 6)
  const more = found.length - shown.length
  const drafts: Draft[] =
    found.length === 0
      ? []
      : [
          {
            severity: 'low',
            years: [...new Set(found.map((item) => item.record.label))],
            field: 'Revenue and profit',
            title: `${found.length === 1 ? 'One change is' : `${found.length} changes are`} larger than ${formatPercent(THRESHOLDS.unusualChange)}`,
            explanation: `${joinWords(shown.map((item) => item.text)).replace(/^./, (letter) => letter.toUpperCase())}${more > 0 ? `, and ${more} more` : ''}.`,
            handled: 'We show them as filed. Large swings are common while a company is small.',
            action: 'Check that you can explain each one.',
            sources: shown.flatMap(({ record, metric }) => (record.filing ? [sourceOf(record.filing, metric)] : [])),
          },
        ]
  return check('unusual-changes', 'No unusual jumps', `No yearly change is above ${formatPercent(THRESHOLDS.unusualChange)}.`, drafts)
}

function shortPeriods({ years, filings }: NormalizedCompany): QualityCheck {
  const incorporation = filings.find((filing) => filing.form.toLowerCase() === 'incorporation')
  const drafts = years.flatMap((record): Draft[] =>
    record.startedOn && record.status === 'reported'
      ? [
          {
            severity: 'low',
            years: [record.label],
            field: 'Period',
            title: `${record.label} was probably not a full year`,
            explanation: `The company was registered on ${formatDate(record.startedOn)}, after the financial year had started.`,
            handled: 'We show a warning wherever this year is compared with a full one.',
            action: 'Read growth from this year with care.',
            sources: incorporation ? [sourceOf(incorporation, 'filed')] : [],
          },
        ]
      : [],
  )
  return check('short-periods', 'Years are the same length', 'Nothing suggests that a year was shorter than the others.', drafts)
}

function annualReturns({ years, filings }: NormalizedCompany): QualityCheck {
  const returned = new Set(filings.filter(isAnnualReturn).map((filing) => filing.year))
  const missing = years.filter((record) => !returned.has(record.year))
  const severity: Severity = 'low'
  const names = missing.slice(0, 8).map((record) => record.label)
  const more = missing.length - names.length
  const drafts: Draft[] =
    missing.length === 0
      ? []
      : [
          {
            severity,
            years: missing.map((record) => record.label),
            field: 'Annual return',
            title: `No annual return for ${missing.length} of ${years.length} years`,
            explanation: `This file has none for ${joinWords(names)}${more > 0 ? `, and ${more} more` : ''}.`,
            handled: 'We say they are absent from this file, not that they were never filed. Shareholder numbers for those years are unknown.',
            action: 'Ask the company secretary for copies.',
            sources: [],
          },
        ]
  const passed = years.length === 0 ? 'No accounts to check.' : 'Every year with accounts also has an annual return.'
  return check('annual-returns', 'Annual returns are present', passed, drafts)
}

export function runQualityChecks(company: NormalizedCompany): QualityCheck[] {
  return [
    missingYears(company),
    units(company),
    dates(company),
    duplicates(company),
    revisions(company),
    missingFields(company),
    invalidNumbers(company),
    shortPeriods(company),
    unusualChanges(company),
    annualReturns(company),
    totals(),
  ]
}

const RANK: Record<Severity, number> = { high: 0, medium: 1, low: 2 }

/** All issues, most serious first. Checks are already listed in order of importance. */
export const rankIssues = (checks: QualityCheck[]): QualityIssue[] =>
  checks.flatMap((item) => item.issues).sort((a, b) => RANK[a.severity] - RANK[b.severity])
E
description: Write normalization, calculation rules, chart data and quality checks
```

</details>

Dependencies are installed. Next come the story rules, the single entry point, and the tests.

<details><summary>Bash: Write story rules and tests, then type-check and test together</summary>

```
command: cd C:/dev/filesure
sed -i 's/so it was probably repaid then\./so it may have been repaid then./' src/data/quality.ts
cat > src/data/story.ts <<'E'
import { compareAmounts, compareMargins, compareWithLastReliableYear, impliedCosts, marginOf } from './derive'
import { formatDate, formatMargin, formatMoney, formatPercent, formatPoints, formatYear, shortCompanyName } from './format'
import { sourceOf } from './quality'
import type { Comparison, NormalizedCompany, SourceRef, StoryEntry, YearRecord } from './types'

/** Turns figures into sentences by rule. Nothing here is written for one company. */

const profitWords = (inr: number): string =>
  inr < 0 ? `a loss of ${formatMoney(Math.abs(inr))}` : inr === 0 ? 'neither profit nor loss' : `a profit of ${formatMoney(inr)}`

const sourcesOf = (record: YearRecord): SourceRef[] =>
  record.filing ? [sourceOf(record.filing, 'revenue'), sourceOf(record.filing, 'profit')] : []

function changeWords(noun: string, comparison: Comparison | null): string | null {
  const change = comparison?.change
  if (!comparison?.from || !change) return null
  switch (change.kind) {
    case 'percent':
      return change.direction === 'flat'
        ? `${noun} did not change`
        : `${noun} ${change.direction === 'up' ? 'rose' : 'fell'} ${formatPercent(Math.abs(change.ratio))}`
    case 'absolute':
      return change.direction === 'flat'
        ? `${noun} did not change`
        : `${noun} ${change.direction === 'up' ? 'rose' : 'fell'} by ${formatMoney(Math.abs(change.amount))}`
    case 'described':
      return change.text
    default:
      return null
  }
}

function missingEntry(company: NormalizedCompany, record: YearRecord): Partial<StoryEntry> {
  const before = company.years.find((other) => other.year < record.year && other.revenue)
  return {
    tone: 'warning',
    headline: 'No accounts in this file',
    facts: ['Revenue and profit are not reported.'],
    why: before ? 'Growth across this gap can only be measured over two years or more.' : null,
  }
}

function doubtfulEntry(company: NormalizedCompany, record: YearRecord): Partial<StoryEntry> {
  const { unitSuspicion: doubt, revenue, profit } = record
  if (!doubt || !revenue) return {}
  const margin = marginOf(record)
  return {
    tone: 'warning',
    headline: 'Figures look filed in the wrong unit',
    facts: [
      `As filed, revenue was ${formatMoney(revenue.inr)}${profit ? ` with ${profitWords(profit.inr)}` : ''}. That is about ${Math.round(doubt.timesOff)} times ${doubt.revenueIfLikely > revenue.inr ? 'smaller' : 'larger'} than nearby years.`,
    ],
    why:
      margin === null
        ? null
        : `The profit margin of ${formatMargin(margin)} still holds, because a wrong unit affects both figures equally.`,
    possible: likelyUnitReading(company.years, record),
  }
}

/** What the figures would be under the more likely unit, and what that would mean. */
function likelyUnitReading(years: YearRecord[], record: YearRecord): string | null {
  const doubt = record.unitSuspicion
  if (!doubt) return null
  const profit = doubt.profitIfLikely === null ? '' : ` with ${profitWords(doubt.profitIfLikely)}`
  const next = years.find((other) => other.year === record.year + 1 && !other.unitSuspicion)
  const change = next?.revenue ? compareAmounts(next.revenue.inr, doubt.revenueIfLikely) : null
  const growth =
    next && change?.kind === 'percent' && change.direction !== 'flat'
      ? ` ${next.label} revenue would then be ${change.direction === 'up' ? 'up' : 'down'} ${formatPercent(Math.abs(change.ratio))}.`
      : ''
  return `If the amounts are really in ${doubt.likelyUnit}, revenue was ${formatMoney(doubt.revenueIfLikely)}${profit}.${growth}`
}

function reportedEntry(company: NormalizedCompany, record: YearRecord): Partial<StoryEntry> {
  const { years } = company
  const { revenue, profit, year } = record
  if (!revenue && !profit) {
    return {
      tone: 'warning',
      headline: 'Accounts filed, but the amounts can’t be read',
      facts: ['Revenue and profit are not reported.'],
    }
  }
  const revenueChange = compareWithLastReliableYear(years, year, 'revenue')
  const profitChange = compareWithLastReliableYear(years, year, 'profit')
  const parts = [changeWords('Revenue', revenueChange), changeWords('profit', profitChange)].filter((part) => part !== null)
  const loss = profit !== null && profit.inr < 0
  const facts = [
    revenue && profit
      ? `Revenue was ${formatMoney(revenue.inr)}, with ${profitWords(profit.inr)}.`
      : revenue
        ? `Revenue was ${formatMoney(revenue.inr)}. Profit is not reported.`
        : `The company made ${profitWords(profit?.inr ?? 0)}. Revenue is not reported.`,
  ]

  const base = revenueChange?.from ? revenueChange : profitChange
  if (base?.from && !base.consecutive) {
    facts.push(`Compared with ${base.from}, the last earlier year that can be relied on.`)
  }
  if (revenueChange?.warnings[0]) facts.push(revenueChange.warnings[0])
  if (record.superseded.length > 0) {
    facts.push(`These are the ${record.filing?.revised ? 'revised' : 'latest'} figures. An earlier version is listed under problems.`)
  }

  const headline =
    parts.length === 0
      ? loss
        ? 'First accounts show a loss'
        : 'First accounts on file'
      : parts.length === 2
        ? `${parts[0] ?? ''}, ${(parts[1] ?? '').replace(/^(Moved|Loss)/, (word) => word.toLowerCase())}`
            .replace(', moved', ' and the company moved')
            .replace(', loss', ', and the loss')
            .replace(', profit', ' and profit')
        : (parts[0] ?? '').replace(/^./, (letter) => letter.toUpperCase())

  return { tone: loss ? 'bad' : profit ? 'good' : 'neutral', headline, facts, why: whyItMatters(company, record, revenueChange) }
}

function whyItMatters({ years }: NormalizedCompany, record: YearRecord, revenueChange: Comparison | null): string | null {
  const base = years.find((other) => other.label === revenueChange?.from)
  const costsNow = impliedCosts(record)
  const costsBefore = impliedCosts(base)
  const lost = record.profit !== null && record.profit.inr < 0

  if (lost && base?.revenue && record.revenue && costsNow !== null && costsBefore !== null && costsNow > costsBefore) {
    const fell = record.revenue.inr < base.revenue.inr
    return `${fell ? 'Costs went up while revenue went down' : 'Costs grew faster than revenue'}: about ${formatMoney(costsNow - costsBefore)} more than in ${base.label} (calculated as revenue minus profit). The filings don’t break costs down, so they can’t show which cost caused it.`
  }
  if (lost) return 'The company spent more than it earned.'

  const margins = compareMargins(years, record.year)
  const margin = marginOf(record)
  if (margin === null || margins?.points === null || !margins?.from) {
    return margin === null ? null : `It kept ${formatMoney(margin * 100)} of every ₹100 of revenue as profit.`
  }
  if (Math.abs(margins.points) < 0.05) return `Profit margin held at ${formatMargin(margin)}.`
  return `Profit margin ${margins.points > 0 ? 'rose' : 'fell'} by ${formatPoints(margins.points)} to ${formatMargin(margin)}, compared with ${margins.from}.`
}

export function buildStory(company: NormalizedCompany): StoryEntry[] {
  const known = new Map(company.years.map((record) => [record.year, record]))
  const years = [...new Set([...known.keys(), ...company.events.map((event) => event.year)])].sort((a, b) => a - b)
  return years.map((year): StoryEntry => {
    const record = known.get(year)
    const details = !record
      ? { headline: 'No accounts in this file' }
      : record.status === 'missing'
        ? missingEntry(company, record)
        : record.unitSuspicion
          ? doubtfulEntry(company, record)
          : reportedEntry(company, record)
    return {
      year,
      label: formatYear(year),
      tone: 'neutral',
      headline: '',
      facts: [],
      why: null,
      possible: null,
      sources: record ? sourcesOf(record) : [],
      events: company.events
        .filter((event) => event.year === year)
        .map((event) => {
          const { iso } = event.filing.filed
          return `${event.text}${iso ? ` (filed ${formatDate(iso)})` : ''}`
        }),
      ...details,
    }
  })
}

export interface Summary {
  sentence: string
  note: string | null
}

/** One sentence on where the company stands in a given year. */
export function summarize(company: NormalizedCompany, year: number | null): Summary {
  const { years } = company
  const name = company.name ? shortCompanyName(company.name) : 'This company'
  const record = years.find((item) => item.year === year)
  if (!record) return { sentence: `${name} has no yearly accounts in this file, so its growth and profit can’t be shown.`, note: null }
  if (record.status === 'missing') {
    return { sentence: `${name} has no accounts for ${record.label} in this file.`, note: 'Choose another year to see its figures.' }
  }
  const { revenue, profit, unitSuspicion } = record
  if (unitSuspicion && revenue) {
    return {
      sentence: `${name}’s ${record.label} figures can’t be relied on yet: revenue is filed as only ${formatMoney(revenue.inr)}.`.replace(
        'only ',
        unitSuspicion.revenueIfLikely > revenue.inr ? 'only ' : '',
      ),
      note: likelyUnitReading(years, record),
    }
  }
  if (!revenue) return { sentence: `${name}’s revenue for ${record.label} is not reported.`, note: null }

  const latest = years.filter((item) => item.revenue).at(-1) === record
  const is = latest ? 'is' : 'was'
  const growth = compareWithLastReliableYear(years, record.year, 'revenue')
  const profitGrowth = compareWithLastReliableYear(years, record.year, 'profit')
  const change = growth?.change.kind === 'percent' ? growth.change : null
  const trend =
    !change ? null : Math.abs(change.ratio) < 0.01 ? 'steady' : change.direction === 'up' ? 'growing' : 'shrinking'
  const result = !profit ? null : profit.inr > 0 ? 'profitable' : profit.inr < 0 ? 'making a loss' : 'breaking even'
  const position = [trend, result].filter((word) => word !== null)
  // "growing but making a loss", "shrinking and making a loss", "growing and profitable"
  const joiner = (trend === 'growing') === (result === 'profitable') ? ' and ' : ' but '

  const revenueText = `${record.label} revenue was ${formatMoney(revenue.inr)}${
    change && growth?.from && change.direction !== 'flat'
      ? `, ${formatPercent(Math.abs(change.ratio))} ${change.direction === 'up' ? 'above' : 'below'} ${growth.from}`
      : ''
  }`
  const profitChange = profitGrowth?.change.kind === 'percent' ? profitGrowth.change : null
  const profitText = !profit
    ? 'profit is not reported'
    : profitChange && profitChange.direction !== 'flat'
      ? `profit ${profitChange.direction === 'up' ? 'rose' : 'fell'} ${formatPercent(Math.abs(profitChange.ratio))} to ${formatMoney(profit.inr)}`
      : `it made ${profitWords(profit.inr)}`
  const opening = position.length > 0 ? `${name} ${is} ${position.join(joiner)}: ` : `${name}: `
  const prior = years.find((item) => item.year === record.year - 1)
  const skipped = growth?.from && !growth.consecutive
  return {
    sentence: `${opening}${revenueText}, and ${profitText}.`,
    note: !skipped
      ? null
      : prior?.unitSuspicion
        ? `Compared with ${growth.from ?? ''} because the ${prior.label} figures look filed in the wrong unit.`
        : `Compared with ${growth.from ?? ''} because ${formatYear(record.year - 1)} is not reported.`,
  }
}
E
cat > src/data/analyze.ts <<'E'
import { buildTrend, type TrendPoint } from './chart'
import { normalize } from './normalize'
import { parseFilings } from './parse'
import { rankIssues, runQualityChecks } from './quality'
import { buildStory } from './story'
import type { NormalizedCompany, QualityCheck, QualityIssue, StoryEntry } from './types'

export interface Analysis {
  company: NormalizedCompany
  trend: TrendPoint[]
  story: StoryEntry[]
  checks: QualityCheck[]
  issues: QualityIssue[]
  latestYear: number | null
}

export type AnalysisResult = { ok: true; analysis: Analysis } | { ok: false; title: string; detail: string }

/** The whole pipeline: raw text -> validated -> normalized -> derived. The only entry point the UI needs. */
export function analyze(source: string): AnalysisResult {
  const parsed = parseFilings(source)
  if (!parsed.ok) return parsed
  const company = normalize(parsed.document)
  const checks = runQualityChecks(company)
  return {
    ok: true,
    analysis: {
      company,
      trend: buildTrend(company.years),
      story: buildStory(company),
      checks,
      issues: rankIssues(checks),
      latestYear: company.years.at(-1)?.year ?? null,
    },
  }
}
E
cat > src/test/setup.ts <<'E'
import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach } from 'vitest'

afterEach(cleanup)
E
cat > src/test/helpers.ts <<'E'
import { readFileSync } from 'node:fs'
import { analyze, type Analysis } from '../data/analyze'
import type { CheckId, QualityCheck } from '../data/types'

export const realJson = readFileSync('public/data/filings.json', 'utf8')

export function analysisOf(source: string | object): Analysis {
  const result = analyze(typeof source === 'string' ? source : JSON.stringify(source))
  if (!result.ok) throw new Error(`${result.title}: ${result.detail}`)
  return result.analysis
}

/** Accounts for consecutive years from 2015-16, in lakhs. Null leaves the year out. */
export const accounts = (rows: ([number, number] | null)[], start = 2015): Record<string, unknown>[] =>
  rows.flatMap((row, index) => {
    const year = start + index
    if (!row) return []
    return [
      {
        id: `A${100 + index * 10}`,
        form: 'Accounts',
        filed: `${year + 1}-10-20`,
        financial_year: `${year}-${String((year + 1) % 100).padStart(2, '0')}`,
        unit: 'lakhs',
        revenue: row[0],
        profit: row[1],
      },
    ]
  })

export const fileWith = (filings: unknown[]) => ({ company: 'Test Limited', filings })

export function checkOf(filings: unknown[], id: CheckId): QualityCheck {
  const found = analysisOf(fileWith(filings)).checks.find((item) => item.id === id)
  if (!found) throw new Error(`No check called ${id}`)
  return found
}
E
cat > src/data/values.test.ts <<'E'
import { describe, expect, it } from 'vitest'
import { formatExact, formatMoney, formatPercent, formatYear } from './format'
import { financialYearOf, readDate, readFinancialYear, readUnit, toRupees } from './values'

describe('units', () => {
  it('converts every unit to whole rupees', () => {
    expect(toRupees(1840000, 'rupees')).toBe(1840000)
    expect(toRupees(96.4, 'lakhs')).toBe(9640000)
    expect(toRupees(6.38, 'crores')).toBe(63800000)
  })
  it('reads singular, plural and mixed case, and rejects the rest', () => {
    expect(readUnit('Lakh')).toBe('lakhs')
    expect(readUnit('CRORES')).toBe('crores')
    expect(readUnit('millions')).toBeNull()
    expect(readUnit(7)).toBeNull()
  })
})

describe('Indian number formatting', () => {
  it('groups digits the Indian way', () => expect(formatExact(112460000)).toBe('₹11,24,60,000'))
  it('shortens to lakh and crore', () => {
    expect(formatMoney(112460000)).toBe('₹11.25 crore')
    expect(formatMoney(891000)).toBe('₹8.91 lakh')
    expect(formatMoney(300)).toBe('₹300')
  })
  it('rolls over at one crore instead of showing 100 lakh', () => expect(formatMoney(9999900)).toBe('₹1 crore'))
  it('uses a minus sign for negatives', () => expect(formatMoney(-310000)).toBe('−₹3.1 lakh'))
  it('formats percentages and years', () => {
    expect(formatPercent(0.7627)).toBe('76%')
    expect(formatPercent(0.0764)).toBe('7.6%')
    expect(formatYear(1999)).toBe('FY1999-00')
  })
})

describe('dates and years', () => {
  it('reads ISO and day-first dates', () => {
    expect(readDate('2019-10-29')).toMatchObject({ iso: '2019-10-29', format: 'iso' })
    expect(readDate('29/10/2019')).toMatchObject({ iso: '2019-10-29', format: 'day-first' })
  })
  it('rejects impossible dates', () => {
    expect(readDate('2023-02-30').format).toBe('invalid')
    expect(readDate('soon').format).toBe('invalid')
    expect(readDate(null).format).toBe('missing')
  })
  it('reads financial years only when the halves are consecutive', () => {
    expect(readFinancialYear('2023-24')).toBe(2023)
    expect(readFinancialYear('1999-2000')).toBe(1999)
    expect(readFinancialYear('2023-25')).toBeNull()
    expect(readFinancialYear('2023')).toBeNull()
  })
  it('puts dates in the April to March year', () => {
    expect(financialYearOf('2020-03-31')).toBe(2019)
    expect(financialYearOf('2020-04-01')).toBe(2020)
  })
})
E
cat > src/data/derive.test.ts <<'E'
import { describe, expect, it } from 'vitest'
import { accounts, analysisOf, fileWith } from '../test/helpers'
import { compareAmounts, compareMargins, compareWithLastReliableYear, compareWithPriorYear, marginOf } from './derive'

const yearsOf = (rows: ([number, number] | null)[], extra: unknown[] = []) =>
  analysisOf(fileWith([...extra, ...accounts(rows)])).company.years

describe('comparing two amounts', () => {
  it('gives amount, percentage and direction', () => {
    expect(compareAmounts(150, 100)).toEqual({ kind: 'percent', amount: 50, ratio: 0.5, direction: 'up' })
    expect(compareAmounts(80, 100)).toMatchObject({ ratio: -0.2, direction: 'down' })
  })
  it('missing previous value: no change shown', () => {
    expect(compareAmounts(100, null)).toEqual({ kind: 'none', reason: 'No prior year data' })
  })
  it('missing current value: not reported', () => {
    expect(compareAmounts(null, 100)).toEqual({ kind: 'none', reason: 'Not reported' })
  })
  it('zero previous value: absolute change only', () => {
    const change = compareAmounts(100, 0)
    expect(change).toMatchObject({ kind: 'absolute', amount: 100 })
    expect(change).not.toHaveProperty('ratio')
  })
  it.each([
    [410000, -310000, 'Moved from loss to profit'],
    [-100000, -1300000, 'Loss narrowed by ₹12 lakh'],
    [-1300000, -100000, 'Loss widened by ₹12 lakh'],
    [0, -100000, 'Moved from loss to break-even'],
    [-5, -5, 'Loss unchanged'],
  ])('negative previous value (%i from %i): described, never a percentage', (now, before, text) => {
    const change = compareAmounts(now, before)
    expect(change).toMatchObject({ kind: 'described', text })
    expect(change).not.toHaveProperty('ratio')
  })
  it('a profit that becomes a loss is described too', () => {
    expect(compareAmounts(-2260000, 1820000)).toMatchObject({ kind: 'described', text: 'Moved from profit to loss' })
  })
})

describe('comparing years', () => {
  it('does not call a two-year gap year-over-year, and names both years', () => {
    const years = yearsOf([[100, 10], null, [150, 20]])
    expect(compareWithPriorYear(years, 2017, 'revenue')?.change).toEqual({ kind: 'none', reason: 'No prior year data' })
    expect(compareWithLastReliableYear(years, 2017, 'revenue')).toMatchObject({
      from: 'FY2015-16',
      to: 'FY2017-18',
      consecutive: false,
      change: { kind: 'percent', ratio: 0.5 },
    })
  })
  it('warns when the earlier period was shorter', () => {
    const start = { id: 'A1', form: 'Incorporation', filed: '2015-09-01', financial_year: null }
    const years = yearsOf([[100, 10], [150, 20], [160, 20]], [start])
    expect(compareWithPriorYear(years, 2016, 'revenue')?.warnings).toHaveLength(1)
    expect(compareWithPriorYear(years, 2017, 'revenue')?.warnings).toHaveLength(0)
  })
  it('withholds changes that depend on a doubtful unit, in both directions', () => {
    const years = yearsOf([[100, 10], [120, 12], [1.4, 0.14], [160, 16], [180, 18]])
    expect(compareWithPriorYear(years, 2017, 'revenue')?.change.kind).toBe('withheld')
    expect(compareWithPriorYear(years, 2018, 'revenue')?.change.kind).toBe('withheld')
    expect(compareWithLastReliableYear(years, 2018, 'revenue')?.from).toBe('FY2016-17')
  })
})

describe('profit margin', () => {
  it('is not available when revenue is zero or missing', () => {
    const [zero] = yearsOf([[0, -5]])
    expect(marginOf(zero)).toBeNull()
    expect(marginOf(undefined)).toBeNull()
  })
  it('changes in percentage points', () => {
    const margins = compareMargins(yearsOf([[100, 10], [100, 12.5]]), 2016)
    expect(margins?.points).toBeCloseTo(2.5)
  })
})
E
cat > src/data/quality.test.ts <<'E'
import { describe, expect, it } from 'vitest'
import { accounts, checkOf } from '../test/helpers'

const clean = accounts([[100, 10], [110, 11], [120, 12], [130, 13]])
const edit = (index: number, change: object) => clean.map((filing, i) => (i === index ? { ...filing, ...change } : filing))
const returns = [2015, 2016, 2017, 2018].map((year, i) => ({
  id: `A${105 + i * 10}`,
  form: 'Annual return',
  filed: `${year + 1}-11-20`,
  financial_year: `${year}-${(year + 1) % 100}`,
  shareholders: 2,
}))
const loan = (id: string, form: string, filed: string) => ({ id, form, filed, financial_year: null, lender: 'Bank', amount_inr: 500000 })

describe('each check passes on clean data and fails on bad data', () => {
  it.each([
    ['missing-years', clean, accounts([[100, 10], null, [120, 12]])],
    ['units', clean, edit(1, { revenue: 1.1, profit: 0.11 })],
    ['duplicates', clean, [...clean, clean[1]]],
    ['revisions', clean, [...clean, { ...clean[1], id: 'A999', filed: '2017-12-20', revenue: 111, note: 'Revised' }]],
    ['missing-fields', clean, edit(1, { profit: null })],
    ['invalid-numbers', clean, edit(1, { revenue: 'abc' })],
    ['dates', clean, edit(1, { filed: '2017-13-45' })],
    ['unusual-changes', clean, edit(3, { revenue: 200 })],
    ['short-periods', clean, [{ id: 'A1', form: 'Incorporation', filed: '2015-09-01' }, ...clean]],
    ['annual-returns', [...clean, ...returns], [...clean, ...returns.slice(1)]],
  ] as const)('%s', (id, good, bad) => {
    expect(checkOf([...good], id).status).toBe('passed')
    const failed = checkOf([...bad], id)
    expect(failed.status).toBe('found')
    for (const issue of failed.issues) {
      expect(issue.explanation).not.toBe('')
      expect(issue.handled).not.toBe('')
      expect(issue.action).not.toBe('')
    }
  })

  it('totals: says the check is not possible instead of claiming a pass', () => {
    expect(checkOf(clean, 'totals').status).toBe('not-possible')
  })
})

describe('details', () => {
  it('mixed units at a sensible scale are noted, not alarming', () => {
    const { issues } = checkOf(edit(1, { unit: 'crores', revenue: 1.1, profit: 0.11 }), 'units')
    expect(issues.map((issue) => issue.severity)).toEqual(['low'])
  })
  it('fast but believable growth is not mistaken for a wrong unit', () => {
    expect(checkOf(accounts([[10, 1], [40, 4], [120, 12], [300, 30]]), 'units').status).toBe('passed')
  })
  it('a loan repaid before it was registered is reported', () => {
    const bad = [...clean, loan('B1', 'Loan registered', '2018-01-10'), loan('B2', 'Loan repaid', '2017-01-10')]
    const good = [...clean, loan('B1', 'Loan registered', '2017-01-10'), loan('B2', 'Loan repaid', '2018-01-10')]
    expect(checkOf(bad, 'dates').issues[0]?.title).toMatch(/repaid.*before/)
    expect(checkOf(good, 'dates').status).toBe('passed')
  })
  it('copies that disagree are reported as a conflict', () => {
    const { issues } = checkOf([...clean, { ...clean[1], revenue: 500 }], 'duplicates')
    expect(issues[0]?.severity).toBe('high')
  })
  it('accounts filed much later than usual are mentioned without being called late', () => {
    const { issues } = checkOf(edit(1, { filed: '2018-02-20' }), 'dates')
    expect(issues[0]?.title).toMatch(/later than this company’s usual/)
    expect(issues[0]?.handled).toMatch(/do not call them late/)
  })
})
E
cat > src/data/analyze.test.ts <<'E'
import { describe, expect, it } from 'vitest'
import { accounts, analysisOf, fileWith, realJson } from '../test/helpers'
import { analyze } from './analyze'
import { summarize } from './story'

const real = analysisOf(realJson)
const record = (year: number) => real.company.years.find((item) => item.year === year)

describe('the FileSure sample', () => {
  it('matches the filings, converted by hand', () => {
    expect(real.company.years.map((year) => [year.label, year.revenue?.inr ?? null, year.profit?.inr ?? null])).toEqual([
      ['FY2016-17', 1840000, -310000],
      ['FY2017-18', 9640000, 410000],
      ['FY2018-19', 21470000, 1820000],
      ['FY2019-20', 19830000, -2260000],
      ['FY2020-21', null, null],
      ['FY2021-22', 41290000, 2980000],
      ['FY2022-23', 63800000, 5400000],
      ['FY2023-24', 891000, 77000],
      ['FY2024-25', 112460000, 10230000],
    ])
  })
  it('keeps the source of every figure', () => {
    expect(record(2024)?.revenue?.source).toEqual({
      filingId: 'S1266',
      path: 'filings[18].revenue',
      field: 'revenue',
      original: '1124.6',
      unit: 'lakhs',
    })
  })
  it('doubts the unit of 2023-24 only, and leaves the figure as filed', () => {
    expect(real.company.years.filter((year) => year.unitSuspicion).map((year) => year.label)).toEqual(['FY2023-24'])
    expect(record(2023)?.unitSuspicion).toMatchObject({ likelyUnit: 'crores', revenueIfLikely: 89100000 })
    expect(record(2023)?.revenue?.inr).toBe(891000)
  })
  it('uses the revised 2021-22 accounts and keeps the original', () => {
    expect(record(2021)?.filing?.id).toBe('S1171')
    expect(record(2021)?.superseded.map((filing) => filing.id)).toEqual(['S1166'])
  })
  it('puts the most serious problems first', () => {
    expect(real.issues.slice(0, 3).map((issue) => issue.check)).toEqual(['missing-years', 'units', 'dates'])
  })
  it('uses the filing number as a clue to the loan repayment date', () => {
    expect(real.issues.find((issue) => issue.check === 'dates')?.possible).toMatch(/15 Dec 2022 and 29 Oct 2023/)
  })
  it('summarises the latest year against a year that can be relied on', () => {
    expect(summarize(real.company, 2024)).toEqual({
      sentence:
        'Tarangini Packaging is growing and profitable: FY2024-25 revenue was ₹11.25 crore, 76% above FY2022-23, and profit rose 89% to ₹1.02 crore.',
      note: 'Compared with FY2022-23 because the FY2023-24 figures look filed in the wrong unit.',
    })
  })
  it('tells one story entry per year', () => {
    expect(real.story.map((entry) => entry.headline)).toMatchInlineSnapshot()
  })
})

describe('bad input', () => {
  it.each([
    ['', 'This file is empty'],
    ['{"company": "A", "fil', 'This file isn’t valid JSON'],
    ['[1, 2]', 'This file isn’t laid out as expected'],
    ['null', 'This file isn’t laid out as expected'],
    ['{"company": "A"}', 'There is no filings list in this file'],
    ['{"company": "A", "filings": []}', 'There are no filings yet'],
  ])('%s', (source, title) => expect(analyze(source)).toMatchObject({ ok: false, title }))

  it('survives records of any shape', () => {
    const junk = [null, 4, 'x', [], {}, { form: 3, id: {}, filed: [], unit: {}, revenue: {} }, { form: 'Accounts' }]
    const { company, latestYear, issues } = analysisOf(fileWith([...junk, { form: 'Accounts', financial_year: '2020-21', revenue: 'x' }]))
    expect(company.years).toHaveLength(1)
    expect(latestYear).toBe(2020)
    expect(issues.length).toBeGreaterThan(4)
    expect(summarize(company, latestYear).sentence).toMatch(/not reported/)
  })
  it('handles a file with no accounts', () => {
    const { company } = analysisOf(fileWith([{ id: '1', form: 'Director joined', name: 'A', filed: '2020-01-01' }]))
    expect(summarize(company, null).sentence).toMatch(/no yearly accounts/)
  })
  it('handles thousands of filings quickly', () => {
    const many = Array.from({ length: 10000 }, (_, i) => ({ id: `N${i}`, form: 'Other', filed: '2020-01-01' }))
    const started = performance.now()
    expect(analysisOf(fileWith([...accounts([[1, 1], [2, 1]]), ...many])).company.filings).toHaveLength(10002)
    expect(performance.now() - started).toBeLessThan(3000)
  })
})
E
npx tsc --noEmit -p . 2>&1 | head -30 & npx vitest run -u 2>&1 | tail -70 & wait
sed -n '/toMatchInlineSnapshot/,/^  })/p' src/data/analyze.test.ts
description: Write story rules and tests, then type-check and test together
timeout: 170000
```

</details>

<details><summary>update_plan: </summary>

```
advance: true
```

</details>

<details><summary>Bash: Fix the slow check and headlines, rerun tests, and print the generated wording for review</summary>

```
command: cd C:/dev/filesure
sed -i '/^  JsonObject,$/d' src/data/normalize.ts
cat > /tmp/fix.mjs <<'E'
import fs from 'node:fs'
let f='src/data/quality.ts',s=fs.readFileSync(f,'utf8')
const a=s.indexOf('/** Filing numbers normally rise'),b=s.indexOf('function loanDates(')
s=s.slice(0,a)+`export interface SequenceClue {
  after: Filing
  before: Filing
}

/**
 * Filing numbers normally rise over time, so a number can hint at the real date.
 * Returns the filings whose date does not fit between their numbered neighbours.
 */
export function findOutOfSequence(filings: Filing[]): Map<Filing, SequenceClue> {
  const numbered = filings
    .flatMap((filing) => {
      const digits = /(\\d+)$/.exec(filing.id ?? '')?.[1]
      return digits && filing.filed.iso ? [{ filing, number: Number(digits), date: filing.filed.iso }] : []
    })
    .sort((a, b) => a.number - b.number)
  const gap = THRESHOLDS.sequenceGapDays
  const clues = new Map<Filing, SequenceClue>()
  numbered.forEach((current, index) => {
    const [previous, next] = [numbered[index - 1], numbered[index + 1]]
    if (!previous || !next || previous.date > next.date) return
    if (daysBetween(current.date, previous.date) > gap || daysBetween(next.date, current.date) < -gap) {
      clues.set(current.filing, { after: previous.filing, before: next.filing })
    }
  })
  return clues
}

`+s.slice(b)
const r=(x,y)=>{if(!s.includes(x))throw Error('missing '+x);s=s.replace(x,y)}
r('function loanDates(company: NormalizedCompany)','function loanDates(company: NormalizedCompany, clues: Map<Filing, SequenceClue>)')
r('const clue = dateFromSequence(company.filings, repaid)','const clue = clues.get(repaid)')
r('  const { drafts, used } = loanDates(company)\n  for (const filing of company.filings) {\n    const clue = used.has(filing) ? null : dateFromSequence(company.filings, filing)\n    if (!clue) continue\n',
  '  const clues = findOutOfSequence(company.filings)\n  const { drafts, used } = loanDates(company, clues)\n  for (const [filing, clue] of clues) {\n    if (used.has(filing)) continue\n')
fs.writeFileSync(f,s)
f='src/data/story.ts';s=fs.readFileSync(f,'utf8')
r("        : (parts[0] ?? '').replace(/^./, (letter) => letter.toUpperCase())\n","        : (parts[0] ?? '').replace(/^./, (letter) => letter.toUpperCase())\n  const since = base?.from && !base.consecutive ? ` since ${base.from}` : ''\n")
r("return { tone: loss ? 'bad' : profit ? 'good' : 'neutral', headline,","return { tone: loss ? 'bad' : profit ? 'good' : 'neutral', headline: headline + since,")
fs.writeFileSync(f,s)
E
cp /tmp/fix.mjs ./_fix.mjs && node _fix.mjs && rm _fix.mjs
cat >> src/data/quality.test.ts <<'E'

describe('filing number order', () => {
  const at = (id: string, filed: string) => ({ id, form: 'Other', filed })
  it('flags a date that does not fit its filing number, early or late', () => {
    const early = [at('F1', '2020-01-01'), at('F2', '2016-01-01'), at('F3', '2020-06-01')]
    const late = [at('F1', '2020-01-01'), at('F2', '2024-01-01'), at('F3', '2020-06-01')]
    expect(checkOf(early, 'dates').issues[0]?.title).toMatch(/F2 has a date out of order/)
    expect(checkOf(late, 'dates').issues[0]?.title).toMatch(/F2 has a date out of order/)
  })
  it('accepts dates that rise with the number, even with long gaps', () => {
    expect(checkOf([at('F1', '2015-01-01'), at('F2', '2018-01-01'), at('F3', '2024-01-01')], 'dates').status).toBe('passed')
  })
})
E
npx tsc --noEmit -p . & npx vitest run -u 2>&1 | tail -30 & wait; grep -n 'since FY' src/data/analyze.test.ts
cat > _dump.test.ts <<'E'
import { it } from 'vitest'
import { analysisOf, realJson } from './src/test/helpers'
import { summarize } from './src/data/story'
it('dump',()=>{const a=analysisOf(realJson);for(const i of a.issues)console.log(`[${i.severity}] ${i.title}\n  ${i.explanation}\n  DID: ${i.handled}\n  MAYBE: ${i.possible}\n  DO: ${i.action}`);for(const e of a.story)console.log(`${e.label} ${e.headline}\n  F: ${e.facts.join(' ')}\n  W: ${e.why}\n  P: ${e.possible}\n  E: ${e.events.join(' | ')}`);for(const y of a.company.years)console.log(JSON.stringify(summarize(a.company,y.year)))})
E
npx vitest run _dump.test.ts --silent=false 2>&1 | grep -v '^$' | head -140; rm _dump.test.ts
description: Fix the slow check and headlines, rerun tests, and print the generated wording for review
timeout: 120000
```

</details>

I flipped a sign in the refactor, and the new tests caught it. I'll fix that and write the wording to a file, since the console output was swallowed.

<details><summary>Bash: Rerun type check and tests, print generated wording</summary>

```
command: cd C:/dev/filesure
sed -i 's/daysBetween(next.date, current.date) < -gap/daysBetween(next.date, current.date) > gap/' src/data/quality.ts
cat > dump.test.ts <<'E'
import { writeFileSync } from 'node:fs'
import { it } from 'vitest'
import { analysisOf, realJson } from './src/test/helpers'
import { summarize } from './src/data/story'
it('dump',()=>{const o:string[]=[];const a=analysisOf(realJson);for(const i of a.issues)o.push(`[${i.severity}] ${i.title}\n  ${i.explanation}\n  DID: ${i.handled}\n  MAYBE: ${i.possible}\n  DO: ${i.action}`);for(const e of a.story)o.push(`${e.label} ${e.headline}\n  F: ${e.facts.join(' ')}\n  W: ${e.why}\n  P: ${e.possible}\n  E: ${e.events.join(' | ')}`);for(const y of a.company.years){const s=summarize(a.company,y.year);o.push(s.sentence+' // '+s.note)};writeFileSync('dump.txt',o.join('\n'))})
E
npx tsc --noEmit -p . & npx vitest run 2>&1 | grep -v '^$' | tail -25 & wait; cat dump.txt; rm dump.test.ts dump.txt
description: Rerun type check and tests, print generated wording
timeout: 120000
```

</details>

<details><summary>update_plan: </summary>

```
advance: true
```

</details>

<details><summary>Bash: Write design tokens, store, app shell, and shared UI and chart components</summary>

```
command: cd C:/dev/filesure
cat > _fix.mjs <<'E'
import fs from 'node:fs'
const f='src/data/story.ts';let s=fs.readFileSync(f,'utf8')
const r=(x,y)=>{if(!s.includes(x))throw Error('missing '+x);s=s.replace(x,y)}
r("import { sourceOf } from './quality'","import { findOutOfSequence, sourceOf } from './quality'")
r("  const known = new Map(","  const doubtfulDates = findOutOfSequence(company.filings)\n  const known = new Map(")
r("return `${event.text}${iso ? ` (filed ${formatDate(iso)})` : ''}`","const doubt = doubtfulDates.has(event.filing) ? ', but this date looks wrong' : ''\n          return `${event.text}${iso ? ` (filed ${formatDate(iso)}${doubt})` : ''}`")
fs.writeFileSync(f,s)
E
node _fix.mjs && rm _fix.mjs
mkdir -p src/shared/{ui,chart}
cat > src/app/tokens.css <<'E'
:root {
  /* Colour */
  --ground: #f1f5f7;
  --surface: #ffffff;
  --surface-sunk: #f7f9fa;
  --ink: #15232c;
  --ink-soft: #4a5b66;
  --line: #d6dfe4;
  --accent: #00739b;
  --accent-ink: #005a7a;
  --accent-wash: #e3f1f6;
  --nav: #123440;
  --nav-ink: #ffffff;
  --nav-soft: #b9ced6;
  --nav-raised: #1f4a59;
  --good: #1a7340;
  --bad: #b3261e;
  --bad-wash: #fbeceb;
  --warn: #c27a00;
  --warn-ink: #7a4a00;
  --warn-wash: #fdf2da;
  --glass: rgb(255 255 255 / 0.86);

  /* Type */
  --sans: 'IBM Plex Sans', system-ui, sans-serif;
  --serif: 'Source Serif 4 Variable', Georgia, serif;
  --text-xs: 0.8125rem;
  --text-sm: 0.875rem;
  --text-md: 1rem;
  --text-lg: 1.1875rem;
  --text-xl: 1.5rem;
  --text-lead: clamp(1.375rem, 1.1rem + 1.05vw, 1.875rem);
  --text-figure: clamp(1.75rem, 1.4rem + 1.1vw, 2.25rem);

  /* Space */
  --s1: 0.25rem;
  --s2: 0.5rem;
  --s3: 0.75rem;
  --s4: 1rem;
  --s5: 1.5rem;
  --s6: 2rem;
  --s7: 3rem;
  --s8: 4.5rem;

  /* Shape, depth and motion */
  --radius-sm: 6px;
  --radius-lg: 14px;
  --shadow-float: 0 12px 32px rgb(18 52 64 / 0.2);
  --quick: 160ms;
}
E
cat > src/app/global.css <<'E'
*,
*::before,
*::after {
  box-sizing: border-box;
}
html {
  color-scheme: light;
  scroll-behavior: smooth;
  scroll-padding-top: 6rem;
  -webkit-text-size-adjust: 100%;
}
body {
  margin: 0;
  background: var(--ground);
  color: var(--ink);
  font: 400 var(--text-md) / 1.5 var(--sans);
  font-variant-numeric: tabular-nums;
}
h1,
h2,
h3,
p,
ul,
ol,
dl,
dd {
  margin: 0;
  padding: 0;
}
ul,
ol {
  list-style: none;
}
h2 {
  font: 600 var(--text-xl) / 1.25 var(--sans);
  letter-spacing: -0.01em;
}
h3 {
  font: 600 var(--text-lg) / 1.35 var(--sans);
}
p,
h1,
h2,
h3,
li,
dd {
  overflow-wrap: anywhere;
}
a {
  color: var(--accent-ink);
  text-underline-offset: 0.2em;
}
button,
select {
  font: inherit;
  color: inherit;
}
button,
select,
summary {
  cursor: pointer;
}
:focus-visible {
  outline: 3px solid var(--accent);
  outline-offset: 2px;
}
.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}
.button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--s2);
  min-height: 44px;
  padding: var(--s2) var(--s4);
  border: 1px solid var(--line);
  border-radius: var(--radius-sm);
  background: var(--surface);
  font-weight: 500;
  font-size: var(--text-sm);
}
.button:hover {
  border-color: var(--accent);
}
@media (prefers-reduced-motion: reduce) {
  html {
    scroll-behavior: auto;
  }
  *,
  *::before,
  *::after {
    transition-duration: 0.01ms !important;
    animation-duration: 0.01ms !important;
  }
}
E
cat > src/app/store.ts <<'E'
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
E
cat > src/main.tsx <<'E'
import '@fontsource/ibm-plex-sans/400.css'
import '@fontsource/ibm-plex-sans/500.css'
import '@fontsource/ibm-plex-sans/600.css'
import '@fontsource-variable/source-serif-4/index.css'
import './app/tokens.css'
import './app/global.css'
import { MotionConfig } from 'motion/react'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import { App } from './app/App'

const root = document.getElementById('root')
if (!root) throw new Error('The page is missing its root element')

createRoot(root).render(
  <StrictMode>
    <MotionConfig reducedMotion="user" transition={{ duration: 0.16 }}>
      <BrowserRouter basename={import.meta.env.BASE_URL}>
        <App />
      </BrowserRouter>
    </MotionConfig>
  </StrictMode>,
)
E
cat > src/app/App.tsx <<'E'
import { useEffect } from 'react'
import { Link, Route, Routes } from 'react-router'
import { Overview } from '../features/overview/Overview'
import { StatusMessage } from '../shared/ui/StatusMessage'
import { Shell } from './Shell'
import { useCompany } from './store'

function Home() {
  const { view, fileName, selectedYear, loadSample, selectYear } = useCompany()

  if (view.status === 'loading') return <StatusMessage title="Reading the filings…" busy />
  if (view.status === 'error') {
    return (
      <StatusMessage title={view.title} detail={view.detail} fileName={fileName}>
        <button type="button" className="button" onClick={() => void loadSample()}>
          {fileName === null ? 'Try again' : 'Back to the sample company'}
        </button>
      </StatusMessage>
    )
  }
  return <Overview analysis={view.analysis} year={selectedYear} onSelectYear={selectYear} />
}

export function App() {
  const loadSample = useCompany((state) => state.loadSample)
  const name = useCompany((state) => (state.view.status === 'ready' ? state.view.analysis.company.name : null))

  useEffect(() => void loadSample(), [loadSample])
  useEffect(() => {
    document.title = name ? `${name}: company story` : 'Company story'
  }, [name])

  return (
    <Shell>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route
          path="*"
          element={
            <StatusMessage title="There is no page here" detail="The address may be mistyped or out of date.">
              <Link className="button" to="/">
                Go to the company story
              </Link>
            </StatusMessage>
          }
        />
      </Routes>
    </Shell>
  )
}
E
cat > src/app/Shell.tsx <<'E'
import { FolderOpen, Menu, X } from 'lucide-react'
import { motion } from 'motion/react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { formatYear } from '../data/format'
import styles from './Shell.module.css'
import { useCompany } from './store'
import { useActiveSection } from './useActiveSection'

const SECTIONS = [
  { id: 'glance', label: 'At a glance' },
  { id: 'story', label: 'Year by year' },
  { id: 'problems', label: 'Problems found' },
]

function OpenFile({ onOpened }: { onOpened?: () => void }) {
  const input = useRef<HTMLInputElement>(null)
  const openFile = useCompany((state) => state.openFile)
  return (
    <div className={styles.openFile}>
      <button type="button" className={styles.openButton} onClick={() => input.current?.click()}>
        <FolderOpen size={18} aria-hidden />
        Open a filings file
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
          onOpened?.()
          window.scrollTo(0, 0)
          void openFile(file)
        }}
      />
      <p>JSON files only. Your file stays in this browser.</p>
    </div>
  )
}

function Navigation({ onNavigate }: { onNavigate?: () => void }) {
  const ready = useCompany((state) => state.view.status === 'ready')
  const active = useActiveSection(SECTIONS.map((section) => section.id), ready)
  return (
    <>
      {ready && (
        <nav aria-label="Sections of this page">
          <ul>
            {SECTIONS.map(({ id, label }) => (
              <li key={id}>
                <a href={`#${id}`} aria-current={active === id ? 'location' : undefined} onClick={onNavigate}>
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}
      <OpenFile onOpened={onNavigate} />
    </>
  )
}

function Drawer({ onClose }: { onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => dialog.current?.showModal(), [])
  return (
    <dialog
      ref={dialog}
      className={styles.drawer}
      aria-label="Menu"
      onClose={onClose}
      onClick={(event) => event.target === dialog.current && onClose()}
    >
      <motion.div className={styles.drawerPanel} initial={{ x: '-100%' }} animate={{ x: 0 }}>
        <button type="button" className={styles.iconButton} aria-label="Close menu" onClick={onClose}>
          <X aria-hidden />
        </button>
        <Navigation onNavigate={onClose} />
      </motion.div>
    </dialog>
  )
}

function YearSelect() {
  const { view, selectedYear, selectYear } = useCompany()
  if (view.status !== 'ready' || selectedYear === null) return null
  return (
    <label className={styles.year}>
      <span>Financial year</span>
      <select value={selectedYear} onChange={(event) => selectYear(Number(event.target.value))}>
        {[...view.analysis.company.years].reverse().map((record) => (
          <option key={record.year} value={record.year}>
            {formatYear(record.year)}
            {record.status === 'missing' ? ' (not reported)' : ''}
          </option>
        ))}
      </select>
    </label>
  )
}

export function Shell({ children }: { children: ReactNode }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const { view, fileName, loadSample } = useCompany()
  const company = view.status === 'ready' ? view.analysis.company : null

  return (
    <div className={styles.shell}>
      <a className={styles.skip} href="#main">
        Skip to content
      </a>
      <aside className={styles.sidebar}>
        <p className={styles.product}>Company story</p>
        <Navigation />
      </aside>
      <div className={styles.page}>
        <header className={styles.header}>
          <button type="button" className={styles.menuButton} aria-label="Open menu" onClick={() => setMenuOpen(true)}>
            <Menu aria-hidden />
          </button>
          <div className={styles.identity}>
            <h1>{company ? (company.name ?? 'Company name not reported') : 'Company story'}</h1>
            {company?.note && <p>{company.note}</p>}
          </div>
          <YearSelect />
        </header>
        <main id="main" tabIndex={-1} className={styles.main}>
          {view.status === 'ready' && fileName !== null && (
            <p className={styles.fileBar}>
              <span>
                Showing <strong>{fileName}</strong>
              </span>
              <button type="button" className="button" onClick={() => void loadSample()}>
                Back to the sample company
              </button>
            </p>
          )}
          {children}
        </main>
      </div>
      {menuOpen && <Drawer onClose={() => setMenuOpen(false)} />}
    </div>
  )
}
E
cat > src/app/useActiveSection.ts <<'E'
import { useEffect, useState } from 'react'

/** The section currently being read: the last one whose top has passed the upper part of the window. */
export function useActiveSection(ids: string[], enabled: boolean): string | null {
  const [active, setActive] = useState<string | null>(ids[0] ?? null)
  const key = ids.join(' ')

  useEffect(() => {
    if (!enabled) return
    const update = () => {
      const all = key.split(' ')
      const passed = all.filter((id) => {
        const top = document.getElementById(id)?.getBoundingClientRect().top
        return top !== undefined && top < window.innerHeight * 0.35
      })
      setActive(passed.at(-1) ?? all[0] ?? null)
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [enabled, key])

  return active
}
E
cat > src/app/Shell.module.css <<'E'
.shell {
  display: grid;
  grid-template-columns: 13.5rem minmax(0, 1fr);
  min-height: 100vh;
}
.skip {
  position: fixed;
  top: var(--s2);
  left: var(--s2);
  z-index: 30;
  padding: var(--s2) var(--s4);
  border-radius: var(--radius-sm);
  background: var(--surface);
  transform: translateY(-200%);
}
.skip:focus {
  transform: none;
}
.sidebar {
  position: sticky;
  top: 0;
  display: flex;
  flex-direction: column;
  height: 100vh;
  padding: var(--s5) var(--s3);
  background: var(--nav);
  color: var(--nav-ink);
}
.product {
  padding: 0 var(--s3) var(--s5);
  font: 600 var(--text-lg) / 1.2 var(--serif);
}
.sidebar nav a,
.drawerPanel nav a {
  display: flex;
  align-items: center;
  min-height: 44px;
  padding: 0 var(--s3);
  border-radius: var(--radius-sm);
  color: var(--nav-soft);
  font-size: var(--text-sm);
  font-weight: 500;
  text-decoration: none;
  transition: background var(--quick);
}
.sidebar nav a:hover,
.drawerPanel nav a:hover,
.sidebar nav a[aria-current],
.drawerPanel nav a[aria-current] {
  background: var(--nav-raised);
  color: var(--nav-ink);
}
.openFile {
  margin-top: auto;
}
.openFile p {
  padding: var(--s2) var(--s3) 0;
  color: var(--nav-soft);
  font-size: var(--text-xs);
}
.openButton {
  display: flex;
  align-items: center;
  gap: var(--s2);
  width: 100%;
  min-height: 44px;
  padding: 0 var(--s3);
  border: 1px solid var(--nav-soft);
  border-radius: var(--radius-sm);
  background: none;
  font-size: var(--text-sm);
  font-weight: 500;
}
.openButton:hover {
  background: var(--nav-raised);
}
.sidebar :focus-visible,
.drawerPanel :focus-visible {
  outline-color: var(--nav-ink);
}
.page {
  min-width: 0;
}
.header {
  position: sticky;
  top: 0;
  z-index: 10;
  display: flex;
  align-items: center;
  gap: var(--s4);
  padding: var(--s3) var(--s6);
  border-bottom: 1px solid var(--line);
  background: var(--surface);
}
.identity {
  flex: 1;
  min-width: 0;
}
.identity h1,
.identity p {
  display: -webkit-box;
  overflow: hidden;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
}
.identity h1 {
  font: 600 var(--text-lg) / 1.3 var(--sans);
}
.identity p {
  color: var(--ink-soft);
  font-size: var(--text-xs);
}
.menuButton,
.iconButton {
  display: grid;
  place-items: center;
  flex: none;
  width: 44px;
  height: 44px;
  border: 0;
  border-radius: var(--radius-sm);
  background: none;
}
.menuButton {
  display: none;
}
.year {
  display: flex;
  align-items: center;
  gap: var(--s2);
  flex: none;
  font-size: var(--text-sm);
}
.year span {
  color: var(--ink-soft);
}
.year select {
  min-height: 44px;
  padding: 0 var(--s3);
  border: 1px solid var(--line);
  border-radius: var(--radius-sm);
  background: var(--surface);
  font-weight: 600;
}
.main {
  max-width: 82rem;
  margin: 0 auto;
  padding: var(--s5) var(--s6) var(--s8);
}
.main:focus {
  outline: none;
}
.fileBar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--s2) var(--s4);
  margin-bottom: var(--s5);
  padding: var(--s2) var(--s2) var(--s2) var(--s4);
  border-radius: var(--radius-sm);
  background: var(--accent-wash);
}
.fileBar span {
  min-width: 0;
}
.drawer {
  width: 100%;
  max-width: none;
  height: 100%;
  max-height: none;
  margin: 0;
  padding: 0;
  border: 0;
  background: none;
}
.drawer::backdrop {
  background: rgb(18 52 64 / 0.5);
}
.drawerPanel {
  display: flex;
  flex-direction: column;
  width: min(18rem, 85vw);
  height: 100%;
  padding: var(--s3);
  background: var(--nav);
  color: var(--nav-ink);
}
@media (max-width: 1023px) {
  .shell {
    grid-template-columns: minmax(0, 1fr);
  }
  .sidebar {
    display: none;
  }
  .menuButton {
    display: grid;
    margin-left: calc(var(--s2) * -1);
  }
  .header {
    padding-inline: var(--s5);
  }
  .main {
    padding-inline: var(--s5);
  }
}
@media (max-width: 599px) {
  .header {
    gap: var(--s2);
    padding: var(--s2) var(--s4);
  }
  .identity h1 {
    font-size: var(--text-md);
  }
  .identity p,
  .year span {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
  }
  .year select {
    max-width: 8.5rem;
  }
  .main {
    padding: var(--s4) var(--s4) var(--s7);
  }
}
E
cat > src/shared/ui/StatusMessage.tsx <<'E'
import type { ReactNode } from 'react'
import styles from './StatusMessage.module.css'

interface Props {
  title: string
  detail?: string
  fileName?: string | null
  busy?: boolean
  children?: ReactNode
}

/** Loading, empty and error states. */
export function StatusMessage({ title, detail, fileName, busy = false, children }: Props) {
  return (
    <section className={styles.message} role={busy ? 'status' : 'alert'} aria-busy={busy}>
      {fileName && <p className={styles.file}>{fileName}</p>}
      <h2>{title}</h2>
      {detail && <p>{detail}</p>}
      {children}
    </section>
  )
}
E
cat > src/shared/ui/StatusMessage.module.css <<'E'
.message {
  display: grid;
  justify-items: start;
  gap: var(--s3);
  max-width: 34rem;
  padding: var(--s8) 0;
}
.message h2 {
  font: 500 var(--text-lead) / 1.25 var(--serif);
}
.message p {
  color: var(--ink-soft);
}
.message .file {
  max-width: 100%;
  padding: var(--s1) var(--s3);
  border-radius: var(--radius-sm);
  background: var(--accent-wash);
  color: var(--ink);
  font-size: var(--text-sm);
}
E
cat > src/shared/ui/Figure.tsx <<'E'
import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import { formatExact, formatMoney } from '../../data/format'
import type { Money } from '../../data/types'
import styles from './Figure.module.css'

const EDGE = 12

/** An amount that opens to show its exact value and the filing it came from. */
export function Figure({ money, label }: { money: Money; label: string }) {
  const [open, setOpen] = useState(false)
  const [shift, setShift] = useState(0)
  const wrapper = useRef<HTMLSpanElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const id = useId()
  const { source, inr } = money

  useEffect(() => {
    if (!open) return
    const close = (event: Event) => {
      if (event instanceof KeyboardEvent ? event.key === 'Escape' : !wrapper.current?.contains(event.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('keydown', close)
    document.addEventListener('pointerdown', close)
    return () => {
      document.removeEventListener('keydown', close)
      document.removeEventListener('pointerdown', close)
    }
  }, [open])

  // Keep the panel inside the window on narrow screens.
  useLayoutEffect(() => {
    if (!open || !wrapper.current || !panel.current) return
    const start = wrapper.current.getBoundingClientRect().left
    const overflow = start + panel.current.offsetWidth + EDGE - document.documentElement.clientWidth
    setShift(overflow > 0 ? -Math.min(overflow, start - EDGE) : 0)
  }, [open])

  return (
    <span className={styles.wrapper} ref={wrapper}>
      <button
        type="button"
        className={styles.value}
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        aria-label={`${label}: ${formatMoney(inr)}. Show source`}
        onClick={() => setOpen(!open)}
      >
        {formatMoney(inr)}
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            ref={panel}
            id={id}
            className={styles.panel}
            style={{ left: shift }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <dl>
              <div>
                <dt>Exact amount</dt>
                <dd>{formatExact(inr)}</dd>
              </div>
              <div>
                <dt>As filed</dt>
                <dd>
                  {source.original} {source.unit}
                </dd>
              </div>
              <div>
                <dt>Filing</dt>
                <dd>{source.filingId ?? 'No filing number'}</dd>
              </div>
              <div>
                <dt>Place in file</dt>
                <dd>{source.path}</dd>
              </div>
            </dl>
          </motion.div>
        )}
      </AnimatePresence>
    </span>
  )
}
E
cat > src/shared/ui/Figure.module.css <<'E'
.wrapper {
  position: relative;
  display: inline-block;
}
.value {
  padding: 0;
  border: 0;
  background: none;
  font: inherit;
  letter-spacing: inherit;
  text-align: inherit;
  text-decoration: underline dotted var(--accent) 1.5px;
  text-underline-offset: 0.22em;
}
.value:hover {
  text-decoration-style: solid;
}
.panel {
  position: absolute;
  top: calc(100% + var(--s2));
  z-index: 5;
  width: min(18rem, calc(100vw - 1.5rem));
  padding: var(--s3) var(--s4);
  border: 1px solid var(--line);
  border-radius: var(--radius-sm);
  background: var(--glass);
  backdrop-filter: blur(14px);
  box-shadow: var(--shadow-float);
  font: 400 var(--text-sm) / 1.4 var(--sans);
  letter-spacing: 0;
}
.panel dl > div {
  display: flex;
  justify-content: space-between;
  gap: var(--s4);
  padding: var(--s1) 0;
}
.panel dt {
  flex: none;
  color: var(--ink-soft);
}
.panel dd {
  font-weight: 500;
  text-align: right;
}
E
cat > src/shared/chart/Chart.tsx <<'E'
import { BarChart, ScatterChart } from 'echarts/charts'
import { DataZoomComponent, GridComponent, TitleComponent, TooltipComponent } from 'echarts/components'
import { init, use as register, type EChartsCoreOption, type EChartsType } from 'echarts/core'
import { SVGRenderer } from 'echarts/renderers'
import { useEffect, useRef } from 'react'

register([BarChart, ScatterChart, DataZoomComponent, GridComponent, TitleComponent, TooltipComponent, SVGRenderer])

interface Props {
  /** Builds the chart for the width available, so labels can adapt. */
  build: (width: number) => EChartsCoreOption
  label: string
  className?: string
  /** Called with the category index when a column is clicked or tapped. */
  onPick?: (index: number) => void
}

/** The only place that talks to ECharts. */
export function Chart({ build, label, className, onPick }: Props) {
  const host = useRef<HTMLDivElement>(null)
  const chart = useRef<EChartsType | null>(null)
  const latest = useRef({ build, onPick })

  useEffect(() => {
    latest.current = { build, onPick }
    const { current } = chart
    if (current) current.setOption(build(current.getWidth()), { notMerge: true })
  }, [build, onPick])

  useEffect(() => {
    const element = host.current
    if (!element) return
    const instance = init(element, undefined, { renderer: 'svg' })
    chart.current = instance
    instance.setOption(latest.current.build(instance.getWidth()))
    instance.getZr().on('click', (event) => {
      const index: unknown = instance.convertFromPixel({ xAxisIndex: 0 }, event.offsetX)
      if (typeof index === 'number' && index >= 0) latest.current.onPick?.(index)
    })
    const observer = new ResizeObserver(() => {
      if (element.clientWidth === instance.getWidth() && element.clientHeight === instance.getHeight()) return
      instance.resize()
      instance.setOption(latest.current.build(instance.getWidth()), { notMerge: true })
    })
    observer.observe(element)
    return () => {
      observer.disconnect()
      instance.dispose()
      chart.current = null
    }
  }, [])

  return <div ref={host} role="img" aria-label={label} className={className} />
}
E
npx tsc --noEmit -p . 2>&1 | head
description: Write design tokens, store, app shell, and shared UI and chart components
```

</details>

Now the Overview itself.

<details><summary>Bash: Write the Overview screen, then type-check, lint and build in parallel</summary>

```
command: cd C:/dev/filesure
cat > src/shared/token.ts <<'E'
/** Reads a design token for code that cannot use CSS variables, such as charts. */
export const token = (name: string): string =>
  getComputedStyle(document.documentElement).getPropertyValue(name).trim()
E
cat > src/features/overview/kpis.ts <<'E'
import {
  compareMargins,
  compareWithLastReliableYear,
  compareWithPriorYear,
  marginOf,
  type Metric,
} from '../../data/derive'
import { formatMargin, formatMoney, formatPercent, formatPoints, formatYear } from '../../data/format'
import type { Comparison, Direction, Money, YearRecord } from '../../data/types'

export interface Kpi {
  id: string
  label: string
  money: Money | null
  /** Used when the value is not an amount, or is not reported. */
  text: string
  change: { text: string; direction: Direction; tone: 'good' | 'bad' | 'neutral' } | null
  previous: string
  warnings: string[]
}

const toneOf = (direction: Direction) => (direction === 'up' ? 'good' : direction === 'down' ? 'bad' : 'neutral')

function changeOf(comparison: Comparison | null): Kpi['change'] {
  if (!comparison?.from) return null
  const { change, from } = comparison
  if (change.kind === 'none' || change.kind === 'withheld') return null
  const amount = `${change.amount < 0 ? '−' : '+'}${formatMoney(Math.abs(change.amount))}`
  const text =
    change.direction === 'flat'
      ? `No change since ${from}`
      : change.kind === 'percent'
        ? `${formatPercent(Math.abs(change.ratio))} ${change.direction} on ${from} (${amount})`
        : change.kind === 'described'
          ? `${change.text} since ${from}`
          : `${amount} on ${from}. ${change.reason}`
  return { text, direction: change.direction, tone: toneOf(change.direction) }
}

function amountKpi(years: YearRecord[], record: YearRecord, metric: Metric, label: string): Kpi {
  const prior = compareWithPriorYear(years, record.year, metric)
  const before = years.find((item) => item.year === record.year - 1)
  const priorLabel = formatYear(record.year - 1)
  const reliable = compareWithLastReliableYear(years, record.year, metric)
  const money = record[metric]
  return {
    id: metric,
    label,
    money,
    text: 'Not reported',
    change: changeOf(reliable),
    previous: !before
      ? 'No prior year data'
      : `${priorLabel}: ${before[metric] ? formatMoney(before[metric].inr) : 'Not reported'}${
          prior?.change.kind === 'withheld' && before.unitSuspicion ? ' as filed, unit in doubt' : ''
        }`,
    warnings: [
      ...(record.unitSuspicion && money ? ['Shown as filed. The unit looks wrong, so no change is shown.'] : []),
      ...(reliable?.warnings ?? []),
    ],
  }
}

export function buildKpis(years: YearRecord[], year: number): Kpi[] {
  const record = years.find((item) => item.year === year)
  if (!record) return []
  const margin = marginOf(record)
  const before = marginOf(years.find((item) => item.year === year - 1))
  const margins = compareMargins(years, year)
  const points = margins?.points ?? null
  const direction: Direction = points === null || Math.abs(points) < 0.05 ? 'flat' : points > 0 ? 'up' : 'down'
  return [
    amountKpi(years, record, 'revenue', 'Revenue'),
    amountKpi(years, record, 'profit', 'Net profit'),
    {
      id: 'margin',
      label: 'Profit margin',
      money: null,
      text: margin === null ? 'Not available' : formatMargin(margin),
      change:
        points === null
          ? null
          : {
              text:
                direction === 'flat'
                  ? `No change since ${margins?.from ?? ''}`
                  : `${formatPoints(points)} ${direction} on ${margins?.from ?? ''}`,
              direction,
              tone: toneOf(direction),
            },
      previous:
        before === null ? 'No prior year data' : `${formatYear(year - 1)}: ${formatMargin(before)}`,
      warnings: [],
    },
  ]
}
E
cat > src/features/overview/KpiPanel.tsx <<'E'
import { ArrowDown, ArrowUp, Equal } from 'lucide-react'
import type { YearRecord } from '../../data/types'
import { Figure } from '../../shared/ui/Figure'
import { buildKpis } from './kpis'
import styles from './KpiPanel.module.css'

const ICONS = { up: ArrowUp, down: ArrowDown, flat: Equal }

export function KpiPanel({ years, year }: { years: YearRecord[]; year: number }) {
  return (
    <section className={styles.panel} aria-label="Key figures">
      <ul className={styles.list}>
        {buildKpis(years, year).map((kpi) => {
          const Icon = kpi.change ? ICONS[kpi.change.direction] : null
          return (
            <li key={kpi.id}>
              <h2>{kpi.label}</h2>
              <p className={kpi.money || kpi.id === 'margin' ? styles.value : styles.absent}>
                {kpi.money ? <Figure key={year} money={kpi.money} label={kpi.label} /> : kpi.text}
              </p>
              {kpi.change && Icon && (
                <p className={styles.change} data-tone={kpi.change.tone}>
                  <Icon size={16} strokeWidth={2.5} aria-hidden />
                  <span>{kpi.change.text}</span>
                </p>
              )}
              <p className={styles.previous}>{kpi.previous}</p>
              {kpi.warnings.map((warning) => (
                <p key={warning} className={styles.warning}>
                  {warning}
                </p>
              ))}
            </li>
          )
        })}
      </ul>
      <p className={styles.unreported}>
        <strong>Total assets and total liabilities: Not reported.</strong> These filings give revenue and profit only.
      </p>
    </section>
  )
}
E
cat > src/features/overview/KpiPanel.module.css <<'E'
.panel {
  border-radius: var(--radius-lg);
  background: var(--surface);
}
.list {
  display: grid;
  grid-template-columns: 1.15fr 1.15fr 1fr;
  padding: var(--s4) 0 var(--s3);
}
.list li {
  padding: 0 var(--s5);
}
.list li + li {
  border-left: 1px solid var(--line);
}
.list h2 {
  color: var(--ink-soft);
  font-size: var(--text-sm);
  font-weight: 500;
  letter-spacing: 0;
}
.value,
.absent {
  font: 600 var(--text-figure) / 1.25 var(--sans);
  letter-spacing: -0.02em;
}
.absent {
  color: var(--ink-soft);
  font-size: var(--text-xl);
  font-weight: 500;
  line-height: 1.8;
}
.change {
  display: flex;
  gap: var(--s1);
  margin-top: var(--s1);
  font-size: var(--text-sm);
  font-weight: 500;
}
.change svg {
  flex: none;
  margin-top: 0.15rem;
}
.change[data-tone='good'] {
  color: var(--good);
}
.change[data-tone='bad'] {
  color: var(--bad);
}
.previous,
.warning {
  color: var(--ink-soft);
  font-size: var(--text-sm);
}
.warning {
  color: var(--warn-ink);
}
.unreported {
  padding: var(--s2) var(--s5);
  border-top: 1px solid var(--line);
  color: var(--ink-soft);
  font-size: var(--text-sm);
}
.unreported strong {
  color: var(--ink);
  font-weight: 500;
}
@media (max-width: 767px) {
  .list {
    grid-template-columns: 1fr;
    padding: 0 var(--s4);
  }
  .list li {
    padding: var(--s4) 0;
  }
  .list li + li {
    border-top: 1px solid var(--line);
    border-left: 0;
  }
  .unreported {
    padding: var(--s3) var(--s4);
  }
}
E
cat > src/features/overview/trendOption.ts <<'E'
import type { EChartsCoreOption } from 'echarts/core'
import { THRESHOLDS } from '../../config/thresholds'
import type { TrendPoint } from '../../data/chart'
import { formatMargin, formatMoney } from '../../data/format'
import { token } from '../../shared/token'

interface Settings {
  points: TrendPoint[]
  selectedYear: number
  showLikelyUnit: boolean
  width: number
}

const NARROW = 520

function tooltip(point: TrendPoint | undefined, showLikelyUnit: boolean): string {
  if (!point) return ''
  const row = (name: string, value: string) =>
    `<div style="display:flex;justify-content:space-between;gap:24px"><span>${name}</span><b>${value}</b></div>`
  if (point.missing) return `<b>${point.label}</b><br>No accounts in this file`
  const lines = [
    `<b>${point.label}</b>`,
    row('Revenue', point.revenue === null ? 'Not reported' : formatMoney(point.revenue)),
    row('Net profit', point.profit === null ? 'Not reported' : formatMoney(point.profit)),
    row('Profit margin', point.margin === null ? 'Not available' : formatMargin(point.margin)),
  ]
  if (point.ifLikelyUnit) {
    lines.push('Shown as filed. The unit looks wrong.')
    if (showLikelyUnit) {
      lines.push(row(`Revenue if in ${point.ifLikelyUnit.unit}`, formatMoney(point.ifLikelyUnit.revenue)))
    }
  }
  return lines.join('')
}

/** Revenue above, profit below: two panels that share years but not a scale. */
export function trendOption({ points, selectedYear, showLikelyUnit, width }: Settings): EChartsCoreOption {
  const narrow = width < NARROW
  const zoom = points.length >= THRESHOLDS.chartZoomFrom
  const ink = token('--ink')
  const soft = token('--ink-soft')
  const line = token('--line')
  const accent = token('--accent')
  const bad = token('--bad')
  const warn = token('--warn')
  const text = { fontFamily: token('--sans'), fontSize: 12, color: soft }
  const left = narrow ? 58 : 72
  const labels = points.map((point) => point.label)

  // Tints the selected year; the array has one colour per category, so it never repeats.
  const bands = {
    show: true,
    areaStyle: {
      color: points.map((point) => (point.year === selectedYear ? token('--accent-wash') : 'transparent')),
    },
  }
  const axis = (gridIndex: number, showLabels: boolean) => ({
    type: 'category',
    gridIndex,
    data: labels,
    axisTick: { show: false },
    axisLine: { lineStyle: { color: line }, onZero: true },
    splitArea: bands,
    axisLabel: {
      ...text,
      show: showLabels,
      margin: 10,
      hideOverlap: true,
      fontSize: narrow ? 11 : 12,
      formatter: (label: string) => (narrow ? `’${label.slice(-2)}` : label.slice(2)),
    },
  })
  const scale = (gridIndex: number, splitNumber: number) => ({
    type: 'value',
    gridIndex,
    splitNumber,
    axisLabel: { ...text, fontSize: narrow ? 11 : 12, formatter: (value: number) => formatMoney(value).replace(' crore', ' cr') },
    splitLine: { lineStyle: { color: line } },
  })
  const title = (name: string, top: string | number) => ({
    text: name,
    left: 0,
    top,
    textStyle: { ...text, color: ink, fontSize: 13, fontWeight: 600 },
  })
  const bar = { type: 'bar', barMaxWidth: 34, barCategoryGap: '35%', cursor: 'pointer' }

  const guess = (metric: 'revenue' | 'profit', gridIndex: number) => ({
    ...bar,
    name: `${metric}-guess`,
    xAxisIndex: gridIndex,
    yAxisIndex: gridIndex,
    barGap: '-100%',
    z: 1,
    itemStyle: { color: token('--warn-wash'), borderColor: warn, borderWidth: 1.5, borderType: 'dashed', borderRadius: [4, 4, 0, 0] },
    data: points.map((point) => (showLikelyUnit ? (point.ifLikelyUnit?.[metric] ?? null) : null)),
  })
  const note = (name: string, show: (point: TrendPoint) => boolean, color: string) => ({
    type: 'scatter',
    name,
    silent: true,
    symbolSize: 0.1,
    data: points.map((point) => (show(point) ? 0 : null)),
    label: { ...text, show: true, color, formatter: name, rotate: 90, position: 'top', align: 'left', verticalAlign: 'middle', distance: 12 },
  })

  return {
    animationDuration: 240,
    animationDurationUpdate: 160,
    title: [title('Revenue', 0), title('Net profit', '64%')],
    grid: [
      { left, right: 8, top: 34, height: '46%' },
      { left, right: 8, top: '73%', bottom: zoom ? 66 : 30 },
    ],
    xAxis: [axis(0, false), axis(1, true)],
    yAxis: [scale(0, 3), scale(1, 2)],
    axisPointer: { link: [{ xAxisIndex: 'all' }] },
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow', shadowStyle: { color: 'rgba(0, 115, 155, 0.07)' } },
      confine: true,
      backgroundColor: token('--glass'),
      borderColor: line,
      extraCssText: 'backdrop-filter: blur(14px); max-width: 260px; white-space: normal;',
      textStyle: { ...text, fontSize: 13, color: ink },
      formatter: (items: { dataIndex: number }[]) => tooltip(points[items[0]?.dataIndex ?? -1], showLikelyUnit),
    },
    ...(zoom
      ? {
          dataZoom: [
            { type: 'slider', xAxisIndex: [0, 1], height: 22, bottom: 6, start: 100 - (narrow ? 800 : 1500) / points.length, end: 100, brushSelect: false },
          ],
        }
      : {}),
    series: [
      {
        ...bar,
        name: 'Revenue',
        z: 2,
        itemStyle: { color: accent, borderRadius: [4, 4, 0, 0] },
        data: points.map((point) => ({
          value: point.revenue,
          ...(point.ifLikelyUnit ? { itemStyle: { color: warn } } : {}),
        })),
      },
      guess('revenue', 0),
      note('No accounts', (point) => point.missing, soft),
      note('Unit in doubt', (point) => point.ifLikelyUnit !== null && !showLikelyUnit, token('--warn-ink')),
      {
        ...bar,
        name: 'Net profit',
        xAxisIndex: 1,
        yAxisIndex: 1,
        z: 2,
        data: points.map((point) => ({
          value: point.profit,
          itemStyle: {
            color: point.ifLikelyUnit ? warn : (point.profit ?? 0) < 0 ? bad : accent,
            borderRadius: (point.profit ?? 0) < 0 ? [0, 0, 4, 4] : [4, 4, 0, 0],
          },
        })),
      },
      guess('profit', 1),
    ],
  }
}
E
cat > src/features/overview/TrendPanel.tsx <<'E'
import { useCallback, useState } from 'react'
import type { TrendPoint } from '../../data/chart'
import { formatMargin, formatMoney, formatYear, joinWords } from '../../data/format'
import { Chart } from '../../shared/chart/Chart'
import { trendOption } from './trendOption'
import styles from './TrendPanel.module.css'

interface Props {
  points: TrendPoint[]
  selectedYear: number
  onSelectYear: (year: number) => void
}

function describe(points: TrendPoint[]): string {
  const known = points.filter((point) => point.revenue !== null && !point.ifLikelyUnit)
  const [first, last] = [known[0], known.at(-1)]
  if (!first || !last) return 'Revenue and net profit by financial year. No amounts are reported.'
  const losses = points.filter((point) => (point.profit ?? 0) < 0).map((point) => point.label)
  return `Revenue and net profit by financial year. Revenue went from ${formatMoney(first.revenue ?? 0)} in ${first.label} to ${formatMoney(last.revenue ?? 0)} in ${last.label}.${losses.length > 0 ? ` Losses in ${joinWords(losses)}.` : ''} Choose Table for every figure.`
}

function TrendTable({ points }: { points: TrendPoint[] }) {
  return (
    <div className={styles.scroll} tabIndex={0} role="region" aria-label="Revenue and profit table">
      <table>
        <thead>
          <tr>
            <th scope="col">Year</th>
            <th scope="col">Revenue</th>
            <th scope="col">Net profit</th>
            <th scope="col">Margin</th>
          </tr>
        </thead>
        <tbody>
          {points.map((point) => (
            <tr key={point.year}>
              <th scope="row">
                {point.label}
                {point.ifLikelyUnit && <span className={styles.doubt}>Unit in doubt</span>}
              </th>
              <td>{point.revenue === null ? 'Not reported' : formatMoney(point.revenue)}</td>
              <td data-loss={(point.profit ?? 0) < 0}>
                {point.profit === null ? 'Not reported' : formatMoney(point.profit)}
              </td>
              <td>{point.margin === null ? 'Not available' : formatMargin(point.margin)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export function TrendPanel({ points, selectedYear, onSelectYear }: Props) {
  const [asTable, setAsTable] = useState(false)
  const [showLikelyUnit, setShowLikelyUnit] = useState(false)
  const doubtful = points.filter((point) => point.ifLikelyUnit)
  const build = useCallback(
    (width: number) => trendOption({ points, selectedYear, showLikelyUnit, width }),
    [points, selectedYear, showLikelyUnit],
  )
  const pick = useCallback(
    (index: number) => {
      const point = points[index]
      if (point) onSelectYear(point.year)
    },
    [points, onSelectYear],
  )

  return (
    <section className={styles.panel} aria-labelledby="trend-title">
      <div className={styles.top}>
        <h2 id="trend-title">Revenue and profit</h2>
        <div className={styles.switch} role="group" aria-label="Show as">
          <button type="button" aria-pressed={!asTable} onClick={() => setAsTable(false)}>
            Chart
          </button>
          <button type="button" aria-pressed={asTable} onClick={() => setAsTable(true)}>
            Table
          </button>
        </div>
      </div>
      {asTable ? (
        <TrendTable points={points} />
      ) : (
        <>
          <Chart className={styles.chart} build={build} label={describe(points)} onPick={pick} />
          {doubtful.length > 0 && (
            <label className={styles.option}>
              <input
                type="checkbox"
                checked={showLikelyUnit}
                onChange={(event) => setShowLikelyUnit(event.target.checked)}
              />
              <span>
                Outline {doubtful.length === 1 ? formatYear(doubtful[0]?.year ?? 0) : 'doubtful years'} as if filed in{' '}
                {doubtful[0]?.ifLikelyUnit?.unit} (possible, not confirmed)
              </span>
            </label>
          )}
        </>
      )}
    </section>
  )
}
E
cat > src/features/overview/TrendPanel.module.css <<'E'
.panel {
  display: flex;
  flex-direction: column;
  min-width: 0;
  padding: var(--s4) var(--s5) var(--s3);
  border-radius: var(--radius-lg);
  background: var(--surface);
}
.top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--s3);
  margin-bottom: var(--s2);
}
.top h2 {
  font-size: var(--text-lg);
}
.switch {
  display: flex;
  padding: 2px;
  border-radius: var(--radius-sm);
  background: var(--ground);
}
.switch button {
  min-height: 36px;
  padding: 0 var(--s3);
  border: 0;
  border-radius: 5px;
  background: none;
  color: var(--ink-soft);
  font-size: var(--text-sm);
  font-weight: 500;
}
.switch button[aria-pressed='true'] {
  background: var(--surface);
  color: var(--ink);
}
.chart {
  flex: 1;
  width: 100%;
  min-height: 19rem;
}
.option {
  display: flex;
  align-items: center;
  gap: var(--s2);
  min-height: 36px;
  color: var(--ink-soft);
  font-size: var(--text-sm);
  cursor: pointer;
}
.option input {
  flex: none;
  width: 18px;
  height: 18px;
  margin: 0;
  accent-color: var(--accent);
}
.scroll {
  max-height: 26rem;
  overflow: auto;
}
.scroll table {
  width: 100%;
  border-collapse: collapse;
  font-size: var(--text-sm);
}
.scroll th,
.scroll td {
  padding: var(--s2) var(--s2);
  border-bottom: 1px solid var(--line);
  text-align: right;
  white-space: nowrap;
}
.scroll th:first-child {
  padding-left: 0;
  text-align: left;
}
.scroll thead th {
  position: sticky;
  top: 0;
  background: var(--surface);
  color: var(--ink-soft);
  font-weight: 500;
}
.scroll td[data-loss='true'] {
  color: var(--bad);
}
.doubt {
  display: block;
  color: var(--warn-ink);
  font-weight: 400;
}
@media (max-width: 767px) {
  .panel {
    padding: var(--s4);
  }
  .chart {
    min-height: 22rem;
  }
  .switch button {
    min-height: 44px;
  }
}
E
cat > src/features/overview/Attention.tsx <<'E'
import { TriangleAlert } from 'lucide-react'
import type { QualityIssue } from '../../data/types'
import styles from './Attention.module.css'

/** Up to three of the most serious issues, each linking to its evidence further down. */
export function Attention({ issues }: { issues: QualityIssue[] }) {
  const top = issues.filter((issue) => issue.severity !== 'low').slice(0, 3)
  return (
    <section className={styles.panel} aria-labelledby="attention-title">
      <h2 id="attention-title">
        {top.length > 0 && <TriangleAlert size={20} aria-hidden />}
        Needs attention
      </h2>
      {top.length === 0 ? (
        <p className={styles.clear}>No serious problems were found in these filings.</p>
      ) : (
        <ol>
          {top.map((issue) => (
            <li key={issue.id}>
              <h3>{issue.title}</h3>
              <p>{issue.explanation}</p>
              <a href={`#${issue.id}`} aria-label={`See how we handled it: ${issue.title}`}>
                See how we handled it
              </a>
            </li>
          ))}
        </ol>
      )}
    </section>
  )
}
E
cat > src/features/overview/Attention.module.css <<'E'
.panel {
  padding: var(--s4) var(--s5);
  border-radius: var(--radius-lg);
  background: var(--warn-wash);
}
.panel h2 {
  display: flex;
  align-items: center;
  gap: var(--s2);
  min-height: 40px;
  font-size: var(--text-lg);
}
.panel h2 svg {
  color: var(--warn);
}
.panel li {
  padding: var(--s3) 0;
}
.panel li + li {
  border-top: 1px solid rgb(122 74 0 / 0.2);
}
.panel h3 {
  font-size: var(--text-md);
}
.panel p {
  margin: var(--s1) 0;
  font-size: var(--text-sm);
}
.panel a {
  display: inline-block;
  padding: var(--s1) 0;
  color: var(--ink);
  font-size: var(--text-sm);
  font-weight: 500;
}
.panel .clear {
  font-size: var(--text-md);
}
E
cat > src/shared/ui/Sources.tsx <<'E'
import type { SourceRef } from '../../data/types'
import styles from './Sources.module.css'

const FIELDS: Record<string, string> = {
  revenue: 'Revenue',
  profit: 'Profit',
  unit: 'Unit',
  filed: 'Filing date',
  financial_year: 'Financial year',
}

/** The filed values behind a statement, exactly as they appear in the file. */
export function Sources({ sources }: { sources: SourceRef[] }) {
  if (sources.length === 0) return null
  return (
    <details className={styles.sources}>
      <summary>Show source figures</summary>
      <ul>
        {sources.map((source, index) => (
          <li key={`${source.path}-${index}`}>
            <span>{FIELDS[source.field] ?? source.field}</span>
            <strong>
              {source.original}
              {source.unit ? ` ${source.unit}` : ''}
            </strong>
            <span>
              {source.filingId ? `Filing ${source.filingId}, ` : ''}
              {source.path}
            </span>
          </li>
        ))}
      </ul>
    </details>
  )
}
E
cat > src/shared/ui/Sources.module.css <<'E'
.sources {
  font-size: var(--text-sm);
}
.sources summary {
  width: fit-content;
  padding: var(--s2) 0;
  color: var(--accent-ink);
  font-weight: 500;
}
.sources li {
  display: grid;
  grid-template-columns: 7rem minmax(0, auto) minmax(0, 1fr);
  gap: var(--s4);
  padding: var(--s1) 0;
  color: var(--ink-soft);
}
.sources strong {
  color: var(--ink);
  font-weight: 500;
  overflow-wrap: anywhere;
}
@media (max-width: 599px) {
  .sources li {
    grid-template-columns: 6rem minmax(0, 1fr);
    gap: 0 var(--s3);
  }
  .sources li span:last-child {
    grid-column: 2;
  }
}
E
cat > src/features/overview/YearStory.tsx <<'E'
import { useState } from 'react'
import { THRESHOLDS } from '../../config/thresholds'
import type { StoryEntry } from '../../data/types'
import { Sources } from '../../shared/ui/Sources'
import styles from './YearStory.module.css'

function Entry({ entry }: { entry: StoryEntry }) {
  const events = entry.events.slice(0, THRESHOLDS.eventsPerYear)
  const more = entry.events.length - events.length
  return (
    <li className={styles.entry} data-tone={entry.tone}>
      <p className={styles.year}>{entry.label}</p>
      <div className={styles.body}>
        <h3>{entry.headline}</h3>
        {entry.facts.length > 0 && (
          <p>
            <span className={styles.tag}>Fact</span>
            {entry.facts.join(' ')}
          </p>
        )}
        {entry.why && <p>{entry.why}</p>}
        {entry.possible && (
          <p>
            <span className={styles.tag} data-kind="possible">
              Possible explanation
            </span>
            {entry.possible}
          </p>
        )}
        {events.length > 0 && (
          <ul className={styles.events} aria-label={`Other filings in ${entry.label}`}>
            {events.map((event, index) => (
              <li key={index}>{event}</li>
            ))}
            {more > 0 && <li>And {more} more filings</li>}
          </ul>
        )}
        <Sources sources={entry.sources} />
      </div>
    </li>
  )
}

export function YearStory({ story }: { story: StoryEntry[] }) {
  const [showAll, setShowAll] = useState(false)
  const hidden = showAll ? 0 : Math.max(0, story.length - THRESHOLDS.storyInitialYears)
  return (
    <section id="story" className={styles.section} aria-labelledby="story-title">
      <h2 id="story-title">Year by year</h2>
      {story.length === 0 && <p>No filing in this file can be placed in a year.</p>}
      {hidden > 0 && (
        <button type="button" className="button" onClick={() => setShowAll(true)}>
          Show {hidden} earlier {hidden === 1 ? 'year' : 'years'}
        </button>
      )}
      <ol className={styles.list}>
        {story.slice(hidden).map((entry) => (
          <Entry key={entry.year} entry={entry} />
        ))}
      </ol>
    </section>
  )
}
E
cat > src/features/overview/YearStory.module.css <<'E'
.section {
  display: grid;
  gap: var(--s4);
  justify-items: start;
  margin-top: var(--s7);
}
.list {
  width: 100%;
}
.entry {
  --mark: var(--accent);
  position: relative;
  display: grid;
  grid-template-columns: 8.5rem minmax(0, 1fr);
}
.entry[data-tone='bad'] {
  --mark: var(--bad);
}
.entry[data-tone='warning'] {
  --mark: var(--warn);
}
.entry[data-tone='neutral'] {
  --mark: var(--ink-soft);
}
.year {
  padding-top: 0.15rem;
  font-weight: 600;
}
.body {
  position: relative;
  display: grid;
  gap: var(--s2);
  max-width: 48rem;
  padding: 0 0 var(--s6) var(--s5);
  border-left: 2px solid var(--line);
}
.entry:last-child .body {
  padding-bottom: 0;
}
.body::before {
  content: '';
  position: absolute;
  top: 0.4rem;
  left: -8px;
  width: 14px;
  height: 14px;
  border: 3px solid var(--ground);
  border-radius: 50%;
  background: var(--mark);
}
.tag {
  margin-right: var(--s2);
  padding: 0.1rem 0.45rem;
  border-radius: 4px;
  background: var(--accent-wash);
  color: var(--accent-ink);
  font-size: var(--text-xs);
  font-weight: 500;
}
.tag[data-kind='possible'] {
  background: var(--warn-wash);
  color: var(--warn-ink);
}
.events {
  color: var(--ink-soft);
  font-size: var(--text-sm);
}
.events li {
  padding: 0.15rem 0 0.15rem 1rem;
  text-indent: -1rem;
}
.events li::before {
  content: '–';
  display: inline-block;
  width: 1rem;
  text-indent: 0;
}
@media (max-width: 599px) {
  .entry {
    grid-template-columns: minmax(0, 1fr);
  }
  .year {
    padding-left: var(--s4);
    border-left: 2px solid var(--line);
    color: var(--ink-soft);
    font-size: var(--text-sm);
  }
  .body {
    padding-left: var(--s4);
  }
  .body::before {
    top: -1.2rem;
  }
}
E
cat > src/features/overview/Problems.tsx <<'E'
import { Check, Minus } from 'lucide-react'
import { useState } from 'react'
import { THRESHOLDS } from '../../config/thresholds'
import type { QualityCheck, QualityIssue, Severity } from '../../data/types'
import { Sources } from '../../shared/ui/Sources'
import styles from './Problems.module.css'

const SEVERITY: Record<Severity, string> = { high: 'Serious', medium: 'Worth knowing', low: 'Minor' }

function Details({ issue }: { issue: QualityIssue }) {
  return (
    <>
      <dl className={styles.parts}>
        <div>
          <dt>What the filings say</dt>
          <dd>{issue.explanation}</dd>
        </div>
        <div>
          <dt>How we handled it</dt>
          <dd>{issue.handled}</dd>
        </div>
        <div>
          <dt>What you can do</dt>
          <dd>{issue.action}</dd>
        </div>
      </dl>
      {issue.possible && (
        <p className={styles.possible}>
          <strong>Possible explanation:</strong> {issue.possible}
        </p>
      )}
      <Sources sources={issue.sources} />
    </>
  )
}

/** Shows a limited number of items, with a button for the rest. */
function useLimited<Item>(items: Item[]) {
  const [all, setAll] = useState(false)
  const shown = all ? items : items.slice(0, THRESHOLDS.issuesInitial)
  const hidden = items.length - shown.length
  const more = hidden > 0 && (
    <button type="button" className="button" onClick={() => setAll(true)}>
      Show {hidden} more
    </button>
  )
  return { shown, more }
}

export function Problems({ issues, checks }: { issues: QualityIssue[]; checks: QualityCheck[] }) {
  const main = useLimited(issues.filter((issue) => issue.severity !== 'low'))
  const minor = useLimited(issues.filter((issue) => issue.severity === 'low'))
  const passed = checks.filter((check) => check.status === 'passed')
  const impossible = checks.filter((check) => check.status === 'not-possible')

  return (
    <section id="problems" className={styles.section} aria-labelledby="problems-title">
      <h2 id="problems-title">Problems in the data, and how we handled them</h2>
      {main.shown.length > 0 && (
        <ul className={styles.main}>
          {main.shown.map((issue) => (
            <li key={issue.id} id={issue.id} data-severity={issue.severity}>
              <h3>
                {issue.title}
                <span className={styles.severity}>{SEVERITY[issue.severity]}</span>
              </h3>
              <Details issue={issue} />
            </li>
          ))}
        </ul>
      )}
      {main.more}

      {minor.shown.length > 0 && (
        <div className={styles.minor}>
          <h3>Smaller notes</h3>
          {minor.shown.map((issue) => (
            <details key={issue.id} id={issue.id}>
              <summary>{issue.title}</summary>
              <Details issue={issue} />
            </details>
          ))}
          {minor.more}
        </div>
      )}

      <div className={styles.checks}>
        <h3>Also checked</h3>
        <ul>
          {passed.map((check) => (
            <li key={check.id}>
              <Check size={18} aria-hidden />
              <span>
                <strong>{check.title}.</strong> Passed. {check.detail}
              </span>
            </li>
          ))}
          {impossible.map((check) => (
            <li key={check.id} data-status="not-possible">
              <Minus size={18} aria-hidden />
              <span>
                <strong>{check.title}.</strong> {check.detail}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
E
cat > src/features/overview/Problems.module.css <<'E'
.section {
  display: grid;
  gap: var(--s4);
  justify-items: start;
  margin-top: var(--s8);
}
.main {
  display: grid;
  gap: var(--s4);
  width: 100%;
}
.main > li {
  padding: var(--s5);
  border-radius: var(--radius-lg);
  background: var(--surface);
}
.main > li:target {
  outline: 3px solid var(--warn);
}
.main h3 {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--s1) var(--s3);
}
.severity {
  padding: 0.1rem 0.5rem;
  border-radius: 4px;
  background: var(--warn-wash);
  color: var(--warn-ink);
  font-size: var(--text-xs);
  font-weight: 500;
}
.main > li[data-severity='high'] .severity {
  background: var(--bad-wash);
  color: var(--bad);
}
.parts {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: var(--s4) var(--s5);
  margin: var(--s3) 0;
}
.parts dt {
  color: var(--ink-soft);
  font-size: var(--text-sm);
}
.possible {
  padding: var(--s3) var(--s4);
  border-radius: var(--radius-sm);
  background: var(--warn-wash);
}
.possible strong {
  font-weight: 600;
}
.minor {
  width: 100%;
  margin-top: var(--s4);
}
.minor > details {
  border-bottom: 1px solid var(--line);
}
.minor > details > summary {
  padding: var(--s3) 0;
  font-weight: 500;
}
.minor > details[open] {
  padding-bottom: var(--s3);
}
.minor h3,
.checks h3 {
  margin-bottom: var(--s2);
}
.checks {
  margin-top: var(--s4);
}
.checks li {
  display: flex;
  gap: var(--s2);
  padding: var(--s1) 0;
}
.checks svg {
  flex: none;
  margin-top: 0.2rem;
  color: var(--good);
}
.checks li[data-status='not-possible'] svg {
  color: var(--ink-soft);
}
.checks strong {
  font-weight: 500;
}
@media (max-width: 899px) {
  .parts {
    grid-template-columns: minmax(0, 1fr);
    gap: var(--s3);
  }
}
@media (max-width: 599px) {
  .main > li {
    padding: var(--s4);
  }
}
E
cat > src/features/overview/Overview.tsx <<'E'
import type { Analysis } from '../../data/analyze'
import { summarize } from '../../data/story'
import { Attention } from './Attention'
import { KpiPanel } from './KpiPanel'
import styles from './Overview.module.css'
import { Problems } from './Problems'
import { TrendPanel } from './TrendPanel'
import { YearStory } from './YearStory'

interface Props {
  analysis: Analysis
  year: number | null
  onSelectYear: (year: number) => void
}

export function Overview({ analysis, year, onSelectYear }: Props) {
  const { company, trend, story, checks, issues } = analysis
  const summary = summarize(company, year)
  return (
    <>
      <section id="glance" className={styles.glance} aria-label="At a glance">
        <div className={styles.summary} aria-live="polite">
          <p className={styles.sentence}>{summary.sentence}</p>
          {summary.note && <p className={styles.note}>{summary.note}</p>}
        </div>
        {year !== null && <KpiPanel years={company.years} year={year} />}
        <div className={styles.row} data-single={year === null}>
          {year !== null && <TrendPanel points={trend} selectedYear={year} onSelectYear={onSelectYear} />}
          <Attention issues={issues} />
        </div>
      </section>
      <YearStory story={story} />
      <Problems issues={issues} checks={checks} />
    </>
  )
}
E
cat > src/features/overview/Overview.module.css <<'E'
.glance {
  display: grid;
  gap: var(--s4);
}
.sentence {
  max-width: 62rem;
  font: 500 var(--text-lead) / 1.3 var(--serif);
  letter-spacing: -0.01em;
  text-wrap: pretty;
}
.note {
  margin-top: var(--s1);
  color: var(--ink-soft);
}
.row {
  display: grid;
  grid-template-columns: minmax(0, 1.85fr) minmax(0, 1fr);
  gap: var(--s4);
}
.row[data-single='true'] {
  grid-template-columns: minmax(0, 1fr);
}
@media (max-width: 899px) {
  .row {
    grid-template-columns: minmax(0, 1fr);
  }
}
E
mkdir -p .claude && cat > .claude/launch.json <<'E'
{
  "version": "0.0.1",
  "configurations": [
    { "name": "filesure", "runtimeExecutable": "npm", "runtimeArgs": ["run", "dev"], "port": 5173 }
  ]
}
E
npx tsc --noEmit -p . & npx eslint . & npx vite build 2>&1 | grep -vE 'woff' | tail -8 & wait
description: Write the Overview screen, then type-check, lint and build in parallel
timeout: 120000
```

</details>

Clean. The bundle is heavy because of ECharts, so I'll load the chart separately to get text on screen sooner on phones. Then I'll look at it in the browser.

<details><summary>Bash: Load the chart library separately</summary>

```
command: cd C:/dev/filesure
cat > _fix.mjs <<'E'
import fs from 'node:fs'
const f='src/features/overview/TrendPanel.tsx';let s=fs.readFileSync(f,'utf8')
const r=(x,y)=>{if(!s.includes(x))throw Error('missing '+x);s=s.replace(x,y)}
r("import { useCallback, useState } from 'react'","import { lazy, Suspense, useCallback, useState } from 'react'")
r("import { Chart } from '../../shared/chart/Chart'\n","")
r("interface Props {","// ECharts is most of the download, so the figures and story appear without waiting for it.\nconst Chart = lazy(() => import('../../shared/chart/Chart').then((module) => ({ default: module.Chart })))\n\ninterface Props {")
r("<Chart className={styles.chart} build={build} label={describe(points)} onPick={pick} />","<Suspense fallback={<p className={styles.chart}>Drawing the chart…</p>}>\n            <Chart className={styles.chart} build={build} label={describe(points)} onPick={pick} />\n          </Suspense>")
fs.writeFileSync(f,s)
E
node _fix.mjs && rm _fix.mjs; npx tsc --noEmit -p .
description: Load the chart library separately
```

</details>

<details><summary>preview_start: </summary>

```
name: filesure
```

</details>

The preview tool still looks in the old folder until this turn ends. I'll run the server from the new folder and open it by address, leaving the old folder empty.

<details><summary>Bash: Run the dev server from the project folder</summary>

```
command: cd C:/dev/filesure && npx vite --port 5173 --strictPort
description: Run the dev server from the project folder
run_in_background: true
```

</details>

<details><summary>preview_start: </summary>

```
url: http://localhost:5173/
```

</details>

<details><summary>browser_batch: </summary>

```
actions: [{"name": "resize_window", "input": {"width": 1440, "height": 900}}, {"name": "computer", "input": {"action": "wait", "duration": 3}}, {"name": "computer", "input": {"action": "screenshot"}}, {"name": "read_console_messages", "input": {}}]
```

</details>

That fits 1440 × 900 exactly. The chart was still loading, so I'll check it again, along with the toggle and a phone.

<details><summary>browser_batch: </summary>

```
actions: [{"name": "computer", "input": {"action": "wait", "duration": 1}}, {"name": "computer", "input": {"action": "zoom", "region": [192, 350, 1280, 800]}}, {"name": "computer", "input": {"action": "left_click", "coordinate": [250, 769], "action_summary": "Turns on the outline for the doubtful year"}}, {"name": "computer", "input": {"action": "hover", "coordinate": [790, 550]}}, {"name": "computer", "input": {"action": "wait", "duration": 1}}, {"name": "computer", "input": {"action": "zoom", "region": [192, 350, 1280, 800]}}, {"name": "computer", "input": {"action": "left_click", "coordinate": [250, 769], "action_summary": "Turns the outline off"}}, {"name": "computer", "input": {"action": "left_click", "coordinate": [334, 242], "action_summary": "Opens the revenue source panel"}}, {"name": "computer", "input": {"action": "wait", "duration": 1}}, {"name": "computer", "input": {"action": "zoom", "region": [192, 60, 1280, 510]}}, {"name": "resize_window", "input": {"width": 390, "height": 844}}, {"name": "navigate", "input": {"url": "http://localhost:5173/"}}, {"name": "computer", "input": {"action": "wait", "duration": 3}}, {"name": "computer", "input": {"action": "screenshot"}}, {"name": "computer", "input": {"action": "scroll", "coordinate": [195, 600], "scroll_direction": "down", "scroll_amount": 7}}, {"name": "computer", "input": {"action": "wait", "duration": 1}}, {"name": "computer", "input": {"action": "screenshot"}}]
```

</details>

<details><summary>update_plan: </summary>

```
advance: true
```

</details>

<details><summary>Bash: Apply visual fixes, add UI tests, run all checks in parallel</summary>

```
command: cd C:/dev/filesure
cat > src/shared/ui/Prose.tsx <<'E'
/** Text that never breaks a financial year or an amount across two lines. */
export function Prose({ children }: { children: string }) {
  return children
    .split(/(FY\d{4}-\d{2}|[+−]?₹[\d,.]+ (?:lakh|crore))/)
    .map((part, index) =>
      index % 2 === 1 ? (
        <span key={index} style={{ whiteSpace: 'nowrap' }}>
          {part}
        </span>
      ) : (
        part
      ),
    )
}
E
cat > _fix.mjs <<'E'
import fs from 'node:fs'
let s
const edit=(f,pairs)=>{s=fs.readFileSync(f,'utf8');for(const[x,y]of pairs){if(!s.includes(x))throw Error(f+' missing '+x);s=s.replaceAll(x,y)}fs.writeFileSync(f,s)}
const d='src/features/overview/'
const imp="import { Prose } from '../../shared/ui/Prose'\n"
edit(d+'Overview.tsx',[["import { Attention }",imp+"import { Attention }"],["{summary.sentence}</p>","<Prose>{summary.sentence}</Prose></p>"],["{summary.note}</p>","<Prose>{summary.note}</Prose></p>"]])
edit(d+'Attention.tsx',[["import styles",imp+"import styles"],["<h3>{issue.title}</h3>","<h3><Prose>{issue.title}</Prose></h3>"],["<p>{issue.explanation}</p>","<p><Prose>{issue.explanation}</Prose></p>"]])
edit(d+'KpiPanel.tsx',[["import { buildKpis }",imp+"import { buildKpis }"],["<span>{kpi.change.text}</span>","<span><Prose>{kpi.change.text}</Prose></span>"],["{kpi.previous}</p>","<Prose>{kpi.previous}</Prose></p>"]])
edit(d+'YearStory.tsx',[["import { Sources }",imp+"import { Sources }"],["<h3>{entry.headline}</h3>","<h3><Prose>{entry.headline}</Prose></h3>"],["{entry.facts.join(' ')}","<Prose>{entry.facts.join(' ')}</Prose>"],["<p>{entry.why}</p>","<p><Prose>{entry.why}</Prose></p>"],["            {entry.possible}\n","            <Prose>{entry.possible}</Prose>\n"]])
edit(d+'Problems.tsx',[["import { Sources }",imp+"import { Sources }"],["<dd>{issue.explanation}</dd>","<dd><Prose>{issue.explanation}</Prose></dd>"],["<dd>{issue.handled}</dd>","<dd><Prose>{issue.handled}</Prose></dd>"],["<dd>{issue.action}</dd>","<dd><Prose>{issue.action}</Prose></dd>"],["</strong> {issue.possible}","</strong> <Prose>{issue.possible}</Prose>"],["                {issue.title}\n","                <Prose>{issue.title}</Prose>\n"]])
edit(d+'trendOption.ts',[
["  const scale = (gridIndex: number, splitNumber: number) => ({","  // One unit per axis, so ticks can be compared at a glance.\n  const axisUnit = (metric: 'revenue' | 'profit') => {\n    const largest = Math.max(...points.map((point) => Math.abs(point[metric] ?? 0)))\n    return largest >= 1e7 ? { size: 1e7, name: ' cr' } : largest >= 1e5 ? { size: 1e5, name: ' lakh' } : { size: 1, name: '' }\n  }\n  const scale = (gridIndex: number, unit: { size: number; name: string }, splitNumber: number) => ({"],
["formatter: (value: number) => formatMoney(value).replace(' crore', ' cr') }","hideOverlap: true, formatter: (value: number) => `${value < 0 ? '−' : ''}₹${formatCompact(Math.abs(value) / unit.size)}${unit.name}` }"],
["scale(0, 3), scale(1, 2)","scale(0, axisUnit('revenue'), 3), scale(1, axisUnit('profit'), 2)"],
["import { formatMargin, formatMoney }","import { formatCompact, formatMargin, formatMoney }"],
["title('Net profit', '64%')","title('Net profit', '59%')"],["height: '46%'","height: '42%'"],["top: '73%'","top: '68%'"]])
edit('src/data/format.ts',[["export const formatCount","/** 1234567.891 -> 12,34,567.89 */\nexport const formatCompact = (value: number): string => short.format(value)\n\nexport const formatCount"]])
fs.appendFileSync(d+'Attention.module.css','@media (max-width: 767px) {\n  .panel {\n    padding: var(--s4);\n  }\n}\n')
E
node _fix.mjs && rm _fix.mjs
cat > src/app/App.test.tsx <<'E'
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
E
npx tsc --noEmit -p . & npx eslint . & npx vitest run 2>&1 | grep -v '^$' | tail -50 & wait
description: Apply visual fixes, add UI tests, run all checks in parallel
timeout: 120000
```

</details>

<details><summary>browser_batch: </summary>

```
actions: [{"name": "resize_window", "input": {"width": 1440, "height": 900}}, {"name": "navigate", "input": {"url": "http://localhost:5173/"}}, {"name": "computer", "input": {"action": "wait", "duration": 3}}, {"name": "computer", "input": {"action": "zoom", "region": [192, 350, 1280, 800]}}, {"name": "javascript_tool", "input": {"action": "javascript_exec", "text": "document.documentElement.style.scrollBehavior='auto';document.getElementById('story').scrollIntoView();document.documentElement.scrollWidth+'/'+innerWidth"}}, {"name": "computer", "input": {"action": "screenshot"}}, {"name": "computer", "input": {"action": "scroll", "coordinate": [700, 500], "scroll_direction": "down", "scroll_amount": 8}}, {"name": "computer", "input": {"action": "screenshot"}}, {"name": "javascript_tool", "input": {"action": "javascript_exec", "text": "document.getElementById('problems').scrollIntoView();1"}}, {"name": "computer", "input": {"action": "screenshot"}}, {"name": "computer", "input": {"action": "scroll", "coordinate": [700, 500], "scroll_direction": "down", "scroll_amount": 10}}, {"name": "computer", "input": {"action": "screenshot"}}]
```

</details>

<details><summary>Bash: Fix the two wording and layout issues, rerun checks, and compute text contrast</summary>

```
command: cd C:/dev/filesure
cat > _fix.mjs <<'E'
import fs from 'node:fs'
const edit=(f,pairs)=>{let s=fs.readFileSync(f,'utf8');for(const[x,y]of pairs){if(!s.includes(x))throw Error(f+' missing '+x);s=s.replaceAll(x,y)}fs.writeFileSync(f,s)}
const d='src/features/overview/'
edit(d+'Problems.tsx',[["                <Prose>{issue.title}</Prose>\n                <span className","                <span>\n                  <Prose>{issue.title}</Prose>\n                </span>\n                <span className"]])
edit(d+'YearStory.tsx',[["<Prose>{entry.facts.join(' ')}</Prose>","<Prose>{[...entry.facts, entry.why ?? ''].join(' ')}</Prose>"],["        {entry.why && <p><Prose>{entry.why}</Prose></p>}\n",""]])
edit('src/data/derive.ts',[["`${record.label} was probably a short first year: the company was registered on ${formatDate(record.startedOn)}.`","`${record.label} was not a full year: the company was registered on ${formatDate(record.startedOn)}.`"]])
edit('src/data/quality.ts',[["was probably not a full year","was not a full year"]])
E
node _fix.mjs && rm _fix.mjs; grep -rn "probably" src/data/*.ts | head
npx tsc --noEmit -p . & npx eslint . & npx vitest run 2>&1 | grep -v '^$' | tail -6 & wait
node -e '
const L=h=>{const c=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);return .2126*c[0]+.7152*c[1]+.0722*c[2]};
const C=(a,b)=>{const[x,y]=[L(a),L(b)].sort((p,q)=>q-p);return((x+.05)/(y+.05)).toFixed(2)};
for(const[n,a,b]of[["soft/ground","#4a5b66","#f1f5f7"],["good/white","#1a7340","#ffffff"],["bad/badwash","#b3261e","#fbeceb"],["warnink/warnwash","#7a4a00","#fdf2da"],["accentink/ground","#005a7a","#f1f5f7"],["accentink/wash","#005a7a","#e3f1f6"],["navsoft/nav","#b9ced6","#123440"],["warnmark/white(3)","#c27a00","#ffffff"]])console.log(n,C(a,b))'
description: Fix the two wording and layout issues, rerun checks, and compute text contrast
timeout: 120000
```

</details>

<details><summary>browser_batch: </summary>

```
actions: [{"name": "navigate", "input": {"url": "http://localhost:5173/"}}, {"name": "computer", "input": {"action": "wait", "duration": 3}}, {"name": "javascript_tool", "input": {"action": "javascript_exec", "text": "window.__open=(t,n)=>{const i=document.querySelector('input[type=file]');const d=new DataTransfer();d.items.add(new File([t],n));i.files=d.files;i.dispatchEvent(new Event('change',{bubbles:true}))};({glanceBottom:Math.round(document.getElementById('glance').getBoundingClientRect().bottom),h:innerHeight,overflow:document.documentElement.scrollWidth>document.documentElement.clientWidth})"}}, {"name": "resize_window", "input": {"width": 768, "height": 1024}}, {"name": "computer", "input": {"action": "wait", "duration": 1}}, {"name": "computer", "input": {"action": "screenshot", "scale": 0.6}}, {"name": "javascript_tool", "input": {"action": "javascript_exec", "text": "document.documentElement.scrollWidth+'/'+document.documentElement.clientWidth"}}, {"name": "resize_window", "input": {"width": 390, "height": 844}}, {"name": "computer", "input": {"action": "wait", "duration": 1}}, {"name": "javascript_tool", "input": {"action": "javascript_exec", "text": "const f=[];for(let y=1960;y<2025;y++)f.push({id:'L'+(1000+y),form:'Accounts',filed:(y+1)+'-10-20',financial_year:y+'-'+String((y+1)%100).padStart(2,'0'),unit:'crores',revenue:(y-1950)*987.654,profit:(y%7-1)*55.5});for(let k=0;k<3000;k++)f.push({id:'E'+k,form:'Director joined',filed:'2024-06-01',financial_year:null,name:'Venkatanarasimharajuvaripeta'.repeat(4)});__open(JSON.stringify({company:'Extraordinarily Long Company Name Holdings And Manufacturing Industries '.repeat(4)+'Private Limited',filings:f}),'a-very-long-file-name-'.repeat(8)+'.json');await new Promise(r=>setTimeout(r,2500));document.documentElement.scrollWidth+'/'+document.documentElement.clientWidth"}}, {"name": "computer", "input": {"action": "screenshot"}}, {"name": "javascript_tool", "input": {"action": "javascript_exec", "text": "document.documentElement.style.scrollBehavior='auto';document.getElementById('trend-title').scrollIntoView();1"}}, {"name": "computer", "input": {"action": "wait", "duration": 1}}, {"name": "computer", "input": {"action": "screenshot"}}, {"name": "javascript_tool", "input": {"action": "javascript_exec", "text": "__open('{\"oops','broken.json');await new Promise(r=>setTimeout(r,500));1"}}, {"name": "computer", "input": {"action": "screenshot", "scale": 0.6}}, {"name": "read_console_messages", "input": {"onlyErrors": true}}]
```

</details>

<details><summary>Bash: Fix the four defects, rerun all checks, and hand-check KPIs from raw JSON</summary>

```
command: cd C:/dev/filesure
cat > _fix.mjs <<'E'
import fs from 'node:fs'
const edit=(f,pairs)=>{let s=fs.readFileSync(f,'utf8');for(const[x,y]of pairs){if(!s.includes(x))throw Error(f+' missing '+x);s=s.replaceAll(x,y)}fs.writeFileSync(f,s)}
edit('src/features/overview/KpiPanel.tsx',[["<p className={kpi.money || kpi.id === 'margin' ? styles.value : styles.absent}>\n                {kpi.money ? <Figure key={year} money={kpi.money} label={kpi.label} /> : kpi.text}\n              </p>","<div className={kpi.money || kpi.text !== 'Not reported' ? styles.value : styles.absent}>\n                {kpi.money ? <Figure key={year} money={kpi.money} label={kpi.label} /> : kpi.text}\n              </div>"]])
edit('src/data/quality.ts',[
[" * Filing numbers normally rise over time, so a number can hint at the real date.\n"," * Filing numbers normally rise over time, so a number can hint at the real date.\n * Only numbers with the same prefix (S1171, S1190) belong to one series.\n"],
["  const numbered = filings\n    .flatMap((filing) => {\n      const digits = /(\\d+)$/.exec(filing.id ?? '')?.[1]\n      return digits && filing.filed.iso ? [{ filing, number: Number(digits), date: filing.filed.iso }] : []\n    })\n    .sort((a, b) => a.number - b.number)\n",
"  const numbered = filings\n    .flatMap((filing) => {\n      const [, series, digits] = /^(.*?)(\\d+)$/.exec(filing.id ?? '') ?? []\n      return digits && filing.filed.iso ? [{ filing, series, number: Number(digits), date: filing.filed.iso }] : []\n    })\n    .sort((a, b) => (a.series ?? '').localeCompare(b.series ?? '') || a.number - b.number)\n"],
["    if (!previous || !next || previous.date > next.date) return\n","    if (!previous || !next || previous.date > next.date) return\n    if (previous.series !== current.series || next.series !== current.series) return\n"]])
edit('src/data/story.ts',[["  const name = company.name ? shortCompanyName(company.name) : 'This company'\n","  const short = company.name ? shortCompanyName(company.name) : ''\n  const name = short && short.length <= THRESHOLDS.longestNameInSentence ? short : 'This company'\n"],["import { compareAmounts","import { THRESHOLDS } from '../config/thresholds'\nimport { compareAmounts"]])
edit('src/config/thresholds.ts',[["  /** Display limits for very long files. */\n","  /** Display limits for very long files. */\n  longestNameInSentence: 60,\n"]])
edit('src/app/Shell.module.css',[[".fileBar span {\n  min-width: 0;\n}",".fileBar span {\n  flex: 1 1 12rem;\n  min-width: 0;\n  overflow: hidden;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}"]])
edit('src/shared/ui/StatusMessage.module.css',[["  max-width: 100%;\n","  max-width: 100%;\n  overflow: hidden;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n"]])
edit('src/features/overview/trendOption.ts',[
["  const left = narrow ? 58 : 72\n",""],
["  const scale = (gridIndex","  // Both panels share a left edge wide enough for the longest label.\n  const longest = Math.max(\n    ...(['revenue', 'profit'] as const).map((metric) => {\n      const { size, name } = axisUnit(metric)\n      const largest = Math.max(...points.map((point) => Math.abs(point[metric] ?? 0)))\n      return `−₹${formatCompact(Math.ceil(largest / size))}${name}`.length\n    }),\n  )\n  const left = Math.max(narrow ? 58 : 72, longest * 6.5 + 14)\n  const scale = (gridIndex"]])
fs.appendFileSync('src/data/quality.test.ts',`
it('does not compare filing numbers from different series', () => {
  const mixed = ['A1:2015-01-01', 'B2:2024-01-01', 'A3:2016-01-01', 'B4:2024-02-01', 'A5:2017-01-01'].map((item) => {
    const [id, filed] = item.split(':')
    return { id, form: 'Other', filed }
  })
  expect(checkOf(mixed, 'dates').status).toBe('passed')
})
`)
E
node _fix.mjs && rm _fix.mjs
# Independent hand check: raw JSON only, none of the app's code.
cat > "$TEMP/hand.cjs" <<'E'
const j=JSON.parse(require('fs').readFileSync('C:/dev/filesure/public/data/filings.json','utf8'));
const g=id=>j.filings.find(f=>f.id===id);const a=g('S1266'),b=g('S1204'),c=g('S1239');
const L=1e5,C=1e7;const r1=a.revenue*L,p1=a.profit*L,r0=b.revenue*C,p0=b.profit*C;
console.log('raw',a.revenue,a.profit,a.unit,'|',b.revenue,b.profit,b.unit,'|',c.revenue,c.profit,c.unit);
console.log('rev',r1,'crore',r1/C,'delta',(r1-r0)/C,'pct',(r1/r0-1)*100);
console.log('profit',p1,'crore',p1/C,'delta lakh',(p1-p0)/L,'pct',(p1/p0-1)*100);
console.log('margin',p1/r1*100,'prev',c.profit/c.revenue*100,'pts',(p1/r1-c.profit/c.revenue)*100);
E
npx tsc --noEmit -p . & npx eslint . & npx vitest run 2>&1 | grep -v '^$' | tail -12 & node "$TEMP/hand.cjs" & wait; rm "$TEMP/hand.cjs"
description: Fix the four defects, rerun all checks, and hand-check KPIs from raw JSON
timeout: 120000
```

</details>

<details><summary>update_plan: </summary>

```
advance: true
```

</details>

<details><summary>Bash: Build for production and serve the build locally</summary>

```
command: cd C:/dev/filesure && npm run build 2>&1 | grep -vE 'woff' | tail -12; (npx vite preview --port 4173 --strictPort > /dev/null 2>&1 &) ; sleep 2; curl -s -o /dev/null -w '%{http_code}\n' http://localhost:4173/data/filings.json
description: Build for production and serve the build locally
```

</details>

The hand check matches the screen, and the production build works. Last, a pass over that build: phone menu, evidence links, tapping a bar, the console, and the final screenshots.

<details><summary>browser_batch: </summary>

```
actions: [{"name": "resize_window", "input": {"width": 390, "height": 844}}, {"name": "navigate", "input": {"url": "http://localhost:4173/"}}, {"name": "computer", "input": {"action": "wait", "duration": 3}}, {"name": "computer", "input": {"action": "screenshot"}}, {"name": "computer", "input": {"action": "left_click", "coordinate": [38, 38], "action_summary": "Opens the menu"}}, {"name": "computer", "input": {"action": "wait", "duration": 1}}, {"name": "computer", "input": {"action": "screenshot", "scale": 0.5}}, {"name": "computer", "input": {"action": "key", "text": "Escape", "action_summary": "Closes the menu"}}, {"name": "javascript_tool", "input": {"action": "javascript_exec", "text": "const open=!!document.querySelector('dialog');document.documentElement.style.scrollBehavior='auto';document.querySelectorAll('section[aria-labelledby=attention-title] a')[1].click();await new Promise(r=>setTimeout(r,400));({drawerStillOpen:open,hash:location.hash,top:Math.round(document.querySelector(location.hash).getBoundingClientRect().top),overflow:document.documentElement.scrollWidth-document.documentElement.clientWidth})"}}, {"name": "computer", "input": {"action": "screenshot"}}, {"name": "javascript_tool", "input": {"action": "javascript_exec", "text": "document.getElementById('story').scrollIntoView();1"}}, {"name": "computer", "input": {"action": "screenshot"}}, {"name": "resize_window", "input": {"width": 1440, "height": 900}}, {"name": "navigate", "input": {"url": "http://localhost:4173/"}}, {"name": "computer", "input": {"action": "wait", "duration": 3}}, {"name": "computer", "input": {"action": "screenshot"}}, {"name": "computer", "input": {"action": "left_click", "coordinate": [520, 570], "action_summary": "Selects FY2019-20 on the chart"}}, {"name": "computer", "input": {"action": "wait", "duration": 1}}, {"name": "computer", "input": {"action": "screenshot"}}, {"name": "javascript_tool", "input": {"action": "javascript_exec", "text": "document.querySelector('select').value+' '+Math.round(document.getElementById('glance').getBoundingClientRect().bottom)"}}, {"name": "read_console_messages", "input": {"onlyErrors": true}}]
```

</details>

Everything works, with no console messages. The nesting warning only shows in development, so I'll confirm that fix there, stop my production preview, and copy the screenshots into the project.

<details><summary>browser_batch: </summary>

```
actions: [{"name": "navigate", "input": {"url": "http://localhost:5173/"}}, {"name": "computer", "input": {"action": "wait", "duration": 3}}, {"name": "javascript_tool", "input": {"action": "javascript_exec", "text": "console.error('MARK');document.querySelector('button[aria-label^=Revenue]').click();await new Promise(r=>setTimeout(r,500));document.querySelector('button[aria-label^=Revenue]').getAttribute('aria-expanded')"}}, {"name": "read_console_messages", "input": {"onlyErrors": true, "limit": 3}}, {"name": "resize_window", "input": {"preset": "desktop"}}]
```

</details>

<details><summary>Bash: Stop the production preview I started and save the screenshots in the project</summary>

```
command: cd C:/dev/filesure; pid=$(netstat -ano | grep ':4173' | grep LISTENING | awk '{print $NF}' | sort -u | head -1); wmic process where "ProcessId=$pid" get CommandLine 2>/dev/null | grep -i 'vite' ; powershell -NoProfile -Command "(Get-CimInstance Win32_Process -Filter 'ProcessId=$pid').CommandLine; Stop-Process -Id $pid"
S="C:/Users/arjun/.claude/projects/C--Users-arjun-OneDrive-Desktop-Filesure/7a0c7a8c-e152-40af-87c0-bfb6ae3faab6/tool-results/mcp-Claude_Browser-blob-1798440852488"
mkdir -p docs/screenshots; cp $S-1r75de.jpg docs/screenshots/overview-1440.jpg; cp $S-5ybcmh.jpg docs/screenshots/overview-390.jpg; cp $S-ops1jm.jpg docs/screenshots/story-390.jpg; cp $S-occwny.jpg docs/screenshots/problems-390.jpg; ls docs/screenshots; ls -A /c/Users/arjun/OneDrive/Desktop/Filesure | wc -l
description: Stop the production preview I started and save the screenshots in the project
```

</details>

Fix confirmed: nothing new was logged after my marker; the older entries are from before it.

<details><summary>SendUserFile: </summary>

```
files: ["C:/dev/filesure/docs/screenshots/overview-1440.jpg", "C:/dev/filesure/docs/screenshots/overview-390.jpg", "C:/dev/filesure/docs/screenshots/story-390.jpg", "C:/dev/filesure/docs/screenshots/problems-390.jpg"]
caption: Overview at 1440 × 900, then the top, story and problems sections at 390 px
status: normal
display: render
```

</details>

Phase 1 is finished and stopped here for your design feedback. The project is in `C:\dev\filesure`, and the page is running at http://localhost:5173. Nothing is committed or published yet.

## What's on the page
- **At a glance:** a one-sentence summary, three key figures, the revenue and profit chart, and the top three concerns. It all fits in 1440 × 900 without scrolling.
- **Year by year:** each year's story, written by rules from the filings.
- **Problems found:** what the filings say, how we handled it, and what the reader can do.
- **Open a filings file:** lets anyone try their own JSON, which stays in their browser.

2023-24 stays at ₹8.91 lakh as filed, marked "Unit in doubt". An optional checkbox outlines what it would be in crores.

## Problems found in the data
- **Serious:**
  - 2020-21 has no accounts.
  - 2023-24 looks filed in the wrong unit.
  - The loan is marked repaid before it was taken.
- **Worth knowing:** S1081 is listed twice, and the 2021-22 accounts were revised.
- **Minor:** mixed units, two date styles, one unusually late filing, a short first year, five jumps above 50%, and annual returns missing for six years.

## Key figures checked against the raw JSON
| 2024-25 | Raw values | By hand | On screen |
|---|---|---|---|
| Revenue | 1124.6 lakhs, was 6.38 crores in 2022-23 | ₹11.246 crore, +76.27% | ₹11.25 crore, 76% up |
| Net profit | 102.3 lakhs, was 0.54 crores in 2022-23 | ₹1.023 crore, +89.44% | ₹1.02 crore, 89% up |
| Margin | 102.3 ÷ 1124.6 | 9.10%, +0.45 points on 2023-24 | 9.1%, 0.5 points up |

## Testing
- Type check, lint, all 74 tests and the production build pass.
- There is no sideways scroll at 1440, 768 or 390 px.
- I tried empty, broken and very long files. That exposed several bugs, now fixed, including one that made a 10,000-filing file take 16 seconds.
- I haven't tested on a real phone or with a screen reader.

## What's left before 29 December, 11:59 pm
- **My advice for Phase 2:** skip the assistant, extra analytics and company comparison. The brief asks for none of them, and you'd have to explain them live. I'd do your design changes, the README and publishing instead.
- **Only you can do:**
  - Record the video.
  - Export this chat, unedited, into an `ai-chats` folder. I shouldn't write it out for you, because the brief rejects rewritten chats.

What would you like changed in the design, and are you happy to skip those Phase 2 features?

## You · 28 Dec 2026, 12:34

FileSure: Complete Visual Redesign + Gemini AI
The app works, but the design is plain, text-heavy and forgettable. Redesign the whole interface. This is not a recolour: change the layout, typography, numbers, charts, logo, motion and depth.
This replaces the design section of my earlier prompt. Glass, 3D and rich motion are now wanted.
Keep unchanged: the data layer, calculations, data-quality rules and their tests. Never invent figures. 2023-24 stays as filed (₹8.91 lakh) with its warning, and 2020-21 stays a gap, never a zero. If the assignment brief conflicts with this prompt, tell me before you build.
The goal: a shop owner with no finance knowledge understands the company in one minute, and a designer would save a screenshot of it.
Deadline: 29 December, 11:59 pm. Work in the order below so there is always a version I can submit.
Step 1: Protect what works
Commit the current version and tag it `v1-working`. Do the redesign on a new branch called `redesign`.
Step 2: Study references
Use any frontend design and data visualisation skills you have.

1. Open Pinterest in the browser and stop at the login page. I will log in myself. Never ask for my password.
2. After I say "done", search: `glassmorphism finance dashboard`, `fintech dashboard UI`, `3D data visualization UI`, `AI chat assistant UI`, `financial storytelling infographic`.
3. Pick the 8 strongest references. Look at Dribbble, Behance or Awwwards too if Pinterest is weak.
4. For each, write one line on what we should learn from it: layout, depth, type, colour, chart or motion.

Only look: do not save, follow, like or post anything on my account. Learn from the references, but do not copy any one design, logo or illustration. Spend no more than 30 minutes here.
Step 3: Show me the design, then STOP
Build the first screen of the Overview, with real data, in two clearly different directions:

* Direction A: the art direction in Step 4.
* Direction B: your own best idea from the references.

Send me screenshots of both at 1440px and 390px. Wait for me to choose before going further.
Step 4: Art direction
Mood
Bright, luminous and tactile: frosted glass sheets floating over soft coloured light. Premium, but friendly to a non-technical person.
Colour (starting point)

* Background `#E9EFEC` with large, softly blurred fields of sage, apricot and sky behind the glass
* Ink `#14211D` for text and one bold dark feature panel
* Emerald `#0F6B4F` as the main brand colour
* Apricot `#FF9B6A` as the highlight
* Sky `#A9D3E8` and butter `#F5D77A` as supporting chart colours
* Separate colours for profit, loss and warning, always paired with an icon or label

Type and numbers

* Schibsted Grotesk for headings and numbers, Figtree for text. Check that both render ₹ properly; if one does not, replace it.
* The main figure on each screen is huge: 72 to 96px on desktop, 44 to 56px on mobile.
* ₹ and "crore" are smaller than the digits. Digits use tabular numerals and count up once on load.
* Show the change as a visual (arrow, bar or sparkline) with a short label such as "76% more than 2022-23".

Glass
Real glass, not just a transparent box: background blur, a bright top edge, a fine inner highlight, a soft layered shadow and a little grain. Use three depth levels: base, raised and floating. Text on glass must stay easy to read, with WCAG AA contrast.
Layout
Use an asymmetric layout with one dominant element per screen and supporting pieces in different sizes. No grid of identical cards.
Logo
Design an original FileSure logo as SVG: a simple mark combining a filed sheet and a rising step or check. Make a full version, an icon and a favicon. If the brief supplies an official logo, use that instead.
Avoid
Purple-blue gradients, neon glow, emoji as icons, stock illustrations, an icon in every card, long paragraphs, and effects that hide the numbers.
Step 5: The signature 3D piece
Build one memorable 3D scene with React Three Fiber and Drei: "The company in glass."

* Each financial year is a frosted glass slab in a row, and its height represents revenue.
* A coloured core inside represents profit. A loss sinks below the floor in the loss colour.
* 2020-21 is a hollow dashed outline labelled "No accounts filed in this data".
* 2023-24 is cracked amber glass labelled "Unit in doubt". Do not plot it silently as crores.
* Hovering lifts a slab and shows its figures. Clicking moves the camera to it and opens that year's story.
* Dragging rotates it slightly, within limits, so it can never be lost or turned upside down.

3D perspective can distort size, so always print the values and keep an accurate 2D chart nearby. Lazy-load the scene. On weak devices, or without WebGL, show a good-looking 2D version.
Use 3D here and in the small chatbot orb only. One excellent scene beats many gimmicks.
Step 6: Screens
Overview

1. One large plain sentence, for example: "Sales grew 76% in two years, and profit grew even faster."
2. The 3D scene as the hero.
3. Revenue, profit and margin, each with its own visual form. Explain margin simply: "Keeps ₹9 of every ₹100 it earns."
4. Three things to watch, shown visually and linked to their evidence.

Year by year: the story
A scroll-driven story, like chapters of a book:

* One full-screen chapter per year, with a short title taken from the data, such as "The first loss" or "The missing year".
* One big number, one visual and at most two short sentences.
* The chart grows as the reader scrolls, and a year rail shows where they are.
* Loans, share issues and director changes appear as moments on the timeline.
* "Show the filing" reveals the source figures for anyone who wants proof.

Problems found
Do not show a list of text. Draw each problem so it is understood before it is read:

* Unit in doubt: 2023-24 as a tiny bar beside its neighbours, with a switch to preview "if this was meant to be crores".
* Missing year: a row of year tiles with one empty slot.
* Loan dates: a timeline with "repaid" visibly placed before "registered".
* Duplicate filing: two sheets overlapping, with the matching details highlighted.
* Revised accounts: before and after values side by side.

Each one opens to show what it means, why it matters and what to do, in one line each.
Compare
Choose any two years and see them side by side: large numbers, mirrored bars and a one-line verdict. The data has one company, so do not invent a second. Allow company comparison only when the user opens another company's filings file.
Filings
A searchable, filterable timeline of document cards, with a clean table view as an option.
Step 7: AI with Gemini
My API key

1. Create `.env.local` containing `GEMINI_API_KEY=` and confirm it is in `.gitignore`.
2. Open the file in Notepad. I will paste the key and save it.
3. Never print the key, repeat it in chat, commit it or read it aloud. Only check that it is not empty.
4. The key must never reach the browser. Do not name it `VITE_...`. Call Gemini from a small server function, such as a Vercel or Netlify function, with a rate limit and input length limit.
5. Check Google's current documentation for the model name and SDK. Do not rely on memory.

How AI is used

* Our code calculates every number. Gemini only understands questions and explains results.
* Gemini receives verified figures and returns structured JSON. Validate it, and reject any answer containing a figure that is not in the supplied data.
* Label AI text "AI explanation" and link it to its source figures.
* If the key is missing, the limit is reached or Gemini fails, fall back to the rule-based answers and say so.

Features

* AI insights: three short insights on the Overview, in simple language.
* "Explain simply" button on every chart and problem.
* Chatbot: see below.

Chatbot design

* A small, softly moving 3D glass orb in the corner. It expands smoothly into a large glass panel, and into full screen on mobile.
* It opens with suggested questions based on this company's data.
* Answers contain real charts, number cards and year comparisons, not only text.
* "Add to dashboard" pins a result to the main workspace.
* Answers stream in, with a calm thinking state, a stop button, retry and clear error messages.
* It answers in the language the user writes in, including Tamil and English.
* If the data cannot answer the question, it says what is missing.

Step 8: Motion

* One choreographed entrance when the page loads: light, then glass, then numbers, then chart.
* Shared-element transitions, so a clicked year or card grows into its detail view.
* Slight tilt and moving light on main glass panels, on desktop only.
* Charts animate from old values to new values.
* Every button, tab and input has hover, press, focus and loading states.
* Quick actions take 150 to 250ms; large transitions take 400 to 700ms. Aim for 60fps.
* With `prefers-reduced-motion`, remove tilt, camera moves and count-ups.

Use Motion for the interface, React Three Fiber for 3D and the existing chart library for charts. Do not add several libraries that do the same job.
Step 9: Build order

1. Design tokens, logo, glass surfaces and app shell
2. Overview with the 3D scene
3. Problems found
4. Year-by-year story
5. Gemini server function, chatbot and insights
6. Compare
7. Filings

After each one, run the type check, lint, tests and build, look at real screenshots, fix what looks weak, then commit. If time runs short, cut from the bottom. Stop adding features by 2 pm on 29 December so I have time for the video and submission.
Step 10: Review before you say it is done
Look at screenshots of every screen at 1440, 768 and 390px. Score each from 1 to 10 for first impression, clarity for a non-technical person, typography, depth, and originality. Improve anything below 8, then show me the before and after.
Also confirm:

* [ ] Every number matches the raw JSON
* [ ] Nothing overlaps, clips or scrolls sideways
* [ ] All text on glass is easy to read
* [ ] Every control works with mouse and keyboard
* [ ] The app still works without Gemini and without WebGL
* [ ] The API key does not appear in the built files or Git history
* [ ] No console errors

Tell me honestly what is finished, what is not and what you tested. Ask me before publishing.
Start with Step 1 now.

## Claude · 28 Dec 2026, 12:34

Starting with Step 1. I'll rerun the checks first, so the `v1-working` tag marks a version that really does work.

<details><summary>update_plan: I'll save the working version, check your prompt against the brief, then open Pinterest at its login page.</summary>

```
intro: I'll save the working version, check your prompt against the brief, then open Pinterest at its login page.
scope: continuation
items: [{"content": "Commit, tag v1-working, create redesign branch", "status": "in_progress"}, {"content": "Open Pinterest for you to log in", "status": "pending"}, {"content": "Study 8 references", "status": "pending"}, {"content": "Build directions A and B for your choice", "status": "pending"}]
```

</details>

<details><summary>Bash: Run all checks, set up git, and list what would be committed</summary>

```
command: cd C:/dev/filesure
(npx tsc --noEmit -p . && echo TYPES_OK) & (npx eslint . && echo LINT_OK) & (npx vitest run 2>&1 | grep -E 'Tests|failed') & wait
npm run build 2>&1 | grep -E 'built in|rror'
git init -b main 2>&1 | tail -1; printf '.env\n.env.*\n!.env.example\n' >> .gitignore
git check-ignore .env.local node_modules dist; git add -A; git status --short | head -70; git diff --cached --stat | tail -1
description: Run all checks, set up git, and list what would be committed
timeout: 120000
```

</details>

## You · 28 Dec 2026, 12:34

[Request interrupted by user]

## You · 28 Dec 2026, 12:34

FileSure: Complete Visual Redesign + Gemini AI
The app works, but the design is plain, text-heavy and forgettable. Redesign the whole interface. This is not a recolour: change the layout, typography, numbers, charts, logo, motion and depth.
This replaces the design section of my earlier prompt. Glass, 3D and rich motion are now wanted.
Keep unchanged: the data layer, calculations, data-quality rules and their tests. Never invent figures. 2023-24 stays as filed (₹8.91 lakh) with its warning, and 2020-21 stays a gap, never a zero. If the assignment brief conflicts with this prompt, tell me before you build.
The goal: a shop owner with no finance knowledge understands the company in one minute, and a designer would save a screenshot of it.
Deadline: 29 December, 11:59 pm. Work in the order below so there is always a version I can submit.
Step 1: Protect what works
Commit the current version and tag it `v1-working`. Do the redesign on a new branch called `redesign`.
Step 2: Study references
Use any frontend design and data visualisation skills you have.

1. Open Pinterest in the browser and stop at the login page. I will log in myself. Never ask for my password.
2. After I say "done", search: `glassmorphism finance dashboard`, `fintech dashboard UI`, `3D data visualization UI`, `AI chat assistant UI`, `financial storytelling infographic`.
3. Pick the 8 strongest references. Look at Dribbble, Behance or Awwwards too if Pinterest is weak.
4. For each, write one line on what we should learn from it: layout, depth, type, colour, chart or motion.

Only look: do not save, follow, like or post anything on my account. Learn from the references, but do not copy any one design, logo or illustration. Spend no more than 30 minutes here.
Step 3: Show me the design, then STOP
Build the first screen of the Overview, with real data, in two clearly different directions:

* Direction A: the art direction in Step 4.
* Direction B: your own best idea from the references.

Send me screenshots of both at 1440px and 390px. Wait for me to choose before going further.
Step 4: Art direction
Mood
Bright, luminous and tactile: frosted glass sheets floating over soft coloured light. Premium, but friendly to a non-technical person.
Colour (starting point)

* Background `#E9EFEC` with large, softly blurred fields of sage, apricot and sky behind the glass
* Ink `#14211D` for text and one bold dark feature panel
* Emerald `#0F6B4F` as the main brand colour
* Apricot `#FF9B6A` as the highlight
* Sky `#A9D3E8` and butter `#F5D77A` as supporting chart colours
* Separate colours for profit, loss and warning, always paired with an icon or label

Type and numbers

* Schibsted Grotesk for headings and numbers, Figtree for text. Check that both render ₹ properly; if one does not, replace it.
* The main figure on each screen is huge: 72 to 96px on desktop, 44 to 56px on mobile.
* ₹ and "crore" are smaller than the digits. Digits use tabular numerals and count up once on load.
* Show the change as a visual (arrow, bar or sparkline) with a short label such as "76% more than 2022-23".

Glass
Real glass, not just a transparent box: background blur, a bright top edge, a fine inner highlight, a soft layered shadow and a little grain. Use three depth levels: base, raised and floating. Text on glass must stay easy to read, with WCAG AA contrast.
Layout
Use an asymmetric layout with one dominant element per screen and supporting pieces in different sizes. No grid of identical cards.
Logo
Design an original FileSure logo as SVG: a simple mark combining a filed sheet and a rising step or check. Make a full version, an icon and a favicon. If the brief supplies an official logo, use that instead.
Avoid
Purple-blue gradients, neon glow, emoji as icons, stock illustrations, an icon in every card, long paragraphs, and effects that hide the numbers.
Step 5: The signature 3D piece
Build one memorable 3D scene with React Three Fiber and Drei: "The company in glass."

* Each financial year is a frosted glass slab in a row, and its height represents revenue.
* A coloured core inside represents profit. A loss sinks below the floor in the loss colour.
* 2020-21 is a hollow dashed outline labelled "No accounts filed in this data".
* 2023-24 is cracked amber glass labelled "Unit in doubt". Do not plot it silently as crores.
* Hovering lifts a slab and shows its figures. Clicking moves the camera to it and opens that year's story.
* Dragging rotates it slightly, within limits, so it can never be lost or turned upside down.

3D perspective can distort size, so always print the values and keep an accurate 2D chart nearby. Lazy-load the scene. On weak devices, or without WebGL, show a good-looking 2D version.
Use 3D here and in the small chatbot orb only. One excellent scene beats many gimmicks.
Step 6: Screens
Overview

1. One large plain sentence, for example: "Sales grew 76% in two years, and profit grew even faster."
2. The 3D scene as the hero.
3. Revenue, profit and margin, each with its own visual form. Explain margin simply: "Keeps ₹9 of every ₹100 it earns."
4. Three things to watch, shown visually and linked to their evidence.

Year by year: the story
A scroll-driven story, like chapters of a book:

* One full-screen chapter per year, with a short title taken from the data, such as "The first loss" or "The missing year".
* One big number, one visual and at most two short sentences.
* The chart grows as the reader scrolls, and a year rail shows where they are.
* Loans, share issues and director changes appear as moments on the timeline.
* "Show the filing" reveals the source figures for anyone who wants proof.

Problems found
Do not show a list of text. Draw each problem so it is understood before it is read:

* Unit in doubt: 2023-24 as a tiny bar beside its neighbours, with a switch to preview "if this was meant to be crores".
* Missing year: a row of year tiles with one empty slot.
* Loan dates: a timeline with "repaid" visibly placed before "registered".
* Duplicate filing: two sheets overlapping, with the matching details highlighted.
* Revised accounts: before and after values side by side.

Each one opens to show what it means, why it matters and what to do, in one line each.
Compare
Choose any two years and see them side by side: large numbers, mirrored bars and a one-line verdict. The data has one company, so do not invent a second. Allow company comparison only when the user opens another company's filings file.
Filings
A searchable, filterable timeline of document cards, with a clean table view as an option.
Step 7: AI with Gemini
My API key

1. Create `.env.local` containing `GEMINI_API_KEY=` and confirm it is in `.gitignore`.
2. Open the file in Notepad. I will paste the key and save it.
3. Never print the key, repeat it in chat, commit it or read it aloud. Only check that it is not empty.
4. The key must never reach the browser. Do not name it `VITE_...`. Call Gemini from a small server function, such as a Vercel or Netlify function, with a rate limit and input length limit.
5. Check Google's current documentation for the model name and SDK. Do not rely on memory.

How AI is used

* Our code calculates every number. Gemini only understands questions and explains results.
* Gemini receives verified figures and returns structured JSON. Validate it, and reject any answer containing a figure that is not in the supplied data.
* Label AI text "AI explanation" and link it to its source figures.
* If the key is missing, the limit is reached or Gemini fails, fall back to the rule-based answers and say so.

Features

* AI insights: three short insights on the Overview, in simple language.
* "Explain simply" button on every chart and problem.
* Chatbot: see below.

Chatbot design

* A small, softly moving 3D glass orb in the corner. It expands smoothly into a large glass panel, and into full screen on mobile.
* It opens with suggested questions based on this company's data.
* Answers contain real charts, number cards and year comparisons, not only text.
* "Add to dashboard" pins a result to the main workspace.
* Answers stream in, with a calm thinking state, a stop button, retry and clear error messages.
* It answers in the language the user writes in, including Tamil and English.
* If the data cannot answer the question, it says what is missing.

Step 8: Motion

* One choreographed entrance when the page loads: light, then glass, then numbers, then chart.
* Shared-element transitions, so a clicked year or card grows into its detail view.
* Slight tilt and moving light on main glass panels, on desktop only.
* Charts animate from old values to new values.
* Every button, tab and input has hover, press, focus and loading states.
* Quick actions take 150 to 250ms; large transitions take 400 to 700ms. Aim for 60fps.
* With `prefers-reduced-motion`, remove tilt, camera moves and count-ups.

Use Motion for the interface, React Three Fiber for 3D and the existing chart library for charts. Do not add several libraries that do the same job.
Step 9: Build order

1. Design tokens, logo, glass surfaces and app shell
2. Overview with the 3D scene
3. Problems found
4. Year-by-year story
5. Gemini server function, chatbot and insights
6. Compare
7. Filings

After each one, run the type check, lint, tests and build, look at real screenshots, fix what looks weak, then commit. If time runs short, cut from the bottom. Stop adding features by 2 pm on 29 December so I have time for the video and submission.
Step 10: Review before you say it is done
Look at screenshots of every screen at 1440, 768 and 390px. Score each from 1 to 10 for first impression, clarity for a non-technical person, typography, depth, and originality. Improve anything below 8, then show me the before and after.
Also confirm:

* [ ] Every number matches the raw JSON
* [ ] Nothing overlaps, clips or scrolls sideways
* [ ] All text on glass is easy to read
* [ ] Every control works with mouse and keyboard
* [ ] The app still works without Gemini and without WebGL
* [ ] The API key does not appear in the built files or Git history
* [ ] No console errors

Tell me honestly what is finished, what is not and what you tested. Ask me before publishing.
Start with Step 1 now.

## Claude · 28 Dec 2026, 12:34

It's the same prompt, so the plan is unchanged. The interruption stopped my checks partway, so I'll see what state that left, then rerun them.

<details><summary>update_plan: I'll save the working version, check your prompt against the brief, then open Pinterest at its login page.</summary>

```
intro: I'll save the working version, check your prompt against the brief, then open Pinterest at its login page.
scope: continuation
items: [{"content": "Commit, tag v1-working, create redesign branch", "status": "in_progress"}, {"content": "Open Pinterest for you to log in", "status": "pending"}, {"content": "Study 8 references", "status": "pending"}, {"content": "Build directions A and B for your choice", "status": "pending"}]
```

</details>

<details><summary>Bash: Check what the interrupted run left behind and rerun all checks in parallel</summary>

```
command: cd C:/dev/filesure; echo "--- earlier run"; cat "C:/Users/arjun/AppData/Local/Temp/claude/4c6be2dbad00a457/7a0c7a8c-e152-40af-87c0-bfb6ae3faab6/tasks/bdu2kxnn6.output" | head -20; echo "--- state"; ls -A; tail -5 .gitignore; git status --short 2>&1 | head -5; ls .git/index.lock 2>/dev/null
echo "--- checks"
(timeout 60 npx tsc --noEmit -p . && echo TYPES_OK) & (timeout 60 npx eslint . && echo LINT_OK) & (timeout 80 npx vitest run 2>&1 | grep -E 'Tests|FAIL|rror') & (timeout 60 npx vite build 2>&1 | grep -E 'built in|rror') & wait
description: Check what the interrupted run left behind and rerun all checks in parallel
timeout: 100000
```

</details>

<details><summary>preview_start: </summary>

```
url: https://www.pinterest.com/login/
```

</details>

<details><summary>ToolSearch: select:mcp__ccd_view__show_pane</summary>

```
query: select:mcp__ccd_view__show_pane
```

</details>

Every check passes and Pinterest is at its login page. Now I'll save the version and bring that page to the front.

<details><summary>Bash: Commit the working version, tag it and create the redesign branch</summary>

```
command: cd C:/dev/filesure
printf '.env\n.env.*\n!.env.example\n' >> .gitignore
git init -q -b main && git config core.autocrlf false
git check-ignore .env.local node_modules dist
git add -A && git status --short | sed 's/^/  /' && echo "secrets scan:" && (git diff --cached | grep -nEi 'api[_-]?key *=|AIza|gmail\.com|password *=' | head -5; true)
git commit -q -F - <<'E'
Company story: tested data layer and one-page Overview

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
E
git tag v1-working && git switch -q -c redesign
git log --oneline --decorate -3; git status --short | wc -l
description: Commit the working version, tag it and create the redesign branch
```

</details>

<details><summary>show_pane: </summary>

```
pane: preview
```

</details>

<details><summary>update_plan: </summary>

```
advance: true
```

</details>

**Step 1 is done.** The working version passes all its checks and is committed and tagged `v1-working`. I'm now on the `redesign` branch. `.env.local` is already ignored by Git, so your key can't be committed by accident.

## Where your prompt conflicts with the brief
Nothing here stops the two design directions. These affect what comes after:

| Brief | Your prompt | What I suggest |
|---|---|---|
| One page, understood in a minute | Five screens, with nine full-screen chapters | Overview tells the whole story by itself; the other screens are optional depth |
| Works as well on a phone as on a laptop | 3D, blur and tilt, which are heavy on phones | Phones get the 2D version unless they're clearly fast enough |
| About 3 hours of work, and you change it live in the interview | 3D, AI, Compare and Filings | Finish steps 1 to 4 of your build order first, and add AI only if they're solid |
| Free public link | Gemini needs a server function | Use Vercel or Netlify, because GitHub Pages can't run one |

## Three things to know before we build
- **2023-24 will be almost flat in 3D.** At ₹8.91 lakh, its slab is under 1% of the tallest one, so cracks in the glass would be invisible. I'd keep the true height and put the cracked amber on a base tile and label, clearly not part of the measurement.
- **Gemini changes our privacy promise.** The page says an opened file "stays in this browser". With AI on, its figures would go to Google, so I'd ask visitors first and change that wording.
- **A public AI link can use up your quota.** A simple rate limit in a server function resets often, so also set a usage cap in your Google account.

## Your turn
Pinterest's login page is open in the browser pane. Please log in there yourself, and say **"done"** when you're in. I'll only look: no saving, following, liking or posting.

If the login gives you trouble, say "skip" and I'll use Dribbble, Behance and Awwwards instead.

## You · 28 Dec 2026, 12:36

DONE

## Claude · 28 Dec 2026, 12:36

I'll go through the five searches now, only looking.

<details><summary>update_plan: I'll study the references, then build the first screen in two directions for you to choose from.</summary>

```
intro: I'll study the references, then build the first screen in two directions for you to choose from.
scope: continuation
items: [{"content": "Study references and pick the best 8", "status": "in_progress"}, {"content": "Set up fonts, logo and shared pieces", "status": "pending"}, {"content": "Build direction A with the 3D scene", "status": "pending"}, {"content": "Build direction B", "status": "pending"}, {"content": "Check both and send screenshots", "status": "pending"}]
```

</details>

<details><summary>browser_batch: </summary>

```
actions: [{"name": "resize_window", "input": {"width": 1440, "height": 1000}}, {"name": "navigate", "input": {"url": "https://www.pinterest.com/search/pins/?q=glassmorphism%20finance%20dashboard"}}, {"name": "computer", "input": {"action": "wait", "duration": 5}}, {"name": "computer", "input": {"action": "screenshot"}}, {"name": "navigate", "input": {"url": "https://www.pinterest.com/search/pins/?q=fintech%20dashboard%20UI"}}, {"name": "computer", "input": {"action": "wait", "duration": 5}}, {"name": "computer", "input": {"action": "screenshot"}}, {"name": "navigate", "input": {"url": "https://www.pinterest.com/search/pins/?q=3D%20data%20visualization%20UI"}}, {"name": "computer", "input": {"action": "wait", "duration": 5}}, {"name": "computer", "input": {"action": "screenshot"}}, {"name": "navigate", "input": {"url": "https://www.pinterest.com/search/pins/?q=AI%20chat%20assistant%20UI"}}, {"name": "computer", "input": {"action": "wait", "duration": 5}}, {"name": "computer", "input": {"action": "screenshot"}}, {"name": "navigate", "input": {"url": "https://www.pinterest.com/search/pins/?q=financial%20storytelling%20infographic"}}, {"name": "computer", "input": {"action": "wait", "duration": 5}}, {"name": "computer", "input": {"action": "screenshot"}}]
```

</details>

Pinterest limited two of the five searches ("Too many requests"). I won't keep retrying on your account. I'll look for those two topics on Dribbble and Behance, as you suggested.

<details><summary>browser_batch: </summary>

```
actions: [{"name": "resize_window", "input": {"width": 1000, "height": 800}}, {"name": "navigate", "input": {"url": "https://dribbble.com/search/3d-data-visualization"}}, {"name": "computer", "input": {"action": "wait", "duration": 5}}, {"name": "computer", "input": {"action": "scroll", "coordinate": [300, 250], "scroll_direction": "down", "scroll_amount": 4}}, {"name": "computer", "input": {"action": "wait", "duration": 2}}, {"name": "computer", "input": {"action": "screenshot"}}, {"name": "navigate", "input": {"url": "https://www.behance.net/search/projects/annual%20report%20data%20storytelling"}}, {"name": "computer", "input": {"action": "wait", "duration": 6}}, {"name": "computer", "input": {"action": "scroll", "coordinate": [300, 250], "scroll_direction": "down", "scroll_amount": 3}}, {"name": "computer", "input": {"action": "wait", "duration": 2}}, {"name": "computer", "input": {"action": "screenshot"}}, {"name": "navigate", "input": {"url": "https://dribbble.com/search/glass-light-finance-dashboard"}}, {"name": "computer", "input": {"action": "wait", "duration": 5}}, {"name": "computer", "input": {"action": "scroll", "coordinate": [300, 250], "scroll_direction": "down", "scroll_amount": 4}}, {"name": "computer", "input": {"action": "wait", "duration": 2}}, {"name": "computer", "input": {"action": "screenshot"}}]
```

</details>

<details><summary>Bash: Check current versions of the 3D and font packages</summary>

```
command: cd C:/dev/filesure; for p in three @react-three/fiber @react-three/drei @types/three @fontsource-variable/schibsted-grotesk @fontsource-variable/figtree; do (echo "$p $(npm view $p version) $(npm view $p peerDependencies --json 2>/dev/null | tr -d '\n ')") & done; wait
description: Check current versions of the 3D and font packages
```

</details>

I have enough to work with, within the time limit. While the 3D and font packages install, I'll check whether both typefaces really contain ₹, since that decides if they stay.

<details><summary>update_plan: </summary>

```
advance: true
```

</details>

<details><summary>Bash: Install 3D and font packages, check rupee coverage and the dev server</summary>

```
command: cd C:/dev/filesure && npm i three@0.188 @react-three/fiber@9 @react-three/drei@10 @fontsource-variable/schibsted-grotesk @fontsource-variable/figtree 2>&1 | tail -4 && npm i -D @types/three@0.188 2>&1 | tail -2
ls node_modules/@fontsource-variable/{schibsted-grotesk,figtree}/*.css
for f in schibsted-grotesk figtree; do echo "$f ranges covering U+20B9:"; grep -oE "unicode-range:[^;]*" node_modules/@fontsource-variable/$f/index.css | node -e '
let s=require("fs").readFileSync(0,"utf8").trim().split("\n");s.forEach((l,i)=>{const hit=l.replace("unicode-range:","").split(",").some(r=>{const[a,b]=r.trim().slice(2).split("-").map(x=>parseInt(x,16));return 0x20B9>=a&&0x20B9<=(b||a)});if(hit)console.log(" subset",i,l.slice(0,60))})'; done
python -c "import fontTools,brotli;print('fonttools ok')" 2>&1 | tail -1; netstat -ano | grep ':5173' | grep -c LISTENING
description: Install 3D and font packages, check rupee coverage and the dev server
timeout: 200000
```

</details>

Both fonts claim ₹, and I'll prove it by rendering them. Now I'll build the shared pieces (logo, numbers, wording) and Direction A with its 3D scene.

<details><summary>update_plan: </summary>

```
advance: true
```

</details>

<details><summary>Bash: Write logo, animated figures, plain wording and the 3D glass scene</summary>

```
command: cd C:/dev/filesure && mkdir -p src/features/directions src/shared/{brand,glass}
cat > public/favicon.svg <<'E'
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><path d="M8 2h11l8 8v17a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3V5a3 3 0 0 1 3-3Z" fill="#0F6B4F"/><path d="M19 2l8 8h-6a2 2 0 0 1-2-2Z" fill="#FF9B6A"/><path d="M9.500 24.500h4.500v-4.500h4.500v-4.500h4.500" fill="none" stroke="#fff" stroke-width="2.800" stroke-linecap="round" stroke-linejoin="round"/></svg>
E
cat > src/shared/brand/Logo.tsx <<'E'
/** Original mark: a filed sheet whose contents climb in steps. */
export function LogoMark({ size = 32, sheet = '#0F6B4F', step = '#fff' }: { size?: number; sheet?: string; step?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden>
      <path d="M8 2h11l8 8v17a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3V5a3 3 0 0 1 3-3Z" fill={sheet} />
      <path d="M19 2l8 8h-6a2 2 0 0 1-2-2Z" fill="#FF9B6A" />
      <path
        d="M9.500 24.500h4.500v-4.500h4.500v-4.500h4.500"
        fill="none"
        stroke={step}
        strokeWidth="2.800"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function Logo({ sheet, step }: { sheet?: string; step?: string }) {
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10, fontWeight: 750, fontSize: 22, letterSpacing: '-0.03em' }}>
      <LogoMark sheet={sheet} step={step} />
      FileSure
    </span>
  )
}
E
cat > src/shared/ui/BigMoney.tsx <<'E'
import { animate, useReducedMotion } from 'motion/react'
import { useEffect, useRef } from 'react'
import { formatMoney } from '../../data/format'

/** An amount with large digits and a smaller ₹ and unit. Counts up once when first shown. */
export function BigMoney({ inr, className, delay = 0 }: { inr: number; className?: string; delay?: number }) {
  const text = formatMoney(inr)
  const [, sign = '', digits = text, unit = ''] = /^(−?)₹([\d,.]+)\s?(.*)$/.exec(text) ?? []
  const node = useRef<HTMLSpanElement>(null)
  const still = useReducedMotion()

  useEffect(() => {
    const element = node.current
    if (!element || still) return
    const target = Number(digits.replaceAll(',', ''))
    const decimals = digits.split('.')[1]?.length ?? 0
    const controls = animate(0, target, {
      duration: 0.9,
      delay,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (value) => {
        element.textContent = value.toLocaleString('en-IN', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })
      },
      // Always end on the formatted figure itself, never on a rounded animation frame.
      onComplete: () => {
        element.textContent = digits
      },
    })
    return () => {
      controls.stop()
      element.textContent = digits
    }
  }, [digits, delay, still])

  return (
    <span className={className} role="text" aria-label={text}>
      <span aria-hidden>
        <small>{sign}₹</small>
        <span ref={node}>{digits}</span>
        {unit && <small> {unit}</small>}
      </span>
    </span>
  )
}
E
cat > src/features/directions/plain.ts <<'E'
import type { Analysis } from '../../data/analyze'
import { compareWithLastReliableYear, marginOf } from '../../data/derive'
import { formatPercent } from '../../data/format'
import type { YearRecord } from '../../data/types'

/** Everyday wording for the first screen, built from the same tested comparisons as the rest of the app. */

const COUNT = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten']

export interface PlainOverview {
  headline: string
  record: YearRecord
  base: YearRecord | null
  salesChange: string | null
  profitChange: string | null
  /** Rupees kept from every ₹100, rounded for speech. */
  kept: number | null
}

export const shortYear = (label: string): string => label.replace('FY', '')

export function plainOverview({ company }: Analysis): PlainOverview | null {
  const { years } = company
  const record = years.filter((item) => item.revenue && !item.unitSuspicion).at(-1)
  if (!record) return null
  const sales = compareWithLastReliableYear(years, record.year, 'revenue')
  const profit = compareWithLastReliableYear(years, record.year, 'profit')
  const base = years.find((item) => item.label === sales?.from) ?? null
  const margin = marginOf(record)

  const ratio = sales?.change.kind === 'percent' ? sales.change.ratio : null
  const profitRatio = profit?.change.kind === 'percent' && profit.from === sales?.from ? profit.change.ratio : null
  const span = base ? record.year - base.year : 0
  const time = span === 1 ? 'in a year' : `in ${COUNT[span] ?? String(span)} years`

  let headline = `These are the first accounts for ${shortYear(record.label)}.`
  if (ratio !== null) {
    const first = ratio === 0 ? `Sales stayed level ${time}` : `Sales ${ratio > 0 ? 'grew' : 'fell'} ${formatPercent(Math.abs(ratio))} ${time}`
    const second =
      record.profit && record.profit.inr < 0
        ? ', and the company made a loss.'
        : profitRatio === null
          ? '.'
          : ratio > 0 && profitRatio > ratio
            ? ', and profit grew even faster.'
            : profitRatio > 0
              ? `${ratio > 0 ? ', and profit grew too' : ', but profit still grew'}.`
              : `, ${ratio > 0 ? 'but' : 'and'} profit fell.`
    headline = first + second
  }

  const words = (value: number | null) =>
    value === null || !base || value === 0
      ? null
      : `${formatPercent(Math.abs(value))} ${value > 0 ? 'more' : 'less'} than ${shortYear(base.label)}`
  return {
    headline,
    record,
    base,
    salesChange: words(ratio),
    profitChange: words(profitRatio),
    kept: margin === null ? null : Math.round(margin * 100),
  }
}
E
cat > src/shared/glass/canRender3d.ts <<'E'
/** True when the device can comfortably draw the glass scene. Phones and weak devices get the 2D version. */
export function canRender3d(): boolean {
  if (window.matchMedia('(max-width: 899px)').matches) return false
  if ((navigator.hardwareConcurrency || 8) <= 2) return false
  try {
    return document.createElement('canvas').getContext('webgl2') !== null
  } catch {
    return false
  }
}
E
cat > src/features/directions/GlassScene.tsx <<'E'
import { ContactShadows, Environment, Html, Lightformer, Line, PresentationControls, RoundedBox } from '@react-three/drei'
import { Canvas, useFrame } from '@react-three/fiber'
import { useReducedMotion } from 'motion/react'
import { useMemo, useRef, useState } from 'react'
import { BoxGeometry, EdgesGeometry, MathUtils, type Group } from 'three'
import type { TrendPoint } from '../../data/chart'
import { formatMoney } from '../../data/format'
import styles from './GlassScene.module.css'
import { shortYear } from './plain'

const TALLEST = 3.7
const STEP = 1.06
const WIDTH = 0.7
const PLINTH = 0.1

const CRACKS: [number, number][][] = [
  [[-0.42, 0.12], [-0.18, 0.02], [-0.06, 0.16], [0.16, -0.04], [0.42, 0.08]],
  [[-0.06, 0.16], [0.02, 0.42]],
  [[-0.18, 0.02], [-0.24, -0.42]],
  [[0.16, -0.04], [0.1, -0.24], [0.26, -0.42]],
]

interface SlabProps {
  point: TrendPoint
  x: number
  scale: number
  order: number
  selected: boolean
  still: boolean
  onSelect: () => void
}

function MissingOutline() {
  const edges = useMemo(() => new EdgesGeometry(new BoxGeometry(WIDTH, 1.25, WIDTH)), [])
  return (
    <lineSegments position={[0, 0.63, 0]} onUpdate={(line) => line.computeLineDistances()}>
      <primitive object={edges} attach="geometry" />
      <lineDashedMaterial color="#40584f" dashSize={0.09} gapSize={0.07} />
    </lineSegments>
  )
}

function Slab({ point, x, scale, order, selected, still, onSelect }: SlabProps) {
  const [hovered, setHovered] = useState(false)
  const lift = useRef<Group>(null)
  const grow = useRef<Group>(null)
  const age = useRef(0)
  const height = Math.max((point.revenue ?? 0) * scale, 0.012)
  const profit = (point.profit ?? 0) * scale
  const doubt = point.ifLikelyUnit !== null

  useFrame((_, delta) => {
    age.current += delta
    const target = hovered || selected ? 0.16 : 0
    if (lift.current) lift.current.position.y = still ? target : MathUtils.damp(lift.current.position.y, target, 9, delta)
    if (grow.current) {
      const progress = still ? 1 : MathUtils.clamp((age.current - 0.45 - order * 0.07) / 0.7, 0.001, 1)
      grow.current.scale.y = 1 - Math.pow(1 - progress, 3) || 0.001
    }
  })

  const text = point.missing
    ? 'No accounts filed in this data'
    : point.revenue === null
      ? 'Not reported'
      : formatMoney(point.revenue)

  return (
    <group position={[x, 0, 0]}>
      <group
        ref={lift}
        onPointerOver={(event) => {
          event.stopPropagation()
          setHovered(true)
        }}
        onPointerOut={() => setHovered(false)}
        onClick={(event) => {
          event.stopPropagation()
          onSelect()
        }}
      >
        <RoundedBox args={[0.92, PLINTH, 0.92]} radius={0.04} position={[0, -PLINTH / 2, 0]}>
          <meshStandardMaterial color={doubt ? '#f2a63b' : '#ffffff'} roughness={0.35} transparent opacity={doubt ? 0.95 : 0.72} />
        </RoundedBox>
        {doubt &&
          CRACKS.map((crack, index) => (
            <Line key={index} points={crack.map(([cx, cz]): [number, number, number] => [cx, 0.034, cz])} color="#5c3500" lineWidth={2} />
          ))}
        {point.missing ? (
          <MissingOutline />
        ) : (
          <>
            <group ref={grow}>
              <RoundedBox args={[WIDTH, height, WIDTH]} radius={Math.min(0.07, height / 2.2)} smoothness={5} position={[0, height / 2, 0]}>
                <meshPhysicalMaterial
                  color={doubt ? '#ffc46b' : '#e4f6ef'}
                  transmission={0.94}
                  thickness={0.9}
                  roughness={0.16}
                  ior={1.32}
                  attenuationColor={doubt ? '#f2a63b' : '#79c3aa'}
                  attenuationDistance={2.2}
                  clearcoat={1}
                  clearcoatRoughness={0.12}
                  envMapIntensity={1.15}
                />
              </RoundedBox>
              {profit > 0 && !doubt && (
                <RoundedBox args={[0.46, Math.max(profit, 0.012), 0.46]} radius={Math.min(0.04, profit / 2.2)} position={[0, profit / 2 + 0.004, 0]}>
                  <meshStandardMaterial color="#0f6b4f" emissive="#0f6b4f" emissiveIntensity={0.35} roughness={0.4} />
                </RoundedBox>
              )}
            </group>
            {profit < 0 && (
              <mesh position={[0, -PLINTH + profit / 2, 0]}>
                <boxGeometry args={[0.8, -profit, 0.8]} />
                <meshStandardMaterial color="#c2362b" emissive="#c2362b" emissiveIntensity={0.3} />
              </mesh>
            )}
          </>
        )}
        <Html center position={[0, (point.missing ? 1.3 : height) + 0.24, 0]} zIndexRange={[4, 0]} className={styles.value} data-kind={point.missing ? 'missing' : doubt ? 'doubt' : 'plain'}>
          {text}
          {doubt && <b>Unit in doubt</b>}
        </Html>
      </group>
      <Html center position={[0, -0.42, 0.62]} zIndexRange={[4, 0]}>
        <button
          type="button"
          className={styles.year}
          aria-pressed={selected}
          aria-label={`${point.label}: ${text}${doubt ? ', unit in doubt' : ''}`}
          onClick={onSelect}
          onFocus={() => setHovered(true)}
          onBlur={() => setHovered(false)}
        >
          {shortYear(point.label)}
        </button>
      </Html>
    </group>
  )
}

interface Props {
  points: TrendPoint[]
  selectedYear: number
  onSelect: (year: number) => void
}

/** "The company in glass": height is revenue, the coloured core is profit on the same scale. */
export default function GlassScene({ points, selectedYear, onSelect }: Props) {
  const still = useReducedMotion() ?? false
  const scale = TALLEST / Math.max(1, ...points.map((point) => point.revenue ?? 0))
  const middle = (points.length - 1) / 2
  return (
    <Canvas
      className={styles.canvas}
      dpr={[1, 1.75]}
      camera={{ position: [0, 2.7, 15.5], fov: 24 }}
      gl={{ alpha: true, antialias: true }}
      onCreated={({ camera }) => camera.lookAt(0, 1.45, 0)}
    >
      <ambientLight intensity={0.9} />
      <directionalLight position={[-5, 8, 6]} intensity={1.6} />
      <Environment resolution={256}>
        <color attach="background" args={['#dfeae5']} />
        <Lightformer position={[0, 6, 2]} scale={[14, 3, 1]} rotation-x={Math.PI / 2} intensity={2.6} color="#ffffff" />
        <Lightformer position={[-7, 2, 3]} scale={[3, 7, 1]} rotation-y={Math.PI / 2} intensity={2} color="#ffd2b8" />
        <Lightformer position={[7, 2, 3]} scale={[3, 7, 1]} rotation-y={-Math.PI / 2} intensity={2} color="#bfe2f2" />
      </Environment>
      <PresentationControls global={false} cursor snap speed={0.8} polar={[-0.08, 0.16]} azimuth={[-0.35, 0.35]} rotation={[0.04, -0.3, 0]}>
        {points.map((point, index) => (
          <Slab
            key={point.year}
            point={point}
            x={(index - middle) * STEP}
            scale={scale}
            order={index}
            selected={point.year === selectedYear}
            still={still}
            onSelect={() => onSelect(point.year)}
          />
        ))}
      </PresentationControls>
      <ContactShadows position={[0, -0.24, 0]} opacity={0.32} scale={16} blur={2.4} far={3} color="#1f4a3c" frames={90} />
    </Canvas>
  )
}
E
cat > src/features/directions/GlassScene.module.css <<'E'
.canvas {
  touch-action: pan-y;
}
.value {
  width: max-content;
  max-width: 5.4rem;
  color: #14211d;
  font: 650 0.8125rem / 1.2 var(--g-head);
  font-variant-numeric: tabular-nums;
  text-align: center;
  pointer-events: none;
}
.value[data-kind='missing'] {
  color: #40584f;
  font-weight: 500;
}
.value b {
  display: block;
  margin-top: 3px;
  padding: 2px 6px;
  border-radius: 5px;
  background: #ffe3b3;
  color: #6b3d00;
  font-size: 0.75rem;
  white-space: nowrap;
}
.year {
  min-width: 4.4rem;
  min-height: 32px;
  border: 0;
  border-radius: 8px;
  background: none;
  color: #40544d;
  font: 500 0.8125rem / 1 var(--g-text);
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
  transition: background 180ms;
}
.year:hover {
  background: rgb(255 255 255 / 0.7);
}
.year[aria-pressed='true'] {
  background: #14211d;
  color: #fff;
}
E
npx tsc --noEmit -p . 2>&1 | head
description: Write logo, animated figures, plain wording and the 3D glass scene
```

</details>

Next: the 2D glass fallback, both layouts, and the page wiring.

<details><summary>Bash: Write both design directions, the 2D fallback and preview routes, then check types and lint</summary>

```
command: cd C:/dev/filesure
cat > src/features/directions/WatchMini.tsx <<'E'
import { Link } from 'react-router'
import type { QualityIssue } from '../../data/types'
import styles from './WatchMini.module.css'

/** Small drawings of the top problems, each linking to its evidence. */
const LABELS: Partial<Record<QualityIssue['check'], string>> = {
  'missing-years': 'A year is missing',
  units: 'A unit looks wrong',
  dates: 'Loan dates clash',
}

function Drawing({ check }: { check: QualityIssue['check'] }) {
  if (check === 'missing-years')
    return (
      <svg viewBox="0 0 64 32" aria-hidden>
        <rect x="1" y="7" width="17" height="18" rx="4" className={styles.solid} />
        <rect x="23.500" y="7" width="17" height="18" rx="4" className={styles.dashed} />
        <rect x="46" y="7" width="17" height="18" rx="4" className={styles.solid} />
      </svg>
    )
  if (check === 'units')
    return (
      <svg viewBox="0 0 64 32" aria-hidden>
        <rect x="6" y="10" width="14" height="20" rx="3" className={styles.solid} />
        <rect x="25" y="27" width="14" height="3" rx="1.500" className={styles.warn} />
        <rect x="44" y="2" width="14" height="28" rx="3" className={styles.solid} />
      </svg>
    )
  return (
    <svg viewBox="0 0 64 32" aria-hidden>
      <path d="M4 16h56" className={styles.line} />
      <circle cx="16" cy="16" r="7" className={styles.warn} />
      <circle cx="48" cy="16" r="7" className={styles.solid} />
      <path d="M40 5H24m5-4-5 4 5 4" className={styles.arrow} />
    </svg>
  )
}

export function WatchMini({ issues }: { issues: QualityIssue[] }) {
  const top = issues.filter((issue) => issue.severity !== 'low').slice(0, 3)
  return (
    <ul className={styles.list}>
      {top.map((issue) => (
        <li key={issue.id}>
          <Link to={`/#${issue.id}`} aria-label={issue.title}>
            <Drawing check={issue.check} />
            <span>{LABELS[issue.check] ?? issue.title}</span>
          </Link>
        </li>
      ))}
    </ul>
  )
}
E
cat > src/features/directions/WatchMini.module.css <<'E'
.list {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 6px;
}
.list a {
  display: grid;
  gap: 8px;
  height: 100%;
  padding: 12px 12px 10px;
  border-radius: 14px;
  color: inherit;
  font-size: 0.875rem;
  font-weight: 550;
  line-height: 1.25;
  text-decoration: none;
  transition: background 180ms, transform 180ms;
}
.list a:hover {
  background: var(--watch-hover, rgb(255 255 255 / 0.65));
  transform: translateY(-2px);
}
.list a:active {
  transform: none;
}
.list svg {
  width: 64px;
  height: 32px;
}
.solid {
  fill: var(--watch-solid, #0f6b4f);
}
.warn {
  fill: var(--watch-warn, #e08a1e);
}
.dashed {
  fill: none;
  stroke: currentColor;
  stroke-width: 1.6;
  stroke-dasharray: 3.5 3;
}
.line,
.arrow {
  fill: none;
  stroke: currentColor;
  stroke-width: 1.6;
  stroke-linecap: round;
  stroke-linejoin: round;
}
E
cat > src/features/directions/GlassBars.tsx <<'E'
import type { TrendPoint } from '../../data/chart'
import { formatMoney } from '../../data/format'
import styles from './GlassBars.module.css'
import { shortYear } from './plain'

interface Props {
  points: TrendPoint[]
  selectedYear: number
  onSelect: (year: number) => void
}

/** The 2D version of the glass scene, drawn to the same scale. Used on phones and without WebGL. */
export default function GlassBars({ points, selectedYear, onSelect }: Props) {
  const tallest = Math.max(1, ...points.map((point) => point.revenue ?? 0))
  const share = (value: number | null) => `${(Math.abs(value ?? 0) / tallest) * 100}%`
  const biggest = Math.max(...points.map((point) => point.revenue ?? 0))
  return (
    <div className={styles.row} role="group" aria-label="Sales by year">
      {points.map((point, index) => {
        const doubt = point.ifLikelyUnit !== null
        const loss = (point.profit ?? 0) < 0
        const text = point.missing ? 'No accounts filed in this data' : point.revenue === null ? 'Not reported' : formatMoney(point.revenue)
        return (
          <button
            key={point.year}
            type="button"
            className={styles.column}
            style={{ '--order': index } as React.CSSProperties}
            aria-pressed={point.year === selectedYear}
            aria-label={`${point.label}: ${text}${doubt ? ', unit in doubt' : ''}`}
            onClick={() => onSelect(point.year)}
          >
            <span className={styles.stage}>
              {point.missing ? (
                <span className={styles.missing}>
                  <em>No accounts</em>
                </span>
              ) : (
                <span className={styles.slab} data-doubt={doubt} style={{ height: share(point.revenue) }}>
                  {point.revenue === biggest && <strong>{formatMoney(point.revenue).replace(' crore', ' cr')}</strong>}
                  {doubt && <em>Unit in doubt</em>}
                  {!loss && !doubt && <span className={styles.core} style={{ height: point.revenue ? `${((point.profit ?? 0) / point.revenue) * 100}%` : 0 }} />}
                </span>
              )}
            </span>
            <span className={styles.floor} data-loss={loss} data-doubt={doubt} />
            <span className={styles.year}>{shortYear(point.label).slice(-2)}</span>
          </button>
        )
      })}
    </div>
  )
}
E
cat > src/features/directions/GlassBars.module.css <<'E'
.row {
  display: grid;
  grid-auto-flow: column;
  grid-auto-columns: minmax(0, 1fr);
  gap: 5px;
  height: 100%;
}
.column {
  display: flex;
  flex-direction: column;
  min-width: 0;
  padding: 0;
  border: 0;
  background: none;
}
.stage {
  position: relative;
  display: flex;
  flex: 1;
  align-items: flex-end;
}
.slab {
  position: relative;
  width: 100%;
  min-height: 2px;
  border: 1px solid rgb(255 255 255 / 0.95);
  border-bottom: 0;
  border-radius: 9px 9px 2px 2px;
  background: linear-gradient(100deg, rgb(255 255 255 / 0.85), rgb(122 196 171 / 0.42) 45%, rgb(255 255 255 / 0.6));
  box-shadow: inset 0 1px 0 #fff, 0 12px 20px -8px rgb(15 75 56 / 0.35);
  transform-origin: bottom;
  animation: grow 640ms cubic-bezier(0.16, 1, 0.3, 1) calc(400ms + var(--order) * 55ms) backwards;
}
.slab[data-doubt='true'] {
  background: #f2a63b;
}
.core {
  position: absolute;
  right: 18%;
  bottom: 0;
  left: 18%;
  border-radius: 3px 3px 0 0;
  background: #0f6b4f;
}
.slab strong {
  position: absolute;
  bottom: calc(100% + 5px);
  right: 0;
  color: #14211d;
  font: 650 0.8125rem / 1 var(--g-head);
  white-space: nowrap;
}
.slab em,
.missing em {
  position: absolute;
  bottom: 8px;
  left: 50%;
  color: #6b3d00;
  font: 600 0.8125rem / 1 var(--g-text);
  white-space: nowrap;
  writing-mode: vertical-rl;
  transform: translateX(-50%) rotate(180deg);
}
.missing {
  position: relative;
  width: 100%;
  height: 46%;
  border: 1.5px dashed #40584f;
  border-bottom: 0;
  border-radius: 9px 9px 0 0;
}
.missing em {
  color: #40584f;
}
.floor {
  height: 5px;
  margin-top: 1px;
  border-radius: 2px;
  background: rgb(20 33 29 / 0.16);
}
.floor[data-loss='true'] {
  background: #c2362b;
}
.floor[data-doubt='true'] {
  background: #e08a1e;
}
.year {
  display: grid;
  place-items: center;
  min-height: 30px;
  margin-top: 5px;
  border-radius: 8px;
  color: #40544d;
  font: 550 0.8125rem / 1 var(--g-text);
  font-variant-numeric: tabular-nums;
}
.column[aria-pressed='true'] .year {
  background: #14211d;
  color: #fff;
}
@keyframes grow {
  from {
    transform: scaleY(0);
  }
}
E
cat > src/features/directions/DirectionA.tsx <<'E'
import '@fontsource-variable/figtree/index.css'
import '@fontsource-variable/schibsted-grotesk/index.css'
import { ArrowUpRight } from 'lucide-react'
import { motion } from 'motion/react'
import { lazy, Suspense, useState } from 'react'
import { Link } from 'react-router'
import type { Analysis } from '../../data/analyze'
import { formatMargin, formatMoney } from '../../data/format'
import { Logo } from '../../shared/brand/Logo'
import { canRender3d } from '../../shared/glass/canRender3d'
import { BigMoney } from '../../shared/ui/BigMoney'
import styles from './DirectionA.module.css'
import GlassBars from './GlassBars'
import { plainOverview, shortYear } from './plain'
import { WatchMini } from './WatchMini'

const GlassScene = lazy(() => import('./GlassScene'))

const arrive = (delay: number) => ({
  initial: { opacity: 0, y: 18 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.6, delay, ease: [0.16, 1, 0.3, 1] as const },
})

/** One hundred coins, with the ones the company keeps filled in. */
function Coins({ kept }: { kept: number }) {
  return (
    <svg className={styles.coins} viewBox="0 0 200 50" role="img" aria-label={`${kept} of 100 coins kept as profit`}>
      {Array.from({ length: 100 }, (_, index) => (
        <circle key={index} cx={Math.floor(index / 5) * 10 + 5} cy={(index % 5) * 10 + 5} r="3.600" data-kept={index < kept} />
      ))}
    </svg>
  )
}

export function DirectionA({ analysis }: { analysis: Analysis }) {
  const plain = plainOverview(analysis)
  const [use3d] = useState(canRender3d)
  const [year, setYear] = useState(plain?.record.year ?? 0)
  if (!plain) return <p>No yearly accounts in this file.</p>

  const { record, base, kept } = plain
  const Scene = use3d ? GlassScene : GlassBars
  const picked = analysis.trend.find((point) => point.year === year)
  const revenueShare = base?.revenue && record.revenue ? base.revenue.inr / record.revenue.inr : 0
  const profitShare = base?.profit && record.profit ? base.profit.inr / record.profit.inr : 0

  return (
    <div className={styles.page}>
      <div className={styles.light} aria-hidden />
      <motion.header className={styles.top} {...arrive(0.1)}>
        <Logo />
        <p>
          {analysis.company.name}
          <span>Made-up sample</span>
        </p>
        <nav aria-label="Main">
          <Link to="/#story">Year by year</Link>
          <Link to="/#problems">Problems</Link>
        </nav>
      </motion.header>

      <main className={styles.main}>
        <motion.h1 {...arrive(0.2)}>{plain.headline}</motion.h1>

        <motion.section className={styles.scene} aria-label="The company in glass" {...arrive(0.35)}>
          <div className={styles.sceneBox}>
            <Suspense fallback={<GlassBars points={analysis.trend} selectedYear={year} onSelect={setYear} />}>
              <Scene points={analysis.trend} selectedYear={year} onSelect={setYear} />
            </Suspense>
          </div>
          <div className={styles.legend}>
            <span data-key="sales">Sales</span>
            <span data-key="profit">Profit inside</span>
            <span data-key="loss">Loss below the floor</span>
          </div>
          {picked && (
            <p className={styles.readout} aria-live="polite">
              <b>{shortYear(picked.label)}</b>
              {picked.missing
                ? 'No accounts filed in this data'
                : `Sales ${picked.revenue === null ? 'not reported' : formatMoney(picked.revenue)}, ${
                    picked.profit === null ? 'profit not reported' : `${picked.profit < 0 ? 'loss' : 'profit'} ${formatMoney(Math.abs(picked.profit))}`
                  }${picked.ifLikelyUnit ? ' as filed. The unit is in doubt.' : ''}`}
            </p>
          )}
        </motion.section>

        <motion.section className={styles.sales} {...arrive(0.5)}>
          <h2>Sales in {shortYear(record.label)}</h2>
          <BigMoney inr={record.revenue?.inr ?? 0} className={styles.huge} delay={0.5} />
          {base?.revenue && plain.salesChange && (
            <div className={styles.compare}>
              <p className={styles.change}>
                <ArrowUpRight size={20} strokeWidth={2.6} aria-hidden />
                {plain.salesChange}
              </p>
              <div className={styles.before} style={{ width: `${revenueShare * 100}%` }} />
              <div className={styles.after} />
              <small>
                {shortYear(base.label)}: {formatMoney(base.revenue.inr)}
              </small>
            </div>
          )}
        </motion.section>

        <motion.section className={styles.watch} aria-labelledby="watch" {...arrive(0.8)}>
          <h2 id="watch">Three things to watch</h2>
          <WatchMini issues={analysis.issues} />
        </motion.section>

        {record.profit && (
          <motion.section className={styles.profit} {...arrive(0.65)}>
            <div>
              <h2>Profit</h2>
              <BigMoney inr={record.profit.inr} className={styles.medium} delay={0.65} />
              {plain.profitChange && (
                <p className={styles.change}>
                  <ArrowUpRight size={18} strokeWidth={2.6} aria-hidden />
                  {plain.profitChange}
                </p>
              )}
            </div>
            {base && (
              <div className={styles.columns} aria-hidden>
                <span style={{ height: `${profitShare * 100}%` }}>
                  <i>{shortYear(base.label).slice(-2)}</i>
                </span>
                <span>
                  <i>{shortYear(record.label).slice(-2)}</i>
                </span>
              </div>
            )}
          </motion.section>
        )}

        {kept !== null && kept > 0 && (
          <motion.section className={styles.margin} {...arrive(0.75)}>
            <p>
              Keeps <b>₹{kept}</b> of every ₹100 it earns
            </p>
            <Coins kept={kept} />
            <small>Profit margin {formatMargin((record.profit?.inr ?? 0) / (record.revenue?.inr ?? 1))}</small>
          </motion.section>
        )}
      </main>
    </div>
  )
}
E
cat > src/features/directions/DirectionA.module.css <<'E'
.page {
  --g-head: 'Schibsted Grotesk Variable', sans-serif;
  --g-text: 'Figtree Variable', sans-serif;
  --ink: #14211d;
  --soft: #40544d;
  --emerald: #0f6b4f;
  --grain: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2'/%3E%3CfeColorMatrix values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 .09 0'/%3E%3C/filter%3E%3Crect width='160' height='160' filter='url(%23n)'/%3E%3C/svg%3E");
  position: relative;
  min-height: 100vh;
  overflow: clip;
  background: #e9efec;
  color: var(--ink);
  font-family: var(--g-text);
}
.light {
  position: absolute;
  inset: 0;
  background:
    radial-gradient(38rem 30rem at 88% 12%, rgb(255 173 128 / 0.75), transparent 70%),
    radial-gradient(46rem 34rem at 52% 62%, rgb(143 205 184 / 0.75), transparent 70%),
    radial-gradient(36rem 30rem at 100% 88%, rgb(150 208 236 / 0.85), transparent 70%),
    radial-gradient(34rem 26rem at 2% 100%, rgb(250 219 130 / 0.6), transparent 70%),
    radial-gradient(30rem 22rem at 12% 0%, rgb(185 222 240 / 0.8), transparent 70%);
  animation: dawn 900ms ease-out;
}
@keyframes dawn {
  from {
    opacity: 0;
  }
}
.top {
  position: relative;
  display: flex;
  align-items: center;
  gap: 28px;
  height: 76px;
  padding: 0 44px;
  font-family: var(--g-head);
}
.top p {
  display: flex;
  flex: 1;
  gap: 12px;
  align-items: center;
  min-width: 0;
  color: var(--soft);
  font: 500 0.9375rem / 1.3 var(--g-text);
}
.top p span {
  padding: 3px 9px;
  border-radius: 7px;
  background: rgb(255 255 255 / 0.6);
  font-size: 0.8125rem;
  white-space: nowrap;
}
.top nav {
  display: flex;
  gap: 4px;
}
.top nav a {
  padding: 11px 16px;
  border-radius: 11px;
  color: var(--ink);
  font: 550 0.9375rem / 1.4 var(--g-text);
  text-decoration: none;
  transition: background 180ms;
}
.top nav a:hover {
  background: rgb(255 255 255 / 0.65);
}
.main {
  position: relative;
  display: grid;
  grid-template-columns: 27rem minmax(0, 1fr) 21rem;
  grid-template-rows: auto minmax(0, 1fr) auto;
  gap: 0 20px;
  height: calc(100vh - 76px);
  min-height: 780px;
  padding: 0 44px 32px;
}
.main h1 {
  grid-column: 1 / 3;
  grid-row: 1;
  z-index: 2;
  max-width: 46rem;
  font: 750 clamp(2.4rem, 4.3vw, 4rem) / 1.02 var(--g-head);
  letter-spacing: -0.045em;
  text-wrap: balance;
}
.main h2 {
  color: var(--soft);
  font: 550 1rem / 1.3 var(--g-text);
  letter-spacing: 0;
}
.scene {
  position: relative;
  grid-row: 1 / 3;
  grid-column: 2 / 4;
  min-height: 0;
  margin: 40px -20px 0 -60px;
}
.sceneBox {
  height: 100%;
}
.legend {
  position: absolute;
  top: 0;
  right: 20px;
  display: flex;
  gap: 18px;
  font-size: 0.875rem;
}
.legend span::before {
  content: '';
  display: inline-block;
  width: 12px;
  height: 12px;
  margin-right: 7px;
  border-radius: 4px;
  background: linear-gradient(120deg, #fff, #9fd3c1);
  box-shadow: 0 0 0 1px rgb(20 33 29 / 0.25);
  vertical-align: -1px;
}
.legend [data-key='profit']::before {
  background: var(--emerald);
}
.legend [data-key='loss']::before {
  background: #c2362b;
}
.readout {
  position: absolute;
  top: 34px;
  right: 20px;
  max-width: 22rem;
  color: var(--soft);
  font-size: 0.9375rem;
  text-align: right;
}
.readout b {
  margin-right: 8px;
  color: var(--ink);
}

/* Glass: blur, bright top edge, inner highlight, layered shadow, grain. */
.profit,
.watch,
.sales {
  position: relative;
  border: 1px solid rgb(255 255 255 / 0.75);
  border-top-color: #fff;
  border-radius: 26px;
  background: var(--grain), linear-gradient(150deg, rgb(255 255 255 / 0.78), rgb(255 255 255 / 0.46));
  backdrop-filter: blur(22px) saturate(1.35);
  box-shadow:
    inset 0 1px 0 #fff,
    inset 0 0 22px rgb(255 255 255 / 0.45),
    0 2px 5px rgb(20 60 46 / 0.07),
    0 22px 48px -14px rgb(20 60 46 / 0.24);
}
.sales {
  z-index: 3;
  grid-column: 1;
  grid-row: 2;
  align-self: end;
  width: 29rem;
  margin-bottom: 20px;
  padding: 24px 28px 26px;
}
.huge,
.medium {
  display: block;
  font-family: var(--g-head);
  font-variant-numeric: tabular-nums;
  font-weight: 750;
  letter-spacing: -0.055em;
  white-space: nowrap;
}
.huge {
  font-size: 6rem;
  line-height: 1.02;
}
.huge small,
.medium small {
  font-size: 0.42em;
  font-weight: 650;
  letter-spacing: -0.02em;
}
.medium {
  font-size: 3.25rem;
  line-height: 1.1;
}
.compare {
  display: grid;
  gap: 5px;
  margin-top: 10px;
}
.change {
  display: flex;
  gap: 6px;
  align-items: center;
  color: #0b5a42;
  font-weight: 650;
}
.compare .change {
  margin-bottom: 4px;
  font-size: 1.125rem;
}
.before,
.after {
  height: 12px;
  border-radius: 6px;
  background: #84aa9d;
}
.after {
  background: linear-gradient(90deg, var(--emerald), #2f9a76);
}
.compare small {
  color: var(--soft);
  font-size: 0.875rem;
}
.watch {
  z-index: 2;
  grid-column: 1;
  grid-row: 3;
  padding: 18px 14px 12px;
}
.watch h2 {
  padding: 0 12px 4px;
}
.profit {
  z-index: 2;
  grid-column: 2;
  grid-row: 3;
  display: flex;
  justify-content: space-between;
  gap: 20px;
  align-self: end;
  padding: 22px 30px 24px;
}
.columns {
  display: flex;
  gap: 10px;
  align-items: flex-end;
  height: 118px;
}
.columns span {
  position: relative;
  width: 54px;
  height: 100%;
  border-radius: 12px 12px 4px 4px;
  background: linear-gradient(#2f9a76, var(--emerald));
}
.columns span:first-child {
  background: #84aa9d;
}
.columns i {
  position: absolute;
  inset: auto 0 8px;
  color: #fff;
  font: 650 0.875rem / 1 var(--g-text);
  text-align: center;
}
.columns span:first-child i {
  color: var(--ink);
}
.margin {
  z-index: 2;
  grid-column: 3;
  grid-row: 3;
  align-self: end;
  padding: 26px 28px 22px;
  border-radius: 26px;
  background: radial-gradient(20rem 12rem at 100% 0, #23483c, transparent), var(--ink);
  box-shadow: 0 26px 50px -16px rgb(20 33 29 / 0.55);
  color: #fff;
}
.margin p {
  font: 650 1.625rem / 1.15 var(--g-head);
  letter-spacing: -0.03em;
}
.margin b {
  color: #ff9b6a;
  font-size: 1.45em;
  letter-spacing: -0.05em;
}
.margin small {
  color: #bccbc5;
  font-size: 0.875rem;
}
.coins {
  display: block;
  width: 100%;
  margin: 16px 0 10px;
}
.coins circle {
  fill: #3b534a;
}
.coins circle[data-kept='true'] {
  fill: #ff9b6a;
}
@media (max-width: 1199px) {
  .main {
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    grid-template-rows: none;
    gap: 16px;
    height: auto;
    padding: 0 28px 40px;
  }
  .top {
    padding: 0 28px;
  }
  .main h1,
  .scene,
  .sales,
  .watch {
    grid-row: auto;
    grid-column: 1 / -1;
    width: auto;
    margin: 0;
  }
  .scene {
    padding-top: 72px;
  }
  .sceneBox {
    height: 420px;
  }
  .profit,
  .margin {
    grid-row: auto;
    grid-column: auto;
    align-self: stretch;
  }
}
@media (max-width: 699px) {
  .top {
    gap: 8px;
    height: 64px;
    padding: 0 18px;
  }
  .top p {
    display: none;
  }
  .top > :first-child {
    flex: 1;
  }
  .top nav a {
    padding: 12px 9px;
    font-size: 0.875rem;
  }
  .main {
    grid-template-columns: minmax(0, 1fr);
    gap: 14px;
    min-height: 0;
    padding: 4px 18px 32px;
  }
  .main h1 {
    font-size: 2.375rem;
  }
  .scene {
    order: 3;
    padding-top: 0;
  }
  .sceneBox {
    height: 270px;
    padding-top: 26px;
  }
  .legend {
    position: static;
    flex-wrap: wrap;
    gap: 4px 14px;
    margin-top: 10px;
    font-size: 0.8125rem;
  }
  .readout {
    position: static;
    margin-top: 8px;
    text-align: left;
  }
  .sales {
    order: 2;
    padding: 18px 20px 20px;
  }
  .huge {
    font-size: 3.5rem;
  }
  .profit {
    order: 4;
    padding: 20px;
  }
  .medium {
    font-size: 2.5rem;
  }
  .margin {
    order: 5;
  }
  .watch {
    order: 6;
  }
}
@media (prefers-reduced-motion: reduce) {
  .light {
    animation: none;
  }
}
E
cat > src/features/directions/DirectionB.tsx <<'E'
import '@fontsource-variable/figtree/index.css'
import '@fontsource-variable/schibsted-grotesk/index.css'
import { ArrowUpRight } from 'lucide-react'
import { motion } from 'motion/react'
import { useState } from 'react'
import { Link } from 'react-router'
import type { Analysis } from '../../data/analyze'
import { formatMoney } from '../../data/format'
import { Logo } from '../../shared/brand/Logo'
import { BigMoney } from '../../shared/ui/BigMoney'
import styles from './DirectionB.module.css'
import { plainOverview, shortYear } from './plain'
import { WatchMini } from './WatchMini'

/** "The filing drawer": every year is a filed sheet pulled out of the drawer by the size of its sales. */
export function DirectionB({ analysis }: { analysis: Analysis }) {
  const plain = plainOverview(analysis)
  const [year, setYear] = useState(plain?.record.year ?? 0)
  if (!plain) return <p>No yearly accounts in this file.</p>
  const { trend } = analysis
  const { record, kept } = plain
  const tallest = Math.max(1, ...trend.map((point) => point.revenue ?? 0))
  const picked = trend.find((point) => point.year === year)

  return (
    <div className={styles.page}>
      <header className={styles.top}>
        <Logo sheet="#F4F7EE" step="#0C3B2D" />
        <p>{analysis.company.name} (made-up sample)</p>
        <nav aria-label="Main">
          <Link to="/#story">Year by year</Link>
          <Link to="/#problems">Problems</Link>
        </nav>
      </header>

      <main className={styles.main}>
        <div className={styles.lead}>
          <motion.h1 initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6 }}>
            {plain.headline}
          </motion.h1>
          <div className={styles.sales}>
            <h2>Sales in {shortYear(record.label)}</h2>
            <BigMoney inr={record.revenue?.inr ?? 0} className={styles.huge} delay={0.3} />
            {plain.salesChange && (
              <p className={styles.change}>
                <ArrowUpRight size={20} strokeWidth={2.6} aria-hidden />
                {plain.salesChange}
              </p>
            )}
          </div>
        </div>

        <section className={styles.drawer} aria-label="Sales by year">
          {trend.map((point, index) => {
            const doubt = point.ifLikelyUnit !== null
            const loss = (point.profit ?? 0) < 0
            const share = (point.revenue ?? 0) / tallest
            const profitShare = point.revenue && !loss ? (point.profit ?? 0) / point.revenue : 0
            return (
              <button
                key={point.year}
                type="button"
                className={styles.file}
                data-kind={point.missing ? 'missing' : doubt ? 'doubt' : loss ? 'loss' : point === trend.at(-1) ? 'latest' : 'plain'}
                aria-pressed={point.year === year}
                aria-label={`${point.label}: ${point.missing ? 'no accounts filed in this data' : point.revenue === null ? 'not reported' : formatMoney(point.revenue)}${doubt ? ', unit in doubt' : ''}`}
                style={{ '--share': share, '--profit': profitShare } as React.CSSProperties}
                onClick={() => setYear(point.year)}
              >
                <span className={styles.space}>
                  <span className={styles.value}>
                    {point.missing ? 'No accounts filed in this data' : point.revenue === null ? 'Not reported' : formatMoney(point.revenue)}
                    {doubt && <b>Unit in doubt</b>}
                    {loss && <b>Loss {formatMoney(Math.abs(point.profit ?? 0))}</b>}
                  </span>
                  <motion.span
                    className={styles.sheet}
                    initial={{ clipPath: 'inset(100% 0 0 0)' }}
                    animate={{ clipPath: 'inset(0% 0 0 0)' }}
                    transition={{ duration: 0.7, delay: 0.25 + index * 0.06, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <span className={styles.band} />
                  </motion.span>
                </span>
                <span className={styles.year}>{shortYear(point.label)}</span>
              </button>
            )
          })}
        </section>

        <section className={styles.foot}>
          <p className={styles.picked} aria-live="polite">
            {picked && (
              <>
                <b>{shortYear(picked.label)}</b>{' '}
                {picked.missing || picked.profit === null
                  ? 'Nothing to show: no accounts in this data.'
                  : `${picked.profit < 0 ? 'Loss' : 'Profit'} of ${formatMoney(Math.abs(picked.profit))}${picked.ifLikelyUnit ? ' as filed, unit in doubt.' : '.'}`}
              </>
            )}
          </p>
          {kept !== null && (
            <p className={styles.kept}>
              Keeps <b>₹{kept}</b> of every ₹100 it earns
            </p>
          )}
          <div className={styles.watch}>
            <WatchMini issues={analysis.issues} />
          </div>
        </section>
      </main>
    </div>
  )
}
E
cat > src/features/directions/DirectionB.module.css <<'E'
.page {
  --g-head: 'Schibsted Grotesk Variable', sans-serif;
  --g-text: 'Figtree Variable', sans-serif;
  --paper: #f4f7ee;
  --ground: #0c3b2d;
  min-height: 100vh;
  background: var(--ground);
  color: var(--paper);
  font-family: var(--g-text);
}
.page :focus-visible {
  outline-color: #f5d77a;
}
.top {
  display: flex;
  align-items: center;
  gap: 28px;
  height: 76px;
  padding: 0 44px;
  font-family: var(--g-head);
}
.top p {
  flex: 1;
  color: #b9d0c4;
  font: 500 0.9375rem / 1.3 var(--g-text);
}
.top nav a {
  display: inline-block;
  padding: 11px 16px;
  border-radius: 6px;
  color: var(--paper);
  font: 550 0.9375rem / 1.4 var(--g-text);
  text-decoration: none;
}
.top nav a:hover {
  background: #165240;
}
.main {
  position: relative;
  display: grid;
  grid-template-rows: minmax(0, 1fr) auto;
  height: calc(100vh - 76px);
  min-height: 780px;
}
.lead {
  position: absolute;
  z-index: 2;
  top: 8px;
  left: 44px;
  pointer-events: none;
}
.lead h1 {
  max-width: 50rem;
  font: 800 clamp(2.6rem, 4.9vw, 4.5rem) / 0.98 var(--g-head);
  letter-spacing: -0.05em;
  text-wrap: balance;
}
.sales {
  margin-top: 30px;
}
.sales h2 {
  color: #b9d0c4;
  font: 550 1rem / 1.3 var(--g-text);
  letter-spacing: 0;
}
.huge {
  display: block;
  color: #ff9b6a;
  font: 800 6rem / 1.05 var(--g-head);
  font-variant-numeric: tabular-nums;
  letter-spacing: -0.06em;
}
.huge small {
  font-size: 0.42em;
  letter-spacing: -0.02em;
}
.change {
  display: flex;
  gap: 6px;
  align-items: center;
  font-size: 1.125rem;
  font-weight: 600;
}
.drawer {
  display: grid;
  grid-auto-flow: column;
  grid-auto-columns: minmax(0, 1fr);
  padding: 0 44px;
}
.file {
  display: flex;
  flex-direction: column;
  padding: 0;
  border: 0;
  background: none;
  color: inherit;
}
.space {
  position: relative;
  display: flex;
  flex: 1;
  flex-direction: column;
  justify-content: flex-end;
  align-items: stretch;
  padding-top: 56px;
}
.value {
  padding: 0 6px 8px;
  font: 650 0.9375rem / 1.25 var(--g-head);
  font-variant-numeric: tabular-nums;
}
.value b {
  display: block;
  width: fit-content;
  margin: 4px auto 0;
  padding: 2px 7px;
  border-radius: 4px;
  background: #f5b04c;
  color: #3f2500;
  font-size: 0.8125rem;
}
.file[data-kind='loss'] .value b {
  background: #ffd0c6;
  color: #8c1d12;
}
.sheet {
  position: relative;
  display: block;
  flex: none;
  height: calc((100vh - 372px) * var(--share));
  min-height: 2px;
  margin: 0 3px;
  background:
    linear-gradient(225deg, var(--ground) 15px, #cfdccb 15px 17px, transparent 17px),
    repeating-linear-gradient(transparent 0 17px, rgb(12 59 45 / 0.12) 17px 18px),
    var(--paper);
  transition: translate 220ms;
}
.file:hover .sheet {
  translate: 0 -8px;
}
.file[data-kind='latest'] .sheet {
  background:
    linear-gradient(225deg, var(--ground) 21px, #d96f3e 21px 23px, transparent 23px),
    repeating-linear-gradient(transparent 0 17px, rgb(12 59 45 / 0.13) 17px 18px),
    #ff9b6a;
}
.file[data-kind='missing'] .sheet {
  height: 110px;
  border: 1.5px dashed #b9d0c4;
  border-bottom: 0;
  background: none;
}
.file[data-kind='missing'] .value {
  color: #b9d0c4;
  font-weight: 500;
}
.file[data-kind='doubt'] .sheet {
  background: #f5b04c;
}
.band {
  position: absolute;
  inset: auto 0 0;
  height: calc(100% * var(--profit));
  background: #0f8a62;
}
.year {
  padding: 13px 0;
  border-top: 3px solid var(--paper);
  font: 600 0.9375rem / 1 var(--g-text);
  font-variant-numeric: tabular-nums;
}
.file[data-kind='loss'] .year {
  border-top-color: #ff7a66;
}
.file[aria-pressed='true'] .year {
  background: var(--paper);
  color: var(--ground);
}
.foot {
  display: grid;
  grid-template-columns: 1fr 1.25fr 1.5fr;
  gap: 32px;
  align-items: center;
  padding: 18px 44px;
  background: var(--paper);
  color: #14211d;
}
.kept {
  font: 700 1.625rem / 1.1 var(--g-head);
  letter-spacing: -0.035em;
}
.kept b {
  color: #0f6b4f;
  font-size: 1.6em;
}
.watch {
  --watch-hover: #e1eadb;
}
@media (max-width: 899px) {
  .top {
    gap: 8px;
    height: 64px;
    padding: 0 18px;
  }
  .top p {
    display: none;
  }
  .top > :first-child {
    flex: 1;
  }
  .top nav a {
    padding: 12px 9px;
    font-size: 0.875rem;
  }
  .main {
    display: block;
    height: auto;
    min-height: 0;
  }
  .lead {
    position: static;
    padding: 6px 18px 20px;
  }
  .lead h1 {
    font-size: 2.6rem;
  }
  .sales {
    margin-top: 18px;
  }
  .huge {
    font-size: 3.5rem;
  }
  /* On a phone the drawer opens sideways, so every value fits beside its sheet. */
  .drawer {
    grid-auto-flow: row;
    gap: 3px;
    padding: 0 18px 22px;
  }
  .file {
    flex-direction: row-reverse;
    align-items: stretch;
    min-height: 44px;
  }
  .space {
    flex-direction: row-reverse;
    align-items: center;
    padding: 0;
  }
  .sheet,
  .file[data-kind='missing'] .sheet {
    width: calc((100vw - 190px) * var(--share));
    height: 100%;
    min-width: 2px;
    margin: 0;
  }
  .file[data-kind='missing'] .sheet {
    width: 34px;
    border-bottom: 1.5px dashed #b9d0c4;
  }
  .file:hover .sheet {
    translate: none;
  }
  .band {
    inset: 0 auto 0 0;
    width: calc(100% * var(--profit));
    height: 100%;
  }
  .value {
    flex: 1;
    padding: 0 0 0 9px;
    text-align: left;
  }
  .value b {
    display: inline-block;
    margin: 0 0 0 6px;
  }
  .year {
    display: grid;
    place-items: center;
    width: 62px;
    padding: 0;
    border-top: 0;
    border-right: 3px solid var(--paper);
    font-size: 0.875rem;
  }
  .file[data-kind='loss'] .year {
    border-right-color: #ff7a66;
  }
  .foot {
    grid-template-columns: minmax(0, 1fr);
    gap: 16px;
    padding: 22px 18px;
  }
}
E
cat > src/features/directions/Directions.tsx <<'E'
import { useParams } from 'react-router'
import { useCompany } from '../../app/store'
import { StatusMessage } from '../../shared/ui/StatusMessage'
import { DirectionA } from './DirectionA'
import { DirectionB } from './DirectionB'

/** Temporary: two design directions to choose between. Removed once one is picked. */
export default function Directions() {
  const { direction } = useParams()
  const view = useCompany((state) => state.view)
  if (view.status === 'loading') return <StatusMessage title="Reading the filings…" busy />
  if (view.status === 'error') return <StatusMessage title={view.title} detail={view.detail} />
  return direction === 'b' ? <DirectionB analysis={view.analysis} /> : <DirectionA analysis={view.analysis} />
}
E
cat > _fix.mjs <<'E'
import fs from 'node:fs'
const f='src/app/App.tsx';let s=fs.readFileSync(f,'utf8')
const r=(x,y)=>{if(!s.includes(x))throw Error('missing '+x);s=s.replace(x,y)}
r("import { useEffect } from 'react'","import { lazy, Suspense, useEffect } from 'react'")
r("function Home()","const Directions = lazy(() => import('../features/directions/Directions'))\n\nfunction Home()")
r("  return (\n    <Shell>\n      <Routes>","  return (\n    <Routes>\n      <Route\n        path=\"/design/:direction\"\n        element={\n          <Suspense fallback={<StatusMessage title=\"Loading the design…\" busy />}>\n            <Directions />\n          </Suspense>\n        }\n      />\n      <Route path=\"*\" element={<Pages />} />\n    </Routes>\n  )\n}\n\nfunction Pages() {\n  return (\n    <Shell>\n      <Routes>")
fs.writeFileSync(f,s)
const h='index.html';s=fs.readFileSync(h,'utf8');s=s.replace(/<link rel="icon"[^\n]*\n/,'<link rel="icon" href="%BASE_URL%favicon.svg" type="image/svg+xml" />\n');fs.writeFileSync(h,s)
E
node _fix.mjs && rm _fix.mjs
npx tsc --noEmit -p . & npx eslint . & wait
description: Write both design directions, the 2D fallback and preview routes, then check types and lint
timeout: 100000
```

</details>

<details><summary>browser_batch: </summary>

```
actions: [{"name": "resize_window", "input": {"width": 1440, "height": 900}}, {"name": "navigate", "input": {"url": "http://localhost:5173/design/a"}}, {"name": "computer", "input": {"action": "wait", "duration": 9}}, {"name": "computer", "input": {"action": "screenshot"}}, {"name": "read_console_messages", "input": {"onlyErrors": true, "limit": 8}}, {"name": "navigate", "input": {"url": "http://localhost:5173/design/b"}}, {"name": "computer", "input": {"action": "wait", "duration": 4}}, {"name": "computer", "input": {"action": "screenshot"}}]
```

</details>

<details><summary>Bash: Fix the scene, add a crash fallback, fix decimal spacing, and take full-size screenshots</summary>

```
command: cd C:/dev/filesure
cat > src/shared/glass/SafeScene.tsx <<'E'
import { Component, type ReactNode } from 'react'

/** Shows the fallback if the 3D scene fails for any reason, so the figures are never lost. */
export class SafeScene extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  override state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  override render() {
    return this.state.failed ? this.props.fallback : this.props.children
  }
}
E
cat > _fix.mjs <<'E'
import fs from 'node:fs'
const edit=(f,pairs)=>{let s=fs.readFileSync(f,'utf8');for(const[x,y]of pairs){if(!s.includes(x))throw Error(f+' missing '+x);s=s.replaceAll(x,y)}fs.writeFileSync(f,s)}
const d='src/features/directions/'
edit(d+'GlassScene.tsx',[["    <lineSegments position={[0, 0.63, 0]} onUpdate={(line) => line.computeLineDistances()}>\n      <primitive object={edges} attach=\"geometry\" />","    <lineSegments\n      geometry={edges}\n      position={[0, 0.63, 0]}\n      ref={(line) => {\n        line?.computeLineDistances()\n      }}\n    >"]])
edit(d+'GlassScene.module.css',[["  font-variant-numeric: tabular-nums;\n",""]])
edit(d+'DirectionB.module.css',[["  font: 650 0.9375rem / 1.25 var(--g-head);\n  font-variant-numeric: tabular-nums;","  font: 650 0.9375rem / 1.25 var(--g-head);"],["  font-family: var(--g-text);\n}\n.page :focus","  font-family: var(--g-text);\n  font-variant-numeric: normal;\n}\n.page :focus"]])
edit(d+'DirectionA.module.css',[["  font-family: var(--g-text);\n}\n.light {","  font-family: var(--g-text);\n  font-variant-numeric: normal;\n}\n.light {"]])
edit(d+'DirectionA.tsx',[["            <Suspense fallback={<GlassBars points={analysis.trend} selectedYear={year} onSelect={setYear} />}>\n              <Scene points={analysis.trend} selectedYear={year} onSelect={setYear} />\n            </Suspense>","            <SafeScene fallback={bars}>\n              <Suspense fallback={bars}>\n                <Scene points={analysis.trend} selectedYear={year} onSelect={setYear} />\n              </Suspense>\n            </SafeScene>"],["  const picked =","  const bars = <GlassBars points={analysis.trend} selectedYear={year} onSelect={setYear} />\n  const picked ="],["import { BigMoney }","import { SafeScene } from '../../shared/glass/SafeScene'\nimport { BigMoney }"]])
// Digits stay tabular; the decimal point and commas keep their natural width.
edit('src/shared/ui/BigMoney.tsx',[["  const node = useRef<HTMLSpanElement>(null)","  const node = useRef<HTMLSpanElement>(null)\n  const tail = useRef<HTMLSpanElement>(null)\n  const [whole = '', fraction = ''] = digits.split('.')"],
["    const element = node.current\n    if (!element || still) return","    const element = node.current\n    if (!element || still) return\n    const show = (text: string) => {\n      const [before = '', after = ''] = text.split('.')\n      element.textContent = before\n      if (tail.current) tail.current.textContent = after\n    }"],
["    const decimals = digits.split('.')[1]?.length ?? 0","    const decimals = fraction.length"],
["        element.textContent = value.toLocaleString('en-IN', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })","        show(value.toLocaleString('en-IN', { minimumFractionDigits: decimals, maximumFractionDigits: decimals }))"],
["      onComplete: () => {\n        element.textContent = digits\n      },","      onComplete: () => show(digits),"],
["      controls.stop()\n      element.textContent = digits","      controls.stop()\n      show(digits)"],
["[digits, delay, still]","[digits, fraction, delay, still]"],
["        <span ref={node}>{digits}</span>","        <span ref={node}>{whole}</span>\n        {fraction && (\n          <>\n            <span style={{ fontVariantNumeric: 'normal' }}>.</span>\n            <span ref={tail}>{fraction}</span>\n          </>\n        )}"]])
E
node _fix.mjs && rm _fix.mjs
SP="C:/Users/arjun/AppData/Local/Temp/claude/s/190650357906/scratchpad"; mkdir -p $SP/shots && cd $SP/shots && npm init -y >/dev/null && npm i puppeteer-core 2>&1 | tail -1
cat > shot.cjs <<'E'
const p=require('puppeteer-core');const fs=require('fs');
const exe=['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','C:/Program Files/Microsoft/Edge/Application/msedge.exe','C:/Program Files/Google/Chrome/Application/chrome.exe'].find(f=>fs.existsSync(f));
(async()=>{const b=await p.launch({executablePath:exe,headless:true,args:['--ignore-gpu-blocklist','--enable-gpu']});
for(const job of process.argv.slice(2)){const[path,w,h,full]=job.split(',');const g=await b.newPage();const errs=[];
g.on('console',m=>{if(['error'].includes(m.type()))errs.push(m.text().slice(0,200))});g.on('pageerror',e=>errs.push('PAGE '+String(e).slice(0,200)));
await g.setViewport({width:+w,height:+h,deviceScaleFactor:w<500?2:1,isMobile:w<500,hasTouch:w<500});
await g.goto('http://localhost:5173'+path,{waitUntil:'load'});await new Promise(r=>setTimeout(r,w<500?3000:7000));
const n=path.replace(/\W+/g,'')+'-'+w+'.png';await g.screenshot({path:n,fullPage:!!full});
const info=await g.evaluate(()=>{const c=(f,s)=>{const x=document.createElement('canvas').getContext('2d');x.font='100px "'+f+'",'+s;return x.measureText('₹').width};return{overflow:document.documentElement.scrollWidth-innerWidth,h:document.documentElement.scrollHeight,canvas:!!document.querySelector('canvas'),rupeeInFont:Object.fromEntries(['Schibsted Grotesk Variable','Figtree Variable'].map(f=>[f,[c(f,'monospace'),c(f,'serif')]]))}});
console.log(n,JSON.stringify(info),errs.length?errs.slice(0,4):'no errors');await g.close()}await b.close()})()
E
node shot.cjs /design/a,1440,900 /design/b,1440,900 /design/a,390,844,full /design/b,390,844,full & (cd C:/dev/filesure && npx tsc --noEmit -p . && npx eslint . && echo CLEAN) & wait
description: Fix the scene, add a crash fallback, fix decimal spacing, and take full-size screenshots
timeout: 150000
```

</details>

Git Bash rewrote `/design/a` into a Windows path. I'll pass the paths without the slash and take all four shots in parallel.

<details><summary>Bash: Take four full-size screenshots in parallel</summary>

```
command: cd "C:/Users/arjun/AppData/Local/Temp/claude/s/190650357906/scratchpad/shots"
sed -i "s#for(const job of process.argv.slice(2)){#await Promise.all(process.argv.slice(2).map(async job=>{#; s#await g.close()}await b.close()#await g.close()}));await b.close()#; s#'http://localhost:5173'+path#'http://localhost:5173/'+path#" shot.cjs
timeout 80 node shot.cjs design/a,1440,900 design/b,1440,900 design/a,390,844,full design/b,390,844,full; ls *.png
description: Take four full-size screenshots in parallel
timeout: 90000
```

</details>

Both fonts really do draw ₹: the width is the same whichever backup font is behind it. Now to look at the results properly.

<details><summary>Read: C:\Users\arjun\AppData\Local\Temp\claude\s\190650357906\scratchpad\shots\designa-1440.png</summary>

```
file_path: C:\Users\arjun\AppData\Local\Temp\claude\s\190650357906\scratchpad\shots\designa-1440.png
```

</details>

<details><summary>Read: C:\Users\arjun\AppData\Local\Temp\claude\s\190650357906\scratchpad\shots\designa-390.png</summary>

```
file_path: C:\Users\arjun\AppData\Local\Temp\claude\s\190650357906\scratchpad\shots\designa-390.png
```

</details>

<details><summary>Read: C:\Users\arjun\AppData\Local\Temp\claude\s\190650357906\scratchpad\shots\designb-1440.png</summary>

```
file_path: C:\Users\arjun\AppData\Local\Temp\claude\s\190650357906\scratchpad\shots\designb-1440.png
```

</details>

<details><summary>Read: C:\Users\arjun\AppData\Local\Temp\claude\s\190650357906\scratchpad\shots\designb-390.png</summary>

```
file_path: C:\Users\arjun\AppData\Local\Temp\claude\s\190650357906\scratchpad\shots\designb-390.png
```

</details>

<details><summary>Bash: Inspect why the 3D canvas is blank</summary>

```
command: cd "C:/Users/arjun/AppData/Local/Temp/claude/s/190650357906/scratchpad/shots"
cat > probe.cjs <<'E'
const p=require('puppeteer-core');const fs=require('fs');const exe=['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','C:/Program Files/Google/Chrome/Application/chrome.exe'].find(f=>fs.existsSync(f));
(async()=>{const b=await p.launch({executablePath:exe,headless:true,args:['--ignore-gpu-blocklist','--enable-gpu']});const g=await b.newPage();const seen={};
g.on('console',m=>{const t=m.type()+': '+m.text().slice(0,400);seen[t]=(seen[t]||0)+1});g.on('pageerror',e=>{const t='PAGE '+(e.stack||e).toString().slice(0,600);seen[t]=(seen[t]||0)+1});
await g.setViewport({width:1440,height:900});await g.goto('http://localhost:5173/design/a',{waitUntil:'load'});
for(const t of [2500,4000]){await new Promise(r=>setTimeout(r,t));console.log(JSON.stringify(await g.evaluate(()=>{const c=document.querySelector('canvas');const r=c?.getBoundingClientRect();const gl=c?.getContext('webgl2');const i=gl?.getExtension('WEBGL_debug_renderer_info');return{canvas:r&&[r.x,r.y,r.width,r.height].map(Math.round),lost:gl?.isContextLost(),gpu:i&&gl.getParameter(i.UNMASKED_RENDERER_WEBGL),labels:document.querySelectorAll('canvas ~ div, [class*=_value_]').length,firstLabel:document.querySelector('[class*=_value_]')?.parentElement?.outerHTML.slice(0,300)}})))}
console.log(JSON.stringify(seen,null,1));await b.close()})()
E
timeout 50 node probe.cjs
description: Inspect why the 3D canvas is blank
timeout: 60000
```

</details>

<details><summary>Bash: Polish both layouts and reshoot one at a time with motion enabled</summary>

```
command: cd C:/dev/filesure
cat > _fix.mjs <<'E'
import fs from 'node:fs'
const edit=(f,pairs)=>{let s=fs.readFileSync(f,'utf8');for(const[x,y]of pairs){if(!s.includes(x))throw Error(f+' missing '+x);s=s.replaceAll(x,y)}fs.writeFileSync(f,s)}
const d='src/features/directions/'
edit(d+'DirectionB.module.css',[["  font: 600 0.9375rem / 1 var(--g-text);\n","  font: 600 0.9375rem / 1 var(--g-text);\n  white-space: nowrap;\n"],["    width: 62px;\n","    width: 72px;\n"],["(100vw - 190px)","(100vw - 212px)"],["  font-size: 0.8125rem;\n}\n.file[data-kind='loss']","  font: 650 0.8125rem / 1.3 var(--g-text);\n}\n.file[data-kind='loss']"],["    text-align: left;\n  }","    text-align: left;\n    white-space: nowrap;\n  }"],["var(--ground) 15px, #cfdccb 15px 17px, transparent 17px)","var(--ground) 14.5px, #b7c9b4 15px 17px, transparent 17.5px)"],
["  .file:hover .sheet {\n    translate: none;","  .file:not([data-kind='missing'], [data-kind='doubt']) .sheet {\n    clip-path: none;\n    background: linear-gradient(225deg, var(--ground) 7px, transparent 7.5px), var(--paper);\n  }\n  .file[data-kind='latest'] .sheet {\n    background: linear-gradient(225deg, var(--ground) 7px, transparent 7.5px), #ff9b6a !important;\n  }\n  .file:hover .sheet {\n    translate: none;"]])
edit(d+'DirectionA.module.css',[["  grid-row: 3;\n  padding: 18px 14px 12px;","  grid-row: 3;\n  align-self: end;\n  width: 29rem;\n  padding: 18px 14px 12px;"],["  margin-bottom: 20px;\n  padding: 24px 28px 26px;","  margin-bottom: 18px;\n  padding: 24px 28px 26px;"],["  grid-column: 2;\n  grid-row: 3;\n  display: flex;","  grid-column: 2;\n  grid-row: 3;\n  margin-left: 32px;\n  display: flex;"],["    align-self: stretch;\n","    align-self: stretch;\n    margin: 0;\n"]])
E
node _fix.mjs && rm _fix.mjs
cd "C:/Users/arjun/AppData/Local/Temp/claude/s/190650357906/scratchpad/shots"
sed -i "s#await Promise.all(process.argv.slice(2).map(async job=>{#for(const job of process.argv.slice(2)){await (async()=>{#; s#await g.close()}));await b.close()#await g.close()})()}await b.close()#; s#await g.setViewport#await g.emulateMediaFeatures([{name:'prefers-reduced-motion',value:process.env.STILL?'reduce':'no-preference'}]);await g.setViewport#; s#?3000:7000#?2500:4500#" shot.cjs
timeout 70 node shot.cjs design/a,1440,900 design/b,390,844,full | cut -c1-420
description: Polish both layouts and reshoot one at a time with motion enabled
timeout: 90000
```

</details>

<details><summary>Read: C:\Users\arjun\AppData\Local\Temp\claude\s\190650357906\scratchpad\shots\designa-1440.png</summary>

```
file_path: C:\Users\arjun\AppData\Local\Temp\claude\s\190650357906\scratchpad\shots\designa-1440.png
```

</details>

<details><summary>Read: C:\Users\arjun\AppData\Local\Temp\claude\s\190650357906\scratchpad\shots\designb-390.png</summary>

```
file_path: C:\Users\arjun\AppData\Local\Temp\claude\s\190650357906\scratchpad\shots\designb-390.png
```

</details>

<details><summary>Bash: Replace label helper with page elements, relight the glass, reshoot</summary>

```
command: cd C:/dev/filesure
cat > _fix.mjs <<'E'
import fs from 'node:fs'
const edit=(f,pairs)=>{let s=fs.readFileSync(f,'utf8');for(const[x,y]of pairs){if(!s.includes(x))throw Error(f+' missing '+x);s=s.replaceAll(x,y)}fs.writeFileSync(f,s)}
const cut=(f,a,b,n)=>{let s=fs.readFileSync(f,'utf8');const i=s.indexOf(a),j=s.indexOf(b,i);if(i<0||j<0)throw Error('cut '+a);fs.writeFileSync(f,s.slice(0,i)+n+s.slice(j))}
const f='src/features/directions/GlassScene.tsx'
edit(f,[
["import { ContactShadows, Environment, Html, Lightformer","import { ContactShadows, Environment, Lightformer"],
["import { useMemo, useRef, useState } from 'react'","import { useMemo, useRef, useState, type RefObject } from 'react'"],
["import { BoxGeometry, EdgesGeometry, MathUtils, type Group } from 'three'","import { BoxGeometry, EdgesGeometry, MathUtils, Vector3, type Group, type Object3D } from 'three'"],
["interface SlabProps {","/** Page elements that follow points in the scene: the value above a slab and the year below it. */\ninterface Anchors {\n  value: Object3D | null\n  year: Object3D | null\n}\n\nconst spot = new Vector3()\n\n/** Moves the ordinary page labels to match the scene, so text stays sharp, selectable and accessible. */\nfunction LabelTracker({ anchors, labels }: { anchors: RefObject<Anchors[]>; labels: RefObject<HTMLDivElement | null> }) {\n  useFrame(({ camera, size }) => {\n    const place = (object: Object3D | null | undefined, element: Element | undefined) => {\n      if (!object || !(element instanceof HTMLElement)) return\n      object.getWorldPosition(spot).project(camera)\n      const x = ((spot.x + 1) / 2) * size.width\n      const y = ((1 - spot.y) / 2) * size.height\n      element.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`\n      element.style.visibility = 'visible'\n    }\n    anchors.current.forEach((anchor, index) => {\n      const group = labels.current?.children[index]\n      place(anchor.value, group?.children[0])\n      place(anchor.year, group?.children[1])\n    })\n  })\n  return null\n}\n\nconst describe = (point: TrendPoint): string =>\n  point.missing ? 'No accounts filed in this data' : point.revenue === null ? 'Not reported' : formatMoney(point.revenue)\n\ninterface SlabProps {"],
["  selected: boolean\n  still: boolean\n  onSelect: () => void\n}","  raised: boolean\n  still: boolean\n  anchor: Anchors\n  onHover: (hovered: boolean) => void\n  onSelect: () => void\n}"],
["function Slab({ point, x, scale, order, selected, still, onSelect }: SlabProps) {\n  const [hovered, setHovered] = useState(false)\n","function Slab({ point, x, scale, order, raised, still, anchor, onHover, onSelect }: SlabProps) {\n"],
["hovered || selected ? 0.16 : 0","raised ? 0.16 : 0"],
["          setHovered(true)\n        }}\n        onPointerOut={() => setHovered(false)}","          onHover(true)\n        }}\n        onPointerOut={() => onHover(false)}"],
])
cut(f,"  const text = point.missing","  return (\n    <group position={[x, 0, 0]}>","")
cut(f,"        <Html center position={[0, (point","    </group>\n  )\n}\n\ninterface Props",`        <object3D
          position={[0, point.missing ? 1.25 : height, 0]}
          ref={(object) => {
            anchor.value = object
          }}
        />
      </group>
      <object3D
        position={[0, -0.2, 0.46]}
        ref={(object) => {
          anchor.year = object
        }}
      />
`)
cut(f,"                <meshPhysicalMaterial","              </RoundedBox>",`                <meshPhysicalMaterial
                  color={doubt ? '#ffbe5c' : '#cfeee2'}
                  transmission={0.96}
                  thickness={1.3}
                  roughness={0.1}
                  ior={1.42}
                  attenuationColor={doubt ? '#e08a1e' : '#2f9a76'}
                  attenuationDistance={2.4}
                  specularIntensity={1}
                  envMapIntensity={0.9}
                />
`)
edit(f,[
["  const middle = (points.length - 1) / 2\n  return (\n    <Canvas","  const middle = (points.length - 1) / 2\n  const [hovered, setHovered] = useState<number | null>(null)\n  const labels = useRef<HTMLDivElement>(null)\n  const anchors = useRef<Anchors[]>([])\n  const [slots] = useState(() => points.map((): Anchors => ({ value: null, year: null })))\n  return (\n    <div className={styles.scene}>\n    <Canvas"],
["camera={{ position: [0, 2.7, 15.5], fov: 24 }}","camera={{ position: [0, 3.1, 13.6], fov: 24 }}"],
["camera.lookAt(0, 1.45, 0)}","{\n        camera.lookAt(0, 1.62, 0)\n        anchors.current = slots\n      }}"],
["<ambientLight intensity={0.9} />","<ambientLight intensity={0.35} />"],["intensity={1.6} />","intensity={1.1} />"],
["args={['#dfeae5']}","args={['#8fb5a7']}"],
["scale={[14, 3, 1]} rotation-x={Math.PI / 2} intensity={2.6}","scale={[14, 1.6, 1]} rotation-x={Math.PI / 2} intensity={3}"],
["scale={[3, 7, 1]} rotation-y={Math.PI / 2} intensity={2} color=\"#ffd2b8\"","scale={[1.2, 7, 1]} rotation-y={Math.PI / 2} intensity={3} color=\"#ffc4a3\""],
["scale={[3, 7, 1]} rotation-y={-Math.PI / 2} intensity={2} color=\"#bfe2f2\"","scale={[1.2, 7, 1]} rotation-y={-Math.PI / 2} intensity={3} color=\"#bfe6fa\""],
["            selected={point.year === selectedYear}\n","            raised={point.year === selectedYear || point.year === hovered}\n            anchor={slots[index] ?? { value: null, year: null }}\n            onHover={(over) => setHovered(over ? point.year : null)}\n"],
["    </Canvas>\n","      <LabelTracker anchors={anchors} labels={labels} />\n    </Canvas>\n    <div ref={labels} className={styles.labels}>\n      {points.map((point) => {\n        const doubt = point.ifLikelyUnit !== null\n        return (\n          <div key={point.year}>\n            <p className={styles.value} data-kind={point.missing ? 'missing' : doubt ? 'doubt' : 'plain'} aria-hidden>\n              <span>\n                {describe(point)}\n                {doubt && <b>Unit in doubt</b>}\n              </span>\n            </p>\n            <button\n              type=\"button\"\n              className={styles.year}\n              aria-pressed={point.year === selectedYear}\n              aria-label={`${point.label}: ${describe(point)}${doubt ? ', unit in doubt' : ''}`}\n              onClick={() => onSelect(point.year)}\n              onFocus={() => setHovered(point.year)}\n              onBlur={() => setHovered(null)}\n            >\n              <span>{shortYear(point.label)}</span>\n            </button>\n          </div>\n        )\n      })}\n    </div>\n    </div>\n"],
["<Canvas\n      className={styles.canvas}","<Canvas\n      className={styles.canvas}\n      aria-hidden"],
])
fs.writeFileSync('src/features/directions/GlassScene.module.css',`.scene {
  position: relative;
  height: 100%;
}
.canvas {
  touch-action: pan-y;
}
.labels {
  position: absolute;
  inset: 0;
  pointer-events: none;
}
.value,
.year {
  position: absolute;
  top: 0;
  left: 0;
  visibility: hidden;
}
/* The outer element is a point that follows the scene; the inner one is centred on it. */
.value span {
  position: absolute;
  bottom: 9px;
  width: max-content;
  max-width: 6.6rem;
  color: #14211d;
  font: 650 0.9375rem / 1.2 var(--g-head);
  text-align: center;
  transform: translateX(-50%);
}
.value[data-kind='missing'] span {
  color: #34493f;
  font-weight: 500;
  font-size: 0.875rem;
}
.value[data-kind='doubt'] span {
  bottom: 24px;
}
.value b {
  display: block;
  margin-top: 4px;
  padding: 2px 8px;
  border-radius: 6px;
  background: #ffe3b3;
  color: #6b3d00;
  font: 650 0.8125rem / 1.4 var(--g-text);
  white-space: nowrap;
}
.year {
  width: 0;
  height: 0;
  padding: 0;
  border: 0;
  background: none;
  outline: none;
  pointer-events: auto;
}
.year span {
  position: absolute;
  top: 2px;
  display: grid;
  place-items: center;
  width: 4.6rem;
  height: 34px;
  border-radius: 9px;
  color: #34493f;
  font: 550 0.875rem / 1 var(--g-text);
  transform: translateX(-50%);
  transition: background 180ms;
}
.year:hover span {
  background: rgb(255 255 255 / 0.75);
}
.year:focus-visible span {
  outline: 3px solid #0f6b4f;
  outline-offset: 2px;
}
.year[aria-pressed='true'] span {
  background: #14211d;
  color: #fff;
}
`)
edit('src/features/directions/DirectionA.module.css',[
["  position: absolute;\n  top: 0;\n  right: 20px;\n  display: flex;\n  gap: 18px;","  position: absolute;\n  right: 20px;\n  bottom: 6px;\n  display: flex;\n  gap: 18px;"],
["  position: absolute;\n  top: 34px;\n  right: 20px;\n  max-width: 22rem;\n  color: var(--soft);\n  font-size: 0.9375rem;\n  text-align: right;","  position: absolute;\n  bottom: 4px;\n  left: 84px;\n  max-width: 24rem;\n  color: var(--soft);\n  font-size: 0.9375rem;"],
["  margin: 40px -20px 0 -60px;","  margin: -36px -20px 0 -60px;"],
["  height: 100%;\n}\n.legend","  height: calc(100% - 26px);\n}\n.legend"]])
E
node _fix.mjs && rm _fix.mjs; (npx tsc --noEmit -p . ; npx eslint . && echo LINT_OK) & (cd "C:/Users/arjun/AppData/Local/Temp/claude/s/190650357906/scratchpad/shots" && timeout 40 node shot.cjs design/a,1440,900 | cut -c1-500) & wait
description: Replace label helper with page elements, relight the glass, reshoot
timeout: 90000
```

</details>

<details><summary>Read: C:\Users\arjun\AppData\Local\Temp\claude\s\190650357906\scratchpad\shots\designa-1440.png</summary>

```
file_path: C:\Users\arjun\AppData\Local\Temp\claude\s\190650357906\scratchpad\shots\designa-1440.png
```

</details>

<details><summary>Bash: Make the slabs real see-through glass, fix lint, reshoot</summary>

```
command: cd C:/dev/filesure
cat > _fix.mjs <<'E'
import fs from 'node:fs'
const edit=(f,pairs)=>{let s=fs.readFileSync(f,'utf8');for(const[x,y]of pairs){if(!s.includes(x))throw Error(f+' missing '+x);s=s.replaceAll(x,y)}fs.writeFileSync(f,s)}
const cut=(f,a,b,n)=>{let s=fs.readFileSync(f,'utf8');const i=s.indexOf(a),j=s.indexOf(b,i);if(i<0||j<0)throw Error('cut '+a);fs.writeFileSync(f,s.slice(0,i)+n+s.slice(j))}
const f='src/features/directions/GlassScene.tsx'
cut(f,"              <RoundedBox args={[WIDTH, height, WIDTH]}","              {profit > 0 && !doubt","              <Glass height={height} tint={doubt ? '#f7b04a' : '#7cc9ae'} />\n")
edit(f,[
["function Slab({","/** See-through glass: a tinted back wall, a clearer front, and bright cut edges. */\nfunction Glass({ height, tint }: { height: number; tint: string }) {\n  const edges = useMemo(() => new EdgesGeometry(new BoxGeometry(WIDTH - 0.02, height, WIDTH - 0.02)), [height])\n  const radius = Math.min(0.05, height / 2.2)\n  return (\n    <group position={[0, height / 2, 0]}>\n      <RoundedBox args={[WIDTH, height, WIDTH]} radius={radius} smoothness={4} renderOrder={1}>\n        <meshPhysicalMaterial color={tint} side={BackSide} transparent opacity={0.34} roughness={0.2} depthWrite={false} />\n      </RoundedBox>\n      <RoundedBox args={[WIDTH, height, WIDTH]} radius={radius} smoothness={4} renderOrder={3}>\n        <meshPhysicalMaterial\n          color={tint}\n          transparent\n          opacity={0.3}\n          roughness={0.06}\n          metalness={0.05}\n          clearcoat={1}\n          envMapIntensity={2.4}\n          depthWrite={false}\n        />\n      </RoundedBox>\n      <lineSegments geometry={edges} renderOrder={4}>\n        <lineBasicMaterial color=\"#ffffff\" transparent opacity={0.85} />\n      </lineSegments>\n    </group>\n  )\n}\n\nfunction Slab({"],
["import { BoxGeometry,","import { BackSide, BoxGeometry,"],
["  anchor: Anchors\n","  onAnchor: (kind: keyof Anchors, object: Object3D | null) => void\n"],
["still, anchor, onHover","still, onAnchor, onHover"],
["            anchor.value = object","            onAnchor('value', object)"],["          anchor.year = object","          onAnchor('year', object)"],
["  const [slots] = useState(() => points.map((): Anchors => ({ value: null, year: null })))\n",""],
["        anchors.current = slots\n",""],
["            anchor={slots[index] ?? { value: null, year: null }}\n","            onAnchor={(kind, object) => {\n              anchors.current[index] = { ...(anchors.current[index] ?? { value: null, year: null }), [kind]: object }\n            }}\n"],
])
edit('src/features/directions/DirectionA.module.css',[["  margin-bottom: 18px;\n  padding: 24px 28px 26px;","  margin-bottom: -86px;\n  padding: 26px 28px 30px;"],["  margin: -36px -20px 0 -60px;","  margin: -36px -44px 0 -60px;"],["clamp(2.4rem, 4.3vw, 4rem)","clamp(2.4rem, 4.9vw, 4.5rem)"],["  right: 20px;\n  bottom: 6px;","  right: 44px;\n  bottom: 6px;"]])
E
node _fix.mjs && rm _fix.mjs; (npx tsc --noEmit -p . ; npx eslint . && echo LINT_OK) & (cd "C:/Users/arjun/AppData/Local/Temp/claude/s/190650357906/scratchpad/shots" && timeout 40 node shot.cjs design/a,1440,900 | cut -c1-500) & wait
description: Make the slabs real see-through glass, fix lint, reshoot
timeout: 90000
```

</details>

<details><summary>Read: C:\Users\arjun\AppData\Local\Temp\claude\s\190650357906\scratchpad\shots\designa-1440.png</summary>

```
file_path: C:\Users\arjun\AppData\Local\Temp\claude\s\190650357906\scratchpad\shots\designa-1440.png
```

</details>

> *The chat got long here, so Claude Code summarised the earlier part for itself and carried on. That automatic summary is not shown.*

## Claude · 28 Dec 2026, 12:44

Direction A now has see-through glass with the profit visible inside it. Next I'll run the full checks, test clicks, keyboard and the no-3D fallback, then take the final screenshots.

<details><summary>update_plan: </summary>

```
done: [3, 4]
start: 5
```

</details>

<details><summary>Bash: Run type check, lint, tests, build, interaction checks and final screenshots</summary>

```
command: cd C:/dev/filesure
S="C:/Users/arjun/AppData/Local/Temp/claude/s/190650357906/scratchpad/shots"
(npx tsc --noEmit -p . && echo TSC_OK) > $S/tsc.log 2>&1 &
(npx eslint . && echo LINT_OK) > $S/lint.log 2>&1 &
npx vitest run > $S/test.log 2>&1 &
wait %1 %2 %3
npx vite build --outDir "$S/dist" --emptyOutDir > $S/build.log 2>&1
tail -5 $S/tsc.log $S/lint.log; tail -8 $S/test.log; grep -E "error|built|\.js" $S/build.log
cat > $S/act.cjs <<'E'
const p=require('puppeteer-core');const fs=require('fs');const exe=['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','C:/Program Files/Microsoft/Edge/Application/msedge.exe','C:/Program Files/Google/Chrome/Application/chrome.exe'].find(f=>fs.existsSync(f));
const wait=t=>new Promise(r=>setTimeout(r,t));
async function open(b,path,w,h,init){const g=await b.newPage();g.errs=[];g.on('console',m=>m.type()==='error'&&g.errs.push(m.text().slice(0,160)));g.on('pageerror',e=>g.errs.push('PAGE '+String(e).slice(0,160)));if(init)await g.evaluateOnNewDocument(init);await g.setViewport({width:w,height:h});await g.goto('http://localhost:5173/'+path,{waitUntil:'load'});await wait(3500);return g}
const live=g=>g.$eval('[aria-live]',e=>e.textContent);
(async()=>{const b=await p.launch({executablePath:exe,headless:true,args:['--ignore-gpu-blocklist','--enable-gpu']});
for(const d of ['a','b']){const g=await open(b,'design/'+d,1440,900);const btn='button[aria-pressed]';
const n=await g.$$eval(btn,x=>x.length);const out=[];
for(let i=0;i<n;i++){await g.evaluate((s,i)=>document.querySelectorAll(s)[i].focus(),btn,i);await g.keyboard.press('Enter');await wait(80);out.push(await live(g))}
console.log(d,'keyboard',n,JSON.stringify(out));
const box=await g.evaluate(s=>{const r=(document.querySelectorAll(s)[6].querySelector('span')).getBoundingClientRect();return[r.x+r.width/2,r.y+r.height/2]},btn);await g.mouse.click(...box);await wait(100);console.log(d,'mouse',await live(g),'errors',g.errs);await g.close()}
for(const[d,w,h]of[['a',768,1024],['b',768,1024],['a',1280,720],['b',1280,720]]){const g=await open(b,'design/'+d,w,h);console.log(d,w,'overflow',await g.evaluate(()=>document.documentElement.scrollWidth-innerWidth),g.errs);await g.screenshot({path:`x-${d}-${w}.png`,fullPage:true});await g.close()}
const g=await open(b,'design/a',1440,900,()=>{const o=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t,...a){return /webgl/.test(t)?null:o.call(this,t,...a)}});
console.log('no webgl: canvas',!!await g.$('canvas'),'bars',(await g.$$('button[aria-pressed]')).length,g.errs);await g.screenshot({path:'x-nowebgl.png'});await b.close()})()
E
cd $S && timeout 75 node act.cjs; timeout 60 node shot.cjs design/a,1440,900 design/b,1440,900 design/a,390,844,full design/b,390,844,full | cut -c1-200
description: Run type check, lint, tests, build, interaction checks and final screenshots
timeout: 280000
```

</details>

The log viewer hit an error on the type-check and lint output, so I'll read those directly while I look over the final images.

<details><summary>Bash: Read type check and lint results and list changed files</summary>

```
command: cd "C:/Users/arjun/AppData/Local/Temp/claude/s/190650357906/scratchpad/shots"; cat tsc.log lint.log; cd C:/dev/filesure; git status --short
description: Read type check and lint results and list changed files
```

</details>

<details><summary>Read: C:\Users\arjun\AppData\Local\Temp\claude\s\190650357906\scratchpad\shots\designa-1440.png</summary>

```
file_path: C:\Users\arjun\AppData\Local\Temp\claude\s\190650357906\scratchpad\shots\designa-1440.png
```

</details>

<details><summary>Read: C:\Users\arjun\AppData\Local\Temp\claude\s\190650357906\scratchpad\shots\designb-1440.png</summary>

```
file_path: C:\Users\arjun\AppData\Local\Temp\claude\s\190650357906\scratchpad\shots\designb-1440.png
```

</details>

<details><summary>Read: C:\Users\arjun\AppData\Local\Temp\claude\s\190650357906\scratchpad\shots\designa-390.png</summary>

```
file_path: C:\Users\arjun\AppData\Local\Temp\claude\s\190650357906\scratchpad\shots\designa-390.png
```

</details>

<details><summary>Read: C:\Users\arjun\AppData\Local\Temp\claude\s\190650357906\scratchpad\shots\x-a-1280.png</summary>

```
file_path: C:\Users\arjun\AppData\Local\Temp\claude\s\190650357906\scratchpad\shots\x-a-1280.png
```

</details>

<details><summary>Read: C:\Users\arjun\AppData\Local\Temp\claude\s\190650357906\scratchpad\shots\x-nowebgl.png</summary>

```
file_path: C:\Users\arjun\AppData\Local\Temp\claude\s\190650357906\scratchpad\shots\x-nowebgl.png
```

</details>

The four images are ready. The extra checks also found two layout faults in A at other sizes, which I'll include in the summary.

<details><summary>Bash: Copy the four screenshots into the project</summary>

```
command: cd C:/dev/filesure && mkdir -p docs/screenshots/directions && cp "C:/Users/arjun/AppData/Local/Temp/claude/s/190650357906/scratchpad/shots/"design{a,b}-{1440,390}.png docs/screenshots/directions/ && ls docs/screenshots/directions
description: Copy the four screenshots into the project
```

</details>

<details><summary>resize_window: </summary>

```
preset: desktop
```

</details>

<details><summary>SendUserFile: </summary>

```
files: ["C:/dev/filesure/docs/screenshots/directions/designa-1440.png", "C:/dev/filesure/docs/screenshots/directions/designa-390.png", "C:/dev/filesure/docs/screenshots/directions/designb-1440.png", "C:/dev/filesure/docs/screenshots/directions/designb-390.png"]
caption: Direction A (glass) at 1440 and 390, then Direction B (filed sheets) at 1440 and 390
status: normal
display: render
```

</details>

Both directions are built with the real data, and all four screenshots are above. You can also try them live on this computer: [Direction A](http://localhost:5173/design/a) and [Direction B](http://localhost:5173/design/b).

## The two directions
- **A, "The company in glass":** this is your art direction. Each year is a 3D glass block, with height showing sales and a green core showing profit. Losses sit below the floor in red, 2020-21 is a dashed outline, and 2023-24 is cracked amber. Phones get a 2D glass version.
- **B, "Filed sheets":** this is my own idea. Each year is a paper filing standing on a deep green stage, with profit as a green band at its base. On phones the sheets turn sideways, so every year's sales figure stays visible.

**I recommend A.** It's closer to the look you asked for, and the glass blocks are the part people will remember. B is clearer on a phone and loads faster, so I'd bring its sideways rows into A's phone version.

## What I learned from the 8 references
1. **Pale glass shop dashboard (Pinterest):** glass needs soft colour behind it to look like glass.
2. **Glass over a sunlit room (Pinterest):** depth comes from a real scene, not from more shadows.
3. **Single portfolio card (Pinterest):** one number and one line can carry a whole panel.
4. **Pastel AI chat with an orb (Pinterest):** one soft object is enough to invite a question.
5. **Pale banking dashboard (Pinterest):** use one 3D object and keep everything else calm.
6. **"syncrely" glass beads (Dribbble):** thickness and bright edges make glass believable.
7. **"Sales Report" by Allen pixels (Dribbble):** chart bars can be lit objects.
8. **Sturgeon Capital report (Behance):** layered dark green sheets, which led to B.

## Checks
- **Passed:** type check, lint, all 74 existing tests and the build. There were no browser errors or sideways scrolling, and ₹ displays correctly in both fonts.
- **Selecting a year:** this works by mouse and keyboard in both.

## Still to fix or build in A
- **Smaller laptops (1280px wide):** the first and last years are partly cut off.
- **Computers without 3D:** the 2D version overlaps the sales card and the menu.
- **Phones:** only the tallest bar shows its sales figure; you tap the others to see theirs.
- **Clicking a year:** it shows that year's figures, but doesn't move the camera or open its story yet.
- **Speed:** the 3D part is about 295 KB compressed and loads separately. I haven't measured how smoothly it runs or tried it on a real phone.

Nothing from the redesign is committed yet, and your working version is still safe at `v1-working`.

Which direction should I build: A, B, or A with B's phone layout?

## You · 28 Dec 2026, 12:47

A

## Claude · 28 Dec 2026, 12:47

Direction A it is, with its own phone layout. First I'll fix its three layout faults and make it the real Overview, then follow your build order and commit after each step.

<details><summary>update_plan: I'm turning Direction A into the real app, one screen at a time, checking and committing after each.</summary>

```
intro: I'm turning Direction A into the real app, one screen at a time, checking and committing after each.
scope: continuation
items: [{"content": "Build tokens, logo, glass and app shell", "status": "in_progress"}, {"content": "Finish Overview and the 3D scene", "status": "pending"}, {"content": "Build Problems found", "status": "pending"}, {"content": "Build the Year-by-year story", "status": "pending"}, {"content": "Add Gemini function, chatbot and insights", "status": "pending"}, {"content": "Build Compare", "status": "pending"}, {"content": "Build Filings", "status": "pending"}, {"content": "Review every screen and write README", "status": "pending"}]
```

</details>

<details><summary>Bash: Review the app shell, styles, state and tests</summary>

```
command: cd C:/dev/filesure && git status --short && git log --oneline -3 && wc -l src/app/* src/shared/*/* src/features/*/* src/data/*.ts && cat src/app/App.tsx src/app/Shell.tsx src/app/Shell.module.css src/app/store.ts src/app/useActiveSection.ts src/app/tokens.css src/app/global.css src/main.tsx src/app/App.test.tsx
description: Review the app shell, styles, state and tests
```

</details>

<details><summary>Bash: Review data types, story output and the 3D scene</summary>

```
command: cd C:/dev/filesure && cat src/data/types.ts src/data/analyze.ts src/data/chart.ts src/data/story.ts src/features/directions/plain.ts src/features/directions/GlassScene.tsx src/shared/glass/canRender3d.ts src/shared/ui/BigMoney.tsx
description: Review data types, story output and the 3D scene
```

</details>

<details><summary>Bash: Review existing screens and shared components</summary>

```
command: cd C:/dev/filesure && cat src/features/overview/Overview.tsx src/features/overview/Problems.tsx src/features/overview/YearStory.tsx src/features/overview/Attention.tsx src/shared/ui/Sources.tsx src/shared/ui/StatusMessage.tsx src/shared/ui/Prose.tsx src/shared/chart/Chart.tsx src/data/format.ts package.json index.html
description: Review existing screens and shared components
```

</details>

<details><summary>Bash: Read data types and the story builder</summary>

```
command: cd C:/dev/filesure && sed -n '55,210p' src/data/types.ts; cat src/data/analyze.ts src/data/chart.ts src/data/story.ts
description: Read data types and the story builder
```

</details>

<details><summary>Bash: Read the 3D scene and shared helpers</summary>

```
command: cd C:/dev/filesure && cat src/features/directions/plain.ts src/features/directions/GlassScene.tsx src/shared/glass/canRender3d.ts src/shared/ui/BigMoney.tsx src/shared/brand/Logo.tsx src/shared/ui/Sources.module.css src/shared/ui/StatusMessage.module.css src/config/thresholds.ts src/test/helpers.ts
description: Read the 3D scene and shared helpers
```

</details>

<details><summary>Bash: Show the raw filings and everything the data layer derives</summary>

```
command: cd C:/dev/filesure && cat public/data/filings.json && npx tsx --version 2>/dev/null | head -1; cat > _dump.test.ts <<'E'
import { readFileSync } from 'node:fs'
import { it } from 'vitest'
import { analyze } from './src/data/analyze'
it('dump', () => {
  const r = analyze(readFileSync('public/data/filings.json', 'utf8'))
  if (!r.ok) throw Error('x')
  const strip = (k: string, v: unknown) => (k === 'sources' || k === 'raw' ? undefined : v)
  console.log(JSON.stringify(r.analysis.issues, strip, 1))
  console.log(JSON.stringify(r.analysis.story, strip, 1))
  console.log(JSON.stringify(r.analysis.company, (k, v) => (k === 'raw' || k === 'filings' || k === 'years' ? undefined : v), 1).slice(0, 5000))
})
E
npx vitest run --dir . _dump.test.ts 2>&1 | head -420; rm _dump.test.ts
description: Show the raw filings and everything the data layer derives
```

</details>

<details><summary>Bash: Review the trend chart and project configuration</summary>

```
command: cd C:/dev/filesure && cat src/features/overview/TrendPanel.tsx src/features/overview/trendOption.ts src/features/overview/TrendPanel.module.css src/shared/chart/Chart.tsx | head -330; ls src/shared/chart; cat eslint.config.js vite.config.ts .gitignore; grep -rn "chart/token" src | head
description: Review the trend chart and project configuration
```

</details>

<details><summary>Bash: Print the derived problems, story and events for the sample company</summary>

```
command: cd C:/dev/filesure && cat > src/dump.test.ts <<'E'
import { writeFileSync } from 'node:fs'
import { it } from 'vitest'
import { analysisOf, realJson } from './test/helpers'
it('dump', () => {
  const a = analysisOf(realJson)
  const strip = (k: string, v: unknown) => (['sources', 'raw', 'filing', 'filings', 'years'].includes(k) ? undefined : v)
  writeFileSync(process.env.OUT ?? '', [a.issues, a.story, a.company].map((x) => JSON.stringify(x, strip, 1)).join('\n====\n'))
})
E
OUT="C:/Users/arjun/AppData/Local/Temp/claude/s/190650357906/scratchpad/dump.txt" npx vitest run src/dump.test.ts 2>&1 | tail -5; rm src/dump.test.ts; cat C:/Users/arjun/AppData/Local/Temp/claude/s/190650357906/scratchpad/dump.txt
description: Print the derived problems, story and events for the sample company
```

</details>

I have what I need. I'm writing the new tokens, shell and glass panel, then the full Overview with a scene that always fits its space.

<details><summary>Bash: Reorganise folders and write tokens, glass panel, morphing links and the new shell</summary>

```
command: cd C:/dev/filesure
mkdir -p src/narrative src/features/story src/features/problems
D=src/features/directions; O=src/features/overview
mv $D/plain.ts src/narrative/plain.ts
for f in GlassScene.tsx GlassScene.module.css GlassBars.tsx GlassBars.module.css WatchMini.tsx WatchMini.module.css; do mv $D/$f $O/$f; done
rm -r $D
git mv $O/YearStory.tsx src/features/story/YearStory.tsx; git mv $O/YearStory.module.css src/features/story/YearStory.module.css
git mv $O/Problems.tsx src/features/problems/Problems.tsx; git mv $O/Problems.module.css src/features/problems/Problems.module.css
git rm -qf $O/Attention.tsx $O/Attention.module.css $O/KpiPanel.tsx $O/KpiPanel.module.css $O/kpis.ts $O/TrendPanel.tsx $O/TrendPanel.module.css src/app/useActiveSection.ts src/shared/ui/Figure.tsx src/shared/ui/Figure.module.css
sed -i "s#'../../data/#'../data/#" src/narrative/plain.ts
sed -i "s#from './plain'#from '../../narrative/plain'#" $O/*.tsx
npm uninstall @fontsource/ibm-plex-sans @fontsource-variable/source-serif-4 2>&1 | tail -1

cat > src/app/tokens.css <<'E'
:root {
  /* Colour: soft light behind glass, one ink, one brand green */
  --ground: #e9efec;
  --surface: rgb(255 255 255 / 0.72);
  --surface-solid: #fbfdfc;
  --ink: #14211d;
  --ink-soft: #40544d;
  --line: rgb(20 60 46 / 0.16);
  --emerald: #0f6b4f;
  --emerald-bright: #2f9a76;
  --emerald-pale: #84aa9d;
  --apricot: #ff9b6a;
  --sky: #a9d3e8;
  --butter: #f5d77a;
  --accent: #0f6b4f;
  --accent-ink: #0b5a42;
  --accent-wash: #d3e8df;
  --good: #0b5a42;
  --bad: #b32a20;
  --bad-wash: #fbe0da;
  --warn: #e08a1e;
  --warn-ink: #6b3d00;
  --warn-wash: #ffe3b3;
  --glass: rgb(255 255 255 / 0.88);

  /* Type */
  --g-head: 'Schibsted Grotesk Variable', system-ui, sans-serif;
  --g-text: 'Figtree Variable', system-ui, sans-serif;
  --sans: var(--g-text);
  --serif: var(--g-head);
  --text-xs: 0.8125rem;
  --text-sm: 0.875rem;
  --text-md: 1rem;
  --text-lg: 1.1875rem;
  --text-xl: 1.625rem;
  --text-lead: clamp(1.375rem, 1.1rem + 1.05vw, 1.875rem);
  --text-display: clamp(2.375rem, 4.9vw, 4.5rem);

  /* Space */
  --s1: 0.25rem;
  --s2: 0.5rem;
  --s3: 0.75rem;
  --s4: 1rem;
  --s5: 1.5rem;
  --s6: 2rem;
  --s7: 3rem;
  --s8: 5.5rem;
  --gutter: clamp(1.125rem, 3vw, 2.75rem);

  /* Shape and depth */
  --radius-sm: 11px;
  --radius-lg: 26px;
  --grain: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2'/%3E%3CfeColorMatrix values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 .09 0'/%3E%3C/filter%3E%3Crect width='160' height='160' filter='url(%23n)'/%3E%3C/svg%3E");
  --shadow-base: 0 1px 3px rgb(20 60 46 / 0.08);
  --shadow-raised: 0 2px 5px rgb(20 60 46 / 0.07), 0 22px 48px -14px rgb(20 60 46 / 0.24);
  --shadow-float: 0 4px 10px rgb(20 60 46 / 0.1), 0 32px 70px -16px rgb(20 60 46 / 0.36);

  /* Motion */
  --quick: 180ms;
  --slow: 600ms;
  --ease: cubic-bezier(0.16, 1, 0.3, 1);
}
E
node - <<'E'
const fs=require('fs')
let g=fs.readFileSync('src/app/global.css','utf8')
const r=(a,b)=>{if(!g.includes(a))throw Error(a);g=g.replace(a,b)}
r("  scroll-padding-top: 6rem;","  scroll-padding-top: 7rem;")
r("  font-variant-numeric: tabular-nums;\n","")
r("  font: 600 var(--text-xl) / 1.25 var(--sans);\n  letter-spacing: -0.01em;","  font: 700 var(--text-xl) / 1.15 var(--g-head);\n  letter-spacing: -0.03em;")
r("  font: 600 var(--text-lg) / 1.35 var(--sans);","  font: 650 var(--text-lg) / 1.3 var(--g-head);\n  letter-spacing: -0.015em;")
r("button,\nselect {\n  font: inherit;","button,\nselect,\ninput,\ntextarea {\n  font: inherit;")
r("  background: var(--surface);\n  font-weight: 500;\n  font-size: var(--text-sm);\n}\n.button:hover {\n  border-color: var(--accent);\n}","  background: var(--surface);\n  color: var(--ink);\n  font-weight: 600;\n  font-size: var(--text-sm);\n  text-decoration: none;\n  transition: background var(--quick), transform var(--quick);\n}\n.button:hover {\n  background: #fff;\n}\n.button:active {\n  transform: scale(0.98);\n}\n.button[data-strong] {\n  border-color: transparent;\n  background: var(--ink);\n  color: #fff;\n}\n.button[data-strong]:hover {\n  background: #23483c;\n}\n.money {\n  display: block;\n  font-family: var(--g-head);\n  font-variant-numeric: tabular-nums;\n  font-weight: 750;\n  letter-spacing: -0.055em;\n  line-height: 1.05;\n  white-space: nowrap;\n}\n.money small {\n  font-size: 0.42em;\n  font-weight: 650;\n  letter-spacing: -0.02em;\n}\n::view-transition-group(morph) {\n  animation-duration: 480ms;\n  animation-timing-function: var(--ease);\n}")
r("    animation-duration: 0.01ms !important;","    animation-duration: 0.01ms !important;\n    animation-delay: 0s !important;")
fs.writeFileSync('src/app/global.css',g)
let m=fs.readFileSync('src/main.tsx','utf8')
m=m.replace(/import '@fontsource\/ibm[^\n]*\n/g,'').replace("import '@fontsource-variable/source-serif-4/index.css'\n","import '@fontsource-variable/figtree/index.css'\nimport '@fontsource-variable/schibsted-grotesk/index.css'\n").replace("duration: 0.16","duration: 0.2")
fs.writeFileSync('src/main.tsx',m)
let e=fs.readFileSync('eslint.config.js','utf8')
e=e.replace("// The data layer must","// The data layer and its plain-language wording must").replace("'src/config/**/*.ts'","'src/config/**/*.ts', 'src/narrative/**/*.ts'")
fs.writeFileSync('eslint.config.js',e)
E

cat > src/shared/glass/GlassPanel.tsx <<'E'
import type { CSSProperties, PointerEvent, ReactNode } from 'react'
import styles from './GlassPanel.module.css'

interface Props {
  children: ReactNode
  /** How far the panel sits above the page. */
  level?: 'base' | 'raised' | 'floating'
  tone?: 'light' | 'dark'
  /** Leans slightly towards the pointer. For the few main panels only. */
  tilt?: boolean
  /** Entrance delay in milliseconds. */
  delay?: number
  className?: string
  id?: string
  'aria-label'?: string
  'aria-labelledby'?: string
}

const follow = (event: PointerEvent<HTMLElement>) => {
  if (event.pointerType !== 'mouse') return
  const panel = event.currentTarget
  const box = panel.getBoundingClientRect()
  const x = (event.clientX - box.left) / box.width
  const y = (event.clientY - box.top) / box.height
  panel.style.setProperty('--px', `${(x * 100).toFixed(1)}%`)
  panel.style.setProperty('--py', `${(y * 100).toFixed(1)}%`)
  panel.style.setProperty('--rx', `${((0.5 - y) * 3).toFixed(2)}deg`)
  panel.style.setProperty('--ry', `${((x - 0.5) * 3).toFixed(2)}deg`)
}
const settle = (event: PointerEvent<HTMLElement>) => {
  event.currentTarget.style.setProperty('--rx', '0deg')
  event.currentTarget.style.setProperty('--ry', '0deg')
}

export function GlassPanel({ children, level = 'raised', tone = 'light', tilt = false, delay = 0, className = '', ...rest }: Props) {
  return (
    <section
      className={`${styles.panel} ${className}`}
      data-level={level}
      data-tone={tone}
      data-tilt={tilt}
      style={{ '--delay': `${delay}ms` } as CSSProperties}
      onPointerMove={tilt ? follow : undefined}
      onPointerLeave={tilt ? settle : undefined}
      {...rest}
    >
      {children}
    </section>
  )
}
E
cat > src/shared/glass/GlassPanel.module.css <<'E'
.panel {
  position: relative;
  min-width: 0;
  border: 1px solid rgb(255 255 255 / 0.75);
  border-top-color: #fff;
  border-radius: var(--radius-lg);
  background: var(--grain), linear-gradient(150deg, rgb(255 255 255 / 0.78), rgb(255 255 255 / 0.48));
  backdrop-filter: blur(22px) saturate(1.35);
  box-shadow: inset 0 1px 0 #fff, inset 0 0 22px rgb(255 255 255 / 0.45), var(--shadow-raised);
  animation: arrive var(--slow) var(--ease) var(--delay) backwards;
}
.panel[data-level='base'] {
  box-shadow: inset 0 1px 0 #fff, var(--shadow-base);
}
.panel[data-level='floating'] {
  box-shadow: inset 0 1px 0 #fff, inset 0 0 22px rgb(255 255 255 / 0.45), var(--shadow-float);
}
.panel[data-tone='dark'] {
  border-color: transparent;
  background: radial-gradient(20rem 12rem at 100% 0, #23483c, transparent), var(--ink);
  box-shadow: 0 26px 50px -16px rgb(20 33 29 / 0.55);
  color: #fff;
}
@media (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference) {
  .panel[data-tilt='true'] {
    transform: perspective(1100px) rotateX(var(--rx, 0deg)) rotateY(var(--ry, 0deg));
    transition: transform 260ms ease-out;
  }
  .panel[data-tilt='true']::after {
    position: absolute;
    inset: 0;
    border-radius: inherit;
    background: radial-gradient(18rem 18rem at var(--px, 50%) var(--py, 0%), rgb(255 255 255 / 0.4), transparent 70%);
    content: '';
    opacity: 0;
    pointer-events: none;
    transition: opacity 260ms;
  }
  .panel[data-tilt='true'][data-tone='dark']::after {
    background: radial-gradient(18rem 18rem at var(--px, 50%) var(--py, 0%), rgb(255 255 255 / 0.12), transparent 70%);
  }
  .panel[data-tilt='true']:hover::after {
    opacity: 1;
  }
}
@keyframes arrive {
  from {
    opacity: 0;
    translate: 0 18px;
  }
}
E
cat > src/shared/ui/MorphLink.tsx <<'E'
import type { MouseEvent, ReactNode } from 'react'
import { flushSync } from 'react-dom'
import { Link, useNavigate } from 'react-router'

interface Props {
  to: string
  className?: string
  children: ReactNode
  'aria-label'?: string
}

const setName = (element: HTMLElement | null, name: string) => element?.style.setProperty('view-transition-name', name)

/** A link to `/page#id` that grows into the thing it opens, where the browser supports it. */
export function MorphLink({ to, ...rest }: Props) {
  const navigate = useNavigate()
  const open = (event: MouseEvent<HTMLAnchorElement>) => {
    const plainClick = event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!plainClick || reduced || !('startViewTransition' in document)) return
    event.preventDefault()
    const from = event.currentTarget
    setName(from, 'morph')
    let target: HTMLElement | null = null
    const transition = document.startViewTransition(() => {
      flushSync(() => void navigate(to))
      setName(from, '')
      target = document.getElementById(to.split('#')[1] ?? '')
      target?.scrollIntoView({ behavior: 'instant' })
      setName(target, 'morph')
    })
    void transition.finished.finally(() => setName(target, ''))
  }
  return <Link to={to} onClick={open} {...rest} />
}
E
cat > src/app/useScrollToTarget.ts <<'E'
import { useEffect } from 'react'
import { useLocation } from 'react-router'

/** On a new page, start at the linked item, or at the top. Opens the item if it is folded. */
export function useScrollToTarget(ready: boolean) {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    if (!ready) return
    const target = hash ? document.getElementById(decodeURIComponent(hash.slice(1))) : null
    if (target instanceof HTMLDetailsElement) target.open = true
    if (target) target.scrollIntoView({ behavior: 'instant' })
    else window.scrollTo(0, 0)
  }, [pathname, hash, ready])
}
E
cat > src/app/Shell.tsx <<'E'
import { CalendarRange, FolderOpen, House, TriangleAlert } from 'lucide-react'
import { motion } from 'motion/react'
import { useRef, type ReactNode } from 'react'
import { Link, NavLink } from 'react-router'
import { Logo } from '../shared/brand/Logo'
import styles from './Shell.module.css'
import { useCompany } from './store'

const PAGES = [
  { to: '/', label: 'Overview', short: 'Overview', Icon: House },
  { to: '/story', label: 'Year by year', short: 'Years', Icon: CalendarRange },
  { to: '/problems', label: 'Problems found', short: 'Problems', Icon: TriangleAlert },
]

function OpenFile() {
  const input = useRef<HTMLInputElement>(null)
  const openFile = useCompany((state) => state.openFile)
  return (
    <>
      <button
        type="button"
        className={styles.openFile}
        title="JSON files only. The file stays in this browser."
        onClick={() => input.current?.click()}
      >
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

/** One set of links: a pill in the top bar on wide screens, a tab bar at the bottom on phones. */
function Pages() {
  return (
    <nav className={styles.nav} aria-label="Main">
      {PAGES.map(({ to, label, short, Icon }) => (
        <NavLink key={to} to={to} end={to === '/'} aria-label={label}>
          {({ isActive }) => (
            <>
              {isActive && <motion.span layoutId="page" className={styles.pill} transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }} />}
              <Icon size={21} aria-hidden />
              <span className={styles.long}>{label}</span>
              <span className={styles.short}>{short}</span>
            </>
          )}
        </NavLink>
      ))}
    </nav>
  )
}

export function Shell({ children }: { children: ReactNode }) {
  const { view, fileName, loadSample } = useCompany()
  const company = view.status === 'ready' ? view.analysis.company : null

  return (
    <div className={styles.shell}>
      <a className={styles.skip} href="#main">
        Skip to content
      </a>
      <div className={styles.light} aria-hidden />
      <header className={styles.top}>
        <Link to="/" className={styles.home} aria-label="FileSure, go to the overview">
          <Logo />
        </Link>
        <p className={styles.company}>
          <span title={company?.name ?? undefined}>{company ? (company.name ?? 'Company name not reported') : ''}</span>
          {company?.note && fileName === null && <small title={company.note}>Made-up sample</small>}
        </p>
        <Pages />
        <OpenFile />
      </header>
      <main id="main" tabIndex={-1} className={styles.main}>
        {view.status === 'ready' && fileName !== null && (
          <p className={styles.fileBar}>
            <span>
              Showing <strong>{fileName}</strong>
            </span>
            <button type="button" className="button" onClick={() => void loadSample()}>
              Back to the sample company
            </button>
          </p>
        )}
        {children}
      </main>
    </div>
  )
}
E
cat > src/app/Shell.module.css <<'E'
.shell {
  position: relative;
  min-height: 100vh;
  overflow-x: clip;
}
.light {
  position: fixed;
  inset: 0;
  z-index: -1;
  background:
    radial-gradient(38rem 30rem at 88% 12%, rgb(255 173 128 / 0.75), transparent 70%),
    radial-gradient(46rem 34rem at 52% 62%, rgb(143 205 184 / 0.75), transparent 70%),
    radial-gradient(36rem 30rem at 100% 88%, rgb(150 208 236 / 0.85), transparent 70%),
    radial-gradient(34rem 26rem at 2% 100%, rgb(250 219 130 / 0.6), transparent 70%),
    radial-gradient(30rem 22rem at 12% 0%, rgb(185 222 240 / 0.8), transparent 70%), var(--ground);
  animation: dawn 900ms ease-out;
}
@keyframes dawn {
  from {
    opacity: 0;
  }
}
.skip {
  position: fixed;
  top: var(--s2);
  left: var(--s2);
  z-index: 60;
  padding: var(--s3) var(--s4);
  border-radius: var(--radius-sm);
  background: #fff;
  transform: translateY(-200%);
}
.skip:focus {
  transform: none;
}
.top {
  position: sticky;
  top: 0;
  z-index: 40;
  display: flex;
  align-items: center;
  gap: var(--s5);
  height: 76px;
  padding: 0 var(--gutter);
}
/* Blurs what scrolls under the bar and fades out, so the bar never looks like a box. */
.top::before {
  position: absolute;
  inset: 0 0 -14px;
  z-index: -1;
  backdrop-filter: blur(14px);
  content: '';
  mask-image: linear-gradient(#000 65%, transparent);
}
.home {
  color: inherit;
  font-family: var(--g-head);
  text-decoration: none;
}
.company {
  display: flex;
  flex: 1;
  align-items: center;
  gap: var(--s3);
  min-width: 0;
  color: var(--ink-soft);
  font-size: 0.9375rem;
  font-weight: 500;
}
.company span {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.company small {
  flex: none;
  padding: 3px 9px;
  border-radius: 7px;
  background: rgb(255 255 255 / 0.62);
  font-size: var(--text-xs);
}
.nav {
  display: flex;
  gap: 2px;
}
.nav a {
  position: relative;
  display: flex;
  align-items: center;
  min-height: 44px;
  padding: 0 15px;
  border-radius: 13px;
  color: var(--ink);
  font-size: 0.9375rem;
  font-weight: 550;
  text-decoration: none;
  white-space: nowrap;
}
.nav a:hover {
  background: rgb(255 255 255 / 0.4);
}
.nav svg,
.short {
  display: none;
}
.nav a > :not(.pill) {
  position: relative;
}
.pill {
  position: absolute;
  inset: 0;
  border: 1px solid #fff;
  border-radius: 13px;
  background: rgb(255 255 255 / 0.78);
  box-shadow: 0 6px 16px -6px rgb(20 60 46 / 0.28);
}
.openFile {
  display: flex;
  align-items: center;
  gap: var(--s2);
  min-height: 44px;
  padding: 0 16px;
  border: 0;
  border-radius: 13px;
  background: var(--ink);
  color: #fff;
  font-size: 0.9375rem;
  font-weight: 600;
  white-space: nowrap;
  transition: background var(--quick);
}
.openFile:hover {
  background: #23483c;
}
.main {
  max-width: 100rem;
  margin: 0 auto;
  padding: 0 var(--gutter) var(--s8);
}
.main:focus {
  outline: none;
}
.fileBar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--s2) var(--s4);
  margin-bottom: var(--s5);
  padding: var(--s2) var(--s2) var(--s2) var(--s4);
  border-radius: 18px;
  background: var(--surface);
}
.fileBar span {
  flex: 1 1 12rem;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
@media (max-width: 1239px) {
  .company {
    visibility: hidden;
  }
}
@media (max-width: 899px) {
  .top {
    height: 64px;
  }
  .company {
    visibility: visible;
    font-size: var(--text-sm);
  }
  .company small {
    display: none;
  }
  .openFile {
    width: 44px;
    padding: 0;
    justify-content: center;
  }
  .openFile span {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
  }
  .nav {
    position: fixed;
    right: 12px;
    bottom: calc(10px + env(safe-area-inset-bottom));
    left: 12px;
    max-width: 34rem;
    margin: 0 auto;
    padding: 5px;
    border: 1px solid #fff;
    border-radius: 22px;
    background: rgb(247 251 249 / 0.88);
    backdrop-filter: blur(20px) saturate(1.4);
    box-shadow: var(--shadow-float);
  }
  .nav a {
    flex: 1;
    flex-direction: column;
    justify-content: center;
    gap: 3px;
    min-height: 54px;
    padding: 0 2px;
    border-radius: 17px;
    font-size: 0.75rem;
  }
  .nav svg {
    display: block;
  }
  .short {
    display: block;
  }
  .long {
    display: none;
  }
  .pill {
    border-radius: 17px;
    background: var(--accent-wash);
    box-shadow: none;
  }
  .main {
    padding-bottom: 7.5rem;
  }
}
E
description: Reorganise folders and write tokens, glass panel, morphing links and the new shell
```

</details>

## You · 28 Dec 2026, 12:50

I reject both A and B. The site lags, the colours look weak and it does not
feel professional. Commit the current work, then build a new Direction C.
Keep the data layer, calculations and tests unchanged.

1. FIX THE LAG FIRST
- Measure the production build, not the dev server. Find the real causes and
  show me before and after numbers.
- Check these first: live glass refraction, large backdrop blurs, animated
  blurs and shadows, the 3D scene redrawing when idle, unneeded re-renders.
- Targets: 60fps scrolling, clicks respond within 200ms, main content visible
  within 2 seconds, no layout jumps.
- Animate only transform and opacity. Use at most 3 blurred surfaces on
  screen. Pause anything off screen.
- Use simple 3D materials and redraw only on interaction. If 3D still misses
  the targets, replace it with a layered 2.5D version in SVG and CSS.
  Smoothness matters more than 3D.

2. NEW LOOK: sharp, modern, high-end finance product
- Background #F6F8FB, white cards, ink navy #0B1B2B
- Main colour royal blue #1F4FD8
- Profit #0B8F6F, loss #D9432F, warning #F2A93B
- One dark navy hero panel with the main sales figure and chart. Everything
  around it is bright, clean and spacious.
- Glass only on the top bar, chatbot and popups
- Large confident numbers, clear headings, short text, strict alignment
- No muddy greens, washed-out pastels, purple gradients or neon

3. SMOOTH EXPERIENCE
- Hover and press: 150ms. Panels and page changes: 250 to 350ms.
- Charts move smoothly between years. Clicking a year expands into its story.
- Never hijack scrolling, and never make users wait for an animation.

4. COVER EVERYTHING IN THIS ONE STYLE
Overview, Year by year, Problems found, Compare years, Filings, Gemini
insights and chatbot, logo, and all loading, empty and error states.
- Show problems as visuals, not paragraphs.
- Follow my earlier prompt for Gemini and API key safety.
- Phones: sideways rows showing every year's sales figure.

5. ORDER
Build the Overview first, with the lag fixed. Send me screenshots at 1440,
1280 and 390px plus the speed results, then STOP for my approval.
After I approve, build the rest without stopping. Test and commit each screen.

Do not say it is smooth unless you measured it. Tell me what you could not test.

## Claude · 28 Dec 2026, 12:50

<details><summary>update_plan: I'm committing A and B, measuring what makes them lag, then building Direction C's Overview and stopping for your approval.</summary>

```
intro: I'm committing A and B, measuring what makes them lag, then building Direction C's Overview and stopping for your approval.
scope: continuation
items: [{"content": "Restore and commit the A and B work", "status": "in_progress"}, {"content": "Measure the production build, find lag causes", "status": "pending"}, {"content": "Build Direction C shell and Overview", "status": "pending"}, {"content": "Measure again and fix missed targets", "status": "pending"}, {"content": "Run checks, commit, send screenshots", "status": "pending"}]
```

</details>

<details><summary>Bash: Back up unfinished work and recover the A and B files from the session log</summary>

```
command: cd C:/dev/filesure
SP="C:/Users/arjun/AppData/Local/Temp/claude/s/190650357906/scratchpad"
# keep a copy of the unfinished refactor outside the repo
mkdir -p $SP/wip && cp -r src package.json package-lock.json eslint.config.js $SP/wip/
cat > $SP/recover.mjs <<'E'
import fs from 'node:fs'
const [,, log, out] = process.argv
const cmds=[]
for (const line of fs.readFileSync(log,'utf8').split('\n')) { if(!line) continue; let o; try{o=JSON.parse(line)}catch{continue}
  const c=o?.message?.content; if(o.type!=='assistant'||!Array.isArray(c)) continue
  for(const p of c) if(p.type==='tool_use'&&p.name==='Bash'&&/features\/directions/.test(p.input.command??'')) cmds.push(p.input.command) }
fs.mkdirSync(out,{recursive:true})
const files={}
const d='src/features/directions/'
let started=false
for(const cmd of cmds){
  if(/npm uninstall @fontsource/.test(cmd)) break
  for(const m of cmd.matchAll(/cat > (src\/features\/directions\/[\w.]+) <<'E'\n([\s\S]*?)\nE(?=\n|$)/g)){ files[m[1]]=m[2]+'\n'; if(m[1].endsWith('DirectionA.tsx')) started=true }
  if(!started) continue
  const fix=/cat > _fix\.mjs <<'E'\n([\s\S]*?)\nE\n/.exec(cmd); if(!fix) continue
  let body=fix[1].replace(/^import .*\n/,'').replace(/^const edit=.*\n/m,'').replace(/^const cut=.*\n/m,'')
  if(!/const d=|const f='src\/features/.test(body)) continue
  const edit=(f,pairs)=>{ if(!(f in files)){console.log('skip',f);return} for(const[x,y]of pairs){ if(!files[f].includes(x)) throw Error(f+' missing '+x.slice(0,60)); files[f]=files[f].replaceAll(x,y)} }
  const cut=(f,a,b,n)=>{ if(!(f in files)) return; const s=files[f]; const i=s.indexOf(a),j=s.indexOf(b,i); if(i<0||j<0) throw Error('cut '+f+a.slice(0,40)); files[f]=s.slice(0,i)+n+s.slice(j) }
  const fakeFs={writeFileSync:(f,t)=>{files[f]=t},readFileSync:f=>files[f]}
  new Function('edit','cut','fs',body)(edit,cut,fakeFs)
}
for(const[f,t]of Object.entries(files)){fs.writeFileSync(out+'/'+f.split('/').pop(),t);console.log(f,t.length)}
E
node $SP/recover.mjs "C:/Users/arjun/.claude/projects/C--dev-filesure/7a0c7a8c-e152-40af-87c0-bfb6ae3faab6.jsonl" "$SP/directions"
for f in GlassScene.tsx GlassScene.module.css GlassBars.tsx GlassBars.module.css WatchMini.tsx WatchMini.module.css; do diff -q --strip-trailing-cr <(sed "s#'../../narrative/plain'#'./plain'#" src/features/overview/$f) $SP/directions/$f; done
description: Back up unfinished work and recover the A and B files from the session log
```

</details>

All 12 files came back, and the six I still had copies of match exactly. Restoring that state, checking it and committing it.

<details><summary>Bash: Restore the A and B state, run all checks, build it and commit</summary>

```
command: cd C:/dev/filesure
SP="C:/Users/arjun/AppData/Local/Temp/claude/s/190650357906/scratchpad"
rm -r src/narrative src/features src/shared/glass/GlassPanel.* src/shared/ui/MorphLink.tsx src/app/useScrollToTarget.ts
git reset -q && git checkout -q HEAD -- src eslint.config.js && cp $SP/wip/src/app/App.tsx src/app/App.tsx
mkdir -p src/features/directions && cp $SP/directions/* src/features/directions/
npm i @fontsource/ibm-plex-sans@^6.0.1 @fontsource-variable/source-serif-4@^6.0.1 2>&1 | grep -E "added|vulner"
(npx tsc --noEmit -p . && echo TSC_OK) & (npx eslint . && echo LINT_OK) & (npx vitest run 2>&1 | grep -E "Tests|failed") & wait
npx vite build --outDir "$SP/dist-ab" --emptyOutDir 2>&1 | grep -E "built|error"
git add -A && git status --short && git diff --cached | grep -ciE "AIza|api[_-]?key *=|[email hidden]" ; git commit -qm "Redesign study: Direction A (glass) and Direction B (filed sheets)

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>" && git tag directions-a-b && git log --oneline -3
description: Restore the A and B state, run all checks, build it and commit
timeout: 200000
```

</details>

A and B are committed (`a45b011`, tagged `directions-a-b`). Now I'll measure the production build, switching off one suspect at a time to find the real cause.

<details><summary>update_plan: </summary>

```
advance: true
```

</details>

<details><summary>Bash: Measure v1, A and B production builds with suspects switched off one at a time</summary>

```
command: cd C:/dev/filesure
SP="C:/Users/arjun/AppData/Local/Temp/claude/s/190650357906/scratchpad"
cat > $SP/shots/perf.cjs <<'E'
// usage: node perf.cjs <port> <label|path|w|h|cpu|ablation> ...
const p=require('puppeteer-core');const fs=require('fs');const exe=['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','C:/Program Files/Microsoft/Edge/Application/msedge.exe','C:/Program Files/Google/Chrome/Application/chrome.exe'].find(f=>fs.existsSync(f));
const wait=t=>new Promise(r=>setTimeout(r,t));
const ABL={none:'',blur:'*,*::before,*::after{backdrop-filter:none!important}',canvas:'canvas{display:none!important}'};
(async()=>{const [,,port,...jobs]=process.argv;
const b=await p.launch({executablePath:exe,headless:true,args:['--ignore-gpu-blocklist','--enable-gpu']});
for(const j of jobs){const[label,path,w,h,cpu,abl='none']=j.split('|');
const ctx=await b.createBrowserContext();const g=await ctx.newPage();const c=await g.createCDPSession();
await g.setViewport({width:+w,height:+h,deviceScaleFactor:+w<500?2:1.5,isMobile:+w<500,hasTouch:+w<500});
await c.send('Emulation.setCPUThrottlingRate',{rate:+cpu});
await c.send('Network.enable');await c.send('Network.emulateNetworkConditions',{offline:false,latency:40,downloadThroughput:10e6/8,uploadThroughput:5e6/8});
await g.evaluateOnNewDocument(()=>{window.__m={lcp:0,cls:0,ev:[],draw:0,long:0};
new PerformanceObserver(l=>{for(const e of l.getEntries())__m.lcp=e.startTime}).observe({type:'largest-contentful-paint',buffered:true});
new PerformanceObserver(l=>{for(const e of l.getEntries())if(!e.hadRecentInput)__m.cls+=e.value}).observe({type:'layout-shift',buffered:true});
new PerformanceObserver(l=>{for(const e of l.getEntries())if(e.interactionId)__m.ev.push(e.duration)}).observe({type:'event',durationThreshold:16,buffered:true});
new PerformanceObserver(l=>{for(const e of l.getEntries())__m.long+=Math.max(0,e.duration-50)}).observe({type:'longtask',buffered:true});
const o=WebGL2RenderingContext.prototype;for(const k of['drawElements','drawArrays'])if(o[k]){const f=o[k];o[k]=function(...a){__m.draw++;return f.apply(this,a)}}});
await g.goto(`http://localhost:${port}/`+path,{waitUntil:'load'});
await g.waitForSelector('h1,h2');await wait(4000);if(ABL[abl])await g.addStyleTag({content:ABL[abl]});await wait(300);
const metric=async()=>Object.fromEntries((await c.send('Performance.getMetrics')).metrics.map(x=>[x.name,x.value]));await c.send('Performance.enable');
// idle
const d0=await g.evaluate(()=>__m.draw),m0=await metric();await wait(2000);const m1=await metric(),d1=await g.evaluate(()=>__m.draw);
// frames while an action runs
const frames=async act=>{await g.evaluate(()=>{window.__f=[];window.__on=true;let l=performance.now();const t=n=>{__f.push(n-l);l=n;if(__on)requestAnimationFrame(t)};requestAnimationFrame(t)});await act();const f=(await g.evaluate(()=>{__on=false;return __f})).slice(2);const s=[...f].sort((a,b)=>a-b);const sum=f.reduce((a,b)=>a+b,0);return{fps:+(1000*f.length/sum).toFixed(1),p95:+s[Math.floor(s.length*.95)].toFixed(1),slow:+(100*f.filter(x=>x>20).length/f.length).toFixed(0)}};
const scroll=await frames(async()=>{for(const y of[-1,1,-1,1])await c.send('Input.synthesizeScrollGesture',{x:Math.round(w/2),y:Math.round(h/2),yDistance:y*900,speed:1400,gestureSourceType:+w<500?'touch':'mouse'})});
await g.evaluate(()=>scrollTo(0,0));
const mouse=+w<500?null:await frames(async()=>{for(let i=0;i<60;i++){await g.mouse.move(200+i*(w-300)/60,h*.45+40*Math.sin(i/5));await wait(12)}});
await g.evaluate(()=>{__m.ev=[]});const btn=await g.$$('main button[aria-pressed], button[aria-pressed]');
for(const x of btn.slice(0,9)){try{await x.click();await wait(220)}catch{}}await wait(300);
const r=await g.evaluate(()=>({lcp:Math.round(__m.lcp),cls:+__m.cls.toFixed(3),tbt:Math.round(__m.long),click:__m.ev.length?Math.max(...__m.ev):'<16',n:__m.ev.length,blurs:[...document.querySelectorAll('*')].filter(e=>getComputedStyle(e).backdropFilter!=='none'||getComputedStyle(e,'::before').backdropFilter!=='none').length}));
console.log(label.padEnd(26),JSON.stringify({scroll,mouse,idleCpu:+(100*(m1.TaskDuration-m0.TaskDuration)/2).toFixed(1)+'%',idleDraws:Math.round((d1-d0)/2)+'/s',...r}));await ctx.close()}
await b.close()})().catch(e=>{console.error(e);process.exit(1)})
E
(npx vite preview --outDir "$SP/dist-ab" --port 4180 --strictPort > $SP/prev.log 2>&1 & echo $! > $SP/prev.pid); sleep 2.5
cd $SP/shots && timeout 170 node perf.cjs 4180 "v1 1440||1440|900|4" "A 1440|design/a|1440|760|4" "A no blur|design/a|1440|760|4|blur" "A no canvas|design/a|1440|760|4|canvas" "A 390|design/a|390|844|4" "B 1440|design/b|1440|760|4" "A 1440 full-speed CPU|design/a|1440|760|1"
description: Measure v1, A and B production builds with suspects switched off one at a time
timeout: 180000
```

</details>

<details><summary>Bash: Read real graphics-chip load for each version from Windows counters</summary>

```
command: cd "C:/Users/arjun/AppData/Local/Temp/claude/s/190650357906/scratchpad/shots"
cat > gpu.cjs <<'E'
// GPU 3D-engine load of this browser only, from Windows counters. usage: node gpu.cjs <port> <label|path|w|h|mode> ...
const p=require('puppeteer-core');const fs=require('fs');const{execFile}=require('child_process');const exe=['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','C:/Program Files/Microsoft/Edge/Application/msedge.exe','C:/Program Files/Google/Chrome/Application/chrome.exe'].find(f=>fs.existsSync(f));
const wait=t=>new Promise(r=>setTimeout(r,t));
const sample=(pid,n)=>new Promise(res=>execFile('powershell.exe',['-NoProfile','-Command',`$r=Get-Counter '\\GPU Engine(pid_${pid}_*engtype_3D)\\Utilization Percentage' -SampleInterval 1 -MaxSamples ${n} -ErrorAction SilentlyContinue; ($r | %{ ($_.CounterSamples | Measure-Object CookedValue -Sum).Sum }) -join ','`],(e,o)=>res((o||'').trim().split(',').map(Number))));
const avg=a=>+(a.reduce((x,y)=>x+y,0)/a.length).toFixed(1);
(async()=>{const[,,port,...jobs]=process.argv;const b=await p.launch({executablePath:exe,headless:true,args:['--ignore-gpu-blocklist','--enable-gpu']});
const bc=await b.target().createCDPSession();const pid=(await bc.send('SystemInfo.getProcessInfo')).processInfo.find(x=>x.type==='GPU').id;
for(const j of jobs){const[label,path,w,h,mode]=j.split('|');const g=await b.newPage();const c=await g.createCDPSession();
if(mode==='no3d')await g.evaluateOnNewDocument(()=>{const o=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t,...a){return /webgl/.test(t)?null:o.call(this,t,...a)}});
await g.setViewport({width:+w,height:+h,deviceScaleFactor:1.5});await g.goto(`http://localhost:${port}/`+path,{waitUntil:'load'});await wait(2500);
if(mode==='noblur')await g.addStyleTag({content:'*,*::before,*::after{backdrop-filter:none!important}'});
const idle=await sample(pid,2);let on=true;const s=sample(pid,3);s.then(()=>on=false);
while(on)for(const y of[-1,1])await c.send('Input.synthesizeScrollGesture',{x:w/2,y:h/2,yDistance:y*700,speed:1400,gestureSourceType:'mouse'});
console.log(label.padEnd(22),'GPU idle',avg(idle)+'%','GPU scrolling',avg(await s)+'%');await g.close()}
await b.close()})().catch(e=>{console.error(e);process.exit(1)})
E
timeout 110 node gpu.cjs 4180 "v1||1920|1000" "A|design/a|1920|760" "A no blur|design/a|1920|760|noblur" "A no 3D|design/a|1920|760|no3d" "B|design/b|1920|760"
description: Read real graphics-chip load for each version from Windows counters
timeout: 120000
```

</details>

<details><summary>update_plan: </summary>

```
advance: true
```

</details>

<details><summary>Bash: Remove 3D, write the narrative layer, navy and royal blue tokens, logo and shell</summary>

```
command: cd C:/dev/filesure
SP="C:/Users/arjun/AppData/Local/Temp/claude/s/190650357906/scratchpad"; W=$SP/wip/src
[ -f $SP/prev.pid ] && kill $(cat $SP/prev.pid) 2>/dev/null
O=src/features/overview
mkdir -p src/narrative src/features/story src/features/problems
git mv src/features/directions/plain.ts src/narrative/plain.ts; sed -i "s#'../../data/#'../data/#" src/narrative/plain.ts
git rm -rqf src/features/directions src/shared/glass
git mv $O/YearStory.tsx $O/YearStory.module.css src/features/story/; git mv $O/Problems.tsx $O/Problems.module.css src/features/problems/
git rm -qf $O/Attention.* $O/KpiPanel.* $O/kpis.ts $O/TrendPanel.* $O/trendOption.ts src/app/useActiveSection.ts src/shared/ui/Figure.*
cp $W/app/useScrollToTarget.ts src/app/; cp $SP/wip/eslint.config.js .
npm uninstall three @react-three/fiber @react-three/drei @types/three @fontsource/ibm-plex-sans @fontsource-variable/source-serif-4 2>&1 | grep -E "removed|vulner"

cat > src/narrative/chapters.ts <<'E'
import type { Analysis } from '../data/analyze'
import { compareWithLastReliableYear, marginOf } from '../data/derive'
import { formatDate, formatMoney, formatPercent } from '../data/format'
import { findOutOfSequence } from '../data/quality'
import type { SourceRef, YearRecord } from '../data/types'
import { shortYear } from './plain'

/** Each year as a short chapter. Titles and sentences follow from the figures; none is written for one company. */

export type MomentKind = 'start' | 'loan' | 'shares' | 'people' | 'return' | 'other'

export interface Moment {
  kind: MomentKind
  text: string
  filed: string | null
  dateInDoubt: boolean
}

export interface Chapter {
  year: number
  label: string
  title: string
  tone: 'good' | 'bad' | 'neutral' | 'warning'
  /** The one number to remember, or null when nothing was filed. */
  figure: { label: string; inr: number } | null
  /** At most two. */
  sentences: string[]
  /** What the data suggests but does not prove. */
  possible: string | null
  margin: number | null
  record: YearRecord | null
  moments: Moment[]
  sources: SourceRef[]
}

const kindOf = (form: string): MomentKind =>
  /incorporat/i.test(form)
    ? 'start'
    : /loan|charge/i.test(form)
      ? 'loan'
      : /share|allot/i.test(form)
        ? 'shares'
        : /director/i.test(form)
          ? 'people'
          : /return/i.test(form)
            ? 'return'
            : 'other'

function titleOf(record: YearRecord, years: YearRecord[]): string {
  if (record.status === 'missing') return 'The missing year'
  if (record.unitSuspicion) return 'A number that doesn’t fit'
  const { revenue, profit } = record
  if (!revenue && !profit) return 'Accounts we can’t read'

  const earlier = years.filter((item) => item.year < record.year && !item.unitSuspicion && item.status === 'reported')
  const last = earlier.at(-1)
  const wasProfitable = earlier.some((item) => (item.profit?.inr ?? 0) > 0)
  if (profit && profit.inr < 0) return !last ? 'A start at a loss' : (last.profit?.inr ?? 0) < 0 ? 'Another loss' : 'Profit turns to loss'
  if (profit && profit.inr > 0 && (last?.profit?.inr ?? 0) < 0) return wasProfitable ? 'Back in profit' : 'The first profit'

  const change = compareWithLastReliableYear(years, record.year, 'revenue')?.change
  if (!last || change?.kind !== 'percent') return last ? 'Another year on file' : 'The first accounts'
  const isLatest = years.filter((item) => item.revenue).at(-1) === record
  const isBiggest = earlier.every((item) => (item.revenue?.inr ?? 0) < (revenue?.inr ?? 0))
  if (isLatest && isBiggest) return 'The biggest year yet'
  if (change.ratio >= 1) return change.ratio < 1.1 ? 'Sales doubled' : 'Sales more than doubled'
  if (change.ratio >= 0.25) return 'A big jump in sales'
  if (change.ratio > 0.01) return 'Steady growth'
  return change.ratio < -0.01 ? 'Sales slipped' : 'Sales held level'
}

function sentencesOf(record: YearRecord, years: YearRecord[]): string[] {
  const { revenue, profit, unitSuspicion } = record
  if (record.status === 'missing') return ['No accounts for this year are in the data, so sales and profit are not reported.', 'We left a gap. Nothing is estimated.']
  if (unitSuspicion && revenue) {
    return [
      `Sales were filed as ${formatMoney(revenue.inr)}, about ${Math.round(unitSuspicion.timesOff)} times ${unitSuspicion.revenueIfLikely > revenue.inr ? 'smaller' : 'larger'} than nearby years.`,
      'We kept the figure as filed and left it out of every growth figure.',
    ]
  }
  const lines = [
    revenue && profit
      ? profit.inr < 0
        ? `Sales were ${formatMoney(revenue.inr)}, but costs were ${formatMoney(Math.abs(profit.inr))} higher.`
        : `Sales were ${formatMoney(revenue.inr)}, and ${formatMoney(profit.inr)} was left as profit.`
      : revenue
        ? `Sales were ${formatMoney(revenue.inr)}. Profit is not reported.`
        : 'Sales are not reported.',
  ]
  const comparison = compareWithLastReliableYear(years, record.year, 'revenue')
  if (record.startedOn) lines.push(`It was not a full year: the company was registered on ${formatDate(record.startedOn)}.`)
  else if (comparison?.from && comparison.change.kind === 'percent' && comparison.change.direction !== 'flat') {
    const { ratio } = comparison.change
    lines.push(`Sales were ${formatPercent(Math.abs(ratio))} ${ratio > 0 ? 'higher' : 'lower'} than in ${shortYear(comparison.from)}.`)
  }
  return lines
}

export function buildChapters({ company, story }: Analysis): Chapter[] {
  const doubtful = findOutOfSequence(company.filings)
  return story.map(({ year, label, tone, possible, sources }): Chapter => {
    const record = company.years.find((item) => item.year === year) ?? null
    const loss = record?.profit && record.profit.inr < 0 && !record.unitSuspicion ? record.profit.inr : null
    return {
      year,
      label: shortYear(label),
      title: record ? titleOf(record, company.years) : 'Other filings',
      tone,
      figure: loss !== null ? { label: 'Loss', inr: Math.abs(loss) } : record?.revenue ? { label: 'Sales', inr: record.revenue.inr } : null,
      sentences: record ? sentencesOf(record, company.years) : ['No accounts for this year are in the data.'],
      possible,
      margin: record ? marginOf(record) : null,
      record,
      sources,
      moments: company.events
        .filter((event) => event.year === year)
        .map((event) => ({
          kind: kindOf(event.filing.form),
          text: event.text,
          filed: event.filing.filed.iso,
          dateInDoubt: doubtful.has(event.filing),
        })),
    }
  })
}
E
cat > src/narrative/chapters.test.ts <<'E'
import { describe, expect, it } from 'vitest'
import { accounts, analysisOf, fileWith, realJson } from '../test/helpers'
import { buildChapters } from './chapters'
import { plainOverview } from './plain'

const titles = (rows: ([number, number] | null)[]) => buildChapters(analysisOf(fileWith(accounts(rows)))).map((chapter) => chapter.title)

describe('chapters', () => {
  it('titles every year of the sample from its figures', () => {
    expect(buildChapters(analysisOf(realJson)).map(({ label, title }) => `${label} ${title}`)).toEqual([
      '2016-17 A start at a loss',
      '2017-18 The first profit',
      '2018-19 Sales more than doubled',
      '2019-20 Profit turns to loss',
      '2020-21 The missing year',
      '2021-22 Back in profit',
      '2022-23 A big jump in sales',
      '2023-24 A number that doesn’t fit',
      '2024-25 The biggest year yet',
    ])
  })
  it('never gives a missing year a figure', () => {
    const missing = buildChapters(analysisOf(realJson)).find((chapter) => chapter.year === 2020)
    expect(missing?.figure).toBeNull()
    expect(missing?.sentences.join(' ')).toMatch(/not reported/)
  })
  it('keeps every chapter to two sentences and marks the doubtful loan date', () => {
    const chapters = buildChapters(analysisOf(realJson))
    for (const chapter of chapters) expect(chapter.sentences.length).toBeLessThanOrEqual(2)
    expect(chapters.flatMap((chapter) => chapter.moments).filter((moment) => moment.dateInDoubt)).toHaveLength(1)
  })
  it('works for other histories', () => {
    expect(titles([[100, 10], [90, 8], [91, -2], [80, -4]])).toEqual(['The first accounts', 'Sales slipped', 'Profit turns to loss', 'Another loss'])
  })
})

describe('plain overview', () => {
  it('skips the doubtful year', () => {
    const plain = plainOverview(analysisOf(realJson))
    expect(plain?.headline).toBe('Sales grew 76% in two years, and profit grew even faster.')
    expect(plain?.salesChange).toBe('76% more than 2022-23')
    expect(plain?.kept).toBe(9)
  })
  it('says so when profit falls or turns to loss', () => {
    expect(plainOverview(analysisOf(fileWith(accounts([[100, 10], [120, 5]]))))?.headline).toBe('Sales grew 20% in a year, but profit fell.')
    expect(plainOverview(analysisOf(fileWith(accounts([[100, 10], [120, -5]]))))?.headline).toBe('Sales grew 20% in a year, and the company made a loss.')
  })
})
E

cat > src/app/tokens.css <<'E'
:root {
  /* Colour */
  --ground: #f6f8fb;
  --surface: #ffffff;
  --surface-sunk: #eef2f8;
  --ink: #0b1b2b;
  --ink-soft: #4b5b6e;
  --line: #dde4ee;
  --navy: #0b1b2b;
  --navy-raised: #15293f;
  --navy-line: #2a4058;
  --navy-soft: #a9b9cc;
  --blue: #1f4fd8;
  --blue-light: #86a5ff;
  --blue-deep: #143694;
  --accent: var(--blue);
  --accent-ink: #1a43ba;
  --accent-wash: #e6edfd;
  /* Fills use the brand value; small text uses the -ink version, which passes AA. */
  --good: #0b8f6f;
  --good-ink: #08745a;
  --good-light: #4fd6b1;
  --bad: #d9432f;
  --bad-ink: #b83321;
  --bad-light: #ff9c8c;
  --bad-wash: #fdecea;
  --warn: #f2a93b;
  --warn-ink: #7a4b00;
  --warn-wash: #fdf1dc;
  --glass: rgb(255 255 255 / 0.82);

  /* Type */
  --head: 'Schibsted Grotesk Variable', 'Schibsted fallback', system-ui, sans-serif;
  --sans: 'Figtree Variable', 'Figtree fallback', system-ui, sans-serif;
  --serif: var(--head);
  --text-xs: 0.8125rem;
  --text-sm: 0.875rem;
  --text-md: 1rem;
  --text-lg: 1.1875rem;
  --text-xl: 1.75rem;
  --text-lead: clamp(1.375rem, 1.1rem + 1.05vw, 1.875rem);
  --text-display: clamp(2.125rem, 1.2rem + 2.9vw, 3.625rem);

  /* Space */
  --s1: 0.25rem;
  --s2: 0.5rem;
  --s3: 0.75rem;
  --s4: 1rem;
  --s5: 1.5rem;
  --s6: 2rem;
  --s7: 3rem;
  --s8: 5rem;
  --gutter: clamp(1rem, 2.8vw, 2.5rem);

  /* Shape and depth */
  --radius-sm: 8px;
  --radius-lg: 16px;
  --shadow-card: 0 1px 2px rgb(11 27 43 / 0.05), 0 6px 20px -10px rgb(11 27 43 / 0.12);
  --shadow-float: 0 24px 60px -16px rgb(11 27 43 / 0.45);

  /* Motion: transform and opacity only */
  --quick: 150ms;
  --panel: 300ms;
  --ease: cubic-bezier(0.2, 0.8, 0.2, 1);
}
E
node - <<'E'
const fs=require('fs')
let g=fs.readFileSync('src/app/global.css','utf8')
const r=(a,b)=>{if(!g.includes(a))throw Error(a);g=g.replace(a,b)}
r("  scroll-padding-top: 6rem;","  scroll-padding-top: 6rem;\n  scrollbar-gutter: stable;")
r("  font-variant-numeric: tabular-nums;\n","")
r("  font: 600 var(--text-xl) / 1.25 var(--sans);\n  letter-spacing: -0.01em;","  font: 700 var(--text-xl) / 1.15 var(--head);\n  letter-spacing: -0.03em;")
r("  font: 600 var(--text-lg) / 1.35 var(--sans);","  font: 650 var(--text-lg) / 1.3 var(--head);\n  letter-spacing: -0.015em;")
r("button,\nselect {\n  font: inherit;","button,\nselect,\ninput,\ntextarea {\n  font: inherit;")
r("  font-weight: 500;\n  font-size: var(--text-sm);\n}\n.button:hover {\n  border-color: var(--accent);\n}","  color: var(--ink);\n  font-weight: 600;\n  font-size: var(--text-sm);\n  text-decoration: none;\n}\n.button:hover {\n  border-color: var(--blue);\n  color: var(--accent-ink);\n}\n.button:active {\n  transform: scale(0.98);\n}\n.button[data-strong] {\n  border-color: var(--blue);\n  background: var(--blue);\n  color: #fff;\n}\n.card {\n  min-width: 0;\n  border: 1px solid var(--line);\n  border-radius: var(--radius-lg);\n  background: var(--surface);\n  box-shadow: var(--shadow-card);\n}\n.money {\n  display: block;\n  font-family: var(--head);\n  font-weight: 750;\n  letter-spacing: -0.05em;\n  line-height: 1.05;\n  white-space: nowrap;\n}\n.money small {\n  font-size: 0.42em;\n  font-weight: 650;\n  letter-spacing: -0.02em;\n}")
r("    animation-duration: 0.01ms !important;","    animation-duration: 0.01ms !important;\n    animation-delay: 0s !important;")
fs.writeFileSync('src/app/global.css',g)
E
cat > src/main.tsx <<'E'
import '@fontsource-variable/figtree/index.css'
import '@fontsource-variable/schibsted-grotesk/index.css'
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
cat > src/shared/ui/BigMoney.tsx <<'E'
import { formatMoney } from '../../data/format'

/** An amount with large digits and a smaller ₹ and unit. */
export function BigMoney({ inr, className = '' }: { inr: number; className?: string }) {
  const text = formatMoney(inr)
  const [, sign = '', digits = text, unit = ''] = /^(−?)₹([\d,.]+)\s?(.*)$/.exec(text) ?? []
  return (
    <span className={`money ${className}`}>
      <small>{sign}₹</small>
      {digits}
      {unit && <small> {unit}</small>}
    </span>
  )
}
E
cat > src/shared/ui/useMedia.ts <<'E'
import { useSyncExternalStore } from 'react'

export function useMedia(query: string): boolean {
  return useSyncExternalStore(
    (changed) => {
      const media = window.matchMedia(query)
      media.addEventListener('change', changed)
      return () => media.removeEventListener('change', changed)
    },
    () => window.matchMedia(query).matches,
  )
}
E
cat > src/shared/brand/Logo.tsx <<'E'
/** Original mark: a filed sheet whose contents climb in steps. */
export function LogoMark({ size = 30 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden>
      <path d="M7 2h12l8 8v17a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V5a3 3 0 0 1 3-3Z" fill="#1F4FD8" />
      <path d="M19 2l8 8h-6a2 2 0 0 1-2-2Z" fill="#86A5FF" />
      <path d="M9 25v-5M15.500 25v-9M22 25V14" stroke="#fff" strokeWidth="3.200" strokeLinecap="round" />
    </svg>
  )
}

export function Logo() {
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 9, font: '750 21px/1 var(--head)', letterSpacing: '-0.035em' }}>
      <LogoMark />
      FileSure
    </span>
  )
}
E
cat > public/favicon.svg <<'E'
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><path d="M7 2h12l8 8v17a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V5a3 3 0 0 1 3-3Z" fill="#1F4FD8"/><path d="M19 2l8 8h-6a2 2 0 0 1-2-2Z" fill="#86A5FF"/><path d="M9 25v-5M15.500 25v-9M22 25V14" stroke="#fff" stroke-width="3.200" stroke-linecap="round"/></svg>
E
cat > index.html <<'E'
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="description" content="A company's MCA filings, told as a story a business owner can understand in a minute." />
    <meta name="theme-color" content="#F6F8FB" />
    <link rel="icon" href="%BASE_URL%favicon.svg" type="image/svg+xml" />
    <link rel="preload" href="%BASE_URL%data/filings.json" as="fetch" crossorigin />
    <title>Company story</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
E
# shell: reuse the written version, without motion
cp $W/app/Shell.tsx src/app/Shell.tsx
node - <<'E'
const fs=require('fs');const f='src/app/Shell.tsx';let s=fs.readFileSync(f,'utf8')
const r=(a,b)=>{if(!s.includes(a))throw Error(a);s=s.replace(a,b)}
r("import { motion } from 'motion/react'\n","")
r("          {({ isActive }) => (\n            <>\n              {isActive && <motion.span layoutId=\"page\" className={styles.pill} transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }} />}\n              <Icon size={21} aria-hidden />\n              <span className={styles.long}>{label}</span>\n              <span className={styles.short}>{short}</span>\n            </>\n          )}","          <Icon size={21} aria-hidden />\n          <span className={styles.long}>{label}</span>\n          <span className={styles.short}>{short}</span>")
r("      <div className={styles.light} aria-hidden />\n","")
r("import { Link, NavLink } from 'react-router'","import { Link, NavLink, useLocation } from 'react-router'")
r("  const company = view.status","  const { pathname } = useLocation()\n  const company = view.status")
r("        {children}\n","        <div key={pathname} className={styles.page}>\n          {children}\n        </div>\n")
fs.writeFileSync(f,s)
const a='src/app/App.tsx';s=fs.readFileSync(a,'utf8')
s=s.replace("import { lazy, Suspense, useEffect } from 'react'","import { useEffect, type ReactNode } from 'react'")
 .replace("import { Overview } from '../features/overview/Overview'\n","import type { Analysis } from '../data/analyze'\nimport { Overview } from '../features/overview/Overview'\nimport { Problems } from '../features/problems/Problems'\nimport { YearStory } from '../features/story/YearStory'\n")
 .replace("import { useCompany } from './store'\n\nconst Directions = lazy(() => import('../features/directions/Directions'))\n\nfunction Home() {\n  const { view, fileName, selectedYear, loadSample, selectYear } = useCompany()\n","import { useCompany } from './store'\nimport { useScrollToTarget } from './useScrollToTarget'\n\n/** Loading and error states are the same for every page. */\nfunction WithCompany({ children }: { children: (analysis: Analysis) => ReactNode }) {\n  const { view, fileName, loadSample } = useCompany()\n  useScrollToTarget(view.status === 'ready')\n")
 .replace("  return <Overview analysis={view.analysis} year={selectedYear} onSelectYear={selectYear} />","  return children(view.analysis)")
 .replace(/  return \(\n    <Routes>\n      <Route\n        path="\/design[\s\S]*?function Pages\(\) \{\n/,"")
 .replace(`<Route path="/" element={<Home />} />`,`<Route path="/" element={<WithCompany>{(analysis) => <Overview key={analysis.company.name} analysis={analysis} />}</WithCompany>} />
        <Route path="/story" element={<WithCompany>{(analysis) => <YearStory story={analysis.story} />}</WithCompany>} />
        <Route path="/problems" element={<WithCompany>{(analysis) => <Problems issues={analysis.issues} checks={analysis.checks} />}</WithCompany>} />`)
fs.writeFileSync(a,s)
E
cat > src/app/Shell.module.css <<'E'
.shell {
  min-height: 100vh;
}
.skip {
  position: fixed;
  top: var(--s2);
  left: var(--s2);
  z-index: 60;
  padding: var(--s3) var(--s4);
  border-radius: var(--radius-sm);
  background: var(--surface);
  transform: translateY(-200%);
}
.skip:focus {
  transform: none;
}
/* The only blurred surface on the page. */
.top {
  position: sticky;
  top: 0;
  z-index: 40;
  display: flex;
  align-items: center;
  gap: var(--s5);
  height: 64px;
  padding: 0 max(var(--gutter), calc((100% - 85rem) / 2));
  border-bottom: 1px solid var(--line);
  background: var(--glass);
  backdrop-filter: blur(12px);
}
.home {
  color: inherit;
  text-decoration: none;
}
.company {
  display: flex;
  flex: 1;
  align-items: center;
  gap: var(--s3);
  min-width: 0;
  padding-left: var(--s5);
  border-left: 1px solid var(--line);
  color: var(--ink-soft);
  font-size: var(--text-sm);
  font-weight: 500;
}
.company span {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.company small {
  flex: none;
  padding: 2px 8px;
  border-radius: 5px;
  background: var(--surface-sunk);
  font-size: var(--text-xs);
}
.nav {
  display: flex;
  align-self: stretch;
}
.nav a {
  position: relative;
  display: flex;
  align-items: center;
  padding: 0 14px;
  color: var(--ink-soft);
  font-size: 0.9375rem;
  font-weight: 550;
  text-decoration: none;
  white-space: nowrap;
}
.nav a:hover,
.nav a[aria-current] {
  color: var(--ink);
}
.nav a::after {
  position: absolute;
  inset: auto 14px -1px;
  height: 3px;
  border-radius: 3px 3px 0 0;
  background: var(--blue);
  content: '';
  transform: scaleX(0);
  transition: transform var(--quick) var(--ease);
}
.nav a[aria-current]::after {
  transform: none;
}
.nav svg,
.short {
  display: none;
}
.openFile {
  display: flex;
  align-items: center;
  gap: var(--s2);
  min-height: 44px;
  padding: 0 16px;
  border: 0;
  border-radius: var(--radius-sm);
  background: var(--blue);
  color: #fff;
  font-size: 0.9375rem;
  font-weight: 600;
  white-space: nowrap;
  transition: transform var(--quick);
}
.openFile:hover {
  background: var(--accent-ink);
}
.openFile:active {
  transform: scale(0.97);
}
.main {
  max-width: 90rem;
  margin: 0 auto;
  padding: 0 var(--gutter) var(--s8);
}
.main:focus {
  outline: none;
}
.page {
  animation: enter 250ms var(--ease);
}
@keyframes enter {
  from {
    opacity: 0;
    transform: translateY(8px);
  }
}
.fileBar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--s2) var(--s4);
  margin-top: var(--s4);
  padding: var(--s2) var(--s2) var(--s2) var(--s4);
  border-radius: var(--radius-sm);
  background: var(--accent-wash);
}
.fileBar span {
  flex: 1 1 12rem;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
@media (max-width: 1099px) {
  .company small {
    display: none;
  }
}
@media (max-width: 899px) {
  .top {
    gap: var(--s3);
    height: 58px;
  }
  .company {
    padding-left: var(--s3);
  }
  .openFile {
    width: 44px;
    padding: 0;
    justify-content: center;
    background: none;
    color: var(--blue);
  }
  .openFile:hover {
    background: var(--accent-wash);
  }
  .openFile span {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
  }
  .main {
    padding-bottom: 7rem;
  }
}
/* Phones: the links sit at the bottom, in reach of a thumb. Outside the bar, so its blur can't trap them. */
@media (max-width: 899px) {
  .nav {
    position: fixed;
    right: 0;
    bottom: 0;
    left: 0;
    z-index: 40;
    border-top: 1px solid var(--line);
    background: var(--surface);
    padding-bottom: env(safe-area-inset-bottom);
  }
  .nav a {
    flex: 1;
    flex-direction: column;
    justify-content: center;
    gap: 3px;
    min-height: 58px;
    padding: 0;
    font-size: 0.75rem;
  }
  .nav a::after {
    inset: 0 30% auto;
    border-radius: 0 0 3px 3px;
  }
  .nav a[aria-current] {
    color: var(--accent-ink);
  }
  .nav svg,
  .short {
    display: block;
  }
  .long {
    display: none;
  }
}
E
# nav must live outside the blurred bar on phones (backdrop-filter traps fixed children)
grep -n "backdrop\|<Pages />" src/app/Shell.tsx src/app/Shell.module.css
description: Remove 3D, write the narrative layer, navy and royal blue tokens, logo and shell
```

</details>

<details><summary>Bash: Write the Direction C Overview and run type check, lint and tests</summary>

```
command: cd C:/dev/filesure; O=src/features/overview
node - <<'E'
const fs=require('fs');const f='src/app/Shell.module.css';let s=fs.readFileSync(f,'utf8')
s=s.replace("  border-bottom: 1px solid var(--line);\n  background: var(--glass);\n  backdrop-filter: blur(12px);\n}","}\n/* On a layer of its own, because a blurred element would trap the fixed phone tabs inside it. */\n.top::before {\n  position: absolute;\n  inset: 0;\n  z-index: -1;\n  border-bottom: 1px solid var(--line);\n  background: var(--glass);\n  backdrop-filter: blur(12px);\n  content: '';\n}").replace("/* The only blurred surface on the page. */\n.top {","/* Holds the only blurred surface on the page. */\n.top {").replace(" Outside the bar, so its blur can't trap them.","")
fs.writeFileSync(f,s)
E
cat > $O/yearText.ts <<'E'
import type { TrendPoint } from '../../data/chart'
import { formatMoney } from '../../data/format'

/** The sales figure as shown on a chart: never blank, never zero for a missing year. */
export const salesText = (point: TrendPoint): string =>
  point.missing ? 'No accounts' : point.revenue === null ? 'Not reported' : formatMoney(point.revenue).replace(' crore', ' cr')

export const spokenText = (point: TrendPoint): string => {
  if (point.missing) return `${point.label}: no accounts in this data. Read the story`
  const sales = point.revenue === null ? 'not reported' : formatMoney(point.revenue)
  const profit =
    point.profit === null ? 'profit not reported' : `${point.profit < 0 ? 'loss' : 'profit'} ${formatMoney(Math.abs(point.profit))}`
  return `${point.label}: sales ${sales}, ${profit}${point.ifLikelyUnit ? ', unit in doubt' : ''}. Read the story`
}

export type YearKind = 'missing' | 'doubt' | 'loss' | 'plain'

export const kindOf = (point: TrendPoint): YearKind =>
  point.missing ? 'missing' : point.ifLikelyUnit ? 'doubt' : (point.profit ?? 0) < 0 ? 'loss' : 'plain'
E
cat > $O/YearBars.tsx <<'E'
import type { CSSProperties } from 'react'
import type { TrendPoint } from '../../data/chart'
import { formatMoney } from '../../data/format'
import { shortYear } from '../../narrative/plain'
import styles from './YearBars.module.css'
import { kindOf, salesText, spokenText } from './yearText'

export interface YearChartProps {
  points: TrendPoint[]
  latestYear: number
  /** Called with the element that was pressed, so the story can grow out of it. */
  onOpen: (year: number, from: HTMLElement) => void
}

export const shareOf = (points: TrendPoint[]) => {
  const tallest = Math.max(1, ...points.map((point) => point.revenue ?? 0))
  return (value: number | null) => Math.abs(value ?? 0) / tallest
}

/**
 * Sales as solid blocks, with profit as the green base on the same scale.
 * The depth is drawn with CSS shapes; growing a block only moves it, so nothing is laid out or repainted.
 */
export function YearBars({ points, latestYear, onOpen }: YearChartProps) {
  const share = shareOf(points)
  return (
    <div className={styles.chart}>
      {points.map((point, index) => {
        const kind = kindOf(point)
        return (
          <button
            key={point.year}
            type="button"
            className={styles.year}
            data-kind={kind}
            data-latest={point.year === latestYear}
            aria-label={spokenText(point)}
            style={{ '--sales': share(point.revenue), '--profit': share(point.profit), '--order': index } as CSSProperties}
            onClick={(event) => onOpen(point.year, event.currentTarget)}
          >
            <span className={styles.stage}>
              {kind === 'missing' ? (
                <span className={styles.slot}>
                  No
                  <br />
                  accounts
                </span>
              ) : (
                <>
                  <span className={styles.window}>
                    <span className={styles.block}>
                      <span className={styles.cap} />
                      <span className={styles.side} />
                      <span className={styles.front} />
                    </span>
                    {kind === 'plain' && (
                      <span className={`${styles.block} ${styles.profit}`}>
                        <span className={styles.side} />
                        <span className={styles.front} />
                      </span>
                    )}
                  </span>
                  <span className={styles.track}>
                    <span className={styles.value}>
                      {salesText(point)}
                      {kind === 'doubt' && <b>Unit in doubt</b>}
                      {kind === 'loss' && <b>Loss {formatMoney(Math.abs(point.profit ?? 0))}</b>}
                    </span>
                  </span>
                </>
              )}
            </span>
            <span className={styles.floor}>{kind === 'loss' && <i />}</span>
            <span className={styles.label}>{shortYear(point.label)}</span>
          </button>
        )
      })}
    </div>
  )
}
E
cat > $O/YearBars.module.css <<'E'
.chart {
  --deep: 11px;
  --rise: 7px;
  display: grid;
  grid-auto-columns: minmax(0, 1fr);
  grid-auto-flow: column;
  height: 22.5rem;
}
.year {
  display: flex;
  flex-direction: column;
  padding: 0;
  border: 0;
  background: none;
  color: #fff;
}
.stage {
  position: relative;
  flex: 1;
  /* Room above the tallest block for its value. */
  margin: 34px 7px 0 9px;
}
/* Cuts blocks off at the floor, following the slanted base of the side face. */
.window {
  position: absolute;
  inset: calc(var(--rise) * -1) 0 0;
  overflow: hidden;
  clip-path: polygon(0 0, 100% 0, 100% calc(100% - var(--rise)), calc(100% - var(--deep)) 100%, 0 100%);
}
.block,
.track {
  position: absolute;
  inset: var(--rise) 0 0;
  transform: translateY(calc((1 - var(--sales)) * 100%));
  transition: transform var(--panel) var(--ease);
}
.block {
  animation: rise 450ms var(--ease) calc(var(--order) * 25ms) backwards;
}
.track {
  inset: 0;
  pointer-events: none;
}
.profit {
  transform: translateY(calc((1 - var(--profit)) * 100%));
}
.front,
.side,
.cap {
  position: absolute;
  background: #2c5fee;
}
.front {
  inset: 0 var(--deep) 0 0;
  background: linear-gradient(#3b6cf5, #1f4fd8);
}
.side {
  inset: calc(var(--rise) * -1) 0 0 auto;
  width: var(--deep);
  background: #15389c;
  clip-path: polygon(0 var(--rise), 100% 0, 100% 100%, 0 100%);
}
.cap {
  inset: calc(var(--rise) * -1) 0 auto;
  height: var(--rise);
  background: #9db6ff;
  clip-path: polygon(var(--deep) 0, 100% 0, calc(100% - var(--deep)) 100%, 0 100%);
}
.profit .front {
  border-top: 2px solid var(--navy);
  background: #19b78f;
}
.profit .side {
  background: #0b7a5f;
}
.year[data-latest='true'] .block:not(.profit) .front {
  background: linear-gradient(#6f95ff, #3f6ff5);
}
.year[data-latest='true'] .block:not(.profit) .side {
  background: #2450c9;
}
.year[data-latest='true'] .cap {
  background: #d3dfff;
}
.year[data-kind='doubt'] :is(.front, .side, .cap) {
  background: var(--warn);
}
.value {
  position: absolute;
  bottom: calc(100% + 13px);
  left: 50%;
  font: 650 0.9375rem / 1.2 var(--head);
  letter-spacing: -0.02em;
  text-align: center;
  white-space: nowrap;
  transform: translateX(-50%);
}
.value b {
  display: block;
  color: var(--bad-light);
  font: 600 0.75rem / 1.35 var(--sans);
  letter-spacing: 0;
}
.year[data-kind='doubt'] .value b {
  color: var(--warn);
}
.slot {
  position: absolute;
  inset: auto var(--deep) 0 0;
  display: grid;
  place-content: center;
  height: 40%;
  border: 1.5px dashed #6f86a0;
  border-bottom: 0;
  border-radius: 4px 4px 0 0;
  color: var(--navy-soft);
  font-size: var(--text-xs);
  line-height: 1.25;
}
/* A loss hangs below the floor, on the same scale as sales. */
.floor {
  position: relative;
  height: 10px;
  border-top: 2px solid #6f86a0;
}
.floor i {
  position: absolute;
  inset: 0 18px auto 9px;
  height: max(3px, calc(18rem * var(--profit)));
  background: #ff6a54;
}
.label {
  padding: 8px 0 7px;
  border-radius: 7px;
  color: var(--navy-soft);
  font-size: var(--text-sm);
  font-weight: 550;
}
.year:hover .label,
.year[data-latest='true'] .label {
  color: #fff;
}
.year:hover .label {
  background: var(--navy-raised);
}
.year .stage {
  transition: transform var(--quick) var(--ease);
}
.year:hover .stage {
  transform: translateY(-4px);
}
.year:active .stage {
  transform: none;
}
.year:focus-visible {
  border-radius: 8px;
  outline-color: #fff;
}
@keyframes rise {
  from {
    transform: translateY(105%);
  }
}
E
cat > $O/YearRows.tsx <<'E'
import type { CSSProperties } from 'react'
import { formatMoney } from '../../data/format'
import { shortYear } from '../../narrative/plain'
import { shareOf, type YearChartProps } from './YearBars'
import styles from './YearRows.module.css'
import { kindOf, salesText, spokenText } from './yearText'

/** The phone version: one row per year, so every sales figure is printed in full. */
export function YearRows({ points, latestYear, onOpen }: YearChartProps) {
  const share = shareOf(points)
  return (
    <div className={styles.rows}>
      {points.map((point, index) => {
        const kind = kindOf(point)
        return (
          <button
            key={point.year}
            type="button"
            className={styles.row}
            data-kind={kind}
            data-latest={point.year === latestYear}
            aria-label={spokenText(point)}
            style={{ '--sales': share(point.revenue), '--profit': share(point.profit), '--order': index } as CSSProperties}
            onClick={(event) => onOpen(point.year, event.currentTarget)}
          >
            <span className={styles.label}>{shortYear(point.label)}</span>
            <span className={styles.track}>
              <span className={styles.sales} />
              {kind !== 'missing' && kind !== 'doubt' && <span className={styles.profit} />}
            </span>
            <span className={styles.value}>
              {salesText(point)}
              {kind === 'loss' && <b>Loss {formatMoney(Math.abs(point.profit ?? 0))}</b>}
              {kind === 'doubt' && <b>Unit in doubt</b>}
            </span>
          </button>
        )
      })}
    </div>
  )
}
E
cat > $O/YearRows.module.css <<'E'
.rows {
  display: grid;
}
.row {
  display: grid;
  grid-template-columns: 3.6rem minmax(0, 1fr) 6.1rem;
  align-items: center;
  gap: 10px;
  min-height: 46px;
  padding: 0;
  border: 0;
  border-top: 1px solid var(--navy-line);
  background: none;
  color: #fff;
  text-align: left;
}
.row:active {
  background: var(--navy-raised);
}
.row:focus-visible {
  outline-color: #fff;
}
.label {
  color: var(--navy-soft);
  font-size: var(--text-sm);
  font-weight: 550;
}
.track {
  position: relative;
  height: 20px;
  overflow: hidden;
  border-left: 2px solid #6f86a0;
}
.sales,
.profit {
  position: absolute;
  inset: 0;
  border-radius: 0 3px 3px 0;
  background: linear-gradient(90deg, #1f4fd8, #3b6cf5);
  transform: translateX(calc((var(--sales) - 1) * 100%));
  animation: slide 400ms var(--ease) calc(var(--order) * 20ms) backwards;
}
.profit {
  border-right: 2px solid var(--navy);
  border-radius: 0;
  background: #19b78f;
  transform: translateX(calc((var(--profit) - 1) * 100%));
}
.row[data-latest='true'] .sales {
  background: linear-gradient(90deg, #3f6ff5, #6f95ff);
}
.row[data-kind='loss'] .profit {
  background: #ff6a54;
}
.row[data-kind='doubt'] .sales {
  background: var(--warn);
}
.row[data-kind='missing'] .track {
  border: 1.5px dashed #6f86a0;
}
.row[data-kind='missing'] .sales {
  display: none;
}
.value {
  font: 650 0.9375rem / 1.2 var(--head);
  letter-spacing: -0.02em;
  text-align: right;
}
.row[data-kind='missing'] .value {
  color: var(--navy-soft);
  font: 500 var(--text-sm) / 1.2 var(--sans);
}
.value b {
  display: block;
  color: var(--bad-light);
  font: 600 0.75rem / 1.35 var(--sans);
  letter-spacing: 0;
}
.row[data-kind='doubt'] .value b {
  color: var(--warn);
}
@keyframes slide {
  from {
    transform: translateX(-101%);
  }
}
E
cat > $O/TrendTable.tsx <<'E'
import type { TrendPoint } from '../../data/chart'
import { formatMargin, formatMoney } from '../../data/format'
import { shortYear } from '../../narrative/plain'
import styles from './TrendTable.module.css'

/** Every figure behind the chart. */
export function TrendTable({ points }: { points: TrendPoint[] }) {
  return (
    <div className={styles.scroll} tabIndex={0} role="region" aria-label="Sales and profit table">
      <table>
        <thead>
          <tr>
            <th scope="col">Year</th>
            <th scope="col">Sales</th>
            <th scope="col">Profit</th>
            <th scope="col">Margin</th>
          </tr>
        </thead>
        <tbody>
          {points.map((point) => (
            <tr key={point.year}>
              <th scope="row">
                {shortYear(point.label)}
                {point.ifLikelyUnit && <small>Unit in doubt</small>}
              </th>
              <td>{point.revenue === null ? 'Not reported' : formatMoney(point.revenue)}</td>
              <td data-loss={(point.profit ?? 0) < 0}>{point.profit === null ? 'Not reported' : formatMoney(point.profit)}</td>
              <td>{point.margin === null ? 'Not available' : formatMargin(point.margin)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
E
cat > $O/TrendTable.module.css <<'E'
.scroll {
  height: 22.5rem;
  overflow: auto;
}
.scroll table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.9375rem;
  font-variant-numeric: tabular-nums;
}
.scroll th,
.scroll td {
  height: 36px;
  padding: 0 0 0 12px;
  border-top: 1px solid var(--navy-line);
  text-align: right;
  white-space: nowrap;
}
.scroll th:first-child {
  padding: 0;
  text-align: left;
}
.scroll thead th {
  border: 0;
  color: var(--navy-soft);
  font-size: var(--text-sm);
  font-weight: 500;
}
.scroll tbody th {
  font-weight: 600;
}
.scroll small {
  margin-left: 8px;
  color: var(--warn);
  font-size: 0.75rem;
}
.scroll td[data-loss='true'] {
  color: var(--bad-light);
}
@media (max-width: 719px) {
  .scroll {
    height: auto;
    font-size: var(--text-sm);
  }
  .scroll small {
    display: block;
    margin: 0;
  }
  .scroll table {
    font-size: var(--text-sm);
  }
  .scroll th,
  .scroll td {
    height: 44px;
  }
}
E
cat > $O/YearDialog.tsx <<'E'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import { useEffect, useRef, type CSSProperties } from 'react'
import { formatDate, formatMargin, formatMoney } from '../../data/format'
import type { Chapter } from '../../narrative/chapters'
import { BigMoney } from '../../shared/ui/BigMoney'
import { Prose } from '../../shared/ui/Prose'
import { Sources } from '../../shared/ui/Sources'
import styles from './YearDialog.module.css'

interface Props {
  chapters: Chapter[]
  year: number
  /** Where the chosen year sits on screen. The story grows out of it. */
  from: DOMRect
  onChange: (year: number) => void
  onClose: () => void
}

function Bar({ name, inr, tallest, tone }: { name: string; inr: number | null; tallest: number; tone: string }) {
  return (
    <div className={styles.bar} data-tone={tone}>
      <dt>{name}</dt>
      <dd>
        <span className={styles.track}>
          <span style={{ '--share': Math.abs(inr ?? 0) / tallest } as CSSProperties} />
        </span>
        <strong>{inr === null ? 'Not reported' : formatMoney(Math.abs(inr))}</strong>
      </dd>
    </div>
  )
}

export function YearDialog({ chapters, year, from, onChange, onClose }: Props) {
  const dialog = useRef<HTMLDialogElement>(null)
  const index = chapters.findIndex((chapter) => chapter.year === year)
  const chapter = chapters[index]
  const [previous, next] = [chapters[index - 1], chapters[index + 1]]
  const tallest = Math.max(1, ...chapters.map((item) => item.record?.revenue?.inr ?? 0))

  useEffect(() => {
    const element = dialog.current
    if (!element) return
    element.showModal()
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const to = element.getBoundingClientRect()
    element.animate(
      [
        {
          opacity: 0.2,
          transform: `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${from.width / to.width}, ${from.height / to.height})`,
        },
        { opacity: 1, transform: 'none' },
      ],
      { duration: 300, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)' },
    )
  }, [from])

  if (!chapter) return null
  const { record, figure } = chapter
  const profit = record?.profit?.inr ?? null
  const move = (to: Chapter | undefined) => to && onChange(to.year)

  return (
    <dialog
      ref={dialog}
      className={styles.dialog}
      aria-labelledby="chapter-title"
      onClose={onClose}
      onClick={(event) => event.target === dialog.current && dialog.current.close()}
      onKeyDown={(event) => {
        if (event.key === 'ArrowLeft') move(previous)
        if (event.key === 'ArrowRight') move(next)
      }}
    >
      <div className={styles.content}>
        <div className={styles.top}>
          <p>{chapter.label}</p>
          <button type="button" aria-label="Year before" disabled={!previous} onClick={() => move(previous)}>
            <ChevronLeft aria-hidden />
          </button>
          <button type="button" aria-label="Year after" disabled={!next} onClick={() => move(next)}>
            <ChevronRight aria-hidden />
          </button>
          <button type="button" aria-label="Close" onClick={() => dialog.current?.close()}>
            <X aria-hidden />
          </button>
        </div>
        <div key={year} className={styles.words} aria-live="polite">
          <h2 id="chapter-title">{chapter.title}</h2>
          {figure ? (
            <p className={styles.figure} data-loss={figure.label === 'Loss'}>
              <span>
                {figure.label}
                {record?.unitSuspicion ? ', as filed' : ''}
              </span>
              <BigMoney inr={figure.inr} />
            </p>
          ) : (
            <p className={styles.none}>Not reported</p>
          )}
          {chapter.sentences.map((sentence) => (
            <p key={sentence}>
              <Prose>{sentence}</Prose>
            </p>
          ))}
          {chapter.possible && (
            <p className={styles.possible}>
              <strong>Possible explanation:</strong> <Prose>{chapter.possible}</Prose>
            </p>
          )}
        </div>
        {record?.status === 'reported' && (
          <dl className={styles.bars}>
            <Bar name="Sales" inr={record.revenue?.inr ?? null} tallest={tallest} tone={record.unitSuspicion ? 'doubt' : 'sales'} />
            <Bar
              name={(profit ?? 0) < 0 ? 'Loss' : 'Profit'}
              inr={profit}
              tallest={tallest}
              tone={record.unitSuspicion ? 'doubt' : (profit ?? 0) < 0 ? 'loss' : 'profit'}
            />
            {chapter.margin !== null && (
              <div className={styles.margin}>
                <dt>Margin</dt>
                <dd>{formatMargin(chapter.margin)}</dd>
              </div>
            )}
          </dl>
        )}
        {chapter.moments.length > 0 && (
          <ul className={styles.moments} aria-label="Also filed">
            {chapter.moments.slice(0, 4).map((moment, order) => (
              <li key={order} data-doubt={moment.dateInDoubt}>
                <Prose>{moment.text}</Prose>
                <small>
                  {moment.filed ? `Filed ${formatDate(moment.filed)}` : 'Filing date not reported'}
                  {moment.dateInDoubt ? '. This date looks wrong.' : ''}
                </small>
              </li>
            ))}
          </ul>
        )}
        <Sources sources={chapter.sources} />
      </div>
    </dialog>
  )
}
E
cat > $O/YearDialog.module.css <<'E'
.dialog {
  width: min(35rem, calc(100vw - 2rem));
  max-height: calc(100dvh - 3rem);
  margin: auto;
  padding: 0;
  overflow: auto;
  border: 0;
  border-radius: 20px;
  background: var(--surface);
  color: var(--ink);
  box-shadow: var(--shadow-float);
  overscroll-behavior: contain;
  transform-origin: 0 0;
}
.dialog::backdrop {
  background: rgb(11 27 43 / 0.55);
  animation: fade 250ms;
}
.content {
  display: grid;
  gap: var(--s5);
  padding: var(--s5) var(--s6) var(--s5);
}
.top {
  display: flex;
  align-items: center;
  gap: 2px;
  margin-right: -10px;
}
.top p {
  flex: 1;
  color: var(--accent-ink);
  font-weight: 650;
}
.top button {
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  border: 0;
  border-radius: var(--radius-sm);
  background: none;
}
.top button:hover:enabled {
  background: var(--surface-sunk);
}
.top button:active:enabled {
  transform: scale(0.94);
}
.top button:disabled {
  opacity: 0.3;
  cursor: default;
}
.words {
  display: grid;
  gap: var(--s2);
  margin-top: calc(var(--s4) * -1);
  animation: fade 200ms;
}
.words h2 {
  font-size: 2rem;
}
.figure {
  margin: var(--s2) 0;
}
.figure span:first-child {
  color: var(--ink-soft);
}
.figure > span:last-child {
  font-size: 3.75rem;
}
.figure[data-loss='true'] > span:last-child {
  color: var(--bad-ink);
}
.none {
  margin: var(--s2) 0;
  color: var(--ink-soft);
  font: 700 2.25rem / 1.2 var(--head);
  letter-spacing: -0.03em;
}
.possible {
  margin-top: var(--s2);
  padding: var(--s3) var(--s4);
  border-radius: var(--radius-sm);
  background: var(--warn-wash);
}
.bars {
  display: grid;
  gap: var(--s2);
}
.bar,
.margin {
  display: grid;
  grid-template-columns: 4rem minmax(0, 1fr);
  align-items: center;
}
.bars dt {
  color: var(--ink-soft);
  font-size: var(--text-sm);
}
.bar dd {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 7rem;
  align-items: center;
  gap: var(--s3);
}
.bar strong,
.margin dd {
  font-weight: 650;
  text-align: right;
}
.track {
  height: 14px;
  overflow: hidden;
  border-radius: 4px;
  background: var(--surface-sunk);
}
.track span {
  display: block;
  height: 100%;
  background: var(--blue);
  transform: translateX(calc((var(--share) - 1) * 100%));
  transition: transform var(--panel) var(--ease);
}
.bar[data-tone='profit'] .track span {
  background: var(--good);
}
.bar[data-tone='loss'] .track span {
  background: var(--bad);
}
.bar[data-tone='doubt'] .track span {
  background: var(--warn);
}
.moments {
  display: grid;
  gap: var(--s3);
  padding-top: var(--s4);
  border-top: 1px solid var(--line);
}
.moments li {
  display: grid;
  padding-left: var(--s4);
  border-left: 3px solid var(--blue-light);
}
.moments li[data-doubt='true'] {
  border-color: var(--warn);
}
.moments small {
  color: var(--ink-soft);
  font-size: var(--text-sm);
}
@keyframes fade {
  from {
    opacity: 0;
  }
}
@media (max-width: 599px) {
  .content {
    padding: var(--s3) var(--s5) var(--s4);
  }
  .figure > span:last-child {
    font-size: 3.25rem;
  }
}
E
cat > $O/ProblemDrawing.tsx <<'E'
import type { CheckId } from '../../data/types'
import styles from './ProblemDrawing.module.css'

/** One small drawing per kind of problem, so it can be recognised before it is read. */
export function ProblemDrawing({ check }: { check: CheckId }) {
  return (
    <svg className={styles.drawing} viewBox="0 0 72 40" aria-hidden>
      {check === 'missing-years' ? (
        <>
          <rect x="2" y="9" width="19" height="22" rx="3" className={styles.solid} />
          <rect x="27" y="9.500" width="18" height="21" rx="3" className={styles.gap} />
          <rect x="51" y="9" width="19" height="22" rx="3" className={styles.solid} />
        </>
      ) : check === 'units' ? (
        <>
          <rect x="4" y="12" width="17" height="26" rx="2" className={styles.solid} />
          <rect x="27.500" y="34" width="17" height="4" rx="1.500" className={styles.warn} />
          <rect x="51" y="2" width="17" height="36" rx="2" className={styles.solid} />
        </>
      ) : check === 'dates' ? (
        <>
          <path d="M4 26h64" className={styles.line} />
          <circle cx="18" cy="26" r="7" className={styles.warn} />
          <circle cx="54" cy="26" r="7" className={styles.solid} />
          <path d="M50 11H22m6-5-6 5 6 5" className={styles.line} />
        </>
      ) : check === 'duplicates' ? (
        <>
          <rect x="17" y="3" width="25" height="31" rx="3" className={styles.pale} />
          <rect x="29" y="7" width="25" height="31" rx="3" className={styles.solid} />
          <path d="M35 16h13M35 22h13M35 28h8" className={styles.cut} />
        </>
      ) : check === 'revisions' ? (
        <>
          <rect x="4" y="15" width="19" height="23" rx="2" className={styles.pale} />
          <path d="M30 26h12m-5-5 5 5-5 5" className={styles.line} />
          <rect x="49" y="11" width="19" height="27" rx="2" className={styles.solid} />
        </>
      ) : (
        <>
          <rect x="22" y="3" width="28" height="34" rx="3" className={styles.pale} />
          <path d="M36 12v11" className={styles.line} />
          <circle cx="36" cy="29.500" r="1.800" className={styles.dot} />
        </>
      )}
    </svg>
  )
}
E
cat > $O/ProblemDrawing.module.css <<'E'
.drawing {
  flex: none;
  width: 72px;
  height: 40px;
}
.solid {
  fill: var(--blue);
}
.pale {
  fill: #bfd0fb;
}
.warn {
  fill: var(--warn);
}
.gap {
  fill: none;
  stroke: var(--ink-soft);
  stroke-dasharray: 4 3;
  stroke-width: 1.8;
}
.line {
  fill: none;
  stroke: var(--ink);
  stroke-linecap: round;
  stroke-linejoin: round;
  stroke-width: 2;
}
.cut {
  stroke: #fff;
  stroke-linecap: round;
  stroke-width: 2;
}
.dot {
  fill: var(--ink);
}
E
cat > $O/Overview.tsx <<'E'
import { ArrowDownRight, ArrowUpRight, ChevronRight } from 'lucide-react'
import { useCallback, useMemo, useState, type CSSProperties } from 'react'
import { Link } from 'react-router'
import type { Analysis } from '../../data/analyze'
import { formatMargin, formatMoney } from '../../data/format'
import { summarize } from '../../data/story'
import type { CheckId } from '../../data/types'
import { buildChapters } from '../../narrative/chapters'
import { plainOverview, shortYear, type PlainOverview } from '../../narrative/plain'
import { BigMoney } from '../../shared/ui/BigMoney'
import { Prose } from '../../shared/ui/Prose'
import { useMedia } from '../../shared/ui/useMedia'
import styles from './Overview.module.css'
import { ProblemDrawing } from './ProblemDrawing'
import { TrendTable } from './TrendTable'
import { YearBars } from './YearBars'
import { YearDialog } from './YearDialog'
import { YearRows } from './YearRows'

/** The chart stays readable up to this many years. Older ones are on the Year by year page. */
const YEARS_SHOWN = 12
const PROBLEMS_SHOWN = 5

const SHORT: Partial<Record<CheckId, string>> = {
  'missing-years': 'A year is missing',
  units: 'A unit looks wrong',
  dates: 'Dates don’t add up',
  duplicates: 'A filing is listed twice',
  revisions: 'Accounts were revised',
}

function Change({ text }: { text: string | null }) {
  if (!text) return null
  const down = text.includes('less')
  const Icon = down ? ArrowDownRight : ArrowUpRight
  return (
    <p className={styles.change} data-down={down}>
      <Icon size={19} strokeWidth={2.6} aria-hidden />
      {text}
    </p>
  )
}

function Profit({ plain }: { plain: PlainOverview }) {
  const { record, base } = plain
  if (!record.profit) return null
  const bars = [base, record].filter((item) => item !== null)
  const tallest = Math.max(...bars.map((item) => Math.abs(item.profit?.inr ?? 0)), 1)
  const loss = record.profit.inr < 0
  return (
    <section className={`card ${styles.profit}`} aria-labelledby="profit">
      <div>
        <h2 id="profit">{loss ? 'Loss' : 'Profit'}</h2>
        <BigMoney inr={Math.abs(record.profit.inr)} className={styles.medium} />
        <Change text={plain.profitChange} />
      </div>
      <div className={styles.pair} aria-hidden>
        {bars.map((item) => (
          <span key={item.year} data-now={item === record} data-loss={(item.profit?.inr ?? 0) < 0}>
            <i style={{ '--share': Math.abs(item.profit?.inr ?? 0) / tallest } as CSSProperties} />
            <small>{shortYear(item.label)}</small>
          </span>
        ))}
      </div>
    </section>
  )
}

function Margin({ plain }: { plain: PlainOverview }) {
  const { record, kept } = plain
  if (kept === null || !record.revenue || !record.profit) return null
  const lost = kept < 0
  return (
    <section className={`card ${styles.margin}`} aria-labelledby="margin">
      <h2 id="margin">
        {lost ? 'Loses' : 'Keeps'} <strong data-loss={lost}>₹{Math.abs(kept)}</strong> {lost ? 'for' : 'of'} every ₹100 it earns
      </h2>
      <svg viewBox="0 0 398 44" preserveAspectRatio="none" aria-hidden data-loss={lost}>
        {Array.from({ length: 100 }, (_, index) => (
          <rect key={index} x={index * 4} width="2" height="44" data-kept={index < Math.abs(kept)} />
        ))}
      </svg>
      <p>Profit margin {formatMargin(record.profit.inr / record.revenue.inr)}</p>
    </section>
  )
}

export function Overview({ analysis }: { analysis: Analysis }) {
  const { company, trend, issues, latestYear } = analysis
  const plain = useMemo(() => plainOverview(analysis), [analysis])
  const chapters = useMemo(() => buildChapters(analysis), [analysis])
  const points = useMemo(() => trend.slice(-YEARS_SHOWN), [trend])
  const [open, setOpen] = useState<{ year: number; from: DOMRect } | null>(null)
  const [asTable, setAsTable] = useState(false)
  const phone = useMedia('(max-width: 719px)')
  const openYear = useCallback((year: number, from: HTMLElement) => setOpen({ year, from: from.getBoundingClientRect() }), [])

  const Chart = phone ? YearRows : YearBars
  const serious = issues.filter((issue) => issue.severity !== 'low')
  const summary = plain ? null : summarize(company, latestYear)

  return (
    <>
      <h1 className={styles.headline}>
        <Prose>{plain?.headline ?? summary?.sentence ?? ''}</Prose>
      </h1>

      {trend.length > 0 && (
        <section className={styles.hero} aria-label="Sales by year">
          <div className={styles.lead}>
            {plain?.record.revenue && (
              <div>
                <h2>Sales in {shortYear(plain.record.label)}</h2>
                <BigMoney inr={plain.record.revenue.inr} className={styles.huge} />
                <Change text={plain.salesChange} />
              </div>
            )}
            <ul className={styles.legend} aria-label="Colours in the chart">
              <li data-key="sales">Sales</li>
              <li data-key="profit">Profit, part of sales</li>
              <li data-key="loss">Loss</li>
            </ul>
          </div>
          <div className={styles.chart}>
            <div className={styles.chartTop}>
              <p>
                {trend.length > points.length ? `The latest ${points.length} of ${trend.length} years. ` : ''}
                Choose a year to read its story
              </p>
              <div className={styles.switch} role="group" aria-label="Show as">
                <button type="button" aria-pressed={!asTable} onClick={() => setAsTable(false)}>
                  Chart
                </button>
                <button type="button" aria-pressed={asTable} onClick={() => setAsTable(true)}>
                  Table
                </button>
              </div>
            </div>
            {asTable ? <TrendTable points={trend} /> : <Chart points={points} latestYear={latestYear ?? 0} onOpen={openYear} />}
          </div>
        </section>
      )}

      <div className={styles.cards}>
        {plain && <Profit plain={plain} />}
        {plain && <Margin plain={plain} />}
        <section className={`card ${styles.watch}`} aria-labelledby="watch">
          <h2 id="watch">{serious.length > 0 ? 'Watch out for' : 'No serious problems found'}</h2>
          <ul>
            {serious.slice(0, 3).map((issue) => (
              <li key={issue.id}>
                <Link to={`/problems#${issue.id}`} aria-label={issue.title}>
                  <ProblemDrawing check={issue.check} />
                  <span>{SHORT[issue.check] ?? issue.title}</span>
                  <ChevronRight size={18} aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section className={styles.section} aria-labelledby="years">
        <h2 id="years">What happened, year by year</h2>
        <ol className={styles.years} style={{ '--rows': Math.ceil(Math.min(chapters.length, YEARS_SHOWN) / 3) } as CSSProperties}>
          {chapters.slice(-YEARS_SHOWN).map((chapter) => (
            <li key={chapter.year}>
              <button type="button" data-tone={chapter.tone} onClick={(event) => openYear(chapter.year, event.currentTarget)}>
                <span>{chapter.label}</span>
                <strong>{chapter.title}</strong>
                <em>
                  {chapter.figure
                    ? `${chapter.figure.label} ${formatMoney(chapter.figure.inr)}`
                    : chapter.record
                      ? 'Not reported'
                      : ''}
                </em>
              </button>
            </li>
          ))}
        </ol>
      </section>

      {serious.length > 0 && (
        <section className={styles.section} aria-labelledby="found">
          <h2 id="found">What looked wrong, and what we did</h2>
          <ul className={styles.found}>
            {serious.slice(0, PROBLEMS_SHOWN).map((issue) => (
              <li key={issue.id}>
                <ProblemDrawing check={issue.check} />
                <h3>
                  <Prose>{issue.title}</Prose>
                </h3>
                <p>
                  <Prose>{issue.handled}</Prose>
                </p>
              </li>
            ))}
          </ul>
          <Link className="button" to="/problems">
            See all {issues.length} findings
          </Link>
        </section>
      )}

      {open && (
        <YearDialog
          chapters={chapters}
          year={open.year}
          from={open.from}
          onChange={(year) => setOpen({ ...open, year })}
          onClose={() => setOpen(null)}
        />
      )}
    </>
  )
}
E
cat > $O/Overview.module.css <<'E'
.headline {
  max-width: 21ch;
  padding: var(--s6) 0 var(--s5);
  font: 750 var(--text-display) / 1.04 var(--head);
  letter-spacing: -0.045em;
  text-wrap: balance;
}
@media (min-width: 1000px) {
  .headline {
    max-width: 30ch;
  }
}
.hero {
  display: grid;
  grid-template-columns: 23rem minmax(0, 1fr);
  gap: var(--s6);
  padding: var(--s6);
  border-radius: 22px;
  background: radial-gradient(48rem 26rem at 88% 0%, #16335c, transparent 75%), var(--navy);
  color: #fff;
}
.lead {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: var(--s5);
}
.lead h2 {
  color: var(--navy-soft);
  font: 550 1.125rem / 1.4 var(--sans);
  letter-spacing: 0;
}
.huge {
  margin: 2px 0 var(--s3) -3px;
  font-size: 5.5rem;
}
.change {
  display: flex;
  align-items: center;
  gap: 5px;
  color: var(--good-ink);
  font-weight: 600;
}
.change[data-down='true'] {
  color: var(--bad-ink);
}
.lead .change {
  color: var(--good-light);
  font-size: 1.125rem;
}
.lead .change[data-down='true'] {
  color: var(--bad-light);
}
.legend {
  display: flex;
  flex-wrap: wrap;
  gap: var(--s1) var(--s4);
  color: var(--navy-soft);
  font-size: var(--text-sm);
}
.legend li::before {
  display: inline-block;
  width: 10px;
  height: 10px;
  margin-right: 7px;
  border-radius: 2px;
  background: #3b6cf5;
  content: '';
}
.legend [data-key='profit']::before {
  background: #19b78f;
}
.legend [data-key='loss']::before {
  background: #ff6a54;
}
.chart {
  min-width: 0;
}
.chartTop {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--s4);
}
.chartTop p {
  color: var(--navy-soft);
  font-size: 0.9375rem;
}
.switch {
  display: flex;
  flex: none;
  padding: 3px;
  border-radius: 10px;
  background: var(--navy-raised);
}
.switch button {
  min-height: 36px;
  padding: 0 14px;
  border: 0;
  border-radius: 7px;
  background: none;
  color: var(--navy-soft);
  font-size: var(--text-sm);
  font-weight: 600;
}
.switch button:hover {
  color: #fff;
}
.switch button[aria-pressed='true'] {
  background: #fff;
  color: var(--ink);
}
.hero :focus-visible {
  outline-color: #fff;
}
.cards {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: var(--s4);
  margin-top: var(--s4);
}
.cards > section {
  padding: var(--s5);
}
.cards h2 {
  font: 650 1.125rem / 1.3 var(--head);
  letter-spacing: -0.02em;
}
.medium {
  margin: var(--s2) 0 var(--s2) -1px;
  font-size: 3.25rem;
}
.profit {
  display: flex;
  justify-content: space-between;
  gap: var(--s4);
}
.pair {
  display: flex;
  gap: var(--s2);
}
.pair > span {
  display: flex;
  flex-direction: column;
  width: 58px;
  overflow: hidden;
}
.pair i {
  flex: 1;
  background: #a9d8cb;
  transform: translateY(calc((1 - var(--share)) * 100%));
}
.pair [data-now='true'] i {
  background: var(--good);
}
.pair [data-loss='true'] i {
  background: var(--bad);
}
.pair small {
  z-index: 1;
  padding-top: 6px;
  background: var(--surface);
  color: var(--ink-soft);
  font-size: var(--text-xs);
  text-align: center;
}
.margin {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: var(--s3);
}
.margin h2 {
  font-size: 1.5rem;
  line-height: 1.15;
  letter-spacing: -0.035em;
}
.margin strong {
  color: var(--good-ink);
  font-size: 1.5em;
  letter-spacing: -0.05em;
}
.margin strong[data-loss='true'] {
  color: var(--bad-ink);
}
.margin svg {
  display: block;
  width: 100%;
  height: 40px;
}
.margin rect {
  fill: #ccd6e4;
}
.margin rect[data-kept='true'] {
  fill: var(--good);
}
.margin svg[data-loss='true'] rect[data-kept='true'] {
  fill: var(--bad);
}
.margin p {
  color: var(--ink-soft);
  font-size: var(--text-sm);
}
.cards > .watch {
  padding-bottom: var(--s2);
}
.watch ul {
  margin: var(--s1) calc(var(--s3) * -1) 0;
}
.watch a {
  display: flex;
  align-items: center;
  gap: var(--s4);
  min-height: 48px;
  padding: 0 var(--s3);
  border-radius: var(--radius-sm);
  color: var(--ink);
  font-weight: 550;
  text-decoration: none;
}
.watch a svg:first-child {
  width: 54px;
  height: 30px;
}
.watch a span {
  flex: 1;
}
.watch a:hover {
  background: var(--accent-wash);
}
.watch a > svg:last-child {
  color: var(--ink-soft);
  transition: transform var(--quick);
}
.watch a:hover > svg:last-child {
  transform: translateX(3px);
}
.section {
  margin-top: var(--s8);
}
.section > h2 {
  margin-bottom: var(--s5);
  font-size: clamp(1.75rem, 1.3rem + 1.4vw, 2.5rem);
  letter-spacing: -0.04em;
}
/* Three columns that read downwards, like a contents page. */
.years {
  display: grid;
  grid-template-rows: repeat(var(--rows), auto);
  grid-auto-columns: minmax(0, 1fr);
  grid-auto-flow: column;
  column-gap: var(--s6);
}
.years li {
  border-top: 1px solid var(--line);
}
.years button {
  display: grid;
  grid-template-columns: 4.5rem minmax(0, 1fr);
  width: calc(100% + var(--s3) * 2);
  margin: 0 calc(var(--s3) * -1);
  padding: var(--s4) var(--s3);
  border: 0;
  border-radius: var(--radius-sm);
  background: none;
  text-align: left;
}
.years button:hover {
  background: var(--accent-wash);
}
.years span {
  color: var(--ink-soft);
  font-size: var(--text-sm);
  line-height: 1.65rem;
}
.years strong {
  font: 650 1.25rem / 1.65rem var(--head);
  letter-spacing: -0.025em;
}
.years em {
  grid-column: 2;
  color: var(--ink-soft);
  font-style: normal;
}
.years [data-tone='bad'] em {
  color: var(--bad-ink);
  font-weight: 600;
}
.years [data-tone='warning'] em {
  color: var(--warn-ink);
  font-weight: 600;
}
.found {
  margin-bottom: var(--s5);
}
.found li {
  display: grid;
  grid-template-columns: 72px minmax(0, 1fr) minmax(0, 1fr);
  align-items: center;
  gap: var(--s6);
  padding: var(--s4) 0;
  border-top: 1px solid var(--line);
}
.found p {
  color: var(--ink-soft);
}
@media (max-width: 1099px) {
  .hero {
    grid-template-columns: minmax(0, 1fr);
    gap: var(--s5);
  }
  .cards {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .cards > .watch {
    grid-column: 1 / -1;
  }
}
@media (max-width: 719px) {
  .headline {
    padding: var(--s5) 0 var(--s4);
  }
  .hero {
    margin: 0 calc(var(--gutter) * -1);
    padding: var(--s5) var(--gutter) var(--s4);
    border-radius: 0;
  }
  .huge {
    font-size: 4.25rem;
  }
  .lead {
    gap: var(--s4);
  }
  .chartTop {
    margin-bottom: var(--s3);
  }
  .cards {
    grid-template-columns: minmax(0, 1fr);
  }
  .cards > .margin {
    gap: var(--s4);
  }
  .section {
    margin-top: var(--s7);
  }
  .years {
    display: block;
  }
  .found li {
    grid-template-columns: 56px minmax(0, 1fr);
    gap: var(--s1) var(--s4);
  }
  .found svg {
    width: 56px;
    height: 32px;
  }
  .found p {
    grid-column: 2;
  }
}
E
(npx tsc --noEmit -p . && echo TSC_OK) & (npx eslint . && echo LINT_OK) & (npx vitest run 2>&1 | grep -E "Tests|FAIL|Error:|×" | sort -u | head -30) & wait
description: Write the Direction C Overview and run type check, lint and tests
timeout: 120000
```

</details>
