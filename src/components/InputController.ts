/**
 * InputController - Input abstraction for keyboard and touch
 * 
 * Provides unified interface for both desktop keyboard controls
 * and mobile touch zones for cross-platform compatibility
 */
export class InputController {
    private scene: Phaser.Scene;
    private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
    private wasd!: any;
    private spaceBar!: Phaser.Input.Keyboard.Key;
    private leftZone!: Phaser.GameObjects.Zone;
    private rightZone!: Phaser.GameObjects.Zone;
    private shootZone!: Phaser.GameObjects.Zone;
    
    // Input state
    private inputState = {
        left: false,
        right: false,
        shoot: false
    };

    constructor(scene: Phaser.Scene) {
        this.scene = scene;
        this.setupKeyboard();
        this.setupTouch();
    }
    
    setupKeyboard() {
        // Create cursor keys
        this.cursors = this.scene.input.keyboard!.createCursorKeys();
        
        // Add WASD keys
        this.wasd = this.scene.input.keyboard!.addKeys('W,S,A,D');
        
        // Add space bar for shooting
        this.spaceBar = this.scene.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
    }
    
    setupTouch() {
        const width = this.scene.cameras.main.width;
        const height = this.scene.cameras.main.height;
        
        // Create invisible touch zones for mobile controls
        // Left side for moving left
        this.leftZone = this.scene.add.zone(0, 0, width / 3, height)
            .setOrigin(0, 0)
            .setInteractive()
            .on('pointerdown', () => {
                this.inputState.left = true;
            })
            .on('pointerup', () => {
                this.inputState.left = false;
            })
            .on('pointerout', () => {
                this.inputState.left = false;
            });
        
        // Right side for moving right
        this.rightZone = this.scene.add.zone(width * 2/3, 0, width / 3, height)
            .setOrigin(0, 0)
            .setInteractive()
            .on('pointerdown', () => {
                this.inputState.right = true;
            })
            .on('pointerup', () => {
                this.inputState.right = false;
            })
            .on('pointerout', () => {
                this.inputState.right = false;
            });
        
        // Center zone for shooting
        this.shootZone = this.scene.add.zone(width / 3, 0, width / 3, height)
            .setOrigin(0, 0)
            .setInteractive()
            .on('pointerdown', () => {
                this.inputState.shoot = true;
            })
            .on('pointerup', () => {
                this.inputState.shoot = false;
            })
            .on('pointerout', () => {
                this.inputState.shoot = false;
            });
        
        // Visual indicators for touch zones (optional, can be disabled)
        if (this.scene.sys.game.device.input.touch) {
            this.createTouchIndicators();
        }
    }
    
    createTouchIndicators() {
        // Glassy neon style for touch controls
        const glassAlpha = 0.32;
        const neonColor = 0x00fff7;
        const fontFamily = 'Orbitron, monospace';
        // Left button
        const leftBtn = this.scene.add.graphics();
        leftBtn.fillStyle(0x111122, glassAlpha);
        leftBtn.fillRoundedRect(40, 520, 72, 72, 36);
        leftBtn.lineStyle(4, neonColor, 1);
        leftBtn.strokeRoundedRect(40, 520, 72, 72, 36);
        leftBtn.setDepth(10);
        this.scene.add.text(76, 556, '◀', {
            fontSize: '38px',
            color: '#00fff7',
            fontFamily,
            fontStyle: 'bold',
            stroke: '#ffffff',
            strokeThickness: 2,
            shadow: { offsetX: 0, offsetY: 0, color: '#00fff7', blur: 8, fill: true }
        }).setOrigin(0.5).setDepth(11);
        // Right button
        const rightBtn = this.scene.add.graphics();
        rightBtn.fillStyle(0x111122, glassAlpha);
        rightBtn.fillRoundedRect(368, 520, 72, 72, 36);
        rightBtn.lineStyle(4, neonColor, 1);
        rightBtn.strokeRoundedRect(368, 520, 72, 72, 36);
        rightBtn.setDepth(10);
        this.scene.add.text(404, 556, '▶', {
            fontSize: '38px',
            color: '#00fff7',
            fontFamily,
            fontStyle: 'bold',
            stroke: '#ffffff',
            strokeThickness: 2,
            shadow: { offsetX: 0, offsetY: 0, color: '#00fff7', blur: 8, fill: true }
        }).setOrigin(0.5).setDepth(11);
        // Fire button
        const fireBtn = this.scene.add.graphics();
        fireBtn.fillStyle(0x111122, glassAlpha);
        fireBtn.fillRoundedRect(180, 520, 120, 72, 36);
        fireBtn.lineStyle(4, neonColor, 1);
        fireBtn.strokeRoundedRect(180, 520, 120, 72, 36);
        fireBtn.setDepth(10);
        this.scene.add.text(240, 556, 'FIRE', {
            fontSize: '22px',
            color: '#00fff7',
            fontFamily,
            fontStyle: 'bold',
            stroke: '#ffffff',
            strokeThickness: 2,
            shadow: { offsetX: 0, offsetY: 0, color: '#00fff7', blur: 8, fill: true }
        }).setOrigin(0.5).setDepth(11);
    }
    
    update() {
        // Reset input state
        this.inputState.left = false;
        this.inputState.right = false;
        this.inputState.shoot = false;

        // Update input state from keyboard
        if (this.cursors.left.isDown || this.wasd.A.isDown) {
            this.inputState.left = true;
        }
        if (this.cursors.right.isDown || this.wasd.D.isDown) {
            this.inputState.right = true;
        }
        if (this.spaceBar.isDown || this.cursors.up.isDown || this.wasd.W.isDown) {
            this.inputState.shoot = true;
        }
    }
    
    getInput() {
        return {
            left: this.inputState.left,
            right: this.inputState.right,
            shoot: this.inputState.shoot
        };
    }
    
    reset() {
        // Reset all input states
        this.inputState = {
            left: false,
            right: false,
            shoot: false
        };
    }
}