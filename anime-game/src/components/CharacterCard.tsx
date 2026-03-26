import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import {
  CharacterTemplate,
  RARITY_COLORS,
  ELEMENT_COLORS,
  ELEMENT_EMOJI,
} from '../constants/characters';
import { OwnedCharacter } from '../store/gameStore';

const { width } = Dimensions.get('window');
const CARD_WIDTH = (width - 48) / 3;

interface Props {
  template: CharacterTemplate;
  owned?: OwnedCharacter;
  selected?: boolean;
  onPress?: () => void;
  size?: 'small' | 'medium' | 'large';
}

export function CharacterCard({
  template,
  owned,
  selected = false,
  onPress,
  size = 'small',
}: Props) {
  const rarityColor = RARITY_COLORS[template.rarity];
  const elementColor = ELEMENT_COLORS[template.element];
  const elementEmoji = ELEMENT_EMOJI[template.element];

  const cardSize = size === 'large' ? CARD_WIDTH * 1.6 : size === 'medium' ? CARD_WIDTH * 1.2 : CARD_WIDTH;

  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.8}>
      <View style={[styles.wrapper, { width: cardSize }, selected && styles.selectedWrapper]}>
        <LinearGradient
          colors={[rarityColor + '44', '#1a1a2e', '#0a0a1a']}
          style={[styles.card, { width: cardSize, height: cardSize * 1.4 }]}
        >
          {/* Rarity border */}
          <View style={[styles.rarityBorder, { borderColor: rarityColor }]} />

          {/* Element badge */}
          <View style={[styles.elementBadge, { backgroundColor: elementColor + '33' }]}>
            <Text style={styles.elementEmoji}>{elementEmoji}</Text>
          </View>

          {/* Character emoji / art */}
          <View style={styles.emojiContainer}>
            <Text style={[styles.characterEmoji, { fontSize: cardSize * 0.35 }]}>
              {template.emoji}
            </Text>
          </View>

          {/* Rarity stars */}
          <Text style={[styles.rarityText, { color: rarityColor }]}>
            {template.rarity}
          </Text>

          {/* Name */}
          <Text style={styles.name} numberOfLines={1}>
            {template.name}
          </Text>

          {/* Level badge */}
          {owned && (
            <View style={styles.levelBadge}>
              <Text style={styles.levelText}>Lv.{owned.level}</Text>
            </View>
          )}

          {/* Copies badge */}
          {owned && owned.copies > 1 && (
            <View style={styles.copiesBadge}>
              <Text style={styles.copiesText}>x{owned.copies}</Text>
            </View>
          )}

          {/* Selected indicator */}
          {selected && (
            <View style={styles.selectedIndicator}>
              <Text style={styles.selectedText}>✓</Text>
            </View>
          )}
        </LinearGradient>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    margin: 4,
  },
  selectedWrapper: {
    shadowColor: '#FFD700',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 8,
    elevation: 8,
  },
  card: {
    borderRadius: 12,
    padding: 6,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    position: 'relative',
  },
  rarityBorder: {
    position: 'absolute',
    top: 0, left: 0, right: 0, bottom: 0,
    borderRadius: 12,
    borderWidth: 2,
  },
  elementBadge: {
    position: 'absolute',
    top: 6,
    right: 6,
    borderRadius: 10,
    width: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  elementEmoji: {
    fontSize: 12,
  },
  emojiContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  characterEmoji: {
    textAlign: 'center',
  },
  rarityText: {
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 2,
  },
  name: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '700',
    textAlign: 'center',
    marginTop: 2,
  },
  levelBadge: {
    position: 'absolute',
    bottom: 4,
    left: 4,
    backgroundColor: 'rgba(0,0,0,0.7)',
    paddingHorizontal: 4,
    paddingVertical: 1,
    borderRadius: 4,
  },
  levelText: {
    color: '#FFD700',
    fontSize: 9,
    fontWeight: '700',
  },
  copiesBadge: {
    position: 'absolute',
    top: 4,
    left: 4,
    backgroundColor: '#FF6600AA',
    paddingHorizontal: 3,
    paddingVertical: 1,
    borderRadius: 4,
  },
  copiesText: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: '700',
  },
  selectedIndicator: {
    position: 'absolute',
    top: 4,
    left: 4,
    backgroundColor: '#FFD700',
    borderRadius: 10,
    width: 18,
    height: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  selectedText: {
    color: '#000',
    fontSize: 11,
    fontWeight: '900',
  },
});
