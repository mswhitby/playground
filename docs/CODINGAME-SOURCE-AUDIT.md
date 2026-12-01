# CodinGame source audit — 2026-12-01

**Purpose:** identify legally reusable, locally runnable infrastructure and possible educational challenge resources without copying proprietary website content. Initial discovery scanned 26 repositories returned by GitHub searches in `CodinGame` (game, challenge) and `CodinGameCommunity` (all returned results). This is not a complete catalog of every CodinGame puzzle or third-party community repository. Default branches were read via GitHub. For each repository attempted to fetch root LICENSE, LICENSE.txt, LICENSE.md, COPYING, LICENCE and LICENCE.md (stopping when a license was found); also read README.md and pom.xml where available. A missing root license or inaccessible README is not proof of absence of every permission grant; classify conservatively as reference-only until terms are confirmed.

**Findings:** 3 actual repository licenses confirmed (1 CC BY-NC 4.0, 2 MIT); 2 asset repository README notices (mostly CC0 with exceptions); 21 unconfirmed. No puzzle statements, graphics, test cases or referee implementations were imported. MIT template and SDK have different licenses. SDK prepared separately as a dependency, not relicensed. Third-party assets and transitive SDK packages require individual review before redistribution. See [SDK license](https://github.com/CodinGame/codingame-game-engine/blob/master/LICENSE.txt), [Creative Commons BY-NC](https://creativecommons.org/licenses/by-nc/4.0/), [GitHub default licensing guidance](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-a-repository/licensing-a-repository), and [CodinGame contest rules](https://www.codingame.com/rules). The noncommercial restriction should be revisited before a commercial project; education alone is not a blanket exemption.

| Repository | Ref | Initial license classification | SDK version from POM | Intended role |
|---|---|---|---|---|
| [CodinGame/codingame-game-engine](https://github.com/CodinGame/codingame-game-engine) | master | CC BY-NC 4.0 | — | SDK infrastructure |
| [CodinGame/game-skeleton](https://github.com/CodinGame/game-skeleton) | master | MIT | 4.2.1 | Authoring template |
| [CodinGame/gameofdrones](https://github.com/CodinGame/gameofdrones) | master | Unconfirmed | — | Starter bots; not full referee |
| [CodinGame/game-ultimate-tictactoe](https://github.com/CodinGame/game-ultimate-tictactoe) | master | Unconfirmed | 2.7 | Turn-based board game |
| [CodinGame/game-tictactoe](https://github.com/CodinGame/game-tictactoe) | master | Unconfirmed | 4.2.1 | Turn-based board game |
| [CodinGame/game-fishy-adventures](https://github.com/CodinGame/game-fishy-adventures) | master | Unconfirmed | 4.2.1 | Solo demo |
| [CodinGame/game-pong](https://github.com/CodinGame/game-pong) | master | Unconfirmed | 4.2.1 | Simultaneous actions |
| [CodinGame/codingame-sdk-assets](https://github.com/CodinGame/codingame-sdk-assets) | master | README: mostly CC0; exceptions | — | Asset collection |
| [CodinGame/SpringChallenge2022](https://github.com/CodinGame/SpringChallenge2022) | main | Unconfirmed | 4.1.6 | Contest/reference |
| [CodinGame/SpringChallenge2021](https://github.com/CodinGame/SpringChallenge2021) | main | Unconfirmed | 4.0.2 | Contest/reference |
| [CodinGame/SpringChallenge2023](https://github.com/CodinGame/SpringChallenge2023) | main | Unconfirmed | 4.4.2 | Contest/reference |
| [CodinGame/FallChallenge2020](https://github.com/CodinGame/FallChallenge2020) | main | Unconfirmed | 3.15.4 | Contest/reference |
| [CodinGame/FallChallenge2022-KeepOffTheGrass](https://github.com/CodinGame/FallChallenge2022-KeepOffTheGrass) | main | Unconfirmed | 4.4.0 | Contest/reference |
| [CodinGame/FallChallenge2023-SeabedSecurity](https://github.com/CodinGame/FallChallenge2023-SeabedSecurity) | main | Unconfirmed | 4.4.2 | Contest/reference |
| [CodinGame/SpringChallenge2020](https://github.com/CodinGame/SpringChallenge2020) | master | Unconfirmed | 3.15.0 | Contest/reference |
| [CodinGame/FallChallenge2024-SeleniaCity](https://github.com/CodinGame/FallChallenge2024-SeleniaCity) | main | Unconfirmed | 4.5.0 | Contest/reference |
| [CodinGame/SummerChallenge2024Olymbits](https://github.com/CodinGame/SummerChallenge2024Olymbits) | main | Unconfirmed | 4.5.0 | Contest/reference |
| [CodinGame/WinterChallenge2026-Exotec](https://github.com/CodinGame/WinterChallenge2026-Exotec) | main | Unconfirmed | 4.6.0 | Contest/reference |
| [CodinGame/WinterChallenge2024-Cellularena](https://github.com/CodinGame/WinterChallenge2024-Cellularena) | main | Unconfirmed | 4.5.0 | Contest/reference |
| [CodinGame/SummerChallenge2025-SoakOverflow](https://github.com/CodinGame/SummerChallenge2025-SoakOverflow) | main | Unconfirmed | 4.5.0 | Contest/reference |
| [CodinGameCommunity/ocean-of-code](https://github.com/CodinGameCommunity/ocean-of-code) | master | MIT | 3.13.0 | Bot contest; local-run instructions |
| [CodinGameCommunity/UnleashTheGeek](https://github.com/CodinGameCommunity/UnleashTheGeek) | master | Unconfirmed | 3.8.2 | Contest/reference |
| [CodinGameCommunity/XmasRush](https://github.com/CodinGameCommunity/XmasRush) | master | Unconfirmed | 2.15 | Contest/reference |
| [CodinGameCommunity/A-Star-Craft](https://github.com/CodinGameCommunity/A-Star-Craft) | master | Unconfirmed | 2.11 | Contest/reference |
| [CodinGameCommunity/codingame-game-engine](https://github.com/CodinGameCommunity/codingame-game-engine) | master | Unconfirmed fork; inspect upstream lineage | — | SDK infrastructure |
| [CodinGameCommunity/codingame-sdk-assets](https://github.com/CodinGameCommunity/codingame-sdk-assets) | master | README: mostly CC0; exceptions | — | Asset collection |

## Initial curriculum fit (proposed, not source-verified question classifications)

- Original beginner challenges: conditionals and discrete movement; loops and state; arithmetic scoring; collision/bounds checks.
- Intermediate: grid operations, path selection and game-object state.
- Advanced: optimization, adversarial agents, real-time constraints and tournaments. The existing competition repositories can be linked as references, not repackaged without permission. Skill/difficulty lookups for individual contest games need source-specific review before cataloging.
- Additional community candidate: [Troll Farm](https://github.com/eulerscheZahl/Troll-Farm) explicitly distinguishes MIT game-specific code from CC BY-NC SDK-derived components and separate asset rights. Do not import the game wholesale. This is a separately discovered candidate, not included in the 26 count.

## First implementation

Original Signal Relay SDK feasibility spike: a deterministic 3-lane, 6-turn game for teaching conditional logic, state, bounds and command-based AI. Trusted Java fixture only; no student-code execution, live scores, or production changes. See `experiments/codingame-signal-relay/README.md` and `THIRD-PARTY-NOTICES.md`. Once the spike compiles and generates replays, propose the C# student contract and separate React Solve/Learn + visual replay UI with safe grading integration. No reuse of licensed games or deployment is implied.
