package com.codingame.game;

import com.codingame.gameengine.runner.SoloGameRunner;
import java.nio.file.Files;
import java.nio.file.Path;

/** Fixed developer-owned external executable only. Never accept a user command or path. */
final class TrustedCSharpFixture {
    static final String NAME = "Trusted C# fixture";
    private static final Path DLL = Path.of("target", "csharp-agent", "TrustedRelayAgent.dll");

    private TrustedCSharpFixture() {}

    static void configure(SoloGameRunner runner) {
        if (!Files.isRegularFile(DLL)) {
            throw new IllegalStateException("Build the trusted C# fixture into target/csharp-agent first.");
        }
        // The SDK's command-string API splits on spaces. Use this fixed relative path
        // and the dotnet executable from the developer/CI PATH, never student input.
        runner.setAgent("dotnet target/csharp-agent/TrustedRelayAgent.dll", NAME, null);
    }
}
