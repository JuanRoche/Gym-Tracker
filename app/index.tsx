import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { eliminarRutina, obtenerRutinas } from '../src/services/rutinasService';
import { obtenerUltimaRutinaRegistrada } from '../src/services/registrosService';
import { Rutina } from '../src/models';

export default function HomeScreen() {
  const router = useRouter();
  const [rutinas, setRutinas] = useState<Rutina[]>([]);
  const [loading, setLoading] = useState(true);
  const [ultimaRutinaId, setUltimaRutinaId] = useState<string | null>(null);

  const cargarRutinas = useCallback(async () => {
    setLoading(true);
    const data = await obtenerRutinas();
    setRutinas(data);
    const ultima = await obtenerUltimaRutinaRegistrada();
    setUltimaRutinaId(ultima?.rutinaId ?? null);
    setLoading(false);
  }, []);

  useFocusEffect(
    useCallback(() => {
      cargarRutinas();
    }, [cargarRutinas])
  );

  const confirmarEliminar = (rutinaId: string) => {
    Alert.alert('Eliminar rutina', 'Esto también eliminará sus ejercicios y registros.', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Eliminar',
        style: 'destructive',
        onPress: async () => {
          await eliminarRutina(rutinaId);
          cargarRutinas();
        }
      }
    ]);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Gym Tracker</Text>
          <View style={styles.headerActions}>
            <Pressable style={styles.secondaryButton} onPress={() => router.push('/graficos')}>
              <Text style={styles.secondaryButtonText}>Dashboard</Text>
            </Pressable>
            <Pressable style={styles.addButton} onPress={() => router.push('/rutina/nueva')}>
              <Text style={styles.addButtonText}>+ Rutina</Text>
            </Pressable>
          </View>
        </View>

        <View style={styles.list}>
          {rutinas.map(rutina => (
            <View key={rutina.id} style={styles.card}>
              <Pressable style={styles.cardMain} onPress={() => router.push(`/rutina/${rutina.id}`)}>
                <Text style={styles.cardTitle}>{rutina.nombre}</Text>
                {ultimaRutinaId === rutina.id && (
                  <View style={styles.badge}>
                    <Text style={styles.badgeText}>Última registrada</Text>
                  </View>
                )}
              </Pressable>
              <Pressable style={styles.deleteButton} onPress={() => confirmarEliminar(rutina.id)}>
                <Text style={styles.deleteButtonText}>Eliminar</Text>
              </Pressable>
            </View>
          ))}
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#fff' },
  container: { flex: 1, padding: 24, gap: 16 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  headerActions: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  title: { fontSize: 26, fontWeight: '700' },
  addButton: {
    backgroundColor: '#111',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10
  },
  addButtonText: { color: '#fff', fontWeight: '700' },
  secondaryButton: {
    borderWidth: 1,
    borderColor: '#111',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 10
  },
  secondaryButtonText: { color: '#111', fontWeight: '700' },
  list: { gap: 12 },
  card: {
    borderWidth: 1,
    borderColor: '#e5e5e5',
    borderRadius: 10,
    overflow: 'hidden'
  },
  cardMain: { padding: 14 },
  cardTitle: { fontSize: 18, fontWeight: '600' },
  badge: {
    marginTop: 6,
    alignSelf: 'flex-start',
    backgroundColor: '#e8f5e9',
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: '#c8e6c9'
  },
  badgeText: { color: '#2e7d32', fontWeight: '700', fontSize: 12 },
  deleteButton: {
    borderTopWidth: 1,
    borderTopColor: '#e5e5e5',
    padding: 12,
    alignItems: 'center'
  },
  deleteButtonText: { color: '#c00', fontWeight: '600' }
});
