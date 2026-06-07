export type Rutina = {
  id: string;
  nombre: string;
};

export type Ejercicio = {
  id: string;
  rutinaId: string;
  nombre: string;
};

export type RegistroPeso = {
  id: string;
  ejercicioId: string;
  peso: number;
  repeticiones: number | null;
  fecha: string;
};
