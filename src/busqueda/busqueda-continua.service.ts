import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression, SchedulerRegistry } from '@nestjs/schedule';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CronJob } from 'cron';
import { Reporte } from '../reportes/entities/reporte.entity';
import { CoincidenciasService } from '../coincidencias/coincidencias.service';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class BusquedaContinuaService {
  private readonly logger = new Logger(BusquedaContinuaService.name);

  constructor(
    @InjectRepository(Reporte)
    private readonly reporteRepo: Repository<Reporte>,
    private readonly coincidenciasService: CoincidenciasService,
    private readonly config: ConfigService,
    private readonly scheduler: SchedulerRegistry,
  ) {}

  /**
   * Registra un reporte para búsqueda continua.
   * Crea un CronJob individual por reporte para poder cancelarlo
   * de forma independiente cuando llegue /desactivar-reporte.
   *
   * Frecuencia: cada hora (ajustable por institución según el manual)
   */
  async registrarReporte(reporteId: string): Promise<void> {
    const jobName = `busqueda-continua-${reporteId}`;

    // Evitar duplicados
    if (this.scheduler.doesExist('cron', jobName)) {
      this.logger.warn(`Job ya existe para reporte ${reporteId}`);
      return;
    }

    const job = new CronJob(
      CronExpression.EVERY_HOUR, // Cada hora — ajustar según necesidad
      async () => {
        await this.ejecutarBusquedaContinua(reporteId);
      },
    );

    this.scheduler.addCronJob(jobName, job);
    job.start();
    this.logger.log(`[Fase 3] Cron registrado para reporte ${reporteId}`);
  }

  /**
   * Elimina el cron job de un reporte al desactivarse.
   */
  async eliminarReporte(reporteId: string): Promise<void> {
    const jobName = `busqueda-continua-${reporteId}`;

    try {
      this.scheduler.deleteCronJob(jobName);
      this.logger.log(`[Fase 3] Cron eliminado para reporte ${reporteId}`);
    } catch {
      this.logger.warn(`No se encontró job para reporte ${reporteId}`);
    }
  }

  /**
   * Ejecuta la búsqueda continua para TODOS los reportes activos con
   * búsqueda histórica completada. Invocado desde el endpoint HTTP que
   * Vercel Cron llama cada hora (reemplaza @Cron en entornos serverless).
   */
  async procesarReportesActivos(): Promise<void> {
    const reportes = await this.reporteRepo.find({
      where: { estado: 'activo', busquedaHistoricaCompletada: true },
    });

    this.logger.log(
      `[Fase 3 Cron] Procesando ${reportes.length} reportes activos`,
    );

    for (const reporte of reportes) {
      await this.ejecutarBusquedaContinua(reporte.id);
    }
  }

  /**
   * Lógica ejecutada en cada iteración del cron.
   * Busca registros NUEVOS o MODIFICADOS desde la última ejecución.
   */
  private async ejecutarBusquedaContinua(reporteId: string): Promise<void> {
    const reporte = await this.reporteRepo.findOne({
      where: { id: reporteId },
    });

    if (!reporte || reporte.estado === 'desactivado') {
      await this.eliminarReporte(reporteId);
      return;
    }

    this.logger.log(
      `[Fase 3] Ejecutando búsqueda continua para CURP ${reporte.curp}`,
    );

    // ── INTEGRA AQUÍ TU LÓGICA ──
    // Busca en tus sistemas registros nuevos desde la última hora
    const nuevasCoincidencias = await this.buscarNuevosRegistros(reporte.curp);

    for (const coincidencia of nuevasCoincidencias) {
      await this.coincidenciasService.enviarNotificacion(
        {
          curp: reporte.curp,
          id: reporte.id,
          lugar_nacimiento: reporte.lugarNacimiento,
          institucion_id: this.config.get<string>('PUI_INSTITUCION_ID') ?? '',
          fase_busqueda: '3',
          tipo_evento: coincidencia.tipo,
          fecha_evento: coincidencia.fecha,
          descripcion_lugar_evento: coincidencia.descripcionLugar,
          direccion_evento: coincidencia.direccion,
        },
        reporte.id,
      );
    }
  }

  /**
   * Al reiniciar el servidor, restaurar los cron jobs de reportes activos.
   * Este cron se ejecuta 30 segundos después de arrancar.
   */
  @Cron('30 * * * * *', { name: 'restaurar-jobs' }) // cada minuto, offset 30s
  async restaurarJobsActivos(): Promise<void> {
    // Solo ejecutar una vez al arrancar
    this.scheduler.deleteCronJob('restaurar-jobs');

    const reportesActivos = await this.reporteRepo.find({
      where: { estado: 'activo', busquedaHistoricaCompletada: true },
    });

    this.logger.log(
      `[Fase 3] Restaurando ${reportesActivos.length} jobs al arrancar`,
    );

    for (const reporte of reportesActivos) {
      await this.registrarReporte(reporte.id);
    }
  }

  // ── Stub de búsqueda — REEMPLAZAR con implementación real ────────────────────
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  private async buscarNuevosRegistros(_curp: string): Promise<any[]> {
    // TODO: consultar sistemas internos por registros nuevos/modificados
    // desde la última ejecución del cron
    return [];
  }
}
