# Signal Relay — CodinGame SDK feasibility spike

This is an original six-turn, three-lane simulation for noncommercial educational use. This is developer-only; no curriculum IDs, points, student submissions, account endpoints or production packages are changed.

## Game contract

Each turn receives five space-separated integers: current lane, beacon lane, jammer lane, signals already collected, rounds left. Lanes are numbered 0–2. Return exactly one line: `LEFT`, `HOLD`, or `RIGHT`. Moving off the board, hitting a jammer, an invalid command or timeout loses immediately. Reaching at least four signals in six rounds without collision wins. This exercises conditionals, state, arrays and algorithms; eventual student-language adapters should target C#, Python and Java without requiring the game referee to be written in those languages.

## Verification

Requires JDK 17 and Maven. From this directory:
 
- `mvn -B test` — rules tests and a real SDK `SoloGameRunner.simulate()` smoke test asserting win and multiple replay frames.
- `mvn -B test-compile exec:java -Dexec.classpathScope=test -Dexec.mainClass=com.codingame.game.LocalViewer` — local viewer with trusted Java fixture only; review at http://localhost:8888/test.html. Stop after review. Do not expose the local server to students or the internet.

No game art or challenge statements were imported. The geometric viewer is original. The SDK Maven dependency is pinned to 4.6.0 (also used by CodinGame's Winter 2026 repository). The SDK is licensed under CC BY-NC 4.0; see source and attribution in THIRD-PARTY-NOTICES.md. Maven resolves additional dependencies; review their notices and the SDK's viewer dependencies before distribution.

## Security/release boundary

The SDK runner is not a security sandbox. The demo runs ONLY a fixed, trusted developer-written agent; no arbitrary CLI commands, student classes, uploaded executables or public execution API. Future actual student-code execution needs isolated processes per invocation, non-root/read-only confinement, CPU/memory/wall-time and I/O limits, network disabled, no credentials, and trusted referee/grade validation outside student control. Treat replay as formative until the server verifies a hidden assessment and existing grading APIs can award points. A static GitHub Pages site cannot directly run this Java service.

Keep this spike separate from Exercism and production. Review SDK test success and local replay before wiring React. No publication or merge without approval.
