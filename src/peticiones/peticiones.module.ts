import { Module } from '@nestjs/common';
import { PrismaModule } from '../shared/infrastructure/prisma/prisma.module';
import { PeticionesController } from './adapters/in/http/peticiones.controller';
import { PrismaUnidadTrabajoAdapter } from './adapters/out/prisma/prisma-unidad-trabajo.adapter';
import { PeticionesUseCase } from './application/ports/in/peticiones.use-case';
import { UnidadTrabajoPort } from './application/ports/out/unidad-trabajo.port';
import { PeticionesService } from './application/services/peticiones.service';

@Module({
  imports: [PrismaModule],
  controllers: [PeticionesController],
  providers: [
    PrismaUnidadTrabajoAdapter,
    {
      provide: UnidadTrabajoPort,
      useExisting: PrismaUnidadTrabajoAdapter,
    },
    {
      provide: PeticionesUseCase,
      inject: [UnidadTrabajoPort],
      useFactory: (unidadTrabajo: UnidadTrabajoPort) =>
        new PeticionesService(unidadTrabajo),
    },
  ],
  exports: [PeticionesUseCase],
})
export class PeticionesModule {}
