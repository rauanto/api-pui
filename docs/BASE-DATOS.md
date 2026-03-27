# BASE-DATOS — Entidades TypeORM y esquema MySQL

## Entidades del sistema

El sistema requiere 3 tablas principales para cumplir con los requisitos de la PUI:

| Tabla | Propósito |
|---|---|
| `reportes` | Casos activos recibidos via `/activar-reporte` |
| `coincidencias` | Hallazgos notificados a la PUI |
| `audit_logs` | Bitácora obligatoria de todas las interacciones |

---

## 1. Entidad Reporte

```typescript
// src/reportes/entities/reporte.entity.ts
import {
  Entity, PrimaryColumn, Column,
  CreateDateColumn, UpdateDateColumn,
} from 'typeorm';

export type EstadoReporte = 'activo' | 'desactivado';

@Entity('reportes')
export class Reporte {
  @PrimaryColumn({ type: 'varchar', length: 75 })
  id: string;                   // FUB-UUID4 enviado por la PUI

  @Column({ type: 'varchar', length: 18 })
  curp: string;

  @Column({ type: 'varchar', length: 50, nullable: true })
  nombre: string | null;

  @Column({ name: 'primer_apellido', type: 'varchar', length: 50, nullable: true })
  primerApellido: string | null;

  @Column({ name: 'segundo_apellido', type: 'varchar', length: 50, nullable: true })
  segundoApellido: string | null;

  @Column({ name: 'fecha_nacimiento', type: 'date', nullable: true })
  fechaNacimiento: Date | null;

  @Column({ name: 'fecha_desaparicion', type: 'date', nullable: true })
  fechaDesaparicion: Date | null;

  @Column({ name: 'lugar_nacimiento', type: 'varchar', length: 20 })
  lugarNacimiento: string;

  @Column({ name: 'sexo_asignado', type: 'varchar', length: 1, nullable: true })
  sexoAsignado: string | null;

  @Column({ type: 'varchar', length: 15, nullable: true })
  telefono: string | null;

  @Column({ type: 'varchar', length: 50, nullable: true })
  correo: string | null;

  @Column({ type: 'text', nullable: true })
  direccion: string | null;

  @Column({ type: 'varchar', length: 50, nullable: true })
  calle: string | null;

  @Column({ type: 'varchar', length: 20, nullable: true })
  numero: string | null;

  @Column({ type: 'varchar', length: 50, nullable: true })
  colonia: string | null;

  @Column({ name: 'codigo_postal', type: 'varchar', length: 5, nullable: true })
  codigoPostal: string | null;

  @Column({ name: 'municipio_o_alcaldia', type: 'varchar', length: 100, nullable: true })
  municipioOAlcaldia: string | null;

  @Column({ name: 'entidad_federativa', type: 'varchar', length: 40, nullable: true })
  entidadFederativa: string | null;

  @Column({
    type: 'enum',
    enum: ['activo', 'desactivado'],
    default: 'activo',
  })
  estado: EstadoReporte;

  @Column({ name: 'fase_actual', type: 'tinyint', default: 1 })
  faseActual: number;           // 1, 2 o 3

  @Column({ name: 'busqueda_historica_completada', type: 'boolean', default: false })
  busquedaHistoricaCompletada: boolean;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
```

---

## 2. Entidad Coincidencia

```typescript
// src/coincidencias/entities/coincidencia.entity.ts
import {
  Entity, PrimaryGeneratedColumn, Column,
  CreateDateColumn, ManyToOne, JoinColumn,
} from 'typeorm';
import { Reporte } from '../../reportes/entities/reporte.entity';

@Entity('coincidencias')
export class Coincidencia {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'reporte_id', type: 'varchar', length: 75 })
  reporteId: string;

  @ManyToOne(() => Reporte)
  @JoinColumn({ name: 'reporte_id' })
  reporte: Reporte;

  @Column({ type: 'tinyint' })
  fase: number;                 // 1, 2 o 3

  @Column({ name: 'tipo_evento', type: 'varchar', length: 500, nullable: true })
  tipoEvento: string | null;

  @Column({ name: 'fecha_evento', type: 'date', nullable: true })
  fechaEvento: Date | null;

  @Column({ name: 'descripcion_lugar', type: 'varchar', length: 500, nullable: true })
  descripcionLugar: string | null;

  // Dirección del evento como JSON
  @Column({ name: 'direccion_evento', type: 'json', nullable: true })
  direccionEvento: Record<string, string> | null;

  @Column({ name: 'enviado_pui', type: 'boolean', default: false })
  enviadoPui: boolean;

  @Column({ name: 'respuesta_pui', type: 'int', nullable: true })
  respuestaPui: number | null;  // código HTTP de respuesta

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}
```

---

## 3. Entidad AuditLog

