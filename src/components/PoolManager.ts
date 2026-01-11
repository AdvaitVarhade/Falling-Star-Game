/**
 * PoolManager - Generic object pooling system
 * 
 * Object pooling prevents garbage collection hitches by pre-allocating
 * objects and reusing them instead of creating/destroying during gameplay.
 * This is critical for maintaining 60fps on mobile devices.
 */
export class PoolManager {
    private scene: Phaser.Scene;
    private pools = new Map<string, Phaser.Physics.Arcade.Group>();

    constructor(scene: Phaser.Scene) {
        this.scene = scene;
    }
    
    /**
     * Create a new pool for a specific object type
     * @param key - Pool identifier
     * @param texture - Phaser texture key
     * @param size - Initial pool size
     * @returns The created group
     */
    createPool(key: string, texture: string, size: number): Phaser.Physics.Arcade.Group {
        const group = this.scene.physics.add.group({
            defaultKey: texture,
            maxSize: size * 2, // Allow growth beyond initial size
            createCallback: (gameObject: Phaser.GameObjects.GameObject) => {
                // Configure newly created objects
                const sprite = gameObject as Phaser.Physics.Arcade.Sprite;
                sprite.setActive(false);
                sprite.setVisible(false);
                sprite.body!.enable = false;
            }
        });
        
        // Pre-populate the pool to avoid allocations during gameplay
        for (let i = 0; i < size; i++) {
            const obj = group.create(0, 0, texture) as Phaser.Physics.Arcade.Sprite;
            obj.setActive(false);
            obj.setVisible(false);
            obj.body!.enable = false;
        }
        
        this.pools.set(key, group);
        return group;
    }
    
    /**
     * Acquire an object from the pool
     * @param key - Pool identifier
     * @returns Available object or null
     */
    acquire(key: string): Phaser.Physics.Arcade.Sprite | null {
        const pool = this.pools.get(key);
        if (!pool) return null;
        
        // Get first inactive object
        const obj = pool.getFirstDead(false) as Phaser.Physics.Arcade.Sprite;
        if (obj) {
            obj.setActive(true);
            obj.setVisible(true);
            obj.body!.enable = true;
            obj.body!.setSize(obj.width, obj.height); // Reset collision bounds
            return obj;
        }
        
        // If no inactive objects available, create new one if under max size
        if (pool.children.size < pool.maxSize!) {
            return pool.create(0, 0, pool.defaultKey) as Phaser.Physics.Arcade.Sprite;
        }
        
        return null;
    }
    
    /**
     * Release an object back to the pool
     * @param key - Pool identifier
     * @param obj - Object to release
     */
    release(key: string, obj: Phaser.Physics.Arcade.Sprite): void {
        if (!obj || !obj.active) return;
        
        // Reset object state
        obj.setActive(false);
        obj.setVisible(false);
        obj.body!.enable = false;
        obj.setVelocity(0, 0);
        obj.setPosition(0, 0);
        obj.setRotation(0);
        obj.setScale(1, 1);
        obj.setTint(0xffffff);
        
        // Clear any custom data
        obj.data = {};
    }
    
    /**
     * Update all pools (called from scene update)
     * @param delta - Time delta
     */
    update(delta: number): void {
        // Perform any pool maintenance here
        // Currently no automatic cleanup needed, but could add:
        // - Automatic release of off-screen objects
        // - Pool size optimization
        // - Memory usage monitoring
    }
    
    /**
     * Get pool statistics for debugging
     * @param key - Pool identifier
     * @returns Pool stats
     */
    getPoolStats(key: string) {
        const pool = this.pools.get(key);
        if (!pool) return null;
        
        const active = pool.countActive();
        const inactive = pool.children.size - active;
        
        return {
            total: pool.children.size,
            active,
            inactive,
            maxSize: pool.maxSize
        };
    }
}