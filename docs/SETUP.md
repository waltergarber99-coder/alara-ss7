# Setup Guide

## Prerequisites

- Node.js 18.x or higher
- npm or yarn
- Redis (optional, for caching)

## Installation

1. **Clone the repository:**

```bash
git clone <repository-url>
cd msisdn-location-api
```

2. **Install dependencies:**

```bash
npm install
```

3. **Configure environment variables:**

Copy the example environment file and configure it:

```bash
cp .env.example .env
```

Edit `.env` with your configuration:

```env
# Server Configuration
PORT=3000
NODE_ENV=development

# API Configuration
API_KEY_HEADER=X-API-Key
API_KEYS=test-key-1,test-key-2

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100

# Location Service Provider
LOCATION_PROVIDER=mock

# Redis Cache (optional)
REDIS_ENABLED=false
REDIS_HOST=localhost
REDIS_PORT=6379
```

## Running the Application

### Development Mode

```bash
npm run dev
```

This starts the server with nodemon for auto-reloading.

### Production Mode

```bash
npm start
```

## Verifying Installation

1. **Check server health:**

```bash
curl http://localhost:3000/api/v1/health
```

Expected response:

```json
{
  "success": true,
  "timestamp": "2025-11-19T10:30:00.000Z",
  "service": "location",
  "healthy": true,
  "provider": {
    "name": "mock",
    "healthy": true,
    "message": "Mock provider operational"
  }
}
```

2. **Test location lookup:**

```bash
curl -X GET "http://localhost:3000/api/v1/location/+1234567890" \
  -H "X-API-Key: test-key-1"
```

## Configuration Options

### Location Providers

#### Mock Provider (Default)

For testing and development:

```env
LOCATION_PROVIDER=mock
```

#### HLR Lookup Provider

For real HLR lookups:

```env
LOCATION_PROVIDER=hlr_lookup
HLR_LOOKUP_API_URL=https://api.hlr-provider.com
HLR_LOOKUP_API_KEY=your-api-key
```

#### SS7 Gateway Provider

For SS7 network integration:

```env
LOCATION_PROVIDER=ss7_gateway
SS7_GATEWAY_HOST=your-ss7-gateway.com
SS7_GATEWAY_PORT=2905
SS7_GATEWAY_USERNAME=admin
SS7_GATEWAY_PASSWORD=secret
```

### Redis Caching

Enable Redis for improved performance:

```env
REDIS_ENABLED=true
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=your-redis-password
CACHE_TTL_SECONDS=300
```

**Install and run Redis:**

```bash
# Ubuntu/Debian
sudo apt-get install redis-server
sudo systemctl start redis

# macOS
brew install redis
brew services start redis

# Docker
docker run -d -p 6379:6379 redis:latest
```

### API Authentication

Configure API keys:

```env
API_KEYS=key1,key2,key3
```

To disable authentication (not recommended for production):

```env
API_KEYS=
```

### Rate Limiting

Adjust rate limits:

```env
RATE_LIMIT_WINDOW_MS=900000  # 15 minutes
RATE_LIMIT_MAX_REQUESTS=100  # 100 requests per window
```

## Testing

Run the test suite:

```bash
npm test
```

Watch mode for development:

```bash
npm run test:watch
```

## Logging

Logs are written to:

- Console (all environments)
- File (production only): `logs/app.log`

Configure log level:

```env
LOG_LEVEL=info  # Options: error, warn, info, debug
```

## Troubleshooting

### Port Already in Use

If port 3000 is already in use, change it:

```env
PORT=8080
```

### Redis Connection Issues

If Redis connection fails:

1. Check Redis is running: `redis-cli ping`
2. Verify connection details in `.env`
3. Disable Redis temporarily: `REDIS_ENABLED=false`

### API Key Issues

If authentication fails:

1. Verify API key is set in `.env`
2. Check header name matches `API_KEY_HEADER`
3. Ensure no extra spaces in API keys

## Production Deployment

### Using PM2

```bash
# Install PM2
npm install -g pm2

# Start application
pm2 start src/index.js --name msisdn-api

# View logs
pm2 logs msisdn-api

# Monitor
pm2 monit
```

### Using Docker

Create `Dockerfile`:

```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY . .

EXPOSE 3000

CMD ["node", "src/index.js"]
```

Build and run:

```bash
docker build -t msisdn-location-api .
docker run -p 3000:3000 --env-file .env msisdn-location-api
```

### Environment Variables

For production, set these additional variables:

```env
NODE_ENV=production
LOG_LEVEL=warn
REDIS_ENABLED=true
```

## Security Considerations

1. **Never commit `.env` file** - It's in `.gitignore`
2. **Use strong API keys** - Generate cryptographically secure keys
3. **Enable HTTPS** - Use reverse proxy (nginx/Apache) with SSL
4. **Rotate API keys regularly**
5. **Monitor rate limits** - Adjust based on usage patterns
6. **Keep dependencies updated** - Run `npm audit` regularly

## Next Steps

- Read the [API Documentation](./API.md)
- Configure your location provider
- Set up monitoring and alerting
- Implement client integration
