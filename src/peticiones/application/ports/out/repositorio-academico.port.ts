import {
  AsignacionLaboratorio,
  Carrera,
  Ciclo,
  DatosAsignacionLaboratorio,
  DatosCiclo,
  DatosMatricula,
  Estudiante,
  Materia,
  Matricula,
} from '../../../domain/models/academico.model';

/**
 * Puerto de salida de persistencia. El núcleo desconoce si la implementación
 * usa Prisma, SQLite u otra tecnología.
 */
export interface RepositorioAcademicoPort {
  buscarCarreraPorNombre(nombre: string): Promise<Carrera | null>;

  guardarCarrera(nombre: string, estado: string): Promise<Carrera>;

  guardarMateria(nombre: string, carreraId: number): Promise<Materia>;

  buscarCicloPorPeriodo(periodo: string): Promise<Ciclo | null>;

  guardarCiclo(datos: DatosCiclo): Promise<Ciclo>;

  buscarEstudiante(
    nombre: string,
    carreraId: number,
  ): Promise<Estudiante | null>;

  crearEstudiante(nombre: string, carreraId: number): Promise<Estudiante>;

  guardarMatricula(datos: DatosMatricula): Promise<Matricula>;

  buscarMateriasDeCarrera(
    carreraId: number,
    nombres: readonly string[],
  ): Promise<Materia[]>;

  contarMatriculasActivas(
    cicloId: number,
    carreraId: number,
    estado: string,
  ): Promise<number>;

  guardarAsignacionLaboratorio(
    datos: DatosAsignacionLaboratorio,
  ): Promise<AsignacionLaboratorio>;
}
