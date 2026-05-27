export default class Load extends Phaser.Scene {
    constructor() {
        super("loadScene");
    }

    preload() {
        this.setAssetPath();
        this.loadImages();
        this.loadAtlases();
        this.loadTilemap();
        this.loadAudio();
        this.loadParticles();
    }

    // =========================
    // PATH CONFIG
    // =========================
    setAssetPath() {
        this.load.setPath("./assets/");
    }

    // =========================
    // TEXTURES / IMAGES
    // =========================
    loadImages() {
        this.load.image("gray_pixel", "gray_pixel.png");
        this.load.image("white_pixel", "white_pixel.png");

        this.load.image(
            "tilemap_tiles",
            "kenney_pixel-line-platformer/Tilemap/tilemap_packed.png"
        );
    }

    // =========================
    // ATLAS / SPRITESHEETS
    // =========================
    loadAtlases() {
        this.load.atlas(
            "platformer_characters",
            "tilemap-characters-packed.png",
            "tilemap-characters-packed.json"
        );

        this.load.spritesheet(
            "tilemap_sheet",
            "kenney_pixel-line-platformer/Tilemap/tilemap_packed.png",
            {
                frameWidth: 16,
                frameHeight: 16
            }
        );
    }

    // =========================
    // TILEMAP
    // =========================
    loadTilemap() {
        this.load.tilemapTiledJSON("main_level", "main_level.tmj");
    }

    // =========================
    // AUDIO
    // =========================
    loadAudio() {
        this.load.audio("walkLeftSFX", "Sounds/move-a.ogg");
        this.load.audio("walkRightSFX", "Sounds/move-b.ogg");

        this.load.audio("pickupSFX", "Sounds/coin-a.ogg");
        this.load.audio("pickup2SFX", "Sounds/coin-b.ogg");
        this.load.audio("pickup3SFX", "Sounds/coin-c.ogg");
        this.load.audio("pickup4SFX", "Sounds/coin-d.ogg");

        this.load.audio("dashSFX", "Sounds/shoot-g.ogg");
        this.load.audio("jumpSFX", "Sounds/jump-a.ogg");
        this.load.audio("doubleJumpSFX", "Sounds/jump-b.ogg");

        this.load.audio("deathSFX", "Sounds/lose-a.ogg");
        this.load.audio("bgMusic", "bgMusic.mp3");
    }

    // =========================
    // PARTICLE ATLAS
    // =========================
    loadParticles() {
        this.load.multiatlas("kenny-particles", "kenny-particles.json");
    }

    // =========================
    // CREATE ANIMATIONS
    // =========================
    create() {
        this.createAnimations();

        this.scene.start("platformerScene");
    }

    createAnimations() {
        this.anims.create({
            key: "walk",
            frames: this.anims.generateFrameNames("platformer_characters", {
                prefix: "tile_",
                start: 0,
                end: 1,
                suffix: ".png",
                zeroPad: 4
            }),
            frameRate: 15,
            repeat: -1
        });

        this.anims.create({
            key: "idle",
            defaultTextureKey: "platformer_characters",
            frames: [{ frame: "tile_0000.png" }],
            repeat: -1
        });

        this.anims.create({
            key: "jump",
            defaultTextureKey: "platformer_characters",
            frames: [{ frame: "tile_0001.png" }]
        });
    }

    update() {}
}