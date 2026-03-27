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
exports.Coincidencia = void 0;
const typeorm_1 = require("typeorm");
const reporte_entity_1 = require("../../reportes/entities/reporte.entity");
let Coincidencia = class Coincidencia {
    id;
    reporteId;
    reporte;
    fase;
    tipoEvento;
    fechaEvento;
    descripcionLugar;
    direccionEvento;
    enviadoPui;
    respuestaPui;
    createdAt;
};
exports.Coincidencia = Coincidencia;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
    __metadata("design:type", String)
], Coincidencia.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'reporte_id', type: 'varchar', length: 75 }),
    __metadata("design:type", String)
], Coincidencia.prototype, "reporteId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => reporte_entity_1.Reporte),
    (0, typeorm_1.JoinColumn)({ name: 'reporte_id' }),
    __metadata("design:type", reporte_entity_1.Reporte)
], Coincidencia.prototype, "reporte", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'tinyint' }),
    __metadata("design:type", Number)
], Coincidencia.prototype, "fase", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'tipo_evento', type: 'varchar', length: 500, nullable: true }),
    __metadata("design:type", Object)
], Coincidencia.prototype, "tipoEvento", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'fecha_evento', type: 'date', nullable: true }),
    __metadata("design:type", Object)
], Coincidencia.prototype, "fechaEvento", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'descripcion_lugar',
        type: 'varchar',
        length: 500,
        nullable: true,
    }),
    __metadata("design:type", Object)
], Coincidencia.prototype, "descripcionLugar", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'direccion_evento', type: 'json', nullable: true }),
    __metadata("design:type", Object)
], Coincidencia.prototype, "direccionEvento", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'enviado_pui', type: 'boolean', default: false }),
    __metadata("design:type", Boolean)
], Coincidencia.prototype, "enviadoPui", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'respuesta_pui', type: 'int', nullable: true }),
    __metadata("design:type", Object)
], Coincidencia.prototype, "respuestaPui", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: 'created_at' }),
    __metadata("design:type", Date)
], Coincidencia.prototype, "createdAt", void 0);
exports.Coincidencia = Coincidencia = __decorate([
    (0, typeorm_1.Entity)('coincidencias')
], Coincidencia);
//# sourceMappingURL=coincidencia.entity.js.map