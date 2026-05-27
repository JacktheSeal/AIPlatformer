import End from "./End.js";

export default class Platformer extends Phaser.Scene {
    constructor() {
        super("platformerScene");
    }

    // =========================
    // INIT
    // =========================
    init() {
        this.ACCELERATION = 400;
        this.DRAG = 800;
        this.physics.world.gravity.y = 1500;
        this.JUMP_VELOCITY = -600;
        this.PARTICLE_VELOCITY = 50;
        this.SCALE = 2.0;

        this.doubleJumpUsed = false;

        this.my = {
            sprite: {},
            text: {},
            vfx: {}
        };
    }

    // =========================
    // CREATE PIPELINE
    // =========================
    create() {
        this.createMap();
        this.createObjects();
        this.createPlayer();
        this.createColliders();
        this.createAnimations();
        this.createVFX();
        this.createCamera();
        this.createInput();
        this.createAudioUnlock();

        this.cameras.main.centerOn(this.my.sprite.player.x, this.my.sprite.player.y);
    }

    // =========================
    // MAP
    // =========================
    createMap() {
        this.map = this.add.tilemap("main_level", 16, 16, 80, 20);
        this.tileset = this.map.addTilesetImage("kenny_pixel_tilemap_packed", "tilemap_tiles");

        this.backgroundLayer = this.map.createLayer("Background", this.tileset, 0, 0);
        this.cloudLayer1 = this.map.createLayer("Clouds", this.tileset, 0, 0);

        this.cloudLayer2 = this.map.createBlankLayer(
            "CloudsCopy",
            this.tileset,
            this.map.widthInPixels,
            0,
            this.map.width,
            this.map.height
        );

        this.cloudLayer2.putTilesAt(
            this.cloudLayer1.layer.data.map(row => row.map(tile => tile.index)),
            0,
            0
        );

        this.groundLayer = this.map.createLayer("Ground-n-Platforms", this.tileset, 0, 0);
        this.foregroundLayer = this.map.createLayer("Foreground", this.tileset, 0, 0);

        this.groundLayer.setCollisionByProperty({ collides: true });

        this.physics.world.setBounds(
            0,
            0,
            this.map.widthInPixels,
            this.map.heightInPixels
        );

        this.physics.world.setBoundsCollision(true, true, true, false);
    }

    // =========================
    // OBJECTS
    // =========================
    createObjects() {
        this.flowers = this.map.createFromObjects("Objects", {
            name: "flower",
            key: "tilemap_sheet",
            frame: 33
        });

        this.spawnpoint = this.map.createFromObjects("Objects", {
            name: "spawnpoint",
            key: "tilemap_sheet",
            frame: 31
        });

        this.endpoint = this.map.createFromObjects("Objects", {
            name: "endpoint",
            key: "tilemap_sheet",
            frame: 30
        });

        this.deathbox = this.map.createFromObjects("Objects", {
            name: "deathbox"
        });

        this.flowersCollected = 0;
        this.flowersNeeded = this.flowers.length;

        this.physics.world.enable(
            [this.flowers, this.endpoint, this.deathbox],
            Phaser.Physics.Arcade.STATIC_BODY
        );

        this.endpointGroup = this.add.group(this.endpoint);
        this.flowerGroup = this.add.group(this.flowers);
        this.deathboxGroup = this.add.group(this.deathbox);
    }

    // =========================
    // PLAYER
    // =========================
    createPlayer() {
        const sp = this.spawnpoint[0];

        this.my.sprite.player = this.physics.add.sprite(
            sp.x,
            sp.y,
            "platformer_characters",
            "tile_0000.png"
        );

        this.my.sprite.player.setSize(10, 20);
        this.my.sprite.player.setCollideWorldBounds(true);
    }

    // =========================
    // COLLISIONS
    // =========================
    createColliders() {
        this.physics.add.collider(this.my.sprite.player, this.groundLayer);

        this.setupFlowerPickup();
        this.setupEndpoint();
        this.setupDeathbox();
    }

    setupFlowerPickup() {
        this.pickupCounter = 0;

        this.physics.add.overlap(this.my.sprite.player, this.flowerGroup, (_, flower) => {
            this.flowersCollected++;

            const sfx = [
                this.pickupSFX,
                this.pickup2SFX,
                this.pickup3SFX,
                this.pickup4SFX
            ][this.pickupCounter % 4];

            sfx?.play();
            flower.destroy();
            this.pickupCounter++;
        });
    }

    setupEndpoint() {
        this.isPlaying = false;

        this.physics.add.overlap(this.my.sprite.player, this.endpointGroup, () => {
            if (this.isPlaying) return;
            this.isPlaying = true;

            const complete = this.flowersCollected === this.flowersNeeded;

            const msg = complete
                ? "LEVEL COMPLETE"
                : "Collect all flowers to proceed!";

            const text = this.add.text(1120, 150, msg, {
                fontSize: complete ? "28px" : "12px",
                color: "#81c74c",
                stroke: "#000",
                strokeThickness: 4
            }).setOrigin(0.5);

            text.setScale(0.2);

            this.tweens.add({
                targets: text,
                scale: 1.2,
                duration: 600,
                ease: "Back.Out",
                onComplete: () => {
                    if (!complete) {
                        this.time.delayedCall(1000, () => text.destroy());
                    }
                }
            });

            if (complete) {
                this.time.delayedCall(2500, () => {
                    this.bgMusic.stop();
                    this.scene.start("End");
                });
            }
        });
    }

