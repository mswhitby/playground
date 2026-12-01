using System;

namespace SignalRelayAgent;

// Public developer fixture for formative testing only. Not a private grading key.
internal static class Bot
{
    public static string ChooseMove(int lane, int beacon, int jammer, int collected, int roundsLeft)
    {
        int next = lane + Math.Sign(beacon - lane);
        if (next == jammer)
            next = lane;
        return next < lane ? "LEFT" : next > lane ? "RIGHT" : "HOLD";
    }
}
