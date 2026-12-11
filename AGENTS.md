# Agent Guidelines For VANTAGE

Follow the canonical organization rules in `BigBrainDevBros/.github` (`template.md` and `check.md`).

## Core Invariants

- **Single-File Zero-Build Architecture**: `index.html` is a standalone, self-contained procedural 3D FPS. Do not introduce build steps, external bundlers, or required runtime CDNs.
- **Authorship Preservation**: Preserve HilbertQiu's original authorship, credits (`credits.md`), and teammate attribution on all changes.
- **Commit And Naming Rules**: Use `type: word1 word2 word3` commits, lowercase paths (`CNAME`, `AGENTS.md`, `.github/CODEOWNERS`, `.github/ISSUE_TEMPLATE/` exempt), Title Case headings, and zero emojis.

## Local Verification Commands

```bash
python3 scripts/check-repository.py
node scripts/smoke-test.mjs
```
