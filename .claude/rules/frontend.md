---
paths:
  - "src/routes/**"
  - "src/components/**"
---

# Frontend

## Components

- **Every element adds information** a neighbour doesn't already show. Cut numbers, captions or icons that restate something next to them.
- **Semantic HTML**: `<ul>/<li>` for lists, `<header>`/`<footer>` for a container's chrome, `<time>` for times. Not `<div>` soup.
- A clickable thing with no `href` is a `<button>` (styled as a link if needed). Navigation is a real `<a href>` or router `<Link>`, never `onClick={() => navigate(...)}`.
- **Domain decisions don't live in JSX.** Whether a show has started, how cinemas are ranked or whether a title is shouting are decided in the server fn or a pure helper. JSX renders what it's handed.
- Extract a component only for a distinct state (empty, error, notice) or a reused pattern. Otherwise inline it. The same goes for a helper or hook used at exactly one site, unless its name carries a reusable concept.
- A reusable UI piece carries no domain knowledge and is named for what it is, not where it's used.
- Render collections with `list.map((item) => <Item key={item.id} … />)`. No `items={[…]}` config props.
- Use `variant` only for style or density differences with the same children. If the children diverge, make two components.
- Keep a component under about 500 lines. Each `{/* section */}` block is a candidate for extraction.

## State and effects

- If a prop seeds local state, pass it as the `useState(initial)` initializer. Don't copy it in with a `useEffect`.
- No `useCallback`/`useMemo` without a measured reason.
- No defensive ceremony: no dedupe refs, remount detection or "in case it fires twice" guards. Before adding a `useRef` defence, check that the scenario can actually happen.
- Routing concerns (search params, navigation) stay in route files. Child components receive resolved values or callbacks as props and don't import router hooks.

## Data from the server

- The server fn returns facts, and the page decides presentation. Don't duplicate data inside one response shape. Derive it (`flatMap`) instead.
- A calculation over one source's data (counts, ordering, buckets) belongs at the source or in a pure function next to it, not in a component re-shaping the data.

## Tailwind and shadcn

- Components in `src/components/ui/` are this repo's own shadcn copies and may be edited. Prefer adding them with `pnpm dlx shadcn@latest add` over hand-rolling.
- Check that an unfamiliar or custom utility actually emits CSS. Tailwind silently ignores unknown classes.
- With `cn()`/tailwind-merge, overriding a responsive class needs the same breakpoint (`sm:max-w-lg` → `sm:max-w-none`).
- A divider that is the edge of an element is a `border-*` on it. For repeated rows, use `divide-y` or `last:border-none`, not a separator sibling between mapped items.
- Stay in one neutral palette. Text and feedback colours (error, notice) meet WCAG AA contrast.

## UX states

- A failure is always visible. A broken cinema shows its error state, and the rest of the page still renders.
- An informational note sits below the thing it explains, not above it.
- When fixing layout or spacing, remove only the offending space. Never delete copy as part of a visual fix.
- For unexplained scroll space or click interception, inspect the live DOM and computed styles before grepping CSS.
