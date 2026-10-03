# Code style

## Comments

- **Default to zero comments.** A comment earns its slot only when a competent developer is confused without it: a non-obvious **why** that a clearer name, smaller function or extracted constant can't carry. Author reasoning belongs in the commit message.
- **No history.** Describe current behaviour, never how it got there: no "previously", "used to", "now handles", "new". Only exception: a historical fact that is the reason a current constraint exists, and names that constraint.
- **Delete process narration on sight**, including when editing nearby: diff narration (`// add null check`), restating the identifier (`// fetch the page` over `fetchHtml()`), section scaffolding (`// --- parsing ---`), defensive hedging (`// in case this fires twice`).
- **No comment longer than 2 lines.** This covers `//`, `/* */` and JSDoc. One exception: the JSDoc above an adapter export (and the header of `title.ts`) may run longer. It documents the external site's markup or the title formats the regexes depend on, and it lives with the code because it changes with it.
- A ≤2-line comment is justified for an invariant or workaround that must travel with the code (`// keep before X, Y depends on it`), or for an intentional oddity a reviewer would otherwise "fix".
- Design rationale states the constraint, never the alternatives you rejected or the mock you copied it from.

## Types

- **No `as` casts without asking**: `x as T`, `as unknown as T`, `<T>x`. Narrow with a type guard, a discriminated union, or fix the upstream type. If approved, add a one-line comment naming the runtime invariant that makes it safe.
- Label or lookup maps keyed by a union use `satisfies Record<Union, V>`, so a new union member fails the build.
- Type a nested element by indexing its parent (`ListingSnapshot["films"][number]`) instead of declaring a parallel type that can drift.

## Constants

- **Numbers are `SCREAMING_SNAKE_CASE`**: thresholds, limits, durations (`TTL_MS`, `MAX_CONCURRENCY`). This includes an object whose values are all numbers.
- **Everything else is camelCase**: arrays, sets, lookup maps, regex lists, string scalars (`cinemas`, `monthNames`, `versionPatterns`, `programmeUrl`). Being a closed set or module-level earns no ALL_CAPS exception.
- Derived types are PascalCase singular: `type Month = (typeof months)[number]`.

## Nullish values

- Use `x == null`, not `!x`, when `0` or `""` are valid values.
- **Never assign `undefined`.** Omit the key with a conditional spread: `...(x != null && { key: x })`, not `key: x ?? undefined` or `key: cond ? x : undefined`. An `undefined`-valued key still shows up in `in`/`Object.keys` and overwrites a value when spread-merged.

## Naming

- **No single-letter names**, including `.map`/`.filter`/`.reduce` callbacks. Name the element for what it is (`film`, `cinema`, `match`, `row`). A reduce accumulator is `acc`.
- **Name data for what it is, never for the UI that renders it.** No `card`, `badge`, `row`, `tile`, `banner`, `page` and so on in a data, type or field name (`notice`, not `alertText`). The renderer is the part most likely to change.

## Collections

- Grouping or tallying by key uses `reduce` with a `Map` accumulator, not a `for` loop mutating an outer `Map`.

## Refactoring

- When you extract something shared, grep for and replace **every** occurrence. Two copies of a pattern are worse than none.
- Before threading a new parameter through a call chain, check whether an object already passed along carries it.
