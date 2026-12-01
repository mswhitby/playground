package com.codingame.game;

import com.codingame.gameengine.runner.SoloGameRunner;
import com.codingame.gameengine.runner.simulate.GameResult;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

public final class SdkSmokeTest {
    @Test void sdkExecutesTrustedAgentAndProducesReplay() {
        SoloGameRunner runner = new SoloGameRunner();
        runner.setAgent(TrustedDemoAgent.class);
        runner.setTestCaseInput(SignalRelay.SAMPLE);
        GameResult result = runner.simulate();
        assertNull(result.failCause, result.failCause);
        assertEquals(Integer.valueOf(1), result.scores.get(0));
        assertTrue(result.views.stream().filter(v -> v != null && !v.isBlank()).count() > 1);
        assertTrue(result.summaries.stream().anyMatch(s -> s != null && s.contains("Relay complete")));
    }
}
