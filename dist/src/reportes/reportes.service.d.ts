import { Repository } from 'typeorm';
import { Reporte } from './entities/reporte.entity';
import { ActivarReporteDto } from './dto/activar-reporte.dto';
import { BusquedaService } from '../busqueda/busqueda.service';
import { AuditService } from '../audit/audit.service';
export declare class ReportesService {
    private readonly repo;
    private readonly busquedaService;
    private readonly auditService;
    private readonly logger;
    constructor(repo: Repository<Reporte>, busquedaService: BusquedaService, auditService: AuditService);
    activar(dto: ActivarReporteDto): Promise<void>;
    desactivar(id: string): Promise<void>;
}
