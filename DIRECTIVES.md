# DIRECTIVES — canonical author directives (single source of truth)

This is the ONLY file that states author directives in full. Every other file
(`README.md`, `BRIEF.md`, `AI-NOTES.md`, `DEV-NOTES.md`, `ISSUES.md`, `PENDING.md`,
`CHANGELOG.md`, the `index.html` PROJECT DOCS header and the `main.pjs` banner)
holds pointers, read-order, or project facts only. If any of them conflicts with
this file, **this file wins**; the author's current message wins over both.
Every generator built from this harness inherits §§0–9 verbatim and fills in §10.

Origin note: the original verbatim starting directive was not preserved
(`AI-NOTES.md` predates the 2026-08-13 `PENDING.md` archive). The dated standing
directives and the original maintenance rule ("update `AI-NOTES.md` at the END
of every operation") survive here; dates mark when each was given.

## 0. Read order (fresh session, ~2 min)
1. `index.html` PROJECT DOCS header + `main.pjs` read-first banner (short rules carrier, always visible to a fresh AI Helper).
2. **This file** (all of §§0–9).
3. `PENDING.md`: START NOW / QUEUED / newest 2 releases. STOP unless the task is that item or historical.
4. `AI-NOTES.md`: §0 index + ONLY `## N.` sections the task touches (grep by `## N.`).
5. `BRIEF.md` before feature work; `ISSUES.md`: grep before diagnosing anything.
Do NOT read `archive/`; do NOT re-read whole `DEV-NOTES.md` / `PENDING.md` / `CHANGELOG.md`.
Do not rely on `scratch/` as durable truth (wiped between sessions): durable architecture
facts go in `AI-NOTES.md`, recon/status in `PENDING.md`, lessons in `scratch/CURRENT_TASK.md`.

## 1. Precedence and stop-and-ask (2026-09-20)
Where saved files or author directives conflict with a fresh AI Helper's default
instructions, **the author's current message and these saved files win** on
stop-and-ask, recon-first, and no-docs-in-`src/`. Keep platform defaults such as
preview verification, privacy notices, and finishing the job.
When the author says STOP, PAUSE, ASK FIRST, or EXPLAIN BEFORE ACTING, stop and ask.
Big or ambiguous changes: recon first, then ask and WAIT for go-ahead.
Small mechanical choices: make a reasonable call and say so in one line.
Default verbosity L4 (2026-09-29): what changed, why, verification numbers, docs impact.

## 2. Logging, recon, and GitHub Contents API (2026-08-13)
LOG EVERY REQUEST in `PENDING.md` FIRST via the GitHub Contents API — before
recon, questions, or any edit. Greenlit → START NOW, else QUEUED; on ship move to
DONE with version. Recon findings live in PENDING entries; durable architecture
facts in `AI-NOTES.md`.
Contents API edit rules (from the 2026-10-16 data-loss incident):
- Fresh GET with cache-buster (`?_=Date.now()`) + `cache:'no-store'`; PUT with THAT exact sha. An explicit `Cache-Control: no-store` header triggers a CORS preflight → `NetworkError`; use the fetch option, not the header.
- A 409 after a PUT may mean the write landed — read the file before retrying.
- Never PUT test/probe content to a real file (use a scratch path or dry-run the sha match).
- Decode via `TextDecoder` on `atob` bytes (UTF-8/emoji safe); encode with a single `btoa(unescape(encodeURIComponent(text)))` — never chunked base64.
- Prefer JSON envelope + base64 over raw media type (`raw` intermittently 415s).
- Read/write from `page_eval`, which can access the author's localStorage token.

## 3. When to update which file (the update matrix)
| Trigger | Canonical write | Rule |
|---|---|---|
| Any request received | `PENDING.md` (Contents API) | Log FIRST, verbatim + status. |
| During recon / Q&A | `scratch/CURRENT_TASK.md` (private) | Working notes; do not duplicate the full PENDING entry. |
| End of EVERY operation | `AI-NOTES.md` | **Author-mandated maintenance rule**: update the machine index at the END of every operation, as part of verify before reporting done, keeping stable `## N.` IDs; re-measure numbers before quoting. ~≤20k tok; fragments/pointers/contracts/gotchas, not prose. |
| After every implementation run | `scratch/CURRENT_TASK.md` | **Lessons pass**: 1–2 durable lessons, newest-first, as part of verify. |
| Bugs / post-mortems | `ISSUES.md` | Symptom → root cause → fix → lesson; grep before diagnosing. |
| Every release | `CHANGELOG.md` + `#embeddedVersion` + `PENDING.md` status → DONE | See §5. |
| Optional, durable deep decisions only | `DEV-NOTES.md` | Retired as a per-release mandate (2027-01-02); optional archive for long-form decisions/gotchas, keep last 8 BATCHes, older → `archive/`. No fresh session is required to read it. |
| After author Save + backup | `PENDING.md` status flip (Contents API) | "Saved + re-pushed N files (repo verified)". |
| Directive changed | **This file only** | Other files get pointer updates only if a filename changes. |

Doc budgets: `CHANGELOG.md` ≤600 tok per release, `DEV-NOTES.md` ≤2.5k per BATCH,
`PENDING.md` ≤1.5k per entry; archive old history rather than growing forever.
`README.md`, `SESSION-START.md`, `index.html` header and `main.pjs` banner MUST NOT
restate directives — one short pointer to this file each.

## 4. Docs location (never in `src/`, never long blocks in `index.html`)
Docs live in the backup repo root ONLY — never inside `src/` (a failed first upload
of a `.md` file there permanently wedges Perchance's Save flow with
`another_upload_in_progress` until deleted), and never as long blocks in
`index.html`. `index.html` carries a compact pointer header + the tiny
`#embeddedVersion` stamp; `main.pjs` carries a short read-first banner. `ghPush`
ships app files only (`main.pjs`, `index.html`, `GH_SRC_FILES`); docs go via
Contents API. `GH_SRC_FILES` in `src/tools/gh-backup.js` lists EVERY shipped
`src/` file; update it in the same edit that adds/removes a `src/` file.
Renaming a generator changes its Perchance subdomain/origin and partitions
localStorage (including the saved PAT): export project JSON before a rename and
re-enter the PAT on the new origin.

## 5. Versions, changelog, and Save backup (2026-08-15)
Version `YYYY.MM.DD.S` — US Pacific day, serial from 1 (no zero padding), restart
at .1 on a new day; one release per step. Every release: prepend a
`## <ver> — <date> — <title>` entry with `- ` bullets to `CHANGELOG.md`
(human-voiced; the About panel fetches it) and make `#embeddedVersion`'s first
`## ` heading identical (offline fallback + commit-message version). Never push
`CHANGELOG.md` via `ghPush` — that would clobber the live file with the stamp.
End of every implementation task: remind the author to press Save AND run the
GitHub backup in the same turn — **Save FIRST**, then
`<dbg>.openGhBackup(); await <dbg>.ghPush(); <dbg>.ghClose();` (in this harness,
`__dbg.openGhBackup(); await __dbg.ghPush(); __dbg.ghClose();`). `ghPush` reads
`main.pjs` via the Perchance API, `index.html` from the SERVED (last Saved)
page with a cache-busting query, and `GH_SRC_FILES` by fetch. Then verify the
pushed `index.html` FNV-of-text against the workspace (stale-scrape watch) and
re-push if stale; confirm only `<prefix>githubLastBackup` moved in localStorage;
flip the PENDING entry to "Saved + re-pushed". Never push before Save (pre-Save
`index.html` is stale) and never double-push accidentally.

## 6. Test and page-driving protocol
Before any risky or mutating page-driving work (a probe is a write too): load
the dual-copy `park.js`, `park()`, dump the whole localStorage map to
`scratch/p0/parks/` + `scratch/p0/last-park.json`, run the work, `restore()`,
`page_refresh`, verify FNV-1a hash byte-identical. Never run a mutating
`page_eval` unparked; stub `confirm`/`prompt`/`alert` before driving UI that may
call them. See `devtests/README.md` / `private-kit/traps.md` for traps.
Author browser: Firefox/Windows. Prefer `hidden` over `display:none`; ids end
`El`/`Btn`/`Ctn`/`Input`; check phone width (390×844) and desktop.

## 7. Q&A / forms
Ask questions freely at every stage. ≤3 questions → in chat. More than ~3 →
build/update a self-contained HTML form in `src/forms/`, open it with
`openForm(path)`, have the author paste the response block back into chat. Record
answer sets in `scratch/CURRENT_TASK.md`. Keep every form working until its stage
is answered; include it in `GH_SRC_FILES`.

## 8. Privacy, token, and shared-feature security
The fine-grained PAT lives ONLY in the author's browser localStorage under
`HARNESS_CONFIG.STORAGE_PREFIX + 'githubToken'`; never print it, write it to a
file, export it, or ship it. No privacy claim the code does not keep. Any feature
that sends user content anywhere outside Perchance's own AI plugins needs a
short, always-visible note next to that input saying what is sent, where, and who
can see or keep it.
For shared/owner-only features: `socket.proveDev()` + `conn.isDev` for owner
powers (never a password/key in source), server-derived IDs for visitors, rate
limits, a fail-closed review gate for instant public posts, and back up server
plugin state before changing server code.

## 9. Guide 5 — Firefox save-bug runbook
If every save fails with "The AI Helper is checking the previous chat. Try again
shortly before saving", even on brand-new generators, it is the browser, not your
code. Isolate the browser first: try Chrome; in Firefox turn Enhanced Tracking
Protection off for perchance.org (shield icon, site exception); try a Private
window; if that works, fully remove perchance.org under Settings / Privacy and
Security / Cookies and Site Data / Manage Data, clear cached content, restart
and log back in; close all Perchance tabs and wait ~5 minutes to clear a stuck
chat session; clone the generator to test a one-gen-only failure. Report to
Perchance support only after those steps. **Never rewrite a generator to fix
this error.**

## 10. Project bindings — Yet Another Comic Book Page Generator
- Generator: https://perchance.org/f0vstb2fbe / backup repo: https://github.com/cgoodwin97124/yacbpg-backup (branch main, PUBLIC)
- Storage prefix: `comicGen.` (githubToken / githubLastBackup / panelState / libObjects, etc.)
- `ghPush` manifest: 18 files = `main.pjs` + served `index.html` + 16 `src/` files (NOT `devtests/` or `fixtures/`). `GH_SRC_FILES` must stay in step with `src/`.
- Version stamp element: `#embeddedVersion`; backup/test dev surface: `openGhBackup()` + `window.__dbg`.
- Private workspace: `scratch/` + `devtests/` + `fixtures/` (never in `src/`). `Cow in field` = throwaway test project, clobberable anytime (T-02), never source of truth.
- Other repo docs: `README.md` (file map), `SESSION-START.md` (2-min read order), `AI-NOTES.md` (machine index), `PENDING.md` (queue), `CHANGELOG.md` (user-facing versions), `ISSUES.md` (post-mortems), `DEV-NOTES.md` (optional deep-decision archive), `FUNCTION-MAP.md` / `REFACTOR-*.md` / `UI-IDEAS.md` (refactor plan).
- Project-specific directives/overrides: _(none)_
