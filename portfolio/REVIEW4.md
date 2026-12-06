# Review 4 — Portfolio Improve and Hand Off

Checkpoint: https://itxsue.github.io/is218-research/portfolio/#improve-and-hand-off

## Site and source

- [Portfolio](https://itxsue.github.io/is218-research/portfolio/)
- [Résumé](https://itxsue.github.io/is218-research/portfolio/resume.html)
- [Own GitHub](https://github.com/ItxSue)
- [Own LinkedIn](https://www.linkedin.com/in/suman-kanda/)
- [Portfolio source](https://github.com/ItxSue/is218-research/tree/A99/portfolio)
- [Flash Tap app setup and current evidence](../flash-tap/REVIEW4.md)
- [Automated local-link check](check_links.py)
- [CI runs](https://github.com/ItxSue/is218-research/actions/workflows/checks.yml)

## Reader and useful change · December 6, 2026

The reader is a technical internship reviewer who needs to identify the student's work and its evidence without coaching. The continuous case-study presentation remains the default; a grid option preserves the same content. The existing responsive rule uses one column below 650 px.

Agent inspection found that Bench & Bolt linked only its repository and plan, so a reader had to search for the actual intake work. Added a prominent My group contribution navigation link and a stable section anchor, plus source links beside the contribution explanation. The verified source points to app.py's intake route, the queue template and the validation/persistence check at commit b1eb756. Added separate Flash Tap case-study navigation and its current handoff. This is an agent-identified navigation improvement, not a finding attributed to a classmate.

The group case study says the student selected staff intake and used Codex to prepare the plan and implementation. It specifies the current validated intake and persisted queue. It keeps the teammate's reported status/navigation work separate from the verified implementation; no newer remote commit was present when checked December 6. The private repository still requires existing access. No private source was copied into the public portfolio.

Flash Tap now records the current code, replay, history/recovery fixes, passing CI and the student-relayed positive gameplay feedback. That gameplay feedback does not establish a portfolio review. Résumé, own profiles and both case studies remain linked. Full career reflection stays in Canvas.

## Checks and reproduction

From the repository root, run `python3 portfolio/check_links.py`. On December 6, all 26 local file and fragment links passed after the new contribution anchors and checkpoint were added. `git diff --check` passed. The automated workflow also runs this link check along with the application suites.

The résumé was opened in Safari on December 6 at the student's request and the correct résumé content was visible. Earlier November 29 verification opened the live résumé, own GitHub and LinkedIn links, exercised the portfolio's skip link and keyboard layout toggle, and reviewed its desktop rendering. No new phone check is claimed. The student later relayed the portfolio navigation feedback recorded below. The student asked to view the résumé, so it was left visible while file updates continued.

Preview locally from the repository root with `python3 -m http.server 5054 --bind 127.0.0.1`, then open http://127.0.0.1:5054/portfolio/. This static site needs no build or application credentials. The Flash Tap and group Python apps use their separate setup instructions; GitHub Pages cannot execute Flask.

## Portfolio feedback relayed by the student · December 6

Reviewer task: without coaching, find the résumé, Flash Tap code and the exact part prepared for Bench & Bolt. Describe what is implemented versus reported or planned. Report the precise confusing step, expected and actual result in a [portfolio issue](https://github.com/ItxSue/is218-research/issues/new?template=portfolio-review.md). Respond with a useful change, link its commit, ask the reviewer to repeat the same task, record their actual result, and swap roles.

After being asked to have the partner find the résumé, Flash Tap code and Bench & Bolt contribution, the student reported: “my partner said nothing is confusing and everything was easy to find.” This records positive portfolio navigation feedback relayed by the student, separately from gameplay feedback. No specific confusing step or requested correction was reported. No peer-authored GitHub issue, role swap or repeat-task result was supplied. The navigation changes above were prepared during agent review before this feedback; they are not attributed to a peer-reported problem. Earlier issue #1 records feedback on written plans and a case-study example. A new issue → fix → retest cycle is not claimed.

## AI help and limits

Codex helped draft, implement and check these changes at Suman's request. CI and source/link checks verify software and references, not human understanding. Positive navigation feedback is recorded. A peer-authored issue, a change responding to a specific peer finding, role swap and peer retest remain undocumented. Group status transitions and teammate implementation remain unverified. Use the same checkpoint for the final demo and update the group case study when verified work is available.
