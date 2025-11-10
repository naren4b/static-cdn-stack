#!/bin/bash
# Generate self-signed SSL certificate for nginx

# CONFIGURATION: Update these values for your environment
DOMAIN="your-domain.com"
DOMAIN2="your-alternate-domain.com"
IP="your-server-ip"

mkdir -p ssl

echo "Generating self-signed SSL certificate..."
echo "Primary Domain: $DOMAIN"
echo "Secondary Domain: $DOMAIN2"
echo "IP: $IP"
echo ""
echo "  Update the DOMAIN, DOMAIN2, and IP variables in this script before running!"
echo ""

openssl req -x509 -nodes -days 365 -newkey rsa:2048 \
    -keyout ssl/nginx.key \
    -out ssl/nginx.crt \
    -subj "/C=IN/ST=KA/L=BLR/O=Home/OU=IT/CN=$DOMAIN" \
    -addext "subjectAltName=DNS:$DOMAIN,DNS:$DOMAIN2,IP:$IP"

chmod 644 ssl/nginx.key
chmod 644 ssl/nginx.crt

echo " SSL certificate generated successfully!"
echo "  Certificate: ssl/nginx.crt"
echo "  Private Key: ssl/nginx.key"
echo ""
echo "Note: This is a self-signed certificate. Browsers will show a warning."
echo "You'll need to accept the security exception to proceed."
