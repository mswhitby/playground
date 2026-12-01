# Signal Relay — CodinGame SDK feasibility spike

This is an original six-turn, three-lane simulation for noncommercial educational use. This is developer-only; no curriculum IDs, points, student submissions, account endpoints or production packages are changed.

## Game contract

Each turn receives five space-separated integers: current lane, beacon lane, jammer lane, signals already collected, rounds left. Lanes are numbered 0–2. Return exactly one line: `LEFT`, `HOLD`, or `RIGHT`. Moving off the board, hitting a jammer, an invalid command or timeout loses immediately. Reaching at least four signals in six rounds without collision wins. This exercises conditionals, state, arrays and algorithms; eventual student-language adapters should target C#, Python and Java without requiring the game referee to be written in those languages.

## C# learner adapter (developer preview)

The shared `csharp/Protocol/AgentHost.cs` reads one turn line at a time, validates the five integers, calls a solution method and flushes exactly one legal action on stdout. It does not duplicate the game rules: the original Java referee remains authoritative for movement, collisions, signals, scoring and replay.

- `csharp/LearnerStarter/Bot.cs`: original, intentionally incomplete starter. Students would implement only the `ChooseMove(int lane, int beacon, int jammer, int collected, int roundsLeft)` method. Its placeholder HOLD is not a solution.
- `csharp/TrustedRelayAgent/Bot.cs`: fixed developer fixture used only in experimental CI, not a hidden grading key or shipped curriculum.
- Both projects explicitly compile only the shared host and their own Bot.cs; no arbitrary files, paths or commands are accepted by the Java launcher. The starter is compiled/tested on fixed public inputs, not run against real student submissions.
- .NET 10 matches the existing Game Programming course checker. This is a console protocol, not a UnityEngine script, so it teaches transferable decision logic and can later use the same referee with Python or Java.

## Verification

Requires JDK 17 and Maven; C# checks additionally require .NET 10 and Python 3. From this directory:
 
- `mvn -B test` — Java rules tests and trusted Java SDK smoke test; C# SDK tests are opt-in so existing Java-only developer checks still work.
- To enable C# checks:
  ```sh
  dotnet build csharp/TrustedRelayAgent/TrustedRelayAgent.csproj -c Release -o target/csharp-agent
  dotnet build csharp/LearnerStarter/LearnerStarter.csproj -c Release -o target/csharp-starter
  python3 csharp/verify-protocol.py
  mvn -B -DsignalRelay.csharp=true test
  ```
  The protocol tests exhaust valid turn inputs, malformed inputs, EOF, and the learner placeholder. Two separate SDK tests exercise a real external C# process with a winning and a losing board; neither outcome is inferred by duplicating the referee.
- Compile and generate the actual system classpath: `mvn -B test-compile org.apache.maven.plugins:maven-dependency-plugin:3.8.1:build-classpath -Dmdep.outputFile=target/classpath.txt`. Launch with `java -cp "target/test-classes:target/classes:$(cat target/classpath.txt)" com.codingame.game.LocalViewer` (macOS/Linux; Windows uses semicolon classpath separators). Append the exact flag `--trusted-csharp` after the class name to run the fixed C# executable instead of the Java demo. Review at http://localhost:8888/test.html. The upstream renderer binds to all interfaces and contains authoring endpoints, so run **only in an isolated developer environment**, never as a student-facing service. Stop after review. 
- Browser CI runs the original SDK developer page and the fixed external C# agent, checks its agent name and exact recorded commands, intercepts all external browser requests, fulfills the exact upstream CDN script URLs using SHA-256-verified bytes, substitutes system fonts and uses an original local placeholder avatar. Its assertions inspect actual canvas screenshot pixels before and after playback, verify no uncaught browser errors, ensure the replay advanced, and save screenshots plus a verification report as a CI artifact. The SDK downloads still need internet access during CI dependency preparation; this is not a self-hosted production asset bundle.

No game art or challenge statements were imported. The geometric viewer is original. The SDK Maven dependency is pinned to 4.6.0 (also used by CodinGame's Winter 2026 repository). The SDK is licensed under CC BY-NC 4.0; see source and attribution in THIRD-PARTY-NOTICES.md. Maven resolves additional dependencies; review their notices and the SDK's viewer dependencies before distribution.

## Security/release boundary

The SDK runner is not a security sandbox. The demo runs ONLY fixed, trusted developer-written agents (Java or C#); the C# launcher uses one fixed command and DLL path. No arbitrary CLI commands, student classes, uploaded executables or public execution API. The separate .NET process is not isolation from host files, environment, or network. Future actual student-code execution needs isolated processes per invocation, non-root/read-only confinement, CPU/memory/wall-time and I/O limits, network disabled, no credentials, and trusted referee/grade validation outside student control. Treat replay as formative until the server verifies a hidden assessment and existing grading APIs can award points. A static GitHub Pages site cannot directly run this Java service.

Keep this spike separate from Exercism and production. Review SDK test success and local replay before wiring React. No publication or merge without approval.
