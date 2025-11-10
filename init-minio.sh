#!/bin/sh
# MinIO Initialization Script
# This script creates the bucket and sets the appropriate policies

set -e

echo "Starting MinIO initialization..."
echo "MINIO_ROOT_USER: ${MINIO_ROOT_USER}"
echo "MINIO_BUCKET_NAME: ${MINIO_BUCKET_NAME}"

# Wait for MinIO to be ready
echo "Waiting for MinIO to be ready..."
MAX_ATTEMPTS=30
ATTEMPT=0

until mc alias set myminio http://minio:9000 ${MINIO_ROOT_USER} ${MINIO_ROOT_PASSWORD} 2>/dev/null; do
  ATTEMPT=$((ATTEMPT + 1))
  if [ $ATTEMPT -ge $MAX_ATTEMPTS ]; then
    echo "ERROR: MinIO did not become ready in time"
    exit 1
  fi
  echo "Waiting for MinIO to start... (attempt $ATTEMPT/$MAX_ATTEMPTS)"
  sleep 3
done

echo "[OK] MinIO is ready and alias configured"

# Verify alias
echo "Verifying MinIO connection..."
mc admin info myminio || {
  echo "ERROR: Cannot connect to MinIO server"
  exit 1
}

# Create the bucket if it doesn't exist
echo "Checking if bucket exists..."
if mc ls myminio/${MINIO_BUCKET_NAME} > /dev/null 2>&1; then
  echo "[OK] Bucket '${MINIO_BUCKET_NAME}' already exists"
else
  echo "Creating bucket '${MINIO_BUCKET_NAME}'..."
  mc mb myminio/${MINIO_BUCKET_NAME}
  echo "[OK] Bucket '${MINIO_BUCKET_NAME}' created successfully"
fi

# Set anonymous download policy for public read access
echo "Setting bucket policy to public read..."
mc anonymous set download myminio/${MINIO_BUCKET_NAME}
echo "[OK] Bucket policy set to public download"

# Create assets directory inside the bucket
echo "Creating assets directory in bucket..."
echo "" | mc pipe myminio/${MINIO_BUCKET_NAME}/assets/.keep
echo "[OK] Assets directory created"

# Verify the policy
echo "Verifying bucket policy..."
mc anonymous get myminio/${MINIO_BUCKET_NAME}

echo ""
echo "========================================="
echo "MinIO initialization completed successfully!"
echo "Bucket: ${MINIO_BUCKET_NAME}"
echo "Assets directory: ${MINIO_BUCKET_NAME}/assets/"
echo "Policy: Public Read (download)"
echo "========================================="
