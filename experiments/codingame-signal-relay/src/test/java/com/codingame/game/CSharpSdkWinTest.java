package com.codingame.game;

import com.codingame.gameengine.runner.SoloGameRunner;
import com.codingame.gameengine.runner.simulate.GameResult;
import java.util.List;
import java.util.Objects;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.condition.EnabledIfSystemProperty;
import static org.junit.jupiter.api.Assertions.*;

@EnabledIfSystemProperty(named = "signalRelay.csharp", matches = "true")
public final class CSharpSdkWinTest {
    @Test void externalCSharpAgentWinsAndProducesReplay() {
        SoloGameRunner runner = new SoloGameRunner();
        TrustedCSharpFixture.configure(runner);
        runner.setTestCaseInput(SignalRelay.SAMPLE);
        GameResult result = runner.simulate();

        assertNull(result.failCause, result.failCause);
        assertEquals(Integer.valueOf(1), result.scores.get(0));
        assertEquals(7, result.views.stream().filter(v -> v != null && !v.isBlank()).count());
        assertEquals(TrustedCSharpFixture.NAME, result.agents.get(0).name);
        List<String> commands = result.outputs.get("0").stream()
            .filter(Objects::nonNull).flatMap(String::lines).map(String::trim)
            .filter(s -> !s.isBlank()).toList();
        assertEquals(List.of("HOLD", "LEFT", "RIGHT", "RIGHT", "LEFT", "LEFT"), commands);
        assertTrue(result.summaries.stream().anyMatch(s -> s != null && s.contains("Relay complete")));
        assertTrue(result.summaries.stream().anyMatch(s -> s != null && s.contains("Signals: 5 / 4")));
        ReplayFixtureExport.write("winning", SignalRelay.SAMPLE, commands, result);
    }
}
