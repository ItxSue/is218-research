# Flash Tap — Review 4 handoff

## Setup from a fresh checkout (macOS/Linux)

Install Python 3.12, Git, and Node.js 22 (Node is used only for checks). Then:

```sh
git clone --branch A99 https://github.com/ItxSue/is218-research.git
cd is218-research/flash-tap
```

From this folder:

```sh
python3 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
.venv/bin/python app.py
```

Open http://127.0.0.1:5053. Create a local practice account with a username and a password of at least 10 characters. Press Space or Enter on the round button to start, wait for TAP NOW, and press again. Save the result and sign out. Sign in again to see the saved attempt.

Run `.venv/bin/python check_slice.py` for the focused account and storage checks. With Node.js available, run `node check_game.js` for deterministic keyboard, false-start, cue, timing and save-visibility checks. Data is in the ignored instance folder. This is a loopback development app. Set a stable SECRET_KEY outside the process when persistent sessions are wanted.

The server owns user IDs and prevents duplicate saves of a round token. Browser measurements are user-controlled and intended for private practice. Server validation checks numeric bounds. It cannot certify a reaction time as tamper-proof.

Codex implemented and checked the first slice. The peer feedback in issue #1 covers the earlier written controls plan. A current human peer session on the working app is pending.

## Pattern experiment

The app factory pattern lets each focused check create an application with its own temporary database and simulate a new app instance. A module-global app and database path is simpler for startup but makes independent checks share state. Retain create_app(database) because the restart and account-isolation checks use separate stores and instances.

## Integrated Build

See [Review 3 evidence](REVIEW3.md) and the current [Review 4 handoff](REVIEW4.md). Account settings updates the display name and optionally the password after current-password verification. The sign-in username remains unchanged. Sessions expire after 30 minutes of inactivity; expired writes return 401 and require a fresh sign-in. Form and round tokens rotate after an account update. Private responses use Cache-Control: no-store.

This is a local classroom application. GitHub Pages serves the research and portfolio; it cannot run Flask. Use the setup above to run the app. Accounts and results stay in your local instance database. Do not reuse an important password in a classroom demo. Other already-signed-in sessions are not globally revoked by a password change; that is a future improvement.

## Quick reviewer journey

1. Open http://127.0.0.1:5053. Create a synthetic practice account; use no real account password. Account usernames are 3–40 characters; passwords are 10–128.
2. Play a round and save it. The app moves to private history and confirms saving. Record the newest millisecond value.
3. Sign out, sign in again and find that same value. History shows the newest 20 entries, newest first.
4. Open Account settings. Update a display name and password using the current password; username stays the same. Sign out and confirm the new password works and the old one fails.
5. Create a second synthetic account and confirm it does not show the first account's saved history. Do not share credentials in a GitHub issue.
6. Report any confusing step through the [classmate review issue template](https://github.com/ItxSue/is218-research/issues/new?template=classmate-review.md). After a fix, repeat the same task and add your result to the issue. Swap roles with the student.

## Repeat and recover

A finished attempt has separate Save result and Try another round without saving controls. Discarding clears the unsaved value and returns focus to the round button. TAP NOW is also announced in the status region. On Safari, Option-Tab traverses all controls when the browser's default Tab behavior skips buttons.

An expired session returns 401 with sign-in and history links; the rejected request does not save. A repeated/stale round returns 409 and points to history. Inspect existing history before starting a fresh round. Reloading the practice page creates a new active round token, so use a single practice tab. Restarting the server without a stable SECRET_KEY signs sessions out but keeps the SQLite records.

## Automated checks and CI

Run these from the repository root, after installing requirements in flash-tap/.venv:

```sh
flash-tap/.venv/bin/python flash-tap/check_slice.py
node flash-tap/check_game.js
python3 portfolio/check_links.py
```

The [GitHub Actions workflow](../.github/workflows/checks.yml) runs these checks on pushes and pull requests using temporary test databases, without changing the local practice database. Review 4 records link its actual run result. Tests validate server behavior and deterministic UI state; they do not replace a classmate's uncoached review.

Stop the server with Control-C. To return later, run `.venv/bin/python app.py` from flash-tap. To use a different local port, run `PORT=5055 .venv/bin/python app.py` and open that port. No cloud account or external service is needed for the game.
