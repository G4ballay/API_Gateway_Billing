import { Request, Response } from 'express';
import { matchedData } from 'express-validator';
import { PackInput } from '../domain/credit-pack.js';
import { ServiceInput } from '../domain/service.js';
import { AdminLogService } from '../services/admin-log.service.js';
import { CatalogService } from '../services/catalog.service.js';

type WithId = Request<{ id: string }>;

// El id de la URL no es uno de los campos que se guardan: solo se lee el cuerpo
const bodyOf = <T extends object>(req: Request<any>): T => matchedData<T>(req, { locations: ['body'] });

export class AdminController {
  constructor(
    private readonly catalogService = new CatalogService(),
    private readonly adminLogService = new AdminLogService()
  ) {}

  // ---------- Servicios ----------

  async listServices(_req: Request, res: Response): Promise<void> {
    res.json(await this.catalogService.listAllServices());
  }

  async createService(req: Request, res: Response): Promise<void> {
    const values = bodyOf<ServiceInput & { slug: string }>(req);
    res.status(201).json(await this.catalogService.createService(res.locals.admin, values));
  }

  async updateService(req: WithId, res: Response): Promise<void> {
    const values = bodyOf<ServiceInput>(req);
    res.json(await this.catalogService.updateService(res.locals.admin, req.params.id, values));
  }

  async disableService(req: WithId, res: Response): Promise<void> {
    res.json(await this.catalogService.disableService(res.locals.admin, req.params.id));
  }

  async enableService(req: WithId, res: Response): Promise<void> {
    res.json(await this.catalogService.enableService(res.locals.admin, req.params.id));
  }

  // ---------- Packs ----------

  async listPacks(_req: Request, res: Response): Promise<void> {
    res.json(await this.catalogService.listAllPacks());
  }

  async createPack(req: Request, res: Response): Promise<void> {
    res.status(201).json(await this.catalogService.createPack(res.locals.admin, bodyOf<PackInput>(req)));
  }

  async updatePack(req: WithId, res: Response): Promise<void> {
    res.json(await this.catalogService.updatePack(res.locals.admin, req.params.id, bodyOf<PackInput>(req)));
  }

  async setPackEnabled(req: WithId, res: Response, enabled: boolean): Promise<void> {
    res.json(await this.catalogService.setPackEnabled(res.locals.admin, req.params.id, enabled));
  }

  // ---------- Historial ----------

  async listActions(req: Request, res: Response): Promise<void> {
    res.json(await this.adminLogService.list(matchedData(req).page));
  }
}
