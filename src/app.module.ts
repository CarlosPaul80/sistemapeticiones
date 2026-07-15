import { Module } from '@nestjs/common';
import { ConsultasModule } from './consultas/consultas.module';
import { PeticionesModule } from './peticiones/peticiones.module';
import { AppController } from './app.controller';

@Module({
  imports: [PeticionesModule, ConsultasModule],
  controllers: [AppController],
})
export class AppModule {}
