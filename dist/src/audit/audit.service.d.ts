import { Repository } from 'typeorm';
import { AuditLog, DireccionLog } from './entities/audit-log.entity';
export interface RegistrarAuditDto {
    metodo: string;
    endpoint: string;
    direccion: DireccionLog;
    reporteId?: string;
    curp?: string;
    payloadResumen?: Record<string, unknown>;
    statusCode?: number;
    error?: string;
    duracionMs?: number;
}
export declare class AuditService {
    private readonly repo;
    constructor(repo: Repository<AuditLog>);
    registrar(dto: RegistrarAuditDto): Promise<void>;
    private sanitizarPayload;
}
