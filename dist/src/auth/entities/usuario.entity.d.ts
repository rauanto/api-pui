export declare enum RolUsuario {
    ADMIN = "admin",
    OPERADOR = "operador",
    PUI = "pui"
}
export declare class Usuario {
    id: string;
    usuario: string;
    password: string;
    nombre: string | null;
    email: string | null;
    rol: RolUsuario;
    activo: boolean;
    createdAt: Date;
    updatedAt: Date;
}
