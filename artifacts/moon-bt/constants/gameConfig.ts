export type GameStatus = 'playing' | 'paused' | 'gameover' | 'victory';
export type EnemyType = 'walker' | 'flyer' | 'tank' | 'boss';

export interface PlayerState {
  x: number; y: number;
  vx: number; vy: number;
  health: number;
  facingRight: boolean;
  isGrounded: boolean;
  shootCooldown: number;
  invincible: number;
  animFrame: number;
  animTimer: number;
}

export interface EnemyState {
  id: string;
  type: EnemyType;
  x: number; y: number;
  vx: number; vy: number;
  health: number;
  maxHealth: number;
  shootCooldown: number;
  animFrame: number;
  animTimer: number;
  sinOffset: number;
  phase: number;
}

export interface BulletState {
  id: string;
  x: number; y: number;
  vx: number; vy: number;
  isPlayer: boolean;
  damage: number;
}

export interface ExplosionState {
  id: string;
  x: number; y: number;
  frame: number;
  maxFrames: number;
  maxRadius: number;
}

export interface MoonGameState {
  status: GameStatus;
  level: number;
  score: number;
  lives: number;
  player: PlayerState;
  enemies: EnemyState[];
  bullets: BulletState[];
  explosions: ExplosionState[];
  scrollX: number;
  spawnTimer: number;
  spawnInterval: number;
  enemiesSpawned: number;
  enemiesKilled: number;
  totalEnemies: number;
  frameCount: number;
}

export interface GameLayout {
  screenW: number;
  screenH: number;
  hudH: number;
  controlsH: number;
  gameAreaH: number;
  groundY: number;
}

// Player constants
export const PLAYER_W = 36;
export const PLAYER_H = 50;
export const PLAYER_MAX_HEALTH = 6;
export const PLAYER_SPEED = 4.2;
export const JUMP_FORCE = -13;
export const GRAVITY = 0.52;
export const PLAYER_SHOOT_CD = 18;
export const PLAYER_BULLET_SPEED = 10;
export const PLAYER_INVINCIBLE_FRAMES = 90;

export const ENEMY_CONFIG: Record<
  EnemyType,
  { w: number; h: number; health: number; speed: number; shootInterval: number; damage: number; score: number; bulletSpeed: number }
> = {
  walker: { w: 38, h: 34, health: 2, speed: 1.4, shootInterval: 110, damage: 1, score: 100, bulletSpeed: 3.5 },
  flyer:  { w: 44, h: 30, health: 1, speed: 1.2, shootInterval: 80,  damage: 1, score: 150, bulletSpeed: 4.5 },
  tank:   { w: 54, h: 46, health: 6, speed: 0.7, shootInterval: 160, damage: 2, score: 300, bulletSpeed: 3.0 },
  boss:   { w: 84, h: 74, health: 25, speed: 0.9, shootInterval: 50, damage: 3, score: 2000, bulletSpeed: 5.0 },
};

export interface LevelConfig {
  enemies: number;
  types: EnemyType[];
  spawnInterval: number;
}

export const LEVELS: LevelConfig[] = [
  { enemies: 8,  types: ['walker'],                  spawnInterval: 200 },
  { enemies: 10, types: ['walker', 'flyer'],         spawnInterval: 170 },
  { enemies: 12, types: ['walker', 'flyer', 'tank'], spawnInterval: 150 },
  { enemies: 14, types: ['walker', 'flyer', 'tank'], spawnInterval: 130 },
  { enemies: 16, types: ['flyer', 'tank'],           spawnInterval: 110 },
  { enemies: 12, types: ['walker', 'tank'],          spawnInterval: 100 },
  { enemies: 5,  types: ['boss'],                    spawnInterval: 500 },
  { enemies: 8,  types: ['boss', 'walker'],          spawnInterval: 300 },
];
