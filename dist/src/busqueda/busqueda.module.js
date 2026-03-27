"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.BusquedaModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const busqueda_service_1 = require("./busqueda.service");
const busqueda_continua_service_1 = require("./busqueda-continua.service");
const reporte_entity_1 = require("../reportes/entities/reporte.entity");
const pui_module_1 = require("../pui/pui.module");
const coincidencias_module_1 = require("../coincidencias/coincidencias.module");
let BusquedaModule = class BusquedaModule {
};
exports.BusquedaModule = BusquedaModule;
exports.BusquedaModule = BusquedaModule = __decorate([
    (0, common_1.Module)({
        imports: [
            typeorm_1.TypeOrmModule.forFeature([reporte_entity_1.Reporte]),
            pui_module_1.PuiModule,
            coincidencias_module_1.CoincidenciasModule,
        ],
        providers: [busqueda_service_1.BusquedaService, busqueda_continua_service_1.BusquedaContinuaService],
        exports: [busqueda_service_1.BusquedaService, busqueda_continua_service_1.BusquedaContinuaService],
    })
], BusquedaModule);
//# sourceMappingURL=busqueda.module.js.map