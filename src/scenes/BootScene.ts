/**
 * BootScene - Initial scene that sets up the game environment
 * Handles scale manager setup and provides smooth transitions
 */
export class BootScene extends Phaser.Scene {
    constructor() {
        super({ key: 'BootScene' });
    }
    
    create() {
        // Set up scale manager for different screen sizes
        this.scale.on('orientationchange', this.handleOrientationChange, this);
        this.scale.on('resize', this.handleResize, this);
        
        // Create fade transition
        this.cameras.main.setBackgroundColor('#000010');
        this.cameras.main.fadeIn(500, 0, 0, 16);
        
        // Glassmorphic loading panel
        const centerX = this.cameras.main.width / 2;
        const centerY = this.cameras.main.height / 2;
        const panelWidth = 340;
        const panelHeight = 80;
        const panelRadius = 24;
        const glassPanel = this.add.graphics();
        glassPanel.fillStyle(0x111122, 0.7);
        glassPanel.fillRoundedRect(centerX - panelWidth/2, centerY - panelHeight/2, panelWidth, panelHeight, panelRadius);
        glassPanel.lineStyle(3, 0x00fff7, 1);
        glassPanel.strokeRoundedRect(centerX - panelWidth/2, centerY - panelHeight/2, panelWidth, panelHeight, panelRadius);
        glassPanel.setDepth(1);
        
        // Add loading text
        this.add.text(centerX, centerY, 'INITIALIZING...', {
            fontSize: '28px',
            color: '#00fff7',
            fontFamily: 'Orbitron, monospace',
            fontStyle: 'bold',
            stroke: '#ffffff',
            strokeThickness: 2,
            shadow: {
                offsetX: 0,
                offsetY: 0,
                color: '#00fff7',
                blur: 10,
                fill: true
            }
        }).setOrigin(0.5).setDepth(2);
        
        // Proceed to preload scene after a brief delay
        this.time.delayedCall(1000, () => {
            this.cameras.main.fadeOut(500, 0, 0, 16);
            this.cameras.main.once('camerafadeoutcomplete', () => {
                this.scene.start('PreloadScene');
            });
        });
    }
    
    handleOrientationChange() {
        // Handle orientation changes for mobile devices
        this.scale.refresh();
    }
    
    handleResize(gameSize: any) {
        // Handle window resize events
        const width = gameSize.width;
        const height = gameSize.height;
        
        this.cameras.resize(width, height);
    }
}