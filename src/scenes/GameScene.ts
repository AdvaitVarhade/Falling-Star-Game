import { PoolManager } from '../components/PoolManager';
import { InputController } from '../components/InputController';
import { GravityWell } from '../components/GravityWell';

/**
 * GameScene - Main gameplay scene
 * Manages all game objects, collision detection, and game state
 */
export class GameScene extends Phaser.Scene {
    private score = 0;
    private lives = 3;
    private gameOver = false;
    
    // Enemy formation settings
    private enemyRows = 5;
    private enemyCols = 8;
    private enemySpacing = 48;
    private enemyDirection = 1; // 1 for right, -1 for left
    private enemySpeed = 30;
    private enemyDropDistance = 32;
    
    // Timing variables
    private lastEnemyMove = 0;
    private enemyMoveDelay = 1000; // ms between enemy movements
    private lastDiveBomb = 0;
    private diveBombDelay = 3000; // ms between dive bomb attempts
    
    // Game objects
    private background!: Phaser.GameObjects.TileSprite;
    private poolManager!: PoolManager;
    private inputController!: InputController;
    private player!: Phaser.Physics.Arcade.Sprite;
    private enemies!: Phaser.Physics.Arcade.Group;
    private diveBombers!: Phaser.Physics.Arcade.Group;
    private bullets!: Phaser.Physics.Arcade.Group;
    private powerups!: Phaser.Physics.Arcade.Group;
    private gravityWells: GravityWell[] = [];
    private neonOverlay!: Phaser.GameObjects.Graphics;
    
    // UI elements
    private scoreText!: Phaser.GameObjects.Text;
    private livesText!: Phaser.GameObjects.Text;
    
    // Player shooting variables
    private lastShot = 0;
    private shotDelay = 150; // ms between shots

    constructor() {
        super({ key: 'GameScene' });
    }
    
    create() {
        // Initialize component systems
        this.setupBackground();
        this.setupPools();
        this.setupInput();
        this.setupPlayer();
        this.setupEnemies();
        this.setupUI();
        this.setupCollisions();
        this.setupEventListeners();
        
        // Start background music loop (silent for now)
        this.cameras.main.fadeIn(500);
        
        console.log('GameScene initialized');
    }
    
    update(time: number, delta: number) {
        if (this.gameOver) return;
        
        // Update component systems
        this.inputController.update();
        this.poolManager.update(delta);
        this.updateBackground(delta);
        this.updatePlayer();
        this.updateEnemies(time);
        this.updateBullets();
        this.updateGravityWells(delta);
        
        // Check win condition
        if (this.enemies.countActive() === 0) {
            this.nextLevel();
        }
    }
    
    setupBackground() {
        // Create scrolling starfield using tile sprite
        this.background = this.add.tileSprite(0, 0, 480, 640, 'bg_pixel')
            .setOrigin(0, 0);
        // Add animated neon gradient overlay
        this.neonOverlay = this.add.graphics();
        this.neonOverlay.setDepth(0.5);
        this.time.addEvent({
            delay: 30,
            loop: true,
            callback: () => {
                this.neonOverlay.clear();
                // Animate gradient position
                const t = this.time.now * 0.0002;
                const color1 = Phaser.Display.Color.Interpolate.ColorWithColor(
                    new Phaser.Display.Color(0, 255, 247),
                    new Phaser.Display.Color(255, 0, 255),
                    1,
                    (Math.sin(t) + 1) / 2
                );
                const color2 = Phaser.Display.Color.Interpolate.ColorWithColor(
                    new Phaser.Display.Color(0, 0, 255),
                    new Phaser.Display.Color(0, 255, 247),
                    1,
                    (Math.cos(t) + 1) / 2
                );
                const grad = this.neonOverlay.createGradient(0, 0, 480, 640, [
                    { offset: 0, color: Phaser.Display.Color.GetColor(color1.r, color1.g, color1.b) },
                    { offset: 1, color: Phaser.Display.Color.GetColor(color2.r, color2.g, color2.b) }
                ]);
                this.neonOverlay.fillStyle(grad, 0.13);
                this.neonOverlay.fillRect(0, 0, 480, 640);
            }
        });
    }
    
    setupPools() {
        // Initialize object pooling system to prevent garbage collection hitches
        // Pools pre-allocate objects and reuse them instead of creating/destroying
        this.poolManager = new PoolManager(this);
        
        // Create pools for different object types
        this.bullets = this.poolManager.createPool('bullets', 'bullet', 20);
        this.powerups = this.poolManager.createPool('powerups', 'powerup', 5);
        this.gravityWells = [];
    }
    
