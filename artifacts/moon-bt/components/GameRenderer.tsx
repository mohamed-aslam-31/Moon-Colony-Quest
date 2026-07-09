import React, { useMemo } from 'react';
import { StyleSheet } from 'react-native';
import Svg, {
  Rect, Circle, Ellipse, Path, G, Line, Polygon, Defs,
  LinearGradient as SvgLinearGradient, RadialGradient, Stop,
} from 'react-native-svg';
import {
  MoonGameState, PlayerState, EnemyState,
  PLAYER_W, PLAYER_H, ENEMY_CONFIG, GameLayout,
} from '@/constants/gameConfig';

interface Props {
  snapshot: MoonGameState | null;
  layout: GameLayout;
}

// ─── Sprites ───────────────────────────────────────────────────────────────

function PlayerSprite({ p }: { p: PlayerState }) {
  const blink = p.invincible > 0 && Math.floor(p.invincible / 6) % 2 === 0;
  if (blink) return null;
  const { x, y, facingRight, animFrame, isGrounded } = p;
  const l1 = isGrounded ? (animFrame % 2 === 0 ? 12 : -8) : 0;
  const l2 = -l1;
  const cx = x + PLAYER_W / 2;

  return (
    <G>
      {/* Jetpack */}
      <Rect x={facingRight ? x - 8 : x + PLAYER_W} y={y + 17} width={9} height={20} rx={3} fill="#455A64" />
      <Circle cx={facingRight ? x - 4 : x + PLAYER_W + 5} cy={y + 35} r={4.5} fill="#FF5722" opacity={0.95} />

      {/* Body */}
      <Rect x={x + 2} y={y + 17} width={PLAYER_W - 4} height={28} rx={5} fill="#ECEFF1" />
      {/* Chest badge */}
      <Rect x={x + 8} y={y + 22} width={16} height={11} rx={2} fill="#1565C0" />
      <Rect x={x + 11} y={y + 25} width={10} height={5} rx={1} fill="#42A5F5" />

      {/* Helmet */}
      <Circle cx={cx} cy={y + 13} r={14} fill="#CFD8DC" />
      {/* Visor */}
      <Ellipse cx={facingRight ? cx + 3 : cx - 3} cy={y + 12} rx={9} ry={7.5} fill="#00ACC1" opacity={0.9} />
      <Ellipse cx={facingRight ? cx + 1 : cx - 5} cy={y + 9} rx={3} ry={2} fill="white" opacity={0.55} />
      <Circle cx={cx} cy={y + 13} r={14} fill="none" stroke="#90A4AE" strokeWidth={1.5} />

      {/* Legs */}
      <G transform={`rotate(${l1} ${x + 8} ${y + 45})`}>
        <Rect x={x + 2} y={y + 44} width={12} height={16} rx={3} fill="#9E9E9E" />
      </G>
      <G transform={`rotate(${l2} ${x + PLAYER_W - 8} ${y + 45})`}>
        <Rect x={x + PLAYER_W - 14} y={y + 44} width={12} height={16} rx={3} fill="#9E9E9E" />
      </G>
      {/* Boots */}
      <Rect x={x + 1} y={y + 58} width={14} height={6} rx={3} fill="#607D8B" />
      <Rect x={x + PLAYER_W - 15} y={y + 58} width={14} height={6} rx={3} fill="#607D8B" />

      {/* Gun */}
      {facingRight ? (
        <G>
          <Rect x={x + PLAYER_W - 1} y={y + 24} width={24} height={9} rx={3} fill="#F57F17" />
          <Rect x={x + PLAYER_W - 1} y={y + 28} width={7} height={14} rx={2} fill="#E65100" />
          <Circle cx={x + PLAYER_W + 23} cy={y + 28.5} r={5.5} fill="#FFD54F" />
          <Circle cx={x + PLAYER_W + 23} cy={y + 28.5} r={3} fill="#FFFDE7" />
        </G>
      ) : (
        <G>
          <Rect x={x - 23} y={y + 24} width={24} height={9} rx={3} fill="#F57F17" />
          <Rect x={x - 6} y={y + 28} width={7} height={14} rx={2} fill="#E65100" />
          <Circle cx={x - 21} cy={y + 28.5} r={5.5} fill="#FFD54F" />
          <Circle cx={x - 21} cy={y + 28.5} r={3} fill="#FFFDE7" />
        </G>
      )}
    </G>
  );
}

