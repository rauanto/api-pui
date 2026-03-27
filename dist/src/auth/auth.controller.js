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
exports.AuthController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const throttler_1 = require("@nestjs/throttler");
const auth_service_1 = require("./auth.service");
const login_dto_1 = require("./dto/login.dto");
const register_dto_1 = require("./dto/register.dto");
let AuthController = class AuthController {
    authService;
    constructor(authService) {
        this.authService = authService;
    }
    async login(dto) {
        return this.authService.login(dto.usuario, dto.clave);
    }
    async register(dto) {
        return this.authService.register(dto);
    }
};
exports.AuthController = AuthController;
__decorate([
    (0, common_1.Post)('login'),
    (0, common_1.HttpCode)(200),
    (0, throttler_1.Throttle)({ default: { limit: 10, ttl: 60000 } }),
    (0, swagger_1.ApiOperation)({
        summary: 'Iniciar sesión',
        description: 'Autentica a un usuario registrado en la base de datos.\n\n' +
            'Devuelve un **Bearer token JWT** para usar en endpoints protegidos.\n\n' +
            '> Límite: **10 intentos por minuto** por IP.',
    }),
    (0, swagger_1.ApiBody)({ type: login_dto_1.LoginDto }),
    (0, swagger_1.ApiOkResponse)({
        description: 'Login exitoso — token generado',
        schema: { example: { token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' } },
    }),
    (0, swagger_1.ApiResponse)({
        status: 400,
        description: 'Body inválido — campos faltantes o con formato incorrecto',
    }),
    (0, swagger_1.ApiResponse)({
        status: 401,
        description: 'Credenciales incorrectas o usuario desactivado',
        schema: { example: { message: 'Credenciales inválidas', statusCode: 401 } },
    }),
    (0, swagger_1.ApiResponse)({ status: 429, description: 'Límite de intentos superado' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [login_dto_1.LoginDto]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "login", null);
__decorate([
    (0, common_1.Post)('auth/register'),
    (0, common_1.HttpCode)(201),
    (0, swagger_1.ApiOperation)({
        summary: 'Registrar un nuevo usuario',
        description: 'Crea un nuevo usuario en la base de datos con su contraseña cifrada (bcrypt).\n\n' +
            '**Roles disponibles:**\n' +
            '- `admin` — acceso total\n' +
            '- `operador` — acceso a operaciones de búsqueda (default)\n' +
            '- `pui` — credenciales para el webhook de la Plataforma PUI\n\n' +
            '> El campo `password` nunca se devuelve en ninguna respuesta.',
    }),
    (0, swagger_1.ApiBody)({ type: register_dto_1.RegisterDto }),
    (0, swagger_1.ApiCreatedResponse)({
        description: 'Usuario creado correctamente',
        schema: {
            example: {
                id: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
                usuario: 'operador_norte',
                rol: 'operador',
            },
        },
    }),
    (0, swagger_1.ApiConflictResponse)({
        description: 'El nombre de usuario ya existe',
        schema: {
            example: {
                message: 'El usuario "operador_norte" ya está registrado',
                statusCode: 409,
            },
        },
    }),
    (0, swagger_1.ApiResponse)({
        status: 400,
        description: 'Body inválido — validación fallida',
    }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [register_dto_1.RegisterDto]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "register", null);
exports.AuthController = AuthController = __decorate([
    (0, swagger_1.ApiTags)('Autenticación'),
    (0, common_1.Controller)(),
    __metadata("design:paramtypes", [auth_service_1.AuthService])
], AuthController);
//# sourceMappingURL=auth.controller.js.map