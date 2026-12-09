# Video Scripts

A free Claude plugin that helps a professional or service business plan, write and check short talking-to-camera videos that bring enquiries. It suits reels, TikToks, YouTube Shorts and 30 to 90 second clips for a health practice, a law firm, a trade or an agency.

It works in four steps:

1. It builds a brief about the business once, so every later video starts from it.
2. It picks one of five video types, matched to how ready the viewer is, from someone who hasn't noticed the problem yet to someone about to book.
3. It writes the script with three openings to test, scores each part on a drawing, and suggests changes.
4. It writes the filming brief, so the video is easy to shoot on a phone.

It also writes videos for a booking page, appointment reminders or a Google Business Profile, outlines one-to-one sales videos, and plans a month of videos or a launch.

## Rules for two professions

For Australian registered health practitioners, it checks each script against AHPRA's advertising rules. These include the 2025 rules for higher risk non-surgical cosmetic procedures and the TGA's rules on prescription-only medicines. For Queensland real estate agents, it checks Queensland's advertising rules.

These checks are research, not legal advice. Each rules file says when its sources were last checked. Ask a lawyer or your indemnity insurer about a borderline video.

## Install

Install it from one place only. Installing it from two places gives you two copies.

### On claude.ai, in the Claude desktop app or on your phone

Set it up once on a computer. It then works in every Claude app on the same account.

1. In Claude, open Settings, then Capabilities, and turn on "Code execution and file creation".
2. Open Plugins in the sidebar. If the sidebar shows Customize instead, open Customize, then Plugins.
3. Select Add, then Add marketplace.
4. Type `juliandickie/video-scripts-plugin` and add it.
5. Find Video Scripts in the list and add it.

On a Team or Enterprise plan, your organisation's Owner may need to turn on skills and code execution first. To get updates, open the marketplace and select Check for updates, or turn on Sync automatically. If you also use Claude Code and sign in with the same account, the plugin appears there too.

### In Claude Code

1. Start Claude Code.
2. Type `/plugin marketplace add juliandickie/video-scripts-plugin` and press Return.
3. Type `/plugin install video-scripts@video-scripts-plugin` and press Return.
4. Start a new session.

Video Scripts is also listed in the [outfit](https://github.com/juliandickie/outfit) and [loadout](https://github.com/juliandickie/ai-loadout) catalogues. If you already use one of them, install it from there instead, with `/plugin install video-scripts@outfit` or `/plugin install video-scripts@loadout`.

A marketplace you add yourself in Claude Code does not update on its own. Turn on auto-update under `/plugin`, then Marketplaces, or run `claude plugin update video-scripts@video-scripts-plugin` now and then (end it with `@outfit` or `@loadout` if you installed from there).

### As a skill file

If you can't add a marketplace, build a `video-scripts.skill` file as "For maintainers" shows below. In Claude, open Plugins, select Add, then Upload skill (or Upload plugin), and add the file. In Claude Code, run `unzip video-scripts.skill -d ~/.claude/skills` instead, then start a new session. An uploaded file never updates, so upload a new one after each release.

## Using it

Type "Help me write a video script" in a chat, or paste a script and ask Claude to check it. In Claude Code, `/video-scripts:video-scripts` starts it by name.

## For maintainers

Run the test from the repository root:

```bash
node tests/drawing.test.mjs
```

Build the skill file:

```bash
cd skills && zip -r ../video-scripts.skill video-scripts -x '*.DS_Store'
```

With each release, raise `version` in both files under `.claude-plugin/` and add a line to [CHANGELOG.md](CHANGELOG.md). Installs only pick up a change when the version rises.

## Credits

The Method video type uses Kane Kallaway's five-part structure and bridge picture, from his free Professional Script Structure skill, with a proof part added. The text, rules and drawing were written fresh for this plugin.

## Author

Julian Dickie, Pro Marketing - [github.com/juliandickie](https://github.com/juliandickie)

## Licence

MIT. See [LICENSE](LICENSE). Section 133 of the Health Practitioner Regulation National Law, quoted in `skills/video-scripts/ahpra-rules.md`, is Queensland legislation under its own CC BY 4.0 licence.
