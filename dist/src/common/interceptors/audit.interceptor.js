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
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuditInterceptor = void 0;
const common_1 = require("@nestjs/common");
const operators_1 = require("rxjs/operators");
const audit_service_1 = require("../../audit/audit.service");
let AuditInterceptor = class AuditInterceptor {
    auditService;
    constructor(auditService) {
        this.auditService = auditService;
    }
    intercept(context, next) {
        const ctx = context.switchToHttp();
        const req = ctx.getRequest();
        const res = ctx.getResponse();
        const inicio = Date.now();
        const { method, url, body } = req;
        const auditableEndpoints = [
            '/activar-reporte',
            '/desactivar-reporte',
            '/activar-reporte-prueba',
        ];
        const shoudAudit = auditableEndpoints.some((ep) => url.includes(ep));
        return next.handle().pipe((0, operators_1.tap)(() => {
            if (shoudAudit) {
                const payloadResumen = { ...body };
                this.auditService
                    .registrar({
                    metodo: method,
                    endpoint: url,
                    direccion: 'entrante',
                    statusCode: res.statusCode,
                    payloadResumen,
                    duracionMs: Date.now() - inicio,
                })
                    .catch(console.error);
            }
        }), (0, operators_1.catchError)((error) => {
            if (shoudAudit) {
                const payloadResumen = { ...body };
                this.auditService
                    .registrar({
                    metodo: method,
                    endpoint: url,
                    direccion: 'entrante',
                    statusCode: error?.status ?? 500,
                    error: error?.message ?? 'Internal server error',
                    payloadResumen,
                    duracionMs: Date.now() - inicio,
                })
                    .catch(console.error);
            }
            throw error;
        }));
    }
};
exports.AuditInterceptor = AuditInterceptor;
exports.AuditInterceptor = AuditInterceptor = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [audit_service_1.AuditService])
], AuditInterceptor);
//# sourceMappingURL=audit.interceptor.js.map