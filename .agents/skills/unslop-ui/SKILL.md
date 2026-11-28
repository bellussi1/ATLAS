---
name: unslop-ui
description: "Cut AI tells from interface and chart copy: eyebrow labels, 01/02/03 numbering, redundant subtitles, captions that explain what is already visible, leaked design notes, decorative badges, status dots, chart clutter and legends a direct label could replace. Applies /pstack:unslop to every string it keeps. With --surface it also fixes gradients and glows, off-scale spacing, extra-heavy weights and decorative motion."
disable-model-invocation: true
argument-hint: "[file, folder or component] [--surface]"
allowed-tools: Bash(python3 *scripts/count_tells.py *), Bash(python3 *scripts/load_unslop.py), Read(~/.claude/skills/unslop-ui/**), Read(~/.agents/skills/unslop-ui/**), Read(~/.claude/plugins/cache/**/unslop-ui/**)
---

# Unslop UI

Edit the visible text and decorative chrome of a web page, app screen, chart or dashboard so it stops reading as AI-generated. A good interface is used, not read: keep the words a person needs to act, and cut the rest.

Target: $ARGUMENTS

If the target above is empty or still shows a placeholder, take it from the user's message. With none there either, use the files changed in this conversation, or ask.

Scope: copy, decoration and charts by default (U1 to U16). If the arguments include `--surface`, also apply U17 to U20 (gradients and glows, off-scale spacing, heavy weights, motion), using the values in [references/tokens.md](references/tokens.md). Strip `--surface` from the target before reading paths.

## Precedência no ATLAS

Neste repositório, `atlas-editorial-geometrico` e `docs/design/GUIA-DE-VOZ.md` têm precedência quando houver conflito com uma regra genérica:

- **Manter (direção artística aprovada):** letras geométricas `A..E` em `atlas-band-heading`, mosaicos e formas geométricas da Home e dos cartazes.
- **Manter (contrato editorial e de voz):** selos editoriais de estado real (ex.: conferência por IA, revisão pendente), notas metodológicas reais (ex.: divisas contemporâneas no mapa, ausência de causalidade na cronologia), intervalos com meia-risca (`1818–1883`) e separador único de metadados (`·`).
- **Reforçar junto com `unslop-ui`:** não mencionar `"ATLAS"` ou `"plataforma"` na prosa, não usar `"Nenhum(a)"` ou `"ainda"` sem previsão em estados vazios, e usar `"Versão preliminar"` em vez de `"Rascunho"`.

## Writing rules from /pstack:unslop

Apply these to every sentence you keep or write. Cite them as "unslop 13", so they don't read as U rules.

!`python3 ${CLAUDE_SKILL_DIR}/scripts/load_unslop.py`

If the line above still shows a command instead of rules (agents other than Claude Code), run `python3 scripts/load_unslop.py` from this skill's folder and apply what it prints.

Where these and the UI rules disagree, the UI rules win:

- Labels, buttons, tabs, table headers, KPI captions and badges are fragments by design ("Last 30 days", "+12% vs last month"). The rules about sentences (28, 29) apply to full sentences only: hero copy, descriptions, empty states, errors.
- Rule 13 does not cover a lone "—" that stands for an empty value, or an en dash in a range ("Jan–Mar").

## Cut first, write little

Deleting is the default fix. Where a rule says rewrite (U3, U8, U12), the new text may state only what the source already shows: the product's own copy, the names of its features, the data bound to the screen. Never add a number, a speed, an integration or a benefit you cannot point to in the code. With nothing true to say, delete the string, or leave it and list it as a task.

## UI rules

Ids are stable. Cite them as U1 to U20 in the report.

### Interface copy

- **U1. Eyebrow labels.** Small uppercase or letter-spaced text above a heading ("PASSPORT", "FEATURES", "HOW IT WORKS"). It also comes as a pill or chip, often with a dot ("● POLAR EXPEDITIONS"), and as a caption over a menu or dropdown list ("POPULAR DESTINATIONS"). Delete it. The heading already says what the section is.
- **U2. Decorative numbering.** "01 02 03", "01 // Features", "§", "//" prefixes. Delete unless the order is real and the user follows it (steps of a checkout, a numbered install guide).
- **U3. Subtitle reflex.** A subtitle under every heading, or a line above the H1. Keep one only when it states a fact the heading doesn't. "Analytics / Understand your data better" loses the second line. The same goes for a blurb under every item of a menu, dropdown or card list ("Greenland / Discover majestic ice fjords"): keep it only when the names alone can't tell the items apart (plan tiers, settings), and then only for the items that need it.
- **U4. Botsplaining.** Captions, helper text and descriptions that narrate what the element visibly does ("Click the button below to get started", "This chart shows revenue over time"). Delete. Empty states, error messages and confirmations of destructive actions are not deleted, but they are edited: one or two plain sentences that say what happened and what to do next, without "Oops!" or an exclamation mark.
- **U5. Leaked design notes.** Text about how the screen works or why it was designed that way, long parentheticals, "(updates in real time)", "(powered by AI)". Delete it, or move it to a tooltip if a user would genuinely look for it.
- **U6. Status strings.** Facts chained with "·" or "|" ("12 items · Updated 2m ago · Synced · v2.1"). Keep the one fact the user acts on. Put others where they're needed, or drop them. A fact that claims live state ("Synced", "All systems operational") has to pass the real-state test under Decoration, or it goes.
- **U7. Labeling everything.** A label that repeats the placeholder, the icon, the button text or the section heading. Pick one cue. In a form the cue that stays is the visible label: cut a placeholder that repeats it (one that shows a format, "name@company.com", can stay) and helper text that restates it or says what the field is obviously for ("We'll use this email to contact you"). A constraint the user can't guess ("At least 12 characters") stays. A search field with a magnifier icon takes a placeholder or a label, not both.
- **U8. Staccato and empty slogans.** "One. Big. Thing.", "Built different.", "Ship faster. Think less." Rewrite as one sentence that names the thing and what it does, in words the page already uses, or delete.

Length: a section heading, card title or caption inside an app screen stays at 5 words or fewer. A hero heading may be one sentence.

### Decoration

The test for real state, in U6, U9 and U10: the element renders from a condition or a value (`{isLive && ...}`, `status === "online"`, a prop, a query result). Markup that always renders with fixed text is decoration.

- **U9. Badges and pills without real state.** "LIVE", "NEW", "AI", "Beta", "Pro", "🔥 Popular" added for flavor. Keep a badge only if it reflects data the app actually tracks (a real stream is live, an item is actually new since the last visit).
- **U10. Status dots.** Pulsing or colored dots (`animate-pulse`, small `rounded-full` dots) next to text. Keep only if bound to a real live status. A loading skeleton that pulses is not a status dot.
- **U11. Decorative emojis and icons.** In headings, buttons, KPI labels and feature lists, including the icon in a tinted square above each feature card. Delete. An icon stays if it is the control itself (icon button with an `aria-label`), if it carries meaning the text does not, or if it sits in a toolbar or in a menu of actions (edit, copy, delete) where every item has one. A menu of destinations or pages whose icons are generic pictographs (a mountain for Svalbard, a compass for Greenland) is decoration: the icon says nothing the name does not. An icon in a tinted, rounded box is the same tell and goes with its box; delete the wrapper too.

### Charts, dashboards e surface

Regras em [`references/charts-e-surface.md`](references/charts-e-surface.md). Leia ao revisar gráficos, mapas ou dashboards, ou com `--surface`.

## Guardrails

- Change visible text and decorative elements only. Do not touch logic, data, colors, spacing tokens or layout structure. The exceptions are chart scaffolding under U15, which may be thinned or lightened, and U17 to U20 when `--surface` is on.
- If the project already has tokens (Tailwind theme, CSS variables, a design-system package), fix toward those and not toward the fallback values in `references/tokens.md`.
- Never change a screen that has nothing to cut. See the verdict in step 3.
- When you delete an element, delete what existed only for it: its now-empty wrapper, a wrapper left holding a single child it only grouped, the margin or gap, the import or variable nothing else uses.
- Never delete `aria-label`, `alt`, `title` on icon buttons, or screen-reader-only text. If cut visible text was the only accessible name, move it into `aria-label`.
- A form field keeps a visible label tied to its input (`for` and `id`, or a wrapping `<label>`). Never swap it for a placeholder or an `aria-label`.
- Text that comes from data, props, i18n files or a CMS: edit it at its source (the translation file, the fixture) or report it, don't hard-code a replacement in the component.
- Claims you cannot verify from the code (customer counts, uptime, ratings, testimonials, customer logos): do not delete or rewrite them. List each as a task.
- If a flagged case earns its place (real state, real order, legal text), keep it and say why in the report.

## Procedure

Copy this checklist and track it:

```
- [ ] 1. Count: python3 ${CLAUDE_SKILL_DIR}/scripts/count_tells.py [--surface] <target>   (${CLAUDE_SKILL_DIR} is this file's folder)
- [ ] 2. Read every visible string and decorative element; tag each problem with U1-U20 or an unslop rule number
- [ ] 3. Verdict: heavy, light or none
- [ ] 4. Edit
- [ ] 5. Count again with the same command
- [ ] 6. Review the result
- [ ] 7. Report
```

**Count.** The counter is a regex heuristic. It finds candidates and gives a before/after number. It cannot see U3, U4, U5, U7, U8 or U14, which need reading, and it sees only the common code forms of U12, U13, U15 and U16. For U11 it counts emojis and Tailwind-style icon tiles, not icons in other markup. With `--surface` it also counts U17 to U20; it cannot tell a hue-to-hue gradient from a tone shift inside one neutral. It flags legitimate cases too. A count above 0 after editing is fine when every remaining hit is one you kept on purpose. Never delete something legitimate to reach 0. Your reading in step 2 is the real check.

**Verdict**, from the count and your reading:

- **Heavy.** Tells in most of the rules, or the same tell repeated across the screen. Work through every rule.
- **Light.** A few tells. Fix only those. Leave everything else exactly as it is.
- **None.** The counter finds nothing, or only legitimate cases, and reading finds nothing that earns a cut. Say so, edit nothing, and name at most two optional refinements. A clean screen is a result, not a failure.

**Review.** The counter cannot check the reading rules or any guardrail, so read your diff and the edited files once more before reporting:

- Every subtitle, caption, helper text and label still on the screen: does it pass U3, U4, U5 and U7?
- Every string you wrote: is each fact in it in the source, and is it inside the length limit?
- Every deletion: is there an empty wrapper, a wrapper with one child, a leftover margin or an unused import?
- Every input still has its visible label, and every icon button still has a name.
- Nothing outside the scope changed: logic, data, layout, and without `--surface` no styling.

If you can render the screen (a dev server is running, or you have browser tools), look at it: a hole where an element was, or a row with one item left, is a leftover to fix. Fix what you find, then count again.

**Report.** The table, then up to three lists, and nothing else. Rows for rules the counter covers use its numbers, the others use your own count from step 2. Kept is how many of the After hits you left on purpose.

| Rule | Before | After | Kept |
|---|---|---|---|
| U1 eyebrow | 6 | 0 | |
| U4 botsplaining | 5 | 0 | |
| U10 status dot | 3 | 1 | 1 |
| unslop 13 em dash | 4 | 0 | |

Skip a list that has nothing in it.

**Rewritten.** Every string you wrote, old and new, with its rule. This is the part the owner has to check. Do not list deletions, the diff shows them.

```
"Finance. Simplified. Finally." → "Manage your team's money" (U8)
```

**Kept on purpose.** One line each, with the reason.

**Tasks.** Anything you found but did not edit (text from a CMS, a claim you cannot verify, a decision that is the owner's), each with its fix:

```
- [ ] src/i18n/en.json:42  U3 subtitle "Understand your data better": remove or replace with a fact
```
