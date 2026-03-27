# BUSQUEDA-CONTINUA — Las 3 fases de búsqueda

---

## Visión general del flujo

```
/activar-reporte recibido
        │
        ▼
[ FASE 1 ] Buscar en sistemas internos datos recientes de la CURP
   ├── Si hay datos → POST /notificar-coincidencia (fase_busqueda="1", sin campos de evento)
   └── Si no hay   → omitir notificación
        │
        ▼
[ FASE 2 ] Búsqueda histórica desde fecha_desaparicion hasta hoy (máx 12 años)
   ├── Por cada coincidencia → POST /notificar-coincidencia (fase_busqueda="2", con evento)
   └── Al terminar (con o sin coincidencias) → POST /busqueda-finalizada
        │
        ▼
[ FASE 3 ] Cron job periódico — revisar nuevos registros que coincidan con la CURP
   ├── Por cada coincidencia nueva → POST /notificar-coincidencia (fase_busqueda="3", con evento)
   └── Se detiene solo cuando llega POST /desactivar-reporte
```

---

## 1. BusquedaService (orquestador de fases 1 y 2)

```typescript
// src/busqueda/busqueda.service.ts
import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Reporte } from '../reportes/entities/reporte.entity';
import { PuiService } from '../pui/pui.service';
import { ConfigService } from '@nestjs/config';
import { NotificarCoincidenciaDto } from '../pui/dto/notificar-coincidencia.dto';
import { BusquedaContinuaService } from './busqueda-continua.service';

@Injectable()
export class BusquedaService {
  private readonly logger = new Logger(BusquedaService.name);

  constructor(
    @InjectRepository(Reporte)
    private readonly reporteRepo: Repository<Reporte>,
    private readonly pui: PuiService,
    private readonly continuaService: BusquedaContinuaService,
    private readonly config: ConfigService,
  ) {}

  /**
   * Punto de entrada principal — ejecuta fase 1 y 2 en secuencia,
   * luego registra el reporte para búsqueda continua (fase 3).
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

    // ── INTEGRA AQUÍ TU LÓGICA DE BÚSQUEDA INTERNA ──
    // Consulta tu propia base de datos o sistemas legados usando la CURP.
    // Ejemplo: const registro = await this.miSistema.buscarPorCurp(reporte.curp);
    const datosEncontrados = await this.buscarDatosBasicosEnSistemaInterno(reporte.curp);

    if (!datosEncontrados) {
      this.logger.log(`[Fase 1] Sin datos para ${reporte.curp} — omitiendo notificación`);
      await this.reporteRepo.update(reporte.id, { faseActual: 2 });
      return;
    }

    // Construir payload — fase 1 NO incluye tipo_evento, fecha_evento, etc.
    const payload: NotificarCoincidenciaDto = {
      curp:           reporte.curp,
      id:             reporte.id,
      lugar_nacimiento: reporte.lugarNacimiento,
      institucion_id: this.config.get('PUI_INSTITUCION_ID'),
      fase_busqueda:  '1',
      // Completar con los datos encontrados:
      nombre_completo: datosEncontrados.nombre ? {
        nombre:          datosEncontrados.nombre,
        primer_apellido: datosEncontrados.primerApellido,
        segundo_apellido: datosEncontrados.segundoApellido,
      } : undefined,
      fecha_nacimiento:   datosEncontrados.fechaNacimiento,
      sexo_asignado:      datosEncontrados.sexo,
      telefono:           datosEncontrados.telefono,
      correo:             datosEncontrados.correo,
      // fotos y huellas se cifran antes de incluir (ver CIFRADO.md)
    };

    await this.pui.notificarCoincidencia(payload);
    await this.reporteRepo.update(reporte.id, { faseActual: 2 });
    this.logger.log(`[Fase 1] Completada para ${reporte.curp}`);
  }

  // ─── Fase 2: búsqueda histórica ─────────────────────────────────────────────

  private async ejecutarFase2(reporte: Reporte): Promise<void> {
    this.logger.log(`[Fase 2] Iniciando para CURP ${reporte.curp}`);

    // Calcular rango: desde fecha_desaparicion hasta hoy, máximo 12 años
    const hoy       = new Date();
    const maxAnios  = 12;
    const limiteMax = new Date(hoy);
    limiteMax.setFullYear(hoy.getFullYear() - maxAnios);

    let desde: Date;
    if (!reporte.fechaDesaparicion) {
      // Si no hay fecha de desaparición, omitir fase 2 (según manual)
      this.logger.log(`[Fase 2] Sin fecha de desaparición — omitiendo`);
      await this.finalizarFase2(reporte);
      return;
    } else {
      desde = reporte.fechaDesaparicion < limiteMax
        ? limiteMax            // acotar a 12 años máximo
        : reporte.fechaDesaparicion;
    }

    // ── INTEGRA AQUÍ TU LÓGICA DE BÚSQUEDA HISTÓRICA ──
    // Busca en tus sistemas todos los registros de la CURP entre `desde` y `hoy`.
    const eventosHistoricos = await this.buscarHistoricoEnSistemaInterno(
      reporte.curp,
      desde,
      hoy,
    );

    for (const evento of eventosHistoricos) {
      const payload: NotificarCoincidenciaDto = {
        curp:           reporte.curp,
        id:             reporte.id,
        lugar_nacimiento: reporte.lugarNacimiento,
        institucion_id: this.config.get('PUI_INSTITUCION_ID'),
        fase_busqueda:  '2',
        // Datos de evento — obligatorios en fase 2
        tipo_evento:              evento.tipo,
        fecha_evento:             evento.fecha,
        descripcion_lugar_evento: evento.descripcionLugar,
        direccion_evento:         evento.direccion,
      };

      await this.pui.notificarCoincidencia(payload);
    }

    await this.finalizarFase2(reporte);
  }

  private async finalizarFase2(reporte: Reporte): Promise<void> {
    // Siempre notificar fin de búsqueda histórica (con o sin coincidencias)
    await this.pui.busquedaFinalizada(reporte.id);
    await this.reporteRepo.update(reporte.id, {
      faseActual: 3,
      busquedaHistoricaCompletada: true,
    });
    this.logger.log(`[Fase 2] Finalizada para ${reporte.curp}`);
  }

  async detenerBusquedaContinua(reporteId: string): Promise<void> {
    await this.continuaService.eliminarReporte(reporteId);
  }

  // ─── Stubs de búsqueda interna — REEMPLAZAR con tu implementación ────────────

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  private async buscarDatosBasicosEnSistemaInterno(_curp: string): Promise<any | null> {
    // TODO: conectar con tu base de datos o sistema legado
    // Retorna los datos más recientes disponibles para la CURP
    // o null si no se encontró nada
    return null;
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  private async buscarHistoricoEnSistemaInterno(
    _curp: string,
    _desde: Date,
    _hasta: Date,
  ): Promise<any[]> {
    // TODO: consulta histórica en tus sistemas
    // Retorna array de eventos (puede estar vacío)
    return [];
  }
}
```

