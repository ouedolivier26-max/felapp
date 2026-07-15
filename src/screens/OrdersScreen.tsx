import { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  Dimensions,
  FlatList,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { getOrders, getUserProfile } from '../api/api';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const PANEL_WIDTH = Math.min(SCREEN_WIDTH * 0.8, 340);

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

const getInitials = (name?: string) => {
  if (!name) return '?';
  const parts = name.trim().split(' ').filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
  return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
};

function UserInfoRow({ icon, label, value }: { icon: string; label: string; value: string }) {
  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoIcon}>{icon}</Text>
      <View style={styles.infoTextWrap}>
        <Text style={styles.infoLabel}>{label}</Text>
        <Text style={styles.infoValue} numberOfLines={2}>{value}</Text>
      </View>
    </View>
  );
}

export default function OrdersScreen() {
  const [orders, setOrders] = useState<any[]>([]);
  const [user, setUser] = useState<any>(null);
  const [loadingOrders, setLoadingOrders] = useState<boolean>(true);
  const [loadingUser, setLoadingUser] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [panelVisible, setPanelVisible] = useState<boolean>(false);

  const translateX = useRef(new Animated.Value(PANEL_WIDTH)).current;
  const overlayOpacity = useRef(new Animated.Value(0)).current;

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

  const openPanel = () => {
    setPanelVisible(true);
    Animated.parallel([
      Animated.timing(translateX, {
        toValue: 0,
        duration: 260,
        useNativeDriver: true,
      }),
      Animated.timing(overlayOpacity, {
        toValue: 1,
        duration: 260,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const closePanel = () => {
    Animated.parallel([
      Animated.timing(translateX, {
        toValue: PANEL_WIDTH,
        duration: 220,
        useNativeDriver: true,
      }),
      Animated.timing(overlayOpacity, {
        toValue: 0,
        duration: 220,
        useNativeDriver: true,
      }),
    ]).start(() => setPanelVisible(false));
  };

  return (
    <View style={styles.container}>
      {/* En-tête : titre + icône profil */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>🗃️ Vos produits</Text>

        <TouchableOpacity
          style={styles.avatarButton}
          onPress={openPanel}
          activeOpacity={0.75}
          accessibilityRole="button"
          accessibilityLabel="Ouvrir mon profil"
        >
          {loadingUser ? (
            <ActivityIndicator size="small" color="#fff" />
          ) : (
            <Text style={styles.avatarInitials}>{getInitials(user?.name)}</Text>
          )}
        </TouchableOpacity>
      </View>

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

      {/* Panneau latéral profil */}
      <Modal
        visible={panelVisible}
        transparent
        animationType="none"
        onRequestClose={closePanel}
        statusBarTranslucent
      >
        <View style={styles.modalRoot}>
          <Animated.View style={[styles.overlay, { opacity: overlayOpacity }]}>
            <Pressable style={StyleSheet.absoluteFill} onPress={closePanel} />
          </Animated.View>

          <Animated.View
            style={[
              styles.panel,
              { width: PANEL_WIDTH, transform: [{ translateX }] },
            ]}
          >
            <View style={styles.panelHeader}>
              <View style={styles.panelAvatar}>
                <Text style={styles.panelAvatarInitials}>{getInitials(user?.name)}</Text>
              </View>
              <TouchableOpacity onPress={closePanel} style={styles.closeButton} accessibilityLabel="Fermer">
                <Text style={styles.closeButtonText}>✕</Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.panelName}>{user?.name || 'Utilisateur'}</Text>
            <Text style={styles.panelSubtitle}>{user?.email || 'email inconnu'}</Text>

            <View style={styles.divider} />

            <UserInfoRow icon="📧" label="Email" value={user?.email || 'email inconnu'} />
            <UserInfoRow icon="📱" label="Téléphone" value={user?.phone || 'Non renseigné'} />
            <UserInfoRow icon="🏙️" label="Ville" value={user?.ville || 'Non renseignée'} />
            <UserInfoRow icon="📍" label="Adresse" value={user?.adresse || 'Non renseignée'} />

            <View style={styles.divider} />

            <View style={styles.panelFooter}>
              <Text style={styles.footerDate}>{new Date().toLocaleDateString('fr-FR')}</Text>
              <Text style={styles.footerLastLogin}>
                Dernière connexion à {user?.last_login || 'N/A'}
              </Text>
            </View>
          </Animated.View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: '#fff' },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  headerTitle: { fontSize: 18, fontWeight: 'bold', color: '#1a1a1a' },

  avatarButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#EA580C',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
  },
  avatarInitials: { color: '#fff', fontSize: 16, fontWeight: '700' },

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

  // Panneau latéral
  modalRoot: { flex: 1, flexDirection: 'row' },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.45)',
  },
  panel: {
    position: 'absolute',
    right: 0,
    top: 0,
    bottom: 0,
    backgroundColor: '#fff',
    paddingTop: 56,
    paddingHorizontal: 20,
    paddingBottom: 28,
    shadowColor: '#000',
    shadowOffset: { width: -2, height: 0 },
    shadowOpacity: 0.2,
    shadowRadius: 10,
    elevation: 12,
  },
  panelHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  panelAvatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#EA580C',
    alignItems: 'center',
    justifyContent: 'center',
  },
  panelAvatarInitials: { color: '#fff', fontSize: 20, fontWeight: '700' },
  closeButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#f2f2f2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeButtonText: { fontSize: 15, color: '#555', fontWeight: '600' },

  panelName: { fontSize: 19, fontWeight: 'bold', color: '#1a1a1a', marginTop: 4 },
  panelSubtitle: { fontSize: 13, color: '#888', marginTop: 2, marginBottom: 4 },

  divider: { height: 1, backgroundColor: '#eee', marginVertical: 16 },

  infoRow: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 16 },
  infoIcon: { fontSize: 18, width: 28 },
  infoTextWrap: { flex: 1, minWidth: 0 },
  infoLabel: { fontSize: 12, color: '#999', marginBottom: 2 },
  infoValue: { fontSize: 14, color: '#333', fontWeight: '500' },

  panelFooter: { marginTop: 'auto' },
  footerDate: { fontSize: 13, fontWeight: '600', color: '#444' },
  footerLastLogin: { fontSize: 12, color: '#888', marginTop: 2 },
});
