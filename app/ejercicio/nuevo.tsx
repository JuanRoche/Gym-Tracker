import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, Pressable, SafeAreaView, StyleSheet, Text, TextInput, View } from 'react-native';
import { crearEjercicio } from '../../src/services/ejerciciosService';
import { obtenerRutinaPorId } from '../../src/services/rutinasService';
import { Rutina } from '../../src/models';

export default function NuevoEjercicioScreen() {
  const { rutinaId } = useLocalSearchParams<{ rutinaId?: string }>();
  const router = useRouter();
  const [rutina, setRutina] = useState<Rutina | null>(null);
  const [nombre, setNombre] = useState('');

  useEffect(() => {
    if (typeof rutinaId === 'string') {
      obtenerRutinaPorId(rutinaId).then(setRutina);
    }
  }, [rutinaId]);

  const guardar = async () => {
    const limpio = nombre.trim();
    if (!rutinaId) return;
    if (!limpio) {
      Alert.alert('Ingresa un nombre para el ejercicio');
      return;
    }
    await crearEjercicio(rutinaId, limpio);
    // Vuelve a la rutina sin apilar pantallas duplicadas; useFocusEffect recarga la lista.
    router.back();
  };

  if (typeof rutinaId !== 'string') {
    return (
      <SafeAreaView style={styles.container}>
        <Text>No se encontró la rutina.</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Nuevo ejercicio</Text>
        <Text style={styles.subtitle}>{rutina?.nombre ?? `Rutina ${rutinaId}`}</Text>
        <TextInput
          placeholder="Nombre"
          style={styles.input}
          value={nombre}
          onChangeText={setNombre}
          autoFocus
        />
        <Pressable style={styles.button} onPress={guardar}>
          <Text style={styles.buttonText}>Guardar</Text>
        </Pressable>
        <Pressable style={styles.link} onPress={() => router.back()}>
          <Text style={styles.linkText}>Cancelar</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  content: { flex: 1, padding: 20, gap: 12 },
  title: { fontSize: 24, fontWeight: '700' },
  subtitle: { color: '#555' },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    padding: 12,
    fontSize: 16
  },
  button: {
    backgroundColor: '#111',
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center'
  },
  buttonText: { color: '#fff', fontWeight: '700', fontSize: 16 },
  link: { alignItems: 'center' },
  linkText: { color: '#111', textDecorationLine: 'underline' }
});
