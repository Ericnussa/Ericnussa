import React, { useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import { useGameStore } from '../store/gameStore';
import { ResourceBar } from '../components/ResourceBar';
import { DAILY_REWARDS } from '../constants/gameConfig';

export function HomeScreen() {
  const nav = useNavigation<any>();
  const {
    gems, coins, tickets,
    playerLevel, playerExp,
    loginStreak, claimedDailyReward,
    claimDailyReward,
    completedStages,
    ownedCharacters,
  } = useGameStore();

  const today = new Date().toISOString().split('T')[0];
  const canClaimDaily = !claimedDailyReward;
  const dayIndex = loginStreak % 7;
  const todayReward = DAILY_REWARDS[dayIndex];

  useEffect(() => {
    // Auto-prompt daily reward on load
    if (canClaimDaily) {
      setTimeout(() => {
        Alert.alert(
          '🎁 Daily Login Reward',
          `Day ${dayIndex + 1} reward available!\n💎 ${todayReward.gems} Gems  🪙 ${todayReward.coins} Coins${(todayReward as any).ticket ? '\n🎫 +1 Summon Ticket' : ''}`,
          [
            { text: 'Claim!', onPress: claimDailyReward },
            { text: 'Later' },
          ],
        );
      }, 500);
    }
  }, []);

  const menuItems = [
    { label: '⚔️', title: 'Story Battle', subtitle: `${completedStages.length} Stages Cleared`, onPress: () => nav.navigate('Battle'), color: ['#FF4500', '#CC2200'] },
    { label: '✨', title: 'Summon', subtitle: 'Pull new heroes!', onPress: () => nav.navigate('Gacha'), color: ['#9900FF', '#6600CC'] },
    { label: '📚', title: 'Collection', subtitle: `${ownedCharacters.length} Heroes`, onPress: () => nav.navigate('Collection'), color: ['#0044FF', '#002299'] },
    { label: '🛒', title: 'Shop', subtitle: 'Get Gems & Items', onPress: () => nav.navigate('Shop'), color: ['#FF6600', '#CC4400'] },
  ];

  const expToLevel = playerLevel * 100;
  const expPct = playerExp / expToLevel;

  return (
    <LinearGradient colors={['#0a0a1a', '#0d0d2b', '#05051a']} style={styles.root}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Welcome back, Summoner!</Text>
          <Text style={styles.subtitle}>Begin your anime adventure</Text>
        </View>
        <ResourceBar gems={gems} coins={coins} tickets={tickets} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>

        {/* Player Card */}
        <View style={styles.playerCard}>
          <LinearGradient colors={['#1a1a3a', '#0a0a1a']} style={styles.playerCardInner}>
            <Text style={styles.playerLevel}>⭐ Lv.{playerLevel} Summoner</Text>
            <View style={styles.expBar}>
              <View style={[styles.expFill, { width: `${expPct * 100}%` }]} />
            </View>
            <Text style={styles.expText}>{playerExp} / {expToLevel} EXP</Text>
          </LinearGradient>
        </View>

        {/* Daily Login */}
        <TouchableOpacity onPress={canClaimDaily ? claimDailyReward : undefined}>
          <LinearGradient
            colors={canClaimDaily ? ['#2a1a00', '#1a0a00'] : ['#1a1a2a', '#0a0a1a']}
            style={styles.dailyCard}
          >
            <Text style={styles.dailyIcon}>🎁</Text>
            <View style={styles.dailyInfo}>
              <Text style={styles.dailyTitle}>Daily Login Reward</Text>
              <Text style={styles.dailySubtitle}>
                {canClaimDaily
                  ? `Day ${dayIndex + 1}: 💎${todayReward.gems} 🪙${todayReward.coins}${(todayReward as any).ticket ? ' 🎫x1' : ''}`
                  : 'Come back tomorrow!'}
              </Text>
            </View>
            {canClaimDaily && (
              <View style={styles.claimBadge}>
                <Text style={styles.claimText}>CLAIM</Text>
              </View>
            )}
          </LinearGradient>
        </TouchableOpacity>

        {/* Streak tracker */}
        <View style={styles.streakRow}>
          {DAILY_REWARDS.map((r, i) => (
            <View
              key={i}
              style={[
                styles.streakDay,
                i < dayIndex && styles.streakDayDone,
                i === dayIndex && canClaimDaily && styles.streakDayActive,
              ]}
            >
              <Text style={styles.streakDayNum}>{i + 1}</Text>
              {(r as any).ticket && <Text style={styles.streakDayBonus}>🎫</Text>}
            </View>
          ))}
        </View>

        {/* Main Menu Grid */}
        <Text style={styles.sectionTitle}>Game Modes</Text>
        <View style={styles.menuGrid}>
          {menuItems.map((item, idx) => (
            <TouchableOpacity
              key={idx}
              onPress={item.onPress}
              activeOpacity={0.85}
              style={styles.menuItem}
            >
              <LinearGradient colors={item.color as any} style={styles.menuGradient}>
                <Text style={styles.menuIcon}>{item.label}</Text>
                <Text style={styles.menuTitle}>{item.title}</Text>
                <Text style={styles.menuSubtitle}>{item.subtitle}</Text>
              </LinearGradient>
            </TouchableOpacity>
          ))}
        </View>

        {/* News Banner */}
        <LinearGradient colors={['#1a0030', '#2a0050']} style={styles.newsBanner}>
          <Text style={styles.newsIcon}>📢</Text>
          <View>
            <Text style={styles.newsTitle}>New Hero: Ryujin the Dragon Emperor!</Text>
            <Text style={styles.newsBody}>Now available in the Summon banner. Limited time!</Text>
          </View>
        </LinearGradient>

      </ScrollView>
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
  greeting: { color: '#FFF', fontSize: 18, fontWeight: '800' },
  subtitle: { color: '#888', fontSize: 13 },
  scroll: { padding: 16, gap: 14, paddingBottom: 100 },
  playerCard: { borderRadius: 14, overflow: 'hidden' },
  playerCardInner: { padding: 16, borderRadius: 14 },
  playerLevel: { color: '#FFD700', fontSize: 16, fontWeight: '700', marginBottom: 8 },
  expBar: { height: 8, backgroundColor: '#333', borderRadius: 4, overflow: 'hidden' },
  expFill: { height: '100%', backgroundColor: '#4488FF', borderRadius: 4 },
  expText: { color: '#888', fontSize: 11, marginTop: 4 },
  dailyCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 14,
    gap: 12,
    borderWidth: 1,
    borderColor: '#FF6600AA',
  },
  dailyIcon: { fontSize: 32 },
  dailyInfo: { flex: 1 },
  dailyTitle: { color: '#FFF', fontWeight: '700', fontSize: 15 },
  dailySubtitle: { color: '#FFAA44', fontSize: 13, marginTop: 2 },
  claimBadge: { backgroundColor: '#FF6600', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 10 },
  claimText: { color: '#FFF', fontWeight: '900', fontSize: 12 },
  streakRow: { flexDirection: 'row', gap: 6, justifyContent: 'center' },
  streakDay: {
    width: 36, height: 40, borderRadius: 8,
    backgroundColor: '#1a1a2a', alignItems: 'center',
    justifyContent: 'center', borderWidth: 1, borderColor: '#333',
  },
  streakDayDone: { backgroundColor: '#224422', borderColor: '#44AA44' },
  streakDayActive: { backgroundColor: '#442200', borderColor: '#FF6600' },
  streakDayNum: { color: '#FFF', fontWeight: '700', fontSize: 13 },
  streakDayBonus: { fontSize: 9 },
  sectionTitle: { color: '#888', fontSize: 12, fontWeight: '700', letterSpacing: 2, textTransform: 'uppercase' },
  menuGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  menuItem: { width: '47%', borderRadius: 14, overflow: 'hidden' },
  menuGradient: { padding: 18, borderRadius: 14, alignItems: 'flex-start' },
  menuIcon: { fontSize: 30, marginBottom: 8 },
  menuTitle: { color: '#FFF', fontWeight: '800', fontSize: 15 },
  menuSubtitle: { color: 'rgba(255,255,255,0.7)', fontSize: 12, marginTop: 2 },
  newsBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#6600CC44',
  },
  newsIcon: { fontSize: 28 },
  newsTitle: { color: '#CC88FF', fontWeight: '700', fontSize: 13 },
  newsBody: { color: '#888', fontSize: 12, marginTop: 2 },
});
