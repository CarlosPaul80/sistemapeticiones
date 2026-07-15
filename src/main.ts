import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule);
  app.enableShutdownHooks();

  const port = Number(process.env.PORT) || 3000;
  await app.listen(port);

  console.log(`Servidor NestJS: http://localhost:${port}`);
  console.log(
    'Lógica: src/peticiones/application/services/peticiones.service.ts',
  );
  console.log('Modelo de datos: prisma/schema.prisma');
}

void bootstrap();
