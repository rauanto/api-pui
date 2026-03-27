# SEGURIDAD Y LOGS — Requisitos sección 10 del manual

---

## 1. AuditService (bitácora obligatoria)

```typescript
// src/audit/audit.service.ts
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AuditLog, DireccionLog } from './entities/audit-log.entity';

export interface RegistrarAuditDto {
  metodo:          string;
  endpoint:        string;
  direccion:       DireccionLog;
  reporteId?:      string;
  curp?:           string;
  payloadResumen?: Record<string, unknown>;
  statusCode?:     number;
  error?:          string;
  duracionMs?:     number;
}

@Injectable()
export class AuditService {
  constructor(
    @InjectRepository(AuditLog)
    private readonly repo: Repository<AuditLog>,
  ) {}

  async registrar(dto: RegistrarAuditDto): Promise<void> {
    const log = this.repo.create({
      id:             require('crypto').randomUUID(),
      metodo:         dto.metodo,
      endpoint:       dto.endpoint,
      direccion:      dto.direccion,
      reporteId:      dto.reporteId ?? null,
      curp:           dto.curp      ?? null,
      // NUNCA guardar tokens, contraseñas ni biométricos en logs
      payloadResumen: this.sanitizarPayload(dto.payloadResumen),
      statusCode:     dto.statusCode ?? null,
      error:          dto.error      ?? null,
      duracionMs:     dto.duracionMs ?? null,
    });

    await this.repo.save(log);
  }

  /**
   * Elimina campos sensibles del payload antes de guardarlo.
   * Los biométricos, tokens y contraseñas nunca deben aparecer en logs.
   */
  private sanitizarPayload(
    payload?: Record<string, unknown>,
  ): Record<string, unknown> | null {
    if (!payload) return null;

    const camposSensibles = ['fotos', 'huellas', 'clave', 'token', 'password'];
    const resultado = { ...payload };

    for (const campo of camposSensibles) {
      if (campo in resultado) {
        resultado[campo] = '[REDACTADO]';
      }
    }

    return resultado;
  }
}
```

---

## 2. AuditModule

```typescript
// src/audit/audit.module.ts
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuditService } from './audit.service';
import { AuditLog } from './entities/audit-log.entity';

@Module({
  imports: [TypeOrmModule.forFeature([AuditLog])],
  providers: [AuditService],
  exports: [AuditService],
})
export class AuditModule {}
```

---

## 3. Winston Config (logs de aplicación)

```typescript
// src/config/winston.config.ts
import * as winston from 'winston';

export const winstonConfig: winston.LoggerOptions = {
  transports: [
    // Consola en desarrollo
    new winston.transports.Console({
      format: winston.format.combine(
        winston.format.timestamp(),
        winston.format.colorize(),
        winston.format.printf(({ timestamp, level, message, context }) =>
          `${timestamp} [${context ?? 'App'}] ${level}: ${message}`,
        ),
      ),
    }),

    // Archivo para auditoría en producción
    new winston.transports.File({
      filename: 'logs/pui-api.log',
      format: winston.format.combine(
        winston.format.timestamp(),
        winston.format.json(),  // JSON estructurado para fácil procesamiento
      ),
    }),

    // Archivo separado para errores
    new winston.transports.File({
      filename: 'logs/pui-api-error.log',
      level: 'error',
      format: winston.format.combine(
        winston.format.timestamp(),
        winston.format.json(),
      ),
    }),
  ],
};
```

---

## 4. Seguridad — configuración completa en main.ts

```typescript
// src/main.ts — bloque de seguridad completo
import helmet from 'helmet';

app.use(helmet({
  // HSTS — obligatorio en sección 10
  hsts: {
    maxAge: 31536000,
    includeSubDomains: true,
    preload: true,
  },
  // Evitar clickjacking
  frameguard: { action: 'deny' },
  // No exponer tipo de contenido
  noSniff: true,
  // Content Security Policy — sin unsafe-inline ni unsafe-eval
  contentSecurityPolicy: {
    directives: {
      defaultSrc:  ["'self'"],
      scriptSrc:   ["'self'"],
      styleSrc:    ["'self'"],
      imgSrc:      ["'self'"],
      connectSrc:  ["'self'"],
      fontSrc:     ["'self'"],
      objectSrc:   ["'none'"],
      frameSrc:    ["'none'"],
    },
  },
  // Referrer policy
  referrerPolicy: { policy: 'no-referrer' },
}));

// Ocultar que es Express/NestJS
app.getHttpAdapter().getInstance().disable('x-powered-by');
```

