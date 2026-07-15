import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module';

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

  it('cumple P1, P2 y P3 en orden, con precondiciones e idempotencia', async () => {
    const servidor = app.getHttpServer();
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
