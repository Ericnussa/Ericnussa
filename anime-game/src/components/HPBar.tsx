import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

interface Props {
  current: number;
  max: number;
  color?: string;
  showText?: boolean;
  height?: number;
}

export function HPBar({ current, max, color = '#44FF44', showText = true, height = 10 }: Props) {
  const pct = Math.max(0, Math.min(1, current / max));
  const barColor =
    pct > 0.5 ? '#44FF44' :
    pct > 0.25 ? '#FFAA00' :
    '#FF2222';

  return (
    <View style={styles.container}>
      <View style={[styles.track, { height }]}>
        <View style={[styles.fill, { width: `${pct * 100}%`, backgroundColor: barColor, height }]} />
      </View>
      {showText && (
        <Text style={styles.text}>{current}/{max}</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  track: {
    width: '100%',
    backgroundColor: '#333',
    borderRadius: 5,
    overflow: 'hidden',
  },
  fill: {
    borderRadius: 5,
  },
  text: {
    color: '#AAA',
    fontSize: 10,
    marginTop: 2,
    textAlign: 'right',
  },
});
