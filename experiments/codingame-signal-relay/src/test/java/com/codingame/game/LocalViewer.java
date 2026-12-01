package com.codingame.game;

import com.codingame.gameengine.runner.SoloGameRunner;

public final class LocalViewer {
    public static void main(String[] args) {
        SoloGameRunner runner = new SoloGameRunner();
        runner.setAgent(TrustedDemoAgent.class);
        runner.setTestCaseInput(SignalRelay.SAMPLE);
        runner.start(8888);
    }
}
