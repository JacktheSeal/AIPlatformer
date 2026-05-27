# Game Design Document: Cubey

## Overview
**Cubey** is a 2D platformer game where the player controls a cube-shaped character navigating through a level filled with platforms, obstacles, and collectibles. The goal is to collect all the flowers in the level and reach the endpoint to complete the stage. The game features mechanics such as jumping, double-jumping, wall-jumping, dashing, and particle-based visual effects to enhance the gameplay experience.

---

## Core Gameplay

### Objective
- **Primary Goal**: Collect all the flowers in the level and reach the endpoint to complete the stage.
- **Failure Condition**: Falling into a deathbox resets the player to the spawn point.

### Player Abilities
1. **Movement**:
   - Acceleration: `400`
   - Drag: `800` (on ground), `50` (in air)
   - Maximum speed is determined by acceleration and drag.

2. **Jumping**:
   - Jump Velocity: `-600`
   - The player can jump when standing on the ground or platforms.

3. **Double Jump**:
   - The player can perform a second jump in mid-air if the double jump has not been used.
   - Double jump resets when the player lands on the ground.

4. **Wall Jump**:
   - The player can jump off walls when touching them.
   - Wall Jump Velocity:
     - Horizontal: `150` (left or right depending on the wall side)
     - Vertical: `-600`

5. **Dashing**:
   - The player can dash horizontally in the direction they are facing.
   - Dash Velocity: `500`
   - Dash Duration: `150ms`
   - Gravity is temporarily disabled during the dash.

6. **Respawning**:
   - If the player collides with a deathbox, they are reset to the spawn point.

---

## Game World

### Level Design
- The game uses a **tilemap** for level design, with layers for background, platforms, and foreground.
- **Tilemap Details**:
  - Tile Size: `16x16 pixels`
  - Tileset: `kenney_pixel_tilemap_packed`
  - Layers:
    - `Background`: Decorative tiles.
    - `Clouds`: Scrolling clouds for parallax effect.
    - `Ground-n-Platforms`: Platforms and ground tiles with collision enabled. Tiles in this layer must have the `collides` property set to `true`.
    - `Foreground`: Decorative tiles in front of the player.

### Objects
1. **Flowers**:
   - **Naming Requirement**: Flowers must be named `"flower"` in the tilemap's object layer for the game to recognize them as collectibles.
   - Collectible items required to complete the level.
   - Animated with a spinning effect.
   - Destroyed upon collection.
   - Plays one of four sound effects (`pickupSFX`, `pickup2SFX`, `pickup3SFX`, `pickup4SFX`) in sequence.

2. **Spawn Point**:
   - **Naming Requirement**: The spawn point must be named `"spawnpoint"` in the tilemap's object layer.
   - The starting position of the player.

3. **Endpoint**:
   - **Naming Requirement**: The endpoint must be named `"endpoint"` in the tilemap's object layer.
   - The goal of the level.
   - The player can only interact with the endpoint after collecting all flowers.

4. **Deathbox**:
   - **Naming Requirement**: Deathboxes must be named `"deathbox"` in the tilemap's object layer.
   - Resets the player to the spawn point upon collision.

5. **Camera Zones**:
   - **Naming Requirement**: Camera zones must be named `"zone"` in the tilemap's object layer.
   - **Required Properties**:
     - `cameraX`: The target X position for the camera.
     - `cameraY`: The target Y position for the camera.
   - Invisible zones that trigger camera movement when the player enters them.
   - Camera pans smoothly to the target position.

---

## Player Feedback

### Visual Effects
1. **Walking**:
   - White pixel particles emitted behind the player when moving on the ground.
   - Particle lifespan: `350ms`
   - Particle scale: `0.03` to `0.1`

2. **Jumping**:
   - Grey pixel particles emitted when the player jumps.
   - Particle speed: `50-150`
   - Particle lifespan: `200ms`

3. **Dashing**:
   - White pixel particles emitted in the direction of the dash.
   - Particle speed: `100-250`
   - Particle lifespan: `200ms`

### Audio Feedback
- **Sound Effects**:
  - Walking: `move-a.ogg`, `move-b.ogg`
  - Jumping: `jump-a.ogg`, `jump-b.ogg`
  - Collecting Flowers: `coin-a.ogg`, `coin-b.ogg`, `coin-c.ogg`, `coin-d.ogg`
  - Dashing: `shoot-g.ogg`
  - Death: `lose-a.ogg`
- **Background Music**:
  - `bgMusic.mp3`

---

## Collision Behavior

### Platforms
- Platforms in the `Ground-n-Platforms` layer have collision enabled.
- The player can stand on platforms and jump off them.
- Collision is one-sided (player cannot pass through from below).

### Flowers
- Flowers are static objects with collision detection.
- When the player overlaps with a flower, it is destroyed, and the collection counter is incremented.

### Endpoint
- The endpoint is only active when all flowers are collected.
- If the player overlaps with the endpoint before collecting all flowers, a message is displayed: "Collect all flowers to proceed!"

### Deathbox
- Deathboxes reset the player to the spawn point upon collision.

---

## Art and Assets

### Tilemap
- **Tileset**: `kenney_pixel_tilemap_packed`
- **Tilemap JSON**: `main_level.tmj`

### Sprites
- **Player Sprite**:
  - Atlas: `platformer_characters`
  - Animations:
    - `idle`: Single frame (`tile_0000.png`)
    - `walk`: Frames `tile_0000.png` to `tile_0001.png`
    - `jump`: Single frame (`tile_0001.png`)

### Audio
- **Sound Effects**:
  - Walking: `move-a.ogg`, `move-b.ogg`
  - Jumping: `jump-a.ogg`, `jump-b.ogg`
  - Collecting Flowers: `coin-a.ogg`, `coin-b.ogg`, `coin-c.ogg`, `coin-d.ogg`
  - Dashing: `shoot-g.ogg`
  - Death: `lose-a.ogg`
- **Background Music**:
  - `bgMusic.mp3`

---

## User Interface
- **Start Message**:
  - Displayed at the start of the game: "Press SPACE to start."
- **Level Complete Message**:
  - Displayed upon reaching the endpoint after collecting all flowers: "LEVEL COMPLETE."
- **Incomplete Collection Message**:
  - Displayed if the player reaches the endpoint without collecting all flowers: "Collect all flowers to proceed!"

---

## Controls
- **Arrow Keys**: Move left and right.
- **Up Arrow**: Jump.
- **Shift**: Dash.
- **R**: Restart the level.
- **D**: Toggle physics debug mode.
- **Space**: Start the game and unlock audio.

---

## Summary
Cubey is a polished 2D platformer with a focus on tight controls, engaging visual effects, and responsive audio feedback. The game design emphasizes player skill through mechanics like double-jumping, wall-jumping, and dashing. The use of collectibles and endpoint gating ensures a clear progression system. With its modular design and reusable assets, Cubey is well-suited for expansion into additional levels or mechanics.