// src/screens/auth/RegisterScreen.js
import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ActivityIndicator, ScrollView, Alert,
} from 'react-native';
import { useAuth } from '../../context/AuthContext';

export default function RegisterScreen({ navigation }) {
  const { register } = useAuth();
  const [form, setForm] = useState({
    name: '', email: '', telephone: '', password: '', password_confirmation: '',
    role: 'client', ville: '', vehicule: '',
  });
  const [loading, setLoading] = useState(false);

  const set = (key) => (val) => setForm((f) => ({ ...f, [key]: val }));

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
    } catch (err) {
      const errors = err.response?.data?.errors;
      const msg = errors ? Object.values(errors).flat().join('\n') : 'Inscription impossible.';
      Alert.alert('Erreur', msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Créer un compte</Text>

      {/* Choix du profil */}
      <View style={styles.roleRow}>
        {['client', 'livreur'].map((r) => (
          <TouchableOpacity
            key={r}
            style={[styles.roleBtn, form.role === r && styles.roleBtnActive]}
            onPress={() => set('role')(r)}
          >
            <Text style={[styles.roleBtnText, form.role === r && styles.roleBtnTextActive]}>
              {r === 'client' ? '📦 Client' : '🏍️ Livreur'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <TextInput style={styles.input} placeholder="Nom complet" value={form.name} onChangeText={set('name')} />
      <TextInput style={styles.input} placeholder="Email" autoCapitalize="none" keyboardType="email-address" value={form.email} onChangeText={set('email')} />
      <TextInput style={styles.input} placeholder="Téléphone" keyboardType="phone-pad" value={form.telephone} onChangeText={set('telephone')} />
      <TextInput style={styles.input} placeholder="Ville" value={form.ville} onChangeText={set('ville')} />

      {form.role === 'livreur' && (
        <TextInput style={styles.input} placeholder="Véhicule (moto, voiture...)" value={form.vehicule} onChangeText={set('vehicule')} />
      )}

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
  roleRow: { flexDirection: 'row', marginBottom: 18, gap: 10 },
  roleBtn: { flex: 1, borderWidth: 1, borderColor: '#ddd', borderRadius: 8, paddingVertical: 12, alignItems: 'center' },
  roleBtnActive: { backgroundColor: '#EA580C', borderColor: '#EA580C' },
  roleBtnText: { color: '#444', fontWeight: '600' },
  roleBtnTextActive: { color: '#fff' },
  input: {
    borderWidth: 1, borderColor: '#ddd', borderRadius: 8,
    paddingHorizontal: 14, paddingVertical: 12, marginBottom: 12, fontSize: 15,
  },
  button: { backgroundColor: '#EA580C', borderRadius: 8, paddingVertical: 14, alignItems: 'center', marginTop: 8 },
  buttonText: { color: '#fff', fontWeight: '600', fontSize: 15 },
  link: { textAlign: 'center', marginTop: 20, marginBottom: 20, color: '#EA580C' },
});
