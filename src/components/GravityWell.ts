/**
 * GravityWell - Power-up component that slows enemy movement
 * 
 * Creates a circular zone that applies velocity modifiers to enemies
 * within its radius. Demonstrates custom Phaser.GameObjects.Zone usage
 * with physics integration for area-of-effect gameplay mechanics.
 */
export class GravityWell extends Phaser.GameObjects.Zone {
    private radius: number;
    private duration: number;
    private velocityScale: number;
    private timeRemaining: number;
    private visualRing!: Phaser.GameObjects.Graphics;
    private particles: Array<{sprite: Phaser.GameObjects.Arc, angle: number, speed: number}> = [];
    private affectedEnemies = new Set<Phaser.Physics.Arcade.Sprite>();

    constructor(scene: Phaser.Scene, x: number, y: number) {
        super(scene, x, y, 120, 120); // 120px diameter
        
        // Add to scene
        scene.add.existing(this);
        
        // Configuration
        this.radius = 60;
        this.duration = 5000; // 5 seconds
        this.velocityScale = 0.5; // Slow enemies to 50% speed
        this.timeRemaining = this.duration;
        
        // Visual effects
        this.createVisualEffects();
        
        console.log(`Gravity well created at (${x}, ${y})`);
    }
    
    createVisualEffects() {
        // Create pulsing visual indicator
        this.visualRing = this.scene.add.graphics();
        this.updateVisualRing();
        
        // Create particle effect (simple circles for now)
        this.particles = [];
        for (let i = 0; i < 8; i++) {
            const angle = (i / 8) * Math.PI * 2;
            const particleX = this.x + Math.cos(angle) * this.radius * 0.7;
            const particleY = this.y + Math.sin(angle) * this.radius * 0.7;
            
            const particle = this.scene.add.circle(particleX, particleY, 2, 0xff00ff, 0.8);
            this.particles.push({
                sprite: particle,
                angle: angle,
                speed: 0.02
            });
        }
    }
    
    updateVisualRing() {
        if (!this.visualRing) return;
        
        this.visualRing.clear();
        
        // Calculate alpha based on remaining time
        const alpha = this.timeRemaining / this.duration;
        const pulseAlpha = alpha * (0.3 + 0.2 * Math.sin(this.scene.time.now * 0.01));
        
        // Draw outer ring
        this.visualRing.lineStyle(3, 0xff00ff, pulseAlpha);
        this.visualRing.strokeCircle(this.x, this.y, this.radius);
        
        // Draw inner ring
        this.visualRing.lineStyle(1, 0xff00ff, pulseAlpha * 0.5);
        this.visualRing.strokeCircle(this.x, this.y, this.radius * 0.5);
    }
    
    update(delta: number) {
        // Update remaining time
        this.timeRemaining -= delta;
        
        if (this.timeRemaining <= 0) {
            this.deactivate();
            return;
        }
        
        // Update visual effects
        this.updateVisualRing();
        this.updateParticles();
        
        // Apply gravity well effect to nearby enemies
        this.applyGravityEffect();
    }
    
    updateParticles() {
        this.particles.forEach((particle, index) => {
            // Rotate particles around the gravity well
            particle.angle += particle.speed;
            
            const distance = this.radius * 0.7 * (this.timeRemaining / this.duration);
            const x = this.x + Math.cos(particle.angle) * distance;
            const y = this.y + Math.sin(particle.angle) * distance;
            
            particle.sprite.setPosition(x, y);
            particle.sprite.setAlpha(this.timeRemaining / this.duration);
        });
    }
    
    applyGravityEffect() {
        // Get all enemy groups from the scene
        const gameScene = this.scene as any;
        const enemies = gameScene.enemies;
        const diveBombers = gameScene.diveBombers;
        
        // Check enemies in formation
        if (enemies) {
            enemies.children.entries.forEach((enemy: Phaser.Physics.Arcade.Sprite) => {
                if (enemy.active) {
                    this.checkAndApplyEffect(enemy);
                }
            });
        }
        
        // Check dive bombing enemies
        if (diveBombers) {
            diveBombers.children.entries.forEach((enemy: Phaser.Physics.Arcade.Sprite) => {
                if (enemy.active) {
                    this.checkAndApplyEffect(enemy);
                }
            });
        }
    }
    
    checkAndApplyEffect(enemy: Phaser.Physics.Arcade.Sprite) {
        const distance = Phaser.Math.Distance.Between(
            this.x, this.y, enemy.x, enemy.y
        );
        
        if (distance <= this.radius) {
            // Enemy is within gravity well radius
            if (!this.affectedEnemies.has(enemy)) {
                // First time in well - store original velocity and apply effect
                enemy.setData('originalVelocityX', enemy.body!.velocity.x);
                enemy.setData('originalVelocityY', enemy.body!.velocity.y);
                enemy.setData('inGravityWell', true);
                
                this.affectedEnemies.add(enemy);
                
                // Apply velocity scaling - slows enemy movement by 50%
                enemy.body!.velocity.x *= this.velocityScale;
                enemy.body!.velocity.y *= this.velocityScale;
                
                // Visual effect on enemy
                enemy.setTint(0xff00ff);
            }
        } else {
            // Enemy left the gravity well
            if (this.affectedEnemies.has(enemy)) {
                this.removeEffectFromEnemy(enemy);
            }
        }
    }
    
    removeEffectFromEnemy(enemy: Phaser.Physics.Arcade.Sprite) {
        if (!enemy.active) return;
        
        // Restore original velocity
        const originalVelX = enemy.getData('originalVelocityX') || 0;
        const originalVelY = enemy.getData('originalVelocityY') || 0;
        
        enemy.body!.velocity.x = originalVelX;
        enemy.body!.velocity.y = originalVelY;
        
        // Clear effect data
        enemy.removeData('originalVelocityX');
        enemy.removeData('originalVelocityY');
        enemy.removeData('inGravityWell');
        
        // Remove visual effect
        enemy.clearTint();
        
        this.affectedEnemies.delete(enemy);
    }
    
    deactivate() {
        // Remove effects from all affected enemies
        this.affectedEnemies.forEach(enemy => {
            this.removeEffectFromEnemy(enemy);
        });
        
        // Clean up visual effects
        if (this.visualRing) {
            this.visualRing.destroy();
        }
        
        this.particles.forEach(particle => {
            particle.sprite.destroy();
        });
        
        // Mark as inactive for removal
        this.active = false;
        
        console.log('Gravity well deactivated');
    }
    
    destroy() {
        this.deactivate();
        super.destroy();
    }
}