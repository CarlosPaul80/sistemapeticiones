import {
  Controller,
  Delete,
  Get,
  HttpException,
  HttpStatus,
  Param,
} from '@nestjs/common';
import { ConsultasService } from '../../../application/services/consultas.service';
import {
  DatosEntidad,
  EstadisticasAcademicas,
  ResultadoReinicio,
} from '../../../domain/models/consulta.models';

@Controller('api')
export class ConsultasController {
  constructor(private readonly consultasService: ConsultasService) {}

  @Get('data/:entidad')
  async listarEntidad(@Param('entidad') entidad: string): Promise<DatosEntidad> {
    let datos: DatosEntidad | null;

    try {
      datos = await this.consultasService.listarEntidad(entidad);
    } catch (error: unknown) {
      throw new HttpException(
        { error: this.obtenerMensaje(error) },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }

    if (datos === null) {
      throw new HttpException(
        { error: 'Entidad no encontrada' },
        HttpStatus.NOT_FOUND,
      );
    }

    return datos;
  }

  @Get('stats')
  async obtenerEstadisticas(): Promise<EstadisticasAcademicas> {
    try {
      return await this.consultasService.obtenerEstadisticas();
    } catch (error: unknown) {
      throw new HttpException(
        { error: this.obtenerMensaje(error) },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Delete('reset')
  async reiniciarBaseDeDatos(): Promise<ResultadoReinicio> {
    try {
      return await this.consultasService.reiniciarBaseDeDatos();
    } catch (error: unknown) {
      throw new HttpException(
        { exito: false, error: this.obtenerMensaje(error) },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  private obtenerMensaje(error: unknown): string {
    return error instanceof Error ? error.message : 'Error desconocido';
  }
}
