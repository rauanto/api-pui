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
exports.Reporte = void 0;
const typeorm_1 = require("typeorm");
let Reporte = class Reporte {
    id;
    curp;
    nombre;
    primerApellido;
    segundoApellido;
    fechaNacimiento;
    fechaDesaparicion;
    lugarNacimiento;
    sexoAsignado;
    telefono;
    correo;
    direccion;
    calle;
    numero;
    colonia;
    codigoPostal;
    municipioOAlcaldia;
    entidadFederativa;
    estado;
    faseActual;
    busquedaHistoricaCompletada;
    createdAt;
    updatedAt;
};
exports.Reporte = Reporte;
__decorate([
    (0, typeorm_1.PrimaryColumn)({ type: 'varchar', length: 75 }),
    __metadata("design:type", String)
], Reporte.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 18 }),
    __metadata("design:type", String)
], Reporte.prototype, "curp", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 50, nullable: true }),
    __metadata("design:type", Object)
], Reporte.prototype, "nombre", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'primer_apellido',
        type: 'varchar',
        length: 50,
        nullable: true,
    }),
    __metadata("design:type", Object)
], Reporte.prototype, "primerApellido", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'segundo_apellido',
        type: 'varchar',
        length: 50,
        nullable: true,
    }),
    __metadata("design:type", Object)
], Reporte.prototype, "segundoApellido", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'fecha_nacimiento', type: 'date', nullable: true }),
    __metadata("design:type", Object)
], Reporte.prototype, "fechaNacimiento", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'fecha_desaparicion', type: 'date', nullable: true }),
    __metadata("design:type", Object)
], Reporte.prototype, "fechaDesaparicion", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'lugar_nacimiento', type: 'varchar', length: 20 }),
    __metadata("design:type", String)
], Reporte.prototype, "lugarNacimiento", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'sexo_asignado', type: 'varchar', length: 1, nullable: true }),
    __metadata("design:type", Object)
], Reporte.prototype, "sexoAsignado", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 15, nullable: true }),
    __metadata("design:type", Object)
], Reporte.prototype, "telefono", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 50, nullable: true }),
    __metadata("design:type", Object)
], Reporte.prototype, "correo", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', nullable: true }),
    __metadata("design:type", Object)
], Reporte.prototype, "direccion", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 50, nullable: true }),
    __metadata("design:type", Object)
], Reporte.prototype, "calle", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 20, nullable: true }),
    __metadata("design:type", Object)
], Reporte.prototype, "numero", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 50, nullable: true }),
    __metadata("design:type", Object)
], Reporte.prototype, "colonia", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'codigo_postal', type: 'varchar', length: 5, nullable: true }),
    __metadata("design:type", Object)
], Reporte.prototype, "codigoPostal", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'municipio_o_alcaldia',
        type: 'varchar',
        length: 100,
        nullable: true,
    }),
    __metadata("design:type", Object)
], Reporte.prototype, "municipioOAlcaldia", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'entidad_federativa',
        type: 'varchar',
        length: 40,
        nullable: true,
    }),
    __metadata("design:type", Object)
], Reporte.prototype, "entidadFederativa", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'enum', enum: ['activo', 'desactivado'], default: 'activo' }),
    __metadata("design:type", String)
], Reporte.prototype, "estado", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'fase_actual', type: 'tinyint', default: 1 }),
    __metadata("design:type", Number)
], Reporte.prototype, "faseActual", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'busqueda_historica_completada',
        type: 'boolean',
        default: false,
    }),
    __metadata("design:type", Boolean)
], Reporte.prototype, "busquedaHistoricaCompletada", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: 'created_at' }),
    __metadata("design:type", Date)
], Reporte.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)({ name: 'updated_at' }),
    __metadata("design:type", Date)
], Reporte.prototype, "updatedAt", void 0);
exports.Reporte = Reporte = __decorate([
    (0, typeorm_1.Entity)('reportes')
], Reporte);
//# sourceMappingURL=reporte.entity.js.map