# Review 3 — Integrated Build · November 29, 2026

Checkpoint: https://itxsue.github.io/is218-research/creative.html#integrated-build

## Changed and why

Connected account access, practice, server-saved private history, and settings. Existing SQLite databases migrate with a display_name column, initialized from username. Current-password verification prevents an unattended signed-in form from changing account details without knowing the password. The server determines ownership from the session, ignoring submitted user IDs. Each result has a unique round token. Password and form-token updates preserve existing history. A 30-minute inactivity limit bounds session access.

## Reproduce the observed checks

From flash-tap, run `python check_slice.py` with the documented dependencies. Passed on November 29:

- Alice saved 245 ms; repeating the identical request returned 409 and left one row.
- A negative result returned 422 without saving.
- Bob saw no Alice result. A submitted user_id=1 still saved Bob's 580 ms under Bob's session. Alice did not see 580 ms.
- A new app instance using the same SQLite database retrieved Alice's 245 ms after sign-in.
- Wrong current password, empty display name and short new password returned 400 without applying changes.
- Changing display name to Alice Practice and password succeeded. Old password then failed; new password signed in.
- Advancing the signed-cookie clock by 1900 seconds rejected the save with 401 and redirected private page/settings access to sign-in. No extra result was stored. This is a simulated expired-cookie test, not a claim that we waited 30 minutes.
- Password hashes differed from plain text.

`node check_game.js` passed deterministic Enter activation, early-response cancellation, TAP NOW, 245 ms timing and save visibility. Retained the simple state variable for this small sequence; each transition is covered by the focused check.

## Observed Safari session

Signed in to the existing synthetic local account review_demo. Existing 10835 ms history remained. A too-early Return produced “Too soon.” Space started the next round, the text changed to TAP NOW, and Space completed the round. Option-Tab moved to Save result and Return saved 4366 ms. Safari's default keyboard navigation skips some controls with ordinary Tab, so Option-Tab was used. The new result appeared above the old one. These automation timings are not human performance evidence. Account settings rendered all labeled fields.

## Experiment outcome, explanation and limits

The application-factory design permits independent temporary stores and a new instance against the same store, whereas a module-global path would share test state. Retained the factory; the restart check demonstrates the benefit. The display favors one action, text states and private history instead of social ranking because browser timing is affected by input and device latency and can be altered by the client.

Codex authored the implementation and ran these checks at Suman's request. Earlier human feedback verified the written controls explanation. Current human review of the integrated app remains pending. The server runs locally; this submission does not claim a hosted Flask deployment. Global session revocation after password change and a physical-phone app run remain future work.

## Bring to class

Ask a classmate to sign in with a synthetic account, save one practice attempt, sign out and return to locate that result. Ask them to explain which data another account can access; swap roles. Record their actual observation and any resulting change.
