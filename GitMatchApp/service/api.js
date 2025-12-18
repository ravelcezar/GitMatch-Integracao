import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_BASE_URL, EMAIL_API_URL, HISTORY_PDF_API_URL } from '../config';

// Helper to add auth token
const addAuthInterceptor = (axiosInstance) => {
  axiosInstance.interceptors.request.use(
    async (config) => {
      const token = await AsyncStorage.getItem('token'); 
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    },
    (error) => {
      return Promise.reject(error);
    }
  );
};

export const api = axios.create({
  baseURL: `${API_BASE_URL}`,
});
addAuthInterceptor(api);

export const emailApi = axios.create({
  baseURL: `${EMAIL_API_URL}`,
});
addAuthInterceptor(emailApi);

export const historyPdfApi = axios.create({
  baseURL: `${HISTORY_PDF_API_URL}`,
});
addAuthInterceptor(historyPdfApi);
