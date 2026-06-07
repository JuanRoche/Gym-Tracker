import { openDatabaseAsync, type SQLiteBindParams, type SQLiteDatabase } from 'expo-sqlite';
import { Ejercicio, Rutina } from '../models';

const rutinasSeed: Rutina[] = [
  { id: 'A', nombre: 'Rutina A' },
  { id: 'B', nombre: 'Rutina B' },
  { id: 'C', nombre: 'Rutina C' }
];

const ejerciciosSeed: Ejercicio[] = [
  { id: 'A1', rutinaId: 'A', nombre: 'Press banca' },
  { id: 'A2', rutinaId: 'A', nombre: 'Sentadilla' },
  { id: 'A3', rutinaId: 'A', nombre: 'Remo con barra' },
  { id: 'B1', rutinaId: 'B', nombre: 'Press militar' },
  { id: 'B2', rutinaId: 'B', nombre: 'Peso muerto' },
  { id: 'B3', rutinaId: 'B', nombre: 'Dominadas' },
  { id: 'C1', rutinaId: 'C', nombre: 'Hip thrust' },
  { id: 'C2', rutinaId: 'C', nombre: 'Zancadas' },
  { id: 'C3', rutinaId: 'C', nombre: 'Curl bíceps' }
];

const registrosSeed = [
  // Press banca (A1)
  { id: 'R1', ejercicioId: 'A1', peso: 60, repeticiones: 10, fecha: '2024-10-05T12:00:00.000Z' },
  { id: 'R2', ejercicioId: 'A1', peso: 65, repeticiones: 9, fecha: '2024-10-12T12:00:00.000Z' },
  { id: 'R3', ejercicioId: 'A1', peso: 70, repeticiones: 8, fecha: '2024-10-19T12:00:00.000Z' },
  { id: 'R4', ejercicioId: 'A1', peso: 72.5, repeticiones: 7, fecha: '2024-10-26T12:00:00.000Z' },
  { id: 'R5', ejercicioId: 'A1', peso: 75, repeticiones: 6, fecha: '2024-11-02T12:00:00.000Z' },
  { id: 'R6', ejercicioId: 'A1', peso: 77.5, repeticiones: 6, fecha: '2024-11-09T12:00:00.000Z' },
  { id: 'R7', ejercicioId: 'A1', peso: 80, repeticiones: 5, fecha: '2024-11-16T12:00:00.000Z' },
  { id: 'R8', ejercicioId: 'A1', peso: 82.5, repeticiones: 5, fecha: '2024-11-23T12:00:00.000Z' },
  { id: 'R9', ejercicioId: 'A1', peso: 85, repeticiones: 4, fecha: '2024-11-30T12:00:00.000Z' },
  { id: 'R10', ejercicioId: 'A1', peso: 85, repeticiones: 6, fecha: '2024-12-07T12:00:00.000Z' },
  // Sentadilla (A2)
  { id: 'R11', ejercicioId: 'A2', peso: 80, repeticiones: 10, fecha: '2024-10-06T12:00:00.000Z' },
  { id: 'R12', ejercicioId: 'A2', peso: 90, repeticiones: 10, fecha: '2024-10-13T12:00:00.000Z' },
  { id: 'R13', ejercicioId: 'A2', peso: 100, repeticiones: 8, fecha: '2024-10-20T12:00:00.000Z' },
  { id: 'R14', ejercicioId: 'A2', peso: 105, repeticiones: 8, fecha: '2024-10-27T12:00:00.000Z' },
  { id: 'R15', ejercicioId: 'A2', peso: 110, repeticiones: 6, fecha: '2024-11-03T12:00:00.000Z' },
  { id: 'R16', ejercicioId: 'A2', peso: 115, repeticiones: 6, fecha: '2024-11-10T12:00:00.000Z' },
  { id: 'R17', ejercicioId: 'A2', peso: 120, repeticiones: 5, fecha: '2024-11-17T12:00:00.000Z' },
  { id: 'R18', ejercicioId: 'A2', peso: 125, repeticiones: 5, fecha: '2024-11-24T12:00:00.000Z' },
  { id: 'R19', ejercicioId: 'A2', peso: 130, repeticiones: 3, fecha: '2024-12-01T12:00:00.000Z' },
  // Peso muerto (B2)
  { id: 'R20', ejercicioId: 'B2', peso: 110, repeticiones: 5, fecha: '2024-10-07T12:00:00.000Z' },
  { id: 'R21', ejercicioId: 'B2', peso: 120, repeticiones: 5, fecha: '2024-10-14T12:00:00.000Z' },
  { id: 'R22', ejercicioId: 'B2', peso: 125, repeticiones: 5, fecha: '2024-10-21T12:00:00.000Z' },
  { id: 'R23', ejercicioId: 'B2', peso: 130, repeticiones: 4, fecha: '2024-10-28T12:00:00.000Z' },
  { id: 'R24', ejercicioId: 'B2', peso: 135, repeticiones: 4, fecha: '2024-11-04T12:00:00.000Z' },
  { id: 'R25', ejercicioId: 'B2', peso: 140, repeticiones: 3, fecha: '2024-11-11T12:00:00.000Z' },
  { id: 'R26', ejercicioId: 'B2', peso: 145, repeticiones: 3, fecha: '2024-11-18T12:00:00.000Z' },
  { id: 'R27', ejercicioId: 'B2', peso: 150, repeticiones: 2, fecha: '2024-11-25T12:00:00.000Z' },
  // Dominadas (B3)
  { id: 'R28', ejercicioId: 'B3', peso: 0, repeticiones: 6, fecha: '2024-10-08T12:00:00.000Z' },
  { id: 'R29', ejercicioId: 'B3', peso: 0, repeticiones: 7, fecha: '2024-10-15T12:00:00.000Z' },
  { id: 'R30', ejercicioId: 'B3', peso: 0, repeticiones: 8, fecha: '2024-10-22T12:00:00.000Z' },
  { id: 'R31', ejercicioId: 'B3', peso: 0, repeticiones: 10, fecha: '2024-10-29T12:00:00.000Z' },
  { id: 'R32', ejercicioId: 'B3', peso: 5, repeticiones: 6, fecha: '2024-11-05T12:00:00.000Z' },
  { id: 'R33', ejercicioId: 'B3', peso: 7.5, repeticiones: 5, fecha: '2024-11-12T12:00:00.000Z' },
  { id: 'R34', ejercicioId: 'B3', peso: 10, repeticiones: 5, fecha: '2024-11-19T12:00:00.000Z' },
  // Curl bíceps (C3)
  { id: 'R35', ejercicioId: 'C3', peso: 12, repeticiones: 15, fecha: '2024-10-09T12:00:00.000Z' },
  { id: 'R36', ejercicioId: 'C3', peso: 14, repeticiones: 12, fecha: '2024-10-16T12:00:00.000Z' },
  { id: 'R37', ejercicioId: 'C3', peso: 16, repeticiones: 12, fecha: '2024-10-23T12:00:00.000Z' },
  { id: 'R38', ejercicioId: 'C3', peso: 18, repeticiones: 10, fecha: '2024-10-30T12:00:00.000Z' },
  { id: 'R39', ejercicioId: 'C3', peso: 20, repeticiones: 10, fecha: '2024-11-06T12:00:00.000Z' },
  { id: 'R40', ejercicioId: 'C3', peso: 22, repeticiones: 8, fecha: '2024-11-13T12:00:00.000Z' },
  { id: 'R41', ejercicioId: 'C3', peso: 24, repeticiones: 8, fecha: '2024-11-20T12:00:00.000Z' },
  { id: 'R42', ejercicioId: 'C3', peso: 24, repeticiones: 10, fecha: '2024-11-27T12:00:00.000Z' }
];

