import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useRef, useState } from 'react';
import { Alert, Animated, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { checkAndUpdateStreak, useTheme } from '../context';

const defaultHabits = [
  { id: 1, icon: '💧', name: 'Su iç', sub: '8 bardak hedef', progress: 0, done: false, color: '#EEEDFE' },
  { id: 2, icon: '🏃', name: 'Spor', sub: '30 dk yürüyüş', progress: 0, done: false, color: '#EAF3DE' },
  { id: 3, icon: '📚', name: 'Kitap oku', sub: '20 sayfa hedef', progress: 0, done: false, color: '#FAEEDA' },
  { id: 4, icon: '🧘', name: 'Meditasyon', sub: '10 dk', progress: 0, done: false, color: '#FBEAF0' },
  { id: 5, icon: '😴', name: 'Erken uyu', sub: "23:00'dan önce", progress: 0, done: false, color: '#E1F5EE' },
];

function HabitItem({ habit, onToggle, onDelete, onCount, colors }: any) {
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const checkAnim = useRef(new Animated.Value(0)).current;

  const handlePress = () => {
    if (habit.isCounter) {
      onCount(habit.id);
      Animated.sequence([
        Animated.spring(scaleAnim, { toValue: 0.95, useNativeDriver: true }),
        Animated.spring(scaleAnim, { toValue: 1, useNativeDriver: true }),
      ]).start();
      return;
    }

    Animated.sequence([
      Animated.spring(scaleAnim, { toValue: 0.95, useNativeDriver: true }),
      Animated.spring(scaleAnim, { toValue: 1, useNativeDriver: true }),
    ]).start();

    if (!habit.done) {
      Animated.spring(checkAnim, { toValue: 1, useNativeDriver: true }).start();
    } else {
      Animated.spring(checkAnim, { toValue: 0, useNativeDriver: true }).start();
    }

    onToggle(habit.id);
  };

  const checkScale = checkAnim.interpolate({ inputRange: [0, 1], outputRange: [0, 1] });

  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
      <TouchableOpacity
        style={[styles.habitItem, { backgroundColor: colors.card }, habit.done && styles.habitItemDone]}
        onPress={handlePress}
        activeOpacity={0.7}
      >
        <View style={[styles.habitIcon, { backgroundColor: habit.color }]}>
          <Text style={styles.habitEmoji}>{habit.icon}</Text>
        </View>
        <View style={styles.habitInfo}>
          <Text style={[styles.habitName, { color: colors.text }, habit.done && styles.habitNameDone]}>{habit.name}</Text>
          <Text style={[styles.habitSub, { color: colors.subtext }]}>
            {habit.isCounter ? `${habit.count || 0} / ${habit.target} hedef` : habit.sub}
          </Text>
          <View style={[styles.progBar, { backgroundColor: colors.border }]}>
            <View style={[styles.progFill, { width: `${habit.progress}%` }]} />
          </View>
        </View>

        {habit.isCounter ? (
          <View style={styles.counterBtns}>
            <TouchableOpacity onPress={() => onCount(habit.id, -1)} style={styles.counterBtn}>
              <Text style={styles.counterBtnText}>−</Text>
            </TouchableOpacity>
            <Text style={[styles.counterNum, { color: colors.text }]}>{habit.count || 0}</Text>
            <TouchableOpacity onPress={() => onCount(habit.id, 1)} style={[styles.counterBtn, styles.counterBtnPlus]}>
              <Text style={styles.counterBtnText}>+</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <Animated.View style={[styles.checkBtn, habit.done && styles.checkBtnDone]}>
            {habit.done && (
              <Animated.Text style={[styles.checkMark, { transform: [{ scale: checkScale }] }]}>✓</Animated.Text>
            )}
          </Animated.View>
        )}

        <TouchableOpacity onPress={() => onDelete(habit.id)} style={styles.deleteBtn}>
          <Text style={styles.deleteBtnText}>🗑️</Text>
        </TouchableOpacity>
      </TouchableOpacity>
    </Animated.View>
  );
}

