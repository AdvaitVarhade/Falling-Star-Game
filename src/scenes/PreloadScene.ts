/**
 * PreloadScene - Handles all asset loading with progress indication
 * Creates pixel art sprites programmatically for immediate playability
 */
export class PreloadScene extends Phaser.Scene {
    private progressBar!: Phaser.GameObjects.Graphics;
    private progressText!: Phaser.GameObjects.Text;

    constructor() {
        super({ key: 'PreloadScene' });
    }
    
    preload() {
        // Create loading bar
        this.createLoadingBar();
        
        // Generate pixel art sprites programmatically
        this.createPixelArtAssets();
        
        // Update loading bar
        this.load.on('progress', (value: number) => {
            this.progressBar.clear();
            this.progressBar.fillStyle(0x00ffff);
            this.progressBar.fillRect(140, 320, 200 * value, 20);
        });
        
        this.load.on('complete', () => {
            this.progressBar.destroy();
            this.progressText.destroy();
        });
    }
    
    create() {
        // Fade in from black
        this.cameras.main.fadeIn(500, 0, 0, 16);
        
        // Start game scene after loading
        this.time.delayedCall(500, () => {
            this.scene.start('GameScene');
        });
    }
    
    createLoadingBar() {
        const centerX = this.cameras.main.width / 2;
        const centerY = this.cameras.main.height / 2;
        // Glassmorphic loading bar background
        const barWidth = 220;
        const barHeight = 28;
        const barRadius = 14;
        const glassBar = this.add.graphics();
        glassBar.fillStyle(0x111122, 0.7);
        glassBar.fillRoundedRect(centerX - barWidth/2, centerY, barWidth, barHeight, barRadius);
        glassBar.lineStyle(2, 0x00fff7, 1);
        glassBar.strokeRoundedRect(centerX - barWidth/2, centerY, barWidth, barHeight, barRadius);
        glassBar.setDepth(1);
        // Loading text
        this.progressText = this.add.text(centerX, centerY - 50, 'LOADING ASSETS...', {
            fontSize: '20px',
            color: '#00fff7',
            fontFamily: 'Orbitron, monospace',
            fontStyle: 'bold',
            stroke: '#ffffff',
            strokeThickness: 2,
            shadow: {
                offsetX: 0,
                offsetY: 0,
                color: '#00fff7',
                blur: 8,
                fill: true
            }
        }).setOrigin(0.5).setDepth(2);
        // Progress bar
        this.progressBar = this.add.graphics();
    }
    
    createPixelArtAssets() {
        // --- Improved Player Sprite (16x16) ---
        const playerGraphics = this.add.graphics();
        // Neon blue outline
        playerGraphics.fillStyle(0x00fff7);
        playerGraphics.fillRect(1, 1, 14, 14);
        // Main body (dark gray)
        playerGraphics.fillStyle(0x222244);
        playerGraphics.fillRect(3, 3, 10, 10);
        // Cockpit (cyan)
        playerGraphics.fillStyle(0x00ffff);
        playerGraphics.fillRect(6, 4, 4, 4);
        // Wings (neon green)
        playerGraphics.fillStyle(0x00ff99);
        playerGraphics.fillRect(2, 8, 3, 3);
        playerGraphics.fillRect(11, 8, 3, 3);
        // Engine glow (yellow)
        playerGraphics.fillStyle(0xffff00);
        playerGraphics.fillRect(7, 13, 2, 2);
        playerGraphics.generateTexture('player', 16, 16);
        playerGraphics.destroy();

        // --- Improved Enemy Sprite (16x16) ---
        const enemyGraphics = this.add.graphics();
        // Neon magenta outline
        enemyGraphics.fillStyle(0xff00ff);
        enemyGraphics.fillRect(1, 1, 14, 14);
        // Main body (dark red)
        enemyGraphics.fillStyle(0x440022);
        enemyGraphics.fillRect(3, 3, 10, 10);
        // Eyes (white)
        enemyGraphics.fillStyle(0xffffff);
        enemyGraphics.fillRect(5, 6, 2, 2);
        enemyGraphics.fillRect(9, 6, 2, 2);
        // Mouth (neon red)
        enemyGraphics.fillStyle(0xff0033);
        enemyGraphics.fillRect(6, 10, 4, 2);
        // Antennae (cyan)
        enemyGraphics.fillStyle(0x00ffff);
        enemyGraphics.fillRect(7, 1, 2, 2);
        enemyGraphics.generateTexture('enemy', 16, 16);
        enemyGraphics.destroy();

        // --- Improved Bullet Sprite (6x10) ---
        const bulletGraphics = this.add.graphics();
        // Neon yellow core
        bulletGraphics.fillStyle(0xffff00);
        bulletGraphics.fillRect(2, 0, 2, 10);
        // Neon blue glow
        bulletGraphics.fillStyle(0x00fff7, 0.7);
        bulletGraphics.fillRect(1, 2, 4, 6);
        bulletGraphics.generateTexture('bullet', 6, 10);
        bulletGraphics.destroy();

        // --- Power-up (unchanged) ---
        const powerupGraphics = this.add.graphics();
        powerupGraphics.fillStyle(0xff00ff);
        powerupGraphics.fillRect(6, 2, 4, 4);
        powerupGraphics.fillRect(4, 4, 8, 8);
        powerupGraphics.fillRect(6, 12, 4, 2);
        powerupGraphics.generateTexture('powerup', 16, 16);
        powerupGraphics.destroy();

        // --- Boss Sprite (32x24, neon, pixel-art) ---
        const bossGraphics = this.add.graphics();
        // Neon purple outline
        bossGraphics.fillStyle(0xaa00ff);
        bossGraphics.fillRect(0, 0, 32, 24);
        // Main body (dark blue)
        bossGraphics.fillStyle(0x222266);
        bossGraphics.fillRect(3, 3, 26, 18);
        // Eyes (red)
        bossGraphics.fillStyle(0xff2222);
        bossGraphics.fillRect(8, 8, 4, 4);
        bossGraphics.fillRect(20, 8, 4, 4);
        // Mouth (neon green)
        bossGraphics.fillStyle(0x00ff99);
        bossGraphics.fillRect(12, 16, 8, 3);
        // Horns (cyan)
        bossGraphics.fillStyle(0x00ffff);
        bossGraphics.fillRect(4, 1, 4, 2);
        bossGraphics.fillRect(24, 1, 4, 2);
        // Neon blue highlights
        bossGraphics.fillStyle(0x00fff7);
        bossGraphics.fillRect(10, 5, 2, 2);
        bossGraphics.fillRect(20, 5, 2, 2);
        bossGraphics.generateTexture('boss', 32, 24);
        bossGraphics.destroy();

        // --- Background tile (unchanged) ---
        const bgGraphics = this.add.graphics();
        bgGraphics.fillStyle(0x000010);
        bgGraphics.fillRect(0, 0, 64, 64);
        // Add random stars
        bgGraphics.fillStyle(0xffffff);
        for (let i = 0; i < 8; i++) {
            const x = Math.floor(Math.random() * 64);
            const y = Math.floor(Math.random() * 64);
            bgGraphics.fillRect(x, y, 1, 1);
        }
        bgGraphics.generateTexture('bg_pixel', 64, 64);
        bgGraphics.destroy();
    }
}