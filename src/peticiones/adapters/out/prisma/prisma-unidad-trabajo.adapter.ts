import { Injectable } from '@nestjs/common';
import { RepositorioAcademicoPort } from '../../../application/ports/out/repositorio-academico.port';
import { UnidadTrabajoPort } from '../../../application/ports/out/unidad-trabajo.port';
import { PrismaService } from '../../../../shared/infrastructure/prisma/prisma.service';
import { PrismaAcademicoRepository } from './prisma-academico.repository';

/**
 * Adaptador de unidad de trabajo: cada callback se ejecuta dentro de un único
 * prisma.$transaction y recibe un repositorio ligado a ese TransactionClient.
 */
@Injectable()
export class PrismaUnidadTrabajoAdapter extends UnidadTrabajoPort {
  constructor(private readonly prisma: PrismaService) {
    super();
  }

  ejecutar<T>(
    trabajo: (repositorio: RepositorioAcademicoPort) => Promise<T>,
  ): Promise<T> {
    return this.prisma.$transaction((tx) =>
      trabajo(new PrismaAcademicoRepository(tx)),
    );
  }
}
