import { Prisma } from '@prisma/client';
import { RepositorioAcademicoPort } from '../../../application/ports/out/repositorio-academico.port';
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

/** Adaptador de persistencia ligado al TransactionClient de Prisma. */
export class PrismaAcademicoRepository implements RepositorioAcademicoPort {
  constructor(private readonly tx: Prisma.TransactionClient) {}

  buscarCarreraPorNombre(nombre: string): Promise<Carrera | null> {
    return this.tx.carrera.findUnique({ where: { nombre } });
  }

  guardarCarrera(nombre: string, estado: string): Promise<Carrera> {
    return this.tx.carrera.upsert({
      where: { nombre },
      update: { estado },
      create: { nombre, estado },
    });
  }

  guardarMateria(nombre: string, carreraId: number): Promise<Materia> {
    return this.tx.materia.upsert({
      where: { nombre_carreraId: { nombre, carreraId } },
      update: { nombre },
      create: { nombre, carreraId },
    });
  }

  buscarCicloPorPeriodo(periodo: string): Promise<Ciclo | null> {
    return this.tx.ciclo.findUnique({ where: { periodo } });
  }

  guardarCiclo(datos: DatosCiclo): Promise<Ciclo> {
    return this.tx.ciclo.upsert({
      where: { periodo: datos.periodo },
      update: datos,
      create: datos,
    });
  }

  buscarEstudiante(
    nombre: string,
    carreraId: number,
  ): Promise<Estudiante | null> {
    return this.tx.estudiante.findFirst({
      where: { nombre, carreraId },
      orderBy: { id: 'asc' },
    });
  }

  crearEstudiante(nombre: string, carreraId: number): Promise<Estudiante> {
    return this.tx.estudiante.create({ data: { nombre, carreraId } });
  }

  guardarMatricula(datos: DatosMatricula): Promise<Matricula> {
    return this.tx.matricula.upsert({
      where: {
        estudianteId_cicloId: {
          estudianteId: datos.estudianteId,
          cicloId: datos.cicloId,
        },
      },
      update: { estado: datos.estado, lugar: datos.lugar },
      create: datos,
    });
  }

  buscarMateriasDeCarrera(
    carreraId: number,
    nombres: readonly string[],
  ): Promise<Materia[]> {
    return this.tx.materia.findMany({
      where: { carreraId, nombre: { in: [...nombres] } },
      orderBy: { id: 'asc' },
    });
  }

  contarMatriculasActivas(
    cicloId: number,
    carreraId: number,
    estado: string,
  ): Promise<number> {
    return this.tx.matricula.count({
      where: {
        cicloId,
        estado,
        estudiante: { carreraId },
      },
    });
  }

  guardarAsignacionLaboratorio(
    datos: DatosAsignacionLaboratorio,
  ): Promise<AsignacionLaboratorio> {
    return this.tx.asignacionLaboratorio.upsert({
      where: {
        materiaId_cicloId: {
          materiaId: datos.materiaId,
          cicloId: datos.cicloId,
        },
      },
      update: {
        laboratorio: datos.laboratorio,
        capacidad: datos.capacidad,
        estado: datos.estado,
      },
      create: datos,
    });
  }
}
