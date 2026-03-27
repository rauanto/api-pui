"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CreateUsuarios1743094800000 = void 0;
const typeorm_1 = require("typeorm");
class CreateUsuarios1743094800000 {
    name = 'CreateUsuarios1743094800000';
    async up(queryRunner) {
        const existe = await queryRunner.hasTable('usuarios');
        if (existe)
            return;
        await queryRunner.createTable(new typeorm_1.Table({
            name: 'usuarios',
            columns: [
                {
                    name: 'id',
                    type: 'char',
                    length: '36',
                    isPrimary: true,
                },
                {
                    name: 'usuario',
                    type: 'varchar',
                    length: '50',
                    isUnique: true,
                },
                {
                    name: 'password',
                    type: 'varchar',
                    length: '255',
                    comment: 'Bcrypt hash — nunca almacenar texto plano',
                },
                {
                    name: 'nombre',
                    type: 'varchar',
                    length: '100',
                    isNullable: true,
                },
                {
                    name: 'email',
                    type: 'varchar',
                    length: '150',
                    isUnique: true,
                    isNullable: true,
                },
                {
                    name: 'rol',
                    type: 'enum',
                    enum: ['admin', 'operador', 'pui'],
                    default: "'operador'",
                },
                {
                    name: 'activo',
                    type: 'tinyint',
                    width: 1,
                    default: '1',
                },
                {
                    name: 'created_at',
                    type: 'datetime',
                    default: 'CURRENT_TIMESTAMP',
                },
                {
                    name: 'updated_at',
                    type: 'datetime',
                    default: 'CURRENT_TIMESTAMP',
                    onUpdate: 'CURRENT_TIMESTAMP',
                },
            ],
        }), true);
        await queryRunner.createIndex('usuarios', new typeorm_1.TableIndex({
            name: 'IX_usuarios_rol_activo',
            columnNames: ['rol', 'activo'],
        }));
    }
    async down(queryRunner) {
        await queryRunner.dropTable('usuarios', true);
    }
}
exports.CreateUsuarios1743094800000 = CreateUsuarios1743094800000;
//# sourceMappingURL=1743094800000-CreateUsuarios.js.map