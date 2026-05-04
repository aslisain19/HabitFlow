import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../context';

export default function StatsScreen() {
  const { dark } = useTheme();
  const [habits, setHabits] = useState<any[]>([]);
  const [totalDone, setTotalDone] = useState(0);
  const [totalHabits, setTotalHabits] = useState(0);
  const [avgRate, setAvgRate] = useState(0);

  useFocusEffect(
    useCallback(() => {
      loadStats();
    }, [])
  );

  const loadStats = async () => {
    try {
      const saved = await AsyncStorage.getItem('habits');
      if (saved) {
        const data = JSON.parse(saved);
        setHabits(data);
        setTotalHabits(data.length);
        const done = data.filter((h: any) => h.done).length;
        setTotalDone(done);
        setAvgRate(data.length > 0 ? Math.round((done / data.length) * 100) : 0);
      }
    } catch (e) {
      console.log('Hata:', e);
    }
  };

  const colors = {
    bg: dark ? '#1a1a1a' : '#f5f5f5',
    card: dark ? '#2a2a2a' : 'white',
    text: dark ? '#ffffff' : '#1a1a1a',
    subtext: dark ? '#aaaaaa' : '#999999',
    border: dark ? '#3a3a3a' : '#f0f0f0',
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.bg }]}>
      <View style={styles.header}>
        <Text style={styles.title}>İstatistikler</Text>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.summaryRow}>
          <View style={[styles.summaryCard, { backgroundColor: colors.card }]}>
            <Text style={styles.summaryNum}>{totalHabits}</Text>
            <Text style={[styles.summaryLabel, { color: colors.subtext }]}>Alışkanlık</Text>
          </View>
          <View style={[styles.summaryCard, { backgroundColor: colors.card }]}>
            <Text style={styles.summaryNum}>{avgRate}%</Text>
            <Text style={[styles.summaryLabel, { color: colors.subtext }]}>Bugün</Text>
          </View>
          <View style={[styles.summaryCard, { backgroundColor: colors.card }]}>
            <Text style={styles.summaryNum}>{totalDone}</Text>
            <Text style={[styles.summaryLabel, { color: colors.subtext }]}>Tamamlandı</Text>
          </View>
        </View>

        <Text style={[styles.sectionTitle, { color: colors.subtext }]}>ALIŞKANLIK DETAYLARI</Text>

        {habits.length === 0 ? (
          <View style={[styles.emptyCard, { backgroundColor: colors.card }]}>
            <Text style={styles.emptyEmoji}>📊</Text>
            <Text style={[styles.emptyText, { color: colors.subtext }]}>Henüz alışkanlık yok!</Text>
            <Text style={[styles.emptySubtext, { color: colors.subtext }]}>Ekle sekmesinden alışkanlık ekle.</Text>
          </View>
        ) : (
          habits.map((habit, index) => (
            <View key={index} style={[styles.statItem, { backgroundColor: colors.card }]}>
              <View style={[styles.habitIcon, { backgroundColor: habit.color }]}>
                <Text style={styles.habitEmoji}>{habit.icon}</Text>
              </View>
              <View style={styles.statInfo}>
                <View style={styles.statTop}>
                  <Text style={[styles.statName, { color: colors.text }]}>{habit.name}</Text>
                  <Text style={[styles.statStatus, { color: habit.done ? '#4CAF50' : colors.subtext }]}>
                    {habit.done ? '✓ Tamam' : '○ Bekliyor'}
                  </Text>
                </View>
                <Text style={[styles.statSub, { color: colors.subtext }]}>{habit.sub}</Text>
                <View style={[styles.progBar, { backgroundColor: colors.border }]}>
                  <View style={[styles.progFill, { width: `${habit.progress}%` }]} />
                </View>
              </View>
            </View>
          ))
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { backgroundColor: '#6C63FF', padding: 20, paddingTop: 60 },
  title: { color: 'white', fontSize: 22, fontWeight: '600' },
  content: { flex: 1, padding: 16 },
  summaryRow: { flexDirection: 'row', gap: 10, marginBottom: 20 },
  summaryCard: { flex: 1, borderRadius: 14, padding: 14, alignItems: 'center' },
  summaryNum: { fontSize: 24, fontWeight: '700', color: '#6C63FF' },
  summaryLabel: { fontSize: 11, marginTop: 4 },
  sectionTitle: { fontSize: 11, fontWeight: '600', marginBottom: 12, letterSpacing: 0.5 },
  statItem: { flexDirection: 'row', borderRadius: 14, padding: 14, marginBottom: 10, gap: 12, alignItems: 'center' },
  habitIcon: { width: 42, height: 42, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  habitEmoji: { fontSize: 20 },
  statInfo: { flex: 1 },
  statTop: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  statName: { fontSize: 15, fontWeight: '500' },
  statStatus: { fontSize: 12, fontWeight: '500' },
  statSub: { fontSize: 12, marginBottom: 6 },
  progBar: { height: 4, borderRadius: 2, overflow: 'hidden' },
  progFill: { height: 4, backgroundColor: '#6C63FF', borderRadius: 2 },
  emptyCard: { borderRadius: 14, padding: 30, alignItems: 'center' },
  emptyEmoji: { fontSize: 40, marginBottom: 10 },
  emptyText: { fontSize: 16, fontWeight: '600', marginBottom: 6 },
  emptySubtext: { fontSize: 13 },
});