    setupDeathbox() {
        this.physics.add.overlap(this.my.sprite.player, this.deathboxGroup, () => {
            if (this.isPlaying) return;

            this.isPlaying = true;
            this.deathSFX.play();

            this.time.delayedCall(400, () => {
                const p = this.my.sprite.player;
                const sp = this.spawnpoint[0];

                p.setVelocityY(0);
                p.setPosition(sp.x, sp.y);

                this.isPlaying = false;
                this.cameras.main.centerOn(p.x, p.y);
            });
        });
    }

    // =========================
    // ANIMATION
    // =========================
    createAnimations() {
        this.anims.create({
            key: "spin",
            frames: this.anims.generateFrameNumbers("tilemap_sheet", {
                start: 32,
                end: 33
            }),
            frameRate: 2,
            repeat: -1
        });

        this.flowerGroup.getChildren().forEach(f => f.anims.play("spin"));
    }

    // =========================
    // VFX
    // =========================
    createVFX() {
        this.my.vfx.walking = this.add.particles(0, 5, "white_pixel", {
            scale: { start: 0.03, end: 0.1 },
            lifespan: 350,
            gravityY: -10,
            alpha: { start: 1, end: 0.1 }
        }).stop();

        this.my.vfx.jump = this.add.particles(0, 5, "grey_pixel", {
            speed: { min: 50, max: 150 },
            angle: { min: 60, max: 120 },
            scale: { start: 0.12, end: 0 },
            lifespan: 200,
            gravityY: 100
        }).stop();

        this.my.vfx.dashLeft = this.add.particles(5, 5, "white_pixel", {
            speed: { min: 100, max: 250 },
            angle: { min: 330, max: 390 },
            scale: { start: 0.12, end: 0 },
            lifespan: 200,
            gravityY: 200
        }).stop();

        this.my.vfx.dashRight = this.add.particles(-5, 5, "white_pixel", {
            speed: { min: 100, max: 250 },
            angle: { min: 150, max: 210 },
            scale: { start: 0.12, end: 0 },
            lifespan: 200,
            gravityY: 200
        }).stop();
    }

    // =========================
    // CAMERA
    // =========================
    createCamera() {
        this.cameras.main.setBounds(0, 0, this.map.widthInPixels, this.map.heightInPixels);
        this.cameras.main.setZoom(this.SCALE);

        this.cameraTransitioning = false;
        this.currentZone = null;

        this.cameraZones = this.map.createFromObjects("CameraZones", { name: "zone" });
        this.cameraZones.forEach(z => z.setVisible(false));

        this.cameraZoneGroup = this.add.group(this.cameraZones);
        this.physics.world.enable(this.cameraZoneGroup, Phaser.Physics.Arcade.STATIC_BODY);

        this.physics.add.overlap(this.my.sprite.player, this.cameraZoneGroup, (_, zone) => {
            if (this.cameraTransitioning || this.currentZone === zone) return;

            this.cameraTransitioning = true;
            this.currentZone = zone;

            const cam = this.cameras.main;

            cam.pan(
                zone.getData("cameraX"),
                zone.getData("cameraY"),
                300,
                "Power2",
                true,
                (_, progress) => {
                    if (progress === 1) this.cameraTransitioning = false;
                }
            );
        });
    }

    // =========================
    // INPUT + AUDIO UNLOCK
    // =========================
    createInput() {
        this.cursors = this.input.keyboard.createCursorKeys();
        this.rKey = this.input.keyboard.addKey("R");

        this.input.keyboard.on("keydown-D", () => {
            this.physics.world.drawDebug = !this.physics.world.drawDebug;
            this.physics.world.debugGraphic.clear();
        });

        this.input.keyboard.once("keydown-SPACE", () => this.unlockAudio());
    }

    createAudioUnlock() {
        this.soundLocked = true;
        this.audioReady = false;
        this.spacePressed = false;

        this.unlockAudio = () => {
            this.spacePressed = true;
            if (this.soundLocked && this.sound.context.state === "suspended") {
                this.sound.context.resume().then(() => {
                    this.soundLocked = false;
                    this.audioReady = true;
                    this.createAudio();
                    this.bgMusic.play();
                });
            } else {
                this.soundLocked = false;
                this.audioReady = true;
                this.createAudio();
            }
        };
    }

