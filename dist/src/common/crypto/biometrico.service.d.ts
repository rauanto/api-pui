import { ConfigService } from '@nestjs/config';
export type EtiquetaHuella = 'rone' | 'rtwo' | 'rthree' | 'rfour' | 'rfive' | 'lone' | 'ltwo' | 'lthree' | 'lfour' | 'lfive' | 'rpalm' | 'lpalm';
export declare class BiometricoService {
    private readonly config;
    private readonly logger;
    private readonly algoritmo;
    private readonly IV_BYTES;
    private readonly TAG_BYTES;
    constructor(config: ConfigService);
    cifrar(datos: Buffer): string;
    descifrar(datosBase64: string): Buffer;
    cifrarFoto(imagenBuffer: Buffer): string;
    cifrarHuella(huellaBuffer: Buffer): string;
    prepararHuellas(mapa: Partial<Record<EtiquetaHuella, Buffer>>): Record<string, string>;
    private obtenerClave;
}
