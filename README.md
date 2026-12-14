# Claude widgets

Page code for the interactive views that Outcapped's Claude skills draw in chat. Claude's
Visualizer can load scripts from jsDelivr, so a skill only writes out the day's data and
loads the page code from here. That keeps the views fast to draw.

This repo is public on purpose: it holds layout and logic only. Never put data, names,
client details, keys or tokens here.

| File | Used by | Load it from |
|---|---|---|
| `log-my-day.js` | `log-my-day` skill | `https://cdn.jsdelivr.net/gh/Outcapped/claude-widgets@v1.0.0/log-my-day.js` |

## Releasing a change

1. Change the file and test it with a sample page (`window.LMD_DATA = {...}`, then the script).
2. Commit, then tag a new version: `git tag v1.1.0 && git push --tags`.
3. Update the version in the skill's link. A link pinned to a tag never changes, so nothing
   goes live until the skill points at the new tag.

Skills keep a full copy of the page as a fallback, for when jsDelivr can't be reached.
