# Deployment Guide

## AWS Lightsail Deployment

### 1. Create Lightsail Instance

```bash
# Using AWS CLI
aws lightsail create-instances \
  --instance-names ecommerce-server \
  --availability-zone ap-southeast-1a \
  --blueprint-id ubuntu_20_04 \
  --bundle-id medium_2_0 \
  --region ap-southeast-1
```

### 2. SSH into Instance

```bash
ssh -i ~/lightsail_key.pem ubuntu@your-instance-ip
```

### 3. Install Docker and Docker Compose

```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh

# Add user to docker group
sudo usermod -aG docker ubuntu

# Install Docker Compose
sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose

# Verify
docker --version
docker-compose --version
```

### 4. Clone and Configure Repository

```bash
cd ~
git clone https://github.com/melvin-akino/ecommerce.git
cd ecommerce

# Copy environment files
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env.local

# Edit configurations
nano backend/.env
nano frontend/.env.local
```

### 5. Set Up SSL with Let's Encrypt

```bash
# Install Certbot
sudo apt install certbot python3-certbot-nginx -y

# Create certificate (replace with your domain)
sudo certbot certonly --standalone -d yourdomain.com -d www.yourdomain.com

# Update docker-compose.yml to mount SSL certificates
```

### 6. Configure Nginx Reverse Proxy

```bash
sudo apt install nginx -y

# Create /etc/nginx/sites-available/ecommerce
sudo nano /etc/nginx/sites-available/ecommerce
```

Add:
```nginx
upstream backend {
    server localhost:5000;
}

upstream frontend {
    server localhost:3000;
}

server {
    listen 80;
    server_name yourdomain.com www.yourdomain.com;
    
    # Redirect to HTTPS
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name yourdomain.com www.yourdomain.com;

    ssl_certificate /etc/letsencrypt/live/yourdomain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/yourdomain.com/privkey.pem;

    # Security headers
    add_header X-Frame-Options "DENY" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header Referrer-Policy "no-referrer-when-downgrade" always;

    # API routes
    location /api/ {
        proxy_pass http://backend;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # Frontend
    location / {
        proxy_pass http://frontend;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }
}
```

Enable and restart:
```bash
sudo ln -s /etc/nginx/sites-available/ecommerce /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

### 7. Start Docker Containers

```bash
docker-compose up -d

# Check status
docker-compose ps
docker-compose logs -f
```

### 8. Configure GitHub Secrets for CI/CD

Add these secrets to your GitHub repository:

- `DOCKER_USERNAME`: Docker Hub username
- `DOCKER_PASSWORD`: Docker Hub access token
- `AWS_ACCESS_KEY_ID`: AWS access key
- `AWS_SECRET_ACCESS_KEY`: AWS secret key
- `LIGHTSAIL_HOST`: Your Lightsail instance IP
- `LIGHTSAIL_SSH_KEY`: SSH private key for Lightsail

### 9. Domain Configuration

Update DNS records to point to your Lightsail instance IP:

```
@ A record: your-lightsail-ip
www CNAME: yourdomain.com
```

### 10. Monitoring and Maintenance

```bash
# Check logs
docker-compose logs backend
docker-compose logs frontend
docker-compose logs mysql

# Restart services
docker-compose restart backend

# Update containers
docker-compose pull
docker-compose up -d

# Backup database
docker-compose exec mysql mysqldump -u root -p ecommerce_ph > backup.sql

# Monitor resources
docker stats
```

## Local Development

```bash
# Copy environment files
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env.local

# Start with Docker Compose
docker-compose up --build

# Or run separately
# Terminal 1: Backend
cd backend && npm install && npm run dev

# Terminal 2: Frontend
cd frontend && npm install && npm run dev
```

## Scaling

For production with higher traffic:

1. **Database**: Move to AWS RDS (managed MySQL)
2. **Cache**: Add Redis for session/cart management
3. **Storage**: Use AWS S3 for product images
4. **CDN**: Enable CloudFront for static assets
5. **Load Balancing**: Use AWS Application Load Balancer
6. **Container Orchestration**: Migrate to AWS ECS/Kubernetes

## Security Checklist

- [ ] Enable HTTPS/SSL
- [ ] Set strong database passwords
- [ ] Configure firewall rules
- [ ] Enable AWS CloudWatch monitoring
- [ ] Set up automated backups
- [ ] Enable VPC security groups
- [ ] Use environment variables for secrets
- [ ] Enable API rate limiting
- [ ] Set up Web Application Firewall (WAF)
- [ ] Enable logging for audit trails
