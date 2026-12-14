# Claude widgets

Page code for the interactive views that Outcapped's Claude skills draw in chat. Claude's
Visualizer can load scripts from jsDelivr, so a skill only writes out the day's data and
loads the page code from here. That keeps the views fast to draw.

This repo is public on purpose: it holds layout and logic only. Never put data, names,
client details, keys or tokens here.

| File | Used by | Loaded from |
|---|---|---|
| `log-my-day.js` | `log-my-day` skill, in its `assets/widget.html` | jsDelivr, pinned to a commit, with an `integrity` hash |

## How a skill loads a file

The skill's `assets/widget.html` loads the file pinned to one commit, never a branch or tag,
and checks it against its fingerprint, so a changed copy never runs:

```html
<script src="https://cdn.jsdelivr.net/gh/Outcapped/claude-widgets@<commit>/log-my-day.js"
        integrity="sha384-<hash>" crossorigin="anonymous"></script>
```

Each skill also keeps a full copy of the page, `assets/draft.html`, as a fallback for when
jsDelivr can't be reached or the check fails.

## Releasing a change

1. Change the file in a pull request. Test it with a sample page (`window.LMD_DATA = {...}`,
   then the script).
2. Merge, then note the merge commit's full ID.
3. Work out the new fingerprint:
   `echo "sha384-$(openssl dgst -sha384 -binary log-my-day.js | openssl base64 -A)"`
4. In the skill, update the commit and the `integrity` value in `assets/widget.html`.
   `assets/draft.html` has the same code written out in full: make the same change there so
   the fallback matches. Then release the skill as usual (version bump and pull request in
   `Outcapped/claude-plugins`).
5. Check it loads: `curl -sI https://cdn.jsdelivr.net/gh/Outcapped/claude-widgets@<commit>/log-my-day.js`
   returns 200, and the draft view shows in the Claude app.

Nothing goes live until the skill points at the new commit, so a change here can't break
anyone's view on its own.
