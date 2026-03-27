# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

---

## PUI — Plataforma Única de Identidad

### API de integración institucional en NestJS + MySQL

> Manual Técnico DOF 23/01/2026

---

## Commands

```bash
# Development
npm run start:dev       # watch mode
npm run start:debug     # debug + watch

# Production
npm run build           # compila a dist/
npm run start:prod      # node dist/main.js

# Tests
npm test                # unit tests (Jest)
npm run test:watch      # watch mode
npm run test:cov        # coverage report
npm run test:e2e        # end-to-end (test/jest-e2e.json)

# Run a single test file
npx jest src/auth/auth.service.spec.ts

# Code quality
npm run lint            # ESLint --fix
npm run format          # Prettier --write
```

---

## Estado actual del código

La carpeta `src/` contiene **solo el scaffold inicial** de NestJS (`app.module.ts`, `app.controller.ts`, `app.service.ts`, `main.ts`). La arquitectura completa está **documentada en los archivos `.md`** de la raíz pero aún no implementada. Al desarrollar, seguir la estructura de `INICIO.md`.

---

## Arquitectura objetivo

```
src/
├── config/             # database.config.ts, winston.config.ts
├── common/
│   ├── guards/         # JwtInstGuard (PUI→institución), JwtPuiGuard
│   ├── interceptors/   # AuditInterceptor (log de todas las peticiones)
│   ├── pipes/          # ValidationPipe global
│   └── crypto/         # BiometricoService — AES-256-GCM
├── auth/               # POST /login — la PUI se autentica aquí
├── pui/                # Cliente HTTP hacia la PUI + gestión JWT saliente
├── reportes/           # POST /activar-reporte, POST /desactivar-reporte
├── busqueda/           # Lógica fases 1, 2, 3 + cron jobs
├── coincidencias/      # Construye y envía notificaciones a la PUI
└── audit/              # Winston audit log entity
```

### Flujo de datos principal

```
PUI  ──POST /activar-reporte──►  reportes.controller  ──►  busqueda.service
                                                              ├── Fase 1: busca datos básicos → POST /notificar-coincidencia (PUI)
                                                              ├── Fase 2: búsqueda histórica 12 años → POST /notificar-coincidencia + POST /busqueda-finalizada (PUI)
                                                              └── Fase 3: cron periódico → POST /notificar-coincidencia (PUI)

PUI  ──POST /desactivar-reporte──►  reportes.controller  ──►  cancela cron fase 3
```

### Dos flujos JWT independientes

| Flujo | Quién emite | Endpoint | Uso |
|---|---|---|---|
| PUI → institución | Esta institución (`JWT_SECRET`) | `POST /login` recibe `usuario=PUI` + `clave` | Protege `/activar-reporte`, `/desactivar-reporte` |
| Institución → PUI | La PUI | `POST {PUI_BASE_URL}/login` | Autoriza `/notificar-coincidencia`, `/busqueda-finalizada`, `/reportes` |

El token hacia la PUI se renueva automáticamente al 80% del TTL (≈ 48 min de 1 h) en `PuiAuthService.getToken()`.

---

## Variables de entorno requeridas

```env
# MySQL
PORT=3306
USER_NAME=
PASSWORD=
BD=

# PUI
PUI_BASE_URL=https://pui.example.mx
PUI_INSTITUCION_ID=          # RFC con homoclave
PUI_CLAVE=                   # Clave técnica de la PUI
PUI_BIOMETRICO_KEY=          # Exactamente 32 bytes — AES-256-GCM

# API propia
APP_PORT=3000
JWT_SECRET=
JWT_EXPIRES_IN=1h
PUI_WEBHOOK_USER=PUI         # Valor fijo según el manual
PUI_WEBHOOK_PASSWORD=        # 16-20 chars, mayús + núm + especial

# Entorno
NODE_ENV=production
```

---

## Decisiones de diseño a respetar

- **`synchronize: false`** en TypeORM — usar migraciones en lugar de auto-sync.
- **`charset: utf8mb4`** en MySQL (requisito del manual PUI).
- **Helmet + ThrottlerModule** son obligatorios (PUI sección 10 de seguridad).
- **`whitelist: true` + `forbidNonWhitelisted: true`** en `ValidationPipe` global.
- Todos los endpoints que la PUI llama deben llevar `@UseGuards(JwtInstGuard)`.
- Los endpoints que llama la institución hacia la PUI pasan por `PuiAuthService.getToken()`.
- Auditoría obligatoria con Winston — ver `LOGS.md`.
- Cifrado AES-256-GCM para fotos y huellas — ver `CIFRADO.md`.

---

## Documentación de referencia

| Archivo | Contenido |
| --- | --- |
| `INICIO.md` | Instalación completa, estructura de carpetas, `main.ts` y `app.module.ts` de referencia |
| `BASE-DATOS.md` | Entidades TypeORM, migraciones, esquema MySQL |
| `AUTH.md` | DTOs, servicios y guards de autenticación JWT |
| `ENDPOINTS-PUI.md` | Endpoints que expone la PUI (cliente HTTP saliente) |
| `ENDPOINTS-INSTITUCION.md` | Endpoints que la institución debe implementar (webhook entrante) |
| `BUSQUEDA-CONTINUA.md` | Fase 3 — cron jobs con `@nestjs/schedule` |
| `CIFRADO.md` | AES-256-GCM para fotos y huellas biométricas |
| `SEGURIDAD.md` | Helmet, throttler, validación, headers, CORS |