---

## 2. BusquedaContinuaService (fase 3 con cron)

```typescript
// src/busqueda/busqueda-continua.service.ts
import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression, SchedulerRegistry } from '@nestjs/schedule';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CronJob } from 'cron';
import { Reporte } from '../reportes/entities/reporte.entity';
import { PuiService } from '../pui/pui.service';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class BusquedaContinuaService {
  private readonly logger = new Logger(BusquedaContinuaService.name);

  constructor(
    @InjectRepository(Reporte)
    private readonly reporteRepo: Repository<Reporte>,
    private readonly pui: PuiService,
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
      CronExpression.EVERY_HOUR,        // Cada hora — ajustar según necesidad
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
   * Lógica ejecutada en cada iteración del cron.
   * Busca registros NUEVOS o MODIFICADOS desde la última ejecución.
   */
  private async ejecutarBusquedaContinua(reporteId: string): Promise<void> {
    const reporte = await this.reporteRepo.findOne({ where: { id: reporteId } });

    if (!reporte || reporte.estado === 'desactivado') {
      await this.eliminarReporte(reporteId);
      return;
    }

    this.logger.log(`[Fase 3] Ejecutando búsqueda continua para CURP ${reporte.curp}`);

    // ── INTEGRA AQUÍ TU LÓGICA ──
    // Busca en tus sistemas registros nuevos desde la última hora
    const nuevasCoincidencias = await this.buscarNuevosRegistros(reporte.curp);

    for (const coincidencia of nuevasCoincidencias) {
      await this.pui.notificarCoincidencia({
        curp:           reporte.curp,
        id:             reporte.id,
        lugar_nacimiento: reporte.lugarNacimiento,
        institucion_id: this.config.get('PUI_INSTITUCION_ID'),
        fase_busqueda:  '3',
        tipo_evento:              coincidencia.tipo,
        fecha_evento:             coincidencia.fecha,
        descripcion_lugar_evento: coincidencia.descripcionLugar,
        direccion_evento:         coincidencia.direccion,
      });
    }
  }

  /**
   * Al reiniciar el servidor, restaurar los cron jobs de reportes activos.
   * Este cron se ejecuta 30 segundos después de arrancar.
   */
  @Cron('30 * * * * *', { name: 'restaurar-jobs' })   // cada minuto, offset 30s
  async restaurarJobsActivos(): Promise<void> {
    // Solo ejecutar una vez al arrancar
    this.scheduler.deleteCronJob('restaurar-jobs');

    const reportesActivos = await this.reporteRepo.find({
      where: { estado: 'activo', busquedaHistoricaCompletada: true },
    });

    this.logger.log(`[Fase 3] Restaurando ${reportesActivos.length} jobs al arrancar`);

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
```

---

## 3. BusquedaModule

```typescript
// src/busqueda/busqueda.module.ts
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BusquedaService } from './busqueda.service';
import { BusquedaContinuaService } from './busqueda-continua.service';
import { Reporte } from '../reportes/entities/reporte.entity';
import { PuiModule } from '../pui/pui.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Reporte]),
    PuiModule,
  ],
  providers: [BusquedaService, BusquedaContinuaService],
  exports: [BusquedaService, BusquedaContinuaService],
})
export class BusquedaModule {}
```

---

## 4. Frecuencias de cron recomendadas

| `CronExpression` | Descripción |
|---|---|
| `EVERY_HOUR` | Cada hora — frecuencia típica del manual |
| `EVERY_4_HOURS` | `0 */4 * * *` — cada 4 horas |
| `EVERY_DAY_AT_MIDNIGHT` | Una vez al día |
| `'0 */1 * * *'` | Personalizado cada 1 hora |

> El manual dice: "se considera conveniente que se realice con la mayor frecuencia posible, siempre que no afecte el desempeño de la institución."
