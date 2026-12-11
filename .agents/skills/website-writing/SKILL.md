---
name: website-writing
description: Write and review the Apelora website's own pages — home, product, use cases, compare, pricing, services, training, contact and the documentation home — so every claim matches what the product really does today, at its real evidence level, in plain words. Use before changing any text in src/pages/, src/partials/ or content/docs/_home.html, when a product change lands that the site should mention, or when auditing the site.
---

# Website writing

**Read first:** this repository's `README.md` (build, checks, the facts to keep true), the product repository's `AGENTS.md` (rules 1 and 9), `docs/development/WRITING.md` (the writing standard) and `docs/architecture/current-state.md` (what exists, and how each part was checked). The product repository is `../apelora-fabric`.

## Who reads what

| Page | Reader | The one message |
|---|---|---|
| Home (`src/pages/index.html`) | An evaluator who has never heard of Apelora | What it is, who it is for, how far along it is, and where to go next |
| Product (`product.html`) | An evaluator checking the details | What exists today, how each part was checked, and what is not built yet (the roadmap table) |
| Use cases (`use-cases.html`) | An evaluator matching it to their own problem | For each situation: what you do, what was verified, what is not there yet |
| Compare (`compare.html`) | An evaluator choosing between approaches | When Apelora fits and when something else fits better |
| Pricing, services, training (`pricing.html`, `services.html`, `training.html`) | A buyer | The software is free; services are quoted; what each service covers and does not |
| Contact (`contact.html`) | A buyer or evaluator ready to talk | What to write, what happens next, and which channels work today |
| Documentation home (`content/docs/_home.html`) | An administrator or designer starting work | Which path to follow for their job |

## Rules

