import { ReportesService } from './reportes.service';
import { ActivarReporteDto } from './dto/activar-reporte.dto';
import { DesactivarReporteDto } from './dto/desactivar-reporte.dto';
export declare class ReportesController {
    private readonly reportesService;
    constructor(reportesService: ReportesService);
    activarReporte(dto: ActivarReporteDto): Promise<{
        message: string;
    }>;
    activarReportePrueba(_dto: ActivarReporteDto): Promise<{
        message: string;
    }>;
    desactivarReporte(dto: DesactivarReporteDto): Promise<{
        message: string;
    }>;
}
