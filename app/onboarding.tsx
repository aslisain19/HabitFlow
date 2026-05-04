import AsyncStorage from '@react-native-async-storage/async-storage';
import { router } from 'expo-router';
import { useState } from 'react';
import { Dimensions, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

const { width } = Dimensions.get('window');

const slides = [
  {
    emoji: '🎯',
    title: 'Alışkanlık Kazan',
    desc: 'Her gün küçük adımlar atarak büyük değişimler yarat.',
    color: '#6C63FF',
  },
  {
    emoji: '🔥',
    title: 'Serini Koru',
    desc: 'Her gün tamamla, serinizi kırmadan devam et!',
    color: '#FF6B6B',
  },
  {
    emoji: '📊',
    title: 'İlerleni Takip Et',
    desc: 'İstatistiklerle gelişimini gör ve motive kal.',
    color: '#4ECDC4',
  },
];

export default function Onboarding() {
  const [current, setCurrent] = useState(0);

  const handleNext = async () => {
    if (current < slides.length - 1) {
      setCurrent(current + 1);
    } else {
      await AsyncStorage.setItem('onboarded', 'true');
      router.replace('/');
    }
  };

  const slide = slides[current];

  return (
    <View style={[styles.container, { backgroundColor: slide.color }]}>
      <View style={styles.content}>
        <Text style={styles.emoji}>{slide.emoji}</Text>
        <Text style={styles.title}>{slide.title}</Text>
        <Text style={styles.desc}>{slide.desc}</Text>
      </View>

      <View style={styles.dots}>
        {slides.map((_, i) => (
          <View key={i} style={[styles.dot, i === current && styles.dotActive]} />
        ))}
      </View>

      <TouchableOpacity style={styles.btn} onPress={handleNext}>
        <Text style={styles.btnText}>
          {current === slides.length - 1 ? 'Başla 🚀' : 'Devam →'}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'space-between', padding: 40, paddingTop: 100, paddingBottom: 60 },
  content: { alignItems: 'center', flex: 1, justifyContent: 'center' },
  emoji: { fontSize: 80, marginBottom: 30 },
  title: { fontSize: 28, fontWeight: '700', color: 'white', textAlign: 'center', marginBottom: 16 },
  desc: { fontSize: 16, color: 'rgba(255,255,255,0.85)', textAlign: 'center', lineHeight: 24 },
  dots: { flexDirection: 'row', gap: 8, marginBottom: 30 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: 'rgba(255,255,255,0.4)' },
  dotActive: { width: 24, backgroundColor: 'white' },
  btn: { backgroundColor: 'white', borderRadius: 14, padding: 16, width: '100%', alignItems: 'center' },
  btnText: { fontSize: 16, fontWeight: '700', color: '#6C63FF' },
});