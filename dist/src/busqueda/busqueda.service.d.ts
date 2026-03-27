import { Repository } from 'typeorm';
import { Reporte } from '../reportes/entities/reporte.entity';
import { CoincidenciasService } from '../coincidencias/coincidencias.service';
import { ConfigService } from '@nestjs/config';
import { BusquedaContinuaService } from './busqueda-continua.service';
import { PuiService } from '../pui/pui.service';
export declare class BusquedaService {
    private readonly reporteRepo;
    private readonly pui;
    private readonly coincidenciasService;
    private readonly continuaService;
    private readonly config;
    private readonly logger;
    constructor(reporteRepo: Repository<Reporte>, pui: PuiService, coincidenciasService: CoincidenciasService, continuaService: BusquedaContinuaService, config: ConfigService);
    ejecutarFases(reporte: Reporte): Promise<void>;
    private ejecutarFase1;
    private ejecutarFase2;
    private finalizarFase2;
    detenerBusquedaContinua(reporteId: string): Promise<void>;
    private buscarDatosBasicosEnSistemaInterno;
    private buscarHistoricoEnSistemaInterno;
}
