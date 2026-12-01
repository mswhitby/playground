package com.codingame.game;

import java.util.List;

/** Original, deterministic three-lane signal-collection simulation. No SDK dependency. */
public final class SignalRelay {
    public static final int LANES = 3;
    public static final int ROUNDS = 6;
    public static final int REQUIRED = 4;
    public static final List<String> SAMPLE = List.of("1 2", "0 2", "1 0", "2 0", "1 2", "0 2");
    public enum Result { PLAYING, WON, LOST }
    public record Gate(int beacon, int jammer) {
        public Gate {
            if (beacon < 0 || beacon >= LANES || jammer < 0 || jammer >= LANES || beacon == jammer)
                throw new IllegalArgumentException("Invalid gate");
        }
    }
    private final List<Gate> gates;
    private int lane = 1, round = 0, collected = 0;
    private Result result = Result.PLAYING;
    private String message = "Ready";

    public SignalRelay(List<String> input) {
        if (input.size() != ROUNDS) throw new IllegalArgumentException("Expected six gates");
        gates = input.stream().map(line -> {
            String[] parts = line.trim().split("\\s+");
            if (parts.length != 2) throw new IllegalArgumentException("Expected beacon and jammer lanes");
            return new Gate(Integer.parseInt(parts[0]), Integer.parseInt(parts[1]));
        }).toList();
    }
    public List<Gate> gates() { return gates; }
    public Gate current() { return gates.get(round); }
    public int lane() { return lane; }
    public int round() { return round; }
    public int collected() { return collected; }
    public Result result() { return result; }
    public String message() { return message; }
    public String input() {
        if (result != Result.PLAYING) throw new IllegalStateException("Game ended");
        Gate gate = current();
        return lane + " " + gate.beacon + " " + gate.jammer + " " + collected + " " + (ROUNDS - round);
    }
    public void fail(String reason) {
        if (result != Result.PLAYING) return;
        result = Result.LOST;
        message = reason;
    }
    public void step(String command) {
        if (result != Result.PLAYING) return;
        int delta;
        switch (command == null ? "" : command.trim()) {
            case "LEFT": delta = -1; break;
            case "HOLD": delta = 0; break;
            case "RIGHT": delta = 1; break;
            default: fail("Invalid command: expected LEFT, HOLD or RIGHT"); return;
        }
        int next = lane + delta;
        if (next < 0 || next >= LANES) { fail("Moved outside the relay lanes"); return; }
        Gate gate = current();
        lane = next;
        round++;
        if (lane == gate.jammer) { fail("Jammer hit"); return; }
        if (lane == gate.beacon) collected++;
        message = "Signals: " + collected + " / " + REQUIRED;
        if (round == ROUNDS) {
            result = collected >= REQUIRED ? Result.WON : Result.LOST;
            message = result == Result.WON ? "Relay complete" : "Not enough signals";
        }
    }
}
