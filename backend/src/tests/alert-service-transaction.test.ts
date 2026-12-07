import assert from "node:assert/strict";
import test from "node:test";
import type { PoolClient } from "pg";
import { AlertService } from "../services/alert.service.js";
import type { AlertRepository } from "../repository/alert.repository.js";
import type { AlertInvestigationRepository } from "../repository/alert-investigation.repository.js";
import type { Alert } from "../types/alert.js";

function alertRepositoryWith(createCalls: string[]): AlertRepository {
  return {
    create: async (input: { ruleId: string; applicationId: string; title: string; message: string; startedAt: string }, client?: PoolClient) => {
      createCalls.push("alert");
      return {
        id: "alert-1",
        applicationId: input.applicationId,
        ruleId: input.ruleId,
        status: "firing",
        title: input.title,
        message: input.message,
        startedAt: input.startedAt,
        createdAt: "2026-08-15T06:10:12.778Z",
        updatedAt: "2026-08-15T06:10:12.778Z",
      } as unknown as Alert;
    },
    findAll: async () => [],
    findById: async () => null,
    findByIdForUpdate: async () => null,
    updateStatus: async () => null,
    findActiveByRuleId: async () => null,
    findActive: async () => [],
  } as unknown as AlertRepository;
}

function investigationRepositoryWith(createCalls: string[]): AlertInvestigationRepository {
  return {
    create: async (input: { alertId: string; defaultWindowFrom: string }, client?: PoolClient) => {
      createCalls.push("investigation");
      return {
        id: "investigation-1",
        alertId: input.alertId,
        defaultWindowFrom: input.defaultWindowFrom,
        defaultWindowTo: null,
        windowFrom: null,
        windowTo: null,
        editedAt: null,
        finalizedAt: null,
        createdAt: "2026-08-15T06:10:12.778Z",
        updatedAt: "2026-08-15T06:10:12.778Z",
      };
    },
    findByAlertId: async () => null,
    updateWindow: async () => ({} as any),
    finalize: async () => ({} as any),
  } as unknown as AlertInvestigationRepository;
}

test("AlertService.create wraps alert + investigation creation in a transaction", async () => {
  const createCalls: string[] = [];
  const transactionCalls: string[] = [];
  const transaction = async <T>(work: (client: PoolClient) => Promise<T>): Promise<T> => {
    transactionCalls.push("begin");
    const result = await work({} as unknown as PoolClient);
    transactionCalls.push("commit");
    return result;
  };

  const alerts = alertRepositoryWith(createCalls);
  const investigations = investigationRepositoryWith(createCalls);
  const finalizer = { finalizeForAlert: async () => {} } as never;
  const service = new AlertService(alerts, investigations, finalizer, transaction);

  const alert = await service.create({
    ruleId: "rule-1",
    applicationId: "app-1",
    title: "High CPU",
    message: "cpu_usage exceeded threshold",
    startedAt: "2026-08-15T06:10:12.778Z",
  });

  assert.equal(alert.id, "alert-1");
  assert.deepEqual(createCalls, ["alert", "investigation"]);
  assert.deepEqual(transactionCalls, ["begin", "commit"]);
});

test("AlertService.create rolls back investigation if alert creation fails", async () => {
  const createCalls: string[] = [];
  const failingAlerts = {
    create: async () => {
      createCalls.push("alert");
      throw new Error("database write failed");
    },
  } as unknown as AlertRepository;
  const investigations = investigationRepositoryWith(createCalls);
  const finalizer = { finalizeForAlert: async () => {} } as never;
  let rolledBack = false;
  const transaction = async <T>(work: (client: PoolClient) => Promise<T>): Promise<T> => {
    try {
      return await work({} as unknown as PoolClient);
    } catch {
      rolledBack = true;
      throw new Error("rolled back");
    }
  };

  const service = new AlertService(failingAlerts, investigations, finalizer, transaction);

  await assert.rejects(service.create({
    ruleId: "rule-1",
    applicationId: "app-1",
    title: "High CPU",
    message: "cpu_usage exceeded threshold",
    startedAt: "2026-08-15T06:10:12.778Z",
  }), /rolled back/);

  // Investigation should not have been created since alert creation failed
  assert.deepEqual(createCalls, ["alert"]);
  assert.equal(rolledBack, true);
});

