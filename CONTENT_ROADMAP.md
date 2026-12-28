# CodePen inventory and article roadmap

**Article roadmap complete · 28 December 2026**

All seven articles are complete. The public CodePen inventory remains partial because some source pages could not be read.

Ten distinct Pen URLs are known. Only the counter has a verified source snapshot. Its original JavaScript was supplied by the author. No live CodePen source was retrieved. The total number of public Pens is unknown.

## Coverage and access

- The [public Pens listing](https://codepen.io/psoms86/pens/public) returned HTTP 403 from Cloudflare. Titles, pagination, the number of untitled Pens and their URLs could not be inspected.
- The [counter Pen](https://codepen.io/psoms86/pen/MWjYqeG) was inaccessible through the web reader. Its current title and live source could not be compared with the supplied experiment.
- Public searches for the account and Pen URLs yielded no additional attributable experiments. Repeated links in the notebook were grouped by Pen ID.
- The findings below apply only to the supplied source. An unverified topic may still appear elsewhere in the collection. A missing title does not establish that a Pen is untitled.

## Inventory by technical topic

### Closures, encapsulation and object creation

| Pen ID                                            | CodePen title | Working description                      | Source reviewed                                                                                                                                            |
| ------------------------------------------------- | ------------- | ---------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [MWjYqeG](https://codepen.io/psoms86/pen/MWjYqeG) | Unverified    | Private counter using the module pattern | Author-supplied JavaScript preserved in the [original implementation](src/content/blog/javascript-closures-module-pattern.mdx#the-original-implementation) |

Each call to the factory creates a local `privateCounter` and a helper, `changeBy`. The returned methods share the same binding. Two methods update it through the helper and one reads it. The experiment also illustrates what happens when a constructor explicitly returns an object.

### Function invocation and callbacks

The author supplied these four experiments for [part two](src/content/blog/javascript-this-invocation.mdx). All four public pages returned HTTP 403. Titles, source, console output and per-Pen topic assignments remain unverified. The article groups them as a comparison lab. Its local exercises are independent examples.

| Original Pen                                      | Inventory status         |
| ------------------------------------------------- | ------------------------ |
| [abNerYZ](https://codepen.io/psoms86/pen/abNerYZ) | Embedded, source pending |
| [XWpoLOB](https://codepen.io/psoms86/pen/XWpoLOB) | Embedded, source pending |
| [VwKYBRO](https://codepen.io/psoms86/pen/VwKYBRO) | Embedded, source pending |
| [jOqgbbb](https://codepen.io/psoms86/pen/jOqgbbb) | Embedded, source pending |

### Prototype lookup and constructor inheritance

[Part three](src/content/blog/javascript-prototypes.mdx) pairs each of the three Pens’ JavaScript with its HTML output. All three source pages returned HTTP 403. Titles and source remain unverified.

| Original Pen                                      | Focus of the local comparison                        |
| ------------------------------------------------- | ---------------------------------------------------- |
| [MWjYXeM](https://codepen.io/psoms86/pen/MWjYXeM) | Object identity versus prototype delegation          |
| [rNMayEX](https://codepen.io/psoms86/pen/rNMayEX) | Per-instance and shared methods                      |
| [zYKqYjq](https://codepen.io/psoms86/pen/zYKqYjq) | Constructor initialization versus linking prototypes |

### Class fundamentals

[Part four](src/content/blog/javascript-classes.mdx) revisits [Vehicle binding](https://codepen.io/psoms86/pen/VwKYBRO) from part two and [constructor inheritance](https://codepen.io/psoms86/pen/zYKqYjq) from part three. The ninth distinct Pen, [Robot](https://codepen.io/psoms86/pen/gOwOvxB), introduces private fields and inheritance. The design series develops the pattern examples separately. All three Pen pages returned HTTP 403. The local comparisons use independent examples.

### Object creation patterns

[Factory and Prototype](src/content/blog/factory-prototype-patterns.mdx) reuses [Robot Factory](https://codepen.io/psoms86/pen/gOwOvxB) as a Simple Factory for product selection and introduces the [Animal experiment](https://codepen.io/psoms86/pen/XWjJMLr) for copying. Both pages returned HTTP 403. The examples and shared-state correction are independent implementations, without attributing a specific bug to inaccessible source. Count the Robot Pen once across both series.

### Behavior and coordination

[Strategy and Facade](src/content/blog/strategy-facade-patterns.mdx) revisits the original [Robot Pen](https://codepen.io/psoms86/pen/gOwOvxB) as inspiration. The existing creation example illustrates Simple Factory. The interchangeable movement functions and controller trace are new local experiments. The Pen source remains unverified. Count it once in the inventory.

### Integrated Robot case study

[Robot simulator](src/content/blog/robot-simulator.mdx) concludes the design series. The original Robot Pen remains the starting reference. The local TypeScript model and React interface introduce independent robots, cloned configurations, a grid, battery budgets and a command trace. The case study links all six earlier articles and reuses the existing Pen ID.

## Requested JavaScript topics

| Topic                   | Evidence from MWjYqeG                                                                                                                                              | Other Pens |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------- |
| `this`                  | No explicit use. The methods read lexical bindings. The example can serve as a contrast to receiver-dependent methods.                                             | Unknown    |
| Function invocation     | Confirmed. `new c()` invokes the outer function. Inside the methods, `changeBy(1)` and `changeBy(-1)` are plain function calls.                                    | Unknown    |
| `call`, `apply`, `bind` | None of the three appears.                                                                                                                                         | Unknown    |
| Arrow functions         | None. The source uses ordinary function expressions and a declaration.                                                                                             | Unknown    |
| Constructor functions   | Confirmed, with a qualification. The ordinary function is invoked with `new` but returns an explicit object. It does not initialize instance properties on `this`. | Unknown    |
| Classes                 | No class declaration or expression. The class in the article is a separate comparison.                                                                             | Unknown    |
| Event handler binding   | No listener registration or event handler. The React playground belongs to the website.                                                                            | Unknown    |

## Overlap and duplicates

- The article, draft placeholder and README reference the same Pen ID. Count these as one experiment. There is insufficient source to assess duplicates between distinct Pens.
- The existing **Understanding JavaScript Closures Through the Module Pattern** article already covers shared state, independent counters, detached methods, `new c()` versus `c()` and private class fields. Link back to it when discussing factories.
- When more sources are available, compare the call site, receiver, state location and observable result. Group variants that differ only in naming or logging. Preserve a variant when changing the invocation changes the result.

## Two completed series

**JavaScript Under the Hood** explains runtime behavior. **JavaScript Design Patterns** applies that behavior to design decisions. The Robot Simulator ties the two series together and links to all six earlier articles. Both reading lists appear on the homepage.

### JavaScript Under the Hood

| Part | Scope                                                                                                                             | Status and connections                                                                                   |
| ---- | --------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| 1    | [Closures through the module pattern](src/content/blog/javascript-closures-module-pattern.mdx)                                    | Published. Leads to part 2 and the factory examples.                                                     |
| 2    | [Understanding this in JavaScript — From Function Invocation to Arrow Functions](src/content/blog/javascript-this-invocation.mdx) | Published. Consolidates invocation, explicit binding, arrows, timers and handlers. Links back to part 1. |
| 3    | [Prototypal inheritance](src/content/blog/javascript-prototypes.mdx)                                                              | Published. Interactive lookup and shadowing. Related to the design series article on copy rules.         |
| 4    | [Classes and instances](src/content/blog/javascript-classes.mdx)                                                                  | Constructor and class comparison, binding, private state and inheritance.                                |

### JavaScript Design Patterns

| Part | Topic                                                                    | Scope                                                                                                                                   |
| ---- | ------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------- |
| 1    | [Factory and Prototype](src/content/blog/factory-prototype-patterns.mdx) | Simple Factory selection, object delegation and copy rules. Links to all four fundamentals articles.                                    |
| 2    | [Strategy and Facade](src/content/blog/strategy-facade-patterns.mdx)     | Compare conditional movement with runtime strategy selection and trace a separate controller coordinating movement, battery and status. |
| 3    | [Robot simulator](src/content/blog/robot-simulator.mdx)                  | Series finale. Simple Factory, Prototype, Strategy and Facade in one interactive case study.                                            |

## Completing the inventory

An author-provided list of public Pen URLs and titles, plus exported JavaScript keyed by Pen ID, would allow a complete review without accessing blocked pages. Include entries displayed as Untitled and any associated HTML needed to identify event handlers. Record empty JavaScript separately from unavailable source. For each new ID, capture its title, permalink, evidence from the source, topic group, duplicate relationships and proposed outline.
