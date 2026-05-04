import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Switch, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useTheme } from '../context';

const icons = ['💧', '🏃', '📚', '🧘', '😴', '🍎', '💪', '🎯', '✍️', '🎵', '🌿', '☀️'];
const colorOptions = ['#EEEDFE', '#EAF3DE', '#FAEEDA', '#FBEAF0', '#E1F5EE', '#E6F1FB'];

export default function AddScreen() {
  const router = useRouter();
  const { dark } = useTheme();
  const [name, setName] = useState('');
  const [sub, setSub] = useState('');
  const [selectedIcon, setSelectedIcon] = useState('🎯');
  const [selectedColor, setSelectedColor] = useState('#EEEDFE');
  const [isCounter, setIsCounter] = useState(false);
  const [target, setTarget] = useState('8');

  const colors = {
    bg: dark ? '#1a1a1a' : '#f5f5f5',
    card: dark ? '#2a2a2a' : 'white',
    text: dark ? '#ffffff' : '#1a1a1a',
    subtext: dark ? '#aaaaaa' : '#999999',
  };

  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert('Hata', 'Lütfen bir alışkanlık adı gir!');
      return;
    }

    try {
      const saved = await AsyncStorage.getItem('habits');
      const habits = saved ? JSON.parse(saved) : [];

      const newHabit = {
        id: Date.now(),
        icon: selectedIcon,
        name: name.trim(),
        sub: isCounter ? `0 / ${target} hedef` : (sub.trim() || 'Hedef belirtilmedi'),
        progress: 0,
        done: false,
        color: selectedColor,
        isCounter,
        target: isCounter ? parseInt(target) : 0,
        count: 0,
      };

      habits.push(newHabit);
      await AsyncStorage.setItem('habits', JSON.stringify(habits));
      router.back();
    } catch (e) {
      Alert.alert('Hata', String(e));
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.bg }]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.backBtn}>← Geri</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Yeni Alışkanlık</Text>
        <TouchableOpacity onPress={handleSave}>
          <Text style={styles.saveBtn}>Kaydet</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={[styles.preview, { backgroundColor: colors.card }]}>
          <View style={[styles.previewIcon, { backgroundColor: selectedColor }]}>
            <Text style={styles.previewEmoji}>{selectedIcon}</Text>
          </View>
          <Text style={[styles.previewName, { color: colors.text }]}>{name || 'Alışkanlık adı'}</Text>
          <Text style={[styles.previewSub, { color: colors.subtext }]}>
            {isCounter ? `0 / ${target} hedef` : (sub || 'Açıklama')}
          </Text>
        </View>

        <Text style={[styles.label, { color: colors.subtext }]}>ALIŞKANLIK ADI</Text>
        <TextInput
          style={[styles.input, { backgroundColor: colors.card, color: colors.text }]}
          placeholder="Örn: Su iç, Kitap oku..."
          value={name}
          onChangeText={setName}
          placeholderTextColor={colors.subtext}
        />

        <View style={[styles.switchRow, { backgroundColor: colors.card }]}>
          <View>
            <Text style={[styles.switchLabel, { color: colors.text }]}>🔢 Sayaç Modu</Text>
            <Text style={[styles.switchSub, { color: colors.subtext }]}>Tıklayarak say (su, ilaç vs.)</Text>
          </View>
          <Switch
            value={isCounter}
            onValueChange={setIsCounter}
            trackColor={{ false: '#ddd', true: '#6C63FF' }}
            thumbColor="white"
          />
        </View>

        {isCounter ? (
          <>
            <Text style={[styles.label, { color: colors.subtext }]}>GÜNLÜK HEDEF</Text>
            <TextInput
              style={[styles.input, { backgroundColor: colors.card, color: colors.text }]}
              placeholder="Örn: 8"
              value={target}
              onChangeText={setTarget}
              keyboardType="numeric"
              placeholderTextColor={colors.subtext}
            />
          </>
        ) : (
          <>
            <Text style={[styles.label, { color: colors.subtext }]}>HEDEF / AÇIKLAMA</Text>
            <TextInput
              style={[styles.input, { backgroundColor: colors.card, color: colors.text }]}
              placeholder="Örn: 8 bardak, 30 dk..."
              value={sub}
              onChangeText={setSub}
              placeholderTextColor={colors.subtext}
            />
          </>
        )}

        <Text style={[styles.label, { color: colors.subtext }]}>İKON SEÇ</Text>
        <View style={styles.iconGrid}>
          {icons.map((icon, i) => (
            <TouchableOpacity
              key={i}
              style={[styles.iconBtn, { backgroundColor: colors.card }, selectedIcon === icon && styles.iconBtnSelected]}
              onPress={() => setSelectedIcon(icon)}
            >
              <Text style={styles.iconEmoji}>{icon}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={[styles.label, { color: colors.subtext }]}>RENK SEÇ</Text>
        <View style={styles.colorGrid}>
          {colorOptions.map((color, i) => (
            <TouchableOpacity
              key={i}
              style={[styles.colorBtn, { backgroundColor: color }, selectedColor === color && styles.colorBtnSelected]}
              onPress={() => setSelectedColor(color)}
            >
              {selectedColor === color && <Text style={styles.colorCheck}>✓</Text>}
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { backgroundColor: '#6C63FF', padding: 20, paddingTop: 60, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  backBtn: { color: 'rgba(255,255,255,0.85)', fontSize: 15 },
  title: { color: 'white', fontSize: 18, fontWeight: '600' },
  saveBtn: { color: 'white', fontSize: 15, fontWeight: '600' },
  content: { flex: 1, padding: 16 },
  preview: { borderRadius: 14, padding: 20, alignItems: 'center', marginBottom: 20 },
  previewIcon: { width: 60, height: 60, borderRadius: 16, alignItems: 'center', justifyContent: 'center', marginBottom: 10 },
  previewEmoji: { fontSize: 28 },
  previewName: { fontSize: 18, fontWeight: '600' },
  previewSub: { fontSize: 13, marginTop: 4 },
  label: { fontSize: 11, fontWeight: '600', marginBottom: 8, letterSpacing: 0.5 },
  input: { borderRadius: 12, padding: 14, fontSize: 15, marginBottom: 16 },
  switchRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderRadius: 12, padding: 14, marginBottom: 16 },
  switchLabel: { fontSize: 15, fontWeight: '500' },
  switchSub: { fontSize: 12, marginTop: 2 },
  iconGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 20 },
  iconBtn: { width: 52, height: 52, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  iconBtnSelected: { borderWidth: 2, borderColor: '#6C63FF' },
  iconEmoji: { fontSize: 24 },
  colorGrid: { flexDirection: 'row', gap: 12, marginBottom: 40 },
  colorBtn: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  colorBtnSelected: { borderWidth: 2, borderColor: '#6C63FF' },
  colorCheck: { fontSize: 16, color: '#6C63FF', fontWeight: '700' },
});