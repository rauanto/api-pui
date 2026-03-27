import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
export declare class PuiAuthService {
    private readonly http;
    private readonly config;
    private readonly logger;
    private token;
    private expiresAt;
    constructor(http: HttpService, config: ConfigService);
    getToken(): Promise<string>;
    private renovarToken;
}