| Area | Rule |
|---|---|
| Source of truth | Every product claim must match `current-state.md` on the day you write. If it is not there, it does not go on the site. When current-state changes, the site changes in the same push, not at the next release |
| Status words | Say how far along a feature is in plain words: *lab-tested* (ran on the lab of virtual machines), *checked against a stand-in* (mock or recorded answers), *built, not tried*, *partly built*, *planned*. Use the site's evidence tags (`Real Incus tested`, `Checked in a real browser`, `Checked against stand-ins`, `Not independently audited`) exactly as the existing pages do. A tag says *Real Incus tested* only when current-state says REAL INCUS TESTED for that exact thing |
| Maturity | The product is alpha software (`v0.1.0-alpha.N` pre-releases). It has run on lab virtual machines, not on production servers, and no published release has been installed on a production host. Never call it production-ready, highly available, enterprise-grade or proven. Name the limits that change a reader's decision, such as what does not work in a sector or that OCI modules run only on one architecture |
| No invented facts | No customers, users, testimonials, logos of adopters, uptime figures, benchmarks or dates that current-state does not hold. "Teams use it for…" is a customer claim: write "You can use it for…" |
| Numbers | Counts that change (modules, deployable modules, alert rules, API operations, lab servers, the Incus release) come from `content/facts.json` through `{{fact:name}}`, never typed by hand. Measured times (for example a restart after 144–155 s) are copied from current-state with the conditions they were measured under |
| Own words | Write everything in our own words. Never copy or quote text from another product, vendor or upstream page |
| Other products | Name only what Apelora depends on or integrates with: Incus, PostgreSQL, OVN, and integration standards and tools it really talks to (OpenID Connect, LDAP, Redfish, IPMI, MAAS). Catalog modules may be named where the page lists what deploys. Do not name competing products. The compare page compares Apelora with kinds of platform (a hypervisor platform, a virtualisation suite, a container orchestrator), never named products, and cites no other vendor's documents (rewritten 2026-12-11 with the owner's approval) |
| Sentences | Short sentences with one idea each. No semicolon chains and no nested parentheses. The plain word first, the technical name after it |
| No hype | No *seamless, effortless, revolutionary, blazing, world-class, best-in-class, cutting-edge, next-generation, unlimited, guaranteed, bulletproof, magic*, and no exclamation marks. Say what happens and what it costs |
| Terms | Use the product glossary's words (`docs/guides/glossary.md`, published at `/docs/reference/glossary/`): module, module class, instance, replica, cable, service address, server (not node or host), fencing, sector, audit trail, Apelora Studio (then Studio), Fabric Console. The product is *Apelora Fabric* on first mention and *Apelora* after that, never *Fabric* on its own (it is confused with the Console). A term means one thing on every page |
| Calls to action | One primary button per section. Use the existing labels and links: **Request a demo** (`/contact/?type=demo`), **Request a quote** (`/contact/?type=deployment`, `support`, `training` or `custom`), **Start building** (`/docs/start/what-you-need/`). Every page ends with `{{cta}}` unless it is a legal page, the contact page or a redirect |
| Pricing | No prices are published. The pricing page, the home page's offers and the services page must say the same: the software is free under AGPL-3.0-only, deployment and support are quoted, there is one edition with nothing held back. The service scope and support coverage on `services.html` are proposals until the owner approves them. Change a price, a tier or what a tier includes only on the owner's instruction, on every page at once. The product repository's `COMMERCIAL-LICENSE.md` is a proposal, not an offer |
| Legal pages | Never edit `legal.html`, `terms.html`, `privacy.html`, `cookies.html` or `refunds.html` (served at `legal/`, `terms/`, `privacy/`, `cookies/`, `refunds/`) or `content/site.json` without an explicit request. Report what is wrong in them instead |
| Documentation pages | Pages under `content/docs/` that carry a `source:` line are imported from the product repository by `scripts/import-docs.mjs`. Never edit them here: fix the source in `../apelora-fabric/docs/` and import again. Pages written for the site (`content/docs/start/` without `source:`, `content/docs/_home.html`) are edited here |
| Accessibility | One `h1` per page, then headings in order without skipping a level. Link text says where it goes ("Read the member failure runbook", not "here" or "click"). Every content image has `alt` text that says what it shows, sample data included; decorative images have `alt=""`. Screenshot captions say "Sample data". Tables have `scope` on header cells. Do not convey meaning by colour alone |
| Design | Text and structure changes keep the existing classes, components and layout. New visual elements need their own design review |
| Generated files | `index.html`, `<page>/index.html`, `docs/`, `sitemap.xml` and `404.html` are built by `build.mjs` and committed. Edit `src/` or `content/`, then rebuild; never edit the built files |

## Procedure

1. Pull first: `git pull --rebase`. Another session may be importing documentation.
2. Read the current-state rows for everything you will mention. Note the evidence level and the limits of each.
3. Edit the source in `src/pages/`, `src/partials/` or `content/docs/_home.html`. Keep each page to its one message; move detail to the product page or the docs.
4. Read your text against the rules: status words, glossary terms, no other product names, no hype, short sentences, link text, alt text.
5. Build and check:

   ```sh
   node build.mjs
   npm test
   REPO=../apelora-fabric node scripts/check.mjs
   ```

6. Look at every changed page in a real browser at 390, 1440 and 1728 pixels wide: `python3 -m http.server 4173 --bind 127.0.0.1`, open `http://127.0.0.1:4173/`, and stop the server afterwards. Check that nothing overflows, wraps badly or hides a button.
7. Commit the sources and the built files together, as the user, with a message that says what changed for the reader and why. No AI attribution lines.
8. `git pull --rebase`, then `node build.mjs` again if the rebase brought source changes, then push.

## Acceptance

- Every product claim on a changed page can be traced to a row of `current-state.md`, at the same or a weaker evidence level.
- Nothing says or implies production readiness, customers or results that current-state does not hold; alpha and untested parts are named as such.
- `node build.mjs`, `npm test` and `scripts/check.mjs` pass, and `git diff --exit-code` is clean after a rebuild.
- Changed pages were looked at in a real browser at 390, 1440 and 1728 pixels.
- No imported documentation page and no legal page was edited; problems found in them are reported.
