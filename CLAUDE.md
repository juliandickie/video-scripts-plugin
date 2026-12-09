# Video Scripts - contributor notes

A Claude plugin with one skill, video-scripts. It is listed in this repo's own marketplace and in the outfit and loadout catalogues, which all install it from this repo's main branch. Read this before changing anything.

## Repo map

- `.claude-plugin/plugin.json` and `.claude-plugin/marketplace.json` - the manifest and the single-plugin marketplace. Their versions move together.
- `skills/video-scripts/SKILL.md` - the skill. It points at the eight reference files beside it and at `drawing.html`.
- `skills/video-scripts/ahpra-rules.md` and `qld-real-estate-rules.md` - the rules files. Each opens with a "Not legal advice" notice that gives the dates its sources were checked. Update those dates when you recheck a source. The owner's own rules, stricter than the law, are labelled "Pro Marketing's rule" with a date.
- `tests/drawing.test.mjs` - checks the drawing's script logic, that SKILL.md, types.md and drawing.html agree, that every file the skill links to exists, and that pointers into the AHPRA cosmetic list still land on the right item. It sits outside `skills/`, so the skill file never carries it.

## Run the test

From the repo root:

```bash
node tests/drawing.test.mjs
```

## Release

1. Run the test.
2. Raise `version` in both files under `.claude-plugin/`.
3. Add a dated entry to `CHANGELOG.md`.
4. Commit and push to main. Installs pick up the change only when the version rises.

## Text rules

Australian English. No em dashes or en dashes, straight quotes only, and no colons in headings. Plain language, with paragraphs of no more than six sentences.
