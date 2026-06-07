import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, SafeAreaView, StyleSheet, Text, TextInput, View } from 'react-native';
import { crearRutina } from '../../src/services/rutinasService';

export default function NuevaRutinaScreen() {
  const router = useRouter();
  const [nombre, setNombre] = useState('');

  const guardar = async () => {
    const limpio = nombre.trim();
    if (!limpio) {
      Alert.alert('Ingresa un nombre para la rutina');
      return;
    }
    await crearRutina(limpio);
    router.replace('/');
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Nueva rutina</Text>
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
