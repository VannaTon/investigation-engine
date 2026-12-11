import { CollectorRepository } from "../repository/collector.repository.js";
import { CollectorService } from "../services/collector.service.js";

export const collectorRepository = new CollectorRepository();
export const collectorService = new CollectorService(collectorRepository);
