package com.codingame.game;

import com.codingame.gameengine.runner.SoloGameRunner;

public final class LocalViewer {
    public static void main(String[] args) {
        SoloGameRunner runner = new SoloGameRunner();
        if (args.length == 0) {
            runner.setAgent(TrustedDemoAgent.class);
        } else if (args.length == 1 && args[0].equals("--trusted-csharp")) {
            TrustedCSharpFixture.configure(runner);
        } else {
            throw new IllegalArgumentException("Only the optional --trusted-csharp fixture flag is accepted.");
        }
        runner.setTestCaseInput(SignalRelay.SAMPLE);
        runner.start(8888);
    }
}
