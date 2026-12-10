# Collector Quickstart

Zero-friction local development setup for the OpenTelemetry Collector with the Investigation Engine.

**Target: 5 minutes from clone to traces in the UI.**

## Prerequisites

- Docker & Docker Compose
- Helm (optional, for Helm install)
- `curl` for verification

## Files

| File | Purpose |
|------|---------|
| `.env.example` | Environment variable template — copy to `.env` and customize |
| `docker-compose.collector.yml` | Collector + Investigation Engine + ClickHouse + PostgreSQL + Redis |
| `scripts/generate-collector-config.sh` | Interactive values.yaml generator |
| `examples/sample-app/` | Node.js Express app with OTel auto-instrumentation |
| `backend/helm/otel-collector/` | Helm chart (from issues #73-#78) |

## Quickstart

### Step 0: Set up environment variables

```bash
cp .env.example .env
```

Edit `.env` and customize passwords and the ingest key as needed. `.env` is gitignored — never commit it.

### Step 1: Start infrastructure

```bash
docker-compose -f docker-compose.collector.yml up -d
```

Wait for all services to be healthy (about 60-90 seconds):

```bash
docker-compose -f docker-compose.collector.yml ps
```

### Step 2: Generate Collector config

```bash
./scripts/generate-collector-config.sh
```

You'll be prompted for:
- **Ingest key** — from the `investigation-engine-ingest-key` Kubernetes Secret (or any value for local dev)
- **Collector endpoint** — local gRPC/HTTP or custom
- **Language** — Java, Node.js, Python, or Go
- **Service name** — your application name
- **Deployment environment** — development/staging/production

This writes `values.yaml` in the current directory.

### Step 3: Install Collector (Helm)

```bash
helm install collector ./backend/helm/otel-collector -f values.yaml
```

Or, if you're using Docker Compose only, the Collector is already running from Step 1.

### Step 4: Run the sample app

```bash
cd examples/sample-app
npm install
OTEL_EXPORTER_OTLP_ENDPOINT=http://localhost:4318/v1/traces \
  OTEL_INGEST_KEY=<your-ingest-key> \
  OTEL_SERVICE_NAME=sample-app \
  npm start
```

### Step 5: Generate traffic

```bash
curl http://localhost:3001/api/hello
curl http://localhost:3001/api/error
curl http://localhost:3001/api/slow
```

### Step 6: Verify traces in Investigation Engine

Open http://localhost:3000 in your browser and navigate to the Investigations page. You should see traces from `sample-app` within 30-60 seconds.

## Alternative: Docker Compose Only (No Helm)

If you don't have Helm, the `docker-compose.collector.yml` already runs the Collector with an inline `collector-config.yaml`. Create that file:

```yaml
receivers:
  otlp:
    protocols:
      grpc:
        endpoint: 0.0.0.0:4317
      http:
        endpoint: 0.0.0.0:4318
processors:
  memory_limiter:
    check_interval: 1s
    limit_mib: 512
    spike_limit_mib: 128
  batch:
    timeout: 10s
    send_batch_size: 1024
    send_batch_max_size: 2048
exporters:
  otlphttp:
    endpoint: http://investigation-engine-api:3000/v1/otlp
    headers:
      Authorization: Bearer <ingest-key>
    compression: gzip
service:
  pipelines:
    traces:
      receivers: [otlp]
      processors: [memory_limiter, batch]
      exporters: [otlphttp]
```

Then restart the Collector:

```bash
docker-compose -f docker-compose.collector.yml restart otel-collector
```

## Cleanup

```bash
docker-compose -f docker-compose.collector.yml down -v
```

## Troubleshooting

| Symptom | Cause | Fix |
|---------|-------|-----|
| Collector not starting | Bad config | Check `docker logs observability-collector` |
| No traces appearing | Wrong endpoint | Verify `OTEL_EXPORTER_OTLP_ENDPOINT=http://localhost:4318/v1/traces` |
| 401 Unauthorized | Invalid ingest key | Verify `OTEL_INGEST_KEY` matches your secret |
| Investigation Engine not reachable | Service not ready | Wait 60-90s for all containers to start |
