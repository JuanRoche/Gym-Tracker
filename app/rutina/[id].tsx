import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { eliminarEjercicio, obtenerEjerciciosPorRutina } from '../../src/services/ejerciciosService';
import { obtenerRutinaPorId } from '../../src/services/rutinasService';
import { obtenerUltimoRegistroPorEjercicio } from '../../src/services/registrosService';
import { Ejercicio, Rutina } from '../../src/models';

interface EjercicioConRegistro extends Ejercicio {
  ultimoPeso?: number;
  ultimaFecha?: string;
  ultimaReps?: number | null;
}

export default function RutinaScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const router = useRouter();
  const [rutina, setRutina] = useState<Rutina | null>(null);
  const [ejercicios, setEjercicios] = useState<EjercicioConRegistro[]>([]);
  const [loading, setLoading] = useState(true);
  const [accionesVisibles, setAccionesVisibles] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (typeof id === 'string') {
      cargarDatos(id);
    }
  }, [id]);

  useFocusEffect(
    useCallback(() => {
      if (typeof id === 'string') {
        cargarDatos(id);
      }
    }, [id])
  );

  const cargarDatos = async (rutinaId: string) => {
    setLoading(true);
    const rutinaDb = await obtenerRutinaPorId(rutinaId);
    setRutina(rutinaDb);
    const ejerciciosDb = await obtenerEjerciciosPorRutina(rutinaId);

    const ejerciciosConRegistro = await Promise.all(
      ejerciciosDb.map(async ejercicio => {
        const ultimo = await obtenerUltimoRegistroPorEjercicio(ejercicio.id);
        return {
          ...ejercicio,
          ultimoPeso: ultimo?.peso,
          ultimaFecha: ultimo?.fecha,
          ultimaReps: ultimo?.repeticiones ?? null
        } as EjercicioConRegistro;
      })
    );

    setEjercicios(ejerciciosConRegistro);
    setLoading(false);
  };

  const toggleAcciones = (ejercicioId: string) => {
    setAccionesVisibles(prev => ({ ...prev, [ejercicioId]: !prev[ejercicioId] }));
  };

  const confirmarEliminarEjercicio = (ejercicioId: string) => {
    Alert.alert('Eliminar ejercicio', 'Se eliminarán también sus registros.', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Eliminar',
        style: 'destructive',
        onPress: async () => {
          await eliminarEjercicio(ejercicioId);
          if (typeof id === 'string') {
            cargarDatos(id);
          }
        }
      }
    ]);
  };

  if (typeof id !== 'string') {
    return (
      <View style={styles.container}>
        <Text>No se encontró la rutina.</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#fff' }}>
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>{rutina?.nombre ?? `Rutina ${id}`}</Text>
        <Pressable
          style={styles.smallButton}
          onPress={() => router.push({ pathname: '/ejercicio/nuevo', params: { rutinaId: id } })}
        >
          <Text style={styles.smallButtonText}>+ Ejercicio</Text>
        </Pressable>
      </View>
      {loading && <Text style={styles.subtitle}>Cargando...</Text>}
      {!loading &&
        ejercicios.map(ejercicio => (
          <View key={ejercicio.id} style={styles.card}>
            <View style={styles.cardHeader}>
              <View>
                <Text style={styles.cardTitle}>{ejercicio.nombre}</Text>
                {ejercicio.ultimaFecha && (
                  <Text style={styles.cardDate}>Último: {ejercicio.ultimaFecha.slice(0, 10)}</Text>
                )}
              </View>
              <View style={styles.metaRow}>
                <Text style={styles.cardMeta}>
                  {ejercicio.ultimoPeso ? `${ejercicio.ultimoPeso} kg` : 'Sin registro'}
                  {typeof ejercicio.ultimaReps === 'number' ? ` · ${ejercicio.ultimaReps} reps` : ''}
                </Text>
                <Pressable style={styles.iconButton} onPress={() => toggleAcciones(ejercicio.id)}>
                  <Text style={styles.iconButtonText}>...</Text>
                </Pressable>
              </View>
            </View>
            {accionesVisibles[ejercicio.id] && (
              <View style={styles.actions}>
                <Pressable
                  style={styles.button}
                  onPress={() =>
                    router.push({
                      pathname: '/registro/nuevo',
                      params: { ejercicioId: ejercicio.id, rutinaId: id }
                    })
                  }
                >
                  <Text style={styles.buttonText}>Registrar peso</Text>
                </Pressable>
                <Pressable
                  style={styles.secondaryButton}
                  onPress={() => router.push({ pathname: '/graficos', params: { ejercicioId: ejercicio.id } })}
                >
                  <Text style={styles.secondaryButtonText}>Ver progreso</Text>
                </Pressable>
                <Pressable
                  style={styles.secondaryButton}
                  onPress={() =>
                    router.push({ pathname: '/registro/historial', params: { ejercicioId: ejercicio.id } })
                  }
                >
                  <Text style={styles.secondaryButtonText}>Ver historial</Text>
                </Pressable>
                <Pressable
                  style={styles.deleteButton}
                  onPress={() => confirmarEliminarEjercicio(ejercicio.id)}
                >
                  <Text style={styles.deleteButtonText}>Eliminar ejercicio</Text>
                </Pressable>
              </View>
            )}
          </View>
        ))}
      {!loading && ejercicios.length === 0 && <Text>No hay ejercicios para esta rutina.</Text>}
    </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, backgroundColor: '#fff', gap: 12 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { fontSize: 24, fontWeight: '700', marginBottom: 8 },
  subtitle: { fontSize: 16, color: '#666' },
  card: {
    borderWidth: 1,
    borderColor: '#e5e5e5',
    borderRadius: 10,
    padding: 12,
    backgroundColor: '#fafafa'
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  cardTitle: { fontSize: 18, fontWeight: '600' },
  cardMeta: { fontSize: 16, color: '#444' },
  cardDate: { marginTop: 4, color: '#666' },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  iconButton: {
    marginLeft: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd'
  },
  iconButtonText: { fontSize: 16, color: '#111', fontWeight: '700' },
  actions: { marginTop: 10, gap: 8 },
  smallButton: {
    backgroundColor: '#111',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 8
  },
  smallButtonText: { color: '#fff', fontWeight: '700' },
  button: {
    marginTop: 10,
    backgroundColor: '#111',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center'
  },
  buttonText: { color: '#fff', fontWeight: '600' },
  secondaryButton: {
    marginTop: 8,
    borderWidth: 1,
    borderColor: '#111',
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center'
  },
  secondaryButtonText: { color: '#111', fontWeight: '600' },
  deleteButton: {
    marginTop: 8,
    borderWidth: 1,
    borderColor: '#e5e5e5',
    borderRadius: 8,
    paddingVertical: 10,
    alignItems: 'center'
  },
  deleteButtonText: { color: '#c00', fontWeight: '600' }
});
