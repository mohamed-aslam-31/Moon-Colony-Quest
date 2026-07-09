import React from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { MoonGameState, PLAYER_MAX_HEALTH, GameLayout } from '@/constants/gameConfig';

interface Props {
  snapshot: MoonGameState | null;
  layout: GameLayout;
  onPause: () => void;
}

export function HUD({ snapshot, layout, onPause }: Props) {
  if (!snapshot) return null;
  const { score, level, lives, player, status } = snapshot;
  const hp = player.health;

  return (
    <View style={[styles.container, { height: layout.hudH, paddingTop: layout.hudH - 52 }]}>
      {/* Lives */}
      <View style={styles.livesRow}>
        {Array.from({ length: 3 }).map((_, i) => (
          <Ionicons
            key={i}
            name={i < lives ? 'heart' : 'heart-outline'}
            size={18}
            color={i < lives ? '#FF6B6B' : '#444'}
            style={styles.heart}
          />
        ))}
      </View>

      {/* Health bar */}
      <View style={styles.hpBar}>
        {Array.from({ length: PLAYER_MAX_HEALTH }).map((_, i) => (
          <View
            key={i}
            style={[
              styles.hpCell,
              { backgroundColor: i < hp ? '#00E5FF' : 'rgba(0,229,255,0.12)', borderColor: i < hp ? '#00E5FF' : '#1B3A6B' },
            ]}
          />
        ))}
      </View>

      {/* Level */}
      <Text style={styles.levelTxt}>LVL {level}</Text>

      {/* Score */}
      <Text style={styles.scoreTxt}>{score.toLocaleString()}</Text>

      {/* Pause button */}
      <TouchableOpacity onPress={onPause} style={styles.pauseBtn} activeOpacity={0.7}>
        <Ionicons
          name={status === 'paused' ? 'play' : 'pause'}
          size={18}
          color="#00E5FF"
        />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0, left: 0, right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    backgroundColor: 'rgba(2,8,24,0.88)',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,229,255,0.2)',
    gap: 10,
  },
  livesRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  heart: {
    marginRight: 2,
  },
  hpBar: {
    flexDirection: 'row',
    gap: 3,
    flex: 1,
  },
  hpCell: {
    flex: 1,
    height: 12,
    borderRadius: 3,
    borderWidth: 1,
  },
  levelTxt: {
    fontSize: 12,
    fontFamily: 'Inter_700Bold',
    color: '#69F0AE',
    letterSpacing: 1.5,
    minWidth: 44,
    textAlign: 'center',
  },
  scoreTxt: {
    fontSize: 14,
    fontFamily: 'Inter_700Bold',
    color: '#FFD740',
    letterSpacing: 1,
    minWidth: 72,
    textAlign: 'right',
  },
  pauseBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(0,229,255,0.1)',
    borderWidth: 1,
    borderColor: 'rgba(0,229,255,0.3)',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
