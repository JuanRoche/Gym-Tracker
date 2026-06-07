import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { Dimensions, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { VictoryAxis, VictoryBar, VictoryChart, VictoryLine, VictoryScatter, VictoryTheme } from 'victory-native';
import { obtenerEjerciciosConRutina } from '../../src/services/ejerciciosService';
import { obtenerTodosRegistros } from '../../src/services/registrosService';
import { Ejercicio, RegistroPeso } from '../../src/models';
import {
  AggregationMode,
  aggregatePesoPorDia,
  aggregateRepsPorDia,
  aggregateVolumenPorDia,
  comparacionEjercicios,
  recordsPersonales
} from '../../src/utils/analytics';

const chartWidth = Dimensions.get('window').width - 32;

export default function GraficosDashboardScreen() {
  const { ejercicioId } = useLocalSearchParams<{ ejercicioId?: string }>();
  const router = useRouter();
  const [ejercicios, setEjercicios] = useState<Array<Ejercicio & { rutinaNombre: string | null }>>([]);
  const [registros, setRegistros] = useState<RegistroPeso[]>([]);
  const [seleccionEjercicio, setSeleccionEjercicio] = useState<string | null>(null);
  const [modoPeso, setModoPeso] = useState<AggregationMode>('max');
  const [busqueda, setBusqueda] = useState('');
  const [modoComparacion, setModoComparacion] = useState<'peso' | 'volumen'>('volumen');
  const [mostrarSelector, setMostrarSelector] = useState(false);

  const cargar = useCallback(async () => {
    const [ej, regs] = await Promise.all([obtenerEjerciciosConRutina(), obtenerTodosRegistros()]);
    setEjercicios(ej);
    setRegistros(regs);
    if (!seleccionEjercicio) {
      const fromParam = typeof ejercicioId === 'string' ? ejercicioId : null;
      const fallback = ej[0]?.id ?? null;
      setSeleccionEjercicio(fromParam ?? fallback);
    }
  }, [seleccionEjercicio, ejercicioId]);

  useFocusEffect(
    useCallback(() => {
      cargar();
    }, [cargar])
  );

  const registrosFiltrados = useMemo(() => {
    if (!seleccionEjercicio) return [];
    return registros.filter(r => r.ejercicioId === seleccionEjercicio);
  }, [registros, seleccionEjercicio]);

  const ejerciciosFiltrados = useMemo(() => {
    const term = busqueda.trim().toLowerCase();
    if (!term) return ejercicios;
    return ejercicios.filter(e => {
      const label = `${e.nombre} ${e.rutinaNombre ?? ''}`.toLowerCase();
      return label.includes(term);
    });
  }, [busqueda, ejercicios]);

  const pesoSeries = useMemo(
    () => aggregatePesoPorDia(registrosFiltrados, modoPeso),
    [registrosFiltrados, modoPeso]
  );
  const repsSeries = useMemo(() => aggregateRepsPorDia(registrosFiltrados), [registrosFiltrados]);
  const volumenSeries = useMemo(() => aggregateVolumenPorDia(registrosFiltrados), [registrosFiltrados]);

  const comparacion = useMemo(() => comparacionEjercicios(registros, ejercicios), [registros, ejercicios]);
  const comparacionOrdenada = useMemo(() => {
    if (modoComparacion === 'volumen') {
      return [...comparacion].sort((a, b) => b.volumenTotal - a.volumenTotal);
    }
    return [...comparacion].sort((a, b) => b.maxPeso - a.maxPeso);
  }, [comparacion, modoComparacion]);
  const prs = useMemo(() => recordsPersonales(registros, ejercicios), [registros, ejercicios]);

  const ejercicioSeleccionado = ejercicios.find(e => e.id === seleccionEjercicio);

  const renderEmpty = (mensaje: string) => (
    <View style={styles.emptyBox}>
      <Text style={styles.emptyText}>{mensaje}</Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.header}>
          <View>
            <Text style={styles.title}>Dashboard</Text>
            <Text style={styles.subtitle}>Progreso y volumen</Text>
          </View>
          <Pressable onPress={() => router.back()}>
            <Text style={styles.link}>Cerrar</Text>
          </Pressable>
        </View>

        <View style={styles.filters}>
          <View style={styles.filterHeader}>
            <Text style={styles.sectionLabel}>Ejercicio</Text>
            <Pressable style={styles.secondaryButton} onPress={() => setMostrarSelector(prev => !prev)}>
              <Text style={styles.secondaryButtonText}>{mostrarSelector ? 'Cerrar' : 'Buscar'}</Text>
            </Pressable>
          </View>

          {!mostrarSelector && (
            <Text style={styles.currentSelection}>
              {ejercicioSeleccionado ? `${ejercicioSeleccionado.nombre}${ejercicioSeleccionado.rutinaNombre ? ` · ${ejercicioSeleccionado.rutinaNombre}` : ''}` : 'Sin selección'}
            </Text>
          )}

          {mostrarSelector && (
            <>
              <TextInput
                placeholder="Buscar por nombre o rutina"
                value={busqueda}
                onChangeText={setBusqueda}
                style={styles.searchInput}
                autoCorrect={false}
              />
              <View style={styles.listSelect}>
                <ScrollView
                  style={{ maxHeight: 280 }}
                  nestedScrollEnabled
                  keyboardShouldPersistTaps="handled"
                  showsVerticalScrollIndicator
                >
                  {ejerciciosFiltrados.map(e => {
                    const activo = seleccionEjercicio === e.id;
                    return (
                      <Pressable
                        key={e.id}
                        style={[styles.listItem, activo && styles.listItemActive]}
                        onPress={() => {
                          setSeleccionEjercicio(e.id);
                          setMostrarSelector(false);
                        }}
                      >
                        <View style={styles.listItemRow}>
                          <Text style={activo ? styles.listItemTextActive : styles.listItemText}>{e.nombre}</Text>
                          {e.rutinaNombre && (
                            <Text style={styles.listItemBadge}>{e.rutinaNombre}</Text>
                          )}
                        </View>
                      </Pressable>
                    );
                  })}
                  {ejerciciosFiltrados.length === 0 && <Text style={styles.emptyText}>Sin coincidencias</Text>}
                </ScrollView>
              </View>
            </>
          )}
        </View>

        <View style={styles.toggleRow}>
          <Text style={styles.sectionLabel}>Modo peso</Text>
          <View style={styles.toggleButtons}>
            {(['max', 'avg'] as AggregationMode[]).map(mode => (
              <Pressable
                key={mode}
                style={[styles.toggleButton, modoPeso === mode && styles.toggleButtonActive]}
                onPress={() => setModoPeso(mode)}
              >
                <Text style={modoPeso === mode ? styles.toggleTextActive : styles.toggleText}>
                  {mode === 'max' ? 'Máximo diario' : 'Promedio diario'}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Progreso de peso</Text>
          {pesoSeries.length === 0
            ? renderEmpty('Sin datos de peso para este ejercicio')
            : (
              <VictoryChart
                width={chartWidth}
                height={240}
                theme={VictoryTheme.material}
                padding={{ top: 30, left: 50, right: 20, bottom: 50 }}
              >
                <VictoryAxis tickFormat={t => t.slice(5)} style={{ tickLabels: { angle: -30, fontSize: 10 } }} />
                <VictoryAxis dependentAxis tickFormat={t => `${t} kg`} />
                <VictoryLine
                  data={pesoSeries}
                  style={{ data: { stroke: '#111', strokeWidth: 2 } }}
                />
                <VictoryScatter data={pesoSeries} size={4} style={{ data: { fill: '#111' } }} />
              </VictoryChart>
            )}
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Volumen total por sesión</Text>
          {volumenSeries.length === 0
            ? renderEmpty('Sin volumen registrado para este ejercicio')
            : (
              <VictoryChart
                width={chartWidth}
                height={240}
                theme={VictoryTheme.material}
                padding={{ top: 30, left: 60, right: 20, bottom: 50 }}
                domainPadding={{ x: 12, y: 16 }}
              >
                <VictoryAxis tickFormat={t => t.slice(5)} style={{ tickLabels: { angle: -30, fontSize: 10 } }} />
                <VictoryAxis dependentAxis tickFormat={t => `${t}`}
                  label="Peso x Reps"
                  style={{ axisLabel: { padding: 40 } }}
                />
                <VictoryBar
                  data={volumenSeries}
                  style={{ data: { fill: '#4a90e2' } }}
                  cornerRadius={4}
                />
              </VictoryChart>
            )}
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Progreso de repeticiones</Text>
          {repsSeries.length === 0
            ? renderEmpty('Sin repeticiones registradas')
            : (
              <VictoryChart
                width={chartWidth}
                height={240}
                theme={VictoryTheme.material}
                padding={{ top: 30, left: 50, right: 20, bottom: 50 }}
              >
                <VictoryAxis tickFormat={t => t.slice(5)} style={{ tickLabels: { angle: -30, fontSize: 10 } }} />
                <VictoryAxis dependentAxis tickFormat={t => `${t} reps`} />
                <VictoryLine
                  data={repsSeries}
                  style={{ data: { stroke: '#4a90e2', strokeWidth: 2 } }}
                />
                <VictoryScatter data={repsSeries} size={4} style={{ data: { fill: '#4a90e2' } }} />
              </VictoryChart>
            )}
        </View>

        <View style={styles.toggleRow}>
          <Text style={styles.sectionLabel}>Comparar por</Text>
          <View style={styles.toggleButtons}>
            {(['volumen', 'peso'] as const).map(mode => (
              <Pressable
                key={mode}
                style={[styles.toggleButton, modoComparacion === mode && styles.toggleButtonActive]}
                onPress={() => setModoComparacion(mode)}
              >
                <Text style={modoComparacion === mode ? styles.toggleTextActive : styles.toggleText}>
                  {mode === 'volumen' ? 'Volumen total' : 'Peso máximo'}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        <View style={styles.card}>
          <View style={styles.cardHeaderRow}>
            <Text style={styles.cardTitle}>Comparación entre ejercicios</Text>
            <Text style={styles.caption}>{modoComparacion === 'volumen' ? 'Volumen total (peso x reps)' : 'Peso máximo'}</Text>
          </View>
          {comparacionOrdenada.every(c => c.maxPeso === 0 && c.volumenTotal === 0)
            ? renderEmpty('Aún no hay datos para comparar')
            : (
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <VictoryChart
                  width={Math.max(chartWidth, comparacionOrdenada.length * 60)}
                  height={260}
                  theme={VictoryTheme.material}
                  domainPadding={{ x: 18, y: 20 }}
                  padding={{ top: 30, left: 60, right: 30, bottom: 80 }}>
                  <VictoryAxis
                    tickFormat={c => c.length > 8 ? `${c.slice(0, 7)}…` : c}
                    style={{ tickLabels: { angle: -35, fontSize: 10 } }}
                  />
                  <VictoryAxis dependentAxis tickFormat={t => `${t}`} />
                  <View style={styles.legendRow}>
                    <View style={styles.legendItem}>
                      <View style={[styles.legendDot, { backgroundColor: '#111' }]} />
                      <Text style={styles.legendLabel}>
                        {modoComparacion === 'volumen' ? 'Volumen' : 'Peso máx'}
                      </Text>
                    </View>
                  </View>
                  <VictoryBar
                    data={comparacionOrdenada}
                    x="nombre"
                    y={modoComparacion === 'volumen' ? 'volumenTotal' : 'maxPeso'}
                    style={{ data: { fill: '#111' } }}
                  />
                </VictoryChart>
              </ScrollView>
            )}
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Records personales</Text>
          {prs.length === 0
            ? renderEmpty('Sin PRs registrados')
            : (
              <View style={styles.prGrid}>
                {prs.map(pr => (
                  <View key={pr.ejercicioId} style={styles.prCard}>
                    <Text style={styles.prTitle}>{pr.nombre}</Text>
                    <Text style={styles.prValue}>{pr.peso ? `${pr.peso} kg` : '—'}</Text>
                    <Text style={styles.prDate}>{pr.fecha ?? 'Sin fecha'}</Text>
                  </View>
                ))}
              </View>
            )}
        </View>

        <View style={styles.footerSpacer} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#fff' },
  container: { padding: 16, gap: 16 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { fontSize: 24, fontWeight: '700' },
  subtitle: { color: '#555', marginTop: 2 },
  link: { color: '#111', fontWeight: '700', textDecorationLine: 'underline' },
  filters: { gap: 6 },
  sectionLabel: { fontWeight: '700', color: '#222' },
  filterHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  currentSelection: { color: '#444', marginTop: 4 },
  searchInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: '#fff'
  },
  listSelect: {
    borderWidth: 1,
    borderColor: '#eee',
    borderRadius: 12,
    backgroundColor: '#fafafa',
    marginTop: 8
  },
  listItem: { paddingHorizontal: 12, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#eee' },
  listItemActive: { backgroundColor: '#1111', borderColor: '#111' },
  listItemRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  listItemText: { color: '#111', fontWeight: '600' },
  listItemTextActive: { color: '#111', fontWeight: '800' },
  listItemBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
    color: '#555'
  },
  secondaryButton: {
    borderWidth: 1,
    borderColor: '#111',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10
  },
  secondaryButtonText: { color: '#111', fontWeight: '700' },
  toggleRow: { gap: 6 },
  toggleButtons: { flexDirection: 'row', gap: 8 },
  toggleButton: {
    borderWidth: 1,
    borderColor: '#ddd',
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 10
  },
  toggleButtonActive: { backgroundColor: '#111', borderColor: '#111' },
  toggleText: { color: '#111' },
  toggleTextActive: { color: '#fff', fontWeight: '700' },
  card: {
    borderWidth: 1,
    borderColor: '#eee',
    borderRadius: 12,
    padding: 12,
    backgroundColor: '#fafafa'
  },
  cardTitle: { fontSize: 18, fontWeight: '700', marginBottom: 6 },
  cardHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  caption: { color: '#666', fontSize: 12 },
  emptyBox: {
    borderWidth: 1,
    borderColor: '#eee',
    borderRadius: 10,
    padding: 12,
    backgroundColor: '#fff'
  },
  emptyText: { color: '#777' },
  legendRow: { flexDirection: 'row', gap: 12, alignItems: 'center', marginBottom: 4 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  legendDot: { width: 10, height: 10, borderRadius: 5 },
  legendLabel: { color: '#444', fontSize: 12 },
  prGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  prCard: {
    width: '47%',
    borderWidth: 1,
    borderColor: '#eee',
    borderRadius: 10,
    padding: 10,
    backgroundColor: '#fff'
  },
  prTitle: { fontWeight: '700', color: '#222' },
  prValue: { fontSize: 18, fontWeight: '800', marginTop: 4 },
  prDate: { color: '#666', marginTop: 2 },
  footerSpacer: { height: 30 }
});
