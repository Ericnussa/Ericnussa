import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  Modal,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useGameStore } from '../store/gameStore';
import { IAP_PRODUCTS, IAPProduct } from '../constants/gameConfig';
import { ResourceBar } from '../components/ResourceBar';

const { width } = Dimensions.get('window');

export function ShopScreen() {
  const { gems, coins, addGems } = useGameStore();
  const [selectedProduct, setSelectedProduct] = useState<IAPProduct | null>(null);

  function handlePurchase(product: IAPProduct) {
    // In a real app this triggers expo-in-app-purchases / RevenueCat
    Alert.alert(
      'Purchase',
      `Buy ${product.name} for ${product.price}?\n+${product.gems} Gems ${product.bonus}`,
      [
        {
          text: 'Buy Now',
          onPress: () => {
            // Simulate purchase success (real app uses IAP SDK)
            addGems(product.gems);
            Alert.alert('Success!', `You received ${product.gems} Gems!`);
          },
        },
        { text: 'Cancel', style: 'cancel' },
      ],
    );
  }

  const gemProducts = IAP_PRODUCTS.filter((p) => p.id !== 'battle_pass');
  const battlePass = IAP_PRODUCTS.find((p) => p.id === 'battle_pass');

  return (
    <LinearGradient colors={['#0a0a1a', '#0d0d2b', '#05051a']} style={styles.root}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>🛒 Shop</Text>
        <ResourceBar gems={gems} coins={coins} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>

        {/* Battle Pass */}
        {battlePass && (
          <LinearGradient colors={['#2a0040', '#150020']} style={styles.battlePassCard}>
            <View style={styles.bpHeader}>
              <Text style={styles.bpIcon}>👑</Text>
              <View style={{ flex: 1 }}>
                <Text style={styles.bpTitle}>Battle Pass</Text>
                <Text style={styles.bpDesc}>{battlePass.description}</Text>
              </View>
              <Text style={styles.bpPrice}>{battlePass.price}</Text>
            </View>
            <View style={styles.bpBenefits}>
              {[
                '💎 1200 Gems over 30 days',
                '🎁 Daily Login Bonus Gems',
                '🎫 2x Summon Tickets/week',
                '🌟 Exclusive Battle Pass Skin',
                '⚡ Priority New Character Access',
              ].map((benefit, i) => (
                <Text key={i} style={styles.bpBenefit}>✓ {benefit}</Text>
              ))}
            </View>
            <TouchableOpacity onPress={() => handlePurchase(battlePass)} style={styles.bpBtn}>
              <LinearGradient colors={['#9900FF', '#6600CC']} style={styles.bpBtnGradient}>
                <Text style={styles.bpBtnText}>Subscribe — {battlePass.price}</Text>
              </LinearGradient>
            </TouchableOpacity>
          </LinearGradient>
        )}

        <Text style={styles.sectionTitle}>💎 Gem Packs</Text>

        {/* Gem Products Grid */}
        <View style={styles.gemGrid}>
          {gemProducts.map((product) => (
            <TouchableOpacity
              key={product.id}
              onPress={() => handlePurchase(product)}
              activeOpacity={0.85}
              style={styles.gemCardWrapper}
            >
              <LinearGradient
                colors={
                  product.bestValue ? ['#2a1500', '#150800'] :
                  product.mostPopular ? ['#1a001a', '#0a0010'] :
                  ['#1a1a2a', '#0a0a1a']
                }
                style={[
                  styles.gemCard,
                  product.bestValue && styles.bestValueBorder,
                  product.mostPopular && styles.popularBorder,
                ]}
              >
                {product.bestValue && (
                  <View style={styles.badge}>
                    <Text style={styles.badgeText}>BEST VALUE</Text>
                  </View>
                )}
                {product.mostPopular && (
                  <View style={[styles.badge, styles.popularBadge]}>
                    <Text style={styles.badgeText}>MOST POPULAR</Text>
                  </View>
                )}
                <Text style={styles.gemIcon}>💎</Text>
                <Text style={styles.gemAmount}>{product.gems.toLocaleString()}</Text>
                {product.bonus ? (
                  <Text style={styles.gemBonus}>{product.bonus}</Text>
                ) : null}
                <View style={styles.priceTag}>
                  <Text style={styles.priceText}>{product.price}</Text>
                </View>
              </LinearGradient>
            </TouchableOpacity>
          ))}
        </View>

        {/* Coin Exchange */}
        <Text style={styles.sectionTitle}>🪙 Coin Exchange</Text>
        <View style={styles.coinExchangeCard}>
          <Text style={styles.coinExchangeTitle}>Coming Soon</Text>
          <Text style={styles.coinExchangeDesc}>Exchange coins for items, upgrade materials, and more!</Text>
        </View>

        {/* How to earn free gems */}
        <LinearGradient colors={['#001a2a', '#000f1a']} style={styles.freeGemsCard}>
          <Text style={styles.freeGemsTitle}>💎 Earn Free Gems</Text>
          {[
            { icon: '🎁', text: 'Daily Login — up to 300 gems/week' },
            { icon: '⚔️', text: 'Clear story stages' },
            { icon: '🏆', text: 'Complete daily & weekly quests' },
            { icon: '📺', text: 'Watch rewarded ads (+10 gems each)' },
            { icon: '🤝', text: 'Invite friends (+50 gems each)' },
          ].map((item, i) => (
            <View key={i} style={styles.freeGemRow}>
              <Text style={styles.freeGemIcon}>{item.icon}</Text>
              <Text style={styles.freeGemText}>{item.text}</Text>
            </View>
          ))}
        </LinearGradient>

        {/* Terms */}
        <Text style={styles.terms}>
          All purchases are final. Gems are non-refundable virtual currency.
          Prices may vary by region. Parental controls recommended.
        </Text>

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
  title: { color: '#FFF', fontSize: 20, fontWeight: '900' },
  scroll: { padding: 16, gap: 16, paddingBottom: 100 },
  sectionTitle: { color: '#888', fontSize: 12, fontWeight: '700', letterSpacing: 2, textTransform: 'uppercase' },
  // Battle Pass
  battlePassCard: {
    borderRadius: 16,
    padding: 18,
    borderWidth: 2,
    borderColor: '#9900FF',
    gap: 12,
  },
  bpHeader: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  bpIcon: { fontSize: 40 },
  bpTitle: { color: '#CC88FF', fontSize: 18, fontWeight: '900' },
  bpDesc: { color: '#888', fontSize: 12, marginTop: 2 },
  bpPrice: { color: '#FFD700', fontSize: 18, fontWeight: '900' },
  bpBenefits: { gap: 6 },
  bpBenefit: { color: '#CCC', fontSize: 13 },
  bpBtn: { borderRadius: 12, overflow: 'hidden' },
  bpBtnGradient: { paddingVertical: 14, alignItems: 'center' },
  bpBtnText: { color: '#FFF', fontSize: 16, fontWeight: '700' },
  // Gem Grid
  gemGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  gemCardWrapper: { width: (width - 42) / 2 - 5 },
  gemCard: {
    borderRadius: 14,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#333',
    gap: 4,
    position: 'relative',
    overflow: 'hidden',
  },
  bestValueBorder: { borderColor: '#FFD700' },
  popularBorder: { borderColor: '#9900FF' },
  badge: {
    position: 'absolute',
    top: 0, left: 0, right: 0,
    backgroundColor: '#FFD700',
    paddingVertical: 3,
    alignItems: 'center',
  },
  popularBadge: { backgroundColor: '#9900FF' },
  badgeText: { color: '#000', fontSize: 10, fontWeight: '900' },
  gemIcon: { fontSize: 36, marginTop: 16 },
  gemAmount: { color: '#FFF', fontSize: 22, fontWeight: '900' },
  gemBonus: { color: '#FFD700', fontSize: 11, fontWeight: '600', textAlign: 'center' },
  priceTag: {
    backgroundColor: '#FF6600',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    marginTop: 6,
  },
  priceText: { color: '#FFF', fontWeight: '900', fontSize: 15 },
  // Coin Exchange
  coinExchangeCard: {
    backgroundColor: '#1a1a2a',
    borderRadius: 14,
    padding: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#333',
    borderStyle: 'dashed',
  },
  coinExchangeTitle: { color: '#888', fontSize: 16, fontWeight: '700' },
  coinExchangeDesc: { color: '#555', fontSize: 12, marginTop: 4, textAlign: 'center' },
  // Free Gems
  freeGemsCard: {
    borderRadius: 14,
    padding: 16,
    gap: 10,
    borderWidth: 1,
    borderColor: '#00558844',
  },
  freeGemsTitle: { color: '#44AAFF', fontSize: 15, fontWeight: '700', marginBottom: 4 },
  freeGemRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  freeGemIcon: { fontSize: 18, width: 24 },
  freeGemText: { color: '#CCC', fontSize: 13, flex: 1 },
  terms: {
    color: '#444',
    fontSize: 10,
    textAlign: 'center',
    lineHeight: 16,
    paddingHorizontal: 8,
  },
});