```typescript
// src/audit/entities/audit-log.entity.ts
import {
  Entity, PrimaryGeneratedColumn, Column, CreateDateColumn,
} from 'typeorm';

export type DireccionLog = 'entrante' | 'saliente';

@Entity('audit_logs')
export class AuditLog {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 10 })
  metodo: string;               // GET, POST

  @Column({ type: 'varchar', length: 500 })
  endpoint: string;             // /activar-reporte, /notificar-coincidencia, etc.

  @Column({ type: 'enum', enum: ['entrante', 'saliente'] })
  direccion: DireccionLog;      // entrante = PUI nos llama | saliente = nosotros llamamos a la PUI

  @Column({ name: 'reporte_id', type: 'varchar', length: 75, nullable: true })
  reporteId: string | null;

  @Column({ type: 'varchar', length: 18, nullable: true })
  curp: string | null;

  // Body de la petición sin datos biométricos
  @Column({ name: 'payload_resumen', type: 'json', nullable: true })
  payloadResumen: Record<string, unknown> | null;

  @Column({ name: 'status_code', type: 'int', nullable: true })
  statusCode: number | null;

  @Column({ type: 'text', nullable: true })
  error: string | null;

  @Column({ name: 'duracion_ms', type: 'int', nullable: true })
  duracionMs: number | null;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}
```

---

## 4. SQL de creación directa (alternativa a migraciones)

```sql
-- Codificación UTF-8 obligatoria (requisito PUI)
CREATE DATABASE IF NOT EXISTS `pui_db`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `pui_db`;

-- ─── Tabla reportes ───────────────────────────────────────────────────────────
CREATE TABLE `reportes` (
  `id`                          VARCHAR(75)   NOT NULL,
  `curp`                        VARCHAR(18)   NOT NULL,
  `nombre`                      VARCHAR(50)   NULL,
  `primer_apellido`             VARCHAR(50)   NULL,
  `segundo_apellido`            VARCHAR(50)   NULL,
  `fecha_nacimiento`            DATE          NULL,
  `fecha_desaparicion`          DATE          NULL,
  `lugar_nacimiento`            VARCHAR(20)   NOT NULL,
  `sexo_asignado`               CHAR(1)       NULL,
  `telefono`                    VARCHAR(15)   NULL,
  `correo`                      VARCHAR(50)   NULL,
  `direccion`                   TEXT          NULL,
  `calle`                       VARCHAR(50)   NULL,
  `numero`                      VARCHAR(20)   NULL,
  `colonia`                     VARCHAR(50)   NULL,
  `codigo_postal`               VARCHAR(5)    NULL,
  `municipio_o_alcaldia`        VARCHAR(100)  NULL,
  `entidad_federativa`          VARCHAR(40)   NULL,
  `estado`                      ENUM('activo','desactivado') NOT NULL DEFAULT 'activo',
  `fase_actual`                 TINYINT       NOT NULL DEFAULT 1,
  `busqueda_historica_completada` BOOLEAN     NOT NULL DEFAULT FALSE,
  `created_at`                  DATETIME(3)   NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at`                  DATETIME(3)   NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  INDEX `idx_curp` (`curp`),
  INDEX `idx_estado` (`estado`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ─── Tabla coincidencias ──────────────────────────────────────────────────────
CREATE TABLE `coincidencias` (
  `id`                VARCHAR(36)   NOT NULL,
  `reporte_id`        VARCHAR(75)   NOT NULL,
  `fase`              TINYINT       NOT NULL,
  `tipo_evento`       VARCHAR(500)  NULL,
  `fecha_evento`      DATE          NULL,
  `descripcion_lugar` VARCHAR(500)  NULL,
  `direccion_evento`  JSON          NULL,
  `enviado_pui`       BOOLEAN       NOT NULL DEFAULT FALSE,
  `respuesta_pui`     INT           NULL,
  `created_at`        DATETIME(3)   NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  INDEX `idx_reporte_id` (`reporte_id`),
  CONSTRAINT `fk_coincidencia_reporte`
    FOREIGN KEY (`reporte_id`) REFERENCES `reportes` (`id`)
    ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ─── Tabla audit_logs ─────────────────────────────────────────────────────────
CREATE TABLE `audit_logs` (
  `id`              VARCHAR(36)   NOT NULL,
  `metodo`          VARCHAR(10)   NOT NULL,
  `endpoint`        VARCHAR(500)  NOT NULL,
  `direccion`       ENUM('entrante','saliente') NOT NULL,
  `reporte_id`      VARCHAR(75)   NULL,
  `curp`            VARCHAR(18)   NULL,
  `payload_resumen` JSON          NULL,
  `status_code`     INT           NULL,
  `error`           TEXT          NULL,
  `duracion_ms`     INT           NULL,
  `created_at`      DATETIME(3)   NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  INDEX `idx_endpoint` (`endpoint`),
  INDEX `idx_reporte_id` (`reporte_id`),
  INDEX `idx_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

---

## 5. Configuración TypeORM (database.config.ts)

```typescript
// src/config/database.config.ts
import { TypeOrmModuleOptions } from '@nestjs/typeorm';
import { ConfigService } from '@nestjs/config';

export const getDatabaseConfig = (config: ConfigService): TypeOrmModuleOptions => ({
  type: 'mysql',
  host: 'localhost',
  port: config.get<number>('PORT'),
  username: config.get<string>('USER_NAME'),
  password: config.get<string>('PASSWORD'),
  database: config.get<string>('BD'),
  entities: [__dirname + '/../**/*.entity{.ts,.js}'],
  synchronize: false,
  charset: 'utf8mb4',
  timezone: 'Z',
  extra: {
    connectionLimit: 10,
  },
});
```
