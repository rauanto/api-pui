export type EstadoReporte = 'activo' | 'desactivado';
export declare class Reporte {
    id: string;
    curp: string;
    nombre: string | null;
    primerApellido: string | null;
    segundoApellido: string | null;
    fechaNacimiento: Date | null;
    fechaDesaparicion: Date | null;
    lugarNacimiento: string;
    sexoAsignado: string | null;
    telefono: string | null;
    correo: string | null;
    direccion: string | null;
    calle: string | null;
    numero: string | null;
    colonia: string | null;
    codigoPostal: string | null;
    municipioOAlcaldia: string | null;
    entidadFederativa: string | null;
    estado: EstadoReporte;
    faseActual: number;
    busquedaHistoricaCompletada: boolean;
    createdAt: Date;
    updatedAt: Date;
}
