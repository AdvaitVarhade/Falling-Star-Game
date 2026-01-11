import React, { useEffect, useRef } from 'react';
import Phaser from 'phaser';
import { phaserConfig } from './config/phaserConfig';
import { BootScene } from './scenes/BootScene';
import { PreloadScene } from './scenes/PreloadScene';
import { GameScene } from './scenes/GameScene';

function App() {
  const gameRef = useRef<Phaser.Game | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (containerRef.current && !gameRef.current) {
      // Create Phaser game configuration
      const config = {
        ...phaserConfig,
        parent: containerRef.current,
        scene: [BootScene, PreloadScene, GameScene]
      };

      // Initialize Phaser game
      gameRef.current = new Phaser.Game(config);

      // Global game state
      if (gameRef.current) {
        (gameRef.current as any).gameData = {
          score: 0,
          lives: 3,
          level: 1,
          highScore: localStorage.getItem('highScore') || 0
        };
      }
    }

    // Cleanup function
    return () => {
      if (gameRef.current) {
        gameRef.current.destroy(true);
        gameRef.current = null;
      }
    };
  }, []);

  return (
    <div className="min-h-screen bg-gray-900 flex items-center justify-center p-4">
      <div className="text-center">
        <h1 className="text-3xl font-bold text-white mb-4">Pixel Space Shooter</h1>
        <div 
          ref={containerRef}
          className="border-2 border-blue-500 shadow-lg shadow-blue-500/20 rounded-lg overflow-hidden"
          style={{ width: '480px', height: '640px' }}
        />
        <div className="mt-4 text-sm text-gray-400 space-y-1">
          <p><strong>Desktop:</strong> Arrow keys or WASD to move, Space to shoot</p>
          <p><strong>Mobile:</strong> Touch left/right to move, center to shoot</p>
        </div>
      </div>
    </div>
  );
}

export default App;