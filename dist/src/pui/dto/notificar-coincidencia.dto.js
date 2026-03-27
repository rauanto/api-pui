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
exports.NotificarCoincidenciaDto = exports.NombreCompletoDto = exports.DomicilioDto = void 0;
const class_validator_1 = require("class-validator");
class DomicilioDto {
    direccion;
    calle;
    numero;
    colonia;
    codigo_postal;
    municipio_o_alcaldia;
    entidad_federativa;
}
exports.DomicilioDto = DomicilioDto;
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.Length)(0, 500),
    __metadata("design:type", String)
], DomicilioDto.prototype, "direccion", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.Length)(0, 50),
    __metadata("design:type", String)
], DomicilioDto.prototype, "calle", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.Length)(0, 20),
    __metadata("design:type", String)
], DomicilioDto.prototype, "numero", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.Length)(0, 50),
    __metadata("design:type", String)
], DomicilioDto.prototype, "colonia", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.Length)(0, 5),
    __metadata("design:type", String)
], DomicilioDto.prototype, "codigo_postal", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.Length)(0, 100),
    __metadata("design:type", String)
], DomicilioDto.prototype, "municipio_o_alcaldia", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.Length)(0, 40),
    __metadata("design:type", String)
], DomicilioDto.prototype, "entidad_federativa", void 0);
class NombreCompletoDto {
    nombre;
    primer_apellido;
    segundo_apellido;
}
exports.NombreCompletoDto = NombreCompletoDto;
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.Length)(1, 50),
    __metadata("design:type", String)
], NombreCompletoDto.prototype, "nombre", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.Length)(1, 50),
    __metadata("design:type", String)
], NombreCompletoDto.prototype, "primer_apellido", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.Length)(1, 50),
    __metadata("design:type", String)
], NombreCompletoDto.prototype, "segundo_apellido", void 0);
class NotificarCoincidenciaDto {
    curp;
    id;
    lugar_nacimiento;
    institucion_id;
    fase_busqueda;
    nombre_completo;
    fecha_nacimiento;
    sexo_asignado;
    telefono;
    correo;
    domicilio;
    fotos;
    formato_fotos;
    huellas;
    formato_huellas;
    tipo_evento;
    fecha_evento;
    descripcion_lugar_evento;
    direccion_evento;
}
exports.NotificarCoincidenciaDto = NotificarCoincidenciaDto;
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.Length)(18, 18),
    (0, class_validator_1.Matches)(/^[A-Z0-9]{18}$/),
    __metadata("design:type", String)
], NotificarCoincidenciaDto.prototype, "curp", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.Length)(36, 75),
    __metadata("design:type", String)
], NotificarCoincidenciaDto.prototype, "id", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.Length)(0, 20),
    __metadata("design:type", String)
], NotificarCoincidenciaDto.prototype, "lugar_nacimiento", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], NotificarCoincidenciaDto.prototype, "institucion_id", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsIn)(['1', '2', '3']),
    __metadata("design:type", String)
], NotificarCoincidenciaDto.prototype, "fase_busqueda", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", NombreCompletoDto)
], NotificarCoincidenciaDto.prototype, "nombre_completo", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.Matches)(/^\d{4}-\d{2}-\d{2}$/),
    __metadata("design:type", String)
], NotificarCoincidenciaDto.prototype, "fecha_nacimiento", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsIn)(['H', 'M', 'X']),
    __metadata("design:type", String)
], NotificarCoincidenciaDto.prototype, "sexo_asignado", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.Matches)(/^\+?\d{0,15}$/),
    __metadata("design:type", String)
], NotificarCoincidenciaDto.prototype, "telefono", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.Matches)(/^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,50}$/),
    __metadata("design:type", String)
], NotificarCoincidenciaDto.prototype, "correo", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", DomicilioDto)
], NotificarCoincidenciaDto.prototype, "domicilio", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Array)
], NotificarCoincidenciaDto.prototype, "fotos", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], NotificarCoincidenciaDto.prototype, "formato_fotos", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Object)
], NotificarCoincidenciaDto.prototype, "huellas", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], NotificarCoincidenciaDto.prototype, "formato_huellas", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.Length)(0, 500),
    __metadata("design:type", String)
], NotificarCoincidenciaDto.prototype, "tipo_evento", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.Matches)(/^\d{4}-\d{2}-\d{2}$/),
    __metadata("design:type", String)
], NotificarCoincidenciaDto.prototype, "fecha_evento", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.Length)(0, 500),
    __metadata("design:type", String)
], NotificarCoincidenciaDto.prototype, "descripcion_lugar_evento", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", DomicilioDto)
], NotificarCoincidenciaDto.prototype, "direccion_evento", void 0);
//# sourceMappingURL=notificar-coincidencia.dto.js.map