function WalkerSprite({ e }: { e: EnemyState }) {
  const { x, y, animFrame } = e;
  const sw = animFrame % 2 === 0;
  return (
    <G>
      <Line x1={x + 7}  y1={y + 24} x2={x + (sw ? 0 : 4)}  y2={y + 34} stroke="#B71C1C" strokeWidth={4} strokeLinecap="round" />
      <Line x1={x + 14} y1={y + 24} x2={x + (sw ? 10 : 16)} y2={y + 34} stroke="#B71C1C" strokeWidth={4} strokeLinecap="round" />
      <Line x1={x + 24} y1={y + 24} x2={x + (sw ? 28 : 22)} y2={y + 34} stroke="#B71C1C" strokeWidth={4} strokeLinecap="round" />
      <Line x1={x + 31} y1={y + 24} x2={x + (sw ? 38 : 34)} y2={y + 34} stroke="#B71C1C" strokeWidth={4} strokeLinecap="round" />
      <Rect x={x} y={y + 6} width={38} height={20} rx={4} fill="#C62828" />
      <Rect x={x + 5} y={y} width={28} height={18} rx={5} fill="#D32F2F" />
      {/* Eyes */}
      <Circle cx={x + 13} cy={y + 9} r={6} fill="#FF6F00" />
      <Circle cx={x + 13} cy={y + 9} r={3.5} fill="#FFD600" />
      <Circle cx={x + 13} cy={y + 9} r={1.5} fill="white" />
      <Circle cx={x + 25} cy={y + 9} r={6} fill="#FF6F00" />
      <Circle cx={x + 25} cy={y + 9} r={3.5} fill="#FFD600" />
      <Circle cx={x + 25} cy={y + 9} r={1.5} fill="white" />
      <Line x1={x + 19} y1={y} x2={x + 19} y2={y - 9} stroke="#757575" strokeWidth={2} />
      <Circle cx={x + 19} cy={y - 9} r={3.5} fill="#E53935" />
      {/* Gun arm */}
      <Rect x={x - 13} y={y + 10} width={15} height={7} rx={3} fill="#B71C1C" />
      <Circle cx={x - 13} cy={y + 13.5} r={4.5} fill="#EF5350" />
    </G>
  );
}

function FlyerSprite({ e }: { e: EnemyState }) {
  const { x, y, animFrame } = e;
  const { w, h } = ENEMY_CONFIG.flyer;
  const wy = animFrame % 2 === 0 ? -5 : 5;
  const cx = x + w / 2, cy = y + h / 2;
  return (
    <G>
      <Ellipse cx={x - 12} cy={cy + wy} rx={24} ry={8} fill="#7B1FA2" opacity={0.75} />
      <Ellipse cx={x + w + 12} cy={cy + wy} rx={24} ry={8} fill="#7B1FA2" opacity={0.75} />
      <Ellipse cx={cx} cy={cy} rx={w / 2} ry={h / 2} fill="#4A148C" />
      <Ellipse cx={cx} cy={cy - 3} rx={w / 2 - 8} ry={h / 2 - 6} fill="#6A1B9A" />
      <Circle cx={cx} cy={cy} r={9} fill="#CE93D8" opacity={0.9} />
      <Circle cx={cx} cy={cy} r={5.5} fill="#F3E5F5" />
      <Rect x={cx - 3.5} y={y + h} width={7} height={12} rx={3.5} fill="#EA80FC" opacity={0.8} />
      <Circle cx={cx} cy={y + h + 12} r={4.5} fill="#E040FB" />
      <Circle cx={cx - 9} cy={cy - 3} r={4.5} fill="#EF9A9A" />
      <Circle cx={cx - 9} cy={cy - 3} r={2.5} fill="#EF5350" />
      <Circle cx={cx + 9} cy={cy - 3} r={4.5} fill="#EF9A9A" />
      <Circle cx={cx + 9} cy={cy - 3} r={2.5} fill="#EF5350" />
    </G>
  );
}

