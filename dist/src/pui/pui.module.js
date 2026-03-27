"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PuiModule = void 0;
const common_1 = require("@nestjs/common");
const axios_1 = require("@nestjs/axios");
const config_1 = require("@nestjs/config");
const pui_service_1 = require("./pui.service");
const pui_auth_service_1 = require("./pui-auth.service");
const audit_module_1 = require("../audit/audit.module");
let PuiModule = class PuiModule {
};
exports.PuiModule = PuiModule;
exports.PuiModule = PuiModule = __decorate([
    (0, common_1.Module)({
        imports: [
            axios_1.HttpModule.register({
                timeout: 10000,
                maxRedirects: 0,
            }),
            config_1.ConfigModule,
            audit_module_1.AuditModule,
        ],
        providers: [pui_service_1.PuiService, pui_auth_service_1.PuiAuthService],
        exports: [pui_service_1.PuiService, pui_auth_service_1.PuiAuthService],
    })
], PuiModule);
//# sourceMappingURL=pui.module.js.map