    setupInput() {
        // Abstract input controller handles both keyboard and touch input
        this.inputController = new InputController(this);
    }
    
    setupPlayer() {
        // Create player sprite at bottom center
        this.player = this.physics.add.sprite(240, 580, 'player');
        this.player.setCollideWorldBounds(true);
        this.player.body!.setSize(16, 16);
        
        // Player shooting variables
        this.lastShot = 0;
        this.shotDelay = 150; // ms between shots
    }
    
    setupEnemies() {
        // Create enemy formation group
        this.enemies = this.physics.add.group();
        this.diveBombers = this.physics.add.group();
        
        // Create 5x8 grid of enemies at the top of screen
        const startX = 60;
        const startY = 80;
        
        for (let row = 0; row < this.enemyRows; row++) {
            for (let col = 0; col < this.enemyCols; col++) {
                const x = startX + (col * this.enemySpacing);
                const y = startY + (row * 40);
                
                const enemy = this.physics.add.sprite(x, y, 'enemy');
                enemy.body!.setSize(12, 12);
                enemy.setData('originalX', x);
                enemy.setData('originalY', y);
                enemy.setData('inFormation', true);
                
                this.enemies.add(enemy);
            }
        }
    }
    
    setupUI() {
        // Glassmorphic panel for score and lives
        const panelWidth = 180;
        const panelHeight = 60;
        const panelX = 16;
        const panelY = 12;
        const panelRadius = 16;

        // Glass panel background (semi-transparent, neon border)
        const glassPanel = this.add.graphics();
        glassPanel.fillStyle(0x111122, 0.55);
        glassPanel.fillRoundedRect(panelX, panelY, panelWidth, panelHeight, panelRadius);
        glassPanel.lineStyle(3, 0x00fff7, 1);
        glassPanel.strokeRoundedRect(panelX, panelY, panelWidth, panelHeight, panelRadius);
        glassPanel.setDepth(1);

        // Score display
        this.scoreText = this.add.text(panelX + 18, panelY + 10, 'SCORE: 0', {
            fontSize: '20px',
            color: '#ffffff',
            fontFamily: 'Orbitron, monospace',
            fontStyle: 'bold',
            stroke: '#00fff7',
            strokeThickness: 2,
            shadow: {
                offsetX: 0,
                offsetY: 0,
                color: '#00fff7',
                blur: 8,
                fill: true
            }
        }).setOrigin(0, 0).setDepth(2);

        // Lives display
        this.livesText = this.add.text(panelX + 18, panelY + 34, 'LIVES: 3', {
            fontSize: '18px',
            color: '#ffffff',
            fontFamily: 'Orbitron, monospace',
            fontStyle: 'bold',
            stroke: '#00fff7',
            strokeThickness: 2,
            shadow: {
                offsetX: 0,
                offsetY: 0,
                color: '#00fff7',
                blur: 8,
                fill: true
            }
        }).setOrigin(0, 0).setDepth(2);
    }
    
    setupCollisions() {
        // Bullets vs Enemies
        this.physics.add.overlap(this.bullets, this.enemies, this.hitEnemy, undefined, this);
        this.physics.add.overlap(this.bullets, this.diveBombers, this.hitEnemy, undefined, this);
        
        // Player vs Enemies
        this.physics.add.overlap(this.player, this.enemies, this.hitPlayer, undefined, this);
        this.physics.add.overlap(this.player, this.diveBombers, this.hitPlayer, undefined, this);
        
        // Player vs Powerups
        this.physics.add.overlap(this.player, this.powerups, this.collectPowerup, undefined, this);
    }
    
    setupEventListeners() {
        // Listen for enemy killed events to spawn power-up spawning
        this.events.on('enemyKilled', this.handleEnemyKilled, this);
    }
    
    updateBackground(delta: number) {
        // Scroll the starfield background downward
        this.background.tilePositionY -= 50 * (delta / 1000);
    }
    
    updatePlayer() {
        const input = this.inputController.getInput();
        
        // Move player left/right
        if (input.left) {
            this.player.setVelocityX(-200);
        } else if (input.right) {
            this.player.setVelocityX(200);
        } else {
            this.player.setVelocityX(0);
        }
        
        // Handle shooting
        if (input.shoot && this.time.now - this.lastShot > this.shotDelay) {
            this.shootBullet();
            this.lastShot = this.time.now;
        }
    }
    
