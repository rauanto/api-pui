import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';
import helmet from 'helmet';
import { WinstonModule } from 'nest-winston';
import { winstonConfig } from './config/winston.config';
import { AllExceptionsFilter } from './common/filters/http-exception.filter';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    logger: WinstonModule.createLogger(winstonConfig),
  });

  // Seguridad — headers HTTP obligatorios (PUI sección 10)
  app.use(
    helmet({
      hsts: { maxAge: 31536000, includeSubDomains: true, preload: true },
      frameguard: { action: 'deny' },
      noSniff: true,
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          scriptSrc: ["'self'"],
          styleSrc: ["'self'"],
          imgSrc: ["'self'"],
          connectSrc: ["'self'"],
          fontSrc: ["'self'"],
          objectSrc: ["'none'"],
          frameSrc: ["'none'"],
        },
      },
      referrerPolicy: { policy: 'no-referrer' },
    }),
  );

  // CORS — solo dominios autorizados


  // Validación global de DTOs
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: false,
      transform: true,
    }),
  );

  // Sin stacktraces expuestos al cliente
  app.useGlobalFilters(new AllExceptionsFilter());

  // Ocultar framework
  app.getHttpAdapter().getInstance().disable('x-powered-by');

  // ── Swagger (solo en desarrollo / staging) ────────────────────────
  if (process.env.NODE_ENV !== 'production') {
    const { SwaggerModule, DocumentBuilder } = await import('@nestjs/swagger');

    const swaggerConfig = new DocumentBuilder()
      .setTitle('API Institución PUI')
      .setDescription(
        `**API REST** para la integración con la Plataforma Única de Investigación (PUI).\n\n` +
          `## Flujo de autenticación\n` +
          `1. Obtén un **Bearer token** llamando a \`POST /login\` con las credenciales configuradas.\n` +
          `2. Incluye el token en el header \`Authorization: Bearer <token>\` en todos los endpoints protegidos.\n\n` +
          `## Endpoints principales\n` +
          `| Ruta | Descripción |\n` +
          `|---|---|\n` +
          `| POST /login | Obtener token JWT |\n` +
          `| POST /activar-reporte | Registrar nuevo caso de búsqueda |\n` +
          `| POST /activar-reporte-prueba | Validar conectividad sin persistir |\n` +
          `| POST /desactivar-reporte | Cerrar caso activo |`,
      )
      .setVersion('1.0.0')
      .setContact('Equipo de integración', '', 'soporte@institucion.gob.mx')
      .setLicense('Privado', '')
      .addBearerAuth(
        {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'Token JWT obtenido en POST /login',
        },
        'jwt',
      )
      .addTag('Autenticación', 'Obtención del Bearer token para la PUI')
      .addTag(
        'Reportes',
        'Gestión de reportes de personas desaparecidas recibidos desde la PUI',
      )
      .build();

    const document = SwaggerModule.createDocument(app, swaggerConfig);
    SwaggerModule.setup('api/docs', app, document, {
      swaggerOptions: {
        persistAuthorization: true,
        tagsSorter: 'alpha',
        operationsSorter: 'alpha',
      },
      customSiteTitle: 'PUI API Docs',
    });

    console.log(
      `📖 Swagger disponible en http://localhost:${process.env.APP_PORT ?? 3000}/api/docs`,
    );
  }

  const port = process.env.APP_PORT ?? 3000;
  await app.listen(port);
  console.log(`PUI API corriendo en puerto ${port}`);
}
bootstrap();