---

## 5. ThrottlerModule — rate limiting

```typescript
// En app.module.ts — ya incluido en la configuración base
ThrottlerModule.forRoot([{
  ttl:   60000,   // ventana de 60 segundos
  limit: 100,     // 100 peticiones por IP por ventana
}])

// En controladores que necesiten límite más estricto (como /login):
import { Throttle } from '@nestjs/throttler';

@Throttle({ default: { limit: 5, ttl: 60000 } })  // 5 intentos/min
@Post('login')
async login() { ... }
```

---

## 6. CORS — solo dominios autorizados

```typescript
// En main.ts — después de crear la app
app.enableCors({
  origin: [
    'https://pui.example.mx',    // dominio real de la PUI
    // Agregar otros dominios autorizados si aplica
  ],
  methods: ['GET', 'POST'],
  credentials: false,            // No cookies en API autenticada por token
  allowedHeaders: ['Authorization', 'Content-Type'],
});
```

---

## 7. Métodos HTTP — solo los necesarios

```typescript
// Configurar en Nginx para responder 405 a métodos no usados:
// En la config de Nginx:

location /activar-reporte {
    limit_except POST { deny all; }
    proxy_pass http://localhost:3000;
}

location /desactivar-reporte {
    limit_except POST { deny all; }
    proxy_pass http://localhost:3000;
}

location /login {
    limit_except POST { deny all; }
    proxy_pass http://localhost:3000;
}
```

---

## 8. Checklist de seguridad (sección 10 del manual)

| Requisito | Cómo se cumple |
|---|---|
| JWT con expiración | `JwtModule` con `expiresIn: '1h'` |
| TLS 1.2+ | Nginx con `ssl_protocols TLSv1.2 TLSv1.3` |
| SSL 2/3 y TLS 1.0/1.1 deshabilitados | `ssl_protocols TLSv1.2 TLSv1.3` en Nginx |
| HSTS | `helmet({ hsts: { maxAge: 31536000 } })` |
| X-Frame-Options | `helmet({ frameguard: { action: 'deny' } })` |
| X-Content-Type-Options | `helmet({ noSniff: true })` |
| Content-Security-Policy | `helmet({ contentSecurityPolicy: {...} })` |
| Rate limiting | `@nestjs/throttler` con respuesta 429 |
| Validación de entradas | `class-validator` + `ValidationPipe` |
| Sin stacktraces en respuestas | `ExceptionFilter` personalizado |
| CORS restringido | `app.enableCors({ origin: [...] })` |
| Logs de auditoría | `AuditService` + `AuditLog` en MySQL |
| Sin datos sensibles en logs | `sanitizarPayload()` en `AuditService` |
| Ocultar versión del servidor | `server_tokens off` en Nginx + `disable('x-powered-by')` |
| Consultas parametrizadas | TypeORM — previene SQL injection por defecto |
| MFA en accesos admin | Implementar en panel administrativo si existe |

---

## 9. ExceptionFilter — sin stacktraces expuestos

```typescript
// src/common/filters/http-exception.filter.ts
import {
  ExceptionFilter, Catch, ArgumentsHost,
  HttpException, HttpStatus, Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx      = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request  = ctx.getRequest<Request>();

    const status = exception instanceof HttpException
      ? exception.getStatus()
      : HttpStatus.INTERNAL_SERVER_ERROR;

    // Log interno con detalle
    this.logger.error(
      `${request.method} ${request.url} → ${status}`,
      exception instanceof Error ? exception.stack : String(exception),
    );

    // Respuesta al cliente — SIN stacktrace, SIN detalles internos
    response.status(status).json({
      statusCode: status,
      error:      status === 500
        ? 'Error interno del servidor'
        : (exception instanceof HttpException
            ? exception.message
            : 'Error desconocido'),
    });
  }
}
```

```typescript
// Registrar en main.ts
import { AllExceptionsFilter } from './common/filters/http-exception.filter';
app.useGlobalFilters(new AllExceptionsFilter());
```
