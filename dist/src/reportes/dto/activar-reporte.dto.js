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
exports.ActivarReporteDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const class_validator_1 = require("class-validator");
class ActivarReporteDto {
    id;
    curp;
    lugar_nacimiento;
    nombre;
    primer_apellido;
    segundo_apellido;
    fecha_nacimiento;
    fecha_desaparicion;
    sexo_asignado;
    telefono;
    correo;
    direccion;
    calle;
    numero;
    colonia;
    codigo_postal;
    municipio_o_alcaldia;
    entidad_federativa;
}
exports.ActivarReporteDto = ActivarReporteDto;
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Identificador único del reporte asignado por la PUI (string de hasta 75 chars)',
        example: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
        maxLength: 75,
    }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.Length)(1, 75),
    __metadata("design:type", String)
], ActivarReporteDto.prototype, "id", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'CURP de la persona desaparecida. 18 caracteres alfanuméricos',
        example: 'GOPM800101HDFRRS09',
        minLength: 18,
        maxLength: 18,
    }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.Length)(18, 18),
    __metadata("design:type", String)
], ActivarReporteDto.prototype, "curp", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Clave de entidad federativa de nacimiento (catálogo RENAPO)',
        example: 'DF',
        maxLength: 20,
    }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.Length)(0, 20),
    __metadata("design:type", String)
], ActivarReporteDto.prototype, "lugar_nacimiento", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Nombre(s) de la persona',
        example: 'Juan Carlos',
        maxLength: 50,
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.Length)(0, 50),
    __metadata("design:type", String)
], ActivarReporteDto.prototype, "nombre", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Primer apellido',
        example: 'González',
        maxLength: 50,
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.Length)(0, 50),
    __metadata("design:type", String)
], ActivarReporteDto.prototype, "primer_apellido", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Segundo apellido',
        example: 'Pérez',
        maxLength: 50,
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.Length)(0, 50),
    __metadata("design:type", String)
], ActivarReporteDto.prototype, "segundo_apellido", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Fecha de nacimiento en formato ISO 8601 (YYYY-MM-DD)',
        example: '1980-01-01',
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsDateString)(),
    __metadata("design:type", String)
], ActivarReporteDto.prototype, "fecha_nacimiento", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Fecha de desaparición en formato ISO 8601 (YYYY-MM-DD)',
        example: '2024-03-15',
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsDateString)(),
    __metadata("design:type", String)
], ActivarReporteDto.prototype, "fecha_desaparicion", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Sexo asignado al nacer. H=Hombre, M=Mujer, X=No binario/No especificado',
        example: 'H',
        enum: ['H', 'M', 'X'],
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsIn)(['H', 'M', 'X']),
    __metadata("design:type", String)
], ActivarReporteDto.prototype, "sexo_asignado", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Número de teléfono de contacto',
        example: '5551234567',
        maxLength: 15,
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.Length)(0, 15),
    __metadata("design:type", String)
], ActivarReporteDto.prototype, "telefono", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Correo electrónico de contacto',
        example: 'familiar@correo.com',
        maxLength: 50,
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.Length)(0, 50),
    __metadata("design:type", String)
], ActivarReporteDto.prototype, "correo", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Dirección completa en texto libre',
        example: 'Calle Reforma 123, Col. Centro, CDMX',
        maxLength: 500,
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.Length)(0, 500),
    __metadata("design:type", String)
], ActivarReporteDto.prototype, "direccion", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Nombre de la calle',
        example: 'Av. Insurgentes',
        maxLength: 50,
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.Length)(0, 50),
    __metadata("design:type", String)
], ActivarReporteDto.prototype, "calle", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Número exterior o interior',
        example: '123-B',
        maxLength: 20,
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.Length)(0, 20),
    __metadata("design:type", String)
], ActivarReporteDto.prototype, "numero", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Colonia o barrio',
        example: 'Centro Histórico',
        maxLength: 50,
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.Length)(0, 50),
    __metadata("design:type", String)
], ActivarReporteDto.prototype, "colonia", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Código postal de 5 dígitos',
        example: '06600',
        maxLength: 5,
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.Length)(0, 5),
    __metadata("design:type", String)
], ActivarReporteDto.prototype, "codigo_postal", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Municipio o alcaldía',
        example: 'Cuauhtémoc',
        maxLength: 100,
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.Length)(0, 100),
    __metadata("design:type", String)
], ActivarReporteDto.prototype, "municipio_o_alcaldia", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Entidad federativa (estado)',
        example: 'Ciudad de México',
        maxLength: 40,
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.Length)(0, 40),
    __metadata("design:type", String)
], ActivarReporteDto.prototype, "entidad_federativa", void 0);
//# sourceMappingURL=activar-reporte.dto.js.map