export default function HomeScreen() {
  const { dark } = useTheme();
  const [habits, setHabits] = useState(defaultHabits);
  const [userName, setUserName] = useState('Kullanıcı');
  const [streak, setStreak] = useState(0);
  const [badges, setBadges] = useState<string[]>([]);
  const congratsAnim = useRef(new Animated.Value(0)).current;

  const colors = {
    bg: dark ? '#1a1a1a' : '#f5f5f5',
    card: dark ? '#2a2a2a' : 'white',
    text: dark ? '#ffffff' : '#1a1a1a',
    subtext: dark ? '#aaaaaa' : '#999999',
    border: dark ? '#3a3a3a' : '#f0f0f0',
    streak: dark ? 'rgba(255,255,255,0.1)' : 'rgba(255,255,255,0.18)',
  };

  useFocusEffect(
    useCallback(() => {
      loadHabits();
    }, [])
  );

  const loadHabits = async () => {
    try {
      const saved = await AsyncStorage.getItem('habits');
      if (saved) {
        setHabits(JSON.parse(saved));
      } else {
        await AsyncStorage.setItem('habits', JSON.stringify(defaultHabits));
      }
      const savedName = await AsyncStorage.getItem('userName');
      if (savedName) setUserName(savedName);
      const savedDark = await AsyncStorage.getItem('darkMode');
    
        
      const currentStreak = await checkAndUpdateStreak();
      setStreak(currentStreak);
      const newBadges = [];
      if (currentStreak >= 3) newBadges.push('🥉 3 Günlük Seri');
      if (currentStreak >= 7) newBadges.push('🥈 7 Günlük Seri');
      if (currentStreak >= 30) newBadges.push('🥇 30 Günlük Seri');
      if (currentStreak >= 100) newBadges.push('💎 100 Günlük Seri');
      setBadges(newBadges);

    } catch (e) {
      console.log('Yükleme hatası:', e);
    }
  };

  const saveHabits = async (updated: typeof habits) => {
    try {
      await AsyncStorage.setItem('habits', JSON.stringify(updated));
    } catch (e) {
      console.log('Kaydetme hatası:', e);
    }
  };

  const toggleHabit = (id: number) => {
    const updated = habits.map(h =>
      h.id === id ? { ...h, done: !h.done, progress: !h.done ? 100 : 0 } : h
    );
    setHabits(updated);
    saveHabits(updated);

    const allDone = updated.every(h => h.done);
    if (allDone) {
      Animated.sequence([
        Animated.timing(congratsAnim, { toValue: 1, duration: 400, useNativeDriver: true }),
        Animated.delay(2000),
        Animated.timing(congratsAnim, { toValue: 0, duration: 400, useNativeDriver: true }),
      ]).start();
    }
  };


  const countHabit = (id: number, delta: number = 1) => {
  const updated = habits.map(h => {
    if (h.id === id) {
      const count = (h as any).count || 0;
      const target = (h as any).target || 1;
      const newCount = Math.max(0, count + delta);
      const progress = Math.min(100, Math.round((newCount / target) * 100));
      const done = newCount >= target;
      return { ...h, count: newCount, progress, done };
    }
    return h;
   });
   setHabits(updated);
   saveHabits(updated);
  };


  const deleteHabit = (id: number) => {
    Alert.alert('Sil', 'Bu alışkanlığı silmek istediğine emin misin?', [
      { text: 'İptal', style: 'cancel' },
      {
        text: 'Sil', style: 'destructive',
        onPress: async () => {
          const updated = habits.filter(h => h.id !== id);
          setHabits(updated);
          saveHabits(updated);
        }
      }
    ]);
  };

  const doneCount = habits.filter(h => h.done).length;

  const congratsStyle = {
    opacity: congratsAnim,
    transform: [{
      translateY: congratsAnim.interpolate({ inputRange: [0, 1], outputRange: [50, 0] })
    }]
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.bg }]}>
      <StatusBar style="light" />

      <View style={styles.header}>
        <View style={styles.headerTop}>
          <View>
            <Text style={styles.greeting}>Günaydın 👋</Text>
            <Text style={styles.name}>{userName}</Text>
          </View>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {userName.split(' ').map((n: string) => n[0]).join('').toUpperCase().slice(0, 2)}
            </Text>
          </View>
        </View>

         <View style={[styles.streakCard, { backgroundColor: colors.streak }]}>
        <Text style={styles.streakIcon}>🔥</Text>
      <View style={{ flex: 1 }}>
      <Text style={styles.streakNum}>{streak} günlük seri</Text>
      <Text style={styles.streakSub}>
      {streak === 0 ? 'Bugün başla!' : streak < 7 ? 'Harika gidiyorsun!' : 'Muhteşem! Devam et!'}
      </Text>
      </View>
      {badges.length > 0 && (
      <Text style={{ fontSize: 20 }}>{badges[badges.length - 1].split(' ')[0]}</Text>
         )}
      </View>

      </View>
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={[styles.sectionTitle, { color: colors.subtext }]}>
          BUGÜNKÜ ALIŞKANLIKLAR — {doneCount}/{habits.length}
        </Text>

        {habits.map(habit => (
          <HabitItem
            key={habit.id}
            habit={habit}
            onToggle={toggleHabit}
            onDelete={deleteHabit}
            onCount={countHabit}
            colors={colors}
          />
        ))}
      </ScrollView>

      {doneCount === habits.length && habits.length > 0 && (
        <Animated.View style={[styles.congrats, congratsStyle]}>
          <Text style={styles.congratsText}>🎉 Tüm alışkanlıkları tamamladın!</Text>
        </Animated.View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { backgroundColor: '#6C63FF', padding: 20, paddingTop: 60 },
  headerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  greeting: { color: 'rgba(255,255,255,0.85)', fontSize: 14 },
  name: { color: 'white', fontSize: 22, fontWeight: '600' },
  avatar: { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.25)', alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: 'white', fontWeight: '600', fontSize: 14 },
  streakCard: { borderRadius: 12, padding: 12, flexDirection: 'row', alignItems: 'center', gap: 12 },
  streakIcon: { fontSize: 28 },
  streakNum: { color: 'white', fontWeight: '600', fontSize: 16 },
  streakSub: { color: 'rgba(255,255,255,0.8)', fontSize: 12, marginTop: 2 },
  content: { flex: 1, padding: 16 },
  sectionTitle: { fontSize: 11, fontWeight: '600', marginBottom: 12, letterSpacing: 0.5 },
  habitItem: { flexDirection: 'row', alignItems: 'center', borderRadius: 14, padding: 12, marginBottom: 10, gap: 12 },
  habitItemDone: { opacity: 0.75 },
  habitIcon: { width: 42, height: 42, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  habitEmoji: { fontSize: 20 },
  habitInfo: { flex: 1 },
  habitName: { fontSize: 15, fontWeight: '500' },
  habitNameDone: { textDecorationLine: 'line-through', color: '#999' },
  habitSub: { fontSize: 12, marginTop: 2 },
  progBar: { height: 4, borderRadius: 2, marginTop: 6, overflow: 'hidden' },
  progFill: { height: 4, backgroundColor: '#6C63FF', borderRadius: 2 },
  checkBtn: { width: 30, height: 30, borderRadius: 15, borderWidth: 1.5, borderColor: '#ddd', alignItems: 'center', justifyContent: 'center' },
  checkBtnDone: { backgroundColor: '#6C63FF', borderColor: '#6C63FF' },
  checkMark: { color: 'white', fontSize: 14, fontWeight: '600' },
  deleteBtn: { width: 30, height: 30, alignItems: 'center', justifyContent: 'center' },
  deleteBtnText: { fontSize: 16 },
  congrats: { position: 'absolute', bottom: 20, left: 20, right: 20, backgroundColor: '#6C63FF', borderRadius: 14, padding: 16, alignItems: 'center' },
  congratsText: { color: 'white', fontSize: 15, fontWeight: '600' },
  counterBtns: { flexDirection: 'row', alignItems: 'center', gap: 6 },
 counterBtn: { width: 28, height: 28, borderRadius: 14, backgroundColor: '#f0f0f0', alignItems: 'center', justifyContent: 'center' },
 counterBtnPlus: { backgroundColor: '#6C63FF' },
 counterBtnText: { fontSize: 18, fontWeight: '700', color: '#6C63FF' },
 counterNum: { fontSize: 16, fontWeight: '600', minWidth: 24, textAlign: 'center' },
});