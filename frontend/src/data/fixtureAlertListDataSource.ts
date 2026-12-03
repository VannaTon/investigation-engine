import type { InvestigationAlert } from "../types/investigation";
import type { AlertListDataSource } from "./alertListDataSource";

export class FixtureAlertListDataSource implements AlertListDataSource {
  async getAlerts(): Promise<InvestigationAlert[]> {
    return [];
  }
}

export const fixtureAlertListDataSource: AlertListDataSource =
  new FixtureAlertListDataSource();
