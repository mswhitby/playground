package com.codingame.game;

import java.util.List;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

public final class SignalRelayTest {
    @Test void collectAllSixSignals() {
        SignalRelay r = new SignalRelay(SignalRelay.SAMPLE);
        assertEquals("1 1 2 0 6", r.input());
        for (String move : List.of("HOLD", "LEFT", "RIGHT", "RIGHT", "LEFT", "LEFT")) r.step(move);
        assertEquals(SignalRelay.Result.WON, r.result());
        assertEquals(6, r.collected());
        assertEquals(6, r.round());
    }
    @Test void collisionsLoseAndCannotBeReversed() {
        SignalRelay r = new SignalRelay(SignalRelay.SAMPLE);
        r.step("RIGHT");
        assertEquals(SignalRelay.Result.LOST, r.result());
        assertEquals("Jammer hit", r.message());
        r.step("LEFT");
        assertEquals(1, r.round());
    }
    @Test void invalidActionAndOutOfBoundsLose() {
        SignalRelay a = new SignalRelay(SignalRelay.SAMPLE);
        a.step("UP");
        assertEquals(SignalRelay.Result.LOST, a.result());
        SignalRelay b = new SignalRelay(SignalRelay.SAMPLE);
        b.step("LEFT"); b.step("LEFT");
        assertEquals(SignalRelay.Result.LOST, b.result());
        assertEquals("Moved outside the relay lanes", b.message());
    }
    @Test void gatesMustBeValid() {
        assertThrows(IllegalArgumentException.class, () -> new SignalRelay(List.of("0 0")));
        assertThrows(IllegalArgumentException.class, () -> new SignalRelay.Gate(1,1));
        assertThrows(IllegalArgumentException.class, () -> new SignalRelay.Gate(3,0));
    }
    @Test void endingWithoutEnoughSignalsLoses() {
        SignalRelay r = new SignalRelay(List.of("0 2","0 2","0 2","0 2","0 2","0 2"));
        for (int i = 0; i < 6; i++) r.step("HOLD");
        assertEquals(SignalRelay.Result.LOST, r.result());
        assertEquals(0, r.collected());
    }
}
