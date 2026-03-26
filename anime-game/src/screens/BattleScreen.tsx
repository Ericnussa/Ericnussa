import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useGameStore } from '../store/gameStore';
import { CHARACTERS, RARITY_COLORS } from '../constants/characters';
import { STAGES } from '../constants/gameConfig';
import { HPBar } from '../components/HPBar';
import { ResourceBar } from '../components/ResourceBar';

const { width } = Dimensions.get('window');

type Screen = 'stage_select' | 'battle';

export function BattleScreen() {
  const {
    gems, coins, selectedParty, ownedCharacters,
    battle, startBattle, playerAttack, endBattle,
    completedStages,
  } = useGameStore();

  const [screen, setScreen] = useState<Screen>('stage_select');
  const [selectedAttacker, setSelectedAttacker] = useState<number | null>(null);
  const [battleLog, setBattleLog] = useState<string[]>([]);

  function handleStartBattle(stage: typeof STAGES[0]) {
    if (selectedParty.length === 0) {
      Alert.alert(
        'No Party!',
        'Go to Collection and add heroes to your party first.',
        [{ text: 'OK' }],
      );
      return;
    }
    startBattle(stage);
    setScreen('battle');
    setBattleLog([]);
  }

  function handleAttack(targetIdx: number, useSkill = false, useUltimate = false) {
    const attackerIdx = selectedAttacker ?? 0;
    playerAttack(attackerIdx, targetIdx, useSkill, useUltimate);

    const currentBattle = useGameStore.getState().battle;
    if (currentBattle) {
      setBattleLog(currentBattle.log.slice(-8));
    }
  }

  function handleVictoryDismiss() {
    setScreen('stage_select');
    setSelectedAttacker(null);
  }

  const chapters = [...new Set(STAGES.map((s) => s.chapter))];

  // ── Stage Select ─────────────────────────────────────────────────────────────
  if (screen === 'stage_select') {
    return (
      <LinearGradient colors={['#0a0a1a', '#0d0d2b', '#05051a']} style={styles.root}>
        <View style={styles.header}>
          <Text style={styles.title}>⚔️ Story Mode</Text>
          <ResourceBar gems={gems} coins={coins} />
        </View>

        <ScrollView contentContainerStyle={styles.scroll}>
          {chapters.map((ch) => (
            <View key={ch} style={styles.chapter}>
              <Text style={styles.chapterTitle}>Chapter {ch}</Text>
              {STAGES.filter((s) => s.chapter === ch).map((stage) => {
                const cleared = completedStages.includes(stage.id);
                return (
                  <TouchableOpacity
                    key={stage.id}
                    onPress={() => handleStartBattle(stage)}
                    activeOpacity={0.85}
                  >
                    <LinearGradient
                      colors={cleared ? ['#0a2a0a', '#050f05'] : ['#1a1a2a', '#0a0a1a']}
                      style={[styles.stageCard, cleared && styles.stageCleared]}
                    >
                      <View style={styles.stageInfo}>
                        <View style={styles.stageTitleRow}>
                          <Text style={styles.stageName}>{stage.name}</Text>
                          {cleared && <Text style={styles.clearedBadge}>✓ CLEARED</Text>}
                          {stage.bossId && <Text style={styles.bossBadge}>BOSS</Text>}
                        </View>
                        <Text style={styles.stageDesc}>{stage.description}</Text>
                        <Text style={styles.stagePower}>⚡ Rec. Power: {stage.recommendedPower.toLocaleString()}</Text>
                      </View>
                      <View style={styles.stageRewards}>
                        <Text style={styles.rewardText}>💎 {stage.gemReward}</Text>
                        <Text style={styles.rewardText}>🪙 {stage.coinReward}</Text>
                      </View>
                    </LinearGradient>
                  </TouchableOpacity>
                );
              })}
            </View>
          ))}
        </ScrollView>
      </LinearGradient>
    );
  }

  // ── Battle Screen ─────────────────────────────────────────────────────────────
  if (!battle) return null;

  const { playerTeam, enemyTeam, turn, phase } = battle;
  const aliveEnemies = enemyTeam.filter((e) => e.currentHP > 0);
  const alivePlayers = playerTeam.filter((p) => p.currentHP > 0);

  const attacker = selectedAttacker !== null ? playerTeam[selectedAttacker] : null;
  const attackerTemplate = attacker ? CHARACTERS.find((c) => c.id === attacker.templateId) : null;

  return (
    <LinearGradient colors={['#0a0005', '#050010', '#000005']} style={styles.root}>
      {/* Battle HUD */}
      <View style={styles.battleHUD}>
        <Text style={styles.battleTurn}>Turn {turn}</Text>
        <Text style={[
          styles.phaseText,
          phase === 'victory' && { color: '#44FF44' },
          phase === 'defeat' && { color: '#FF4444' },
          phase === 'player_turn' && { color: '#4488FF' },
          phase === 'enemy_turn' && { color: '#FF4444' },
        ]}>
          {phase === 'victory' ? '🏆 Victory!' :
           phase === 'defeat' ? '💀 Defeat' :
           phase === 'player_turn' ? '⚔️ Your Turn' :
           phase === 'enemy_turn' ? '👹 Enemy Turn' : ''}
        </Text>
        <TouchableOpacity onPress={() => { endBattle(false); setScreen('stage_select'); }}>
          <Text style={styles.retreatBtn}>Retreat</Text>
        </TouchableOpacity>
      </View>

      {/* Enemy Team */}
      <View style={styles.enemyTeam}>
        <Text style={styles.teamLabel}>Enemies</Text>
        <View style={styles.characterRow}>
          {enemyTeam.map((enemy, idx) => {
            const template = CHARACTERS.find((c) => c.id === enemy.templateId);
            if (!template) return null;
            return (
              <TouchableOpacity
                key={idx}
                onPress={() => {
                  if (phase === 'player_turn' && enemy.currentHP > 0) {
                    handleAttack(idx);
                  }
                }}
                activeOpacity={0.7}
              >
                <View style={[
                  styles.battleChar,
                  enemy.currentHP <= 0 && styles.deadChar,
                  { borderColor: RARITY_COLORS[template.rarity] + '66' },
                ]}>
                  <Text style={[styles.battleEmoji, enemy.currentHP <= 0 && styles.deadEmoji]}>
                    {template.emoji}
                  </Text>
                  <Text style={styles.battleCharName} numberOfLines={1}>{template.name}</Text>
                  <HPBar current={enemy.currentHP} max={enemy.maxHP} showText={false} height={6} />
                  <Text style={styles.hpText}>{enemy.currentHP}/{enemy.maxHP}</Text>
                </View>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      {/* Battle Log */}
      <View style={styles.logBox}>
        <ScrollView>
          {(battle.log.slice(-6)).map((entry, i) => (
            <Text key={i} style={styles.logEntry}>{entry}</Text>
          ))}
        </ScrollView>
      </View>

      {/* Player Team */}
      <View style={styles.playerTeam}>
        <Text style={styles.teamLabel}>Your Party</Text>
        <View style={styles.characterRow}>
          {playerTeam.map((player, idx) => {
            const template = CHARACTERS.find((c) => c.id === player.templateId);
            if (!template) return null;
            const isSelected = selectedAttacker === idx;
            return (
              <TouchableOpacity
                key={idx}
                onPress={() => player.currentHP > 0 && setSelectedAttacker(idx)}
              >
                <View style={[
                  styles.battleChar,
                  isSelected && styles.selectedChar,
                  player.currentHP <= 0 && styles.deadChar,
                  { borderColor: isSelected ? '#FFD700' : RARITY_COLORS[template.rarity] + '66' },
                ]}>
                  <Text style={[styles.battleEmoji, player.currentHP <= 0 && styles.deadEmoji]}>
                    {template.emoji}
                  </Text>
                  <Text style={styles.battleCharName} numberOfLines={1}>{template.name}</Text>
                  <HPBar current={player.currentHP} max={player.maxHP} showText={false} height={6} />
                  <Text style={styles.hpText}>{player.currentHP}/{player.maxHP}</Text>
                </View>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      {/* Action Buttons */}
      {phase === 'player_turn' && attacker && attackerTemplate && (
        <View style={styles.actions}>
          <Text style={styles.actionsLabel}>
            {attackerTemplate.name} — Select Target then:
          </Text>
          <View style={styles.actionBtns}>
            <TouchableOpacity
              style={styles.actionBtn}
              onPress={() => {
                const target = aliveEnemies[0];
                if (target) handleAttack(enemyTeam.indexOf(target));
              }}
            >
              <LinearGradient colors={['#333', '#222']} style={styles.actionBtnGradient}>
                <Text style={styles.actionBtnText}>⚔️ Attack</Text>
              </LinearGradient>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.actionBtn, attacker.skillCooldown > 0 && styles.actionBtnDisabled]}
              onPress={() => {
                if (attacker.skillCooldown > 0) return;
                const target = aliveEnemies[0];
                if (target) handleAttack(enemyTeam.indexOf(target), true);
              }}
            >
              <LinearGradient
                colors={attacker.skillCooldown > 0 ? ['#222', '#111'] : ['#004488', '#002255']}
                style={styles.actionBtnGradient}
              >
                <Text style={styles.actionBtnText}>
                  ⚡ {attackerTemplate.skill.name}
                </Text>
                {attacker.skillCooldown > 0 && (
                  <Text style={styles.cdText}>CD: {attacker.skillCooldown}</Text>
                )}
              </LinearGradient>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.actionBtn, attacker.ultimateCooldown > 0 && styles.actionBtnDisabled]}
              onPress={() => {
                if (attacker.ultimateCooldown > 0) return;
                const target = aliveEnemies[0];
                if (target) handleAttack(enemyTeam.indexOf(target), false, true);
              }}
            >
              <LinearGradient
                colors={attacker.ultimateCooldown > 0 ? ['#222', '#111'] : ['#440088', '#220055']}
                style={styles.actionBtnGradient}
              >
                <Text style={styles.actionBtnText}>
                  💥 {attackerTemplate.ultimate.name}
                </Text>
                {attacker.ultimateCooldown > 0 && (
                  <Text style={styles.cdText}>CD: {attacker.ultimateCooldown}</Text>
                )}
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Victory / Defeat overlay */}
      {(phase === 'victory' || phase === 'defeat') && (
        <View style={styles.resultOverlay}>
          <LinearGradient
            colors={phase === 'victory' ? ['#001a00', '#002200'] : ['#1a0000', '#220000']}
            style={styles.resultBox}
          >
            <Text style={styles.resultEmoji}>{phase === 'victory' ? '🏆' : '💀'}</Text>
            <Text style={styles.resultTitle}>{phase === 'victory' ? 'Victory!' : 'Defeat'}</Text>
            {phase === 'victory' && battle.currentStage && (
              <Text style={styles.resultRewards}>
                Rewards: 💎 {battle.currentStage.gemReward}  🪙 {battle.currentStage.coinReward}
              </Text>
            )}
            <TouchableOpacity style={styles.resultBtn} onPress={handleVictoryDismiss}>
              <LinearGradient
                colors={phase === 'victory' ? ['#006600', '#004400'] : ['#660000', '#440000']}
                style={styles.resultBtnGradient}
              >
                <Text style={styles.resultBtnText}>{phase === 'victory' ? 'Continue' : 'Retreat'}</Text>
              </LinearGradient>
            </TouchableOpacity>
          </LinearGradient>
        </View>
      )}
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
  scroll: { padding: 16, gap: 12, paddingBottom: 100 },
  chapter: { gap: 8 },
  chapterTitle: { color: '#888', fontSize: 13, fontWeight: '700', letterSpacing: 2, textTransform: 'uppercase' },
  stageCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#333',
  },
  stageCleared: { borderColor: '#44AA4444' },
  stageInfo: { flex: 1, gap: 4 },
  stageTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  stageName: { color: '#FFF', fontWeight: '700', fontSize: 15 },
  clearedBadge: { color: '#44FF44', fontSize: 10, fontWeight: '700', backgroundColor: '#004400', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 6 },
  bossBadge: { color: '#FF4444', fontSize: 10, fontWeight: '700', backgroundColor: '#440000', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 6 },
  stageDesc: { color: '#888', fontSize: 12 },
  stagePower: { color: '#FF8800', fontSize: 11, fontWeight: '600' },
  stageRewards: { alignItems: 'flex-end', gap: 4 },
  rewardText: { color: '#AAA', fontSize: 12 },
  // Battle
  battleHUD: {
    paddingTop: 52, paddingHorizontal: 16, paddingBottom: 8,
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    borderBottomWidth: 1, borderBottomColor: '#222',
  },
  battleTurn: { color: '#888', fontSize: 13, fontWeight: '600' },
  phaseText: { fontSize: 14, fontWeight: '700' },
  retreatBtn: { color: '#FF4444', fontSize: 13, fontWeight: '600' },
  enemyTeam: { padding: 12 },
  playerTeam: { padding: 12 },
  teamLabel: { color: '#666', fontSize: 11, fontWeight: '700', letterSpacing: 2, textTransform: 'uppercase', marginBottom: 8 },
  characterRow: { flexDirection: 'row', gap: 8, justifyContent: 'center' },
  battleChar: {
    width: (width - 64) / 3,
    backgroundColor: '#1a1a2a',
    borderRadius: 12,
    padding: 10,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#333',
    gap: 4,
  },
  selectedChar: { backgroundColor: '#2a2a0a' },
  deadChar: { opacity: 0.3 },
  battleEmoji: { fontSize: 36 },
  deadEmoji: { opacity: 0.5 },
  battleCharName: { color: '#FFF', fontSize: 10, fontWeight: '700', textAlign: 'center' },
  hpText: { color: '#888', fontSize: 9 },
  logBox: {
    flex: 1,
    backgroundColor: '#0a0a14',
    marginHorizontal: 12,
    borderRadius: 10,
    padding: 8,
    borderWidth: 1,
    borderColor: '#222',
  },
  logEntry: { color: '#CCC', fontSize: 11, marginBottom: 3 },
  actions: { padding: 12, borderTopWidth: 1, borderTopColor: '#222' },
  actionsLabel: { color: '#888', fontSize: 11, marginBottom: 8 },
  actionBtns: { flexDirection: 'row', gap: 8 },
  actionBtn: { flex: 1, borderRadius: 10, overflow: 'hidden' },
  actionBtnDisabled: { opacity: 0.5 },
  actionBtnGradient: { paddingVertical: 10, alignItems: 'center', borderRadius: 10 },
  actionBtnText: { color: '#FFF', fontSize: 11, fontWeight: '700', textAlign: 'center' },
  cdText: { color: '#FF6600', fontSize: 9, fontWeight: '600' },
  resultOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.8)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  resultBox: {
    width: width - 64,
    borderRadius: 20,
    padding: 30,
    alignItems: 'center',
    gap: 12,
    borderWidth: 1,
    borderColor: '#333',
  },
  resultEmoji: { fontSize: 56 },
  resultTitle: { color: '#FFF', fontSize: 28, fontWeight: '900' },
  resultRewards: { color: '#FFD700', fontSize: 16, fontWeight: '600' },
  resultBtn: { width: '80%', borderRadius: 12, overflow: 'hidden', marginTop: 8 },
  resultBtnGradient: { paddingVertical: 14, alignItems: 'center' },
  resultBtnText: { color: '#FFF', fontSize: 16, fontWeight: '700' },
});
