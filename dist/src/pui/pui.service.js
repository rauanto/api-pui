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
var PuiService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.PuiService = void 0;
const common_1 = require("@nestjs/common");
const axios_1 = require("@nestjs/axios");
const config_1 = require("@nestjs/config");
const rxjs_1 = require("rxjs");
const pui_auth_service_1 = require("./pui-auth.service");
const audit_service_1 = require("../audit/audit.service");
let PuiService = PuiService_1 = class PuiService {
    http;
    config;
    authService;
    auditService;
    logger = new common_1.Logger(PuiService_1.name);
    constructor(http, config, authService, auditService) {
        this.http = http;
        this.config = config;
        this.authService = authService;
        this.auditService = auditService;
    }
    get baseUrl() {
        return this.config.get('PUI_BASE_URL') ?? '';
    }
    get institucionId() {
        return this.config.get('PUI_INSTITUCION_ID') ?? '';
    }
    async notificarCoincidencia(dto) {
        const token = await this.authService.getToken();
        const inicio = Date.now();
        try {
            const { status } = await (0, rxjs_1.firstValueFrom)(this.http.post(`${this.baseUrl}/notificar-coincidencia`, dto, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json; charset=utf-8',
                },
            }));
            this.logger.log(`Coincidencia notificada OK [${status}] id=${dto.id} fase=${dto.fase_busqueda}`);
            await this.auditService.registrar({
                metodo: 'POST',
                endpoint: '/notificar-coincidencia',
                direccion: 'saliente',
                reporteId: dto.id,
                curp: dto.curp,
                payloadResumen: {
                    id: dto.id,
                    curp: dto.curp,
                    fase_busqueda: dto.fase_busqueda,
                },
                statusCode: status,
                duracionMs: Date.now() - inicio,
            });
        }
        catch (error) {
            const status = error?.response?.status ?? 500;
            const mensaje = error?.response?.data ?? error.message;
            this.logger.error(`Error al notificar coincidencia id=${dto.id}`, mensaje);
            await this.auditService.registrar({
                metodo: 'POST',
                endpoint: '/notificar-coincidencia',
                direccion: 'saliente',
                reporteId: dto.id,
                curp: dto.curp,
                statusCode: status,
                error: JSON.stringify(mensaje),
                duracionMs: Date.now() - inicio,
            });
            throw new common_1.HttpException(mensaje, status);
        }
    }
    async busquedaFinalizada(reporteId) {
        const token = await this.authService.getToken();
        const inicio = Date.now();
        const body = {
            id: reporteId,
            institucion_id: this.institucionId,
        };
        try {
            const { status } = await (0, rxjs_1.firstValueFrom)(this.http.post(`${this.baseUrl}/busqueda-finalizada`, body, {
                headers: { Authorization: `Bearer ${token}` },
            }));
            this.logger.log(`Búsqueda finalizada notificada OK [${status}] id=${reporteId}`);
            await this.auditService.registrar({
                metodo: 'POST',
                endpoint: '/busqueda-finalizada',
                direccion: 'saliente',
                reporteId,
                statusCode: status,
                duracionMs: Date.now() - inicio,
            });
        }
        catch (error) {
            this.logger.error(`Error en /busqueda-finalizada id=${reporteId}`, error?.response?.data);
            await this.auditService.registrar({
                metodo: 'POST',
                endpoint: '/busqueda-finalizada',
                direccion: 'saliente',
                reporteId,
                statusCode: error?.response?.status ?? 500,
                error: JSON.stringify(error?.response?.data),
                duracionMs: Date.now() - inicio,
            });
        }
    }
    async listarReportes() {
        const token = await this.authService.getToken();
        const { data } = await (0, rxjs_1.firstValueFrom)(this.http.get(`${this.baseUrl}/reportes`, {
            headers: { Authorization: `Bearer ${token}` },
        }));
        return data;
    }
};
exports.PuiService = PuiService;
exports.PuiService = PuiService = PuiService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [axios_1.HttpService,
        config_1.ConfigService,
        pui_auth_service_1.PuiAuthService,
        audit_service_1.AuditService])
], PuiService);
//# sourceMappingURL=pui.service.js.map