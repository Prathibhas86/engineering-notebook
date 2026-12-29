# The Engineering Notebook

The Engineering Notebook is a static Astro publication with Markdown, MDX and React support. The [roadmap](CONTENT_ROADMAP.md) covers eleven articles in three connected series.

- **JavaScript Under the Hood** covers [closures](src/content/blog/javascript-closures-module-pattern.mdx), [this](src/content/blog/javascript-this-invocation.mdx), [prototypes](src/content/blog/javascript-prototypes.mdx) and [classes](src/content/blog/javascript-classes.mdx).
- **JavaScript Design Patterns** covers [Factory and Prototype](src/content/blog/factory-prototype-patterns.mdx), [Strategy and Facade](src/content/blog/strategy-facade-patterns.mdx) and the [Robot Simulator](src/content/blog/robot-simulator.mdx).
- **JavaScript Runtime and Async Programming** covers the [event loop](src/content/blog/javascript-runtime-event-loop.mdx), [promises](src/content/blog/javascript-promises.mdx), [polling](src/content/blog/javascript-polling.mdx) and [generators](src/content/blog/javascript-iterators-generators.mdx).

The Robot Simulator runs entirely in the browser. The [TypeScript model](src/lib/simulator.ts) handles commands, charge, movement and independent configurations. The [React view](src/components/RobotSimulator.tsx) renders snapshots and maps buttons and keyboard input to commands. Run the [model tests](tests/simulator.test.mjs) with Node.js 24, without React or a browser.

## Local development

Use Node.js 24 and npm 11. From the project root, run the following commands.

```sh
npm ci
npm run dev
```

