import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';

const tokenKey = 'finance_tracker_token';
const themeKey = 'finance_tracker_theme';

export const storage = {
  getToken: () => SecureStore.getItemAsync(tokenKey),
  setToken: (token: string) => SecureStore.setItemAsync(tokenKey, token),
  clearToken: () => SecureStore.deleteItemAsync(tokenKey),
  getTheme: () => AsyncStorage.getItem(themeKey),
  setTheme: (theme: 'dark' | 'light') => AsyncStorage.setItem(themeKey, theme),
};
