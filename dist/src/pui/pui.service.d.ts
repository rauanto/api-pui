import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { PuiAuthService } from './pui-auth.service';
import { AuditService } from '../audit/audit.service';
import { NotificarCoincidenciaDto } from './dto/notificar-coincidencia.dto';
export interface ReportePui {
    id: string;
    curp: string;
    nombre: string;
    primer_apellido: string;
    segundo_apellido: string;
    fecha_nacimiento: string;
    fecha_desaparicion: string;
    fecha_registro: string;
    lugar_nacimiento: string;
    sexo_asignado: string;
}
export declare class PuiService {
    private readonly http;
    private readonly config;
    private readonly authService;
    private readonly auditService;
    private readonly logger;
    constructor(http: HttpService, config: ConfigService, authService: PuiAuthService, auditService: AuditService);
    private get baseUrl();
    private get institucionId();
    notificarCoincidencia(dto: NotificarCoincidenciaDto): Promise<void>;
    busquedaFinalizada(reporteId: string): Promise<void>;
    listarReportes(): Promise<ReportePui[]>;
}
