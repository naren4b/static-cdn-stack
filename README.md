# Hosting Static Website 

Nginx webserver acts as a reverse proxy and MinIO hosts all static content including versioned documentation. Features automatic version detection and direct ZIP downloads.Nginx webserver acts as a reverse proxy and MinIO hosts all the static content like HTML, JS, CSS, media files, etc. Includes a built-in documentation versioning system with ZIP download functionality.



## Architecture

### System Components

- **Nginx**: Reverse proxy with HTTPS support serving local HTML files and proxying to MinIO
- **MinIO**: S3-compatible object storage for documentation versions and ZIP files
- **Docker Compose**: Orchestrates all services

### Block Diagram

```mermaid
graph TB
    Browser[Browser/Client]
    Nginx[Nginx Reverse Proxy<br/>HTTPS Port 443]
    MinIO[MinIO Object Storage<br/>Port 9000]
    Console[MinIO Console<br/>Port 9001]
    
    Browser -->|HTTPS Request| Nginx
    Nginx -->|Proxy /assets/*<br/>/v*/*| MinIO
    Nginx -->|Proxy :9001| Console
    Console -->|Manages| MinIO
    
    subgraph Docker Network
        Nginx
        MinIO
        Console
    end
    
    style Browser fill:#A50040
    style Nginx fill:#bbdefb
    style MinIO fill:#90caf9
    style Console fill:#64b5f6
```

### Sequence Diagram

```mermaid
sequenceDiagram
    participant B as Browser
    participant N as Nginx
    participant M as MinIO
    
    Note over B,M: View Documentation Flow
    B->>N: GET /v1.0.0/index.html
    N->>M: Proxy to /v1.0.0/index.html
    M-->>N: Return HTML
    N-->>B: Serve HTML
    
    Note over B,M: Download ZIP Flow
    B->>N: GET /assets/documentation_v1.0.0.zip
    N->>M: Proxy to /assets/documentation_v1.0.0.zip
    M-->>N: Return ZIP file
    N-->>B: Download ZIP
    
    Note over B,M: List Versions Flow
    B->>N: GET /s3-api/your-bucket-name/?list-type=2
    N->>M: Proxy S3 API request
    M-->>N: Return XML with version folders
    N-->>B: Forward XML response
    B->>B: Parse versions & display table
```

### Automated Configuration (Recommended)

Run the interactive configuration script:

```bash
chmod +x init.sh
./init.sh
```

This script will prompt you for all required values and automatically update:
- `.env` file (MinIO credentials and bucket name)
- `generate-ssl-cert.sh` (SSL certificate domains and IP)
- `nginx/nginx.conf` (server names)
- `nginx/html/app.js` (frontend bucket configuration)


##  Quick Start

### 1. Generate SSL Certificates
```bash

chmod +x generate-ssl-cert.sh```bash

./generate-ssl-cert.shchmod +x generate-ssl-cert.sh

```./generate-ssl-cert.sh

```

This creates self-signed certificates for:

- your-domain.comThis creates self-signed certificates for:

- your-alternate-domain.com- your-domain.com

- your-alternate-domain.com

### 2. Configure Environment Variables

Create/update the `.env` file:

Update the `.env` file with strong credentials:

```bash

MINIO_ROOT_USER=your-username```bash

MINIO_ROOT_PASSWORD=your-secure-passwordMINIO_ROOT_USER=your-username

MINIO_BUCKET_NAME=your-bucket-nameMINIO_ROOT_PASSWORD=your-secure-password

```MINIO_BUCKET_NAME=your-bucket-name

```

**Important**: Change the default password before deploying!

**Important**: Change the default password before deploying!

### 3. Start the Services

```bash

docker-compose up -d```bash

```docker-compose up -d

```

This will:

- Start MinIO object storage serverThis will:

- Automatically create the `your-bucket-name` bucket with public read access- Start MinIO object storage server

- Start Nginx reverse proxy with HTTPS- Automatically create the `your-bucket-name` bucket with public read access

- Build and start the zip-service for ZIP downloads

### 4. Access the Services- Start Nginx reverse proxy with HTTPS

- **Documentation Portal (HTTPS)**: https://your-domain.com or https://your-alternate-domain.com### 4. Access the Services

- **Documentation Portal (HTTP)**: http://your-domain.com (redirects to HTTPS)

- **MinIO Console (HTTPS)**: https://your-domain.com:9001- **Website (HTTPS)**: https://your-domain.com or https://your-alternate-domain.com

- **Health Check**: https://your-domain.com/health- **Website (HTTP)**: http://your-domain.com (redirects to HTTPS)

- **MinIO Console (HTTPS)**: https://your-domain.com:9001

### 5. Upload MinIO
**Option 1: Using MinIO Console UI**
**Option 2: Using MinIO Client (mc)**

