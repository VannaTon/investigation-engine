import { act } from "react";
import React from "react";
import assert from "node:assert/strict";
import test from "node:test";
import TestRenderer from "react-test-renderer";
import { createServer } from "vite";

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
globalThis.document = { title: "", body: { style: {} }, getElementById: () => null };

const vite = await createServer({
  root: process.cwd(),
  appType: "custom",
  logLevel: "silent",
  server: { middlewareMode: true },
});

test.after(async () => {
  await vite.close();
});

const { InvestigationsPage } = await vite.ssrLoadModule(
  "/src/pages/InvestigationsPage.tsx",
);
const { InvestigationPage } = await vite.ssrLoadModule(
  "/src/pages/InvestigationPage.tsx",
);
const { LiveOnlyPage } = await vite.ssrLoadModule("/src/App.tsx");
const { fixtureAlertListDataSource } = await vite.ssrLoadModule(
  "/src/data/fixtureAlertListDataSource.ts",
);
const {
  fixtureInvestigationDataSource,
  fixtureInvestigationNarrativeDataSource,
  defaultAlertId,
} = await vite.ssrLoadModule("/src/data/investigationDataSource.ts");

const renderedText = (renderer) => JSON.stringify(renderer.toJSON());

async function withRenderer(element, verify) {
  let renderer;
  await act(async () => {
    renderer = TestRenderer.create(element);
  });
  try {
    await verify(renderer);
  } finally {
    await act(async () => {
      await Promise.resolve();
      await Promise.resolve();
      renderer.unmount();
    });
  }
}

test("fixture mode InvestigationsPage renders without backend HTTP", async () => {
  await withRenderer(
    React.createElement(InvestigationsPage, {
      dataSource: fixtureAlertListDataSource,
      initialView: { status: "all", query: "" },
      onViewChange() {},
    }),
    async (renderer) => {
      const text = renderedText(renderer);
      assert.match(text, /Investigations/);
      assert.match(text, /Choose an alert/);
      assert.match(text, /0.*of.*0.*alerts/);
    },
  );
});

test("fixture mode InvestigationPage renders without backend HTTP", async () => {
  await withRenderer(
    React.createElement(InvestigationPage, {
      alertId: defaultAlertId,
      returnHref: "/investigations",
      dataSource: fixtureInvestigationDataSource,
      narrativeDataSource: fixtureInvestigationNarrativeDataSource,
      lifecycleDataSource: undefined,
      onOpenDefault() {},
    }),
    async (renderer) => {
      const text = renderedText(renderer);
      assert.match(text, /Investigation/);
      assert.match(text, /Where to start/);
    },
  );
});

test("LiveOnlyPage renders message for alert-rules in fixture mode", async () => {
  await withRenderer(
    React.createElement(LiveOnlyPage, { page: "alert-rules" }),
    async (renderer) => {
      const text = renderedText(renderer);
      assert.match(text, /Alert Rules.*require a live backend/);
      assert.match(text, /VITE_DATA_SOURCE=http/);
    },
  );
});

test("LiveOnlyPage renders message for applications in fixture mode", async () => {
  await withRenderer(
    React.createElement(LiveOnlyPage, { page: "applications" }),
    async (renderer) => {
      const text = renderedText(renderer);
      assert.match(text, /Applications.*require a live backend/);
      assert.match(text, /VITE_DATA_SOURCE=http/);
    },
  );
});
