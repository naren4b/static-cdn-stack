# Hosting Static Web Help Documentation Portal# Website Assets - Static Website Hosting with Documentation Versioning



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

## Features

## Features

-  **Documentation Versioning**: Organize documentation in version folders (v0.9.0, v1.0.0, v2.0.0, etc.)

-  **Direct ZIP Downloads**: Download pre-packaged documentation as `documentation_{version}.zip`- **Documentation Versioning**: Organize documentation in version folders (v0.9.0, v1.0.0, v2.0.0, etc.)

-  **HTTPS Security**: Self-signed SSL/TLS certificates for secure connections-  **ZIP Downloads**: Download entire version folders as ZIP archives on-the-fly

-  **Modern UI**: Clean white/blue/grey color scheme with responsive design-  **HTTPS Security**: Self-signed SSL/TLS certificates for secure connections

-  **Dynamic Version Listing**: Automatic detection and display of version folders from MinIO-  **Modern UI**: Clean white/blue/grey color scheme with responsive design

-  **WebSocket Support**: MinIO Console with full WebSocket functionality-  **Dynamic File Listing**: Automatic detection and display of version folders from MinIO

-  **WebSocket Support**: MinIO Console with full WebSocket functionality

## Configuration

**Before starting, you need to configure the application for your environment.**

### Option 1: Automated Configuration (Recommended)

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

### Option 2: Manual Configuration

See **[CONFIGURATION.md](docs/CONFIGURATION.md)** for detailed manual configuration instructions.

**Required values to configure:**
- MinIO username and password
- Bucket name
- Domain names for SSL certificates
- Server IP address
- Nginx server names
- Frontend bucket name

##  Quick Start

##  Quick Start

### 1. Generate SSL Certificates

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

### 5. Upload Documentation to MinIO- **Health Check**: https://your-domain.com/health



**Required Structure:**### 5. Upload Documentation Versions to MinIO

```

your-bucket-name/**Option 1: Using MinIO Console UI**

 v1.0.0/                          # Version folder1. Open https://your-domain.com:9001 (accept self-signed certificate warning)

    index.html2. Login with credentials from `.env`

    docs/3. Navigate to the `your-bucket-name` bucket

    assets/4. Create version folders and upload documentation:

 v0.9.0/                          # Another version   - `/v1.0.0/` - Version 2 Beta 2 documentation

    ...   - `/v0.9.0/` - Version 1 Beta 1 documentation

 assets/                           # ZIP files for download   - `/v2.0.0/` - Version 3 documentation

     documentation_v1.0.0.zip     # Pre-packaged ZIP   - etc.

     documentation_v0.9.0.zip

     ...**Option 2: Using MinIO Client (mc)**

```

```bash

**Upload via MinIO Console:**# Install MinIO client

1. Open https://your-domain.com:9001 (accept self-signed certificate warning)# Linux/Mac: brew install minio/stable/mc

2. Login with credentials from `.env`# Windows: Download from https://min.io/download

3. Navigate to the `your-bucket-name` bucket

4. Create version folders (v1.0.0/, v0.9.0/, etc.) and upload documentation# Configure alias

5. Upload ZIP files to `assets/` folder with naming: `documentation_{version}.zip`mc alias set mysite http://localhost:9000 minio_admin YourStrongPasswordHere123!



##  Project Structure# Upload files

mc cp your-image.jpg mysite/your-bucket-name/media/

```mc cp style.css mysite/your-bucket-name/assets/css/

static-cdn-stack/```

 docker-compose.yml          # Docker services configuration

 .env                        # Environment variables (DO NOT COMMIT)##  Project Structure

 .gitignore                  # Git ignore rules

 generate-ssl-cert.sh        # SSL certificate generation script```

 init-minio.sh               # MinIO bucket initialization scriptyour-bucket-name/

 nginx/ docker-compose.yml       # Docker services configuration

    nginx.conf              # Nginx configuration .env                     # Environment variables (DO NOT COMMIT)

 nginx/html/ .gitignore              # Git ignore rules

    index.html              # Main documentation portal page init-minio.sh           # MinIO bucket initialization script

    styles.css              # Portal styling nginx/

    app.js                  # Version detection and listing    nginx.conf          # Nginx configuration

    404.html                # Error page nginx/html/

    50x.html                # Server error page     index.html          # Main HTML file

 ssl/     404.html           # Custom 404 error page

    nginx.crt               # SSL certificate (generated)     50x.html           # Custom 500 error page

    nginx.key               # SSL private key (generated)```

