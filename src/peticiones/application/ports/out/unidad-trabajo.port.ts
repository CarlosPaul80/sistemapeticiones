import { RepositorioAcademicoPort } from './repositorio-academico.port';

/** Puerto de salida que garantiza una transacción real para cada petición. */
export abstract class UnidadTrabajoPort {
  abstract ejecutar<T>(
    trabajo: (repositorio: RepositorioAcademicoPort) => Promise<T>,
  ): Promise<T>;
}
