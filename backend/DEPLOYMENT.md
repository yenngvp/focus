# Curator Backend - Deployment Guide

## Deployment Checklist

### Pre-Deployment

- [ ] All environment variables configured in `.env`
- [ ] Database created and accessible
- [ ] Dependencies installed (`npm install`)
- [ ] Application builds successfully (`npm run build`)
- [ ] All tests pass (if tests added)
- [ ] Security review completed
- [ ] JWT_SECRET changed from default
- [ ] Database password is secure
- [ ] CORS origins configured properly

### Database Preparation

#### Create PostgreSQL Database

```sql
CREATE USER curator_user WITH PASSWORD 'strong_password_here';
CREATE DATABASE curator OWNER curator_user;
GRANT ALL PRIVILEGES ON DATABASE curator TO curator_user;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO curator_user;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO curator_user;
```

#### Environment Variables for Production

```env
DB_HOST=your-db-host.com
DB_PORT=5432
DB_USERNAME=curator_user
DB_PASSWORD=strong_password_here
DB_DATABASE=curator
JWT_SECRET=your-random-secret-key-min-32-chars
PORT=3001
NODE_ENV=production
```

### Build & Deploy Steps

#### 1. Build the Application

```bash
npm run build
```

This creates a `dist/` directory with compiled JavaScript.

#### 2. Install Production Dependencies Only

```bash
npm install --production
```

#### 3. Start the Application

```bash
npm run start
```

Or use a process manager:

```bash
npm install -g pm2
pm2 start dist/main.js --name "curator-backend"
pm2 startup
pm2 save
```

### Deployment Platforms

#### AWS EC2

```bash
# SSH into instance
ssh -i your-key.pem ec2-user@your-instance.com

# Clone repository
git clone https://github.com/your-org/curator.git
cd curator/backend

# Install Node.js
curl -fsSL https://rpm.nodesource.com/setup_18.x | sudo bash -
sudo yum install -y nodejs

# Install PostgreSQL client
sudo yum install -y postgresql

# Setup environment
cp .env.example .env
# Edit .env with your values

# Install and build
npm install
npm run build

# Use PM2 for process management
npm install -g pm2
pm2 start dist/main.js --name "curator-backend"
pm2 startup
pm2 save
```

#### Heroku

```bash
# Install Heroku CLI
npm install -g heroku

# Login to Heroku
heroku login

# Create app
heroku create curator-backend

# Add PostgreSQL addon
heroku addons:create heroku-postgresql:hobby-dev

# Set environment variables
heroku config:set JWT_SECRET=your-random-secret-key
heroku config:set NODE_ENV=production

# Deploy
git push heroku main

# View logs
heroku logs --tail
```

#### Docker Deployment

Create `Dockerfile`:

```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --production

COPY dist ./dist

EXPOSE 3001

CMD ["node", "dist/main.js"]
```

Create `.dockerignore`:

```
node_modules
npm-debug.log
dist
.git
.env
.env.example
```

Build and run:

```bash
docker build -t curator-backend:1.0 .
docker run -d -p 3001:3001 \
  -e DB_HOST=postgres-host \
  -e DB_PORT=5432 \
  -e DB_USERNAME=curator_user \
  -e DB_PASSWORD=password \
  -e DB_DATABASE=curator \
  -e JWT_SECRET=your-secret \
  --name curator-backend \
  curator-backend:1.0
```

#### Docker Compose (Development/Testing)

Create `docker-compose.yml`:

```yaml
version: '3.8'

services:
  postgres:
    image: postgres:15-alpine
    environment:
      POSTGRES_USER: curator_user
      POSTGRES_PASSWORD: curator_password
      POSTGRES_DB: curator
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data

  backend:
    build: .
    ports:
      - "3001:3001"
    environment:
      DB_HOST: postgres
      DB_PORT: 5432
      DB_USERNAME: curator_user
      DB_PASSWORD: curator_password
      DB_DATABASE: curator
      JWT_SECRET: development-secret-key
      NODE_ENV: development
    depends_on:
      - postgres
    command: npm run start:dev

volumes:
  postgres_data:
```

Run with:

```bash
docker-compose up
```

### Environment Variables for Production

```env
# Database
DB_HOST=prod-db-host
DB_PORT=5432
DB_USERNAME=curator_user
DB_PASSWORD=<STRONG_PASSWORD>

# App
DB_DATABASE=curator
JWT_SECRET=<RANDOM_32_CHAR_SECRET>
PORT=3001
NODE_ENV=production

# Optional
LOG_LEVEL=info
DATABASE_POOL_SIZE=20
```

### Reverse Proxy Setup (Nginx)

```nginx
upstream curator_backend {
    server 127.0.0.1:3001;
}

server {
    listen 80;
    server_name api.curator.app;

    # Redirect to HTTPS
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name api.curator.app;

    ssl_certificate /etc/ssl/certs/your-cert.crt;
    ssl_certificate_key /etc/ssl/private/your-key.key;

    # Security headers
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;

    location / {
        proxy_pass http://curator_backend;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

### SSL Certificate (Let's Encrypt)

```bash
# Install Certbot
sudo apt-get install certbot python3-certbot-nginx

