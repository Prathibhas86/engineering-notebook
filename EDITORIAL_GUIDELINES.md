# Editorial guidelines for The Engineering Notebook

Use these standards for every new article and every revision. Start with the [authoring template](templates/article.mdx). Keep the parts that serve the reader.

## Voice and evidence

Write as you would explain an experiment to another engineer. Open with a concrete problem, a surprising result or a decision the reader faces. Give the expected output, explain why it happens and show where the explanation stops applying.

Prefer short sentences and concise paragraphs. Use familiar technical terms consistently. Cut generic introductions, promotional adjectives, filler and conclusions that merely repeat the opening. Keep qualifications that affect correctness, even when they take another sentence.

Avoid em dashes in authored prose, including titles, summaries, descriptions and captions. Use a comma, a separate sentence or a short hyphen where grammar calls for one. Preserve punctuation in quotations, code, literal output and technical syntax.

Use the author's original experiments and observations when supported by the source. Never invent anecdotes, professional experience, measured results or performance improvements. Distinguish observed output, predicted output and simulated timing. Name the environment when behavior depends on it.

## Original experiments and sources

Keep original Pens and attribution intact. Identify local extensions, historical reconstructions and corrected examples before the reader encounters them. If source or output is unavailable, say what was verified and avoid inferring implementation details. Link to the original experiment and primary references near the relevant claim or in a short references section.

Check earlier articles before explaining a concept again. Link to the exact section where possible. Keep the one or two sentences needed to understand the current example without leaving the page. Preserve established URLs and heading anchors.

## Reading path

Add four to six complete, specific takeaways to the frontmatter `summary`. The shared layout renders the 60-second summary immediately below the tags. State the mechanism, practical consequence and an important boundary or failure case. The summary should stand alone without previewing a list of topics.

Use level two headings for the main questions in the collapsible contents list. Use level three sparingly for local detail. Prefer paragraphs to lists unless order or comparison matters. Reserve bold text for a decision, a key distinction or a control name. A closing takeaway should offer a diagnostic question, test or rule the reader can use.

For each interactive lab, add a short label to the optional `experiments` map and wrap the lab in a focusable target with the same stable ID. Use unique IDs starting with `try-`. Keep instructions and expected results in the article as well.

```yaml
experiments:
  try-counter: Counter playground
```

```mdx
<div id="try-counter" tabindex="-1">
  <CounterPlayground client:load />
</div>
```

Use the established series name and a distinct publication timestamp. The page finds the previous and next published articles within that series in chronological order. Keep the description specific for search results and sharing.

## Review before publication

Read the page at a narrow width and on desktop in both themes. Check keyboard focus, experiment links, outputs, copy controls and navigation at series boundaries. Compare runnable examples with native behavior. Verify the CodePen settings and fallback links separately from external availability.

Follow the [project checks](README.md#publishing-an-article). Verify the built page, canonical URL, social metadata, RSS and sitemap. Evaluate edits by clarity and technical accuracy. Word counts and reading estimates are diagnostics, never reduction targets.
