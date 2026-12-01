package com.codingame.game;

import java.io.InputStream;
import java.io.PrintStream;
import java.util.Scanner;

/** Developer-only trusted fixture. Never load student classes in the SDK JVM. */
public final class TrustedDemoAgent {
    public TrustedDemoAgent(InputStream stdin, PrintStream stdout, PrintStream stderr) {
        Scanner scanner = new Scanner(stdin);
        while (scanner.hasNextLine()) {
            String[] state = scanner.nextLine().trim().split("\\s+");
            int lane = Integer.parseInt(state[0]);
            int signal = Integer.parseInt(state[1]);
            int jammer = Integer.parseInt(state[2]);
            int desired = lane + Integer.compare(signal, lane);
            if (desired == jammer) desired = lane;
            if (desired == jammer) desired = lane == 0 ? 1 : lane - 1;
            stdout.println(desired < lane ? "LEFT" : desired > lane ? "RIGHT" : "HOLD");
            stdout.flush();
        }
    }
}
