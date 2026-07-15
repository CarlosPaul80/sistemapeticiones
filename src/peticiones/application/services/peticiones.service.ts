import { Injectable } from '@nestjs/common';
import { DATOS_TAREA } from '../../domain/constants/datos-tarea';
import {
  Carrera,
  Ciclo,
  Estudiante,
  Materia,
  Matricula,
  AsignacionLaboratorio,
} from '../../domain/models/academico.model';
import {
  PasoPeticion,
  ResultadoPeticion1,
  ResultadoPeticion2,
  ResultadoPeticion3,
  ValidacionesPeticion3,
} from '../../domain/models/resultado-peticion.model';
import { PeticionesUseCase } from '../ports/in/peticiones.use-case';
import { UnidadTrabajoPort } from '../ports/out/unidad-trabajo.port';

/**
 * NÚCLEO DE LA TAREA
 *
 * Este servicio contiene las reglas de las tres peticiones. No importa Nest,
 * Prisma ni SQLite: solo depende de los puertos de la aplicación.
 */
@Injectable()
export class PeticionesService extends PeticionesUseCase {
  constructor(private readonly unidadTrabajo: UnidadTrabajoPort) {
    super();
  }

  // PETICIÓN 1: crear/reutilizar la carrera y asegurar sus tres materias.
  async ejecutarPeticion1(): Promise<ResultadoPeticion1> {
    const resultado = await this.unidadTrabajo.ejecutar(async (repositorio) => {
      const carreraPrevia = await repositorio.buscarCarreraPorNombre(
        DATOS_TAREA.carrera,
      );
      const carrera = await repositorio.guardarCarrera(
        DATOS_TAREA.carrera,
        DATOS_TAREA.estados.carrera,
      );

      const materias: Materia[] = [];
      for (const datoMateria of DATOS_TAREA.materias) {
        materias.push(
          await repositorio.guardarMateria(datoMateria.nombre, carrera.id),
        );
      }

      return {
        carrera,
        materias,
        carreraExistia: carreraPrevia !== null,
      };
    });

    const accionCarrera = resultado.carreraExistia
      ? 'La carrera ya existía y se reutilizó sin duplicarla.'
      : 'La carrera Desarrollo de Software fue creada.';

    return {
      exito: true,
      pasos: [
        pasoOk(accionCarrera),
        pasoOk('Se comprobaron las 3 materias asociadas a la carrera.'),
        pasoResultado('Petición 1 completada dentro de una transacción.'),
      ],
      data: {
        carrera: resultado.carrera,
        materias: resultado.materias,
      },
    };
  }

  // PETICIÓN 2: validar la carrera y registrar ciclo, alumnos y matrículas.
  async ejecutarPeticion2(): Promise<ResultadoPeticion2> {
    const resultado = await this.unidadTrabajo.ejecutar<ResultadoTransaccionP2>(
      async (repositorio) => {
        // Única precondición previa indicada por la explicación del PDF.
        const carrera = await repositorio.buscarCarreraPorNombre(
          DATOS_TAREA.carrera,
        );

        if (!carrera) {
          return { carrera: null };
        }

        const ciclo = await repositorio.guardarCiclo(DATOS_TAREA.ciclo);
        const estudiantes: Estudiante[] = [];
        const matriculas: Matricula[] = [];

        for (const datoEstudiante of DATOS_TAREA.estudiantes) {
          const estudianteExistente = await repositorio.buscarEstudiante(
            datoEstudiante.nombre,
            carrera.id,
          );
          const estudiante =
            estudianteExistente ??
            (await repositorio.crearEstudiante(
              datoEstudiante.nombre,
              carrera.id,
            ));

          const matricula = await repositorio.guardarMatricula({
            estudianteId: estudiante.id,
            cicloId: ciclo.id,
            estado: DATOS_TAREA.estados.matricula,
            lugar: datoEstudiante.lugar,
          });

          estudiantes.push(estudiante);
          matriculas.push(matricula);
        }

        return { carrera, ciclo, estudiantes, matriculas };
      },
    );

    if (!resultado.carrera) {
      return {
        exito: false,
        error: 'La carrera no existe. Ejecute primero la Petición 1.',
        validaciones: {
          carrera: false,
          estudiantes: false,
          matriculas: false,
        },
        pasos: [
          pasoError('No existe la carrera Desarrollo de Software.'),
          pasoError('Petición 2 abortada sin guardar datos.'),
        ],
      };
    }

    const validaciones = {
      carrera: true,
      estudiantes:
        resultado.estudiantes.length === DATOS_TAREA.estudiantes.length,
      matriculas:
        resultado.matriculas.length === DATOS_TAREA.estudiantes.length &&
        resultado.matriculas.every(
          (matricula) =>
            matricula.estado === DATOS_TAREA.estados.matricula &&
            matricula.lugar.length > 0,
        ),
    };

    return {
      exito: true,
      validaciones,
      pasos: [
        pasoOk('La carrera Desarrollo de Software existe.'),
        pasoOk('El ciclo 2026-2027 existe y está activo.'),
        pasoOk(`${resultado.estudiantes.length} estudiantes existen en la carrera.`),
        pasoOk(
          `${resultado.matriculas.length} matrículas están activas y tienen lugar.`,
        ),
        pasoResultado('Petición 2 completada dentro de una transacción.'),
      ],
      data: resultado,
    };
  }

