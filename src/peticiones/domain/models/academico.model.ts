export interface Carrera {
  id: number;
  nombre: string;
  estado: string;
  creadoEn: Date;
}

export interface Materia {
  id: number;
  nombre: string;
  carreraId: number;
}

export interface Ciclo {
  id: number;
  periodo: string;
  estado: string;
  fechaInicio: string;
  fechaFin: string;
  creadoEn: Date;
}

export interface Estudiante {
  id: number;
  nombre: string;
  carreraId: number;
  creadoEn: Date;
}

export interface Matricula {
  id: number;
  estudianteId: number;
  cicloId: number;
  estado: string;
  lugar: string;
  creadoEn: Date;
}

export interface AsignacionLaboratorio {
  id: number;
  laboratorio: string;
  materiaId: number;
  cicloId: number;
  capacidad: number;
  estado: string;
  creadoEn: Date;
}

export interface DatosCiclo {
  periodo: string;
  estado: string;
  fechaInicio: string;
  fechaFin: string;
}

export interface DatosMatricula {
  estudianteId: number;
  cicloId: number;
  estado: string;
  lugar: string;
}

export interface DatosAsignacionLaboratorio {
  laboratorio: string;
  materiaId: number;
  cicloId: number;
  capacidad: number;
  estado: string;
}
