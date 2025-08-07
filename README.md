# Simple Docker Setup for NurUI Authentication POC

This is a simplified Docker setup for quickly deploying your authentication project as a proof of concept.

## Quick Start

1. **Build and run:**
   ```bash
   chmod +x deploy.sh
   ./deploy.sh
   ```

2. **Access your app:**
   ```
   http://localhost:3000
   ```

## What's Included

- **Simple Dockerfile** - Just builds and runs your Next.js app
- **Basic docker-compose.yml** - Single container setup
- **Deploy script** - One-command deployment

## Files Structure

```
authentication/
├── Dockerfile              # Simple container setup
├── docker-compose.yml      # Single service compose
├── deploy.sh               # Deployment script
├── .dockerignore           # What to exclude from container
└── your existing app files
```

## Commands

```bash
# Deploy
./deploy.sh

# View logs
docker-compose logs -f auth_app

# Stop
docker-compose down

# Restart
docker-compose restart
```

## For Production

When you're ready for production, you can add:
- Database (PostgreSQL/MySQL)
- Redis for sessions
- Nginx reverse proxy
- SSL certificates
- Environment variables
- Health checks

But for now, this simple setup gets your POC running quickly! 🚀
