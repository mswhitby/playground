package com.codingame.game;

import com.codingame.gameengine.runner.simulate.GameResult;
import com.google.gson.Gson;
import java.io.IOException;
import java.io.UncheckedIOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;
import java.util.Map;

/** Test-only intermediate data from a successful SDK simulation; never serve this raw file. */
final class ReplayFixtureExport {
    private ReplayFixtureExport() {}

    static void write(String id, List<String> gates, List<String> commands, GameResult result) {
        Path output = Path.of("target", "public-replay-intermediate", id + ".json");
        try {
            Files.createDirectories(output.getParent());
            Files.writeString(output, new Gson().toJson(Map.of(
                "agent", result.agents.get(0).name,
                "score", result.scores.get(0),
                "gates", gates,
                "commands", commands,
                "views", result.views
            )));
        } catch (IOException e) {
            throw new UncheckedIOException(e);
        }
    }
}
