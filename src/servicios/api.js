import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import NetInfo from '@react-native-community/netinfo';
import { API_URL, CLAVES_STORAGE } from '../utilidades/constantes';

export const api = axios.create({
  baseURL: API_URL,
  timeout: 15000,
  validateStatus: (status) => status >= 200 && status < 400,
});

let onUnauthorizedCallback = null;
export const setOnUnauthorized = (callback) => { onUnauthorizedCallback = callback; };

api.interceptors.request.use(async (config) => {
  // 🔥 FIX: Si no hay red, fallar rápido sin esperar timeout
  const netState = await NetInfo.fetch();
  if (!netState.isConnected) {
    return Promise.reject({
      ok: false,
      error: { codigo: 'RED', mensaje: 'Sin conexión a internet', detalles: [] },
    });
  }

  const token = await AsyncStorage.getItem(CLAVES_STORAGE.TOKEN);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  async (err) => {
    if (err.response?.status === 401) {
      await AsyncStorage.multiRemove([CLAVES_STORAGE.TOKEN, CLAVES_STORAGE.USUARIO]);
      if (onUnauthorizedCallback) onUnauthorizedCallback();
    }
    const contrato = err.response?.data;
    if (contrato?.error) return Promise.reject(contrato);
    return Promise.reject({ ok: false, error: { codigo: 'RED', mensaje: 'Sin conexión con el servidor', detalles: [] } });
  }
);