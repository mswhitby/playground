using System;
using System.Globalization;

namespace SignalRelayAgent;

// Shared, developer-owned protocol host. This is not a security sandbox.
internal static class AgentHost
{
    public static int Main()
    {
        string? line;
        while ((line = Console.ReadLine()) != null)
        {
            string[] fields = line.Split((char[]?)null, StringSplitOptions.RemoveEmptyEntries);
            int[] values = new int[5];
            if (fields.Length != values.Length)
                return Fail("Expected five integers.");
            for (int i = 0; i < values.Length; i++)
            {
                if (!int.TryParse(fields[i], NumberStyles.Integer, CultureInfo.InvariantCulture, out values[i]))
                    return Fail("Expected five integers.");
            }

            int lane = values[0], beacon = values[1], jammer = values[2];
            int collected = values[3], roundsLeft = values[4];
            if (!IsLane(lane) || !IsLane(beacon) || !IsLane(jammer) || beacon == jammer ||
                roundsLeft < 1 || roundsLeft > 6 || collected < 0 || collected > 6 - roundsLeft)
                return Fail("Invalid Signal Relay turn.");

            string command = Bot.ChooseMove(lane, beacon, jammer, collected, roundsLeft);
            if (command != "LEFT" && command != "HOLD" && command != "RIGHT")
                return Fail("ChooseMove must return LEFT, HOLD, or RIGHT.");
            Console.WriteLine(command);
            Console.Out.Flush();
        }
        return 0;
    }

    private static bool IsLane(int value) => value >= 0 && value <= 2;

    private static int Fail(string message)
    {
        Console.Error.WriteLine(message);
        return 2;
    }
}
