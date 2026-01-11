# Pixel Space Shooter

A minimalist pixel-art space shooter built with Phaser 3, optimized for both web and mobile platforms via Capacitor.

## Features

- **Retro pixel-art aesthetic** with procedurally generated sprites
- **Object pooling system** for optimal performance on mobile devices
- **Cross-platform input** supporting both keyboard and touch controls
- **Enemy formation AI** with group movement and dive-bombing mechanics
- **Gravity well power-ups** that create area-of-effect enemy slowdown zones
- **Mobile-ready** with Capacitor integration for Android deployment

## Project Structure

```
src/
├── index.html              # Main HTML entry point
├── main.js                 # Game initialization and configuration
├── config/
│   └── phaserConfig.js    # Phaser 3 configuration settings
├── scenes/
│   ├── BootScene.js       # Initial setup and scale management
│   ├── PreloadScene.js    # Asset loading with progress indication
│   └── GameScene.js       # Main gameplay logic and state management
└── components/
    ├── PoolManager.js     # Generic object pooling for performance
    ├── InputController.js # Cross-platform input abstraction
    └── GravityWell.js     # Power-up component with area effects
```

## Development

### Prerequisites
- Node.js 18+ 
- npm or yarn

### Setup
1. Install dependencies:
   ```bash
   npm install
   ```

2. Start development server:
   ```bash
   npm run dev
   ```

3. Open your browser to `http://localhost:3000`

### Building for Production
```bash
npm run build
```

## Mobile Deployment (Android)

### Initial Setup
1. Install Capacitor CLI globally:
   ```bash
   npm install -g @capacitor/cli
   ```

2. Initialize Capacitor project:
   ```bash
   npm run capacitor:init
   ```

3. Add Android platform:
   ```bash
   npm run capacitor:add
   ```

### Build and Deploy
1. Build for Android:
   ```bash
   npm run android:build
   ```

2. Run on connected device:
   ```bash
   npm run android:run
   ```

3. Open in Android Studio:
   ```bash
   npm run android:open
   ```

## Game Mechanics

### Controls
- **Desktop**: Arrow keys or WASD to move, Space/Up to shoot
- **Mobile**: Touch left/right sides to move, tap center to shoot

### Gameplay
- Destroy the enemy formation (5 rows × 8 columns)
- Enemies move as a group and reverse direction at screen edges
- Random enemies perform dive-bomb attacks toward the player
- Collect purple power-ups to create gravity wells that slow nearby enemies
- Survive enemy contact and prevent them from reaching the bottom

### Technical Features

#### Object Pooling
The `PoolManager` component pre-allocates game objects and reuses them to prevent garbage collection hitches during gameplay. This is essential for maintaining smooth 60fps performance on mobile devices.

#### Enemy Formation Logic
Enemies move as a unified group using `Phaser.Actions` for efficient batch operations. The formation detects screen boundaries and automatically reverses direction while dropping down, increasing pressure on the player.

#### Gravity Well System
The `GravityWell` component extends `Phaser.GameObjects.Zone` to create circular areas that modify enemy velocities. It tracks affected enemies and restores their original speeds when they leave the field or the effect expires.

## Performance Optimizations

- **Sprite batching** using Phaser groups for efficient rendering
- **Object pooling** prevents memory allocation during gameplay
- **Pixel-perfect rendering** with anti-aliasing disabled
- **Texture atlas** generation for reduced draw calls
- **Mobile-optimized** physics and input handling

## License

MIT License - feel free to use this project as a foundation for your own games!