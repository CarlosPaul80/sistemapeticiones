export interface MateriaRegistro {
  id: number;
  nombre: string;
  carreraId: number;
}

export interface CarreraRegistro {
  id: number;
  nombre: string;
  estado: string;
  creadoEn: Date;
}

export interface CicloRegistro {
  id: number;
  periodo: string;
  estado: string;
  fechaInicio: string;
  fechaFin: string;
  creadoEn: Date;
}

export interface EstudianteRegistro {
  id: number;
  nombre: string;
  carreraId: number;
  creadoEn: Date;
}

export interface CarreraConMaterias extends CarreraRegistro {
  materias: MateriaRegistro[];
}

export interface MateriaConCarrera extends MateriaRegistro {
  carrera: CarreraRegistro;
}

export interface EstudianteConCarrera extends EstudianteRegistro {
  carrera: CarreraRegistro;
}

export interface MatriculaConRelaciones {
  id: number;
  estudianteId: number;
  cicloId: number;
  estado: string;
  lugar: string;
  creadoEn: Date;
  estudiante: EstudianteRegistro;
  ciclo: CicloRegistro;
}

export interface AsignacionLaboratorioConRelaciones {
  id: number;
  laboratorio: string;
  materiaId: number;
  cicloId: number;
  capacidad: number;
  estado: string;
  creadoEn: Date;
  materia: MateriaRegistro;
  ciclo: CicloRegistro;
}

export type DatosEntidad =
  | CarreraConMaterias[]
  | MateriaConCarrera[]
  | CicloRegistro[]
  | EstudianteConCarrera[]
  | MatriculaConRelaciones[]
  | AsignacionLaboratorioConRelaciones[];

export interface EstadisticasAcademicas {
  carreras: number;
  materias: number;
  estudiantes: number;
  labs: number;
}

export interface ResultadoReinicio {
  exito: true;
  mensaje: string;
}
