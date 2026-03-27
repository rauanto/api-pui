# ENDPOINTS-INSTITUCION — Endpoints que implementa la institución

> La PUI llama a estos endpoints. La institución los debe construir, proteger y mantener.
> URL base: `<URL_BASE>/` — registrada por la institución ante la PUI.

---

## 1. DTOs de entrada

```typescript
// src/reportes/dto/activar-reporte.dto.ts
import {
  IsString, Length, IsOptional, IsDateString,
  IsIn, Matches,
} from 'class-validator';

export class ActivarReporteDto {
  @IsString()
  @Length(36, 75)
  id: string;                     // FUB-UUID4

  @IsString()
  @Length(18, 18)
  @Matches(/^[A-Z0-9]{18}$/)
  curp: string;

  @IsString()
  @Length(0, 20)
  lugar_nacimiento: string;       // Enum de entidades o DESCONOCIDO/FORANEO

  @IsOptional()
  @IsString()
  @Length(0, 50)
  nombre?: string;

  @IsOptional()
  @IsString()
  @Length(0, 50)
  primer_apellido?: string;

  @IsOptional()
  @IsString()
  @Length(0, 50)
  segundo_apellido?: string;

  @IsOptional()
  @IsDateString()
  fecha_nacimiento?: string;      // YYYY-MM-DD

  @IsOptional()
  @IsDateString()
  fecha_desaparicion?: string;    // YYYY-MM-DD

  @IsOptional()
  @IsIn(['H', 'M', 'X'])
  sexo_asignado?: string;

  @IsOptional()
  @IsString()
  @Length(0, 15)
  telefono?: string;

  @IsOptional()
  @IsString()
  @Length(0, 50)
  correo?: string;

  @IsOptional()
  @IsString()
  @Length(0, 500)
  direccion?: string;

  @IsOptional()
  @IsString()
  @Length(0, 50)
  calle?: string;

  @IsOptional()
  @IsString()
  @Length(0, 20)
  numero?: string;

  @IsOptional()
  @IsString()
  @Length(0, 50)
  colonia?: string;

  @IsOptional()
  @IsString()
  @Length(0, 5)
  codigo_postal?: string;

  @IsOptional()
  @IsString()
  @Length(0, 100)
  municipio_o_alcaldia?: string;

  @IsOptional()
  @IsString()
  @Length(0, 40)
  entidad_federativa?: string;
}
```

```typescript
// src/reportes/dto/desactivar-reporte.dto.ts
import { IsString, Length } from 'class-validator';

export class DesactivarReporteDto {
  @IsString()
  @Length(36, 75)
  id: string;
}
```

---

## 2. Reportes Service

```typescript
// src/reportes/reportes.service.ts
import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Reporte } from './entities/reporte.entity';
import { ActivarReporteDto } from './dto/activar-reporte.dto';
import { BusquedaService } from '../busqueda/busqueda.service';
import { AuditService } from '../audit/audit.service';

@Injectable()
export class ReportesService {
  private readonly logger = new Logger(ReportesService.name);

  constructor(
    @InjectRepository(Reporte)
    private readonly repo: Repository<Reporte>,
    private readonly busquedaService: BusquedaService,
    private readonly auditService: AuditService,
  ) {}

  async activar(dto: ActivarReporteDto): Promise<void> {
    // 1. Persistir el reporte
    const reporte = this.repo.create({
      id:                dto.id,
      curp:              dto.curp,
      nombre:            dto.nombre             ?? null,
      primerApellido:    dto.primer_apellido     ?? null,
      segundoApellido:   dto.segundo_apellido    ?? null,
      fechaNacimiento:   dto.fecha_nacimiento    ? new Date(dto.fecha_nacimiento)   : null,
      fechaDesaparicion: dto.fecha_desaparicion  ? new Date(dto.fecha_desaparicion) : null,
      lugarNacimiento:   dto.lugar_nacimiento,
      sexoAsignado:      dto.sexo_asignado       ?? null,
      telefono:          dto.telefono            ?? null,
      correo:            dto.correo              ?? null,
      calle:             dto.calle               ?? null,
      numero:            dto.numero              ?? null,
      colonia:           dto.colonia             ?? null,
      codigoPostal:      dto.codigo_postal       ?? null,
      municipioOAlcaldia: dto.municipio_o_alcaldia ?? null,
      entidadFederativa: dto.entidad_federativa  ?? null,
      estado:            'activo',
      faseActual:        1,
    });

    await this.repo.save(reporte);
    this.logger.log(`Reporte activado: ${dto.id} CURP: ${dto.curp}`);

    // 2. Log de auditoría
    await this.auditService.registrar({
      metodo: 'POST',
      endpoint: '/activar-reporte',
      direccion: 'entrante',
      reporteId: dto.id,
      curp: dto.curp,
      payloadResumen: { id: dto.id, curp: dto.curp, lugar_nacimiento: dto.lugar_nacimiento },
      statusCode: 200,
    });

    // 3. Iniciar búsquedas en background (no bloqueamos la respuesta HTTP)
    setImmediate(() => {
      this.busquedaService.ejecutarFases(reporte).catch(err =>
        this.logger.error(`Error en fases de búsqueda para ${dto.id}`, err),
      );
    });
  }

  async desactivar(id: string): Promise<void> {
    await this.repo.update({ id }, { estado: 'desactivado' });
    this.logger.log(`Reporte desactivado: ${id}`);

    // Detener cron job de fase 3
    await this.busquedaService.detenerBusquedaContinua(id);

    await this.auditService.registrar({
      metodo: 'POST',
      endpoint: '/desactivar-reporte',
      direccion: 'entrante',
      reporteId: id,
      payloadResumen: { id },
      statusCode: 200,
    });
  }
}
```

