# Thrive Weekly Update — Run Guide (for Dre)

How to run the Trello weekly update task **on your own machine**, using the
on-device hub that lets you push to Trello, edit the weekly update drafts, and
review the per-branch email drafts before anything goes out.

---

## Why this runs on your device (not in the cloud chat)

The chat assistant runs in a sandboxed cloud container. It has the `SKILL.md`
instructions, but it does **not** have:

- the real `Thrive-Weekly-Updates-Local` folder,
- your saved Trello credentials, or
- a browser to open the review hub.

So `run-weekly.sh` has to run **locally**, where those three things live. The
steps below do exactly that.

---

## What you need once (first-time setup)

1. **The local folder** — `Thrive-Weekly-Updates-Local` somewhere you can find
   it (e.g. `~/Thrive-Weekly-Updates-Local`).
2. **Trello credentials** — an API key and token saved so the script can push.
   Store them in the folder's `.env` file (never commit this file):
   ```
   TRELLO_API_KEY=your_key_here
   TRELLO_TOKEN=your_token_here
   TRELLO_BOARD_ID=your_board_id_here
   ```
   Get the key/token from https://trello.com/app-key (the token link is on that
   same page). If you already ran this before, these are likely set — skip.
3. **A browser** — any default browser; the hub opens as a local review app.

> If any of these are missing, the run will stop and tell you which one. Fix
> that one item and re-run.

---

## Running the weekly update

1. Open a terminal (Terminal on Mac, or your usual shell).
2. `cd` into the folder:
   ```bash
   cd ~/Thrive-Weekly-Updates-Local
   ```
   (Use wherever the folder actually lives if it's not your home directory.)
3. Start the run:
   ```bash
   bash run-weekly.sh
   ```

The script gathers this week's data and then opens the **on-device hub** in your
browser. Nothing is sent yet — the hub is your review-and-approve stop.

---

## Using the hub (the three things it lets you do)

The hub opens as a local page in your browser. It has three sections:

### 1. Weekly update draft edits
The generated weekly update is shown in an editable panel. Read it, fix wording,
add or remove items. Your edits here are what get pushed — so this is the place
to make the update read the way you want.

### 2. Email drafts — one per branch
Each branch gets its own email draft, listed separately so you can review them
branch by branch. Open each one, check that the branch-specific details are
right, and edit inline. A draft only counts as ready once you've reviewed it;
nothing emails automatically without your go-ahead.

### 3. Push to Trello
When the weekly update reads right, use **Push to Trello** in the hub. This is
the only action that writes to the board — it uses the credentials from your
`.env`. You'll see a confirmation for each card created/updated. If the push
fails, it's almost always a credential or board-ID issue in `.env`.

**Recommended order:** edit the weekly update → review every branch email →
push to Trello last.

---

## If something goes wrong

| Symptom | Fix |
|---|---|
| "folder not found" / wrong path | Make sure you `cd`'d into the real `Thrive-Weekly-Updates-Local` folder. |
| Trello push fails / 401 | Check `TRELLO_API_KEY`, `TRELLO_TOKEN`, `TRELLO_BOARD_ID` in `.env`. |
| Hub doesn't open in browser | Copy the `http://localhost:...` URL the script prints and open it manually. |
| A branch email looks wrong | Edit it in the hub before sending; drafts don't send on their own. |

---

## Quick reference

```bash
cd ~/Thrive-Weekly-Updates-Local   # go to the local folder
bash run-weekly.sh                 # generate + open the review hub
# then in the browser hub:
#   1) edit the weekly update
#   2) review each branch's email draft
#   3) Push to Trello
```

That's the whole loop. The hub keeps you in control of every push and every
email — the script only prepares the drafts; you approve and send.
