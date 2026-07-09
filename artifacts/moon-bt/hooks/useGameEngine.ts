import { useRef, useState, useEffect, useCallback } from 'react';
import {
  MoonGameState, GameLayout, PlayerState, EnemyType,
  PLAYER_W, PLAYER_H, PLAYER_MAX_HEALTH, PLAYER_SPEED,
  JUMP_FORCE, GRAVITY, PLAYER_SHOOT_CD, PLAYER_BULLET_SPEED,
  PLAYER_INVINCIBLE_FRAMES, ENEMY_CONFIG, LEVELS,
} from '@/constants/gameConfig';

export interface GameControls {
  pressLeft: () => void; releaseLeft: () => void;
  pressRight: () => void; releaseRight: () => void;
  pressJump: () => void; releaseJump: () => void;
  pressShoot: () => void; releaseShoot: () => void;
  togglePause: () => void;
}

let _eid = 0;
function uid() { return `e${++_eid}_${Date.now()}`; }

function mkPlayer(layout: GameLayout): PlayerState {
  return {
    x: 80, y: layout.groundY - PLAYER_H,
    vx: 0, vy: 0,
    health: PLAYER_MAX_HEALTH,
    facingRight: true, isGrounded: true,
    shootCooldown: 0, invincible: 0,
    animFrame: 0, animTimer: 0,
  };
}

function mkEnemy(type: EnemyType, layout: GameLayout) {
  const cfg = ENEMY_CONFIG[type];
  const y = type === 'flyer'
    ? layout.hudH + layout.gameAreaH * 0.28
    : layout.groundY - cfg.h;
  return {
    id: uid(), type,
    x: layout.screenW + 40 + Math.random() * 80,
    y, vx: -cfg.speed, vy: 0,
    health: cfg.health, maxHealth: cfg.health,
    shootCooldown: Math.floor(Math.random() * cfg.shootInterval),
    animFrame: 0, animTimer: 0,
    sinOffset: Math.random() * Math.PI * 2,
    phase: 0,
  };
}

function aabb(ax: number, ay: number, aw: number, ah: number,
              bx: number, by: number, bw: number, bh: number) {
  return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
}

