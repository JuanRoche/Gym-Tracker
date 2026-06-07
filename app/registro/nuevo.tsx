import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  View
} from 'react-native';
import { obtenerEjercicioPorId } from '../../src/services/ejerciciosService';
import { insertarRegistroPeso } from '../../src/services/registrosService';
import { Ejercicio } from '../../src/models';

export default function RegistrarPesoScreen() {
  const { ejercicioId } = useLocalSearchParams<{ ejercicioId?: string }>();
  const router = useRouter();
  const [ejercicio, setEjercicio] = useState<Ejercicio | null>(null);
  const [peso, setPeso] = useState('');
  const [reps, setReps] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (typeof ejercicioId === 'string') {
      cargarEjercicio(ejercicioId);
    }
  }, [ejercicioId]);

  const cargarEjercicio = async (id: string) => {
    const data = await obtenerEjercicioPorId(id);
    setEjercicio(data);
  };

  const guardar = async () => {
    if (!ejercicioId) return;
    const valor = parseFloat(peso);
    const repeticiones = reps.trim() ? parseInt(reps, 10) : null;
    if (Number.isNaN(valor)) {
      setError('Ingresa un peso válido.');
      return;
    }
    await insertarRegistroPeso(ejercicioId, valor, Number.isNaN(repeticiones) ? null : repeticiones);
    router.back();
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
      <View style={styles.content}>
        <Text style={styles.title}>Registrar peso</Text>
        <Text style={styles.subtitle}>{ejercicio?.nombre ?? ejercicioId}</Text>

        <TextInput
          style={styles.input}
          placeholder="Peso en kg"
          keyboardType="numeric"
          value={peso}
          onChangeText={text => {
            setError('');
            setPeso(text);
          }}
        />
        <TextInput
          style={styles.input}
          placeholder="Repeticiones"
          keyboardType="numeric"
          value={reps}
          onChangeText={text => {
            setError('');
            setReps(text);
          }}
        />
        {error ? <Text style={styles.error}>{error}</Text> : null}

        <Pressable style={styles.button} onPress={guardar}>
          <Text style={styles.buttonText}>Guardar</Text>
        </Pressable>

        <Pressable style={styles.link} onPress={() => router.back()}>
          <Text style={styles.linkText}>Volver</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  content: { flex: 1, padding: 20, gap: 12 },
  title: { fontSize: 24, fontWeight: '700' },
  subtitle: { fontSize: 16, color: '#444' },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    padding: 12,
    fontSize: 16
  },
  error: { color: '#c00' },
  button: {
    backgroundColor: '#111',
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center'
  },
  buttonText: { color: '#fff', fontWeight: '600', fontSize: 16 },
  link: { alignItems: 'center' },
  linkText: { color: '#111', textDecorationLine: 'underline' }
});
