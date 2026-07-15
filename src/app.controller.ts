import { Controller, Get } from '@nestjs/common';

/** Catálogo de la API para que la revisión pueda comenzar desde GET /. */
@Controller()
export class AppController {
  @Get()
  obtenerInformacion() {
    return {
      nombre: 'Sistema de Peticiones Académicas',
      tecnologias: [
        'NestJS',
        'TypeScript',
        'Arquitectura Hexagonal',
        'Prisma ORM',
        'SQLite',
      ],
      revision: {
        reglas:
          'src/peticiones/application/services/peticiones.service.ts',
        transaccion:
          'src/peticiones/adapters/out/prisma/prisma-unidad-trabajo.adapter.ts',
        modelo: 'prisma/schema.prisma',
      },
      flujo: [
        '1. POST /api/peticion1',
        '2. POST /api/peticion2',
        '3. POST /api/peticion3',
      ],
      endpoints: {
        peticiones: [
          'POST /api/peticion1',
          'POST /api/peticion2',
          'POST /api/peticion3',
        ],
        consultas: [
          'GET /api/data/carreras',
          'GET /api/data/materias',
          'GET /api/data/ciclos',
          'GET /api/data/estudiantes',
          'GET /api/data/matriculas',
          'GET /api/data/laboratorios',
          'GET /api/stats',
        ],
        utilidad: 'DELETE /api/reset',
      },
    };
  }
}
