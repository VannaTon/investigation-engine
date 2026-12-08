import type { Alert, AlertStatus } from "../types/alert.js";
import { NotFoundError } from "../error/not-found.error.js";
import { AlertTransitionError } from "../error/alert-transition.error.js";
import {
  withAlertLifecycleTransaction,
  type LifecycleTransaction,
  type LifecycleClient,
} from "./alert-lifecycle-transaction.js";
import { AlertRepository } from "../repository/alert.repository.js";
import { AlertInvestigationRepository } from "../repository/alert-investigation.repository.js";
import type { AlertInvestigationService } from "./alert-investigation.service.js";

export class AlertNotFoundError extends NotFoundError {
  constructor() {
    super("Alert not found.");
  }
}

const DEFAULT_RECOVERY_WINDOW_MINUTES = 5;

export class AlertService {
  constructor(
    private readonly repository: AlertRepository,
    private readonly investigationRepository: AlertInvestigationRepository,
    private readonly investigationService: Pick<
      AlertInvestigationService,
      "finalizeForAlert"
    >,
    private readonly transaction: LifecycleTransaction = withAlertLifecycleTransaction,
  ) {}

  async create(
    input: {
      ruleId: string;
      applicationId: string;
      title: string;
      message: string;
      fingerprint?: string;
      service?: string;
      traceId?: string;
      startedAt: string;
    },
    client?: LifecycleClient,
  ): Promise<Alert> {
    const work = async (txClient: LifecycleClient) => {
      const alert = await this.repository.create(input, txClient);

      const startedAt = new Date(alert.startedAt);

      const defaultWindowFrom = new Date(
        startedAt.getTime() - 15 * 60 * 1000,
      );

      await this.investigationRepository.create(
        {
          alertId: alert.id,
          defaultWindowFrom: defaultWindowFrom.toISOString(),
        },
        txClient,
      );

      return alert;
    };

    if (client) {
      return work(client);
    }

    return this.transaction(work);
  }

  async findAll(applicationId?: string): Promise<Alert[]> {
    return this.repository.findAll(applicationId);
  }

  async findById(id: string): Promise<Alert> {
    const alert = await this.repository.findById(id);

    if (!alert) {
      throw new AlertNotFoundError();
    }

    return alert;
  }

  async findActiveByRuleId(
    id: string,
    client?: LifecycleClient,
  ): Promise<Alert | null> {
    return this.repository.findActiveByRuleId(id, client);
  }

  async findActive(): Promise<Alert[]> {
    return this.repository.findActive();
  }

  async updateStatus(id: string, status: AlertStatus): Promise<Alert> {
    if (!["firing", "acknowledged", "resolved"].includes(status)) {
      throw new AlertTransitionError(400, "Unsupported alert status.");
    }
    if (status === "resolved") {
      return this.resolve(id);
    }

    return this.transaction(async (client) => {
      const alert = await this.repository.findByIdForUpdate(id, client);
      if (!alert) throw new NotFoundError("Alert not found.");
      if (alert.status === status) return alert;
      if (alert.status !== "firing" || status !== "acknowledged") {
        throw new AlertTransitionError(
          409,
          "Alert status has changed; refresh before continuing.",
        );
      }
      const updatedAlert = await this.repository.updateStatus(
        id,
        status,
        client,
      );
      if (!updatedAlert)
        throw new AlertTransitionError(
          409,
          "Alert status has changed; refresh before continuing.",
        );
      return updatedAlert;
    });
  }

  async resolve(
    id: string,
    recoveryWindowMinutes: number = DEFAULT_RECOVERY_WINDOW_MINUTES,
  ): Promise<Alert> {
    if (!Number.isFinite(recoveryWindowMinutes) || recoveryWindowMinutes < 0) {
      throw new AlertTransitionError(400, "Invalid recovery window.");
    }
    return this.transaction(async (client) => {
      // Acquire FOR UPDATE lock at transaction start to prevent lost updates
      const alert = await this.repository.findByIdForUpdate(id, client);
      if (!alert) throw new NotFoundError("Alert not found.");
      if (
        !["firing", "acknowledged", "resolved"].includes(alert.status)
      ) {
        throw new AlertTransitionError(
          409,
          "Alert has an unsupported lifecycle state.",
        );
      }
      if (alert.status !== "resolved") {
        await this.repository.updateStatus(id, "resolved", client);
      }
      // Re-read after update to get fresh resolvedAt timestamp
      const resolvedAlert = await this.repository.findById(id, client);
      if (!resolvedAlert?.resolvedAt)
        throw new Error("Resolved alert is missing resolvedAt timestamp.");
      await this.investigationService.finalizeForAlert(
        id,
        resolvedAlert.resolvedAt,
        recoveryWindowMinutes,
        client,
      );
      return resolvedAlert;
    });
  }
}
