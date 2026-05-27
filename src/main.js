"use strict";

import Load from "./Scenes/Load.js";
import Platformer from "./Scenes/Platformer.js";
import End from "./Scenes/End.js";

// =========================
// GAME CONFIG
// =========================
const config = {
    parent: "phaser-game",
    type: Phaser.CANVAS,

    render: {
        pixelArt: true
    },

    physics: {
        default: "arcade",
        arcade: {
            debug: false,
            gravity: {
                x: 0,
                y: 0
            }
        }
    },

    audio: {
        disableWebAudio: false
    },

    width: 640,
    height: 640,

    scene: [Load, Platformer, End]
};

// =========================
// GAME INSTANCE
// =========================
const game = new Phaser.Game(config);

// Keep audio from pausing when tab loses focus
game.events.on("ready", () => {
    game.sound.pauseOnBlur = false;
});

// UI hint for player
document.getElementById("description").innerText =
    "Press SPACE to start";