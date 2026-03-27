# ENDPOINTS-PUI — Endpoints que consume la institución

> La institución llama a estos endpoints de la PUI usando el Bearer token obtenido en `/login`.

---

## 1. PUI Service (cliente HTTP)

```typescript
// src/pui/pui.service.ts
import { Injectable, Logger, HttpException } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom } from 'rxjs';
import { PuiAuthService } from './pui-auth.service';
import { AuditService } from '../audit/audit.service';
import { NotificarCoincidenciaDto } from './dto/notificar-coincidencia.dto';
import { BusquedaFinalizadaDto } from './dto/busqueda-finalizada.dto';

@Injectable()
export class PuiService {
  private readonly logger = new Logger(PuiService.name);

  constructor(
    private readonly http: HttpService,
    private readonly config: ConfigService,
    private readonly authService: PuiAuthService,
    private readonly auditService: AuditService,
  ) {}

  private get baseUrl(): string {
    return this.config.get<string>('PUI_BASE_URL');
  }

  private get institucionId(): string {
    return this.config.get<string>('PUI_INSTITUCION_ID');
  }

  // ─── POST /notificar-coincidencia ────────────────────────────────────────────

  async notificarCoincidencia(dto: NotificarCoincidenciaDto): Promise<void> {
    const token = await this.authService.getToken();
    const inicio = Date.now();

    try {
      const { status } = await firstValueFrom(
        this.http.post(
          `${this.baseUrl}/notificar-coincidencia`,
          dto,
          {
            headers: {
              Authorization: `Bearer ${token}`,
              'Content-Type': 'application/json; charset=utf-8',
            },
          },
        ),
      );

      this.logger.log(`Coincidencia notificada OK [${status}] id=${dto.id} fase=${dto.fase_busqueda}`);

      await this.auditService.registrar({
        metodo: 'POST',
        endpoint: '/notificar-coincidencia',
        direccion: 'saliente',
        reporteId: dto.id,
        curp: dto.curp,
        payloadResumen: { id: dto.id, curp: dto.curp, fase_busqueda: dto.fase_busqueda },
        statusCode: status,
        duracionMs: Date.now() - inicio,
      });
    } catch (error) {
      const status = error?.response?.status ?? 500;
      const mensaje = error?.response?.data ?? error.message;

      this.logger.error(`Error al notificar coincidencia id=${dto.id}`, mensaje);

      await this.auditService.registrar({
        metodo: 'POST',
        endpoint: '/notificar-coincidencia',
        direccion: 'saliente',
        reporteId: dto.id,
        curp: dto.curp,
        statusCode: status,
        error: JSON.stringify(mensaje),
        duracionMs: Date.now() - inicio,
      });

      throw new HttpException(mensaje, status);
    }
  }

  // ─── POST /busqueda-finalizada ───────────────────────────────────────────────

  async busquedaFinalizada(reporteId: string): Promise<void> {
    const token = await this.authService.getToken();
    const inicio = Date.now();

    const body: BusquedaFinalizadaDto = {
      id:             reporteId,
      institucion_id: this.institucionId,
    };

    try {
      const { status } = await firstValueFrom(
        this.http.post(
          `${this.baseUrl}/busqueda-finalizada`,
          body,
          { headers: { Authorization: `Bearer ${token}` } },
        ),
      );

      this.logger.log(`Búsqueda finalizada notificada OK [${status}] id=${reporteId}`);

      await this.auditService.registrar({
        metodo: 'POST',
        endpoint: '/busqueda-finalizada',
        direccion: 'saliente',
        reporteId,
        statusCode: status,
        duracionMs: Date.now() - inicio,
      });
    } catch (error) {
      this.logger.error(`Error en /busqueda-finalizada id=${reporteId}`, error?.response?.data);

      await this.auditService.registrar({
        metodo: 'POST',
        endpoint: '/busqueda-finalizada',
        direccion: 'saliente',
        reporteId,
        statusCode: error?.response?.status ?? 500,
        error: JSON.stringify(error?.response?.data),
        duracionMs: Date.now() - inicio,
      });
    }
  }

  // ─── GET /reportes ───────────────────────────────────────────────────────────

  async listarReportes(): Promise<ReportePui[]> {
    const token = await this.authService.getToken();

    const { data } = await firstValueFrom(
      this.http.get<ReportePui[]>(
        `${this.baseUrl}/reportes`,
        { headers: { Authorization: `Bearer ${token}` } },
      ),
    );

    return data;
  }
}

// Tipo de respuesta del GET /reportes de la PUI
export interface ReportePui {
  id:                string;
  curp:              string;
  nombre:            string;
  primer_apellido:   string;
  segundo_apellido:  string;
  fecha_nacimiento:  string;
  fecha_desaparicion: string;
  fecha_registro:    string;
  lugar_nacimiento:  string;
  sexo_asignado:     string;
}
```

---

## 2. DTO NotificarCoincidencia

