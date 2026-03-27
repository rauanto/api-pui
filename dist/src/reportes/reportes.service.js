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
var ReportesService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.ReportesService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const reporte_entity_1 = require("./entities/reporte.entity");
const busqueda_service_1 = require("../busqueda/busqueda.service");
const audit_service_1 = require("../audit/audit.service");
let ReportesService = ReportesService_1 = class ReportesService {
    repo;
    busquedaService;
    auditService;
    logger = new common_1.Logger(ReportesService_1.name);
    constructor(repo, busquedaService, auditService) {
        this.repo = repo;
        this.busquedaService = busquedaService;
        this.auditService = auditService;
    }
    async activar(dto) {
        const reporte = this.repo.create({
            id: dto.id,
            curp: dto.curp,
            nombre: dto.nombre ?? null,
            primerApellido: dto.primer_apellido ?? null,
            segundoApellido: dto.segundo_apellido ?? null,
            fechaNacimiento: dto.fecha_nacimiento
                ? new Date(dto.fecha_nacimiento)
                : null,
            fechaDesaparicion: dto.fecha_desaparicion
                ? new Date(dto.fecha_desaparicion)
                : null,
            lugarNacimiento: dto.lugar_nacimiento,
            sexoAsignado: dto.sexo_asignado ?? null,
            telefono: dto.telefono ?? null,
            correo: dto.correo ?? null,
            direccion: dto.direccion ?? null,
            calle: dto.calle ?? null,
            numero: dto.numero ?? null,
            colonia: dto.colonia ?? null,
            codigoPostal: dto.codigo_postal ?? null,
            municipioOAlcaldia: dto.municipio_o_alcaldia ?? null,
            entidadFederativa: dto.entidad_federativa ?? null,
            estado: 'activo',
            faseActual: 1,
        });
        await this.repo.save(reporte);
        this.logger.log(`Reporte activado: ${dto.id} CURP: ${dto.curp}`);
        await this.auditService.registrar({
            metodo: 'POST',
            endpoint: '/activar-reporte',
            direccion: 'entrante',
            reporteId: dto.id,
            curp: dto.curp,
            payloadResumen: {
                id: dto.id,
                curp: dto.curp,
                lugar_nacimiento: dto.lugar_nacimiento,
            },
            statusCode: 200,
        });
        setImmediate(() => {
            this.busquedaService
                .ejecutarFases(reporte)
                .catch((err) => this.logger.error(`Error en fases de búsqueda para ${dto.id}`, err));
        });
    }
    async desactivar(id) {
        await this.repo.update({ id }, { estado: 'desactivado' });
        this.logger.log(`Reporte desactivado: ${id}`);
        await this.busquedaService.detenerBusquedaContinua(id);
        await this.auditService.registrar({
            metodo: 'POST',
            endpoint: '/desactivar-reporte',
            direccion: 'entrante',
            reporteId: id,
            payloadResumen: { id },
            statusCode: 200,
        });
    }
};
exports.ReportesService = ReportesService;
exports.ReportesService = ReportesService = ReportesService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(reporte_entity_1.Reporte)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        busqueda_service_1.BusquedaService,
        audit_service_1.AuditService])
], ReportesService);
//# sourceMappingURL=reportes.service.js.map