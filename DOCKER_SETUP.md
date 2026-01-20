# Docker Setup Guide

## Prerequisites
- Docker installed on your system
- Docker Compose installed on your system

## Quick Start

### 1. Build and Run with Docker Compose

```bash
# Build all images
docker-compose build

# Start all services
docker-compose up -d

# View logs
docker-compose logs -f
```

### 2. Access the Application

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000

### 3. Stop the Services

```bash
docker-compose down
```

## Manual Build (Individual Services)

### Build Backend
```bash
cd backend
docker build -t project-backend .
docker run -p 5000:5000 project-backend
```

### Build Frontend
```bash
docker build -f Dockerfile.frontend -t project-frontend .
docker run -p 3000:3000 project-frontend
```

## Environment Variables

Copy `.env.example` to `.env` and adjust values as needed:

```bash
cp .env.example .env
```

## Important Notes

- The frontend service depends on the backend service
- Volumes are mapped for:
  - Backend: `uploads/` folder and `data.json`
  - This allows persistent storage between container restarts
- Both services are connected via `app-network`
- MongoDB connection uses the URI from environment variables

## Troubleshooting

### Port Already in Use
If ports 3000 or 5000 are already in use, modify the port mappings in `docker-compose.yml`:

```yaml
ports:
  - "8000:3000"  # frontend
  - "8080:5000"  # backend
```

### View Service Logs
```bash
docker-compose logs backend
docker-compose logs frontend
```

### Rebuild After Changes
```bash
docker-compose down
docker-compose build --no-cache
docker-compose up
```

## Production Considerations

For production deployment:

1. Use environment-specific .env files
2. Add health checks to services
3. Configure resource limits in docker-compose.yml
4. Use a reverse proxy (nginx) for better performance
5. Set up proper logging and monitoring
6. Use secrets management instead of environment variables for sensitive data
