# INICIO — Instalación y estructura del proyecto

## 1. Crear proyecto NestJS

```bash
npm i -g @nestjs/cli
nest new pui-api
cd pui-api
```

---

## 2. Instalar dependencias

```bash
# Base de datos
npm install @nestjs/typeorm typeorm mysql2

# Autenticación JWT
npm install @nestjs/jwt @nestjs/passport passport passport-jwt
npm install -D @types/passport-jwt

# Validación
npm install class-validator class-transformer

# HTTP client (llamadas a la PUI)
npm install @nestjs/axios axios

# Seguridad
npm install helmet
npm install @nestjs/throttler

# Variables de entorno
npm install @nestjs/config

# Tareas programadas (búsqueda continua fase 3)
npm install @nestjs/schedule

# Logs de auditoría
npm install winston nest-winston

# UUID
npm install uuid
npm install -D @types/uuid
```

---

## 3. Variables de entorno

Crear archivo `.env` en la raíz del proyecto:

```env
# ── MySQL ──────────────────────────────────────────
PORT=3306
USER_NAME=root
PASSWORD=tu_password
BD=pui_db

# ── Conexión a la PUI ──────────────────────────────
PUI_BASE_URL=https://pui.example.mx
PUI_INSTITUCION_ID=ABC123456789
PUI_CLAVE=claveProporcionadaPorPUI
PUI_BIOMETRICO_KEY=clave32bytesparaAES256gcmaqui!!

# ── Tu propio servidor ─────────────────────────────
APP_PORT=3000
JWT_SECRET=un_secret_largo_y_seguro_para_firmar_jwt
JWT_EXPIRES_IN=1h

# La PUI se autenticará en tus endpoints con estas credenciales
PUI_WEBHOOK_USER=PUI
PUI_WEBHOOK_PASSWORD=M1Clave@Segura99!

# ── Entorno ───────────────────────────────────────
NODE_ENV=production
```

> **Importante:** El campo `PUI_BIOMETRICO_KEY` debe ser exactamente 32 bytes (256 bits) para AES-256-GCM. La clave real la proporciona el área técnica de la PUI.

---

## 4. Estructura de carpetas

```
pui-api/
├── src/
│   ├── app.module.ts
│   ├── main.ts
│   │
│   ├── config/
│   │   └── database.config.ts        # Configuración TypeORM MySQL
│   │
│   ├── common/
│   │   ├── guards/
│   │   │   ├── jwt-pui.guard.ts      # Guard para validar JWT que llega de la PUI
│   │   │   └── jwt-inst.guard.ts     # Guard para JWT que emite esta institución
│   │   ├── interceptors/
│   │   │   └── audit.interceptor.ts  # Log de todas las peticiones
│   │   ├── pipes/
│   │   │   └── validation.pipe.ts
│   │   └── crypto/
│   │       └── biometrico.service.ts # AES-256-GCM cifrado/descifrado
│   │
│   ├── auth/
│   │   ├── auth.module.ts
│   │   ├── auth.controller.ts        # POST /login (para que la PUI se autentique)
│   │   ├── auth.service.ts
│   │   ├── jwt.strategy.ts
│   │   └── dto/
│   │       └── login.dto.ts
│   │
│   ├── pui/
│   │   ├── pui.module.ts
│   │   ├── pui.service.ts            # Cliente HTTP hacia la PUI
│   │   └── pui-auth.service.ts       # Gestiona el JWT de la institución ante la PUI
│   │
│   ├── reportes/
│   │   ├── reportes.module.ts
│   │   ├── reportes.controller.ts    # POST /activar-reporte, POST /desactivar-reporte
│   │   ├── reportes.service.ts
│   │   ├── entities/
│   │   │   └── reporte.entity.ts
│   │   └── dto/
│   │       ├── activar-reporte.dto.ts
│   │       └── desactivar-reporte.dto.ts
│   │
│   ├── busqueda/
│   │   ├── busqueda.module.ts
│   │   ├── busqueda.service.ts       # Lógica de las 3 fases
│   │   └── busqueda-continua.service.ts  # Cron jobs fase 3
│   │
│   ├── coincidencias/
│   │   ├── coincidencias.module.ts
│   │   ├── coincidencias.service.ts  # Construye y envía notificaciones
│   │   └── entities/
│   │       └── coincidencia.entity.ts
│   │
│   └── audit/
│       ├── audit.module.ts
│       ├── audit.service.ts
│       └── entities/
│           └── audit-log.entity.ts
│
├── .env
├── .env.example
├── nest-cli.json
├── package.json
└── tsconfig.json
```

---

## 5. main.ts

```typescript
import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';
import helmet from 'helmet';
import { WinstonModule } from 'nest-winston';
import { winstonConfig } from './config/winston.config';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    logger: WinstonModule.createLogger(winstonConfig),
  });

  // Seguridad — headers HTTP obligatorios (PUI sección 10)
  app.use(helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
      },
    },
    hsts: { maxAge: 31536000, includeSubDomains: true },
  }));

  // Validación global de DTOs
  app.useGlobalPipes(new ValidationPipe({
    whitelist: true,         // elimina campos no declarados en el DTO
    forbidNonWhitelisted: true,
    transform: true,
  }));

  // Deshabilitar header que revela el framework
  app.getHttpAdapter().getInstance().disable('x-powered-by');

  const port = process.env.APP_PORT ?? 3000;
  await app.listen(port);
  console.log(`PUI API corriendo en puerto ${port}`);
}
bootstrap();
```

---

## 6. app.module.ts

```typescript
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ThrottlerModule } from '@nestjs/throttler';
import { ScheduleModule } from '@nestjs/schedule';
import { HttpModule } from '@nestjs/axios';

import { AuthModule } from './auth/auth.module';
import { ReportesModule } from './reportes/reportes.module';
import { BusquedaModule } from './busqueda/busqueda.module';
import { PuiModule } from './pui/pui.module';
import { AuditModule } from './audit/audit.module';

@Module({
  imports: [
    // Variables de entorno globales
    ConfigModule.forRoot({ isGlobal: true }),

    // MySQL con TypeORM
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'mysql',
        host: 'localhost',
        port: config.get<number>('PORT'),
        username: config.get<string>('USER_NAME'),
        password: config.get<string>('PASSWORD'),
        database: config.get<string>('BD'),
        entities: [__dirname + '/**/*.entity{.ts,.js}'],
        synchronize: false,   // usar migraciones en producción
        charset: 'utf8mb4',   // UTF-8 completo (requisito PUI)
        timezone: 'Z',
      }),
    }),

    // Rate limiting (requisito PUI sección 10)
    ThrottlerModule.forRoot([{
      ttl: 60000,   // ventana de 60 segundos
      limit: 100,   // máximo 100 requests por IP por ventana
    }]),

    // Cron jobs para búsqueda continua (fase 3)
    ScheduleModule.forRoot(),

    AuthModule,
    ReportesModule,
    BusquedaModule,
    PuiModule,
    AuditModule,
  ],
})
export class AppModule {}
```

---

## 7. Levantar en desarrollo

```bash
npm run start:dev
```

## 8. Levantar en producción con PM2

```bash
npm run build
pm2 start dist/main.js --name pui-api
pm2 save
```

---

## 9. Verificar instalación

```bash
# Debe responder 404 (no hay ruta raíz) — confirma que el servidor responde
curl -X GET http://localhost:3000/

# Debe responder 401 — confirma que la autenticación está activa
curl -X POST http://localhost:3000/activar-reporte \
  -H "Content-Type: application/json" \
  -d '{"id":"test","curp":"TEST"}'
```
