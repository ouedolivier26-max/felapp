import { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, Image, StyleSheet, Text, TextInput, View } from 'react-native';
import { getOrders, getUserProfile } from '../api/api';

const getStatusLabel = (status?: string) => {
  switch (status) {
    case 'en_preparation':
      return 'En préparation';
    case 'en_route':
      return 'En route';
    case 'livree':
      return 'Livrée';
    default:
      return status || 'Inconnu';
  }
};

export default function OrdersScreen() {
  const [orders, setOrders] = useState<any[]>([]);
  const [user, setUser] = useState<any>(null);
  const [loadingOrders, setLoadingOrders] = useState<boolean>(true);
  const [loadingUser, setLoadingUser] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');

  const recentOrders = orders.slice(0, 3);
  const displayedOrders = searchQuery.trim() ? orders : recentOrders;

  useEffect(() => {
    const timeout = setTimeout(() => {
      setLoadingOrders(true);
      setError(null);

      getOrders(searchQuery.trim())
        .then(setOrders)
        .catch((err: any) => {
          console.error('Erreur de récupération des commandes :', err.response?.data || err.message);
          setError(err.response?.data?.message || 'Impossible de récupérer les commandes.');
        })
        .finally(() => setLoadingOrders(false));
    }, 400);

    return () => clearTimeout(timeout);
  }, [searchQuery]);

  // Récupération du profil utilisateur
  useEffect(() => {
    getUserProfile()
      .then(setUser)
      .catch((err: any) => {
        console.error('Erreur de récupération du profil :', err.response?.data || err.message);
      })
      .finally(() => setLoadingUser(false));
  }, []);

  return (
    <View style={styles.container}>
      {/* Section profil utilisateur */}
      <View style={styles.profileSection}>
        <Image
          source={{ uri: 'https://via.placeholder.com/100' }} // photo de profil par défaut
          style={styles.profileImage}
        />
        <View style={styles.userInfo}>
          <Text style={styles.userName} numberOfLines={1}>
            {user?.name || 'Utilisateur'}
          </Text>
          <Text style={styles.userEmail} numberOfLines={1}>
            {user?.email || 'email inconnu'}
          </Text>
          <Text style={styles.userPhone} numberOfLines={1}>
            {user?.phone || 'Telephone'}
          </Text>
          <Text style={styles.userVille} numberOfLines={1}>
            {user?.ville || 'Ville'}
          </Text>
          <Text style={styles.userAdresse} numberOfLines={1}>
            {user?.adresse || 'adresse'}
          </Text>
        </View>
        <View style={styles.dateSection}>
          <Text style={styles.dateText}>{new Date().toLocaleDateString('fr-FR')}</Text>
          <Text style={styles.lastLogin}>
            Dernière connexion à {user?.last_login || 'N/A'}
          </Text>
        </View>
      </View>

      {/* Titre */}
      <Text style={styles.title}>🗃️ Vos produits</Text>

      <TextInput
        style={styles.searchInput}
        placeholder="Rechercher un colis"
        placeholderTextColor="#999"
        value={searchQuery}
        onChangeText={setSearchQuery}
        autoCapitalize="none"
      />

      {(loadingOrders || loadingUser) && <ActivityIndicator size="large" color="#EA580C" />}

      {!loadingOrders && error && (
        <Text style={styles.errorText}>{error}</Text>
      )}

      {!loadingOrders && !error && (
        <View style={styles.listSection}>
          {!searchQuery.trim() && recentOrders.length > 0 && (
            <View style={styles.recentSection}>
              <Text style={styles.sectionTitle}>🕒 Colis récents</Text>
              {recentOrders.map((item) => (
                <View key={`recent-${item.id}`} style={styles.recentCard}>
                  <Text style={styles.cardTitle}>Commande #{item.id}</Text>
                  <Text style={styles.cardText}>Client : {item.customer_name}</Text>
                  <Text style={styles.cardText}>Statut : {item.status}</Text>
                </View>
              ))}
            </View>
          )}

          {displayedOrders.length > 0 ? (
            <>
              <Text style={styles.sectionTitle}>📋 Liste des commandes</Text>
              <FlatList
                data={displayedOrders}
                keyExtractor={(item) => item.id.toString()}
                scrollEnabled={false}
                renderItem={({ item }) => (
                  <View style={styles.card}>
                    <Text style={styles.cardTitle}>Commande #{item.id}</Text>
                    <Text style={styles.cardText}>Client : {item.customer_name}</Text>
                    <Text style={styles.cardText}>Adresse : {item.address}</Text>
                    <Text style={styles.cardText}>Statut : {getStatusLabel(item.status)}</Text>
                    {item.tracking_number ? (
                      <Text style={styles.cardText}>Suivi : {item.tracking_number}</Text>
                    ) : null}
                  </View>
                )}
              />
            </>
          ) : (
            <Text style={styles.emptyText}>Aucun colis ne correspond à votre recherche.</Text>
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: '#fff' },
  profileSection: { flexDirection: 'row', alignItems: 'center', marginBottom: 20 },
  profileImage: { width: 80, height: 80, borderRadius: 40, marginRight: 16, flexShrink: 0 },
  userInfo: { flex: 1, minWidth: 0 },
  userName: { fontSize: 20, fontWeight: 'bold', color: '#333' },
  userEmail: { fontSize: 14, color: '#666' },
  userPhone: { fontSize: 14, color: '#666' },
  userVille: { fontSize: 14, color: '#666' },
  userAdresse: { fontSize: 14, color: '#666' },
  userPhoto: { fontSize: 14, color: '#666' },
  userRole: { fontSize: 14, color: '#666' },
  dateSection: { flexShrink: 0, alignItems: 'flex-end', marginLeft: 12 },
  dateText: { fontSize: 14, fontWeight: '600', color: '#444' },
  lastLogin: { fontSize: 12, color: '#777' },
  title: { fontSize: 18, fontWeight: 'bold', marginBottom: 10 },
  searchInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 12,
    color: '#333',
  },
  listSection: { flex: 1 },
  recentSection: { marginBottom: 16 },
  sectionTitle: { fontSize: 16, fontWeight: '600', marginBottom: 8, color: '#333' },
  recentCard: { backgroundColor: '#fff7ed', padding: 12, borderRadius: 8, marginBottom: 8, borderWidth: 1, borderColor: '#fdba74' },
  card: { backgroundColor: '#f9f9f9', padding: 12, borderRadius: 8, marginBottom: 10 },
  cardTitle: { fontSize: 16, fontWeight: 'bold', marginBottom: 4 },
  cardText: { fontSize: 14, color: '#555' },
  emptyText: { color: '#777', fontSize: 14, textAlign: 'center', marginTop: 20 },
  errorText: { color: '#c0392b', fontSize: 14, textAlign: 'center', marginTop: 20 },
});