    updateEnemies(time: number) {
        if (time - this.lastEnemyMove > this.enemyMoveDelay) {
            this.moveEnemyFormation();
            this.lastEnemyMove = time;
        }
        
        // Attempt dive bomb
        if (time - this.lastDiveBomb > this.diveBombDelay) {
            this.attemptDiveBomb();
            this.lastDiveBomb = time;
        }
        
        // Update dive bombers
        this.diveBombers.children.entries.forEach((enemy: any) => {
            if (enemy.active && enemy.y > 700) {
                // Dive bomber went off screen, return to formation
                this.returnToFormation(enemy);
            }
        });
    }
    
    updateBullets() {
        // Remove bullets that go off screen
        this.bullets.children.entries.forEach((bullet: any) => {
            if (bullet.active && bullet.y < -10) {
                this.poolManager.release('bullets', bullet);
            }
        });
    }
    
    updateGravityWells(delta: number) {
        // Update all active gravity wells
        this.gravityWells.forEach((well, index) => {
            well.update(delta);
            if (!well.active) {
                well.destroy();
                this.gravityWells.splice(index, 1);
            }
        });
    }
    
    moveEnemyFormation() {
        // Move the entire enemy formation as a group
        // This demonstrates Phaser.Actions for batch operations on groups
        
        const activeEnemies = this.enemies.children.entries.filter((enemy: any) => 
            enemy.active && enemy.getData('inFormation')
        );
        
        if (activeEnemies.length === 0) return;
        
        // Check if formation needs to reverse direction
        let shouldReverse = false;
        
        activeEnemies.forEach((enemy: any) => {
            const nextX = enemy.x + (this.enemySpeed * this.enemyDirection);
            if (nextX <= 20 || nextX >= 460) {
                shouldReverse = true;
            }
        });
        
        if (shouldReverse) {
            // Reverse direction and drop down
            this.enemyDirection *= -1;
            Phaser.Actions.IncY(activeEnemies, this.enemyDropDistance);
            
            // Check if enemies reached bottom (game over condition)
            const lowestEnemy = activeEnemies.reduce((lowest: any, enemy: any) => 
                enemy.y > lowest.y ? enemy : lowest
            );
            
            if (lowestEnemy.y > 550) {
                this.endGame();
                return;
            }
        } else {
            // Move horizontally using Phaser.Actions for efficient batch operation
            Phaser.Actions.IncX(activeEnemies, this.enemySpeed * this.enemyDirection);
        }
    }
    
    attemptDiveBomb() {
        // Random enemy occasionally leaves formation for dive bomb attack
        const formationEnemies = this.enemies.children.entries.filter((enemy: any) => 
            enemy.active && enemy.getData('inFormation')
        );
        
        if (formationEnemies.length === 0 || Math.random() > 0.3) return;
        
        // Select random enemy for dive bomb
        const randomEnemy = Phaser.Utils.Array.GetRandom(formationEnemies) as Phaser.Physics.Arcade.Sprite;
        randomEnemy.setData('inFormation', false);
        
        // Remove from formation group and add to dive bombers
        this.enemies.remove(randomEnemy);
        this.diveBombers.add(randomEnemy);
        
        // Set dive bomb trajectory toward player
        const angleToPlayer = Phaser.Math.Angle.Between(
            randomEnemy.x, randomEnemy.y,
            this.player.x, this.player.y
        );
        
        this.physics.velocityFromAngle(
            Phaser.Math.RadToDeg(angleToPlayer),
            150,
            randomEnemy.body!.velocity
        );
    }
    
    returnToFormation(enemy: Phaser.Physics.Arcade.Sprite) {
        // Return dive bomber to formation
        enemy.setData('inFormation', true);
        enemy.setVelocity(0, 0);
        
        // Move back to formation group
        this.diveBombers.remove(enemy);
        this.enemies.add(enemy);
        
        // Reset position to original formation spot
        enemy.x = enemy.getData('originalX');
        enemy.y = enemy.getData('originalY');
    }
    
    shootBullet() {
        // Get bullet from pool to avoid garbage collection
        const bullet = this.poolManager.acquire('bullets');
        if (bullet) {
            bullet.setPosition(this.player.x, this.player.y - 20);
            bullet.setVelocity(0, -400);
            bullet.setActive(true);
            bullet.setVisible(true);
        }
    }
    
    hitEnemy = (bullet: any, enemy: any) => {
        // Handle bullet hitting enemy
        this.poolManager.release('bullets', bullet);
        
        // Remove enemy and update score
        enemy.destroy();
        this.score += 100;
        this.scoreText.setText('SCORE: ' + this.score);
        
        // Emit event for power-up spawning
        this.events.emit('enemyKilled', enemy.x, enemy.y);
    }
    
