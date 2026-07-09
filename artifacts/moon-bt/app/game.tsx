import React, { useEffect, useMemo } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, Dimensions, StatusBar, Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { LinearGradient } from 'expo-linear-gradient';
import { useGameEngine } from '@/hooks/useGameEngine';
import { GameRenderer } from '@/components/GameRenderer';
import { TouchControls } from '@/components/TouchControls';
import { HUD } from '@/components/HUD';
import { GameLayout } from '@/constants/gameConfig';

const { width: SW, height: SH } = Dimensions.get('window');
const HUD_BASE = 56;
const CTRL_BASE = 186;

export default function GameScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const hudH = HUD_BASE + insets.top;
  const controlsH = CTRL_BASE + insets.bottom;
  const gameAreaH = SH - hudH - controlsH;
  const groundY = hudH + gameAreaH - 68;

  const layout: GameLayout = useMemo(() => ({
    screenW: SW, screenH: SH,
    hudH, controlsH, gameAreaH, groundY,
  }), [hudH, controlsH, gameAreaH, groundY]);

  const { snapshot, controls, startGame, resetGame } = useGameEngine(layout);

  useEffect(() => {
    startGame();
    return () => { resetGame(); };
  }, []);

  // Save high score
  useEffect(() => {
    if (!snapshot) return;
    if (snapshot.status === 'gameover' || snapshot.status === 'victory') {
      AsyncStorage.getItem('moon_bt_high_score').then(val => {
        const prev = val ? parseInt(val, 10) : 0;
        if (snapshot.score > prev) {
          AsyncStorage.setItem('moon_bt_high_score', snapshot.score.toString());
        }
      });
    }
  }, [snapshot?.status]);

  const goMenu = () => { resetGame(); router.replace('/'); };
  const retry  = () => { resetGame(); startGame(); };

  const webPadding = Platform.OS === 'web' ? { paddingTop: 0 } : {};

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#020818" hidden />

      {/* SVG game world layer */}
      <GameRenderer snapshot={snapshot} layout={layout} />

      {/* HUD overlay */}
      <HUD snapshot={snapshot} layout={layout} onPause={controls.togglePause} />

      {/* Touch controls */}
      <View style={[styles.ctrlArea, { height: controlsH, paddingBottom: insets.bottom + 8 }]}>
        <TouchControls controls={controls} />
      </View>

      {/* Pause overlay */}
      {snapshot?.status === 'paused' && (
        <View style={styles.overlay}>
          <Text style={styles.overlayTitle}>PAUSED</Text>
          <View style={styles.overlayBtns}>
            <TouchableOpacity style={styles.btn} onPress={controls.togglePause}>
              <Text style={styles.btnTxt}>RESUME</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.btn, styles.btnOutline]} onPress={goMenu}>
              <Text style={[styles.btnTxt, { color: '#00E5FF' }]}>QUIT</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Game Over */}
      {snapshot?.status === 'gameover' && (
        <View style={styles.overlay}>
          <Text style={[styles.overlayTitle, { color: '#FF1744', textShadowColor: '#FF1744' }]}>
            GAME{'\n'}OVER
          </Text>
          <Text style={styles.overlayScore}>Score: {snapshot.score.toLocaleString()}</Text>
          <View style={styles.overlayBtns}>
            <TouchableOpacity style={styles.btn} onPress={retry}>
              <Text style={styles.btnTxt}>RETRY</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.btn, styles.btnOutline]} onPress={goMenu}>
              <Text style={[styles.btnTxt, { color: '#00E5FF' }]}>MENU</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Victory */}
      {snapshot?.status === 'victory' && (
        <View style={styles.overlay}>
          <LinearGradient
            colors={['rgba(2,8,24,0.0)', 'rgba(27,94,32,0.3)', 'rgba(2,8,24,0.0)']}
            style={StyleSheet.absoluteFill}
          />
          <Text style={[styles.overlayTitle, { color: '#76FF03', textShadowColor: '#76FF03', fontSize: 38 }]}>
            MISSION{'\n'}COMPLETE!
          </Text>
          <Text style={styles.overlayScore}>Final Score</Text>
          <Text style={styles.overlayScoreBig}>{snapshot.score.toLocaleString()}</Text>
          <TouchableOpacity style={[styles.btn, { marginTop: 8 }]} onPress={goMenu}>
            <Text style={styles.btnTxt}>MAIN MENU</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#020818' },
  ctrlArea: {
    position: 'absolute',
    bottom: 0, left: 0, right: 0,
    backgroundColor: 'rgba(2,8,24,0.82)',
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,229,255,0.18)',
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(2,8,24,0.93)',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 18,
  },
  overlayTitle: {
    fontSize: 46,
    fontFamily: 'Inter_700Bold',
    color: '#00E5FF',
    textAlign: 'center',
    textShadowColor: '#00E5FF',
    textShadowRadius: 24,
    textShadowOffset: { width: 0, height: 0 },
    letterSpacing: 4,
    lineHeight: 54,
  },
  overlayScore: {
    fontSize: 16,
    fontFamily: 'Inter_500Medium',
    color: '#93C5FD',
    letterSpacing: 2,
  },
  overlayScoreBig: {
    fontSize: 38,
    fontFamily: 'Inter_700Bold',
    color: '#FFD740',
    letterSpacing: 2,
  },
  overlayBtns: {
    flexDirection: 'row',
    gap: 16,
    marginTop: 8,
  },
  btn: {
    backgroundColor: '#00E5FF',
    paddingHorizontal: 40,
    paddingVertical: 14,
    borderRadius: 8,
  },
  btnOutline: {
    backgroundColor: 'transparent',
    borderWidth: 1.5,
    borderColor: '#00E5FF',
  },
  btnTxt: {
    fontSize: 16,
    fontFamily: 'Inter_700Bold',
    color: '#020818',
    letterSpacing: 2,
  },
});
