"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CoincidenciasModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const coincidencias_service_1 = require("./coincidencias.service");
const coincidencia_entity_1 = require("./entities/coincidencia.entity");
const pui_module_1 = require("../pui/pui.module");
let CoincidenciasModule = class CoincidenciasModule {
};
exports.CoincidenciasModule = CoincidenciasModule;
exports.CoincidenciasModule = CoincidenciasModule = __decorate([
    (0, common_1.Module)({
        imports: [typeorm_1.TypeOrmModule.forFeature([coincidencia_entity_1.Coincidencia]), pui_module_1.PuiModule],
        providers: [coincidencias_service_1.CoincidenciasService],
        exports: [coincidencias_service_1.CoincidenciasService],
    })
], CoincidenciasModule);
//# sourceMappingURL=coincidencias.module.js.map