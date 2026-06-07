import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

export default function RootLayout() {
  return (
    <>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: '#f5f5f5' },
          headerTitleStyle: { fontWeight: '600' },
          headerTintColor: '#111'
        }}
      >
        <Stack.Screen name="index" options={{ title: 'Rutinas' }} />
        <Stack.Screen name="rutina/[id]" options={{ title: 'Rutina' }} />
        <Stack.Screen name="rutina/nueva" options={{ title: 'Nueva rutina' }} />
        <Stack.Screen name="ejercicio/nuevo" options={{ title: 'Nuevo ejercicio' }} />
        <Stack.Screen name="registro/nuevo" options={{ title: 'Registrar peso' }} />
        <Stack.Screen name="registro/historial" options={{ title: 'Historial' }} />
        <Stack.Screen name="registro/editar" options={{ title: 'Editar registro' }} />
        <Stack.Screen name="graficos/index" options={{ title: 'Dashboard' }} />
      </Stack>
    </>
  );
}
