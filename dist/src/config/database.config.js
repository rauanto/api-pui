"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getDatabaseConfig = void 0;
const getDatabaseConfig = (config) => ({
    type: 'mysql',
    host: config.get('HOST') ?? '127.0.0.1',
    port: parseInt(config.get('PORT') ?? '3306', 10),
    username: config.get('USER_NAME') ?? 'root',
    password: config.get('PASSWORD') ?? '',
    database: config.get('BD') ?? 'pui_db',
    charset: 'utf8mb4',
    timezone: 'Z',
    entities: [__dirname + '/../**/*.entity{.ts,.js}'],
    migrations: [__dirname + '/../database/migrations/*{.ts,.js}'],
    migrationsRun: true,
    synchronize: false,
    extra: { connectionLimit: 10 },
    logging: config.get('NODE_ENV') === 'development'
        ? ['query', 'error']
        : ['error'],
});
exports.getDatabaseConfig = getDatabaseConfig;
//# sourceMappingURL=database.config.js.map