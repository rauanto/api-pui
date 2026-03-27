import { SchedulerRegistry } from '@nestjs/schedule';
import { Repository } from 'typeorm';
import { Reporte } from '../reportes/entities/reporte.entity';
import { CoincidenciasService } from '../coincidencias/coincidencias.service';
import { ConfigService } from '@nestjs/config';
export declare class BusquedaContinuaService {
    private readonly reporteRepo;
    private readonly coincidenciasService;
    private readonly config;
    private readonly scheduler;
    private readonly logger;
    constructor(reporteRepo: Repository<Reporte>, coincidenciasService: CoincidenciasService, config: ConfigService, scheduler: SchedulerRegistry);
    registrarReporte(reporteId: string): Promise<void>;
    eliminarReporte(reporteId: string): Promise<void>;
    private ejecutarBusquedaContinua;
    restaurarJobsActivos(): Promise<void>;
    private buscarNuevosRegistros;
}
