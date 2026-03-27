import { Repository } from 'typeorm';
import { Coincidencia } from './entities/coincidencia.entity';
import { PuiService } from '../pui/pui.service';
import { NotificarCoincidenciaDto } from '../pui/dto/notificar-coincidencia.dto';
export declare class CoincidenciasService {
    private readonly coincidenciasRepo;
    private readonly puiService;
    private readonly logger;
    constructor(coincidenciasRepo: Repository<Coincidencia>, puiService: PuiService);
    enviarNotificacion(dto: NotificarCoincidenciaDto, reporteId: string): Promise<Coincidencia>;
}
