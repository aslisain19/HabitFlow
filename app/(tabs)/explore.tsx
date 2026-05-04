import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Switch, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useTheme } from '../context';

export default function ProfileScreen() {
  const [habitCount, setHabitCount] = useState(0);
  const [doneCount, setDoneCount] = useState(0);
  const [name, setName] = useState('Kullanıcı');
  const [editingName, setEditingName] = useState(false);
  const [tempName, setTempName] = useState('');
  const [notifHour, setNotifHour] = useState(20);
  const [notifEnabled, setNotifEnabled] = useState(false);
  const [streak, setStreak] = useState(0);
  const [badgeList, setBadgeList] = useState<any[]>([]);
  const doneToday = doneCount;
  const { dark, toggleDark, scheduleNotification, cancelNotifications } = useTheme();


  useFocusEffect(
    useCallback(() => {
      loadStats();
      loadName();
    }, [])
  );

  const loadName = async () => {
    const saved = await AsyncStorage.getItem('userName');
    if (saved) setName(saved);
  };

  const saveName = async () => {
    if (!tempName.trim()) {
      Alert.alert('Hata', 'İsim boş olamaz!');
      return;
    }
    await AsyncStorage.setItem('userName', tempName.trim());
    setName(tempName.trim());
    setEditingName(false);
  };

  const loadStats = async () => {
  try {
    const saved = await AsyncStorage.getItem('habits');
    const habits = saved ? JSON.parse(saved) : [];
    setHabitCount(habits.length);
    const done = habits.filter((h: any) => h.done).length;
    setDoneCount(done);

    const savedNotif = await AsyncStorage.getItem('notifEnabled');
    if (savedNotif) setNotifEnabled(savedNotif === 'true');

    const currentStreak = parseInt(await AsyncStorage.getItem('streak') || '0');
    setStreak(currentStreak);

    const newBadges = [];
    if (currentStreak >= 3) newBadges.push({ emoji: '🥉', title: '3 Günlük Seri', desc: '3 gün üst üste tamamladın!' });
    if (currentStreak >= 7) newBadges.push({ emoji: '🥈', title: '7 Günlük Seri', desc: 'Bir hafta boyunca devam ettin!' });
    if (currentStreak >= 30) newBadges.push({ emoji: '🥇', title: '30 Günlük Seri', desc: 'Bir ay boyunca devam ettin!' });
    if (currentStreak >= 100) newBadges.push({ emoji: '💎', title: '100 Günlük Seri', desc: 'Efsane! 100 gün!' });
    if (habits.length >= 5) newBadges.push({ emoji: '⭐', title: '5 Alışkanlık', desc: '5 alışkanlık ekledin!' });
    if (done === habits.length && habits.length > 0) newBadges.push({ emoji: '🎯', title: 'Mükemmel Gün', desc: 'Bugün her şeyi tamamladın!' });
    setBadgeList(newBadges);
  } catch (e) {
    console.log('Hata:', e);
  }
};

  const resetHabits = () => {
    Alert.alert('Sıfırla', 'Tüm alışkanlıkları sıfırlamak istediğine emin misin?', [
      { text: 'İptal', style: 'cancel' },
      {
        text: 'Sıfırla', style: 'destructive',
        onPress: async () => {
          const saved = await AsyncStorage.getItem('habits');
          if (saved) {
            const habits = JSON.parse(saved);
            const reset = habits.map((h: any) => ({ ...h, done: false, progress: 0 }));
            await AsyncStorage.setItem('habits', JSON.stringify(reset));
            loadStats();
            Alert.alert('Tamam!', 'Alışkanlıklar sıfırlandı.');
          }
        }
      }
    ]);
  };

  const clearAll = () => {
    Alert.alert('Tümünü Sil', 'Tüm alışkanlıkları silmek istediğine emin misin?', [
      { text: 'İptal', style: 'cancel' },
      {
        text: 'Sil', style: 'destructive',
        onPress: async () => {
          await AsyncStorage.removeItem('habits');
          setHabitCount(0);
          setDoneCount(0);
          Alert.alert('Tamam!', 'Tüm alışkanlıklar silindi.');
        }
      }
    ]);
  };

  const initials = name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);

  const colors = {
    bg: dark ? '#1a1a1a' : '#f5f5f5',
    card: dark ? '#2a2a2a' : 'white',
    text: dark ? '#ffffff' : '#1a1a1a',
    subtext: dark ? '#aaaaaa' : '#999999',
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.bg }]}>
      <View style={styles.header}>
        <View style={styles.avatarBig}>
          <Text style={styles.avatarText}>{initials}</Text>
        </View>

        {editingName ? (
          <View style={styles.nameEditRow}>
            <TextInput
              style={styles.nameInput}
              value={tempName}
              onChangeText={setTempName}
              autoFocus
              placeholder="İsmin ne?"
              placeholderTextColor="rgba(255,255,255,0.5)"
            />
            <TouchableOpacity onPress={saveName} style={styles.saveNameBtn}>
              <Text style={styles.saveNameText}>✓</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <TouchableOpacity onPress={() => { setTempName(name); setEditingName(true); }}>
            <Text style={styles.name}>{name} ✏️</Text>
          </TouchableOpacity>
        )}

        <Text style={styles.subtitle}>HabitFlow Kullanıcısı</Text>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.statsRow}>
          <View style={[styles.statCard, { backgroundColor: colors.card }]}>
            <Text style={styles.statNum}>{habitCount}</Text>
            <Text style={[styles.statLabel, { color: colors.subtext }]}>Alışkanlık</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: colors.card }]}>
            <Text style={styles.statNum}>{doneCount}</Text>
            <Text style={[styles.statLabel, { color: colors.subtext }]}>Bugün Tamam</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: colors.card }]}>
            <Text style={styles.statNum}>12</Text>
            <Text style={[styles.statLabel, { color: colors.subtext }]}>Günlük Seri</Text>
          </View>
        </View>

        <Text style={[styles.sectionTitle, { color: colors.subtext }]}>GÖRÜNÜM</Text>

        <Text style={[styles.sectionTitle, { color: colors.subtext }]}>BİLDİRİMLER</Text>

      <View style={[styles.menuCard, { backgroundColor: colors.card }]}>
      <View style={styles.menuItem}>
      <Text style={styles.menuIcon}>🔔</Text>
      <Text style={[styles.menuText, { color: colors.text }]}>Günlük Hatırlatıcı</Text>
      <Switch
      value={notifEnabled}
      onValueChange={async (val) => {
        setNotifEnabled(val);
        await AsyncStorage.setItem('notifEnabled', val.toString());
        if (val) {
          await scheduleNotification(notifHour, 0);
        } else {
          await cancelNotifications();
        }
      }}
      trackColor={{ false: '#ddd', true: '#6C63FF' }}
      thumbColor="white"
    />
     </View>
       {notifEnabled && (
     <View style={[styles.menuItem, { borderTopWidth: 0.5, borderTopColor: '#f0f0f0' }]}>
      <Text style={styles.menuIcon}>⏰</Text>
      <Text style={[styles.menuText, { color: colors.text }]}>Bildirim Saati</Text>
      <View style={styles.hourRow}>
        <TouchableOpacity onPress={() => {
          const h = notifHour > 0 ? notifHour - 1 : 23;
          setNotifHour(h);
          scheduleNotification(h, 0);
        }}>
          <Text style={styles.hourBtn}>−</Text>
        </TouchableOpacity>
        <Text style={[styles.hourText, { color: colors.text }]}>{notifHour}:00</Text>
        <TouchableOpacity onPress={() => {
          const h = notifHour < 23 ? notifHour + 1 : 0;
          setNotifHour(h);
          scheduleNotification(h, 0);
        }}>
          <Text style={styles.hourBtn}>+</Text>
        </TouchableOpacity>
      </View>
    </View>
  )}
