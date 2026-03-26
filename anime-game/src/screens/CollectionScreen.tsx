import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Modal,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useGameStore } from '../store/gameStore';
import { CHARACTERS, RARITY_COLORS, ELEMENT_COLORS, ELEMENT_EMOJI } from '../constants/characters';
import { CharacterCard } from '../components/CharacterCard';
import { HPBar } from '../components/HPBar';
import { ResourceBar } from '../components/ResourceBar';
import { BATTLE } from '../constants/gameConfig';

const { width } = Dimensions.get('window');

export function CollectionScreen() {
  const { gems, coins, ownedCharacters, selectedParty, addToParty, removeFromParty } = useGameStore();
  const [selectedChar, setSelectedChar] = useState<string | null>(null);
  const [filter, setFilter] = useState<string>('All');

  const filters = ['All', 'UR', 'SSR', 'SR', 'R', 'N'];

  const filteredOwned = ownedCharacters.filter((owned) => {
    const t = CHARACTERS.find((c) => c.id === owned.templateId);
    if (!t) return false;
    if (filter !== 'All' && t.rarity !== filter) return false;
    return true;
  });

  const selectedTemplate = selectedChar
    ? CHARACTERS.find((c) => c.id === CHARACTERS.find(
        (ch) => ch.id === ownedCharacters.find((o) => o.instanceId === selectedChar)?.templateId
      )?.id)
    : null;
  const selectedOwned = selectedChar
    ? ownedCharacters.find((o) => o.instanceId === selectedChar)
    : null;

  const inParty = selectedChar ? selectedParty.includes(selectedChar) : false;

  function toggleParty() {
    if (!selectedChar) return;
    if (inParty) {
      removeFromParty(selectedChar);
    } else {
      if (selectedParty.length >= BATTLE.MAX_PARTY_SIZE) return;
      addToParty(selectedChar);
    }
  }

  const computeStats = (level: number, baseHP: number, baseATK: number, baseDEF: number) => {
    const mult = 1 + (level - 1) * BATTLE.LEVEL_STAT_MULTIPLIER;
    return {
      hp: Math.floor(baseHP * mult),
      atk: Math.floor(baseATK * mult),
      def: Math.floor(baseDEF * mult),
    };
  };

  return (
    <LinearGradient colors={['#0a0a1a', '#0d0d2b', '#05051a']} style={styles.root}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>📚 Collection</Text>
        <ResourceBar gems={gems} coins={coins} />
      </View>

      {/* Party Slot Indicator */}
      <View style={styles.partyRow}>
        <Text style={styles.partyLabel}>Active Party ({selectedParty.length}/{BATTLE.MAX_PARTY_SIZE})</Text>
        <View style={styles.partySlots}>
          {Array.from({ length: BATTLE.MAX_PARTY_SIZE }).map((_, i) => {
            const instanceId = selectedParty[i];
            const owned = instanceId ? ownedCharacters.find((o) => o.instanceId === instanceId) : null;
            const template = owned ? CHARACTERS.find((c) => c.id === owned.templateId) : null;
            return (
              <View key={i} style={[styles.partySlot, template && { borderColor: RARITY_COLORS[template.rarity] }]}>
                {template ? (
                  <Text style={styles.partySlotEmoji}>{template.emoji}</Text>
                ) : (
                  <Text style={styles.partySlotEmpty}>+</Text>
                )}
              </View>
            );
          })}
        </View>
      </View>

      {/* Filters */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterRow} contentContainerStyle={styles.filterContent}>
        {filters.map((f) => (
          <TouchableOpacity
            key={f}
            onPress={() => setFilter(f)}
            style={[styles.filterBtn, filter === f && styles.filterBtnActive]}
          >
            <Text style={[styles.filterText, filter === f && { color: RARITY_COLORS[f as any] ?? '#FFF' }]}>
              {f}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Collection Grid */}
      <ScrollView contentContainerStyle={styles.grid} showsVerticalScrollIndicator={false}>
        {filteredOwned.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyEmoji}>📭</Text>
            <Text style={styles.emptyText}>No heroes yet!</Text>
            <Text style={styles.emptySubtext}>Visit Summon to pull new heroes</Text>
          </View>
        ) : (
          <View style={styles.cardGrid}>
            {filteredOwned.map((owned) => {
              const template = CHARACTERS.find((c) => c.id === owned.templateId);
              if (!template) return null;
              return (
                <CharacterCard
                  key={owned.instanceId}
                  template={template}
                  owned={owned}
                  selected={selectedParty.includes(owned.instanceId)}
                  onPress={() => setSelectedChar(owned.instanceId)}
                />
              );
            })}
          </View>
        )}
      </ScrollView>

      {/* Character Detail Modal */}
      {selectedChar && selectedTemplate && selectedOwned && (
        <Modal visible transparent animationType="slide">
          <View style={styles.modalOverlay}>
            <LinearGradient
              colors={['#1a1a2a', '#0a0a1a']}
              style={styles.modal}
            >
              {/* Close button */}
              <TouchableOpacity style={styles.modalClose} onPress={() => setSelectedChar(null)}>
                <Text style={styles.modalCloseText}>✕</Text>
              </TouchableOpacity>

              {/* Character art */}
              <View style={[styles.charArtBg, { backgroundColor: ELEMENT_COLORS[selectedTemplate.element] + '22' }]}>
                <Text style={styles.charArt}>{selectedTemplate.emoji}</Text>
              </View>

              {/* Info */}
              <View style={styles.charInfo}>
                <View style={[styles.rarityBadge, { backgroundColor: RARITY_COLORS[selectedTemplate.rarity] }]}>
                  <Text style={styles.rarityBadgeText}>{selectedTemplate.rarity}</Text>
                </View>
                <Text style={styles.charName}>{selectedTemplate.name}</Text>
                <Text style={styles.charTitle}>{selectedTemplate.title}</Text>

                <View style={styles.tags}>
                  <View style={[styles.tag, { backgroundColor: ELEMENT_COLORS[selectedTemplate.element] + '44' }]}>
                    <Text style={styles.tagText}>{ELEMENT_EMOJI[selectedTemplate.element]} {selectedTemplate.element}</Text>
                  </View>
                  <View style={styles.tag}>
                    <Text style={styles.tagText}>⚔️ {selectedTemplate.role}</Text>
                  </View>
                </View>
              </View>

              <ScrollView style={{ width: '100%' }} showsVerticalScrollIndicator={false}>
                {/* Stats */}
                {(() => {
                  const stats = computeStats(selectedOwned.level, selectedTemplate.baseHP, selectedTemplate.baseATK, selectedTemplate.baseDEF);
                  return (
                    <View style={styles.statsGrid}>
                      <StatCell icon="❤️" label="HP" value={stats.hp} />
                      <StatCell icon="⚔️" label="ATK" value={stats.atk} />
                      <StatCell icon="🛡️" label="DEF" value={stats.def} />
                      <StatCell icon="💨" label="SPD" value={selectedTemplate.baseSpeed} />
                    </View>
                  );
                })()}

                {/* Story */}
                <Text style={styles.storyText}>{selectedTemplate.story}</Text>

                {/* Skills */}
                <SkillCard label="Skill" skill={selectedTemplate.skill} />
                <SkillCard label="Ultimate" skill={selectedTemplate.ultimate} ultimate />
              </ScrollView>

              {/* Party button */}
              <TouchableOpacity onPress={toggleParty} style={styles.partyBtn}>
                <LinearGradient
                  colors={inParty ? ['#440000', '#220000'] : ['#004400', '#002200']}
                  style={styles.partyBtnGradient}
                >
                  <Text style={styles.partyBtnText}>
                    {inParty ? '❌ Remove from Party' : selectedParty.length >= BATTLE.MAX_PARTY_SIZE ? '⚠️ Party Full' : '✅ Add to Party'}
                  </Text>
                </LinearGradient>
              </TouchableOpacity>
            </LinearGradient>
          </View>
        </Modal>
      )}
    </LinearGradient>
  );
}