test("AlertService.resolve uses findByIdForUpdate for atomic lock acquisition", async () => {
  const findByIdForUpdateCalls: string[] = [];
  const findByIdCalls: string[] = [];
  const updateStatusCalls: string[] = [];
  const finalizeCalls: string[] = [];

  const alerts = {
    findByIdForUpdate: async (id: string) => {
      findByIdForUpdateCalls.push(id);
      return {
        id: "alert-1",
        applicationId: "app-1",
        ruleId: "rule-1",
        status: "firing",
        title: "High CPU",
        message: "cpu_usage exceeded threshold",
        startedAt: "2026-08-15T06:10:12.778Z",
        resolvedAt: null,
      } as unknown as Alert;
    },
    findById: async (id: string) => {
      findByIdCalls.push(id);
      return {
        id: "alert-1",
        applicationId: "app-1",
        ruleId: "rule-1",
        status: "resolved",
        title: "High CPU",
        message: "cpu_usage exceeded threshold",
        startedAt: "2026-08-15T06:10:12.778Z",
        resolvedAt: "2026-08-15T06:30:00.000Z",
      } as unknown as Alert;
    },
    updateStatus: async (id: string, status: string) => {
      updateStatusCalls.push(`${id}:${status}`);
      return {
        id: "alert-1",
        applicationId: "app-1",
        ruleId: "rule-1",
        status,
        title: "High CPU",
        message: "cpu_usage exceeded threshold",
        startedAt: "2026-08-15T06:10:12.778Z",
        resolvedAt: "2026-08-15T06:30:00.000Z",
      } as unknown as Alert;
    },
    findAll: async () => [],
    findActiveByRuleId: async () => null,
    findActive: async () => [],
  } as unknown as AlertRepository;

  const investigations = {
    finalize: async () => {
      finalizeCalls.push("finalize");
    },
    findByAlertId: async () => null,
    updateWindow: async () => ({} as any),
    create: async () => ({} as any),
  } as unknown as AlertInvestigationRepository;

  const transactionCalls: string[] = [];
  const transaction = async <T>(work: (client: PoolClient) => Promise<T>): Promise<T> => {
    transactionCalls.push("begin");
    const result = await work({} as unknown as PoolClient);
    transactionCalls.push("commit");
    return result;
  };

  const finalizer = { finalizeForAlert: async () => { finalizeCalls.push("finalize"); } } as never;
  const service = new AlertService(alerts, investigations, finalizer, transaction);

  const alert = await service.resolve("alert-1", 5);

  assert.equal(alert.status, "resolved");
  // findByIdForUpdate should be called first (FOR UPDATE lock)
  assert.deepEqual(findByIdForUpdateCalls, ["alert-1"]);
  // updateStatus should be called since status was "firing"
  assert.deepEqual(updateStatusCalls, ["alert-1:resolved"]);
  // findById should be called after update to re-read fresh resolvedAt
  assert.deepEqual(findByIdCalls, ["alert-1"]);
  // finalizeForAlert should be called
  assert.deepEqual(finalizeCalls, ["finalize"]);
  // Transaction should begin and commit
  assert.deepEqual(transactionCalls, ["begin", "commit"]);
});

test("AlertService.resolve skips updateStatus when already resolved", async () => {
  const updateStatusCalls: string[] = [];

  const alerts = {
    findByIdForUpdate: async () => ({
      id: "alert-1",
      applicationId: "app-1",
      ruleId: "rule-1",
      status: "resolved",
      title: "High CPU",
      message: "cpu_usage exceeded threshold",
      startedAt: "2026-08-15T06:10:12.778Z",
      resolvedAt: "2026-08-15T06:30:00.000Z",
    } as unknown as Alert),
    findById: async () => ({
      id: "alert-1",
      applicationId: "app-1",
      ruleId: "rule-1",
      status: "resolved",
      title: "High CPU",
      message: "cpu_usage exceeded threshold",
      startedAt: "2026-08-15T06:10:12.778Z",
      resolvedAt: "2026-08-15T06:30:00.000Z",
    } as unknown as Alert),
    updateStatus: async () => {
      updateStatusCalls.push("called");
      return {} as any;
    },
    findAll: async () => [],
    findActiveByRuleId: async () => null,
    findActive: async () => [],
  } as unknown as AlertRepository;

  const investigations = {
    finalize: async () => {},
    findByAlertId: async () => null,
    updateWindow: async () => ({} as any),
    create: async () => ({} as any),
  } as unknown as AlertInvestigationRepository;

  const transaction = async <T>(work: (client: PoolClient) => Promise<T>): Promise<T> => {
    return await work({} as unknown as PoolClient);
  };

  const finalizer = { finalizeForAlert: async () => {} } as never;
  const service = new AlertService(alerts, investigations, finalizer, transaction);

  const alert = await service.resolve("alert-1", 5);

  assert.equal(alert.status, "resolved");
  // updateStatus should NOT be called since alert was already resolved
  assert.deepEqual(updateStatusCalls, []);
});

test("AlertService.resolve rejects unsupported status with 409", async () => {
  const alerts = {
    findByIdForUpdate: async () => ({
      id: "alert-1",
      applicationId: "app-1",
      ruleId: "rule-1",
      status: "archived",
      title: "High CPU",
      message: "cpu_usage exceeded threshold",
      startedAt: "2026-08-15T06:10:12.778Z",
      resolvedAt: null,
    } as unknown as Alert),
    findById: async () => null,
    updateStatus: async () => null,
    findAll: async () => [],
    findActiveByRuleId: async () => null,
    findActive: async () => [],
  } as unknown as AlertRepository;

  const investigations = {
    finalize: async () => {},
    findByAlertId: async () => null,
    updateWindow: async () => ({} as any),
    create: async () => ({} as any),
  } as unknown as AlertInvestigationRepository;

  const transaction = async <T>(work: (client: PoolClient) => Promise<T>): Promise<T> => {
    return await work({} as unknown as PoolClient);
  };

  const finalizer = { finalizeForAlert: async () => {} } as never;
  const service = new AlertService(alerts, investigations, finalizer, transaction);

  await assert.rejects(service.resolve("alert-1", 5), /unsupported lifecycle state/);
});
