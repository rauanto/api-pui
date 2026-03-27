import { Repository } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import { Usuario, RolUsuario } from './entities/usuario.entity';
import { RegisterDto } from './dto/register.dto';
export declare class AuthService {
    private readonly usuarioRepo;
    private readonly jwtService;
    constructor(usuarioRepo: Repository<Usuario>, jwtService: JwtService);
    register(dto: RegisterDto): Promise<{
        id: string;
        usuario: string;
        rol: RolUsuario;
    }>;
    login(usuario: string, password: string): Promise<{
        token: string;
    }>;
    loginDesdePUI(usuario: string, clave: string): Promise<{
        token: string;
    }>;
    verificarToken(token: string): Record<string, unknown>;
    findById(id: string): Promise<Usuario | null>;
    findByUsuario(usuario: string): Promise<Usuario | null>;
}
