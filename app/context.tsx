import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import { createContext, ReactNode, useContext, useEffect, useState } from 'react';
import { Platform } from 'react-native';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});
export const checkAndUpdateStreak = async () => {
  try {
    const today = new Date().toDateString();
    const lastDate = await AsyncStorage.getItem('lastActiveDate');
    const currentStreak = parseInt(await AsyncStorage.getItem('streak') || '0');

    if (lastDate === today) return currentStreak;

    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);

    let newStreak = 0;
    if (lastDate === yesterday.toDateString()) {
      newStreak = currentStreak + 1;
    } else {
      newStreak = 1;
    }

    await AsyncStorage.setItem('streak', newStreak.toString());
    await AsyncStorage.setItem('lastActiveDate', today);
    return newStreak;
  } catch (e) {
    return 0;
  }
};

type ThemeContextType = {
  dark: boolean;
  toggleDark: () => void;
  scheduleNotification: (hour: number, minute: number) => Promise<void>;
  cancelNotifications: () => Promise<void>;
};

const ThemeContext = createContext<ThemeContextType>({
  dark: false,
  toggleDark: () => {},
  scheduleNotification: async () => {},
  cancelNotifications: async () => {},
});

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [dark, setDark] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem('darkMode').then(val => {
      if (val) setDark(val === 'true');
    });
    registerForNotifications();
  }, []);

  const registerForNotifications = async () => {
    if (!Device.isDevice) return;

    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;

    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    if (finalStatus !== 'granted') return;

    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('default', {
        name: 'default',
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 250, 250, 250],
      });
    }
  };

  const scheduleNotification = async (hour: number, minute: number) => {
    await Notifications.cancelAllScheduledNotificationsAsync();
    await Notifications.scheduleNotificationAsync({
      content: {
        title: '🔥 HabitFlow',
        body: 'Bugünkü alışkanlıklarını tamamladın mı?',
        sound: true,
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DAILY,
        hour,
        minute,
      },
    });
  };

  const cancelNotifications = async () => {
    await Notifications.cancelAllScheduledNotificationsAsync();
  };

  const toggleDark = async () => {
    const newVal = !dark;
    setDark(newVal);
    await AsyncStorage.setItem('darkMode', newVal.toString());
  };

  return (
    <ThemeContext.Provider value={{ dark, toggleDark, scheduleNotification, cancelNotifications }}>
      {children}
    </ThemeContext.Provider>
  );
}

export const useTheme = () => useContext(ThemeContext);