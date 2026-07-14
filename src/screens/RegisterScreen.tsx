// src/screens/auth/RegisterScreen.tsx
import { StackNavigationProp } from '@react-navigation/stack';
import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text, TextInput, TouchableOpacity
} from 'react-native';
import { register } from '../api/api';
import { RootStackParamList } from '../navigation/Navigation';

interface RegisterForm {
  name: string;
  email: string;
  telephone: string;
  password: string;
  password_confirmation: string;
}

type RegisterScreenNavigationProp = StackNavigationProp<RootStackParamList, 'Register'>;

type Props = {
  navigation: RegisterScreenNavigationProp;
};

export default function RegisterScreen({ navigation }: Props): JSX.Element {
  const [form, setForm] = useState<RegisterForm>({
    name: '', email: '', telephone: '', password: '', password_confirmation: '',
  });
  const [loading, setLoading] = useState<boolean>(false);

  const set = (key: keyof RegisterForm) => (val: string) =>
    setForm((f) => ({ ...f, [key]: val }));

  const handleRegister = async () => {
    if (!form.name || !form.email || !form.password || !form.telephone) {
      Alert.alert('Champs manquants', 'Merci de remplir tous les champs obligatoires.');
      return;
    }
    if (form.password !== form.password_confirmation) {
      Alert.alert('Erreur', 'Les mots de passe ne correspondent pas.');
      return;
    }
    setLoading(true);
    try {
      await register(form);
      console.log('Inscription réussie');
      navigation.navigate('Orders');
    } catch (error: any) {
      console.error("Erreur d'inscription :", error.response?.data || error.message);
      const errors = error.response?.data?.errors;
      const msg = errors
        ? Object.values(errors).flat().join('\n')
        : error.response?.data?.message || 'Inscription impossible.';
      Alert.alert('Erreur', msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Créer un compte</Text>

      <TextInput style={styles.input} placeholder="Nom complet" value={form.name} onChangeText={set('name')} />
      <TextInput style={styles.input} placeholder="Email" autoCapitalize="none" keyboardType="email-address" value={form.email} onChangeText={set('email')} />
      <TextInput style={styles.input} placeholder="Téléphone" keyboardType="phone-pad" value={form.telephone} onChangeText={set('telephone')} />

      <TextInput style={styles.input} placeholder="Mot de passe" secureTextEntry value={form.password} onChangeText={set('password')} />
      <TextInput style={styles.input} placeholder="Confirmer le mot de passe" secureTextEntry value={form.password_confirmation} onChangeText={set('password_confirmation')} />

      <TouchableOpacity style={styles.button} onPress={handleRegister} disabled={loading}>
        {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>S'inscrire</Text>}
      </TouchableOpacity>

      <TouchableOpacity onPress={() => navigation.navigate('Login')}>
        <Text style={styles.link}>Déjà un compte ? Se connecter</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 24, backgroundColor: '#fff', flexGrow: 1 },
  title: { fontSize: 20, fontWeight: 'bold', textAlign: 'center', marginBottom: 20, color: '#EA580C' },
  input: {
    borderWidth: 1, borderColor: '#ddd', borderRadius: 8,
    paddingHorizontal: 14, paddingVertical: 12, marginBottom: 12, fontSize: 15,
  },
  button: { backgroundColor: '#EA580C', borderRadius: 8, paddingVertical: 14, alignItems: 'center', marginTop: 8 },
  buttonText: { color: '#fff', fontWeight: '600', fontSize: 15 },
  link: { textAlign: 'center', marginTop: 20, marginBottom: 20, color: '#EA580C' },
});
