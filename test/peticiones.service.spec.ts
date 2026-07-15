import {
  AsignacionLaboratorio,
  Carrera,
  Ciclo,
  DatosAsignacionLaboratorio,
  DatosCiclo,
  DatosMatricula,
  Estudiante,
  Materia,
  Matricula,
} from '../src/peticiones/domain/models/academico.model';
import { RepositorioAcademicoPort } from '../src/peticiones/application/ports/out/repositorio-academico.port';
import { UnidadTrabajoPort } from '../src/peticiones/application/ports/out/unidad-trabajo.port';
import { PeticionesService } from '../src/peticiones/application/services/peticiones.service';

describe('PeticionesService', () => {
  it('rechaza la Petición 2 sin carrera y no intenta escribir', async () => {
    const service = new PeticionesService(
      new UnidadTrabajoDirecta(new RepositorioSinCarrera()),
    );

    const resultado = await service.ejecutarPeticion2();

    expect(resultado.exito).toBe(false);
    expect(resultado.validaciones).toEqual({
      carrera: false,
      estudiantes: false,
      matriculas: false,
    });
  });
});

class UnidadTrabajoDirecta extends UnidadTrabajoPort {
  constructor(private readonly repositorio: RepositorioAcademicoPort) {
    super();
  }

  ejecutar<T>(
    trabajo: (repositorio: RepositorioAcademicoPort) => Promise<T>,
  ): Promise<T> {
    return trabajo(this.repositorio);
  }
}

/**
 * Si el servicio intenta escribir después de no encontrar la carrera, este
 * doble de prueba lanza una excepción y la prueba falla.
 */
class RepositorioSinCarrera implements RepositorioAcademicoPort {
  buscarCarreraPorNombre(): Promise<Carrera | null> {
    return Promise.resolve(null);
  }

  guardarCarrera(): Promise<Carrera> {
    return noEsperado();
  }

  guardarMateria(): Promise<Materia> {
    return noEsperado();
  }

  buscarCicloPorPeriodo(): Promise<Ciclo | null> {
    return noEsperado();
  }

  guardarCiclo(_datos: DatosCiclo): Promise<Ciclo> {
    return noEsperado();
  }

  buscarEstudiante(): Promise<Estudiante | null> {
    return noEsperado();
  }

  crearEstudiante(): Promise<Estudiante> {
    return noEsperado();
  }

  guardarMatricula(_datos: DatosMatricula): Promise<Matricula> {
    return noEsperado();
  }

  buscarMateriasDeCarrera(): Promise<Materia[]> {
    return noEsperado();
  }

  contarMatriculasActivas(): Promise<number> {
    return noEsperado();
  }

  guardarAsignacionLaboratorio(
    _datos: DatosAsignacionLaboratorio,
  ): Promise<AsignacionLaboratorio> {
    return noEsperado();
  }
}

function noEsperado<T>(): Promise<T> {
  return Promise.reject(new Error('El servicio intentó una escritura indebida'));
}
