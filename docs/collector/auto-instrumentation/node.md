# Node.js Auto-Instrumentation

Zero-configuration telemetry for Node.js applications using `@opentelemetry/node` and auto-instrumentations.

## Prerequisites

- Node.js 16 or later
- Access to an OpenTelemetry Collector endpoint (gRPC: 4317 or HTTP: 4318)
- Ingest key from the `investigation-engine-ingest-key` Kubernetes Secret

## Install

```bash
npm install @opentelemetry/node @opentelemetry/sdk-node @opentelemetry/exporter-trace-otlp-http @opentelemetry/instrumentation-http @opentelemetry/instrumentation-express
```

Or using Yarn:

```bash
yarn add @opentelemetry/node @opentelemetry/sdk-node @opentelemetry/exporter-trace-otlp-http @opentelemetry/instrumentation-http @opentelemetry/instrumentation-express
```

## Configure

Create a `tracing.js` initialization file in your project root:

```javascript
// tracing.js
const { NodeSDK } = require('@opentelemetry/sdk-node');
const { getNodeAutoInstrumentations } = require('@opentelemetry/node');
const { OTLPTraceExporter } = require('@opentelemetry/exporter-trace-otlp-http');

const sdk = new NodeSDK({
  traceExporter: new OTLPTraceExporter({
    url: process.env.OTEL_EXPORTER_OTLP_ENDPOINT || 'http://localhost:4318/v1/traces',
    headers: {
      Authorization: `Bearer ${process.env.OTEL_INGEST_KEY || '<ingest-key>'}`,
    },
  }),
  instrumentations: [getNodeAutoInstrumentations()],
  serviceName: process.env.OTEL_SERVICE_NAME || 'my-node-app',
});

sdk.start();
```

Set environment variables:

```bash
export OTEL_EXPORTER_OTLP_ENDPOINT=http://localhost:4318/v1/traces
export OTEL_INGEST_KEY=<ingest-key>
export OTEL_RESOURCE_ATTRIBUTES="service.name=my-node-app,deployment.environment=production"
export OTEL_TRACES_SAMPLER=parentbased_always_on
```

Require the tracing file before your application starts:

```bash
node -r ./tracing.js your-app.js
```

Or at the top of your application entry point:

```javascript
// your-app.js
require('./tracing');
// ... rest of your app
```

### Docker Example

```dockerfile
FROM node:18-slim

WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .

ENV OTEL_EXPORTER_OTLP_ENDPOINT=http://collector:4318/v1/traces
ENV OTEL_INGEST_KEY=<ingest-key>
ENV OTEL_RESOURCE_ATTRIBUTES="service.name=my-node-app,deployment.environment=production"

CMD ["node", "-r", "./tracing.js", "app.js"]
```

### Kubernetes Example

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: my-node-app
spec:
  template:
    spec:
      containers:
        - name: app
          image: my-node-app:latest
          command: ["node", "-r", "./tracing.js", "app.js"]
          env:
            - name: OTEL_EXPORTER_OTLP_ENDPOINT
              value: "http://otel-collector:4318/v1/traces"
            - name: OTEL_INGEST_KEY
              valueFrom:
                secretKeyRef:
                  name: investigation-engine-ingest-key
                  key: key
            - name: OTEL_RESOURCE_ATTRIBUTES
              value: "service.name=my-node-app,deployment.environment=production"
```

## Verify

1. Start your Node.js application with tracing initialized.
2. Send HTTP requests to your application endpoints.
3. Check the Investigation Engine dashboard for traces and metrics.
4. Look for spans with `service.name` matching your `OTEL_RESOURCE_ATTRIBUTES`.

## Troubleshooting

| Symptom | Cause | Fix |
|---------|-------|-----|
| No telemetry appearing | Wrong endpoint | Verify `OTEL_EXPORTER_OTLP_ENDPOINT` points to Collector HTTP (4318) |
| 401 Unauthorized | Invalid ingest key | Verify `OTEL_INGEST_KEY` or `OTEL_EXPORTER_OTLP_HEADERS` contains valid Bearer token |
| Auto-instrumentation not working | Missing require | Ensure `-r ./tracing.js` is used or `require('./tracing')` is at app entry |
| Express routes not traced | Missing instrumentation | Install `@opentelemetry/instrumentation-express` |
