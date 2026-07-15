import {
  AsignacionLaboratorioConRelaciones,
  CarreraConMaterias,
  CicloRegistro,
  EstudianteConCarrera,
  MateriaConCarrera,
  MatriculaConRelaciones,
} from '../../../domain/models/consulta.models';

export abstract class ConsultaAcademicaPort {
  abstract listarCarreras(): Promise<CarreraConMaterias[]>;

  abstract listarMaterias(): Promise<MateriaConCarrera[]>;

  abstract listarCiclos(): Promise<CicloRegistro[]>;

  abstract listarEstudiantes(): Promise<EstudianteConCarrera[]>;

  abstract listarMatriculas(): Promise<MatriculaConRelaciones[]>;

  abstract listarLaboratorios(): Promise<
    AsignacionLaboratorioConRelaciones[]
  >;

  abstract contarCarreras(): Promise<number>;

  abstract contarMaterias(): Promise<number>;

  abstract contarEstudiantes(): Promise<number>;

  abstract contarLaboratorios(): Promise<number>;

  abstract reiniciarBaseDeDatos(): Promise<void>;
}
