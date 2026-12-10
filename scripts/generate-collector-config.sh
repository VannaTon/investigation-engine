#!/usr/bin/env bash
set -euo pipefail

# generate-collector-config.sh
# Interactive config generator for the OpenTelemetry Collector Helm chart.
# Prompts for ingest key, endpoint, language, and output path,
# then writes a values.yaml file for `helm install`.

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
OUTPUT_PATH="${1:-./values.yaml}"

echo "=============================================="
echo " OpenTelemetry Collector Config Generator"
echo "=============================================="
echo ""

# --- Ingest Key ---
read -rp "Ingest key (from investigation-engine-ingest-key secret): " INGEST_KEY
while [[ -z "${INGEST_KEY}" ]]; do
  echo "Ingest key is required."
  read -rp "Ingest key: " INGEST_KEY
done

# --- Collector Endpoint ---
echo ""
echo "Collector endpoint options:"
echo "  1) Local gRPC:  localhost:4317 (default)"
echo "  2) Local HTTP:  localhost:4318"
echo "  3) Custom"
read -rp "Select option [1-3] (default 1): " ENDPOINT_CHOICE
ENDPOINT_CHOICE="${ENDPOINT_CHOICE:-1}"

case "${ENDPOINT_CHOICE}" in
  1)
    COLLECTOR_ENDPOINT="http://localhost:4318/v1/traces"
    ;;
  2)
    COLLECTOR_ENDPOINT="http://localhost:4318/v1/traces"
    ;;
  3)
    read -rp "Enter custom endpoint (e.g. http://collector:4318/v1/traces): " COLLECTOR_ENDPOINT
    while [[ -z "${COLLECTOR_ENDPOINT}" ]]; do
      echo "Endpoint is required."
      read -rp "Enter custom endpoint: " COLLECTOR_ENDPOINT
    done
    ;;
  *)
    COLLECTOR_ENDPOINT="http://localhost:4318/v1/traces"
    ;;
esac

# --- Language ---
echo ""
echo "Language for auto-instrumentation:"
echo "  1) Java"
echo "  2) Node.js (default)"
echo "  3) Python"
echo "  4) Go"
read -rp "Select option [1-4] (default 2): " LANGUAGE_CHOICE
LANGUAGE_CHOICE="${LANGUAGE_CHOICE:-2}"

case "${LANGUAGE_CHOICE}" in
  1) LANGUAGE="java" ;;
  3) LANGUAGE="python" ;;
  4) LANGUAGE="go" ;;
  *) LANGUAGE="nodejs" ;;
esac

# --- Service Name ---
read -rp "Service name (default: my-app): " SERVICE_NAME
SERVICE_NAME="${SERVICE_NAME:-my-app}"

# --- Deployment Environment ---
read -rp "Deployment environment (default: development): " DEPLOY_ENV
DEPLOY_ENV="${DEPLOY_ENV:-development}"

echo ""
echo "=============================================="
echo " Generating values.yaml..."
echo "=============================================="

cat > "${OUTPUT_PATH}" <<EOF
replicaCount: 1

image:
  repository: otel/opentelemetry-collector
  pullPolicy: IfNotPresent
  tag: "0.100.0"

imagePullSecrets: []
nameOverride: ""
fullnameOverride: ""

serviceAccount:
  create: true
  name: ""

service:
  type: ClusterIP
  port: 4317
  otlpHttpPort: 4318

receivers:
  otlp:
    protocols:
      grpc:
        endpoint: "0.0.0.0:4317"
      http:
        endpoint: "0.0.0.0:4318"

processors:
  memory_limiter:
    check_interval: 1s
    limit_mib: 512
    spike_limit_mib: 128
  k8sattributes:
    auth_type: serviceAccount
    passthrough: false
    filter:
      node: from_node
    pod_association:
      - type: uses_node
    extract:
      metadata:
        - k8s.pod.name
        - k8s.namespace.name
        - k8s.pod.uid
        - k8s.node.name
  batch:
    timeout: 10s
    send_batch_size: 1024
    send_batch_max_size: 2048

resources: {}

investigationEngine:
  host: "investigation-engine-api"
  port: 3000
  otlpPath: "/v1/otlp"
  ingestKey: "${INGEST_KEY}"
  ingestKeyRef:
    name: investigation-engine-ingest-key
    key: key
  createSecret: true

exporters:
  otlphttp:
    endpoint: "http://investigation-engine-api:3000/v1/otlp"
    headers:
      Authorization: "Bearer ${INGEST_KEY}"
    compression: gzip

autoscaling:
  enabled: false
  minReplicas: 1
  maxReplicas: 3
  targetCPUUtilizationPercentage: 80

podAnnotations: {}
podSecurityContext: {}
securityContext: {}
nodeSelector: {}
tolerations: []
affinity: {}
EOF

echo ""
echo "=============================================="
echo " values.yaml written to: ${OUTPUT_PATH}"
echo "=============================================="
echo ""
echo "Next steps:"
echo "  1. Review ${OUTPUT_PATH}"
echo "  2. helm install collector ./backend/helm/otel-collector -f ${OUTPUT_PATH}"
echo "  3. Run your instrumented application"
echo "  4. Verify traces in Investigation Engine UI at http://localhost:3000"
echo ""
