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
Object.defineProperty(exports, "__esModule", { value: true });
exports.ReportesController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const throttler_1 = require("@nestjs/throttler");
const jwt_inst_guard_1 = require("../common/guards/jwt-inst.guard");
const reportes_service_1 = require("./reportes.service");
const activar_reporte_dto_1 = require("./dto/activar-reporte.dto");
const desactivar_reporte_dto_1 = require("./dto/desactivar-reporte.dto");
const OK_SCHEMA = (message) => ({
    schema: { example: { message } },
});
let ReportesController = class ReportesController {
    reportesService;
    constructor(reportesService) {
        this.reportesService = reportesService;
    }
    async activarReporte(dto) {
        await this.reportesService.activar(dto);
        return {
            message: 'La solicitud de activación del reporte de búsqueda se recibió correctamente.',
        };
    }
    async activarReportePrueba(_dto) {
        return {
            message: 'Prueba recibida correctamente. Conectividad y autenticación verificadas.',
        };
    }
    async desactivarReporte(dto) {
        await this.reportesService.desactivar(dto.id);
        return { message: 'Reporte desactivado correctamente.' };
    }
};
exports.ReportesController = ReportesController;
__decorate([
    (0, common_1.Post)('activar-reporte'),
    (0, common_1.HttpCode)(200),
    (0, swagger_1.ApiOperation)({
        summary: 'Registrar nuevo reporte de búsqueda',
        description: 'La PUI notifica un nuevo caso de persona desaparecida. ' +
            'El endpoint responde `200` de forma **inmediata** y ejecuta las 3 fases de búsqueda en segundo plano:\n\n' +
            '- **Fase 1** — Consulta histórica en base de datos propios\n' +
            '- **Fase 2** — Envío de coincidencias a la PUI\n' +
            '- **Fase 3** — Búsqueda continua programada (cron)',
    }),
    (0, swagger_1.ApiBody)({ type: activar_reporte_dto_1.ActivarReporteDto }),
    (0, swagger_1.ApiOkResponse)({
        description: 'Reporte recibido y procesamiento iniciado en background',
        ...OK_SCHEMA('La solicitud de activación del reporte de búsqueda se recibió correctamente.'),
    }),
    (0, swagger_1.ApiUnauthorizedResponse)({
        description: 'Token JWT inválido, expirado o ausente',
    }),
    (0, swagger_1.ApiResponse)({
        status: 400,
        description: 'Body inválido — campos faltantes o CURP con formato incorrecto',
    }),
    (0, swagger_1.ApiResponse)({ status: 429, description: 'Rate limit superado' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [activar_reporte_dto_1.ActivarReporteDto]),
    __metadata("design:returntype", Promise)
], ReportesController.prototype, "activarReporte", null);
__decorate([
    (0, common_1.Post)('activar-reporte-prueba'),
    (0, common_1.HttpCode)(200),
    (0, swagger_1.ApiOperation)({
        summary: '[Sandbox] Verificar conectividad y autenticación',
        description: 'Endpoint de prueba **que no persiste datos**. ' +
            'Permite a la PUI verificar que la conectividad y el token JWT funcionan correctamente ' +
            'antes de operar con el endpoint real `/activar-reporte`.',
    }),
    (0, swagger_1.ApiBody)({ type: activar_reporte_dto_1.ActivarReporteDto }),
    (0, swagger_1.ApiOkResponse)({
        description: 'Conectividad y autenticación verificadas correctamente',
        ...OK_SCHEMA('Prueba recibida correctamente. Conectividad y autenticación verificadas.'),
    }),
    (0, swagger_1.ApiUnauthorizedResponse)({
        description: 'Token JWT inválido, expirado o ausente',
    }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [activar_reporte_dto_1.ActivarReporteDto]),
    __metadata("design:returntype", Promise)
], ReportesController.prototype, "activarReportePrueba", null);
__decorate([
    (0, common_1.Post)('desactivar-reporte'),
    (0, common_1.HttpCode)(200),
    (0, swagger_1.ApiOperation)({
        summary: 'Cerrar un reporte de búsqueda activo',
        description: 'La PUI notifica que el caso fue resuelto o cerrado. ' +
            'Detiene la búsqueda continua (cron de **Fase 3**) y marca el reporte como `desactivado` en la base de datos.',
    }),
    (0, swagger_1.ApiBody)({ type: desactivar_reporte_dto_1.DesactivarReporteDto }),
    (0, swagger_1.ApiOkResponse)({
        description: 'Reporte desactivado y búsqueda continua detenida',
        ...OK_SCHEMA('Reporte desactivado correctamente.'),
    }),
    (0, swagger_1.ApiUnauthorizedResponse)({
        description: 'Token JWT inválido, expirado o ausente',
    }),
    (0, swagger_1.ApiResponse)({
        status: 400,
        description: 'ID del reporte con formato inválido',
    }),
    (0, swagger_1.ApiResponse)({
        status: 404,
        description: 'Reporte no encontrado o ya desactivado',
    }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [desactivar_reporte_dto_1.DesactivarReporteDto]),
    __metadata("design:returntype", Promise)
], ReportesController.prototype, "desactivarReporte", null);
exports.ReportesController = ReportesController = __decorate([
    (0, swagger_1.ApiTags)('Reportes'),
    (0, swagger_1.ApiBearerAuth)('jwt'),
    (0, common_1.Controller)(),
    (0, common_1.UseGuards)(throttler_1.ThrottlerGuard, jwt_inst_guard_1.JwtInstGuard),
    __metadata("design:paramtypes", [reportes_service_1.ReportesService])
], ReportesController);
//# sourceMappingURL=reportes.controller.js.map