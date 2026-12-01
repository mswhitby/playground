package com.codingame.game;

import com.codingame.gameengine.runner.SoloGameRunner;
import com.codingame.gameengine.runner.simulate.GameResult;
import java.util.List;
import java.util.Objects;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.condition.EnabledIfSystemProperty;
import static org.junit.jupiter.api.Assertions.*;

@EnabledIfSystemProperty(named = "signalRelay.csharp", matches = "true")
public final class CSharpSdkLossTest {
    @Test void externalCSharpAgentCanLoseAndStillProducesReplay() {
        SoloGameRunner runner = new SoloGameRunner();
        TrustedCSharpFixture.configure(runner);
        List<String> gates = List.of("0 2", "2 1", "2 1", "2 1", "2 1", "2 1");
        runner.setTestCaseInput(gates);
        GameResult result = runner.simulate();

        assertNull(result.failCause, result.failCause);
        assertEquals(Integer.valueOf(0), result.scores.get(0));
        assertEquals(7, result.views.stream().filter(v -> v != null && !v.isBlank()).count());
        assertEquals(TrustedCSharpFixture.NAME, result.agents.get(0).name);
        List<String> commands = result.outputs.get("0").stream()
            .filter(Objects::nonNull).flatMap(String::lines).map(String::trim)
            .filter(s -> !s.isBlank()).toList();
        assertEquals(List.of("LEFT", "HOLD", "HOLD", "HOLD", "HOLD", "HOLD"), commands);
        assertTrue(result.summaries.stream().anyMatch(s -> s != null && s.contains("Not enough signals")));
        assertTrue(result.summaries.stream().anyMatch(s -> s != null && s.contains("Signals: 1 / 4")));
        ReplayFixtureExport.write("unsuccessful", gates, commands, result);
    }
}
