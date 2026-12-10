# Go Auto-Instrumentation

Zero-configuration telemetry for Go applications using `otelgo` with build tags or programmatic instrumentation.

> **Note:** Go auto-instrumentation is more limited than Java/Node.js/Python because Go does not have a runtime agent. Instrumentation must be added at build time or programmatically.

## Prerequisites

- Go 1.21 or later
- Access to an OpenTelemetry Collector endpoint (gRPC: 4317 or HTTP: 4318)
- Ingest key from the `investigation-engine-ingest-key` Kubernetes Secret

## Install

```bash
go get go.opentelemetry.io/otel
go get go.opentelemetry.io/otel/exporters/otlp/otlptrace/otlptracehttp
go get go.opentelemetry.io/otel/sdk/trace
go get go.opentelemetry.io/otel/sdk/resource
```

## Configure

Create a `tracing.go` file in your project:

```go
// tracing.go
package main

import (
    "context"
    "fmt"
    "log"
    "os"

    "go.opentelemetry.io/otel"
    "go.opentelemetry.io/otel/exporters/otlp/otlptrace/otlptracehttp"
    "go.opentelemetry.io/otel/sdk/resource"
    sdktrace "go.opentelemetry.io/otel/sdk/trace"
    semconv "go.opentelemetry.io/otel/semconv/v1.24.0"
)

func initTracer() func() {
    ctx := context.Background()

    endpoint := os.Getenv("OTEL_EXPORTER_OTLP_ENDPOINT")
    if endpoint == "" {
        endpoint = "http://localhost:4318/v1/traces"
    }

    ingestKey := os.Getenv("OTEL_INGEST_KEY")
    if ingestKey == "" {
        ingestKey = "<ingest-key>"
    }

    exp, err := otlptracehttp.New(ctx,
        otlptracehttp.WithEndpoint(endpoint),
        otlptracehttp.WithHeaders(map[string]string{
            "Authorization": fmt.Sprintf("Bearer %s", ingestKey),
        }),
    )
    if err != nil {
        log.Fatalf("failed to create exporter: %v", err)
    }

    res, err := resource.New(ctx,
        resource.WithAttributes(
            semconv.ServiceNameKey.String(os.Getenv("OTEL_SERVICE_NAME")),
            semconv.DeploymentEnvironmentKey.String(os.Getenv("DEPLOYMENT_ENVIRONMENT")),
        ),
    )
    if err != nil {
        log.Fatalf("failed to create resource: %v", err)
    }

    tp := sdktrace.NewTracerProvider(
        sdktrace.WithBatcher(exp),
        sdktrace.WithResource(res),
        sdktrace.WithSampler(sdktrace.ParentBased(sdktrace.TraceIDRatioBased(1.0))),
    )
    otel.SetTracerProvider(tp)

    return func() {
        if err := tp.Shutdown(ctx); err != nil {
            log.Printf("error shutting down tracer provider: %v", err)
        }
    }
}
```

Set environment variables:

```bash
export OTEL_EXPORTER_OTLP_ENDPOINT=http://localhost:4318/v1/traces
export OTEL_INGEST_KEY=<ingest-key>
export OTEL_SERVICE_NAME=my-go-app
export DEPLOYMENT_ENVIRONMENT=production
```

Call `initTracer()` at the start of your `main()`:

```go
// main.go
package main

import (
    "log"
    "net/http"
)

func main() {
    shutdown := initTracer()
    defer shutdown()

    http.HandleFunc("/", func(w http.ResponseWriter, r *http.Request) {
        w.Write([]byte("Hello, World!"))
    })

    log.Fatal(http.ListenAndServe(":8080", nil))
}
```

Build and run:

```bash
go build -o my-app .
./my-app
```

### Docker Example

```dockerfile
FROM golang:1.21-alpine AS builder
WORKDIR /app
COPY go.mod go.sum ./
RUN go mod download
COPY . .
RUN go build -o my-app .

FROM alpine:latest
RUN apk --no-cache add ca-certificates
WORKDIR /root/
COPY --from=builder /app/my-app .

ENV OTEL_EXPORTER_OTLP_ENDPOINT=http://collector:4318/v1/traces
ENV OTEL_INGEST_KEY=<ingest-key>
ENV OTEL_SERVICE_NAME=my-go-app
ENV DEPLOYMENT_ENVIRONMENT=production

CMD ["./my-app"]
```

### Kubernetes Example

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: my-go-app
spec:
  template:
    spec:
      containers:
        - name: app
          image: my-go-app:latest
          env:
            - name: OTEL_EXPORTER_OTLP_ENDPOINT
              value: "http://otel-collector:4318/v1/traces"
            - name: OTEL_INGEST_KEY
              valueFrom:
                secretKeyRef:
                  name: investigation-engine-ingest-key
                  key: key
            - name: OTEL_SERVICE_NAME
              value: "my-go-app"
            - name: DEPLOYMENT_ENVIRONMENT
              value: "production"
```

## Verify

1. Build and run your Go application with tracing initialized.
2. Send HTTP requests to your application endpoints.
3. Check the Investigation Engine dashboard for traces and metrics.
4. Look for spans with `service.name` matching your `OTEL_SERVICE_NAME`.

## Troubleshooting

| Symptom | Cause | Fix |
|---------|-------|-----|
| No telemetry appearing | Wrong endpoint | Verify `OTEL_EXPORTER_OTLP_ENDPOINT` points to Collector HTTP (4318) |
| 401 Unauthorized | Invalid ingest key | Verify `OTEL_INGEST_KEY` contains valid Bearer token |
| Go build fails | Missing dependencies | Run `go mod tidy` after adding OTel packages |
| Tracer not initialized | Missing initTracer call | Ensure `initTracer()` is called in `main()` |

## Limitations

Go does not support runtime auto-instrumentation like Java or Python. You must:
1. Add OpenTelemetry packages to your code
2. Initialize the tracer provider at application startup
3. Instrument HTTP handlers manually or use `otelhttp` middleware
