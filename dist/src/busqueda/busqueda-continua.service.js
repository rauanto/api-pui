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
var BusquedaContinuaService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.BusquedaContinuaService = void 0;
const common_1 = require("@nestjs/common");
const schedule_1 = require("@nestjs/schedule");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const cron_1 = require("cron");
const reporte_entity_1 = require("../reportes/entities/reporte.entity");
const coincidencias_service_1 = require("../coincidencias/coincidencias.service");
const config_1 = require("@nestjs/config");
let BusquedaContinuaService = BusquedaContinuaService_1 = class BusquedaContinuaService {
    reporteRepo;
    coincidenciasService;
    config;
    scheduler;
    logger = new common_1.Logger(BusquedaContinuaService_1.name);
    constructor(reporteRepo, coincidenciasService, config, scheduler) {
        this.reporteRepo = reporteRepo;
        this.coincidenciasService = coincidenciasService;
        this.config = config;
        this.scheduler = scheduler;
    }
    async registrarReporte(reporteId) {
        const jobName = `busqueda-continua-${reporteId}`;
        if (this.scheduler.doesExist('cron', jobName)) {
            this.logger.warn(`Job ya existe para reporte ${reporteId}`);
            return;
        }
        const job = new cron_1.CronJob(schedule_1.CronExpression.EVERY_HOUR, async () => {
            await this.ejecutarBusquedaContinua(reporteId);
        });
        this.scheduler.addCronJob(jobName, job);
        job.start();
        this.logger.log(`[Fase 3] Cron registrado para reporte ${reporteId}`);
    }
    async eliminarReporte(reporteId) {
        const jobName = `busqueda-continua-${reporteId}`;
        try {
            this.scheduler.deleteCronJob(jobName);
            this.logger.log(`[Fase 3] Cron eliminado para reporte ${reporteId}`);
        }
        catch {
            this.logger.warn(`No se encontró job para reporte ${reporteId}`);
        }
    }
    async ejecutarBusquedaContinua(reporteId) {
        const reporte = await this.reporteRepo.findOne({
            where: { id: reporteId },
        });
        if (!reporte || reporte.estado === 'desactivado') {
            await this.eliminarReporte(reporteId);
            return;
        }
        this.logger.log(`[Fase 3] Ejecutando búsqueda continua para CURP ${reporte.curp}`);
        const nuevasCoincidencias = await this.buscarNuevosRegistros(reporte.curp);
        for (const coincidencia of nuevasCoincidencias) {
            await this.coincidenciasService.enviarNotificacion({
                curp: reporte.curp,
                id: reporte.id,
                lugar_nacimiento: reporte.lugarNacimiento,
                institucion_id: this.config.get('PUI_INSTITUCION_ID') ?? '',
                fase_busqueda: '3',
                tipo_evento: coincidencia.tipo,
                fecha_evento: coincidencia.fecha,
                descripcion_lugar_evento: coincidencia.descripcionLugar,
                direccion_evento: coincidencia.direccion,
            }, reporte.id);
        }
    }
    async restaurarJobsActivos() {
        this.scheduler.deleteCronJob('restaurar-jobs');
        const reportesActivos = await this.reporteRepo.find({
            where: { estado: 'activo', busquedaHistoricaCompletada: true },
        });
        this.logger.log(`[Fase 3] Restaurando ${reportesActivos.length} jobs al arrancar`);
        for (const reporte of reportesActivos) {
            await this.registrarReporte(reporte.id);
        }
    }
    async buscarNuevosRegistros(_curp) {
        return [];
    }
};
exports.BusquedaContinuaService = BusquedaContinuaService;
__decorate([
    (0, schedule_1.Cron)('30 * * * * *', { name: 'restaurar-jobs' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], BusquedaContinuaService.prototype, "restaurarJobsActivos", null);
exports.BusquedaContinuaService = BusquedaContinuaService = BusquedaContinuaService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(reporte_entity_1.Reporte)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        coincidencias_service_1.CoincidenciasService,
        config_1.ConfigService,
        schedule_1.SchedulerRegistry])
], BusquedaContinuaService);
//# sourceMappingURL=busqueda-continua.service.js.map