```3. **Fallback**: If a file isn't found locally, Nginx tries to fetch it from MinIO



##  How It Works### URL Routing



1. **Version Detection**: The portal automatically scans MinIO for folders matching `v*` pattern- `/` → Served from `nginx/html/index.html`

2. **Metadata Calculation**: For each version, it calculates total size and latest upload date- `/media/*` → Proxied to MinIO bucket `your-bucket-name/media/`

3. **Display Table**: Shows versions with 5 columns: Version, Uploaded Date, Size, Download, View- `/assets/*` → Proxied to MinIO bucket `your-bucket-name/assets/`

4. **Download**: Links directly to pre-uploaded ZIP files at `/assets/documentation_{version}.zip`- `*.css, *.js, *.jpg, etc.` → Tries local first, then MinIO

5. **View**: Opens the version's documentation in browser at `/{version}/index.html`

## Useful Commands

##  Common Operations

### View logs

### View Logs```bash

```bashdocker-compose logs -f nginx

docker-compose logs -f nginxdocker-compose logs -f minio

docker-compose logs -f minio```

```

### Restart services

### Restart Services```bash

```bashdocker-compose restart

docker-compose restart nginx```

docker-compose restart minio

```### Stop services

```bash

### Stop All Servicesdocker-compose down

```bash```

docker-compose down

```### Stop and remove volumes (deletes all data)

```bash

### Rebuild and Restartdocker-compose down -v

```bash```

docker-compose down

docker-compose up -d### Check nginx configuration

``````bash

docker exec nginx nginx -t

### Check Service Health```

```bash

docker-compose ps##  Security Recommendations

curl -k https://your-domain.com/health

```1. Change default MinIO credentials in `.env`

2. Add `.env` to `.gitignore` (already done)

##  Documentation3. For production, add HTTPS/SSL certificates

4. Configure firewall rules

Detailed documentation is available in the `docs/` folder:5. Enable MinIO access logs for monitoring



- **[Quick Reference](docs/QUICK_REFERENCE.md)** - Common commands, troubleshooting, and FAQs##  Adding Content
- **[Configuration Guide](docs/CONFIGURATION.md)** - Complete runtime configuration instructions
- **[Quick Config Reference](docs/QUICK_CONFIG.md)** - Quick configuration command reference

- **[SSL Setup Guide](docs/SSL_SETUP.md)** - SSL/TLS certificate configuration

- **[Versioning Guide](docs/VERSIONING_GUIDE.md)** - How to manage documentation versions### Add HTML Pages

- **[Setup Commands](docs/SETUP_COMMANDS.md)** - Detailed deployment instructionsPlace HTML files in the `nginx/html/` directory:

```bash

##  Security Considerationsecho "<h1>About Us</h1>" > nginx/html/about.html

```

- Change default MinIO credentials in `.env` before deployment

- Use strong passwords (12+ characters, mixed case, numbers, symbols)### Add Media Files

- Self-signed certificates will show browser warnings - use Let's Encrypt for productionUpload to MinIO bucket under `/media/`:

- MinIO Console is accessible on port 9001 - restrict access in production```bash

- Consider adding authentication for sensitive documentationmc cp image.jpg mysite/your-bucket-name/media/image.jpg

```

##  Troubleshooting

Then reference in HTML:

### Cannot access website```html

```bash<img src="/media/image.jpg" alt="My Image">

# Check if containers are running```

docker-compose ps

### Add CSS/JS

# Check nginx logsUpload to MinIO bucket under `/assets/`:

docker-compose logs nginx```bash

mc cp style.css mysite/your-bucket-name/assets/css/style.css

# Verify SSL certificates exist```

ls -la ssl/

```Reference in HTML:

```html

### MinIO Console not accessible<link rel="stylesheet" href="/assets/css/style.css">

```bash```

# Check MinIO logs

docker-compose logs minio##  Troubleshooting



# Verify port 9001 is not blocked### MinIO bucket not created

netstat -an | grep 9001Check init container logs:

``````bash

docker-compose logs minio-init

### Version folders not showing```

```bash

# Verify folder structure in MinIO### Assets not loading from MinIO

# Check browser console for JavaScript errors (F12)1. Verify bucket exists: http://localhost:9001

# Verify S3 API proxy is working2. Check bucket policy is set to public read

curl -k "https://your-domain.com/s3-api/your-bucket-name/?list-type=2&delimiter=/"3. Verify file paths match URL structure

```

### Nginx errors

### ZIP downloads not working```bash

```bashdocker-compose logs nginx

# Verify ZIP files exist in assets/ folderdocker exec nginx nginx -t

# Check file naming: documentation_{version}.zip```

# Verify MinIO Console: https://your-domain.com:9001

```##  Next Steps



##  License- Add SSL/TLS certificates for HTTPS

- Configure CDN for better performance

This project is for internal use.- Set up backup strategy for MinIO data

- Implement monitoring and alerting

##  Contributing

##  Contributing

1. Make changes in a feature branch

2. Test thoroughly with `docker-compose up -d`Feel free to submit issues and enhancement requests!

3. Update documentation as needed
4. Submit for review

##  Support

For issues or questions, refer to the [Quick Reference](docs/QUICK_REFERENCE.md) guide or check the logs:
- **[Configuration Guide](docs/CONFIGURATION.md)** - Complete runtime configuration instructions
- **[Quick Config Reference](docs/QUICK_CONFIG.md)** - Quick configuration command reference

```bash
docker-compose logs -f
```
