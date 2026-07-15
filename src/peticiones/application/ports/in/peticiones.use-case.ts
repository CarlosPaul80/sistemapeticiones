import {
  ResultadoPeticion1,
  ResultadoPeticion2,
  ResultadoPeticion3,
} from '../../../domain/models/resultado-peticion.model';

/** Puerto de entrada: define lo que la aplicación permite ejecutar. */
export abstract class PeticionesUseCase {
  abstract ejecutarPeticion1(): Promise<ResultadoPeticion1>;

  abstract ejecutarPeticion2(): Promise<ResultadoPeticion2>;

  abstract ejecutarPeticion3(): Promise<ResultadoPeticion3>;
}
