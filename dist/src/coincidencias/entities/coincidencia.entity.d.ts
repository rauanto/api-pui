import { Reporte } from '../../reportes/entities/reporte.entity';
export declare class Coincidencia {
    id: string;
    reporteId: string;
    reporte: Reporte;
    fase: number;
    tipoEvento: string | null;
    fechaEvento: Date | null;
    descripcionLugar: string | null;
    direccionEvento: Record<string, string> | null;
    enviadoPui: boolean;
    respuestaPui: number | null;
    createdAt: Date;
}
