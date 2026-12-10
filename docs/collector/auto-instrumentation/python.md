# Python Auto-Instrumentation

Zero-configuration telemetry for Python applications using `opentelemetry-instrument` and auto-instrumentation.

## Prerequisites

- Python 3.8 or later
- pip
- Access to an OpenTelemetry Collector endpoint (gRPC: 4317 or HTTP: 4318)
- Ingest key from the `investigation-engine-ingest-key` Kubernetes Secret

## Install

```bash
pip install opentelemetry-distro opentelemetry-exporter-otlp-proto-http opentelemetry-instrumentation-http opentelemetry-instrumentation-requests opentelemetry-instrumentation-flask
```

Or using requirements.txt:

```text
opentelemetry-distro
opentelemetry-exporter-otlp-proto-http
opentelemetry-instrumentation-http
opentelemetry-instrumentation-requests
opentelemetry-instrumentation-flask
```

Then install:

```bash
pip install -r requirements.txt
```

## Configure

Set environment variables and run your application with the `opentelemetry-instrument` command:

```bash
export OTEL_PYTHON_DISTRO=opentelemetry-distro
export OTEL_EXPORTER_OTLP_ENDPOINT=http://localhost:4318/v1/traces
export OTEL_EXPORTER_OTLP_HEADERS="Authorization=Bearer <ingest-key>"
export OTEL_RESOURCE_ATTRIBUTES="service.name=my-python-app,deployment.environment=production"
export OTEL_TRACES_SAMPLER=parentbased_always_on

opentelemetry-instrument python your-app.py
```

### Docker Example

```dockerfile
FROM python:3.11-slim

WORKDIR /app
COPY requirements.txt .
RUN pip install -r requirements.txt
COPY . .

ENV OTEL_EXPORTER_OTLP_ENDPOINT=http://collector:4318/v1/traces
ENV OTEL_EXPORTER_OTLP_HEADERS="Authorization=Bearer <ingest-key>"
ENV OTEL_RESOURCE_ATTRIBUTES="service.name=my-python-app,deployment.environment=production"

CMD ["opentelemetry-instrument", "python", "your-app.py"]
```

### Kubernetes Example

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: my-python-app
spec:
  template:
    spec:
      containers:
        - name: app
          image: my-python-app:latest
          command: ["opentelemetry-instrument", "python", "your-app.py"]
          env:
            - name: OTEL_EXPORTER_OTLP_ENDPOINT
              value: "http://otel-collector:4318/v1/traces"
            - name: OTEL_EXPORTER_OTLP_HEADERS
              value: "Authorization=Bearer <ingest-key>"
            - name: OTEL_RESOURCE_ATTRIBUTES
              value: "service.name=my-python-app,deployment.environment=production"
```

### Programmatic Configuration

Alternatively, configure tracing in your Python code:

```python
# tracing.py
from opentelemetry import trace
from opentelemetry.exporter.otlp.proto.http.trace_exporter import OTLPSpanExporter
from opentelemetry.sdk.trace import TracerProvider
from opentelemetry.sdk.trace.export import BatchSpanProcessor
from opentelemetry.sdk.resources import Resource
import os

resource = Resource.create({
    "service.name": os.getenv("OTEL_SERVICE_NAME", "my-python-app"),
    "deployment.environment": os.getenv("DEPLOYMENT_ENVIRONMENT", "production"),
})

provider = TracerProvider(resource=resource)
exporter = OTLPSpanExporter(
    endpoint=os.getenv("OTEL_EXPORTER_OTLP_ENDPOINT", "http://localhost:4318/v1/traces"),
    headers={"Authorization": f"Bearer {os.getenv('OTEL_INGEST_KEY', '<ingest-key>')}"},
)
provider.add_span_processor(BatchSpanProcessor(exporter))
trace.set_tracer_provider(provider)
```

## Verify

1. Start your Python application with `opentelemetry-instrument`.
2. Make HTTP requests to your application to generate traces.
3. Check the Investigation Engine dashboard for traces and metrics.
4. Look for spans with `service.name` matching your `OTEL_RESOURCE_ATTRIBUTES`.

## Troubleshooting

| Symptom | Cause | Fix |
|---------|-------|-----|
| No telemetry appearing | Wrong endpoint | Verify `OTEL_EXPORTER_OTLP_ENDPOINT` points to Collector HTTP (4318) |
| 401 Unauthorized | Invalid ingest key | Verify `OTEL_EXPORTER_OTLP_HEADERS` contains valid Bearer token |
| `opentelemetry-instrument` not found | Distro not installed | Run `pip install opentelemetry-distro` |
| Flask routes not traced | Missing instrumentation | Install `opentelemetry-instrumentation-flask` |
