import { Module } from '@nestjs/common';
import { CronsController } from './crons.controller';
import { BusquedaModule } from '../busqueda/busqueda.module';

@Module({
  imports: [BusquedaModule],
  controllers: [CronsController],
})
export class CronsModule {}
