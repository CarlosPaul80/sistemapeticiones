import { Module } from '@nestjs/common';
import { PrismaModule } from '../shared/infrastructure/prisma/prisma.module';
import { ConsultasController } from './adapters/in/http/consultas.controller';
import { PrismaConsultasAdapter } from './adapters/out/prisma/prisma-consultas.adapter';
import { ConsultaAcademicaPort } from './application/ports/out/consulta-academica.port';
import { ConsultasService } from './application/services/consultas.service';

@Module({
  imports: [PrismaModule],
  controllers: [ConsultasController],
  providers: [
    ConsultasService,
    PrismaConsultasAdapter,
    {
      provide: ConsultaAcademicaPort,
      useExisting: PrismaConsultasAdapter,
    },
  ],
  exports: [ConsultasService],
})
export class ConsultasModule {}
