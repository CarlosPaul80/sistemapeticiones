import { Injectable } from '@nestjs/common';
import { ConsultaAcademicaPort } from '../../../application/ports/out/consulta-academica.port';
import {
  AsignacionLaboratorioConRelaciones,
  CarreraConMaterias,
  CicloRegistro,
  EstudianteConCarrera,
  MateriaConCarrera,
  MatriculaConRelaciones,
} from '../../../domain/models/consulta.models';
import { PrismaService } from '../../../../shared/infrastructure/prisma/prisma.service';

@Injectable()
export class PrismaConsultasAdapter extends ConsultaAcademicaPort {
  constructor(private readonly prisma: PrismaService) {
    super();
  }

  listarCarreras(): Promise<CarreraConMaterias[]> {
    return this.prisma.carrera.findMany({
      include: { materias: true },
      orderBy: { id: 'asc' },
    });
  }

  listarMaterias(): Promise<MateriaConCarrera[]> {
    return this.prisma.materia.findMany({
      include: { carrera: true },
      orderBy: { id: 'asc' },
    });
  }

  listarCiclos(): Promise<CicloRegistro[]> {
    return this.prisma.ciclo.findMany({ orderBy: { id: 'asc' } });
  }

  listarEstudiantes(): Promise<EstudianteConCarrera[]> {
    return this.prisma.estudiante.findMany({
      include: { carrera: true },
      orderBy: { id: 'asc' },
    });
  }

  listarMatriculas(): Promise<MatriculaConRelaciones[]> {
    return this.prisma.matricula.findMany({
      include: { estudiante: true, ciclo: true },
      orderBy: { id: 'asc' },
    });
  }

  listarLaboratorios(): Promise<AsignacionLaboratorioConRelaciones[]> {
    return this.prisma.asignacionLaboratorio.findMany({
      include: { materia: true, ciclo: true },
      orderBy: { id: 'asc' },
    });
  }

  contarCarreras(): Promise<number> {
    return this.prisma.carrera.count();
  }

  contarMaterias(): Promise<number> {
    return this.prisma.materia.count();
  }

  contarEstudiantes(): Promise<number> {
    return this.prisma.estudiante.count();
  }

  contarLaboratorios(): Promise<number> {
    return this.prisma.asignacionLaboratorio.count();
  }

  async reiniciarBaseDeDatos(): Promise<void> {
    await this.prisma.$transaction([
      this.prisma.asignacionLaboratorio.deleteMany(),
      this.prisma.matricula.deleteMany(),
      this.prisma.estudiante.deleteMany(),
      this.prisma.ciclo.deleteMany(),
      this.prisma.materia.deleteMany(),
      this.prisma.carrera.deleteMany(),
    ]);
  }
}
