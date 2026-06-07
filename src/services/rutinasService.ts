import { executeSql, runSql } from '../db/database';
import { Rutina } from '../models';

export async function obtenerRutinas(): Promise<Rutina[]> {
  const rows = await executeSql<Rutina>('SELECT * FROM Rutina ORDER BY nombre');
  return rows;
}

export async function obtenerRutinaPorId(id: string): Promise<Rutina | null> {
  const rows = await executeSql<Rutina>('SELECT * FROM Rutina WHERE id = ? LIMIT 1', [id]);
  if (rows.length === 0) return null;
  return rows[0];
}

export async function crearRutina(nombre: string): Promise<Rutina> {
  const id = `R${Date.now()}`;
  await runSql('INSERT INTO Rutina (id, nombre) VALUES (?, ?)', [id, nombre]);
  return { id, nombre };
}

export async function eliminarRutina(id: string) {
  // Delete registros linked to exercises of this rutina first, then exercises, then rutina.
  await runSql(
    'DELETE FROM RegistroPeso WHERE ejercicioId IN (SELECT id FROM Ejercicio WHERE rutinaId = ?)',
    [id]
  );
  await runSql('DELETE FROM Ejercicio WHERE rutinaId = ?', [id]);
  await runSql('DELETE FROM Rutina WHERE id = ?', [id]);
}

export async function actualizarRutina(id: string, nombre: string) {
  await runSql('UPDATE Rutina SET nombre = ? WHERE id = ?', [nombre, id]);
}