let dbPromise: Promise<SQLiteDatabase> | null = null;
let initialized = false;

async function getDb(): Promise<SQLiteDatabase> {
  if (!dbPromise) {
    dbPromise = openDatabaseAsync('gymtracker.db');
  }
  return dbPromise;
}

export async function ensureDatabase() {
  if (initialized) return;
  const db = await getDb();

  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS Rutina (id TEXT PRIMARY KEY NOT NULL, nombre TEXT);
    CREATE TABLE IF NOT EXISTS Ejercicio (id TEXT PRIMARY KEY NOT NULL, rutinaId TEXT, nombre TEXT);
    CREATE TABLE IF NOT EXISTS RegistroPeso (id TEXT PRIMARY KEY NOT NULL, ejercicioId TEXT, peso REAL, repeticiones INTEGER, fecha TEXT);
  `);

   // Ensure repeticiones column exists (for older installs).
  try {
    await db.execAsync('ALTER TABLE RegistroPeso ADD COLUMN repeticiones INTEGER');
  } catch {
    // ignore if already exists
  }

  const rutinasCount = await db.getFirstAsync<{ count: number }>('SELECT COUNT(*) as count FROM Rutina');
  if (!rutinasCount || rutinasCount.count === 0) {
    for (const rutina of rutinasSeed) {
      await db.runAsync('INSERT INTO Rutina (id, nombre) VALUES (?, ?);', rutina.id, rutina.nombre);
    }
  }

  const ejerciciosCount = await db.getFirstAsync<{ count: number }>('SELECT COUNT(*) as count FROM Ejercicio');
  if (!ejerciciosCount || ejerciciosCount.count === 0) {
    for (const ejercicio of ejerciciosSeed) {
      await db.runAsync('INSERT INTO Ejercicio (id, rutinaId, nombre) VALUES (?, ?, ?);',
        ejercicio.id,
        ejercicio.rutinaId,
        ejercicio.nombre
      );
    }
  }

  const registrosCount = await db.getFirstAsync<{ count: number }>('SELECT COUNT(*) as count FROM RegistroPeso');
  if (!registrosCount || registrosCount.count === 0) {
    for (const reg of registrosSeed) {
      await db.runAsync(
        'INSERT INTO RegistroPeso (id, ejercicioId, peso, repeticiones, fecha) VALUES (?, ?, ?, ?, ?);',
        reg.id,
        reg.ejercicioId,
        reg.peso,
        reg.repeticiones,
        reg.fecha
      );
    }
  }

  initialized = true;
}

export async function executeSql<T = any>(query: string, params: SQLiteBindParams = []): Promise<T[]> {
  await ensureDatabase();
  const db = await getDb();
  return db.getAllAsync<T>(query, params);
}

export async function runSql(query: string, params: SQLiteBindParams = []) {
  await ensureDatabase();
  const db = await getDb();
  return db.runAsync(query, params);
}
