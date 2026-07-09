import React from 'react';
import {
  View, StyleSheet, TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { GameControls } from '@/hooks/useGameEngine';

interface Props {
  controls: GameControls;
}

function CtrlBtn({
  onPressIn, onPressOut, icon, size = 28, color = '#00E5FF', style,
}: {
  onPressIn: () => void;
  onPressOut: () => void;
  icon: keyof typeof Ionicons.glyphMap;
  size?: number;
  color?: string;
  style?: object;
}) {
  return (
    <TouchableOpacity
      onPressIn={onPressIn}
      onPressOut={onPressOut}
      activeOpacity={0.65}
      style={[styles.btn, style]}
      delayPressIn={0}
    >
      <Ionicons name={icon} size={size} color={color} />
    </TouchableOpacity>
  );
}

export function TouchControls({ controls }: Props) {
  return (
    <View style={styles.container}>
      {/* Left: movement */}
      <View style={styles.leftCluster}>
        <View style={styles.dpad}>
          <CtrlBtn
            onPressIn={controls.pressLeft}
            onPressOut={controls.releaseLeft}
            icon="arrow-back"
            style={styles.moveBtn}
          />
          <CtrlBtn
            onPressIn={controls.pressRight}
            onPressOut={controls.releaseRight}
            icon="arrow-forward"
            style={styles.moveBtn}
          />
        </View>
      </View>

      {/* Right: jump + shoot */}
      <View style={styles.rightCluster}>
        <CtrlBtn
          onPressIn={controls.pressJump}
          onPressOut={controls.releaseJump}
          icon="arrow-up-circle"
          size={32}
          color="#69F0AE"
          style={styles.jumpBtn}
        />
        <CtrlBtn
          onPressIn={controls.pressShoot}
          onPressOut={controls.releaseShoot}
          icon="radio-button-on"
          size={36}
          color="#FF6B2B"
          style={styles.shootBtn}
        />
      </View>
    </View>
  );
}

const BTN_SIZE = 62;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  leftCluster: {
    flex: 1,
    alignItems: 'flex-start',
  },
  rightCluster: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 14,
  },
  dpad: {
    flexDirection: 'row',
    gap: 10,
  },
  btn: {
    width: BTN_SIZE,
    height: BTN_SIZE,
    borderRadius: BTN_SIZE / 2,
    backgroundColor: 'rgba(0,229,255,0.12)',
    borderWidth: 1.5,
    borderColor: 'rgba(0,229,255,0.35)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  moveBtn: {
    width: BTN_SIZE,
    height: BTN_SIZE,
    borderRadius: BTN_SIZE / 2,
  },
  jumpBtn: {
    width: 66,
    height: 66,
    borderRadius: 33,
    borderColor: 'rgba(105,240,174,0.35)',
    backgroundColor: 'rgba(105,240,174,0.12)',
  },
  shootBtn: {
    width: 72,
    height: 72,
    borderRadius: 36,
    borderColor: 'rgba(255,107,43,0.4)',
    backgroundColor: 'rgba(255,107,43,0.15)',
  },
});
