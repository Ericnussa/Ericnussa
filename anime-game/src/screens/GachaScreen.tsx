import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useGameStore } from '../store/gameStore';
import { GACHA, IAP_PRODUCTS } from '../constants/gameConfig';
import { CHARACTERS, RARITY_COLORS, RARITY_RATES } from '../constants/characters';
import { GachaResultModal } from '../components/GachaResultModal';
import { ResourceBar } from '../components/ResourceBar';
import { OwnedCharacter } from '../store/gameStore';

export function GachaScreen() {
  const {
    gems, coins, tickets,
    pullGacha, freePull,
    pullsSinceSSR, pullsSinceUR,
    lastFreePull, ownedCharacters,
  } = useGameStore();

  const [results, setResults] = useState<OwnedCharacter[]>([]);
  const [modalVisible, setModalVisible] = useState(false);

  const freeReady =
    Date.now() - lastFreePull >= GACHA.DAILY_FREE_PULL_COOLDOWN_HOURS * 3600 * 1000;

  const nextFreeIn = () => {
    const ms = GACHA.DAILY_FREE_PULL_COOLDOWN_HOURS * 3600 * 1000 - (Date.now() - lastFreePull);
    const h = Math.floor(ms / 3600000);
    const m = Math.floor((ms % 3600000) / 60000);
    return `${h}h ${m}m`;
  };

  function handlePull(count: 1 | 10) {
    const cost = count === 10 ? GACHA.TEN_PULL_GEM_COST : GACHA.SINGLE_PULL_GEM_COST;
    if (gems < cost) {
      Alert.alert('Not enough Gems', `You need ${cost} gems. Visit the Shop to get more!`, [
        { text: 'OK' },
      ]);
      return;
    }
    const pulled = pullGacha(count);
    if (pulled.length > 0) {
      setResults(pulled);
      setModalVisible(true);
    }
  }

  function handleFreePull() {
    if (!freeReady) {
      Alert.alert('Not Ready', `Free pull resets in ${nextFreeIn()}`);
      return;
    }
    const result = freePull();
    if (result) {
      setResults([result]);
      setModalVisible(true);
    }
  }

  const ssrPct = Math.round(RARITY_RATES.SSR * 100 * 10) / 10;
  const urPct = Math.round(RARITY_RATES.UR * 100 * 10) / 10;

  return (
    <LinearGradient colors={['#0a0a1a', '#150030', '#05051a']} style={styles.root}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>✨ Summon Heroes</Text>
        <ResourceBar gems={gems} coins={coins} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>

        {/* Banner Art */}
        <LinearGradient colors={['#2a0050', '#150030', '#0a001a']} style={styles.banner}>
          <Text style={styles.bannerEmoji}>🐉</Text>
          <View style={styles.bannerInfo}>
            <Text style={styles.bannerBadge}>LIMITED</Text>
            <Text style={styles.bannerTitle}>Ryujin — Dragon Emperor</Text>
            <Text style={styles.bannerDesc}>Unleash the Dragon Emperor's power!</Text>
            <View style={styles.rateRow}>
              <Text style={styles.rateText}>UR Rate: {urPct}%</Text>
              <Text style={styles.rateText}>SSR Rate: {ssrPct}%</Text>
            </View>
          </View>
        </LinearGradient>

        {/* Pity Counter */}
        <View style={styles.pityRow}>
          <View style={styles.pityCard}>
            <Text style={styles.pityLabel}>SSR Pity</Text>
            <Text style={styles.pityValue}>{pullsSinceSSR} / {GACHA.PITY_THRESHOLD_SSR}</Text>
            <View style={styles.pityBar}>
              <View style={[styles.pityFill, {
                width: `${(pullsSinceSSR / GACHA.PITY_THRESHOLD_SSR) * 100}%`,
                backgroundColor: '#CC44FF',
              }]} />
            </View>
          </View>
          <View style={styles.pityCard}>
            <Text style={styles.pityLabel}>UR Pity</Text>
            <Text style={styles.pityValue}>{pullsSinceUR} / {GACHA.PITY_THRESHOLD_UR}</Text>
            <View style={styles.pityBar}>
              <View style={[styles.pityFill, {
                width: `${(pullsSinceUR / GACHA.PITY_THRESHOLD_UR) * 100}%`,
                backgroundColor: '#FFD700',
              }]} />
            </View>
          </View>
        </View>

        {/* Pull Buttons */}
        <View style={styles.pullSection}>
          {/* Free Pull */}
          <TouchableOpacity onPress={handleFreePull} activeOpacity={0.85}>
            <LinearGradient
              colors={freeReady ? ['#005500', '#003300'] : ['#1a1a2a', '#0a0a1a']}
              style={styles.pullButton}
            >
              <Text style={styles.pullIcon}>🎁</Text>
              <View>
                <Text style={styles.pullTitle}>Free Daily Pull</Text>
                <Text style={styles.pullSubtitle}>
                  {freeReady ? 'Tap to claim!' : `Resets in ${nextFreeIn()}`}
                </Text>
              </View>
              <View style={styles.pullCost}>
                <Text style={styles.pullCostText}>{freeReady ? 'FREE' : '⏰'}</Text>
              </View>
            </LinearGradient>
          </TouchableOpacity>

          {/* Single Pull */}
          <TouchableOpacity onPress={() => handlePull(1)} activeOpacity={0.85}>
            <LinearGradient colors={['#1a0030', '#0a001a']} style={styles.pullButton}>
              <Text style={styles.pullIcon}>🎴</Text>
              <View>
                <Text style={styles.pullTitle}>Single Pull</Text>
                <Text style={styles.pullSubtitle}>1 Hero</Text>
              </View>
              <View style={[styles.pullCost, { backgroundColor: '#9900FF44' }]}>
                <Text style={styles.pullCostIcon}>💎</Text>
                <Text style={styles.pullCostText}>{GACHA.SINGLE_PULL_GEM_COST}</Text>
              </View>
            </LinearGradient>
          </TouchableOpacity>

          {/* 10-Pull */}
          <TouchableOpacity onPress={() => handlePull(10)} activeOpacity={0.85}>
            <LinearGradient colors={['#2a0050', '#150030']} style={styles.pullButton}>
              <Text style={styles.pullIcon}>✨</Text>
              <View style={{ flex: 1 }}>
                <View style={styles.pullTitleRow}>
                  <Text style={styles.pullTitle}>10x Pull</Text>
                  <View style={styles.discountBadge}>
                    <Text style={styles.discountText}>10% OFF</Text>
                  </View>
                </View>
                <Text style={styles.pullSubtitle}>10 Heroes — Best Value!</Text>
              </View>
              <View style={[styles.pullCost, { backgroundColor: '#9900FF88' }]}>
                <Text style={styles.pullCostIcon}>💎</Text>
                <Text style={styles.pullCostText}>{GACHA.TEN_PULL_GEM_COST}</Text>
              </View>
            </LinearGradient>
          </TouchableOpacity>
        </View>

        {/* Rates Table */}
        <View style={styles.ratesSection}>
          <Text style={styles.ratesTitle}>Summon Rates</Text>
          {(['UR', 'SSR', 'SR', 'R', 'N'] as const).map((rarity) => (
            <View key={rarity} style={styles.rateRow2}>
              <View style={[styles.rarityDot, { backgroundColor: RARITY_COLORS[rarity] }]} />
              <Text style={[styles.rateLabel, { color: RARITY_COLORS[rarity] }]}>{rarity}</Text>
              <Text style={styles.rateValue}>
                {(RARITY_RATES[rarity] * 100).toFixed(1)}%
              </Text>
              <Text style={styles.rateDesc}>
                {rarity === 'UR' ? `Guaranteed at ${GACHA.PITY_THRESHOLD_UR} pulls` :
                 rarity === 'SSR' ? `Guaranteed at ${GACHA.PITY_THRESHOLD_SSR} pulls` : ''}
              </Text>
            </View>
          ))}
        </View>

      </ScrollView>

      <GachaResultModal
        visible={modalVisible}
        results={results}
        onClose={() => setModalVisible(false)}
      />
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: {
    paddingTop: 52,
    paddingHorizontal: 16,
    paddingBottom: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#222',
  },
  title: { color: '#FFD700', fontSize: 20, fontWeight: '900' },
  scroll: { padding: 16, gap: 14, paddingBottom: 100 },
  banner: {
    borderRadius: 16,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    borderWidth: 1,
    borderColor: '#6600CC',
  },
  bannerEmoji: { fontSize: 64 },
  bannerInfo: { flex: 1 },
  bannerBadge: {
    color: '#FFD700', fontWeight: '900', fontSize: 11,
    letterSpacing: 2, backgroundColor: '#FFD70022',
    paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6,
    alignSelf: 'flex-start', marginBottom: 6,
  },
  bannerTitle: { color: '#FFF', fontWeight: '800', fontSize: 16 },
  bannerDesc: { color: '#AAA', fontSize: 12, marginTop: 4 },
  rateRow: { flexDirection: 'row', gap: 12, marginTop: 8 },
  rateText: { color: '#FF88FF', fontSize: 11, fontWeight: '600' },
  pityRow: { flexDirection: 'row', gap: 12 },
  pityCard: {
    flex: 1, backgroundColor: '#1a1a2a',
    borderRadius: 12, padding: 12,
    borderWidth: 1, borderColor: '#333',
  },
  pityLabel: { color: '#888', fontSize: 12, marginBottom: 4 },
  pityValue: { color: '#FFF', fontWeight: '700', fontSize: 16, marginBottom: 6 },
  pityBar: { height: 6, backgroundColor: '#333', borderRadius: 3, overflow: 'hidden' },
  pityFill: { height: '100%', borderRadius: 3 },
  pullSection: { gap: 10 },
  pullButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 14,
    gap: 12,
    borderWidth: 1,
    borderColor: '#333',
  },
  pullIcon: { fontSize: 32 },
  pullTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  pullTitle: { color: '#FFF', fontWeight: '700', fontSize: 15 },
  pullSubtitle: { color: '#AAA', fontSize: 12, marginTop: 2 },
  pullCost: {
    backgroundColor: '#00330033',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginLeft: 'auto',
  },
  pullCostIcon: { fontSize: 14 },
  pullCostText: { color: '#FFF', fontWeight: '900', fontSize: 14 },
  discountBadge: { backgroundColor: '#FF6600', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 6 },
  discountText: { color: '#FFF', fontWeight: '900', fontSize: 10 },
  ratesSection: {
    backgroundColor: '#1a1a2a',
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: '#333',
  },
  ratesTitle: { color: '#888', fontSize: 12, fontWeight: '700', letterSpacing: 2, textTransform: 'uppercase', marginBottom: 12 },
  rateRow2: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 8 },
  rarityDot: { width: 10, height: 10, borderRadius: 5 },
  rateLabel: { fontWeight: '900', fontSize: 14, width: 40 },
  rateValue: { color: '#FFF', fontWeight: '700', fontSize: 14, width: 40 },
  rateDesc: { color: '#666', fontSize: 11 },
});
