#!/usr/bin/env bash
set -euo pipefail

echo "[LocalStack Init] Creating S3 bucket logitrack-inspection-manifests..."
awslocal s3 mb s3://logitrack-inspection-manifests || true

cat <<'EOF' > /tmp/initial-manifest.json
{
  "service": "LogiTrack Express",
  "environment": "localstack-aws-emulator",
  "region": "eu-west-1",
  "bucket": "logitrack-inspection-manifests",
  "seededAt": "2026-11-29T08:00:00Z",
  "packages": [
    { "id": "a7c3f8b2-4e11-4d8a-9c52-1b8e9a3d1001", "trackingCode": "LTK-4821-ES", "priority": "CRITICAL", "status": "IN_TRANSIT" },
    { "id": "b2d9e4a1-6c33-4a7b-8f12-2d9f4b5e2002", "trackingCode": "LTK-9034-ES", "priority": "STANDARD", "status": "INSPECTED" },
    { "id": "c8f1a7d3-9b55-4e2c-a314-3e7c1d6f3003", "trackingCode": "LTK-1150-ES", "priority": "CRITICAL", "status": "REJECTED" }
  ]
}
EOF

awslocal s3 cp /tmp/initial-manifest.json s3://logitrack-inspection-manifests/shifts/initial-manifest.json

echo "[LocalStack Init] Creating DynamoDB table LogiTrackPackages..."
awslocal dynamodb create-table \
  --table-name LogiTrackPackages \
  --attribute-definitions AttributeName=id,AttributeType=S \
  --key-schema AttributeName=id,KeyType=HASH \
  --billing-mode PAY_PER_REQUEST || true

awslocal dynamodb put-item \
  --table-name LogiTrackPackages \
  --item '{"id":{"S":"a7c3f8b2-4e11-4d8a-9c52-1b8e9a3d1001"},"trackingCode":{"S":"LTK-4821-ES"},"destinationHub":{"S":"MAD-COSLADA-HUB01"},"priority":{"S":"CRITICAL"},"status":{"S":"IN_TRANSIT"}}'

awslocal dynamodb put-item \
  --table-name LogiTrackPackages \
  --item '{"id":{"S":"b2d9e4a1-6c33-4a7b-8f12-2d9f4b5e2002"},"trackingCode":{"S":"LTK-9034-ES"},"destinationHub":{"S":"BCN-ZAL-PORT04"},"priority":{"S":"STANDARD"},"status":{"S":"INSPECTED"}}'

awslocal dynamodb put-item \
  --table-name LogiTrackPackages \
  --item '{"id":{"S":"c8f1a7d3-9b55-4e2c-a314-3e7c1d6f3003"},"trackingCode":{"S":"LTK-1150-ES"},"destinationHub":{"S":"VLC-RIBARROJA-02"},"priority":{"S":"CRITICAL"},"status":{"S":"REJECTED"}}'

echo "[LocalStack Init] AWS resources ready."
