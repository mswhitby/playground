"""Developer-only, deterministic smoke tests for the compiled C# protocol host."""
from itertools import product
from pathlib import Path
import subprocess

ROOT = Path(__file__).resolve().parent.parent
AGENT = ROOT / "target" / "csharp-agent" / "TrustedRelayAgent.dll"
STARTER = ROOT / "target" / "csharp-starter" / "LearnerStarter.dll"
MOVES = {"LEFT": -1, "HOLD": 0, "RIGHT": 1}


def run(binary, lines):
    return subprocess.run(
        ["dotnet", str(binary)], input="".join(line + "\n" for line in lines),
        capture_output=True, text=True, timeout=15, check=False,
    )


# All possible three-lane locations, with distinct beacon and jammer.
# Vary every valid round/count combination as well.
states = [
    (lane, beacon, jammer, count, rounds)
    for lane, beacon, jammer, rounds in product(range(3), range(3), range(3), range(1, 7))
    if beacon != jammer
    for count in range(7 - rounds)
]
lines = [" ".join(map(str, state)) for state in states]
result = run(AGENT, lines)
assert result.returncode == 0 and result.stderr == "", result
commands = result.stdout.splitlines()
assert len(commands) == len(states), (len(commands), len(states))
for (lane, beacon, jammer, _, _), command in zip(states, commands):
    assert command in MOVES, command
    next_lane = lane + MOVES[command]
    assert 0 <= next_lane <= 2 and next_lane != jammer, (lane, beacon, jammer, command)
    if abs(beacon - lane) <= 1:
        assert next_lane == beacon, (lane, beacon, jammer, command)
    elif lane + (1 if beacon > lane else -1) != jammer:
        assert abs(beacon - next_lane) < abs(beacon - lane), command

for invalid in ["", "1 1 2 0", "1 1 2 0 6 0", "1 X 2 0 6", "-1 1 2 0 6",
                "1 3 2 0 6", "1 1 3 0 6", "1 1 1 0 6", "1 1 2 -1 6",
                "1 1 2 1 6", "1 1 2 0 0", "1 1 2 0 7"]:
    bad = run(AGENT, [invalid])
    assert bad.returncode == 2 and bad.stdout == "" and bad.stderr, (invalid, bad)

assert run(AGENT, []).returncode == 0
starter = run(STARTER, ["1 1 2 0 6", "0 2 1 0 5"])
assert starter.returncode == 0 and starter.stdout.splitlines() == ["HOLD", "HOLD"] and starter.stderr == ""
print(f"SIGNAL RELAY CSHARP PROTOCOL PASS: {len(states)} valid states, 12 malformed/invalid inputs, EOF, compiled learner starter")
