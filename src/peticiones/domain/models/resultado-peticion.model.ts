import {
  AsignacionLaboratorio,
  Carrera,
  Ciclo,
  Estudiante,
  Materia,
  Matricula,
} from './academico.model';

export type TipoPaso = 'check-ok' | 'check-fail' | 'result';

export interface PasoPeticion {
  tipo: TipoPaso;
  icono: '✅' | '❌' | '🎉';
  texto: string;
}

export interface ValidacionesPeticion2 {
  carrera: boolean;
  estudiantes: boolean;
  matriculas: boolean;
}

export interface ValidacionesPeticion3 {
  ciclo: boolean;
  matriculas: boolean;
  materias: boolean;
}

export interface ResultadoPeticion1 {
  exito: true;
  pasos: PasoPeticion[];
  data: {
    carrera: Carrera;
    materias: Materia[];
  };
}

export interface ResultadoPeticion2Exitoso {
  exito: true;
  validaciones: ValidacionesPeticion2;
  pasos: PasoPeticion[];
  data: {
    carrera: Carrera;
    ciclo: Ciclo;
    estudiantes: Estudiante[];
    matriculas: Matricula[];
  };
}

export interface ResultadoPeticion2Fallido {
  exito: false;
  error: string;
  validaciones: ValidacionesPeticion2;
  pasos: PasoPeticion[];
}

export type ResultadoPeticion2 =
  | ResultadoPeticion2Exitoso
  | ResultadoPeticion2Fallido;

export interface ResultadoPeticion3Exitoso {
  exito: true;
  validaciones: ValidacionesPeticion3;
  pasos: PasoPeticion[];
  data: AsignacionLaboratorio[];
}

export interface ResultadoPeticion3Fallido {
  exito: false;
  error: string;
  validaciones: ValidacionesPeticion3;
  pasos: PasoPeticion[];
}

export type ResultadoPeticion3 =
  | ResultadoPeticion3Exitoso
  | ResultadoPeticion3Fallido;

export type ResultadoPeticion =
  | ResultadoPeticion1
  | ResultadoPeticion2
  | ResultadoPeticion3;
