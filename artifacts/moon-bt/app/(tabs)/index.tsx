import React, { useEffect, useRef, useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  Animated, Dimensions, StatusBar, Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const { width: W, height: H } = Dimensions.get('window');

const STARS = Array.from({ length: 120 }, () => ({
  x: Math.random() * 100,
  y: Math.random() * 100,
  size: Math.random() * 2.5 + 0.6,
  op: Math.random() * 0.7 + 0.2,
  speed: Math.random() * 0.8 + 0.3,
}));

export default function MenuScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [highScore, setHighScore] = useState(0);
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const glowAnim = useRef(new Animated.Value(0)).current;
  const starAnims = useRef(STARS.map(() => new Animated.Value(0))).current;

  useEffect(() => {
    AsyncStorage.getItem('moon_bt_high_score').then(val => {
      if (val) setHighScore(parseInt(val, 10));
    });

    // Button pulse
    const pulseLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.06, duration: 900, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 900, useNativeDriver: true }),
      ])
    );
    pulseLoop.start();

    // Title glow
    const glowLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(glowAnim, { toValue: 1, duration: 1800, useNativeDriver: false }),
        Animated.timing(glowAnim, { toValue: 0, duration: 1800, useNativeDriver: false }),
      ])
    );
    glowLoop.start();

    // Stars twinkling
    const starLoops = starAnims.map((anim, i) => {
      const loop = Animated.loop(
        Animated.sequence([
          Animated.delay(i * 80),
          Animated.timing(anim, { toValue: 1, duration: 800 + Math.random() * 1200, useNativeDriver: true }),
          Animated.timing(anim, { toValue: 0.2, duration: 800 + Math.random() * 1200, useNativeDriver: true }),
        ])
      );
      loop.start();
      return loop;
    });

    return () => {
      pulseLoop.stop();
      glowLoop.stop();
      starLoops.forEach(l => l.stop());
    };
  }, []);

  const titleGlow = glowAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [4, 22],
  });

  const handlePlay = () => router.replace('/game');

  const webPadding = Platform.OS === 'web' ? { paddingTop: 67, paddingBottom: 34 } : {};

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" backgroundColor="#020818" />
      <LinearGradient
        colors={['#020818', '#050D28', '#081232']}
        style={StyleSheet.absoluteFill}
      />

      {/* Star field */}
      {STARS.map((s, i) => (
        <Animated.View
          key={i}
          style={{
            position: 'absolute',
            left: `${s.x}%` as unknown as number,
            top: `${s.y}%` as unknown as number,
            width: s.size,
            height: s.size,
            borderRadius: s.size / 2,
            backgroundColor: 'white',
            opacity: starAnims[i],
          }}
        />
      ))}

      {/* Moon surface at bottom */}
      <View style={styles.moonSurface} />
      <View style={styles.moonHighlight} />

      {/* Craters decorative */}
      {[
        { left: '8%', bottom: 55, size: 28 },
        { left: '35%', bottom: 60, size: 18 },
        { left: '60%', bottom: 52, size: 34 },
        { left: '82%', bottom: 56, size: 22 },
      ].map((c, i) => (
        <View key={i} style={[styles.crater, { left: c.left as unknown as number, bottom: c.bottom, width: c.size, height: c.size * 0.4, borderRadius: c.size }]} />
      ))}

      <View style={[styles.content, { paddingTop: insets.top + 40, paddingBottom: insets.bottom + 20, ...webPadding }]}>
        {/* Title */}
        <View style={styles.titleContainer}>
          <Animated.Text
            style={[
              styles.title,
              { textShadowRadius: titleGlow as unknown as number },
            ]}
          >
            MOON BT
          </Animated.Text>
          <Text style={styles.subtitle}>LUNAR DEFENSE UNIT</Text>
        </View>

        {/* Story */}
        <View style={styles.storyCard}>
          <Text style={styles.storyText}>
            {'Earth\'s moon colonies are under siege by the SCRIX alien faction.\nAs Commander Atlas, lead your unit and repel the invasion.'}
          </Text>
        </View>

        {/* High score */}
        {highScore > 0 && (
          <View style={styles.highScoreRow}>
            <Text style={styles.highScoreLabel}>BEST</Text>
            <Text style={styles.highScoreValue}>{highScore.toLocaleString()}</Text>
          </View>
        )}

        {/* Enemy preview labels */}
        <View style={styles.enemyPreview}>
          {[
            { label: 'WALKER', color: '#C62828' },
            { label: 'FLYER',  color: '#7B1FA2' },
            { label: 'TANK',   color: '#1565C0' },
            { label: 'BOSS',   color: '#2E7D32' },
          ].map(e => (
            <View key={e.label} style={[styles.enemyTag, { borderColor: e.color }]}>
              <Text style={[styles.enemyTagTxt, { color: e.color }]}>{e.label}</Text>
            </View>
          ))}
        </View>

        {/* Play button */}
        <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
          <TouchableOpacity onPress={handlePlay} style={styles.playBtn} activeOpacity={0.85}>
            <LinearGradient
              colors={['#00E5FF', '#0097A7']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.playGradient}
            >
              <Text style={styles.playTxt}>LAUNCH MISSION</Text>
            </LinearGradient>
          </TouchableOpacity>
        </Animated.View>

        {/* Controls hint */}
        <Text style={styles.hint}>
          ← → to move  ·  ↑ to jump  ·  ● to shoot
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#020818' },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingHorizontal: 24,
  },
  titleContainer: { alignItems: 'center' },
  title: {
    fontSize: 56,
    fontFamily: 'Inter_700Bold',
    color: '#00E5FF',
    letterSpacing: 10,
    textShadowColor: '#00E5FF',
    textShadowOffset: { width: 0, height: 0 },
  },
  subtitle: {
    fontSize: 11,
    fontFamily: 'Inter_500Medium',
    color: '#4FC3F7',
    letterSpacing: 6,
    marginTop: 4,
    opacity: 0.8,
  },
  storyCard: {
    backgroundColor: 'rgba(27,58,107,0.4)',
    borderWidth: 1,
    borderColor: 'rgba(0,229,255,0.2)',
    borderRadius: 10,
    paddingHorizontal: 20,
    paddingVertical: 14,
    width: '100%',
  },
  storyText: {
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
    color: '#B3E5FC',
    textAlign: 'center',
    lineHeight: 20,
    opacity: 0.9,
  },
  highScoreRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  highScoreLabel: {
    fontSize: 12,
    fontFamily: 'Inter_600SemiBold',
    color: '#6B7280',
    letterSpacing: 2,
  },
  highScoreValue: {
    fontSize: 22,
    fontFamily: 'Inter_700Bold',
    color: '#FFD740',
    letterSpacing: 1,
  },
  enemyPreview: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  enemyTag: {
    borderWidth: 1,
    borderRadius: 5,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  enemyTagTxt: {
    fontSize: 10,
    fontFamily: 'Inter_700Bold',
    letterSpacing: 1.5,
  },
  playBtn: {
    borderRadius: 12,
    overflow: 'hidden',
    elevation: 8,
    shadowColor: '#00E5FF',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 16,
  },
  playGradient: {
    paddingHorizontal: 56,
    paddingVertical: 18,
    borderRadius: 12,
  },
  playTxt: {
    fontSize: 18,
    fontFamily: 'Inter_700Bold',
    color: '#020818',
    letterSpacing: 3,
  },
  hint: {
    fontSize: 11,
    fontFamily: 'Inter_400Regular',
    color: '#374151',
    letterSpacing: 1,
    textAlign: 'center',
  },
  moonSurface: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 70,
    backgroundColor: '#2A2A2A',
    borderTopLeftRadius: 60,
    borderTopRightRadius: 60,
  },
  moonHighlight: {
    position: 'absolute',
    bottom: 62,
    left: '5%',
    right: '5%',
    height: 4,
    backgroundColor: '#767676',
    borderRadius: 2,
    opacity: 0.5,
  },
  crater: {
    position: 'absolute',
    backgroundColor: '#1C1C1C',
  },
});
