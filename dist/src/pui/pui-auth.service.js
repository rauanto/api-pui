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
var PuiAuthService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.PuiAuthService = void 0;
const common_1 = require("@nestjs/common");
const axios_1 = require("@nestjs/axios");
const config_1 = require("@nestjs/config");
const rxjs_1 = require("rxjs");
let PuiAuthService = PuiAuthService_1 = class PuiAuthService {
    http;
    config;
    logger = new common_1.Logger(PuiAuthService_1.name);
    token = null;
    expiresAt = 0;
    constructor(http, config) {
        this.http = http;
        this.config = config;
    }
    async getToken() {
        const umbralRenovacion = 0.8 * 3600 * 1000;
        const ahora = Date.now();
        if (this.token && this.expiresAt - ahora > 3600000 - umbralRenovacion) {
            return this.token;
        }
        return this.renovarToken();
    }
    async renovarToken() {
        const baseUrl = this.config.get('PUI_BASE_URL');
        const institucionId = this.config.get('PUI_INSTITUCION_ID');
        const clave = this.config.get('PUI_CLAVE');
        const { data } = await (0, rxjs_1.firstValueFrom)(this.http.post(`${baseUrl}/login`, {
            institucion_id: institucionId,
            clave,
        }));
        this.token = data.token;
        this.expiresAt = Date.now() + 3600 * 1000;
        this.logger.log('JWT renovado ante la PUI');
        return this.token;
    }
};
exports.PuiAuthService = PuiAuthService;
exports.PuiAuthService = PuiAuthService = PuiAuthService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [axios_1.HttpService,
        config_1.ConfigService])
], PuiAuthService);
//# sourceMappingURL=pui-auth.service.js.map