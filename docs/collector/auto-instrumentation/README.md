# Auto-Instrumentation Guide

Zero-configuration telemetry collection for Java, Node.js, Python, and Go applications
using the OpenTelemetry Collector.

## Language Guides

| Language | Guide |
|----------|-------|
| Java | [java.md](./java.md) |
| Node.js | [node.md](./node.md) |
| Python | [python.md](./python.md) |
| Go | [go.md](./go.md) |

## Collector Endpoints

| Protocol | Endpoint | Port |
|----------|----------|------|
| gRPC | `localhost:4317` | 4317 |
| HTTP | `localhost:4318` | 4318 |

For production deployments, use the Helm chart values:
- Host: `investigation-engine-api` (from `values.yaml investigationEngine.host`)
- Port: `3000` (from `values.yaml investigationEngine.port`)
- OTLP path: `/v1/otlp` (from `values.yaml investigationEngine.otlpPath`)

## Common Environment Variables

| Variable | Description | Example |
|----------|-------------|---------|
| `OTEL_EXPORTER_OTLP_ENDPOINT` | Collector OTLP endpoint | `http://localhost:4318/v1/traces` |
| `OTEL_EXPORTER_OTLP_HEADERS` | Auth headers | `Authorization=Bearer <ingest-key>` |
| `OTEL_RESOURCE_ATTRIBUTES` | Service metadata | `service.name=my-app,deployment.environment=production` |
| `OTEL_TRACES_SAMPLER` | Sampling strategy | `parentbased_always_on` |
| `OTEL_TRACES_SAMPLER_ARG` | Sampling ratio | `1.0` |

## Ingest Key

The ingest key is stored as a Kubernetes Secret (`investigation-engine-ingest-key` / key `key`)
created by the Helm chart (see [Issue #77](https://github.com/VannaTon/investigation-engine/issues/77)).

Replace `<ingest-key>` with your actual key value in all examples.
