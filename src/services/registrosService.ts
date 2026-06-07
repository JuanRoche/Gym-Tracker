import { executeSql, runSql } from '../db/database';
import { RegistroPeso } from '../models';

export async function insertarRegistroPeso(ejercicioId: string, peso: number, repeticiones: number | null) {
  const id = `${Date.now()}`;
  const fecha = new Date().toISOString();
  await runSql(
    'INSERT INTO RegistroPeso (id, ejercicioId, peso, repeticiones, fecha) VALUES (?, ?, ?, ?, ?)',
    [id, ejercicioId, peso, repeticiones, fecha]
  );
  return { id, fecha };
}

export async function actualizarRegistroPeso(id: string, peso: number, repeticiones: number | null) {
  await runSql('UPDATE RegistroPeso SET peso = ?, repeticiones = ? WHERE id = ?', [
    peso,
    repeticiones,
    id
  ]);
}

export async function eliminarRegistro(id: string) {
  await runSql('DELETE FROM RegistroPeso WHERE id = ?', [id]);
}

export async function obtenerUltimoRegistroPorEjercicio(
  ejercicioId: string
): Promise<RegistroPeso | null> {
  const rows = await executeSql<RegistroPeso>(
    'SELECT * FROM RegistroPeso WHERE ejercicioId = ? ORDER BY fecha DESC LIMIT 1',
    [ejercicioId]
  );
  if (rows.length === 0) return null;
  return rows[0];
}

export async function obtenerRegistrosPorEjercicio(
  ejercicioId: string
): Promise<RegistroPeso[]> {
  const rows = await executeSql<RegistroPeso>(
    'SELECT * FROM RegistroPeso WHERE ejercicioId = ? ORDER BY fecha DESC',
    [ejercicioId]
  );
  return rows;
}

export async function obtenerTodosRegistros(): Promise<RegistroPeso[]> {
  const rows = await executeSql<RegistroPeso>('SELECT * FROM RegistroPeso ORDER BY fecha ASC');
  return rows;
}

export async function obtenerUltimaRutinaRegistrada(): Promise<{ rutinaId: string; fecha: string } | null> {
  const rows = await executeSql<{ rutinaId: string; fecha: string }>(
    `SELECT e.rutinaId as rutinaId, MAX(r.fecha) as fecha
     FROM RegistroPeso r
     INNER JOIN Ejercicio e ON r.ejercicioId = e.id
     GROUP BY e.rutinaId
     ORDER BY fecha DESC
     LIMIT 1`
  );
  if (rows.length === 0) return null;
  return rows[0];
}