---

## 3. Reportes Controller

```typescript
// src/reportes/reportes.controller.ts
import {
  Controller, Post, Body, HttpCode, UseGuards,
} from '@nestjs/common';
import { ThrottlerGuard } from '@nestjs/throttler';
import { JwtInstGuard } from '../common/guards/jwt-inst.guard';
import { ReportesService } from './reportes.service';
import { ActivarReporteDto } from './dto/activar-reporte.dto';
import { DesactivarReporteDto } from './dto/desactivar-reporte.dto';

@Controller()
@UseGuards(ThrottlerGuard, JwtInstGuard)
export class ReportesController {
  constructor(private readonly reportesService: ReportesService) {}

  /**
   * POST /activar-reporte
   * La PUI envía un nuevo caso de persona desaparecida.
   * Responde 200 inmediatamente y ejecuta las 3 fases en background.
   */
  @Post('activar-reporte')
  @HttpCode(200)
  async activarReporte(@Body() dto: ActivarReporteDto) {
    await this.reportesService.activar(dto);
    return { message: 'La solicitud de activación del reporte de búsqueda se recibió correctamente.' };
  }

  /**
   * POST /activar-reporte-prueba
   * Endpoint de sandbox. Valida conectividad y autenticación.
   * Misma lógica que activar-reporte pero sin persistir en base de datos.
   */
  @Post('activar-reporte-prueba')
  @HttpCode(200)
  async activarReportePrueba(@Body() dto: ActivarReporteDto) {
    // Solo validamos que el payload es correcto, no persistimos
    return { message: 'Prueba recibida correctamente. Conectividad y autenticación verificadas.' };
  }

  /**
   * POST /desactivar-reporte
   * La PUI notifica que el caso fue cerrado.
   * Se debe detener toda búsqueda continua asociada.
   */
  @Post('desactivar-reporte')
  @HttpCode(200)
  async desactivarReporte(@Body() dto: DesactivarReporteDto) {
    await this.reportesService.desactivar(dto.id);
    return { message: 'Reporte desactivado correctamente.' };
  }
}
```

---

## 4. Reportes Module

```typescript
// src/reportes/reportes.module.ts
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ReportesController } from './reportes.controller';
import { ReportesService } from './reportes.service';
import { Reporte } from './entities/reporte.entity';
import { BusquedaModule } from '../busqueda/busqueda.module';
import { AuditModule } from '../audit/audit.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Reporte]),
    BusquedaModule,
    AuditModule,
  ],
  controllers: [ReportesController],
  providers: [ReportesService],
  exports: [ReportesService],
})
export class ReportesModule {}
```

---

## 5. Códigos de respuesta HTTP implementados

| Código | Situación |
|---|---|
| `200` | Solicitud recibida y procesada correctamente |
| `400` | Payload inválido — el ValidationPipe responde automáticamente |
| `401` | Token faltante, inválido o expirado — el JwtInstGuard responde automáticamente |
| `403` | Usuario no tiene permisos |
| `500` | Error interno no controlado |
| `504` | Timeout (configurado en Nginx) |

---

## 6. Configuración Nginx recomendada (timeouts)

```nginx
location / {
    proxy_pass         http://localhost:3000;
    proxy_read_timeout 30s;     # genera 504 si NestJS no responde
    proxy_connect_timeout 10s;

    # Headers de seguridad (sección 10 del manual)
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
    add_header X-Frame-Options "DENY" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header Referrer-Policy "no-referrer" always;

    # Ocultar versión de Nginx
    server_tokens off;
}
```
