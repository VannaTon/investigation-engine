import {
  createNarrativeApiError,
} from "./investigationNarrativeErrors";
import type { InvestigationNarrativeDataSource } from "./investigationNarrativeDataSource";
import type { InvestigationNarrativeSnapshot } from "../types/investigationNarrative";

export class FixtureInvestigationNarrativeDataSource
  implements InvestigationNarrativeDataSource
{
  async generateNarrative(): Promise<InvestigationNarrativeSnapshot> {
    throw createNarrativeApiError("NARRATIVE_NOT_CONFIGURED");
  }
}

export const fixtureInvestigationNarrativeDataSource: InvestigationNarrativeDataSource =
  new FixtureInvestigationNarrativeDataSource();