</View>

        <View style={[styles.menuCard, { backgroundColor: colors.card }]}>
          <View style={styles.menuItem}>
            <Text style={styles.menuIcon}>🌙</Text>
            <Text style={[styles.menuText, { color: colors.text }]}>Karanlık Mod</Text>
            <Switch
              value={dark}
              onValueChange={toggleDark}
              trackColor={{ false: '#ddd', true: '#6C63FF' }}
              thumbColor="white"
            />
          </View>
        </View>
 
         <Text style={[styles.sectionTitle, { color: colors.subtext }]}>ROZETLERİN</Text>

        {badgeList.length === 0 ? (
          <View style={[styles.menuCard, { backgroundColor: colors.card }]}>
         <View style={styles.menuItem}>
         <Text style={styles.menuIcon}>🏆</Text>
        <Text style={[styles.menuText, { color: colors.subtext }]}>Henüz rozet kazanmadın. Devam et!</Text>
          </View>
         </View>
         ) : (
           <View style={styles.badgeGrid}>
            {badgeList.map((badge, i) => (
          <View key={i} style={[styles.badgeCard, { backgroundColor: colors.card }]}>
          <Text style={styles.badgeEmoji}>{badge.emoji}</Text>
          <Text style={[styles.badgeTitle, { color: colors.text }]}>{badge.title}</Text>
           <Text style={[styles.badgeDesc, { color: colors.subtext }]}>{badge.desc}</Text>
           </View>
        ))}
         </View>
          )}

        <Text style={[styles.sectionTitle, { color: colors.subtext }]}>AYARLAR</Text>

        <View style={[styles.menuCard, { backgroundColor: colors.card }]}>
          <TouchableOpacity style={styles.menuItem} onPress={resetHabits}>
            <Text style={styles.menuIcon}>🔄</Text>
            <Text style={[styles.menuText, { color: colors.text }]}>Bugünü Sıfırla</Text>
            <Text style={styles.menuArrow}>›</Text>
          </TouchableOpacity>
          <View style={styles.divider} />
          <TouchableOpacity style={styles.menuItem} onPress={clearAll}>
            <Text style={styles.menuIcon}>🗑️</Text>
            <Text style={[styles.menuText, { color: '#ff4444' }]}>Tümünü Sil</Text>
            <Text style={styles.menuArrow}>›</Text>
          </TouchableOpacity>
        </View>

        <Text style={[styles.sectionTitle, { color: colors.subtext }]}>UYGULAMA</Text>

        <View style={[styles.menuCard, { backgroundColor: colors.card }]}>
          <View style={styles.menuItem}>
            <Text style={styles.menuIcon}>📱</Text>
            <Text style={[styles.menuText, { color: colors.text }]}>Versiyon</Text>
            <Text style={[styles.menuValue, { color: colors.subtext }]}>1.0.0</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.menuItem}>
            <Text style={styles.menuIcon}>👨‍💻</Text>
            <Text style={[styles.menuText, { color: colors.text }]}>Geliştirici</Text>
            <Text style={[styles.menuValue, { color: colors.subtext }]}>{name}</Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { backgroundColor: '#6C63FF', padding: 20, paddingTop: 60, alignItems: 'center', paddingBottom: 30 },
  avatarBig: { width: 70, height: 70, borderRadius: 35, backgroundColor: 'rgba(255,255,255,0.25)', alignItems: 'center', justifyContent: 'center', marginBottom: 10 },
  avatarText: { color: 'white', fontSize: 24, fontWeight: '600' },
  name: { color: 'white', fontSize: 20, fontWeight: '600' },
  subtitle: { color: 'rgba(255,255,255,0.8)', fontSize: 13, marginTop: 4 },
  nameEditRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 },
  nameInput: { color: 'white', fontSize: 20, fontWeight: '600', borderBottomWidth: 1, borderBottomColor: 'white', minWidth: 150, textAlign: 'center', padding: 4 },
  saveNameBtn: { width: 32, height: 32, borderRadius: 16, backgroundColor: 'rgba(255,255,255,0.25)', alignItems: 'center', justifyContent: 'center' },
  saveNameText: { color: 'white', fontSize: 16, fontWeight: '700' },
  content: { flex: 1, padding: 16 },
  statsRow: { flexDirection: 'row', gap: 10, marginBottom: 20, marginTop: 4 },
  statCard: { flex: 1, borderRadius: 14, padding: 14, alignItems: 'center' },
  statNum: { fontSize: 22, fontWeight: '700', color: '#6C63FF' },
  statLabel: { fontSize: 11, marginTop: 4 },
  sectionTitle: { fontSize: 11, fontWeight: '600', marginBottom: 8, letterSpacing: 0.5 },
  menuCard: { borderRadius: 14, marginBottom: 16, overflow: 'hidden' },
  menuItem: { flexDirection: 'row', alignItems: 'center', padding: 14, gap: 12 },
  menuIcon: { fontSize: 20 },
  menuText: { flex: 1, fontSize: 15 },
  menuArrow: { fontSize: 18, color: '#ccc' },
  menuValue: { fontSize: 13 },
  divider: { height: 0.5, backgroundColor: '#f0f0f0', marginLeft: 46 },
  hourRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  hourBtn: { fontSize: 22, color: '#6C63FF', fontWeight: '700', paddingHorizontal: 8 },
  hourText: { fontSize: 16, fontWeight: '600', minWidth: 50, textAlign: 'center' },
  badgeGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 16 },
  badgeCard: { width: '47%', borderRadius: 14, padding: 14, alignItems: 'center' },
  badgeEmoji: { fontSize: 32, marginBottom: 6 },
  badgeTitle: { fontSize: 13, fontWeight: '600', textAlign: 'center' },
  badgeDesc: { fontSize: 11, textAlign: 'center', marginTop: 4 },
});