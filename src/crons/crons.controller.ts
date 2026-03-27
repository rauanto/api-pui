import {
  Controller,
  Post,
  Headers,
  UnauthorizedException,
  HttpCode,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { BusquedaContinuaService } from '../busqueda/busqueda-continua.service';

/**
 * Endpoints que Vercel Cron invoca periódicamente.
 * Vercel adjunta automáticamente `Authorization: Bearer <CRON_SECRET>`
 * en cada llamada — validamos el secreto antes de ejecutar.
 *
 * Configurar en Vercel Dashboard → Settings → Environment Variables:
 *   CRON_SECRET = <cadena aleatoria segura>
 */
@Controller('crons')
export class CronsController {
  constructor(
    private readonly busquedaContinua: BusquedaContinuaService,
    private readonly config: ConfigService,
  ) {}

  /**
   * POST /crons/busqueda-continua
   * Invocado por Vercel Cron cada hora (configurado en vercel.json).
   * Reemplaza el @Cron de @nestjs/schedule que no funciona en serverless.
   */
  @Post('busqueda-continua')
  @HttpCode(200)
  async triggerBusquedaContinua(
    @Headers('authorization') authHeader: string,
  ): Promise<{ ok: boolean; procesados: number }> {
    const secret = this.config.get<string>('CRON_SECRET');

    if (!secret || authHeader !== `Bearer ${secret}`) {
      throw new UnauthorizedException('Cron secret inválido');
    }

    await this.busquedaContinua.procesarReportesActivos();
    return { ok: true, procesados: 1 };
  }
}
