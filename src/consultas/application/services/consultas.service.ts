import { Injectable } from '@nestjs/common';
import {
  DatosEntidad,
  EstadisticasAcademicas,
  ResultadoReinicio,
} from '../../domain/models/consulta.models';
import { ConsultaAcademicaPort } from '../ports/out/consulta-academica.port';

@Injectable()
export class ConsultasService {
  constructor(private readonly consultas: ConsultaAcademicaPort) {}

  async listarEntidad(entidad: string): Promise<DatosEntidad | null> {
    switch (entidad) {
      case 'carreras':
        return this.consultas.listarCarreras();
      case 'materias':
        return this.consultas.listarMaterias();
      case 'ciclos':
        return this.consultas.listarCiclos();
      case 'estudiantes':
        return this.consultas.listarEstudiantes();
      case 'matriculas':
        return this.consultas.listarMatriculas();
      case 'laboratorios':
        return this.consultas.listarLaboratorios();
      default:
        return null;
    }
  }

  async obtenerEstadisticas(): Promise<EstadisticasAcademicas> {
    const [carreras, materias, estudiantes, labs] = await Promise.all([
      this.consultas.contarCarreras(),
      this.consultas.contarMaterias(),
      this.consultas.contarEstudiantes(),
      this.consultas.contarLaboratorios(),
    ]);

    return { carreras, materias, estudiantes, labs };
  }

  async reiniciarBaseDeDatos(): Promise<ResultadoReinicio> {
    await this.consultas.reiniciarBaseDeDatos();

    return {
      exito: true,
      mensaje: 'Base de datos reiniciada correctamente',
    };
  }
}