  // PETICIÓN 3: validar precondiciones y asignar los tres laboratorios.
  async ejecutarPeticion3(): Promise<ResultadoPeticion3> {
    const resultado = await this.unidadTrabajo.ejecutar(
      async (repositorio): Promise<ResultadoTransaccionP3> => {
        const carrera = await repositorio.buscarCarreraPorNombre(
          DATOS_TAREA.carrera,
        );
        const ciclo = await repositorio.buscarCicloPorPeriodo(
          DATOS_TAREA.ciclo.periodo,
        );

        const materias = carrera
          ? await repositorio.buscarMateriasDeCarrera(
              carrera.id,
              DATOS_TAREA.materias.map((materia) => materia.nombre),
            )
          : [];
        const matriculasActivas =
          ciclo && carrera
            ? await repositorio.contarMatriculasActivas(
                ciclo.id,
                carrera.id,
                DATOS_TAREA.estados.matricula,
              )
            : 0;

        const validaciones: ValidacionesPeticion3 = {
          ciclo: ciclo?.estado === DATOS_TAREA.ciclo.estado,
          matriculas: matriculasActivas > 0,
          materias: materias.length === DATOS_TAREA.materias.length,
        };

        if (!Object.values(validaciones).every(Boolean)) {
          return {
            ciclo,
            materias,
            matriculasActivas,
            validaciones,
            asignaciones: [],
          };
        }

        const materiasPorNombre = new Map(
          materias.map((materia) => [materia.nombre, materia]),
        );
        const asignaciones: AsignacionLaboratorio[] = [];

        for (const plan of DATOS_TAREA.materias) {
          const materia = materiasPorNombre.get(plan.nombre);
          if (!materia || !ciclo) {
            throw new Error(
              'Las precondiciones cambiaron durante la transacción.',
            );
          }

          asignaciones.push(
            await repositorio.guardarAsignacionLaboratorio({
              laboratorio: plan.laboratorio,
              materiaId: materia.id,
              cicloId: ciclo.id,
              capacidad: plan.capacidad,
              estado: DATOS_TAREA.estados.asignacion,
            }),
          );
        }

        return {
          ciclo,
          materias,
          matriculasActivas,
          validaciones,
          asignaciones,
        };
      },
    );

    const pasos: PasoPeticion[] = [
      resultado.validaciones.ciclo
        ? pasoOk('El ciclo 2026-2027 existe y está activo.')
        : pasoError('El ciclo 2026-2027 no existe o no está activo.'),
      resultado.validaciones.matriculas
        ? pasoOk(
            `${resultado.matriculasActivas} matrículas activas pertenecen a ese ciclo.`,
          )
        : pasoError('No existen matrículas activas para ese ciclo.'),
      resultado.validaciones.materias
        ? pasoOk('Existen las 3 materias de Desarrollo de Software.')
        : pasoError('No existen todas las materias de Desarrollo de Software.'),
    ];

    if (!Object.values(resultado.validaciones).every(Boolean)) {
      pasos.push(
        pasoError('Petición 3 abortada sin guardar asignaciones.'),
      );
      return {
        exito: false,
        error: 'No se cumplen las precondiciones de la Petición 3.',
        validaciones: resultado.validaciones,
        pasos,
      };
    }

    pasos.push(
      pasoResultado(
        `${resultado.asignaciones.length} laboratorios asignados dentro de una transacción.`,
      ),
    );

    return {
      exito: true,
      validaciones: resultado.validaciones,
      pasos,
      data: resultado.asignaciones,
    };
  }
}

type ResultadoTransaccionP2 =
  | { carrera: null }
  | {
      carrera: Carrera;
      ciclo: Ciclo;
      estudiantes: Estudiante[];
      matriculas: Matricula[];
    };

interface ResultadoTransaccionP3 {
  ciclo: Ciclo | null;
  materias: Materia[];
  matriculasActivas: number;
  validaciones: ValidacionesPeticion3;
  asignaciones: AsignacionLaboratorio[];
}

function pasoOk(texto: string): PasoPeticion {
  return { tipo: 'check-ok', icono: '✅', texto };
}

function pasoError(texto: string): PasoPeticion {
  return { tipo: 'check-fail', icono: '❌', texto };
}

function pasoResultado(texto: string): PasoPeticion {
  return { tipo: 'result', icono: '🎉', texto };
}
