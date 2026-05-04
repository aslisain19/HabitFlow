import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../context';

const days = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];
const weekData = [80, 100, 60, 90, 75, 100, 40];

export default function WeeklyScreen() {
  const { dark } = useTheme();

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
        <Text style={styles.title}>Haftalık Görünüm</Text>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={[styles.sectionTitle, { color: colors.subtext }]}>BU HAFTA</Text>

        <View style={[styles.chartCard, { backgroundColor: colors.card }]}>
          <View style={styles.chart}>
            {weekData.map((val, i) => (
              <View key={i} style={styles.barWrapper}>
                <Text style={[styles.barPct, { color: colors.subtext }]}>{val}%</Text>
                <View style={[styles.barBg, { backgroundColor: colors.border }]}>
                  <View style={[styles.barFill, { height: `${val}%` }]} />
                </View>
                <Text style={[styles.barDay, { color: colors.subtext }]}>{days[i]}</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={styles.summaryRow}>
          <View style={[styles.summaryCard, { backgroundColor: colors.card }]}>
            <Text style={styles.summaryNum}>6/7</Text>
            <Text style={[styles.summaryLabel, { color: colors.subtext }]}>Aktif Gün</Text>
          </View>
          <View style={[styles.summaryCard, { backgroundColor: colors.card }]}>
            <Text style={styles.summaryNum}>78%</Text>
            <Text style={[styles.summaryLabel, { color: colors.subtext }]}>Haftalık Ort.</Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { backgroundColor: '#6C63FF', padding: 20, paddingTop: 60 },
  title: { color: 'white', fontSize: 22, fontWeight: '600' },
  content: { flex: 1, padding: 16 },
  sectionTitle: { fontSize: 11, fontWeight: '600', marginBottom: 12, letterSpacing: 0.5 },
  chartCard: { borderRadius: 14, padding: 16, marginBottom: 16 },
  chart: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', height: 160 },
  barWrapper: { alignItems: 'center', flex: 1 },
  barPct: { fontSize: 9, marginBottom: 4 },
  barBg: { width: 28, height: 120, borderRadius: 6, overflow: 'hidden', justifyContent: 'flex-end' },
  barFill: { width: '100%', backgroundColor: '#6C63FF', borderRadius: 6 },
  barDay: { fontSize: 11, marginTop: 6 },
  summaryRow: { flexDirection: 'row', gap: 10 },
  summaryCard: { flex: 1, borderRadius: 14, padding: 14, alignItems: 'center' },
  summaryNum: { fontSize: 24, fontWeight: '700', color: '#6C63FF' },
  summaryLabel: { fontSize: 11, marginTop: 4 },
});