import { Module } from '@nestjs/common';
import { ConsultasModule } from './consultas/consultas.module';
import { PeticionesModule } from './peticiones/peticiones.module';

@Module({
  imports: [PeticionesModule, ConsultasModule],
})
export class AppModule {}