    createAudio() {
        this.walkLeftSFX = this.sound.add("walkLeftSFX", { loop: true, volume: 0.05 });
        this.walkRightSFX = this.sound.add("walkRightSFX", { loop: true, volume: 0.05 });

        this.pickupSFX = this.sound.add("pickupSFX", { volume: 0.2 });
        this.pickup2SFX = this.sound.add("pickup2SFX", { volume: 0.2 });
        this.pickup3SFX = this.sound.add("pickup3SFX", { volume: 0.2 });
        this.pickup4SFX = this.sound.add("pickup4SFX", { volume: 0.2 });

        this.dashSFX = this.sound.add("dashSFX", { volume: 0.2 });
        this.jumpSFX = this.sound.add("jumpSFX", { volume: 0.2 });
        this.doubleJumpSFX = this.sound.add("doubleJumpSFX", { volume: 0.2 });
        this.deathSFX = this.sound.add("deathSFX", { volume: 0.2 });

        this.bgMusic = this.sound.add("bgMusic", { volume: 0.2, loop: true });
    }

    // =========================
    // UPDATE LOOP
    // =========================
    update() {
        if (!this.spacePressed || !this.audioReady) return;

        this.updateClouds();
        this.updateJumpReset();
        this.updateMovement();
        this.updateJumping();
        this.updateDash();

        if (Phaser.Input.Keyboard.JustDown(this.rKey)) {
            this.scene.restart();
        }
    }

    updateClouds() {
        this.cloudLayer1.x += 0.1;
        this.cloudLayer2.x += 0.1;

        const w = this.map.widthInPixels;

        if (this.cloudLayer1.x >= w) this.cloudLayer1.x = this.cloudLayer2.x - w;
        if (this.cloudLayer2.x >= w) this.cloudLayer2.x = this.cloudLayer1.x - w;
    }

    updateJumpReset() {
        if (this.my.sprite.player.body.blocked.down) {
            this.doubleJumpUsed = false;
        }
    }

    updateMovement() {
        const p = this.my.sprite.player;

        if (this.cursors.left.isDown) {
            p.setAccelerationX(-this.ACCELERATION);
            p.resetFlip();
            p.anims.play("walk", true);

            this.my.vfx.walking.startFollow(p, 0, 0, false);
            this.my.vfx.walking.setParticleSpeed(this.PARTICLE_VELOCITY, 0);
            if (p.body.blocked.down) this.my.vfx.walking.start();

        } else if (this.cursors.right.isDown) {
            p.setAccelerationX(this.ACCELERATION);
            p.setFlip(true, false);
            p.anims.play("walk", true);

            this.my.vfx.walking.startFollow(p, 0, 0, false);
            this.my.vfx.walking.setParticleSpeed(-this.PARTICLE_VELOCITY, 0);
            if (p.body.blocked.down) this.my.vfx.walking.start();

        } else {
            p.setAccelerationX(0);
            p.setDragX(this.DRAG);
            p.anims.play("idle");
            this.my.vfx.walking.stop();
        }
    }

    updateJumping() {
        const p = this.my.sprite.player;

        if (!p.body.blocked.down) {
            p.anims.play("jump");
        }

        if (p.body.blocked.down && Phaser.Input.Keyboard.JustDown(this.cursors.up)) {
            this.jumpSFX.play();
            this.my.vfx.jump.explode(20, p.x, p.y);
            p.setVelocityY(this.JUMP_VELOCITY);
        }

        if (!p.body.blocked.down &&
            Phaser.Input.Keyboard.JustDown(this.cursors.up) &&
            !this.doubleJumpUsed
        ) {
            this.doubleJumpSFX.play();
            this.my.vfx.jump.explode(20, p.x, p.y);
            p.setVelocityY(this.JUMP_VELOCITY);
            this.doubleJumpUsed = true;
        }

        if (p.body.blocked.right && Phaser.Input.Keyboard.JustDown(this.cursors.up)) {
            this.doubleJumpSFX.play();
            p.setVelocityY(this.JUMP_VELOCITY);
            p.setVelocityX(-150);
            this.my.vfx.jump.explode(20, p.x, p.y);
        }

        if (p.body.blocked.left && Phaser.Input.Keyboard.JustDown(this.cursors.up)) {
            this.doubleJumpSFX.play();
            p.setVelocityY(this.JUMP_VELOCITY);
            p.setVelocityX(150);
            this.my.vfx.jump.explode(20, p.x, p.y);
        }
    }

    updateDash() {
        const p = this.my.sprite.player;

        if (!Phaser.Input.Keyboard.JustDown(this.cursors.shift)) return;

        this.dashSFX.play();

        p.setVelocityY(0);
        p.body.allowGravity = false;

        const isFacingRight = p.flipX;

        if (isFacingRight) {
            p.setVelocityX(500);
            this.my.vfx.dashRight.explode(20, p.x, p.y);
        } else {
            p.setVelocityX(-500);
            this.my.vfx.dashLeft.explode(20, p.x, p.y);
        }

        this.tweens.add({
            targets: p,
            scaleX: 1.4,
            scaleY: 0.8,
            duration: 80,
            yoyo: true
        });

        this.time.delayedCall(150, () => {
            p.body.allowGravity = true;
            p.body.velocity.x *= 0.35;
        });
    }
}