# Generate certificate
sudo certbot certonly --standalone -d api.curator.app

# Auto-renew
sudo certbot renew --dry-run
```

### Monitoring & Logging

#### PM2 Monitoring

```bash
pm2 install pm2-logrotate
pm2 start dist/main.js --log-date-format "YYYY-MM-DD HH:mm:ss Z"
pm2 logs curator-backend
```

#### Application Health Check

Add health endpoint to `src/app.controller.ts`:

```typescript
import { Controller, Get } from '@nestjs/common';

@Controller('health')
export class HealthController {
  @Get()
  check() {
    return {
      status: 'ok',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      environment: process.env.NODE_ENV,
    };
  }
}
```

#### Database Backup

Create backup script `backup-db.sh`:

```bash
#!/bin/bash

BACKUP_DIR="/var/backups/curator"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
BACKUP_FILE="$BACKUP_DIR/curator_$TIMESTAMP.sql"

mkdir -p $BACKUP_DIR

pg_dump -h $DB_HOST -U $DB_USERNAME -d $DB_DATABASE > $BACKUP_FILE

# Keep only last 7 days of backups
find $BACKUP_DIR -name "curator_*.sql" -mtime +7 -delete

echo "Backup completed: $BACKUP_FILE"
```

Set up cron job:

```bash
0 2 * * * /home/curator/backup-db.sh
```

### Performance Optimization

#### Connection Pooling

Update `app.module.ts` database config:

```typescript
{
  type: 'postgres',
  // ... other config
  extra: {
    max: 20,
    min: 5,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 2000,
  },
}
```

#### Query Optimization

Add database indexes:

```typescript
@Column()
@Index()
title: string;

@CreateDateColumn()
@Index()
createdAt: Date;
```

#### Response Compression

Install compression:

```bash
npm install compression
```

Use in `main.ts`:

```typescript
import * as compression from 'compression';

app.use(compression());
```

### Security Hardening

#### CORS Configuration

```typescript
app.enableCors({
  origin: ['https://curator.app', 'https://www.curator.app'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization'],
});
```

#### Rate Limiting

Install package:

```bash
npm install @nestjs/throttler
```

Configure in `app.module.ts`:

```typescript
import { ThrottlerModule } from '@nestjs/throttler';

@Module({
  imports: [
    ThrottlerModule.forRoot({
      ttl: 60,
      limit: 100,
    }),
  ],
})
export class AppModule {}
```

#### HTTPS Enforcement

Update `main.ts`:

```typescript
if (process.env.NODE_ENV === 'production') {
  app.use((req, res, next) => {
    if (req.header('x-forwarded-proto') !== 'https') {
      res.redirect(301, `https://${req.header('host')}${req.url}`);
    } else {
      next();
    }
  });
}
```

### Health Checks

Set up external monitoring (e.g., UptimeRobot):

```
GET https://api.curator.app/api/health
```

Expected response:

```json
{
  "status": "ok",
  "timestamp": "2026-03-26T10:00:00Z",
  "uptime": 3600,
  "environment": "production"
}
```

### Troubleshooting Production Issues

#### Application Won't Start

```bash
# Check logs
pm2 logs curator-backend

# Verify Node.js version
node --version

# Check environment variables
echo $DB_HOST
echo $JWT_SECRET
```

#### Database Connection Issues

```bash
# Test PostgreSQL connection
psql -h $DB_HOST -U $DB_USERNAME -d $DB_DATABASE -c "SELECT 1"

# Check connection pool
cat /var/log/postgresql/postgresql.log | tail -50
```

#### High Memory Usage

```bash
# Check Node.js process
ps aux | grep node

# Increase heap size
NODE_OPTIONS="--max-old-space-size=4096" npm run start
```

#### Slow Queries

Enable query logging in `app.module.ts`:

```typescript
logging: process.env.NODE_ENV === 'development' || process.env.LOG_QUERIES === 'true',
```

### Scaling Considerations

1. **Load Balancing:** Use Nginx, HAProxy, or cloud provider load balancer
2. **Database Replication:** PostgreSQL streaming replication
3. **Caching:** Implement Redis for session/data caching
4. **Microservices:** Split into separate services as needed
5. **CDN:** CloudFront, Cloudflare for static assets

### Post-Deployment Checklist

- [ ] Application running and responding
- [ ] All endpoints accessible
- [ ] Database connected and seeded
- [ ] Authentication working
- [ ] HTTPS enabled
- [ ] Monitoring/logging configured
- [ ] Backups running
- [ ] Team has deployment access
- [ ] Documentation updated
- [ ] DNS pointing to correct server

### Support & Incidents

1. **Response Time:** <1 hour
2. **Escalation:** Contact DevOps team
3. **Communication:** Update status page
4. **Rollback:** Keep previous version available
5. **Post-Mortem:** Document incidents and lessons learned
