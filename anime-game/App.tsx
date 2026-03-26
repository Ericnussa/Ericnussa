import 'react-native-reanimated';
import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { AppNavigator } from './src/navigation/AppNavigator';

function SplashScreen({ onFinish }: { onFinish: () => void }) {
  const fadeAnim = new Animated.Value(0);
  const scaleAnim = new Animated.Value(0.5);

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 800, useNativeDriver: true }),
      Animated.spring(scaleAnim, { toValue: 1, friction: 5, useNativeDriver: true }),
    ]).start();

    const timer = setTimeout(() => {
      Animated.timing(fadeAnim, { toValue: 0, duration: 500, useNativeDriver: true }).start(onFinish);
    }, 2500);

    return () => clearTimeout(timer);
  }, []);

  return (
    <LinearGradient colors={['#000005', '#050010', '#0a001a']} style={splash.container}>
      <Animated.View style={{ opacity: fadeAnim, transform: [{ scale: scaleAnim }], alignItems: 'center' }}>
        <Text style={splash.logo}>🐉</Text>
        <Text style={splash.title}>ANIME LEGENDS</Text>
        <Text style={splash.subtitle}>Collect. Battle. Conquer.</Text>
      </Animated.View>
      <Animated.Text style={[splash.tagline, { opacity: fadeAnim }]}>
        A new adventure begins...
      </Animated.Text>
    </LinearGradient>
  );
}

export default function App() {
  const [showSplash, setShowSplash] = useState(true);

  return (
    <SafeAreaProvider>
      <StatusBar style="light" />
      {showSplash ? (
        <SplashScreen onFinish={() => setShowSplash(false)} />
      ) : (
        <AppNavigator />
      )}
    </SafeAreaProvider>
  );
}

const splash = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
  },
  logo: {
    fontSize: 80,
    marginBottom: 16,
  },
  title: {
    color: '#FFD700',
    fontSize: 32,
    fontWeight: '900',
    letterSpacing: 4,
    textAlign: 'center',
  },
  subtitle: {
    color: '#CC88FF',
    fontSize: 14,
    letterSpacing: 3,
    fontWeight: '600',
  },
  tagline: {
    position: 'absolute',
    bottom: 60,
    color: '#555',
    fontSize: 13,
    letterSpacing: 1,
  },
});
