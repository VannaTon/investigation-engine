# Java Auto-Instrumentation

Zero-configuration telemetry for Java applications using the OpenTelemetry Java agent.

## Prerequisites

- Java 8 or later
- Access to an OpenTelemetry Collector endpoint (gRPC: 4317 or HTTP: 4318)
- Ingest key from the `investigation-engine-ingest-key` Kubernetes Secret

## Install

1. Download the OpenTelemetry Java agent jar:

```bash
curl -L -o otel-javaagent.jar \
  https://github.com/open-telemetry/opentelemetry-java-instrumentation/releases/latest/download/opentelemetry-javaagent.jar
```

2. Place the jar alongside your application jar or in a shared directory.

## Configure

Set the following environment variables when starting your Java application:

```bash
export OTEL_AGENT_JAVA=/path/to/otel-javaagent.jar
export OTEL_EXPORTER_OTLP_ENDPOINT=http://localhost:4318/v1/traces
export OTEL_EXPORTER_OTLP_HEADERS="Authorization=Bearer <ingest-key>"
export OTEL_RESOURCE_ATTRIBUTES="service.name=my-java-app,deployment.environment=production"
export OTEL_TRACES_SAMPLER=parentbased_always_on
export OTEL_TRACES_SAMPLER_ARG=1.0
```

Start your application with the javaagent:

```bash
java -javaagent:/path/to/otel-javaagent.jar -jar your-app.jar
```

### Docker Example

```dockerfile
FROM openjdk:17-jre-slim

COPY otel-javaagent.jar /opt/otel/
COPY your-app.jar /app/

ENV OTEL_AGENT_JAVA=/opt/otel/otel-javaagent.jar
ENV OTEL_EXPORTER_OTLP_ENDPOINT=http://collector:4318/v1/traces
ENV OTEL_EXPORTER_OTLP_HEADERS="Authorization=Bearer <ingest-key>"
ENV OTEL_RESOURCE_ATTRIBUTES="service.name=my-java-app,deployment.environment=production"

ENTRYPOINT ["java", "-javaagent:/opt/otel/otel-javaagent.jar", "-jar", "/app/your-app.jar"]
```

### Kubernetes Example

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: my-java-app
spec:
  template:
    spec:
      containers:
        - name: app
          image: my-java-app:latest
          env:
            - name: OTEL_AGENT_JAVA
              value: "/opt/otel/otel-javaagent.jar"
            - name: OTEL_EXPORTER_OTLP_ENDPOINT
              value: "http://otel-collector:4318/v1/traces"
            - name: OTEL_EXPORTER_OTLP_HEADERS
              value: "Authorization=Bearer <ingest-key>"
            - name: OTEL_RESOURCE_ATTRIBUTES
              value: "service.name=my-java-app,deployment.environment=production"
          volumeMounts:
            - name: otel-agent
              mountPath: /opt/otel
      volumes:
        - name: otel-agent
          hostPath:
            path: /opt/otel
```

## Verify

1. Start your Java application with the javaagent.
2. Send requests to your application to generate telemetry.
3. Check the Investigation Engine dashboard for traces and metrics.
4. Look for spans with `service.name` matching your `OTEL_RESOURCE_ATTRIBUTES`.

## Troubleshooting

| Symptom | Cause | Fix |
|---------|-------|-----|
| No telemetry appearing | Wrong endpoint | Verify `OTEL_EXPORTER_OTLP_ENDPOINT` points to Collector HTTP (4318) or gRPC (4317) |
| 401 Unauthorized | Invalid ingest key | Verify `OTEL_EXPORTER_OTLP_HEADERS` contains a valid Bearer token |
| Java agent not loading | Wrong jar path | Verify `OTEL_AGENT_JAVA` path and `-javaagent` flag |
| Slow application startup | Agent overhead | Use `OTEL_TRACES_SAMPLER=traceidratio` with `OTEL_TRACES_SAMPLER_ARG=0.1` |
