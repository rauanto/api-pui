export declare class DomicilioDto {
    direccion?: string;
    calle?: string;
    numero?: string;
    colonia?: string;
    codigo_postal?: string;
    municipio_o_alcaldia?: string;
    entidad_federativa?: string;
}
export declare class NombreCompletoDto {
    nombre?: string;
    primer_apellido?: string;
    segundo_apellido?: string;
}
export declare class NotificarCoincidenciaDto {
    curp: string;
    id: string;
    lugar_nacimiento: string;
    institucion_id: string;
    fase_busqueda: string;
    nombre_completo?: NombreCompletoDto;
    fecha_nacimiento?: string;
    sexo_asignado?: string;
    telefono?: string;
    correo?: string;
    domicilio?: DomicilioDto;
    fotos?: string[];
    formato_fotos?: string;
    huellas?: Record<string, string>;
    formato_huellas?: string;
    tipo_evento?: string;
    fecha_evento?: string;
    descripcion_lugar_evento?: string;
    direccion_evento?: DomicilioDto;
}
