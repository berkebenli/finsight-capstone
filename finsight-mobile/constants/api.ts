import Constants from 'expo-constants';
import { Platform } from 'react-native';

// Backend Adresi
export const API_URL = Platform.OS === 'android'
  ? 'http://10.0.2.2:8000/api/v1'
  : 'http://localhost:8000/api/v1';

export const api = {
  // 1. Veri Çekme (GET)
  get: async (endpoint: string) => {
    try {
      const response = await fetch(`${API_URL}${endpoint}`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return await response.json();
    } catch (error) {
      console.error('API Get Error:', error);
      throw error;
    }
  },

  // 2. Veri Gönderme (POST - JSON formatında)
  post: async (endpoint: string, data: any) => {
    try {
      const response = await fetch(`${API_URL}${endpoint}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });
      if (!response.ok) {
        const errorData = await response.json(); // Hatayı oku
        console.error('POST Error Detail:', errorData); // Konsola bas
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return await response.json();
    } catch (error) {
      console.error('API Post Error:', error);
      throw error;
    }
  },
  // 3. GİRİŞ YAPMA (SON VE KESİN DÜZELTME)
  login: async (email: string, password: string) => {
    try {
      // DÜZELTME: Backend 'username' değil, direkt 'email' istiyor!
      const loginData = {
        email: email,      // <--- İşte suçlu buydu! 'username' yerine 'email' yazdık.
        password: password,
        // Diğerleri dursun, zararı olmaz
        grant_type: 'password',
        scope: '',
        client_id: '',
        client_secret: ''
      };

      const response = await fetch(`${API_URL}/login/access-token`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify(loginData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        console.error('Login Failed Details:', errorData);
        throw new Error(`Login failed! Status: ${response.status} - Detail: ${JSON.stringify(errorData)}`);
      }
      return await response.json();
    } catch (error) {
      console.error('API Login Error:', error);
      throw error;
    }
  }
};