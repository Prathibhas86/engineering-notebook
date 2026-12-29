# CodePen inventory and article roadmap

**Two series complete, third series in progress · 28 December 2026**

Seven articles are published across the first two series. The public CodePen inventory remains partial because some source pages could not be read.

Sixteen distinct Pen URLs are known. Only the counter has a verified source snapshot. Its original JavaScript was supplied by the author. No live CodePen source was retrieved. The total number of public Pens is unknown.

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

## JavaScript Runtime and Async Programming

**Series 3 · Four published · Series complete · Pen source review pending**

The [article on this](src/content/blog/javascript-this-invocation.mdx#predict-the-callback-output) already compares regular and arrow timer callbacks. The [closures article](src/content/blog/javascript-closures-module-pattern.mdx#where-to-use-this-pattern) mentions retaining a debounce timer ID. Build on those examples to explain scheduling, coordination, cancellation and demand-driven execution. Keep the examples in a browser context and label any host-specific behavior.

### Experiment mapping

All six public pages returned HTTP 403 from Cloudflare on 28 December 2026. No matching JavaScript was found in the repository. The author subsequently identified the two V12 experiments and confirmed visible HTML output. The author also confirmed three updated V13 Pens and the enhanced three-yield generator Pen for V14. Source and rendered results remain independently unverified. The order of the links carries no topic information.

| Original experiment                               | Source status                                 | Primary article     |
| ------------------------------------------------- | --------------------------------------------- | ------------------- |
| [mdRZpRQ](https://codepen.io/psoms86/pen/mdRZpRQ) | Author · Nested Promise All                   | V12 · Server groups |
| [oNBrGwr](https://codepen.io/psoms86/pen/oNBrGwr) | Author · Promise All for Map                  | V12 · Products      |
| [poRmoeM](https://codepen.io/psoms86/pen/poRmoeM) | Author · Three-yield generator                | V14                 |
| [ZEeeaGy](https://codepen.io/psoms86/pen/ZEeeaGy) | Author · Polling Widget React                 | V13                 |
| [poeeLPw](https://codepen.io/psoms86/pen/poeeLPw) | Author · Auto Register Event with setInterval | V13                 |
| [ZEeLXXL](https://codepen.io/psoms86/pen/ZEeLXXL) | Author · Grid Table from Fetch                | V13                 |

Once the JavaScript is supplied, compare each Pen's predicted and observed output. Assign it by the question it answers. A timer used to illustrate log order belongs in part 1, while a timer used to repeat requests belongs in part 3. Cross-link secondary concepts and consolidate duplicates. Record any inaccurate comment or assumption alongside the exact expression, observed result and a separately labeled correction.

### Coverage and technical review

The gaps below refer to the seven articles published before V11. The accuracy checks are questions for source review. No error has been attributed to any Pen.

#### 1. [Understanding the JavaScript Runtime — Execution Contexts, Call Stack and Event Loop](src/content/blog/javascript-runtime-event-loop.mdx)

V11 published. The six new examples are deterministic browser traces, independent of the unverified Pens. The [trace model](src/lib/event-loop.ts) and [React player](src/components/EventLoopSimulator.tsx) cover synchronous calls, nested calls, zero-delay timers, promise reactions, nested microtasks and async resumption. See [automated tests](tests/event-loop.test.mjs).

- **Question:** Why can a callback scheduled first print last?
- **Coverage gap:** Trace nested calls and returns, lexical environments, the call stack, browser tasks, microtask checkpoints and rendering opportunities. Revisit the timer example with a promise reaction added.
- **Accuracy checks:** Separate lexical nesting from the dynamic call stack. Check whether any explanation assumes a single FIFO queue, a guaranteed paint after every task or immediate execution of a zero-delay timer. Include a microtask that queues another microtask during the same checkpoint.
- **Visualization:** Step through a short script with synchronized stack, pending timers, runnable tasks, microtasks and output. Ask readers to predict the next log. Distinguish guaranteed order from browser-dependent timing.
- **References:** [Execution model](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Execution_model) and [microtask guide](https://developer.mozilla.org/en-US/docs/Web/API/HTML_DOM_API/Microtask_guide).

#### 2. V12 · [Understanding JavaScript Promises — From Async/Await to Concurrent Execution](src/content/blog/javascript-promises.mdx)

The two updated Pens use JavaScript and Result tabs. Historical reconstructions are separate from the embeds. The local labs model adoption, product schedules, premature group resolution, flat and nested results and all four combinators.

- **Question:** When do two independent requests start, and when can the UI use their results?
- **Coverage gap:** Promise settlement, chaining and returned values, rejection propagation, awaiting dependencies, starting independent work together, and choosing between `Promise.all` and `Promise.allSettled`.
- **Accuracy checks:** A promise executor runs synchronously. Awaiting an already fulfilled promise still defers the continuation. Check for claims that `Promise.all` starts work, guarantees parallel CPU execution or cancels siblings after rejection. Contrast result order with completion order.
- **Visualization:** Compare sequential awaits and concurrent starts on a timeline. Let readers change simulated durations and reject one operation. Show start times, settlement order, the aggregate result and any work still running.
- **References:** [await](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/await) and [Promise.all](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/all).

#### 3. V13 · [Beyond Async/Await — Timers, Polling, Subscriptions and Request Cancellation](src/content/blog/javascript-polling.mdx)

Three updated Pens use JavaScript and Result tabs. Independent local examples cover subscription cleanup, polling schedules, cancellation, latest-request-wins and bounded retries. Detailed debouncing and throttling belong in Frontend Performance.

- **Question:** What happens when a request takes longer than the polling interval?
- **Coverage gap:** Compare fixed intervals with scheduling the next timeout after settlement. Cover overlapping requests, stale responses, bounded retries, backoff, cancellation and cleanup when a view closes.
- **Accuracy checks:** Verify that the interval callback does not assume the previous promise has settled. An outer synchronous `try/catch` around timer registration cannot catch a later callback exception. Handle promise rejection where the work is awaited. Clearing a timer leaves in-flight work running unless it is separately cancelled. Guard against rescheduling after Stop.
- **Visualization:** Compare timed polls with Stop and Unsubscribe. Simulate abort, failures and stale results separately. Trace fixed jitter samples in a retry planner.
- **References:** [Interval scheduling](https://developer.mozilla.org/en-US/docs/Web/API/Window/setInterval) and [AbortController](https://developer.mozilla.org/en-US/docs/Web/API/AbortController).

#### 4. V14 · [Understanding JavaScript Iterators and Generators — Controlling When Work Runs](src/content/blog/javascript-iterators-generators.mdx)

Series finale. The original Pen uses JavaScript and Result tabs. The independent native generator stepper, bounded integer sample, eager and lazy work comparison and simulated async pagination share visible HTML output.

- **Question:** How can a consumer request just one more result and stop early?
- **Coverage:** Distinguish iterable and iterator protocols, `Symbol.iterator`, `next()`, `value`, `done`, generator suspension, `yield`, completion and early cleanup. Connect async generators and `for await...of` to paginated requests.
- **Accuracy checks:** Calling a generator function creates an iterator. Its body starts on the first advance. Check for confusion between yielded values and the final return value, automatically restarting an exhausted iterator, or assuming a synchronous generator is asynchronous. Check cleanup when iteration ends early.
- **Visualization:** Step through a generator with Next, Return and Restart. Show the suspended line, local state and each result object. Compare with a paginated async generator that requests the next page only when needed.
- **References:** [Iterators and generators](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Iterators_and_generators) and [for await...of](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/for-await...of).

For future demonstrations, reuse the notebook's prediction exercises and visible HTML output. Provide keyboard controls and a text trace alongside each diagram. Label simulated timing explicitly.

## Completing the inventory

An author-provided list of public Pen URLs and titles, plus exported JavaScript keyed by Pen ID, would allow a complete review without accessing blocked pages. Include entries displayed as Untitled and any associated HTML needed to identify event handlers. Record empty JavaScript separately from unavailable source. For each new ID, capture its title, permalink, evidence from the source, topic group, duplicate relationships and proposed outline.
