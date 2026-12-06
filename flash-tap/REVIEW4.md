# Review 4 — Improve and Hand Off

Checkpoint: https://itxsue.github.io/is218-research/creative.html#improve-and-hand-off

## App, code and handoff

- [Setup, commands and reviewer journey](README.md)
- [Source](https://github.com/ItxSue/is218-research/tree/A99/flash-tap)
- [Account and data checks](check_slice.py)
- [Keyboard, timing and replay checks](check_game.js)
- [Continuous integration runs](https://github.com/ItxSue/is218-research/actions/workflows/checks.yml)
- [Earlier written-plan feedback](https://github.com/ItxSue/is218-research/issues/1)

The game runs locally at http://127.0.0.1:5053 after following the README. GitHub Pages hosts the research record. A reviewer on another computer needs their own checkout and local server; their localhost is not the student's server. Use synthetic accounts. No passwords belong in public issues.

## Improvements identified during agent verification · December 6, 2026

Before: after finishing an attempt, the round button stayed on the measured number and did nothing when activated again; replay without saving required a reload. The ready cue changed the button text but left the live status reading “Wait for TAP NOW.” A save returned to the game without a confirmation; expired/stale writes had generic error pages.

After: a separate “Try another round without saving” control clears the unsaved measurement, resets the state and color, hides the save form and returns focus to Start round. The status now announces TAP NOW. Saving redirects to #history, confirms saving and focuses the history heading. Errors retain the 400/401/409/422 status but explain the outcome and link to sign-in, private history and practice.

These are Codex's observed findings and fixes, not classmate feedback. The classmate's issue and repeat-task result remain to be recorded.

## Checks actually run

December 6 local account/data suite: passed signup, signin, signout, wrong passwords, display-name/password updates, invalid settings, old-password rejection, isolated history and forged owner input, expired session, duplicate-save rejection, hashing and restart persistence. New assertions verify history redirects, save confirmation, duplicate recovery instructions and expired-session recovery without extra saved data.

December 6 deterministic JavaScript suite: passed Enter and Space, held-key protection, false-start cancellation, live ready cue, timing, save visibility, discard/reset, focus return and a second completed round. The script under test is extracted from the actual game template.

December 6 site check: all 20 local links and fragments resolved. Git diff whitespace check passed.

December 6 Safari: signed into the existing synthetic account, completed a 7297 ms attempt, navigated to retry with Option-Tab and discarded it. Confirmed Start round regained focus and controls reset. Completed a second 5652 ms attempt with Space, saved with the keyboard and saw the confirmation and 5652 ms at the top of history; focus moved to the history heading. After sign-out and a new sign-in, Safari showed the same 5652 ms result. Automation delays mean these are interface checks, not human reaction benchmarks.

CI is configured to run the same three suites on push and pull request, with read-only permissions and temporary account-test databases. Hosted run [47703258577](https://github.com/ItxSue/is218-research/actions/runs/47703258577) completed successfully for implementation commit [bdf0489](https://github.com/ItxSue/is218-research/commit/bdf0489c60d63c9a257f5db002392480fb055bac). The [Pages deployment](https://github.com/ItxSue/is218-research/actions/runs/47703256458) also succeeded. These are observed hosted results, not a claim based only on workflow configuration.

## Actual classmate feedback — reported December 6

The student reported that a classmate played the app and said it was good. This records positive gameplay feedback relayed by the student. No specific problem, peer-authored issue, account/privacy task observations, role swap or repeat-task outcome was supplied. It is not recorded as a completed issue → fix → retest cycle. Earlier issue #1 concerns written controls and case-study explanations.

Task: sign in, play and save a result, sign out and back in, locate the same result, check account updates and a second account's private history. Reviewer reports the exact confusing step, expected and actual behavior. Student and reviewer swap roles. Record their issue, link the resulting code change, ask the reviewer to repeat the same task, and record their actual retest. The [issue template](https://github.com/ItxSue/is218-research/issues/new?template=classmate-review.md) provides the fields.

## Pattern and AI assistance

Retained create_app(database) rather than a module-global app so tests use isolated temporary stores and can reopen the same store to verify persistence. The round's four states remain one small event handler; adding a state-class hierarchy would obscure this short workflow. Tests cover transitions and explicit replay reset. Codex implemented the changes and ran the recorded checks at Suman's request; it cannot stand in for the required classmate.

## Limits and next steps

Detailed classmate task observations, an issue, a meaningful response to their finding and their retest remain pending; positive gameplay feedback has been reported. A physical-phone run is not claimed. App uses a loopback development server, client-supplied practice timing and local SQLite. Other already-signed-in sessions are not globally revoked by password change. Final demo can reuse the same checkpoint and show account access, replay, saved history after return, settings, tests and actual peer evidence once available.