```typescript
// src/pui/dto/notificar-coincidencia.dto.ts
import { IsString, IsOptional, Length, Matches, IsIn } from 'class-validator';

export class DomicilioDto {
  @IsOptional() @IsString() @Length(0, 500) direccion?:           string;
  @IsOptional() @IsString() @Length(0, 50)  calle?:               string;
  @IsOptional() @IsString() @Length(0, 20)  numero?:              string;
  @IsOptional() @IsString() @Length(0, 50)  colonia?:             string;
  @IsOptional() @IsString() @Length(0, 5)   codigo_postal?:       string;
  @IsOptional() @IsString() @Length(0, 100) municipio_o_alcaldia?: string;
  @IsOptional() @IsString() @Length(0, 40)  entidad_federativa?:  string;
}

export class NombreCompletoDto {
  @IsOptional() @IsString() @Length(1, 50) nombre?:           string;
  @IsOptional() @IsString() @Length(1, 50) primer_apellido?:  string;
  @IsOptional() @IsString() @Length(1, 50) segundo_apellido?: string;
}

export class NotificarCoincidenciaDto {
  // ── Obligatorios ────────────────────────────────────────────
  @IsString()
  @Length(18, 18)
  @Matches(/^[A-Z0-9]{18}$/)
  curp: string;

  @IsString()
  @Length(36, 75)
  id: string;                   // FUB-UUID4

  @IsString()
  @Length(0, 20)
  lugar_nacimiento: string;

  @IsString()
  institucion_id: string;

  @IsString()
  @IsIn(['1', '2', '3'])
  fase_busqueda: string;

  // ── Opcionales generales ────────────────────────────────────
  @IsOptional()
  nombre_completo?: NombreCompletoDto;

  @IsOptional()
  @Matches(/^\d{4}-\d{2}-\d{2}$/)
  fecha_nacimiento?: string;

  @IsOptional()
  @IsIn(['H', 'M', 'X'])
  sexo_asignado?: string;

  @IsOptional()
  @Matches(/^\+?\d{0,15}$/)
  telefono?: string;

  @IsOptional()
  @Matches(/^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,50}$/)
  correo?: string;

  @IsOptional()
  domicilio?: DomicilioDto;

  // ── Biométricos (cifrados con AES-256-GCM) ──────────────────
  @IsOptional()
  fotos?: string[];             // base64 + AES-256-GCM

  @IsOptional()
  formato_fotos?: string;       // "jpg", "png", "bmp"

  @IsOptional()
  huellas?: Record<string, string>; // etiquetas del Anexo 4

  @IsOptional()
  formato_huellas?: string;     // "wsq"

  // ── Datos de evento (obligatorios en fase 2 y 3, omitir en fase 1) ──
  @IsOptional()
  @IsString()
  @Length(0, 500)
  tipo_evento?: string;

  @IsOptional()
  @Matches(/^\d{4}-\d{2}-\d{2}$/)
  fecha_evento?: string;

  @IsOptional()
  @IsString()
  @Length(0, 500)
  descripcion_lugar_evento?: string;

  @IsOptional()
  direccion_evento?: DomicilioDto;
}
```

---

## 3. DTO BusquedaFinalizada

```typescript
// src/pui/dto/busqueda-finalizada.dto.ts
import { IsString, Length } from 'class-validator';

export class BusquedaFinalizadaDto {
  @IsString()
  @Length(36, 75)
  id: string;

  @IsString()
  @Length(4, 13)
  institucion_id: string;
}
```

---

## 4. PUI Module

```typescript
// src/pui/pui.module.ts
import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { ConfigModule } from '@nestjs/config';
import { PuiService } from './pui.service';
import { PuiAuthService } from './pui-auth.service';
import { AuditModule } from '../audit/audit.module';

@Module({
  imports: [
    HttpModule.register({
      timeout: 10000,         // 10 segundos máximo por request
      maxRedirects: 0,
    }),
    ConfigModule,
    AuditModule,
  ],
  providers: [PuiService, PuiAuthService],
  exports: [PuiService, PuiAuthService],
})
export class PuiModule {}
```

---

## 5. Notas sobre campos por fase

| Campo | Fase 1 | Fase 2 | Fase 3 |
|---|---|---|---|
| `curp` | Obligatorio | Obligatorio | Obligatorio |
| `id` | Obligatorio | Obligatorio | Obligatorio |
| `lugar_nacimiento` | Obligatorio | Obligatorio | Obligatorio |
| `institucion_id` | Obligatorio | Obligatorio | Obligatorio |
| `fase_busqueda` | `"1"` | `"2"` | `"3"` |
| `nombre_completo`, domicilio, etc. | Opcional | Opcional | Opcional |
| `tipo_evento` | **Omitir** | Incluir | Incluir |
| `fecha_evento` | **Omitir** | Incluir | Incluir |
| `descripcion_lugar_evento` | **Omitir** | Incluir | Incluir |
| `direccion_evento` | **Omitir** | Incluir | Incluir |

---

## 6. Respuestas posibles de la PUI

| Código | Significado | Acción recomendada |
|---|---|---|
| `200` | Coincidencia recibida | Marcar como enviada en BD |
| `300` | Coincidencias múltiples | Registrar y continuar |
| `400` | Error en campos | Revisar validación del DTO |
| `401` | Token expirado | Renovar token y reintentar |
| `500` | Error interno PUI | Reintentar con backoff |
