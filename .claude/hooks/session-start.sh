#!/bin/sh
cd "$CLAUDE_PROJECT_DIR" || exit 0

branch=$(git rev-parse --abbrev-ref HEAD 2>/dev/null)
counts=$(git rev-list --left-right --count origin/master...HEAD 2>/dev/null)
behind=${counts%%	*}
ahead=${counts##*	}
dirty=$(git status --porcelain | grep -v '^?? .playwright-mcp/' | head -8)
unmerged=$(git for-each-ref --format='%(refname:short)' refs/heads \
	| while read -r name; do
		[ "$name" = master ] && continue
		n=$(git rev-list --count "origin/master..$name" 2>/dev/null)
		[ "${n:-0}" -gt 0 ] && echo "$name (+$n vs origin/master)"
	done)

state="Git state (from last fetch): branch=$branch, behind origin/master=${behind:-?}, ahead=${ahead:-?}."
[ -n "$dirty" ] && state="$state Uncommitted files: $(echo "$dirty" | tr '\n' ';')."
[ -n "$unmerged" ] && state="$state Local branches with commits not on origin/master: $(echo "$unmerged" | tr '\n' ',')."

rules="Dev workflow for this repo, follow it exactly. 1) Report the git state above to the user before starting work, and run git fetch origin first. 2) New work branches from origin/master, never from another feature branch. If the work depends on an unmerged branch, stop and ask whether to merge that branch first or stack on purpose. 3) One feature per branch and one PR into master; do not mix unrelated files in a commit and stage explicit paths only. 4) Before feature work invoke superpowers:using-superpowers and superpowers:brainstorming. 5) Verify before calling work done: pnpm exec tsc --noEmit, pnpm check, pnpm check-messages, and exercise UI in the browser. 6) Commit or push to master only when the user says so. 7) Docs and product decisions (PRODUCT.md) are their own commit."

jq -n --arg ctx "$rules $state" \
	'{hookSpecificOutput: {hookEventName: "SessionStart", additionalContext: $ctx}}'
