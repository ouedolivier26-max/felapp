import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';

// URL de ton API Laravel (10.0.2.2 = localhost Android Emulator)
const API_URL = "https://felap.laravel.cloud/api";

// Typage de la réponse du login
interface LoginResponse {
  token: string;
}

// Fonction de login
export const login = async (email: string, password: string): Promise<void> => {
  const res = await axios.post<LoginResponse>(`${API_URL}/login`, { email, password });
  await AsyncStorage.setItem('token', res.data.token);
};

// Typage des données d'inscription
interface RegisterPayload {
  name: string;
  email: string;
  telephone: string;
  password: string;
  password_confirmation: string;
  ville: string;
}

// Typage de la réponse d'inscription
interface RegisterResponse {
  token: string;
}

// Fonction d'inscription
export const register = async (data: RegisterPayload): Promise<void> => {
  const res = await axios.post<RegisterResponse>(`${API_URL}/register`, data);
  await AsyncStorage.setItem('token', res.data.token);
};

// Typage d'une commande (exemple, à adapter selon ton backend Laravel)
interface Order {
  id: number;
  customer_name: string;
  address: string;
  status: string;
  tracking_number?: string | null;
}

// Fonction pour récupérer les commandes
export const getOrders = async (search: string = ''): Promise<Order[]> => {
  const token = await AsyncStorage.getItem('token');
  const res = await axios.get(`${API_URL}/orders`, {
    headers: { Authorization: `Bearer ${token}` },
    params: search ? { search } : {},
  });
  return res.data?.data ?? [];
};


// Fonction pour récupérer le profil utilisateur connecté
interface UserProfile {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  ville: string | null;
  adresse: string | null;
  photo: string | null;
  role: string;
}

export const getUserProfile = async (): Promise<UserProfile> => {
  const token = await AsyncStorage.getItem('token');
  const res = await axios.get(`${API_URL}/user`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  return res.data.data;
};
