/**
 * Phaser 3 Game Configuration
 * Optimized for mobile performance with Cordova/Capacitor compatibility
 */
export const phaserConfig: Phaser.Types.Core.GameConfig = {
    type: Phaser.AUTO,
    width: 480,
    height: 640,
    backgroundColor: '#000010',
    
    // Physics configuration - Arcade physics with no gravity for space shooter
    physics: {
        default: 'arcade',
        arcade: {
            gravity: { y: 0 },
            debug: false // Set to true for development debugging
        }
    },
    
    // Scale manager for responsive design
    scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH,
        min: {
            width: 240,
            height: 320
        },
        max: {
            width: 960,
            height: 1280
        }
    },
    
    // Performance settings
    fps: {
        target: 60,
        forceSetTimeOut: true
    },
    
    // Render settings optimized for pixel art
    render: {
        antialias: false,
        pixelArt: true,
        roundPixels: true
    },
    
    // Input settings for mobile compatibility
    input: {
        activePointers: 2, // Support multi-touch
        smoothFactor: 0.2
    }
};