function StatCell({ icon, label, value }: { icon: string; label: string; value: number }) {
  return (
    <View style={statStyles.cell}>
      <Text style={statStyles.icon}>{icon}</Text>
      <Text style={statStyles.label}>{label}</Text>
      <Text style={statStyles.value}>{value}</Text>
    </View>
  );
}

function SkillCard({ label, skill, ultimate = false }: { label: string; skill: any; ultimate?: boolean }) {
  return (
    <View style={[skillStyles.card, ultimate && { borderColor: '#FFD70044' }]}>
      <View style={skillStyles.header}>
        <Text style={skillStyles.label}>{ultimate ? '💥 ' : '⚡ '}{label}</Text>
        <Text style={skillStyles.cd}>CD: {skill.cooldown} turns</Text>
      </View>
      <Text style={skillStyles.name}>{skill.name}</Text>
      <Text style={skillStyles.desc}>{skill.description}</Text>
    </View>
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
  partyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    gap: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#1a1a2a',
  },
  partyLabel: { color: '#888', fontSize: 12, fontWeight: '600' },
  partySlots: { flexDirection: 'row', gap: 8 },
  partySlot: {
    width: 40, height: 40,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#333',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#1a1a2a',
  },
  partySlotEmoji: { fontSize: 22 },
  partySlotEmpty: { color: '#444', fontSize: 20, fontWeight: '100' },
  filterRow: { maxHeight: 48 },
  filterContent: { paddingHorizontal: 16, gap: 8, alignItems: 'center', paddingVertical: 8 },
  filterBtn: {
    paddingHorizontal: 16, paddingVertical: 6,
    borderRadius: 20, borderWidth: 1, borderColor: '#333',
    backgroundColor: '#1a1a2a',
  },
  filterBtnActive: { borderColor: '#666', backgroundColor: '#2a2a3a' },
  filterText: { color: '#888', fontWeight: '700', fontSize: 13 },
  grid: { padding: 8, paddingBottom: 100 },
  cardGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'flex-start' },
  emptyState: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingTop: 80, gap: 8 },
  emptyEmoji: { fontSize: 48 },
  emptyText: { color: '#FFF', fontSize: 18, fontWeight: '700' },
  emptySubtext: { color: '#888', fontSize: 14 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.8)', justifyContent: 'flex-end' },
  modal: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    maxHeight: '90%',
    alignItems: 'center',
    borderTopWidth: 1,
    borderColor: '#333',
  },
  modalClose: { position: 'absolute', top: 16, right: 16, zIndex: 10 },
  modalCloseText: { color: '#888', fontSize: 20 },
  charArtBg: {
    width: 100, height: 100, borderRadius: 50,
    alignItems: 'center', justifyContent: 'center',
    marginBottom: 12,
  },
  charArt: { fontSize: 56 },
  charInfo: { alignItems: 'center', gap: 4, marginBottom: 12 },
  rarityBadge: { paddingHorizontal: 10, paddingVertical: 3, borderRadius: 8 },
  rarityBadgeText: { color: '#FFF', fontWeight: '900', fontSize: 12 },
  charName: { color: '#FFF', fontSize: 22, fontWeight: '900' },
  charTitle: { color: '#888', fontSize: 14 },
  tags: { flexDirection: 'row', gap: 8, marginTop: 4 },
  tag: { backgroundColor: '#2a2a3a', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 },
  tagText: { color: '#CCC', fontSize: 12, fontWeight: '600' },
  statsGrid: { flexDirection: 'row', justifyContent: 'space-around', marginBottom: 16 },
  storyText: { color: '#888', fontSize: 13, fontStyle: 'italic', textAlign: 'center', marginBottom: 16, paddingHorizontal: 8 },
  partyBtn: { width: '100%', borderRadius: 12, overflow: 'hidden', marginTop: 12 },
  partyBtnGradient: { paddingVertical: 14, alignItems: 'center' },
  partyBtnText: { color: '#FFF', fontWeight: '700', fontSize: 15 },
});

const statStyles = StyleSheet.create({
  cell: {
    alignItems: 'center',
    backgroundColor: '#1a1a2a',
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 10,
  },
  icon: { fontSize: 16, marginBottom: 2 },
  label: { color: '#888', fontSize: 10, fontWeight: '600' },
  value: { color: '#FFF', fontSize: 16, fontWeight: '800', marginTop: 2 },
});

const skillStyles = StyleSheet.create({
  card: {
    backgroundColor: '#1a1a2a',
    borderRadius: 12,
    padding: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#333',
  },
  header: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  label: { color: '#888', fontSize: 11, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 1 },
  cd: { color: '#555', fontSize: 11 },
  name: { color: '#FFF', fontWeight: '700', fontSize: 14, marginBottom: 2 },
  desc: { color: '#AAA', fontSize: 12 },
});
