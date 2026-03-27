"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var BiometricoService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.BiometricoService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const crypto_1 = require("crypto");
let BiometricoService = BiometricoService_1 = class BiometricoService {
    config;
    logger = new common_1.Logger(BiometricoService_1.name);
    algoritmo = 'aes-256-gcm';
    IV_BYTES = 12;
    TAG_BYTES = 16;
    constructor(config) {
        this.config = config;
    }
    cifrar(datos) {
        const clave = this.obtenerClave();
        const iv = (0, crypto_1.randomBytes)(this.IV_BYTES);
        const cipher = (0, crypto_1.createCipheriv)(this.algoritmo, clave, iv);
        const cifrado = Buffer.concat([cipher.update(datos), cipher.final()]);
        const tag = cipher.getAuthTag();
        return Buffer.concat([iv, tag, cifrado]).toString('base64');
    }
    descifrar(datosBase64) {
        const clave = this.obtenerClave();
        const buffer = Buffer.from(datosBase64, 'base64');
        const iv = buffer.subarray(0, this.IV_BYTES);
        const tag = buffer.subarray(this.IV_BYTES, this.IV_BYTES + this.TAG_BYTES);
        const cifrado = buffer.subarray(this.IV_BYTES + this.TAG_BYTES);
        const decipher = (0, crypto_1.createDecipheriv)(this.algoritmo, clave, iv);
        decipher.setAuthTag(tag);
        return Buffer.concat([decipher.update(cifrado), decipher.final()]);
    }
    cifrarFoto(imagenBuffer) {
        return this.cifrar(imagenBuffer);
    }
    cifrarHuella(huellaBuffer) {
        return this.cifrar(huellaBuffer);
    }
    prepararHuellas(mapa) {
        const resultado = {};
        for (const [etiqueta, buffer] of Object.entries(mapa)) {
            if (buffer) {
                resultado[etiqueta] = this.cifrarHuella(buffer);
            }
        }
        return resultado;
    }
    obtenerClave() {
        const claveStr = this.config.get('PUI_BIOMETRICO_KEY');
        if (!claveStr) {
            throw new Error('PUI_BIOMETRICO_KEY no está configurada');
        }
        const claveBuffer = Buffer.from(claveStr, 'utf-8');
        if (claveBuffer.length !== 32) {
            throw new Error(`PUI_BIOMETRICO_KEY debe tener exactamente 32 bytes (actual: ${claveBuffer.length})`);
        }
        return claveBuffer;
    }
};
exports.BiometricoService = BiometricoService;
exports.BiometricoService = BiometricoService = BiometricoService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], BiometricoService);
//# sourceMappingURL=biometrico.service.js.map