Open the URL printed by Astro (usually http://localhost:4321/engineering-notebook/). Select Robot Simulator from the Design Patterns reading list. Focus a direction button to use arrow keys or WASD.

Stop the background server with `npm run dev -- stop`.

| Command                        | Purpose                                   |
| ------------------------------ | ----------------------------------------- |
| `node --test tests/*.test.mjs` | Test simulator behavior without a browser |
| `npm run check`                | Check Astro and TypeScript                |
| `npm run lint`                 | Run ESLint                                |
| `npm run format:check`         | Check formatting                          |
| `npm run format`               | Apply Prettier                            |
| `npm run build`                | Generate static HTML in `dist/`           |
| `npm run preview`              | Serve the last build locally              |

## Project structure

- `astro.config.mjs` configures static output, MDX, React and URL settings.
- `src/content.config.ts` defines the blog collection using categories from `src/categories.ts`.
- `src/content/blog/` holds Markdown and MDX files. Copy [the article template](templates/article.mdx) here under a descriptive filename. Replace the date, update the category and set or remove the optional series. Set `draft: true` to exclude a post from the index and generated routes. Drafts default to false. Optional `codepenUrl` accepts the same public Pen URL format as the embed.
- `src/pages/index.astro` links both series in reading order and shows the three latest published entries.
- `src/pages/articles/[...category].astro` builds the index and five category archives. `src/posts.ts` handles publication filtering, sorting and URL helpers.
- `src/components/` contains the shared layout, article list and homepage illustration. `src/styles/site.css` defines both themes.
- `src/pages/about.astro` contains the author introduction.
- `src/pages/blog/[...id].astro` renders each entry at `/blog/<id>/`.
- `tsconfig.json`, `eslint.config.mjs` and `.prettierrc` configure development tools.

## GitHub Pages deployment

The [repository](https://github.com/Prathibhas86/engineering-notebook) targets [The Engineering Notebook](https://prathibhas86.github.io/engineering-notebook/). Astro uses the origin `https://prathibhas86.github.io` and base path `/engineering-notebook/` in every build. Use the `url()` helper in `src/posts.ts` for internal paths without a leading slash.

1. In the repository, open **Settings → Pages → Build and deployment** and select **GitHub Actions** as the source. Make sure Actions is enabled.
2. Run the local checks below. Review the staged files before committing. Keep local credentials, screenshots and build output out of Git.
3. After publication approval, push the reviewed commit to `main`. Every push to that branch starts [the deployment workflow](.github/workflows/deploy.yml).
4. Follow **Actions → Deploy Astro to GitHub Pages**. The official Astro action installs dependencies, builds and uploads the Pages artifact. TypeScript, ESLint and Prettier must pass before the deploy job can publish it. Only the deploy job receives Pages write and OIDC permissions.
5. After deployment, check the homepage, article playground, [RSS](https://prathibhas86.github.io/engineering-notebook/rss.xml) and [sitemap](https://prathibhas86.github.io/engineering-notebook/sitemap.xml). To undo a release, revert the offending commit and push the reviewed revert to `main`.

See [Astro’s GitHub Pages guide](https://docs.astro.build/en/guides/deploy/github/).

## Publishing an article

Follow the [editorial guidelines](EDITORIAL_GUIDELINES.md) for all articles and revisions. Published posts require four to six summary points. See the [V15.1 editorial audit](EDITORIAL_AUDIT.md) for the first eleven articles.

1. Copy [the template](templates/article.mdx) to `src/content/blog/your-slug.mdx`. Keep the filename stable because it determines the permalink.
2. Fill in the metadata and article. Use a valid date and category, and keep `draft: true` during review. Drafts are excluded from routes, lists and feeds, but their source remains visible to repository readers. Keep private notes outside Git.
3. To preview locally, set `draft: false` and run the commands below. Check the page at `/engineering-notebook/blog/your-slug/` on the preview server. Restore draft status if it is not ready. A future date does not delay publication.
4. When approved, commit the article with `draft: false` and follow the deployment steps above.

```sh
node --test tests/*.test.mjs
npm run check
npm run lint
npm run format:check
npm run build
npm run preview
```

## Reading experience

Use level two headings for the collapsible contents list and fenced blocks with language identifiers for syntax highlighting. Reading time estimates 200 words per minute from the summary and source body, including code, rounded up to at least one minute. Clipboard access requires localhost or HTTPS. The theme starts from the device preference and saves manual changes locally when storage is available.

## Dependency audit and limitations

The npm audit on 2026-12-28 reported seven affected packages (five moderate, two high). The high findings affect `domutils` and its dependent `css-select`. The moderate findings affect `css-what`, `svgo`, `astro`, `@astrojs/mdx` and `@astrojs/react`. These counts include transitive impact. Both integrations depend on Astro 7.5.3, which brings in SVGO 4.1.0. SVGO uses css-what 7.0.0 directly and through css-select 6.0.0, which also uses domutils 3.2.2.

- [css-what](https://github.com/advisories/GHSA-4x64-245j-54h4) has selector serialization and nesting issues. Untrusted selectors may alter generated CSS or exhaust the parser stack.
- [domutils](https://github.com/advisories/GHSA-42h4-gpjh-8xhf) has tree traversal issues. Pathological documents can consume excessive CPU or exhaust the stack. Feed processing is unused here.

The practical exposure is primarily during asset processing in development or builds if untrusted SVG or CSS reaches these tools. The site serves prebuilt files, accepts no uploads and uses inline authored SVG. Review third-party assets before building. Recheck with `npm audit` and `npm ls css-what domutils` when upgrading Astro. npm proposed a forced downgrade to Astro 5.15.9, which was left unapplied.

Review MDX and workflow changes as executable code before merging. Embedded Pens load third-party content in the reader’s browser. CodePen can receive request metadata and may block previews. A direct link remains available.

## Embedding a CodePen

In a top-level article under `src/content/blog/`, add this after the MDX frontmatter. Adjust the relative import for nested folders.

```mdx
import CodePen from '../../components/CodePen.astro';

<CodePen
  url="https://codepen.io/psoms86/pen/MWjYqeG"
  title="Interactive JavaScript example by psoms86"
  height={440}
  tabs="js,result"
/>
```

- Use a public HTTPS Pen permalink without query parameters or fragments. The component and optional frontmatter link reject unsupported hosts and paths at build time. The component includes its own link, so omit `codepenUrl` to avoid a duplicate.
- Give each iframe a descriptive, nonempty title. Height defaults to 420 pixels and must be a positive integer.
- Tabs default to `js,result`. Choose `html`, `css`, `js` or `result` alone, or append `,result` to an editor.
- The browser loads the iframe lazily. Theme changes reload the frame and may reset temporary edits. The original link remains available even when a browser or network blocks third-party frames.

## Feed and metadata

The build generates `rss.xml` with published article summaries and `sitemap.xml` with public page URLs. The shared layout adds RSS discovery, canonical URLs, Open Graph and Twitter summary metadata. Articles also include publication time, category and tags.

Canonical and social URLs use the production address even during local preview. The placeholder stays in the repository as a draft and is excluded from both XML files.

## Visible experiment results

Use `useExperimentOutput()` and `ExperimentOutput` from `src/components/ExperimentOutput.tsx` for interactive JavaScript examples. Call `log(label, value)` in the event handler after each operation. It logs the original value to the console and displays its string representation as text in the live HTML log. For objects, choose a meaningful property or a readable snapshot. Pass `entries` and `clear` to the panel. Keep clearing output separate from resetting the experiment.

See `CounterPlayground.tsx` for a running history and `ReceiverPlayground.tsx` for a fresh comparison on each run. Mount the React component with `client:load` in MDX. Keep the original Pen linked alongside the local version.
