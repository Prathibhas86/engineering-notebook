# Editorial audit, V15.1

Compared the eleven published articles at commit `53fadd6` with the local V15.1 production build. The [editorial guidelines](EDITORIAL_GUIDELINES.md) apply to future revisions and new articles.

## What changed

The summary follows each article's tags. Its four or five takeaways explain the central mechanism and a practical consequence. The adjacent experiment links go directly to the local controls. The collapsible contents list shows main sections only. Existing subsection anchors remain available for deep links. Previous and next links follow publication order within each series.

| Article                                                                          | Words before | Words after | Minutes before | Minutes after | Em dashes removed | Summary points added |
| -------------------------------------------------------------------------------- | -----------: | ----------: | -------------: | ------------: | ----------------: | -------------------: |
| [Closures](src/content/blog/javascript-closures-module-pattern.mdx)              |          732 |         677 |              5 |             5 |                 0 |                    4 |
| [this](src/content/blog/javascript-this-invocation.mdx)                          |          926 |         887 |              7 |             7 |                 1 |                    5 |
| [Prototypes](src/content/blog/javascript-prototypes.mdx)                         |          979 |       1,012 |              7 |             7 |                 1 |                    5 |
| [Classes](src/content/blog/javascript-classes.mdx)                               |        1,018 |       1,027 |              8 |             8 |                 1 |                    5 |
| [Factory and Prototype](src/content/blog/factory-prototype-patterns.mdx)         |        1,201 |       1,125 |              9 |             9 |                 1 |                    5 |
| [Strategy and Facade](src/content/blog/strategy-facade-patterns.mdx)             |        1,270 |       1,230 |              9 |             9 |                 1 |                    4 |
| [Robot simulator](src/content/blog/robot-simulator.mdx)                          |        1,452 |       1,428 |             10 |            10 |                 1 |                    5 |
| [Runtime and event loop](src/content/blog/javascript-runtime-event-loop.mdx)     |        1,345 |       1,323 |              8 |             8 |                 1 |                    5 |
| [Promises](src/content/blog/javascript-promises.mdx)                             |        1,104 |       1,100 |              8 |             8 |                 3 |                    5 |
| [Polling](src/content/blog/javascript-polling.mdx)                               |        1,288 |       1,302 |              9 |             9 |                 1 |                    5 |
| [Iterators and generators](src/content/blog/javascript-iterators-generators.mdx) |        1,125 |       1,148 |              8 |             8 |                 1 |                    5 |
| **Total**                                                                        |   **12,440** |  **12,259** |         **88** |        **88** |            **12** |               **53** |

### Counting method

Word counts use rendered article text in the title, section headings, paragraphs, list items, table cells and prediction questions. They include inline code and the new summary points. They exclude navigation, tags, metadata, the summary label, jump links, fenced code, diagrams and interactive widgets. Each comparison uses the same word boundaries, keeping internal hyphens, apostrophes and periods together.

Minutes come from the actual page metadata in each build. The site estimates 200 whitespace-separated source words per minute including code, rounded up. The revised estimate also includes the summary. Reading the summaries alone is optional. The added context increased some word counts without changing the rounded estimates. There was no reduction quota.

Ten title separators and two authored iframe titles in the promises article accounted for the twelve em dashes. Body paragraphs already contained none. No quoted material, technical syntax or original Pen source was edited.

## Editorial decisions and checks

| Article                  | Material consolidated or linked                                                                                                           | Technical review and regression result                                                           |
| ------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| Closures                 | Combined the private-state problem and reset explanation. Linked constructor mechanics to Classes.                                        | Passed. Independent counters, shared bindings within a counter and reset behavior.               |
| this                     | Linked lexical scope to Closures and combined detached-call guidance with the receiver comparison.                                        | Passed. Strict and non-strict calls, module context, binding, predictions and receiver lab.      |
| Prototypes               | Shortened the lookup walkthrough. Linked method receivers and class inheritance to their own articles.                                    | Passed. Own and inherited lookup, shadowing, deletion and method sharing.                        |
| Classes                  | Combined the missing-method question with its symptom. Linked detached receivers and private closure state.                               | Passed. Method enumerability, constructor comparison, callback binding and battery validation.   |
| Factory and Prototype    | Removed the repeat of both opening questions. Reduced the closing recap to a mutation test.                                               | Passed. Simple Factory classification, distinct instances and independent versus shared tags.    |
| Strategy and Facade      | Reduced the creation recap to a factory link. Replaced a repeated rule with a keyboard shortcut test for the controller.                  | Passed. Movement switching preserves position and the controller coordinates battery and status. |
| Robot simulator          | Removed duplicate simulator directions and condensed the closing pattern recap into a clone test.                                         | Passed. Clone isolation, movement boundaries, occupancy, charge, reset and diagrams.             |
| Runtime and event loop   | Combined simulator instructions, shortened the await trace and linked error handling to Promises.                                         | Passed. Six traces compared with Chrome, including timer eligibility and nested microtasks.      |
| Promises                 | Linked parallelism and polling details to adjacent articles. Kept the historical wrapper and group failures separate from corrected Pens. | Passed. Input ordering, combinator edge cases, premature group settlement and pool limits.       |
| Polling                  | Shortened the effect setup and stale-render explanation. Linked captured values to Closures.                                              | Passed. Timer cleanup, unsubscribe, abort, stale response guards and retry bounds.               |
| Iterators and generators | Combined the three-yield walkthrough with its result sequence and removed the series recap.                                               | Passed. First input ignored, suspension, completion, early termination and async pagination.     |

## Verification scope

- All eleven URLs, descriptions, canonical links, heading anchors, fenced code blocks, prediction exercises, React component calls and external references were preserved. Titles changed in the page and sharing metadata together.
- Checked all 21 keyboard-accessible experiment targets, 16 within-series navigation links, contextual fragments, RSS, sitemap and draft exclusion. The production build contains 19 pages.
- Chrome regression checks used 320, 390 and 1440 pixel widths, light and dark themes, and keyboard controls. Automated accessibility checks reported no host-page violations. These checks do not cover every assistive technology.
- All 32 automated tests passed. Astro and TypeScript reported no errors or warnings. The existing class conversion hint concerns a deliberately traditional constructor. ESLint and Prettier passed.
- All 21 CodePen iframe configurations matched the baseline, including repeated references. CodePen returned HTTP 403 to automated requests. External source and result panels could not be independently verified. Local experiments were tested separately.