function TankSprite({ e }: { e: EnemyState }) {
  const { x, y, animFrame } = e;
  const { w, h } = ENEMY_CONFIG.tank;
  const ty = animFrame % 2 === 0 ? 0 : 1;
  return (
    <G>
      <Rect x={x} y={y + h - 14 + ty} width={w} height={14} rx={7} fill="#1A237E" />
      <Rect x={x + 4} y={y + h - 11 + ty} width={w - 8} height={8} rx={4} fill="#283593" />
      {[0, 1, 2, 3, 4].map(k => (
        <Rect key={k} x={x + 6 + k * 9} y={y + h - 11 + ty} width={6} height={8} rx={2} fill="#3949AB" />
      ))}
      <Rect x={x + 2} y={y + 8} width={w - 4} height={h - 22} rx={5} fill="#283593" />
      <Rect x={x + 10} y={y} width={w - 20} height={22} rx={6} fill="#1565C0" />
      <Rect x={x - 14} y={y + 6} width={30} height={10} rx={4} fill="#0D47A1" />
      <Circle cx={x - 14} cy={y + 11} r={6} fill="#1A237E" />
      <Circle cx={x + 32} cy={y + 10} r={5.5} fill="#FF8F00" opacity={0.9} />
      <Circle cx={x + 32} cy={y + 10} r={3} fill="#FFD740" />
      <Rect x={x + 8} y={y + 18} width={12} height={9} rx={2} fill="#1976D2" opacity={0.5} />
      <Rect x={x + 28} y={y + 18} width={12} height={9} rx={2} fill="#1976D2" opacity={0.5} />
    </G>
  );
}

function BossSprite({ e }: { e: EnemyState }) {
  const { x, y, animFrame, health, maxHealth } = e;
  const { w, h } = ENEMY_CONFIG.boss;
  const rage = health < maxHealth * 0.5;
  const bodyC = rage ? '#B71C1C' : '#1B5E20';
  const eyeC = rage ? '#FF1744' : '#76FF03';
  const cx = x + w / 2, cy = y + h / 2;
  return (
    <G>
      {/* Health bar */}
      <Rect x={x} y={y - 18} width={w} height={8} rx={4} fill="#1a1a1a" />
      <Rect x={x} y={y - 18} width={w * (health / maxHealth)} height={8} rx={4} fill={rage ? '#FF1744' : '#69F0AE'} />

      {[0, 1, 2, 3].map(k => {
        const lx = x + 12 + k * 18;
        const wb = Math.sin(animFrame * 0.3 + k * 1.2) * 9;
        return <Line key={k} x1={lx} y1={y + h - 10} x2={lx + wb} y2={y + h + 22} stroke={bodyC} strokeWidth={7} strokeLinecap="round" />;
      })}

      <Ellipse cx={cx} cy={cy + 5} rx={w / 2} ry={h / 2} fill={bodyC} />
      <Ellipse cx={cx} cy={cy - 5} rx={w / 2 - 9} ry={h / 2 - 9} fill={rage ? '#C62828' : '#2E7D32'} />

      {[0, 1, 2, 3, 4].map(k => (
        <Circle key={k} cx={cx - 20 + k * 10} cy={y + 12} r={4} fill={rage ? '#FF5252' : '#69F0AE'} opacity={0.85} />
      ))}

      {/* Main eye */}
      <Circle cx={cx} cy={cy - 5} r={17} fill={rage ? '#E53935' : '#388E3C'} />
      <Circle cx={cx} cy={cy - 5} r={11} fill="black" />
      <Circle cx={cx} cy={cy - 5} r={7} fill={eyeC} />
      <Circle cx={cx} cy={cy - 5} r={4} fill="white" />
      <Circle cx={cx + 3} cy={cy - 8} r={2.5} fill="white" opacity={0.7} />

      {/* Side eyes */}
      <Circle cx={cx - 24} cy={cy} r={10} fill={rage ? '#C62828' : '#2E7D32'} />
      <Circle cx={cx - 24} cy={cy} r={5} fill="black" />
      <Circle cx={cx - 24} cy={cy} r={3} fill={eyeC} opacity={0.9} />
      <Circle cx={cx + 24} cy={cy} r={10} fill={rage ? '#C62828' : '#2E7D32'} />
      <Circle cx={cx + 24} cy={cy} r={5} fill="black" />
      <Circle cx={cx + 24} cy={cy} r={3} fill={eyeC} opacity={0.9} />

      {/* Claws */}
      <Polygon points={`${x - 10},${cy + 10} ${x - 22},${cy + 28} ${x - 2},${cy + 24}`} fill={bodyC} />
      <Polygon points={`${x + w + 10},${cy + 10} ${x + w + 22},${cy + 28} ${x + w + 2},${cy + 24}`} fill={bodyC} />
    </G>
  );
}

function EnemySprite({ e }: { e: EnemyState }) {
  switch (e.type) {
    case 'walker': return <WalkerSprite e={e} />;
    case 'flyer':  return <FlyerSprite e={e} />;
    case 'tank':   return <TankSprite e={e} />;
    case 'boss':   return <BossSprite e={e} />;
  }
}