export function useGameEngine(layout: GameLayout) {
  const sRef = useRef<MoonGameState | null>(null);
  const inp = useRef({ left: false, right: false, jump: false, shoot: false, jumpUsed: false });
  const [, setTick] = useState(0);
  const force = useCallback(() => setTick(t => t + 1), []);

  const mkState = useCallback((level: number, score: number, lives: number): MoonGameState => {
    const lc = LEVELS[Math.min(level - 1, LEVELS.length - 1)];
    return {
      status: 'playing', level, score, lives,
      player: mkPlayer(layout),
      enemies: [], bullets: [], explosions: [],
      scrollX: 0, spawnTimer: 0, spawnInterval: lc.spawnInterval,
      enemiesSpawned: 0, enemiesKilled: 0, totalEnemies: lc.enemies,
      frameCount: 0,
    };
  }, [layout]);

  const startGame = useCallback(() => {
    sRef.current = mkState(1, 0, 3);
    force();
  }, [mkState, force]);

  const resetGame = useCallback(() => {
    sRef.current = null;
    force();
  }, [force]);

  const controls: GameControls = {
    pressLeft:    () => { inp.current.left  = true; },
    releaseLeft:  () => { inp.current.left  = false; },
    pressRight:   () => { inp.current.right = true; },
    releaseRight: () => { inp.current.right = false; },
    pressJump:    () => { inp.current.jump  = true; },
    releaseJump:  () => { inp.current.jump  = false; inp.current.jumpUsed = false; },
    pressShoot:   () => { inp.current.shoot = true; },
    releaseShoot: () => { inp.current.shoot = false; },
    togglePause: () => {
      if (!sRef.current) return;
      sRef.current.status = sRef.current.status === 'paused' ? 'playing' : 'paused';
      force();
    },
  };

  useEffect(() => {
    let bid = 0, xid = 0;

    const loop = () => {
      const s = sRef.current;
      if (!s || s.status !== 'playing') return;
      const i = inp.current;
      s.frameCount++;
      const p = s.player;

      // ---- Player movement ----
      if (i.left)       { p.vx = -PLAYER_SPEED; p.facingRight = false; }
      else if (i.right) { p.vx =  PLAYER_SPEED; p.facingRight = true; }
      else              { p.vx *= 0.65; }

      if (i.jump && !i.jumpUsed && p.isGrounded) {
        p.vy = JUMP_FORCE; p.isGrounded = false; i.jumpUsed = true;
      }
      if (!p.isGrounded) p.vy += GRAVITY;
      p.x += p.vx; p.y += p.vy;

      if (p.y + PLAYER_H >= layout.groundY) {
        p.y = layout.groundY - PLAYER_H; p.vy = 0; p.isGrounded = true;
      }
      if (p.y < layout.hudH) { p.y = layout.hudH; p.vy = 0; }
      p.x = Math.max(4, Math.min(layout.screenW - PLAYER_W - 4, p.x));

      if (p.shootCooldown > 0) p.shootCooldown--;
      if (i.shoot && p.shootCooldown === 0) {
        s.bullets.push({
          id: `pb${++bid}`,
          x: p.facingRight ? p.x + PLAYER_W + 2 : p.x - 18,
          y: p.y + PLAYER_H * 0.48,
          vx: p.facingRight ? PLAYER_BULLET_SPEED : -PLAYER_BULLET_SPEED,
          vy: 0, isPlayer: true, damage: 1,
        });
        p.shootCooldown = PLAYER_SHOOT_CD;
      }
      if (p.invincible > 0) p.invincible--;
      p.animTimer++;
      if (p.animTimer >= 8) { p.animFrame = (p.animFrame + 1) % 4; p.animTimer = 0; }

      // ---- World scroll ----
      s.scrollX += 1.5;

      // ---- Spawn enemies ----
      s.spawnTimer++;
      const lc = LEVELS[Math.min(s.level - 1, LEVELS.length - 1)];
      if (s.spawnTimer >= s.spawnInterval && s.enemiesSpawned < s.totalEnemies) {
        const t = lc.types[Math.floor(Math.random() * lc.types.length)];
        s.enemies.push(mkEnemy(t, layout));
        s.enemiesSpawned++;
        s.spawnTimer = 0;
      }

      // ---- Update enemies ----
      for (let ei = s.enemies.length - 1; ei >= 0; ei--) {
        const e = s.enemies[ei];
        const ec = ENEMY_CONFIG[e.type];

        if (e.type === 'flyer') {
          e.x += e.vx;
          e.sinOffset += 0.04;
          e.y = layout.hudH + layout.gameAreaH * 0.28 + Math.sin(e.sinOffset) * 55;
        } else if (e.type === 'boss') {
          e.phase += 0.015;
          if (e.x < layout.screenW * 0.33) e.vx = Math.abs(e.vx);
          if (e.x > layout.screenW * 0.85) e.vx = -Math.abs(e.vx);
          e.x += e.vx;
          if (e.health < e.maxHealth * 0.5) {
            e.y = layout.groundY - ec.h - 5 + Math.sin(e.phase * 3) * 35;
          }
        } else {
          e.vy += GRAVITY; e.x += e.vx; e.y += e.vy;
          if (e.y + ec.h >= layout.groundY) { e.y = layout.groundY - ec.h; e.vy = 0; }
        }

        // Enemy shoot
        e.shootCooldown--;
        if (e.shootCooldown <= 0) {
          const dir = (p.x + PLAYER_W / 2 >= e.x + ec.w / 2) ? 1 : -1;
          const bvy = e.type === 'boss' ? (p.y > e.y ? 1.5 : -0.8) : 0;
          s.bullets.push({
            id: `eb${++bid}`,
            x: dir > 0 ? e.x + ec.w : e.x - 12,
            y: e.y + ec.h * 0.4,
            vx: dir * ec.bulletSpeed, vy: bvy,
            isPlayer: false, damage: ec.damage,
          });
          e.shootCooldown = ec.shootInterval + Math.floor(Math.random() * 30);
        }
        e.animTimer++; if (e.animTimer >= 10) { e.animFrame = (e.animFrame + 1) % 4; e.animTimer = 0; }
        if (e.x + ec.w < -140) s.enemies.splice(ei, 1);
      }

      // ---- Update bullets ----
      for (let bi = s.bullets.length - 1; bi >= 0; bi--) {
        const b = s.bullets[bi];
        b.x += b.vx; b.y += b.vy;

        if (b.x > layout.screenW + 90 || b.x < -90 || b.y < layout.hudH - 30 || b.y > layout.groundY + 30) {
          s.bullets.splice(bi, 1); continue;
        }

        if (b.isPlayer) {
          let hi = -1;
          for (let ei = 0; ei < s.enemies.length; ei++) {
            const e = s.enemies[ei];
            const ec = ENEMY_CONFIG[e.type];
            if (aabb(b.x, b.y, 14, 6, e.x, e.y, ec.w, ec.h)) { hi = ei; break; }
          }
          if (hi >= 0) {
            const e = s.enemies[hi];
            e.health -= b.damage;
            s.bullets.splice(bi, 1);
            if (e.health <= 0) {
              const ec = ENEMY_CONFIG[e.type];
              s.score += ec.score; s.enemiesKilled++;
              s.explosions.push({
                id: `x${++xid}`, x: e.x + ec.w / 2, y: e.y + ec.h / 2,
                frame: 0, maxFrames: e.type === 'boss' ? 32 : 18,
                maxRadius: e.type === 'boss' ? 100 : 50,
              });
              s.enemies.splice(hi, 1);
            }
            continue;
          }
        } else if (p.invincible === 0) {
          if (aabb(b.x, b.y, 10, 10, p.x + 5, p.y + 5, PLAYER_W - 10, PLAYER_H - 10)) {
            p.health -= b.damage; p.invincible = PLAYER_INVINCIBLE_FRAMES;
            s.bullets.splice(bi, 1);
            if (p.health <= 0) {
              s.lives--;
              s.explosions.push({ id: `x${++xid}`, x: p.x + PLAYER_W / 2, y: p.y + PLAYER_H / 2, frame: 0, maxFrames: 25, maxRadius: 70 });
              if (s.lives <= 0) { s.status = 'gameover'; force(); return; }
              else s.player = { ...mkPlayer(layout), invincible: 150 };
            }
            continue;
          }
        }
      }

      // ---- Enemy body → player ----
      if (p.invincible === 0) {
        for (const e of s.enemies) {
          const ec = ENEMY_CONFIG[e.type];
          if (aabb(p.x + 5, p.y + 5, PLAYER_W - 10, PLAYER_H - 10, e.x, e.y, ec.w, ec.h)) {
            p.health -= 1; p.invincible = PLAYER_INVINCIBLE_FRAMES;
            if (p.health <= 0) {
              s.lives--;
              s.explosions.push({ id: `x${++xid}`, x: p.x + PLAYER_W / 2, y: p.y + PLAYER_H / 2, frame: 0, maxFrames: 25, maxRadius: 70 });
              if (s.lives <= 0) { s.status = 'gameover'; force(); return; }
              else s.player = { ...mkPlayer(layout), invincible: 150 };
            }
            break;
          }
        }
      }

      // ---- Explosions ----
      for (let xi = s.explosions.length - 1; xi >= 0; xi--) {
        s.explosions[xi].frame++;
        if (s.explosions[xi].frame >= s.explosions[xi].maxFrames) s.explosions.splice(xi, 1);
      }

      // ---- Level complete ----
      if (s.enemiesKilled >= s.totalEnemies && s.enemies.length === 0 && s.enemiesSpawned >= s.totalEnemies) {
        const next = s.level + 1;
        if (next > LEVELS.length) { s.status = 'victory'; force(); return; }
        sRef.current = mkState(next, s.score, s.lives);
      }

      force();
    };

    const iv = setInterval(loop, 16);
    return () => clearInterval(iv);
  }, [layout, mkState, force]);

  return { snapshot: sRef.current, controls, startGame, resetGame };
}
