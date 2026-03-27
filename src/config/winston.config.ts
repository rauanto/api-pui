import * as winston from 'winston';

const isVercel = !!process.env.VERCEL;

const transports: winston.transport[] = [
  new winston.transports.Console({
    format: winston.format.combine(
      winston.format.timestamp(),
      winston.format.colorize(),
      winston.format.printf(
        ({ timestamp, level, message, context }) =>
          `${timestamp} [${context ?? 'App'}] ${level}: ${message}`,
      ),
    ),
  }),
];

// En Vercel el filesystem es de solo lectura — omitir File transports
if (!isVercel) {
  transports.push(
    new winston.transports.File({
      filename: 'logs/pui-api.log',
      format: winston.format.combine(
        winston.format.timestamp(),
        winston.format.json(),
      ),
    }),
    new winston.transports.File({
      filename: 'logs/pui-api-error.log',
      level: 'error',
      format: winston.format.combine(
        winston.format.timestamp(),
        winston.format.json(),
      ),
    }),
  );
}

export const winstonConfig: winston.LoggerOptions = { transports };
