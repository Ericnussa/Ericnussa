import React from 'react';
import {
  View,
  Text,
  Modal,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { OwnedCharacter } from '../store/gameStore';
import { CHARACTERS, RARITY_COLORS } from '../constants/characters';
import { CharacterCard } from './CharacterCard';

const { width } = Dimensions.get('window');

interface Props {
  visible: boolean;
  results: OwnedCharacter[];
  onClose: () => void;
}

export function GachaResultModal({ visible, results, onClose }: Props) {
  const hasHighRarity = results.some((r) => {
    const t = CHARACTERS.find((c) => c.id === r.templateId);
    return t?.rarity === 'UR' || t?.rarity === 'SSR';
  });

  return (
    <Modal visible={visible} animationType="fade" transparent>
      <View style={styles.overlay}>
        <LinearGradient
          colors={hasHighRarity ? ['#1a0a00', '#0a001a', '#000010'] : ['#0a0a1a', '#000010']}
          style={styles.container}
        >
          <Text style={styles.title}>
            {hasHighRarity ? '✨ Amazing Pull! ✨' : '🎴 Summon Results'}
          </Text>

          <ScrollView contentContainerStyle={styles.grid}>
            {results.map((owned, idx) => {
              const template = CHARACTERS.find((c) => c.id === owned.templateId);
              if (!template) return null;
              return (
                <View key={idx} style={styles.resultItem}>
                  <CharacterCard template={template} owned={owned} size="medium" />
                  <View style={[
                    styles.rarityBadge,
                    { backgroundColor: RARITY_COLORS[template.rarity] + 'CC' }
                  ]}>
                    <Text style={styles.rarityBadgeText}>{template.rarity}</Text>
                  </View>
                  <Text style={styles.characterName}>{template.name}</Text>
                </View>
              );
            })}
          </ScrollView>

          <TouchableOpacity style={styles.closeButton} onPress={onClose}>
            <LinearGradient colors={['#FF6600', '#CC4400']} style={styles.closeGradient}>
              <Text style={styles.closeText}>Close</Text>
            </LinearGradient>
          </TouchableOpacity>
        </LinearGradient>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.85)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  container: {
    width: width - 32,
    maxHeight: '85%',
    borderRadius: 20,
    padding: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#333',
  },
  title: {
    color: '#FFD700',
    fontSize: 22,
    fontWeight: '900',
    marginBottom: 16,
    textAlign: 'center',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 8,
    paddingBottom: 8,
  },
  resultItem: {
    alignItems: 'center',
  },
  rarityBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
    marginTop: 4,
  },
  rarityBadgeText: {
    color: '#FFF',
    fontWeight: '900',
    fontSize: 11,
  },
  characterName: {
    color: '#CCC',
    fontSize: 10,
    marginTop: 2,
  },
  closeButton: {
    marginTop: 16,
    width: '60%',
    borderRadius: 25,
    overflow: 'hidden',
  },
  closeGradient: {
    paddingVertical: 14,
    alignItems: 'center',
  },
  closeText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '700',
  },
});
