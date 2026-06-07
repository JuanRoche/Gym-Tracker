import { Ejercicio, RegistroPeso } from '../models';

export type AggregationMode = 'max' | 'avg';

function keyByDate(fecha: string) {
  return fecha.slice(0, 10);
}

export function aggregatePesoPorDia(
  registros: RegistroPeso[],
  mode: AggregationMode = 'max'
): { x: string; y: number }[] {
  const grouped: Record<string, number[]> = {};
  registros.forEach(r => {
    const k = keyByDate(r.fecha);
    if (!grouped[k]) grouped[k] = [];
    grouped[k].push(r.peso);
  });

  return Object.entries(grouped)
    .map(([fecha, valores]) => {
      const y = mode === 'avg'
        ? valores.reduce((a, b) => a + b, 0) / valores.length
        : Math.max(...valores);
      return { x: fecha, y: Number(y.toFixed(2)) };
    })
    .sort((a, b) => a.x.localeCompare(b.x));
}

export function aggregateRepsPorDia(registros: RegistroPeso[]): { x: string; y: number }[] {
  const grouped: Record<string, number[]> = {};
  registros.forEach(r => {
    const k = keyByDate(r.fecha);
    if (!grouped[k]) grouped[k] = [];
    if (typeof r.repeticiones === 'number') grouped[k].push(r.repeticiones);
  });

  return Object.entries(grouped)
    .map(([fecha, valores]) => ({ x: fecha, y: Math.max(...valores) }))
    .sort((a, b) => a.x.localeCompare(b.x));
}

export function aggregateVolumenPorDia(registros: RegistroPeso[]): { x: string; y: number }[] {
  const grouped: Record<string, number> = {};
  registros.forEach(r => {
    const reps = typeof r.repeticiones === 'number' ? r.repeticiones : 0;
    const k = keyByDate(r.fecha);
    grouped[k] = (grouped[k] ?? 0) + r.peso * reps;
  });

  return Object.entries(grouped)
    .map(([fecha, valor]) => ({ x: fecha, y: Number(valor.toFixed(1)) }))
    .sort((a, b) => a.x.localeCompare(b.x));
}

export function comparacionEjercicios(
  registros: RegistroPeso[],
  ejercicios: Ejercicio[]
): { id: string; nombre: string; maxPeso: number; volumenTotal: number }[] {
  const grouped: Record<string, { max: number; vol: number }> = {};
  registros.forEach(r => {
    const reps = typeof r.repeticiones === 'number' ? r.repeticiones : 0;
    const prev = grouped[r.ejercicioId] ?? { max: 0, vol: 0 };
    grouped[r.ejercicioId] = {
      max: Math.max(prev.max, r.peso),
      vol: prev.vol + r.peso * reps
    };
  });

  return ejercicios.map(e => ({
    id: e.id,
    nombre: e.nombre,
    maxPeso: Number((grouped[e.id]?.max ?? 0).toFixed(1)),
    volumenTotal: Number((grouped[e.id]?.vol ?? 0).toFixed(1))
  }));
}

export function recordsPersonales(
  registros: RegistroPeso[],
  ejercicios: Ejercicio[]
): { ejercicioId: string; nombre: string; peso: number; fecha: string | null }[] {
  const best: Record<string, { peso: number; fecha: string }> = {};
  registros.forEach(r => {
    const current = best[r.ejercicioId];
    if (!current || r.peso > current.peso) {
      best[r.ejercicioId] = { peso: r.peso, fecha: r.fecha };
    }
  });

  return ejercicios.map(e => ({
    ejercicioId: e.id,
    nombre: e.nombre,
    peso: best[e.id]?.peso ?? 0,
    fecha: best[e.id]?.fecha ? best[e.id].fecha.slice(0, 10) : null
  }));
}
