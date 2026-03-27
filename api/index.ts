import { NestFactory } from '@nestjs/core';
import { ExpressAdapter } from '@nestjs/platform-express';
import { ValidationPipe } from '@nestjs/common';
import * as express from 'express';
import type { Express, Request, Response } from 'express';
import helmet from 'helmet';
import { WinstonModule } from 'nest-winston';
import { AppModule } from '../src/app.module';
import { winstonConfig } from '../src/config/winston.config';
import { AllExceptionsFilter } from '../src/common/filters/http-exception.filter';

const expressApp: Express = express();
let isReady = false;

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(
    AppModule,
    new ExpressAdapter(expressApp),
    {
      logger: WinstonModule.createLogger(winstonConfig),
    },
  );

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

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: false,
      transform: true,
    }),
  );

  app.useGlobalFilters(new AllExceptionsFilter());
  app.getHttpAdapter().getInstance().disable('x-powered-by');

  await app.init();
  isReady = true;
}

// Inicializa la app una sola vez y reutiliza la instancia entre invocaciones
// (warm-start en Vercel — el contenedor puede reutilizarse en requests seguidas)
const appReady = bootstrap();

export default async function handler(req: Request, res: Response) {
  if (!isReady) {
    await appReady;
  }
  expressApp(req, res);
}