// ─── Main Renderer ──────────────────────────────────────────────────────────

export function GameRenderer({ snapshot, layout }: Props) {
  const { screenW, screenH, hudH, gameAreaH, groundY } = layout;

  const stars = useMemo(() =>
    Array.from({ length: 80 }, () => ({
      x: Math.random() * screenW,
      y: hudH + Math.random() * gameAreaH * 0.7,
      r: Math.random() * 1.4 + 0.4,
      op: Math.random() * 0.6 + 0.3,
    })), [screenW, gameAreaH, hudH]);

  const craterDefs = useMemo(() =>
    Array.from({ length: 200 }, () => ({
      wx: Math.random() * 50000,
      rx: Math.random() * 18 + 7,
      ry: Math.random() * 4 + 2,
    })), []);

  const rockDefs = useMemo(() =>
    Array.from({ length: 60 }, () => ({
      wx: Math.random() * 50000,
      rw: Math.random() * 12 + 5,
      rh: Math.random() * 8 + 3,
    })), []);

  if (!snapshot) return null;

  const { player, enemies, bullets, explosions, scrollX } = snapshot;
  const PERIOD = 50000;
  const offset = scrollX % PERIOD;

  const visibleCraters: { sx: number; rx: number; ry: number }[] = [];
  for (const c of craterDefs) {
    let sx = c.wx - offset;
    if (sx < -c.rx * 2) sx += PERIOD;
    if (sx > screenW + c.rx * 2) sx -= PERIOD;
    if (sx >= -c.rx * 2 && sx <= screenW + c.rx * 2) {
      visibleCraters.push({ sx, rx: c.rx, ry: c.ry });
    }
  }

  const visibleRocks: { sx: number; rw: number; rh: number }[] = [];
  for (const r of rockDefs) {
    let sx = r.wx - offset;
    if (sx < -r.rw) sx += PERIOD;
    if (sx > screenW + r.rw) sx -= PERIOD;
    if (sx >= -r.rw && sx <= screenW + r.rw) {
      visibleRocks.push({ sx, rw: r.rw, rh: r.rh });
    }
  }

  return (
    <Svg width={screenW} height={screenH} style={StyleSheet.absoluteFill}>
      <Defs>
        <SvgLinearGradient id="bg" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0%" stopColor="#020818" />
          <Stop offset="65%" stopColor="#050D25" />
          <Stop offset="100%" stopColor="#081230" />
        </SvgLinearGradient>
        <SvgLinearGradient id="terrGrad" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0%" stopColor="#4A4A4A" />
          <Stop offset="35%" stopColor="#363636" />
          <Stop offset="100%" stopColor="#1C1C1C" />
        </SvgLinearGradient>
        <RadialGradient id="earthG" cx="38%" cy="32%" r="62%">
          <Stop offset="0%" stopColor="#4FC3F7" stopOpacity="0.7" />
          <Stop offset="55%" stopColor="#1565C0" stopOpacity="0.8" />
          <Stop offset="100%" stopColor="#0D47A1" stopOpacity="0.6" />
        </RadialGradient>
      </Defs>

      {/* Space background */}
      <Rect x={0} y={hudH} width={screenW} height={gameAreaH + 8} fill="url(#bg)" />

      {/* Stars */}
      {stars.map((s, i) => (
        <Circle key={i} cx={s.x} cy={s.y} r={s.r} fill="white" opacity={s.op} />
      ))}

      {/* Nebula glows */}
      <Ellipse cx={screenW * 0.18} cy={hudH + gameAreaH * 0.3} rx={85} ry={55} fill="#1A237E" opacity={0.13} />
      <Ellipse cx={screenW * 0.72} cy={hudH + gameAreaH * 0.5} rx={75} ry={45} fill="#4A148C" opacity={0.10} />

      {/* Earth */}
      <Circle cx={screenW * 0.83} cy={hudH + 78} r={54} fill="url(#earthG)" />
      <Ellipse cx={screenW * 0.80} cy={hudH + 60} rx={15} ry={8} fill="white" opacity={0.18} />
      <Ellipse cx={screenW * 0.88} cy={hudH + 90} rx={20} ry={10} fill="#66BB6A" opacity={0.28} />
      <Circle cx={screenW * 0.83} cy={hudH + 78} r={54} fill="none" stroke="#29B6F6" strokeWidth={1.5} opacity={0.35} />

      {/* Distant mountain silhouette */}
      <Path
        d={`M0 ${groundY - 32} C${screenW * 0.12} ${groundY - 95},${screenW * 0.22} ${groundY - 82},${screenW * 0.32} ${groundY - 48} C${screenW * 0.44} ${groundY - 118},${screenW * 0.56} ${groundY - 135},${screenW * 0.68} ${groundY - 60} C${screenW * 0.8} ${groundY - 98},${screenW * 0.92} ${groundY - 88},${screenW} ${groundY - 38} L${screenW} ${groundY} L0 ${groundY} Z`}
        fill="#10102A" opacity={0.92}
      />

      {/* Moon terrain */}
      <Path
        d={`M-5 ${groundY} C${screenW * 0.12} ${groundY - 7},${screenW * 0.27} ${groundY + 4},${screenW * 0.5} ${groundY - 5} C${screenW * 0.68} ${groundY + 5},${screenW * 0.85} ${groundY - 6},${screenW + 5} ${groundY} L${screenW + 5} ${screenH} L-5 ${screenH} Z`}
        fill="url(#terrGrad)"
      />
      <Path
        d={`M0 ${groundY} C${screenW * 0.15} ${groundY - 6},${screenW * 0.35} ${groundY + 2},${screenW * 0.55} ${groundY - 4} S${screenW * 0.82} ${groundY + 4},${screenW} ${groundY}`}
        stroke="#767676" strokeWidth={2} fill="none" opacity={0.65}
      />

      {/* Craters */}
      {visibleCraters.map((c, i) => (
        <G key={i}>
          <Ellipse cx={c.sx} cy={groundY + c.ry * 0.6} rx={c.rx} ry={c.ry * 1.3} fill="#252525" opacity={0.8} />
          <Path d={`M${c.sx - c.rx} ${groundY} Q${c.sx} ${groundY + c.ry * 2.8} ${c.sx + c.rx} ${groundY}`} stroke="#5A5A5A" strokeWidth={1.5} fill="none" opacity={0.55} />
          <Ellipse cx={c.sx - c.rx * 0.3} cy={groundY - 1} rx={c.rx * 0.4} ry={1.5} fill="#909090" opacity={0.45} />
        </G>
      ))}

      {/* Rocks */}
      {visibleRocks.map((r, i) => (
        <Rect key={i} x={r.sx - r.rw / 2} y={groundY - r.rh} width={r.rw} height={r.rh} rx={r.rw * 0.35} fill="#616161" opacity={0.8} />
      ))}

      {/* Explosions */}
      {explosions.map(ex => {
        const prog = ex.frame / ex.maxFrames;
        const r = prog * ex.maxRadius;
        const op = 1 - prog;
        return (
          <G key={ex.id}>
            <Circle cx={ex.x} cy={ex.y} r={r * 1.25} fill="#FF6F00" opacity={op * 0.55} />
            <Circle cx={ex.x} cy={ex.y} r={r} fill="#FF8F00" opacity={op * 0.75} />
            <Circle cx={ex.x} cy={ex.y} r={r * 0.6} fill="#FFCC02" opacity={op * 0.9} />
            <Circle cx={ex.x} cy={ex.y} r={r * 0.3} fill="white" opacity={op} />
            <Circle cx={ex.x} cy={ex.y} r={r * 1.4} fill="none" stroke="#FF6F00" strokeWidth={2} opacity={op * 0.4} />
          </G>
        );
      })}

      {/* Bullets */}
      {bullets.map(b =>
        b.isPlayer ? (
          <G key={b.id}>
            <Ellipse cx={b.x + 7} cy={b.y + 3} rx={10} ry={3.5} fill="#E1F5FE" opacity={0.35} />
            <Ellipse cx={b.x + 7} cy={b.y + 3} rx={7} ry={3} fill="#00BCD4" />
            <Circle cx={b.x + 13} cy={b.y + 3} r={4} fill="#E1F5FE" />
          </G>
        ) : (
          <G key={b.id}>
            <Circle cx={b.x + 5} cy={b.y + 5} r={8} fill="#FF1744" opacity={0.28} />
            <Circle cx={b.x + 5} cy={b.y + 5} r={5.5} fill="#D50000" />
            <Circle cx={b.x + 3} cy={b.y + 3} r={2} fill="#FF6E40" opacity={0.85} />
          </G>
        )
      )}

      {/* Player */}
      <PlayerSprite p={player} />

      {/* Enemies */}
      {enemies.map(e => <EnemySprite key={e.id} e={e} />)}
    </Svg>
  );
}
