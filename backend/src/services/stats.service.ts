import { StatsRepository } from "../repository/stats.repository.js";
export class StatsService {
  constructor(readonly repository: StatsRepository) {}

  async countByLevel(applicationId?: string) {
    return this.repository.countByLevel(applicationId);
  }

  async countByService(applicationId?: string) {
    return this.repository.countByService(applicationId);
  }

  async errorsOverTime(applicationId?: string) {
    return this.repository.errorsOverTime(applicationId);
  }

  async topErrors(applicationId?: string, limit?: number) {
    return this.repository.topErrors(applicationId, limit);
  }
}
