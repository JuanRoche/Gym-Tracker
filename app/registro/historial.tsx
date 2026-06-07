import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from 'expo-router';
import { obtenerEjercicioPorId } from '../../src/services/ejerciciosService';
import { eliminarRegistro, obtenerRegistrosPorEjercicio } from '../../src/services/registrosService';
import { Ejercicio, RegistroPeso } from '../../src/models';

export default function HistorialRegistroScreen() {
  const { ejercicioId } = useLocalSearchParams<{ ejercicioId?: string }>();
  const router = useRouter();
  const [ejercicio, setEjercicio] = useState<Ejercicio | null>(null);
  const [registros, setRegistros] = useState<RegistroPeso[]>([]);

  const cargarDatos = useCallback(() => {
    if (typeof ejercicioId !== 'string') return;
    obtenerEjercicioPorId(ejercicioId).then(setEjercicio);
    obtenerRegistrosPorEjercicio(ejercicioId).then(setRegistros);
  }, [ejercicioId]);

  useFocusEffect(
    useCallback(() => {
      cargarDatos();
    }, [cargarDatos])
  );

  const confirmarEliminar = (id: string) => {
    Alert.alert('Eliminar registro', '¿Seguro que deseas eliminar este registro?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Eliminar',
        style: 'destructive',
        onPress: async () => {
          await eliminarRegistro(id);
          setRegistros(prev => prev.filter(r => r.id !== id));
        }
      }
    ]);
  };

  if (typeof ejercicioId !== 'string') {
    return (
      <SafeAreaView style={styles.container}>
        <Text>No se encontró el ejercicio.</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>{ejercicio?.nombre ?? ejercicioId}</Text>
        <Pressable style={styles.linkButton} onPress={() => router.back()}>
          <Text style={styles.linkText}>Volver</Text>
        </Pressable>
      </View>
      <ScrollView contentContainerStyle={styles.list}>
        {registros.map(item => (
          <View key={item.id} style={styles.card}>
            <View style={styles.cardHeader}>
              <Text style={styles.cardTitle}>
                {item.peso} kg {typeof item.repeticiones === 'number' ? `· ${item.repeticiones} reps` : ''}
              </Text>
              <View style={styles.dateRow}>
                <Text style={styles.cardDate}>{item.fecha.slice(0, 10)}</Text>
                <Pressable
                  style={styles.iconButton}
                  onPress={() =>
                    router.push({ pathname: '/registro/editar', params: { registroId: item.id, ejercicioId } })
                  }
                >
                  <Text style={styles.iconText}>✏️</Text>
                </Pressable>
                <Pressable style={styles.iconButton} onPress={() => confirmarEliminar(item.id)}>
                  <Text style={styles.iconText}>🗑️</Text>
                </Pressable>
              </View>
            </View>
          </View>
        ))}
        {registros.length === 0 && <Text>No hay registros aún.</Text>}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16
  },
  title: { fontSize: 22, fontWeight: '700' },
  linkButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#111'
  },
  linkText: { color: '#111', fontWeight: '600' },
  list: { padding: 16, gap: 12 },
  card: {
    borderWidth: 1,
    borderColor: '#e5e5e5',
    borderRadius: 10,
    padding: 12,
    backgroundColor: '#fafafa'
  },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between' },
  cardTitle: { fontSize: 16, fontWeight: '600' },
  cardDate: { marginTop: 4, color: '#666' },
  dateRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  iconButton: {
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd'
  },
  iconText: { fontSize: 14, color: '#111' }
});
