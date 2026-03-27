export type DireccionLog = 'entrante' | 'saliente';
export declare class AuditLog {
    id: string;
    metodo: string;
    endpoint: string;
    direccion: DireccionLog;
    reporteId: string | null;
    curp: string | null;
    payloadResumen: Record<string, unknown> | null;
    statusCode: number | null;
    error: string | null;
    duracionMs: number | null;
    createdAt: Date;
}
