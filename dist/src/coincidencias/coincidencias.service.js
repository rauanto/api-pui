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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var CoincidenciasService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.CoincidenciasService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const coincidencia_entity_1 = require("./entities/coincidencia.entity");
const pui_service_1 = require("../pui/pui.service");
let CoincidenciasService = CoincidenciasService_1 = class CoincidenciasService {
    coincidenciasRepo;
    puiService;
    logger = new common_1.Logger(CoincidenciasService_1.name);
    constructor(coincidenciasRepo, puiService) {
        this.coincidenciasRepo = coincidenciasRepo;
        this.puiService = puiService;
    }
    async enviarNotificacion(dto, reporteId) {
        try {
            this.logger.log(`Enviando coincidencia a PUI para reporte ${reporteId}`);
            await this.puiService.notificarCoincidencia(dto);
            const coincidencia = this.coincidenciasRepo.create({
                reporteId: reporteId,
                fase: parseInt(dto.fase_busqueda, 10),
                tipoEvento: dto.tipo_evento ?? null,
                fechaEvento: dto.fecha_evento ? new Date(dto.fecha_evento) : null,
                descripcionLugar: dto.descripcion_lugar_evento ?? null,
                direccionEvento: dto.direccion_evento ?? null,
                enviadoPui: true,
                respuestaPui: 200,
            });
            return await this.coincidenciasRepo.save(coincidencia);
        }
        catch (error) {
            this.logger.error(`Error enviando coincidencia a PUI para reporte ${reporteId}`, error);
            const coincidenciaObj = this.coincidenciasRepo.create({
                reporteId: reporteId,
                fase: parseInt(dto.fase_busqueda, 10),
                tipoEvento: dto.tipo_evento ?? null,
                fechaEvento: dto.fecha_evento ? new Date(dto.fecha_evento) : null,
                descripcionLugar: dto.descripcion_lugar_evento ?? null,
                direccionEvento: dto.direccion_evento ?? null,
                enviadoPui: false,
            });
            await this.coincidenciasRepo.save(coincidenciaObj);
            throw error;
        }
    }
};
exports.CoincidenciasService = CoincidenciasService;
exports.CoincidenciasService = CoincidenciasService = CoincidenciasService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(coincidencia_entity_1.Coincidencia)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        pui_service_1.PuiService])
], CoincidenciasService);
//# sourceMappingURL=coincidencias.service.js.map