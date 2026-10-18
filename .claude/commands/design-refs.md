---
description: Use Mobbin and Refero to fetch reference design for a UI element or screen
argument-hint: <what to design, e.g. "sponsor credit in the page footer">
---

Fetch reference design for: $ARGUMENTS

1. Read `PRODUCT.md` and `DESIGN.md` so the search matches the product (minimal, Apple feel, Italian copy, "Arancio tram" accent).
2. Run all searches in one message, both tools, with the same `task_intent` (`output_destination: code`):
   - Mobbin `search_screens` with `platform: ios`, and `search_sections` for website parts (footers, headers). One screen or pattern per query, no style words like "modern" or "clean".
   - Refero `refero_search_screens` for `ios` and for `web`. Use `refero_search_styles` only if the question is visual direction.
3. Look at the returned images. Drop results that are off-target (big multi-column footers when the ask is a one-line credit, dark themes, marketing pages).
4. Report at most 5 references, best first. For each: app or site, link (`mobbin_url` or `ReferoURL`), and one line on what to borrow (placement, size, weight, spacing, copy).
5. End with 2 or 3 concrete options for this product, a recommendation first. Do not build anything: Leo picks, then the normal brainstorm, spec, plan flow applies.

Show every Mobbin `ai_usage_notice` word for word if one is returned.
