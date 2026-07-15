import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { PrismaUnidadTrabajoAdapter } from '../src/peticiones/adapters/out/prisma/prisma-unidad-trabajo.adapter';
import { PrismaService } from '../src/shared/infrastructure/prisma/prisma.service';

describe('Sistema de peticiones (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const modulo = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = modulo.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await request(app.getHttpServer()).delete('/api/reset').expect(200);
    await app.close();
  });

  it('revierte toda la transacción cuando ocurre un error', async () => {
    const prisma = app.get(PrismaService);
    const unidadTrabajo = new PrismaUnidadTrabajoAdapter(prisma);
    const nombre = 'Carrera temporal para rollback';

    await expect(
      unidadTrabajo.ejecutar(async (repositorio) => {
        await repositorio.guardarCarrera(nombre, 'Activa');
        throw new Error('Fallo provocado por la prueba');
      }),
    ).rejects.toThrow('Fallo provocado por la prueba');

    await expect(
      prisma.carrera.findUnique({ where: { nombre } }),
    ).resolves.toBeNull();
  });

  it('cumple P1, P2 y P3 en orden, con precondiciones e idempotencia', async () => {
    const servidor = app.getHttpServer();
    const informacion = await request(servidor).get('/').expect(200);
    expect(informacion.body.tecnologias).toContain('Arquitectura Hexagonal');
    expect(informacion.body.flujo).toEqual([
      '1. POST /api/peticion1',
      '2. POST /api/peticion2',
      '3. POST /api/peticion3',
    ]);

    await request(servidor).delete('/api/reset').expect(200);

    const p2SinCarrera = await request(servidor)
      .post('/api/peticion2')
      .expect(422);
    expect(p2SinCarrera.body).toMatchObject({
      exito: false,
      validaciones: {
        carrera: false,
        estudiantes: false,
        matriculas: false,
      },
    });

    await request(servidor).post('/api/peticion1').expect(200);
    await request(servidor).post('/api/peticion1').expect(200);
    expect((await request(servidor).get('/api/data/carreras')).body).toHaveLength(
      1,
    );
    expect((await request(servidor).get('/api/data/materias')).body).toHaveLength(
      3,
    );

    const p3SinCiclo = await request(servidor)
      .post('/api/peticion3')
      .expect(422);
    expect(p3SinCiclo.body.validaciones).toEqual({
      ciclo: false,
      matriculas: false,
      materias: true,
    });

    await request(servidor).post('/api/peticion2').expect(200);
    await request(servidor).post('/api/peticion2').expect(200);
    expect(
      (await request(servidor).get('/api/data/estudiantes')).body,
    ).toHaveLength(5);
    expect(
      (await request(servidor).get('/api/data/matriculas')).body,
    ).toHaveLength(5);

    await request(servidor).post('/api/peticion3').expect(200);
    await request(servidor).post('/api/peticion3').expect(200);
    const laboratorios = (
      await request(servidor).get('/api/data/laboratorios').expect(200)
    ).body as Array<{
      laboratorio: string;
      capacidad: number;
      materia: { nombre: string };
    }>;
    expect(laboratorios).toHaveLength(3);
    expect(laboratorios).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          laboratorio: 'Lab. Informática A',
          capacidad: 30,
          materia: expect.objectContaining({ nombre: 'Programación 1' }),
        }),
        expect.objectContaining({
          laboratorio: 'Lab. Informática B',
          capacidad: 25,
          materia: expect.objectContaining({ nombre: 'Programación 2' }),
        }),
        expect.objectContaining({
          laboratorio: 'Lab. Redes',
          capacidad: 20,
          materia: expect.objectContaining({ nombre: 'Base de Datos' }),
        }),
      ]),
    );

    await request(servidor)
      .get('/api/data/desconocida')
      .expect(404)
      .expect({ error: 'Entidad no encontrada' });
  });
});
