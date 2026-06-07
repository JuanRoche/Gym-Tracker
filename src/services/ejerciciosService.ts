import { executeSql, runSql } from '../db/database';
import { Ejercicio } from '../models';

export async function obtenerEjerciciosPorRutina(rutinaId: string): Promise<Ejercicio[]> {
  const rows = await executeSql<Ejercicio>('SELECT * FROM Ejercicio WHERE rutinaId = ? ORDER BY nombre', [rutinaId]);
  return rows;
}

export async function obtenerTodosEjercicios(): Promise<Ejercicio[]> {
  const rows = await executeSql<Ejercicio>('SELECT * FROM Ejercicio ORDER BY nombre');
  return rows;
}

export async function obtenerEjerciciosConRutina(): Promise<Array<Ejercicio & { rutinaNombre: string | null }>> {
  const rows = await executeSql<Ejercicio & { rutinaNombre: string | null }>(
    `SELECT e.*, r.nombre as rutinaNombre
     FROM Ejercicio e
     LEFT JOIN Rutina r ON e.rutinaId = r.id
     ORDER BY r.nombre, e.nombre`
  );
  return rows;
}

export async function obtenerEjercicioPorId(id: string): Promise<Ejercicio | null> {
  const rows = await executeSql<Ejercicio>('SELECT * FROM Ejercicio WHERE id = ? LIMIT 1', [id]);
  if (rows.length === 0) return null;
  return rows[0];
}

export async function crearEjercicio(rutinaId: string, nombre: string): Promise<Ejercicio> {
  const id = `E${Date.now()}`;
  await runSql('INSERT INTO Ejercicio (id, rutinaId, nombre) VALUES (?, ?, ?)', [id, rutinaId, nombre]);
  return { id, rutinaId, nombre };
}

export async function eliminarEjercicio(id: string) {
  await runSql('DELETE FROM RegistroPeso WHERE ejercicioId = ?', [id]);
  await runSql('DELETE FROM Ejercicio WHERE id = ?', [id]);
}

export async function actualizarEjercicio(id: string, nombre: string) {
  await runSql('UPDATE Ejercicio SET nombre = ? WHERE id = ?', [nombre, id]);
}