    hitPlayer = (player: any, enemy: any) => {
        // Handle enemy hitting player
        enemy.destroy();
        this.lives--;
        this.livesText.setText('LIVES: ' + this.lives);
        
        if (this.lives <= 0) {
            this.endGame();
        }
    }
    
    collectPowerup = (player: any, powerup: any) => {
        // Handle player collecting power-up
        this.poolManager.release('powerups', powerup);
        
        // Create gravity well at player position
        const gravityWell = new GravityWell(this, player.x, player.y);
        this.gravityWells.push(gravityWell);
    }
    
    handleEnemyKilled(x: number, y: number) {
        // 20% chance to spawn power-up when enemy is killed
        if (Math.random() < 0.2) {
            const powerup = this.poolManager.acquire('powerups');
            if (powerup) {
                powerup.setPosition(x, y);
                powerup.setVelocity(0, 100);
                powerup.setActive(true);
                powerup.setVisible(true);
            }
        }
    }
    
    nextLevel() {
        // Advance to next level
        this.setupEnemies();
        this.enemySpeed += 10; // Increase difficulty
        this.enemyMoveDelay = Math.max(500, this.enemyMoveDelay - 100);
    }
    
    endGame() {
        this.gameOver = true;
        // Save high score
        const gameData = (this.game as any).gameData;
        if (this.score > gameData.highScore) {
            gameData.highScore = this.score;
            localStorage.setItem('highScore', this.score.toString());
        }
        // Show glassmorphic game over modal
        const centerX = this.cameras.main.width / 2;
        const centerY = this.cameras.main.height / 2;
        const modalWidth = 400;
        const modalHeight = 220;
        const modalRadius = 32;
        // Glass panel background
        const glassModal = this.add.graphics();
        glassModal.fillStyle(0x111122, 0.7);
        glassModal.fillRoundedRect(centerX - modalWidth/2, centerY - modalHeight/2, modalWidth, modalHeight, modalRadius);
        glassModal.lineStyle(4, 0x00fff7, 1);
        glassModal.strokeRoundedRect(centerX - modalWidth/2, centerY - modalHeight/2, modalWidth, modalHeight, modalRadius);
        glassModal.setDepth(10);
        // Game Over text
        this.add.text(centerX, centerY - 60, 'GAME OVER', {
            fontSize: '40px',
            color: '#00fff7',
            fontFamily: 'Orbitron, monospace',
            fontStyle: 'bold',
            stroke: '#ffffff',
            strokeThickness: 4,
            shadow: {
                offsetX: 0,
                offsetY: 0,
                color: '#00fff7',
                blur: 16,
                fill: true
            }
        }).setOrigin(0.5).setDepth(11);
        // Final Score
        this.add.text(centerX, centerY - 10, `FINAL SCORE: ${this.score}`, {
            fontSize: '22px',
            color: '#ffffff',
            fontFamily: 'Orbitron, monospace',
            stroke: '#00fff7',
            strokeThickness: 2,
            shadow: {
                offsetX: 0,
                offsetY: 0,
                color: '#00fff7',
                blur: 8,
                fill: true
            }
        }).setOrigin(0.5).setDepth(11);
        // High Score
        this.add.text(centerX, centerY + 28, `HIGH SCORE: ${gameData.highScore}`, {
            fontSize: '18px',
            color: '#00fff7',
            fontFamily: 'Orbitron, monospace',
            stroke: '#ffffff',
            strokeThickness: 2,
            shadow: {
                offsetX: 0,
                offsetY: 0,
                color: '#00fff7',
                blur: 8,
                fill: true
            }
        }).setOrigin(0.5).setDepth(11);
        // Restart Button
        const restartText = this.add.text(centerX, centerY + 70, 'TAP TO RESTART', {
            fontSize: '20px',
            color: '#ffffff',
            fontFamily: 'Orbitron, monospace',
            backgroundColor: 'rgba(0,255,247,0.12)',
            padding: { left: 18, right: 18, top: 8, bottom: 8 },
            stroke: '#00fff7',
            strokeThickness: 2,
            shadow: {
                offsetX: 0,
                offsetY: 0,
                color: '#00fff7',
                blur: 8,
                fill: true
            }
        }).setOrigin(0.5).setDepth(11);
        // Restart on input
        this.input.once('pointerdown', () => {
            this.scene.restart();
        });
    }
}