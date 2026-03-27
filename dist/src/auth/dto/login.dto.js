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
exports.LoginPuiDto = exports.LoginInstitucionDto = exports.LoginDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const class_validator_1 = require("class-validator");
class LoginDto {
    usuario;
    clave;
}
exports.LoginDto = LoginDto;
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Nombre de usuario registrado',
        example: 'operador_norte',
        maxLength: 50,
    }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.Length)(1, 50),
    __metadata("design:type", String)
], LoginDto.prototype, "usuario", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Contraseña del usuario',
        example: 'MiClave@Segura1',
        minLength: 8,
        maxLength: 72,
    }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.Length)(8, 72),
    __metadata("design:type", String)
], LoginDto.prototype, "clave", void 0);
class LoginInstitucionDto {
    usuario;
    clave;
}
exports.LoginInstitucionDto = LoginInstitucionDto;
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Usuario de la PUI. Valor siempre "PUI" (3 caracteres exactos)',
        example: 'PUI',
        minLength: 3,
        maxLength: 3,
    }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.Length)(3, 3, { message: 'usuario debe ser exactamente "PUI"' }),
    __metadata("design:type", String)
], LoginInstitucionDto.prototype, "usuario", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Clave de autenticación. Debe contener al menos una mayúscula, un número y un carácter especial',
        example: 'M1Clave@Segura99!',
        minLength: 16,
        maxLength: 20,
    }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.Length)(16, 20),
    __metadata("design:type", String)
], LoginInstitucionDto.prototype, "clave", void 0);
class LoginPuiDto {
    institucion_id;
    clave;
}
exports.LoginPuiDto = LoginPuiDto;
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'ID de la institución asignado por la PUI',
        example: 'ABC123456789',
        minLength: 4,
        maxLength: 13,
    }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.Length)(4, 13),
    __metadata("design:type", String)
], LoginPuiDto.prototype, "institucion_id", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Clave de acceso a la PUI',
        example: 'claveProporcionadaPorPUI',
        minLength: 1,
        maxLength: 50,
    }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.Length)(1, 50),
    __metadata("design:type", String)
], LoginPuiDto.prototype, "clave", void 0);
//# sourceMappingURL=login.dto.js.map