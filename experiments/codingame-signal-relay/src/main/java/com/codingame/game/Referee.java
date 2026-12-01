package com.codingame.game;

import com.codingame.gameengine.core.AbstractPlayer.TimeoutException;
import com.codingame.gameengine.core.AbstractReferee;
import com.codingame.gameengine.core.SoloGameManager;
import com.codingame.gameengine.module.entities.Circle;
import com.codingame.gameengine.module.entities.GraphicEntityModule;
import com.google.inject.Inject;

/** Adapter to the licensed CodinGame SDK. All game rules and scene design are original. */
public final class Referee extends AbstractReferee {
    @Inject private SoloGameManager<Player> manager;
    @Inject private GraphicEntityModule graphics;
    private SignalRelay relay;
    private Circle drone;
    private static final int COLUMN = 240, ROW = 220;
    private int x(int round) { return 200 + round * COLUMN; }
    private int y(int lane) { return 320 + lane * ROW; }
    @Override public void init() {
        relay = new SignalRelay(manager.getTestCaseInput());
        manager.setMaxTurns(SignalRelay.ROUNDS);
        manager.setFrameDuration(600);
        manager.setFirstTurnMaxTime(1000);
        manager.setTurnMaxTime(500);
        graphics.createRectangle().setWidth(1920).setHeight(1080).setFillColor(0x182432);
        for (int lane = 0; lane < SignalRelay.LANES; lane++) {
            graphics.createRectangle().setX(95).setY(y(lane)-70).setWidth(1700)
                .setHeight(140).setFillColor(0x294153);
        }
        for (int round = 0; round < SignalRelay.ROUNDS; round++) {
            SignalRelay.Gate gate = relay.gates().get(round);
            graphics.createCircle().setX(x(round+1)).setY(y(gate.beacon()))
                .setRadius(38).setFillColor(0x38d9a9);
            graphics.createRectangle().setX(x(round+1)-36).setY(y(gate.jammer())-36)
                .setWidth(72).setHeight(72).setFillColor(0xef4444);
        }
        drone = graphics.createCircle().setX(x(0)).setY(y(relay.lane()))
            .setRadius(58).setFillColor(0x60a5fa).setZIndex(3);
        manager.addToGameSummary("Collect at least four signals in six turns. Avoid jammers.");
    }
    @Override public void gameTurn(int turn) {
        Player player = manager.getPlayer();
        player.sendInputLine(relay.input());
        player.execute();
        try {
            relay.step(player.getOutputs().get(0));
        } catch (TimeoutException e) {
            relay.fail("No move received in time");
        }
        drone.setX(x(relay.round())).setY(y(relay.lane()));
        manager.putMetadata("signals", relay.collected());
        if (relay.result() == SignalRelay.Result.WON) manager.winGame(relay.message());
        else if (relay.result() == SignalRelay.Result.LOST) manager.loseGame(relay.message());
        else manager.addToGameSummary(relay.message());
    }
}
