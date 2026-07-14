import { StackNavigationProp } from '@react-navigation/stack';
import { useState } from 'react';
import {
  Alert,
  Button,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import { login } from '../api/api';
import { RootStackParamList } from '../navigation/Navigation';

type LoginScreenNavigationProp = StackNavigationProp<RootStackParamList, 'Login'>;

type Props = {
  navigation: LoginScreenNavigationProp;
};

export default function LoginScreen({ navigation }: Props): JSX.Element {
  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');

  const handleLogin = async () => {
    try {
      await login(email, password);
      console.log("Connexion réussie");
      navigation.navigate('Orders');
    } catch (error: any) {
      console.error("Erreur de connexion :", error.response?.data || error.message);
      Alert.alert(
        "Échec de connexion",
        error.response?.data?.message || "Vérifie tes identifiants"
      );
    }
  };

  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 }}>
      <TextInput
        placeholder="Email"
        onChangeText={setEmail}
        value={email}
        autoCapitalize="none"
        keyboardType="email-address"
        style={{ width: '80%', marginBottom: 12, borderWidth: 1, padding: 8 }}
      />
      <TextInput
        placeholder="Password"
        secureTextEntry
        onChangeText={setPassword}
        value={password}
        style={{ width: '80%', marginBottom: 12, borderWidth: 1, padding: 8 }}
      />
      <View style={{ width: '80%', marginBottom: 10 }}>
        <Button title="Se connecter" onPress={handleLogin} />
      </View>
      <TouchableOpacity onPress={() => navigation.navigate('Register')}>
        <Text>Pas de compte ? S'inscrire</Text>
      </TouchableOpacity>
    </View>
  );
}
