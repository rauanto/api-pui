import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Reporte } from '../reportes/entities/reporte.entity';
import { CoincidenciasService } from '../coincidencias/coincidencias.service';
import { ConfigService } from '@nestjs/config';
import { NotificarCoincidenciaDto } from '../pui/dto/notificar-coincidencia.dto';
import { BusquedaContinuaService } from './busqueda-continua.service';
import { PuiService } from '../pui/pui.service';

@Injectable()
export class BusquedaService {
  private readonly logger = new Logger(BusquedaService.name);

  constructor(
    @InjectRepository(Reporte)
    private readonly reporteRepo: Repository<Reporte>,
    private readonly pui: PuiService,
    private readonly coincidenciasService: CoincidenciasService,
    private readonly continuaService: BusquedaContinuaService,
    private readonly config: ConfigService,
  ) {}

  /**
   * Ejecuta fase 1 y 2 en secuencia, luego registra el reporte en fase 3.
   */
  async ejecutarFases(reporte: Reporte): Promise<void> {
    try {
      await this.ejecutarFase1(reporte);
      await this.ejecutarFase2(reporte);
      await this.continuaService.registrarReporte(reporte.id);
    } catch (err) {
      this.logger.error(`Error en fases para ${reporte.id}`, err);
    }
  }

  // ─── Fase 1: datos básicos ───────────────────────────────────────────────────

  private async ejecutarFase1(reporte: Reporte): Promise<void> {
    this.logger.log(`[Fase 1] Iniciando para CURP ${reporte.curp}`);

    // TODO: conectar con tu base de datos o sistema legado
    const datosEncontrados = await this.buscarDatosBasicosEnSistemaInterno(
      reporte.curp,
    );

    if (!datosEncontrados) {
      this.logger.log(
        `[Fase 1] Sin datos para ${reporte.curp} — omitiendo notificación`,
      );
      await this.reporteRepo.update(reporte.id, { faseActual: 2 });
      return;
    }

    // Fase 1 NO incluye tipo_evento, fecha_evento, descripcion_lugar_evento
    const payload: NotificarCoincidenciaDto = {
      curp: reporte.curp,
      id: reporte.id,
      lugar_nacimiento: reporte.lugarNacimiento,
      institucion_id: this.config.get<string>('PUI_INSTITUCION_ID') ?? '',
      fase_busqueda: '1',
      nombre_completo: datosEncontrados.nombre
        ? {
            nombre: datosEncontrados.nombre,
            primer_apellido: datosEncontrados.primerApellido,
            segundo_apellido: datosEncontrados.segundoApellido,
          }
        : undefined,
      fecha_nacimiento: datosEncontrados.fechaNacimiento,
      sexo_asignado: datosEncontrados.sexo,
      telefono: datosEncontrados.telefono,
      correo: datosEncontrados.correo,
    };

    await this.coincidenciasService.enviarNotificacion(payload, reporte.id);
    await this.reporteRepo.update(reporte.id, { faseActual: 2 });
    this.logger.log(`[Fase 1] Completada para ${reporte.curp}`);
  }

  // ─── Fase 2: búsqueda histórica (máx 12 años) ───────────────────────────────

  private async ejecutarFase2(reporte: Reporte): Promise<void> {
    this.logger.log(`[Fase 2] Iniciando para CURP ${reporte.curp}`);

    if (!reporte.fechaDesaparicion) {
      this.logger.log(`[Fase 2] Sin fecha de desaparición — omitiendo`);
      await this.finalizarFase2(reporte);
      return;
    }

    const hoy = new Date();
    const limiteMax = new Date(hoy);
    limiteMax.setFullYear(hoy.getFullYear() - 12);

    const desde =
      reporte.fechaDesaparicion < limiteMax
        ? limiteMax
        : reporte.fechaDesaparicion;

    // TODO: consulta histórica en tus sistemas
    const eventosHistoricos = await this.buscarHistoricoEnSistemaInterno(
      reporte.curp,
      desde,
      hoy,
    );

    for (const evento of eventosHistoricos) {
      const payload: NotificarCoincidenciaDto = {
        curp: reporte.curp,
        id: reporte.id,
        lugar_nacimiento: reporte.lugarNacimiento,
        institucion_id: this.config.get<string>('PUI_INSTITUCION_ID') ?? '',
        fase_busqueda: '2',
        tipo_evento: evento.tipo,
        fecha_evento: evento.fecha,
        descripcion_lugar_evento: evento.descripcionLugar,
        direccion_evento: evento.direccion,
      };

      await this.coincidenciasService.enviarNotificacion(payload, reporte.id);
    }

    await this.finalizarFase2(reporte);
  }

  private async finalizarFase2(reporte: Reporte): Promise<void> {
    try {
      await this.pui.busquedaFinalizada(reporte.id);
    } catch (err) {
      this.logger.warn(
        `[Fase 2] No se pudo notificar busqueda-finalizada a la PUI para ${reporte.id} — continuando`,
        err,
      );
    }
    await this.reporteRepo.update(reporte.id, {
      faseActual: 3,
      busquedaHistoricaCompletada: true,
    });
    this.logger.log(`[Fase 2] Finalizada para ${reporte.curp}`);
  }

  async detenerBusquedaContinua(reporteId: string): Promise<void> {
    await this.continuaService.eliminarReporte(reporteId);
  }

  // ─── Stubs — REEMPLAZAR con implementación real ──────────────────────────────

  private async buscarDatosBasicosEnSistemaInterno(
    _curp: string,
  ): Promise<any | null> {
    // TODO: consultar tu BD interna por la CURP y retornar los datos más recientes
    return null;
  }

  private async buscarHistoricoEnSistemaInterno(
    _curp: string,
    _desde: Date,
    _hasta: Date,
  ): Promise<any[]> {
    // TODO: retornar array de { tipo, fecha, descripcionLugar, direccion }
    return [];
  }
}
