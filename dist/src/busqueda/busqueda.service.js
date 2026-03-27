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
var BusquedaService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.BusquedaService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const reporte_entity_1 = require("../reportes/entities/reporte.entity");
const coincidencias_service_1 = require("../coincidencias/coincidencias.service");
const config_1 = require("@nestjs/config");
const busqueda_continua_service_1 = require("./busqueda-continua.service");
const pui_service_1 = require("../pui/pui.service");
let BusquedaService = BusquedaService_1 = class BusquedaService {
    reporteRepo;
    pui;
    coincidenciasService;
    continuaService;
    config;
    logger = new common_1.Logger(BusquedaService_1.name);
    constructor(reporteRepo, pui, coincidenciasService, continuaService, config) {
        this.reporteRepo = reporteRepo;
        this.pui = pui;
        this.coincidenciasService = coincidenciasService;
        this.continuaService = continuaService;
        this.config = config;
    }
    async ejecutarFases(reporte) {
        try {
            await this.ejecutarFase1(reporte);
            await this.ejecutarFase2(reporte);
            await this.continuaService.registrarReporte(reporte.id);
        }
        catch (err) {
            this.logger.error(`Error en fases para ${reporte.id}`, err);
        }
    }
    async ejecutarFase1(reporte) {
        this.logger.log(`[Fase 1] Iniciando para CURP ${reporte.curp}`);
        const datosEncontrados = await this.buscarDatosBasicosEnSistemaInterno(reporte.curp);
        if (!datosEncontrados) {
            this.logger.log(`[Fase 1] Sin datos para ${reporte.curp} — omitiendo notificación`);
            await this.reporteRepo.update(reporte.id, { faseActual: 2 });
            return;
        }
        const payload = {
            curp: reporte.curp,
            id: reporte.id,
            lugar_nacimiento: reporte.lugarNacimiento,
            institucion_id: this.config.get('PUI_INSTITUCION_ID') ?? '',
            fase_busqueda: '1',
            nombre_completo: datosEncontrados.nombre
                ? {
                    nombre: datosEncontrados.nombre,
                    primer_apellido: datosEncontrados.primerApellido,
                    segundo_apellido: datosEncontrados.segundoApellido,
                }
                : undefined,
            fecha_nacimiento: datosEncontrados.fechaNacimiento,
            sexo_asignado: datosEncontrados.sexo,
            telefono: datosEncontrados.telefono,
            correo: datosEncontrados.correo,
        };
        await this.coincidenciasService.enviarNotificacion(payload, reporte.id);
        await this.reporteRepo.update(reporte.id, { faseActual: 2 });
        this.logger.log(`[Fase 1] Completada para ${reporte.curp}`);
    }
    async ejecutarFase2(reporte) {
        this.logger.log(`[Fase 2] Iniciando para CURP ${reporte.curp}`);
        if (!reporte.fechaDesaparicion) {
            this.logger.log(`[Fase 2] Sin fecha de desaparición — omitiendo`);
            await this.finalizarFase2(reporte);
            return;
        }
        const hoy = new Date();
        const limiteMax = new Date(hoy);
        limiteMax.setFullYear(hoy.getFullYear() - 12);
        const desde = reporte.fechaDesaparicion < limiteMax
            ? limiteMax
            : reporte.fechaDesaparicion;
        const eventosHistoricos = await this.buscarHistoricoEnSistemaInterno(reporte.curp, desde, hoy);
        for (const evento of eventosHistoricos) {
            const payload = {
                curp: reporte.curp,
                id: reporte.id,
                lugar_nacimiento: reporte.lugarNacimiento,
                institucion_id: this.config.get('PUI_INSTITUCION_ID') ?? '',
                fase_busqueda: '2',
                tipo_evento: evento.tipo,
                fecha_evento: evento.fecha,
                descripcion_lugar_evento: evento.descripcionLugar,
                direccion_evento: evento.direccion,
            };
            await this.coincidenciasService.enviarNotificacion(payload, reporte.id);
        }
        await this.finalizarFase2(reporte);
    }
    async finalizarFase2(reporte) {
        try {
            await this.pui.busquedaFinalizada(reporte.id);
        }
        catch (err) {
            this.logger.warn(`[Fase 2] No se pudo notificar busqueda-finalizada a la PUI para ${reporte.id} — continuando`, err);
        }
        await this.reporteRepo.update(reporte.id, {
            faseActual: 3,
            busquedaHistoricaCompletada: true,
        });
        this.logger.log(`[Fase 2] Finalizada para ${reporte.curp}`);
    }
    async detenerBusquedaContinua(reporteId) {
        await this.continuaService.eliminarReporte(reporteId);
    }
    async buscarDatosBasicosEnSistemaInterno(_curp) {
        return null;
    }
    async buscarHistoricoEnSistemaInterno(_curp, _desde, _hasta) {
        return [];
    }
};
exports.BusquedaService = BusquedaService;
exports.BusquedaService = BusquedaService = BusquedaService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(reporte_entity_1.Reporte)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        pui_service_1.PuiService,
        coincidencias_service_1.CoincidenciasService,
        busqueda_continua_service_1.BusquedaContinuaService,
        config_1.ConfigService])
], BusquedaService);
//# sourceMappingURL=busqueda.service.js.map