import {
  Controller,
  HttpCode,
  HttpException,
  HttpStatus,
  Post,
} from '@nestjs/common';
import { PeticionesUseCase } from '../../../application/ports/in/peticiones.use-case';
import { ResultadoPeticion } from '../../../domain/models/resultado-peticion.model';

/** Adaptador de entrada HTTP. Aquí no existen reglas de negocio. */
@Controller('api')
export class PeticionesController {
  constructor(private readonly peticiones: PeticionesUseCase) {}

  @Post('peticion1')
  @HttpCode(HttpStatus.OK)
  ejecutarPeticion1(): Promise<ResultadoPeticion> {
    return this.ejecutar('Petición 1', () =>
      this.peticiones.ejecutarPeticion1(),
    );
  }

  @Post('peticion2')
  @HttpCode(HttpStatus.OK)
  ejecutarPeticion2(): Promise<ResultadoPeticion> {
    return this.ejecutar('Petición 2', () =>
      this.peticiones.ejecutarPeticion2(),
    );
  }

  @Post('peticion3')
  @HttpCode(HttpStatus.OK)
  ejecutarPeticion3(): Promise<ResultadoPeticion> {
    return this.ejecutar('Petición 3', () =>
      this.peticiones.ejecutarPeticion3(),
    );
  }

  private async ejecutar(
    nombre: string,
    operacion: () => Promise<ResultadoPeticion>,
  ): Promise<ResultadoPeticion> {
    try {
      const resultado = await operacion();
      if (!resultado.exito) {
        throw new HttpException(
          resultado,
          HttpStatus.UNPROCESSABLE_ENTITY,
        );
      }
      return resultado;
    } catch (error: unknown) {
      if (error instanceof HttpException) {
        throw error;
      }

      const mensaje =
        error instanceof Error ? error.message : 'Error desconocido';
      console.error(`${nombre}:`, error);
      throw new HttpException(
        {
          exito: false,
          error: 'Error interno al ejecutar la petición',
          pasos: [{ tipo: 'check-fail', icono: '❌', texto: mensaje }],
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}
