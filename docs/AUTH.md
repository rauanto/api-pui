# AUTH — Autenticación JWT

## Panorama general

Hay **dos flujos JWT distintos** en la integración con la PUI:

| Flujo | Quién firma | Quién valida | Para qué |
|---|---|---|---|
| **Institución → PUI** | La PUI | La PUI | Llamar a `/notificar-coincidencia`, `/busqueda-finalizada`, `/reportes` |
| **PUI → Institución** | La institución | La institución | La PUI llama a `/activar-reporte`, `/desactivar-reporte` |

---

## 1. DTO de login

```typescript
// src/auth/dto/login.dto.ts
import { IsString, Length, Matches } from 'class-validator';

// ── DTO para el /login de la institución (la PUI se autentica aquí) ──
export class LoginInstitucionDto {
  @IsString()
  @Length(3, 3, { message: 'usuario debe ser exactamente "PUI"' })
  usuario: string;            // Siempre "PUI" — valor fijo del manual

  @IsString()
  @Length(16, 20)
  @Matches(/^(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()\-_.+])/, {
    message: 'clave debe tener mayúscula, número y carácter especial',
  })
  clave: string;
}

// ── DTO para el /login ante la PUI (la institución obtiene su JWT) ──
export class LoginPuiDto {
  @IsString()
  @Length(4, 13)
  institucion_id: string;     // RFC con homoclave

  @IsString()
  @Length(1, 50)
  clave: string;
}
```

---

## 2. Auth Service

```typescript
// src/auth/auth.service.ts
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class AuthService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly config: ConfigService,
  ) {}

  /**
   * Valida credenciales cuando la PUI llama a nuestro /login.
   * El usuario es siempre "PUI" (fijo en el manual técnico).
   */
  async loginDesdeP UI(usuario: string, clave: string): Promise<{ token: string }> {
    const usuarioEsperado = this.config.get<string>('PUI_WEBHOOK_USER');   // "PUI"
    const claveEsperada   = this.config.get<string>('PUI_WEBHOOK_PASSWORD');

    if (usuario !== usuarioEsperado || clave !== claveEsperada) {
      throw new UnauthorizedException('Credenciales inválidas');
    }

    const payload = { sub: 'PUI', rol: 'pui' };
    const token   = this.jwtService.sign(payload);
    return { token };
  }

  /**
   * Verifica un JWT recibido en el header Authorization: Bearer <token>
   * Usado por los guards que protegen /activar-reporte y /desactivar-reporte.
   */
  verificarToken(token: string): Record<string, unknown> {
    try {
      return this.jwtService.verify(token);
    } catch {
      throw new UnauthorizedException('Token inválido o expirado');
    }
  }
}
```

---

## 3. Auth Controller

```typescript
// src/auth/auth.controller.ts
import { Controller, Post, Body, HttpCode } from '@nestjs/common';
import { AuthService } from './auth.service';
import { LoginInstitucionDto } from './dto/login.dto';

@Controller()
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  /**
   * POST /login
   * La PUI llama a este endpoint para obtener el Bearer token
   * con el que autenticará sus siguientes peticiones hacia nosotros.
   */
  @Post('login')
  @HttpCode(200)
  async login(@Body() dto: LoginInstitucionDto) {
    return this.authService.loginDesdePUI(dto.usuario, dto.clave);
  }
}
```

---

## 4. JWT Strategy (guard para endpoints propios)

```typescript
// src/auth/jwt.strategy.ts
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy, 'jwt-inst') {
  constructor(config: ConfigService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: config.get<string>('JWT_SECRET'),
    });
  }

  async validate(payload: { sub: string; rol: string }) {
    // Solo aceptamos tokens firmados con rol 'pui'
    if (payload.rol !== 'pui') {
      throw new UnauthorizedException('Rol no autorizado');
    }
    return { userId: payload.sub, rol: payload.rol };
  }
}
```

---

## 5. Guard reutilizable

```typescript
// src/common/guards/jwt-inst.guard.ts
import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

@Injectable()
export class JwtInstGuard extends AuthGuard('jwt-inst') {}
```

---

## 6. Auth Module

```typescript
// src/auth/auth.module.ts
import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { JwtStrategy } from './jwt.strategy';

@Module({
  imports: [
    PassportModule,
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        secret: config.get<string>('JWT_SECRET'),
        signOptions: { expiresIn: config.get<string>('JWT_EXPIRES_IN') ?? '1h' },
      }),
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService, JwtStrategy],
  exports: [AuthService, JwtModule],
})
export class AuthModule {}
```

---

## 7. Uso en controladores protegidos

```typescript
// Aplicar el guard en cualquier endpoint que la PUI llame:
import { UseGuards } from '@nestjs/common';
import { JwtInstGuard } from '../common/guards/jwt-inst.guard';

@UseGuards(JwtInstGuard)
@Post('activar-reporte')
async activarReporte(@Body() dto: ActivarReporteDto) {
  // La PUI ya fue autenticada
}
```

---

## 8. Servicio de autenticación ante la PUI

El servicio que gestiona el JWT que nuestra institución usa para llamar a la PUI. El token dura 1 hora — renovamos al 80% del tiempo de expiración.

```typescript
// src/pui/pui-auth.service.ts
import { Injectable, Logger } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom } from 'rxjs';

@Injectable()
export class PuiAuthService {
  private readonly logger = new Logger(PuiAuthService.name);
  private token: string | null = null;
  private expiresAt: number = 0;

  constructor(
    private readonly http: HttpService,
    private readonly config: ConfigService,
  ) {}

  async getToken(): Promise<string> {
    const ahora = Date.now();
    // Renovar al 80% de expiración (1h = 3600s → renovar a los 2880s = 48 min)
    const umbralRenovacion = 0.8 * 3600 * 1000;

    if (this.token && (this.expiresAt - ahora) > (3600000 - umbralRenovacion)) {
      return this.token;
    }

    return this.renovarToken();
  }

  private async renovarToken(): Promise<string> {
    const baseUrl       = this.config.get<string>('PUI_BASE_URL');
    const institucionId = this.config.get<string>('PUI_INSTITUCION_ID');
    const clave         = this.config.get<string>('PUI_CLAVE');

    const { data } = await firstValueFrom(
      this.http.post<{ token: string }>(`${baseUrl}/login`, {
        institucion_id: institucionId,
        clave,
      }),
    );

    this.token     = data.token;
    this.expiresAt = Date.now() + 3600 * 1000;  // 1 hora
    this.logger.log('JWT renovado ante la PUI');
    return this.token;
  }
}
```

---

## Resumen de endpoints de autenticación

| Endpoint | Método | Descripción |
|---|---|---|
| `POST /login` | Implementado por la institución | La PUI envía `usuario=PUI` + `clave` y recibe el Bearer token |
| `POST https://pui.example.mx/login` | Consumido por la institución | La institución envía `institucion_id` + `clave` y recibe el Bearer token de la PUI |
