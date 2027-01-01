https://howtheygotin.sergushkin.dev

# How They Got In

Most breach news says a company was hacked and stops there. This project tries to answer the next question: how did the attackers actually get in?

It reads Hacker News breach threads, follows the primary sources people link in the comments, and turns those sources into short root-cause files. Every claim keeps a verbatim quote and a link. I review every file before it is published.

I am Denys Sergushkin, a design engineer in Munich.

## How the pipeline works

```mermaid
flowchart TD
  A[Daily GitHub Action] --> B[HN Algolia search]
  B --> C[Classify and dedupe stories]
  C --> D[Collect story and comment links]
  D --> E{Primary source?}
  E -->|no| F[Mark candidate waiting]
  E -->|yes| G[Fetch source text]
  G --> H{LLM_API_KEY set?}
  H -->|no| I[Write draft with sources only]
  H -->|yes| J[Extract structured claims]
  J --> K[Drop claims whose quote is missing]
  F --> L[Open a review PR]
  I --> L
  K --> L
  L --> M[Denys reviews]
  M --> N[Move approved file to published/]
  N --> O[Static site]
```

The scheduled job runs once a day and can also be started by hand from the Actions tab. It never writes to `published/` and never deploys a breakdown on its own.

GitHub disables scheduled workflows in a public repo after 60 days with no repository activity. If the daily run stops, re-enable the workflow from the Actions tab.

GitHub Models is not an option here. GitHub retired that service on 30 July 2026.

## Review a draft

1. Open the pull request the collect workflow created.
2. Read the JSON and markdown in `drafts/`.
3. Check that each source is a company report, regulator filing, or researcher write-up.
4. Check that every quote appears in the linked source.
5. If a file is ready, copy the reviewed breakdown into `published/` as JSON, then merge.
6. If it is not ready, leave it in drafts or close the PR.

The site only reads `published/`.

The index page also draws a static calendar of published files by incident date. The grid is built in Astro from `published/`. If `drafts/` contains candidate JSON, a toggle can show those days as a lighter layer. There is no client-side data fetch.

## Add the API key secret

The collector works without a model. It still finds stories and sources.

To enable extraction:

1. Open the repo on GitHub.
2. Go to Settings → Secrets and variables → Actions.
3. Add a repository secret named `LLM_API_KEY`.
4. Optional repository variables:
   - `LLM_PROVIDER`: `openai`, `anthropic`, or `openai-compatible`
   - `LLM_MODEL`: model name
   - `LLM_BASE_URL`: required for `openai-compatible`

The model request contains only the API key for that provider. It gets no other secrets and no tools. Page text is wrapped as untrusted input.

Also allow the workflow to open PRs: Settings → Actions → General → Workflow permissions → Read and write, and tick “Allow GitHub Actions to create and approve pull requests”.

## Data sources and terms

- Hacker News Algolia API: https://hn.algolia.com/api — public search, no key, 10,000 requests per hour per IP. Used to find stories and comment trees. We store story IDs, titles, and URLs, not full comment dumps.
- HN Firebase API: https://github.com/HackerNews/API — fallback if Algolia fails.
- Y Combinator’s site terms restrict scraping news.ycombinator.com. This project uses the documented APIs instead of scraping the HTML site.
- Primary sources are fetched only to check quotes. The repo stores URLs and short quotes, not copied articles.
- thehackernews.com is not fetched. The collector skips that host.
- SEC EDGAR filings, including Form 8-K Item 1.05, are treated as regulator sources when they appear.

## Local work

```bash
npm ci
npm test
npm run quote-check
npm run build
npm run dev
```

`npm run collect` runs the same collector as the daily Action.

To check published quotes against the live pages:

```bash
npm run quote-check -- --live
```

CI uses the saved source fixtures in `fixtures/` so a later edit on a publisher site does not break the build.

## Cloudflare Pages

The site is static Astro. Host it on Cloudflare Pages, not Vercel.

Build command: `npm run build`  
Output directory: `dist`  
Production branch: `main`

`wrangler.jsonc` sets `pages_build_output_dir` to `./dist`.

Exact setup steps are in the first pull request notes and below.

1. In the Cloudflare dashboard, open Workers & Pages → Create application → continue to Pages → Import an existing Git repository.
2. Connect GitHub and select `sergushkincom/howtheygotin`.
3. Set production branch `main`, framework preset Astro, build command `npm run build`, output directory `dist`.
4. Save and deploy. Confirm the `*.pages.dev` URL works.
5. In the Pages project, open Custom domains → Set up a custom domain → enter `howtheygotin.sergushkin.dev`.
6. Because `sergushkin.dev` is already a Cloudflare zone, approve the CNAME Cloudflare offers. If you add DNS by hand, create `CNAME howtheygotin -> <project>.pages.dev` only after the domain is attached in Pages. A CNAME alone is not enough.
7. Wait until the custom domain shows Active, then open https://howtheygotin.sergushkin.dev.

## License

MIT. Copyright Denys Sergushkin.
