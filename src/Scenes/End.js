export default class End extends Phaser.Scene {
    constructor() {
        super("End");
        console.log("i made it to end");
    }

    create() {
        this.createUI();
        this.createInput();
    }

    // =========================
    // UI
    // =========================
    createUI() {
        const { width, height } = this.game.config;

        this.add.text(
            width / 2,
            height / 2,
            "You Win!\nPress SPACE to play again.",
            {
                fontFamily: "GameFont",
                fontSize: "32px",
                color: "#ffffff",
                align: "center",
                wordWrap: { width: 300 }
            }
        ).setOrigin(0.5);
    }

    // =========================
    // INPUT
    // =========================
    createInput() {
        this.spaceKey = this.input.keyboard.addKey(
            Phaser.Input.Keyboard.KeyCodes.SPACE
        );
    }

    update() {
        if (Phaser.Input.Keyboard.JustDown(this.spaceKey)) {
            this.scene.start("platformerScene");
        }
    }
}