import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

interface Props {
  gems: number;
  coins: number;
  tickets?: number;
}

export function ResourceBar({ gems, coins, tickets }: Props) {
  return (
    <View style={styles.container}>
      <View style={styles.resource}>
        <Text style={styles.icon}>💎</Text>
        <Text style={styles.value}>{gems.toLocaleString()}</Text>
      </View>
      <View style={styles.resource}>
        <Text style={styles.icon}>🪙</Text>
        <Text style={styles.value}>{coins.toLocaleString()}</Text>
      </View>
      {tickets !== undefined && tickets > 0 && (
        <View style={styles.resource}>
          <Text style={styles.icon}>🎫</Text>
          <Text style={styles.value}>{tickets}</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: 'rgba(0,0,0,0.5)',
    borderRadius: 20,
  },
  resource: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  icon: {
    fontSize: 14,
  },
  value: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 14,
  },
});
