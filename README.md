# MSISDN Location API

Real-time API for retrieving location information from mobile phone numbers (MSISDNs). Built with Node.js and Express, supporting multiple location providers including HLR lookup, SS7 gateway integration, and cell tower triangulation.

## Features

- **Real-time Location Retrieval**: Get location data for any MSISDN
- **Multiple Providers**: Support for HLR lookup, SS7 gateway, and mock providers
- **Batch Processing**: Look up multiple MSISDNs in a single request (up to 100)
- **Redis Caching**: Optional caching for improved performance
- **Rate Limiting**: Built-in protection against abuse
- **API Key Authentication**: Secure access control
- **Comprehensive Logging**: Winston-based logging for monitoring and debugging
- **Health Checks**: Monitor service and provider status

## Quick Start

### Installation

```bash
# Install dependencies
npm install

# Copy environment configuration
cp .env.example .env

# Edit .env with your settings
nano .env

# Start in development mode
npm run dev
```

### Basic Usage

```bash
# Health check
curl http://localhost:3000/api/v1/health

# Get location for MSISDN
curl -X GET "http://localhost:3000/api/v1/location/+1234567890" \
  -H "X-API-Key: your-api-key"
```

## API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/health` | GET | Health check (no auth required) |
| `/location/:msisdn` | GET | Get location for single MSISDN |
| `/location/batch` | POST | Batch location lookup (up to 100) |
| `/location/:msisdn/cache` | DELETE | Invalidate cache for MSISDN |
| `/info` | GET | API information |

## Location Data Response

```json
{
  "success": true,
  "data": {
    "msisdn": "1234567890",
    "timestamp": "2025-11-19T10:30:00.000Z",
    "location": {
      "country": "United States",
      "countryCode": "US",
      "networkOperator": "AT&T",
      "mcc": "310",
      "mnc": "26",
      "cellId": "12345",
      "lac": "1234",
      "coordinates": {
        "latitude": 40.7128,
        "longitude": -74.0060,
        "accuracy": 1250
      },
      "address": {
        "city": "New York",
        "region": "New York",
        "postalCode": null
      }
    },
    "status": "active",
    "roaming": false,
    "provider": "mock",
    "cached": false
  }
}
```

## Configuration

### Environment Variables

Key configuration options in `.env`:

```env
# Server
PORT=3000
NODE_ENV=development

# Authentication
API_KEYS=your-api-key-1,your-api-key-2

# Location Provider
LOCATION_PROVIDER=mock  # Options: mock, hlr_lookup, ss7_gateway

# Redis Cache
REDIS_ENABLED=false
REDIS_HOST=localhost
REDIS_PORT=6379
CACHE_TTL_SECONDS=300

# Rate Limiting
RATE_LIMIT_MAX_REQUESTS=100
RATE_LIMIT_WINDOW_MS=900000
```

### Location Providers

#### 1. Mock Provider (Default)

For testing and development. Returns simulated location data.

```env
LOCATION_PROVIDER=mock
```

#### 2. HLR Lookup Provider

Integration with external HLR lookup services.

```env
LOCATION_PROVIDER=hlr_lookup
HLR_LOOKUP_API_URL=https://api.hlr-provider.com
HLR_LOOKUP_API_KEY=your-api-key
```

#### 3. SS7 Gateway Provider

Direct integration with SS7 network gateways.

```env
LOCATION_PROVIDER=ss7_gateway
SS7_GATEWAY_HOST=your-gateway.com
SS7_GATEWAY_PORT=2905
SS7_GATEWAY_USERNAME=admin
SS7_GATEWAY_PASSWORD=secret
```

## Project Structure

```
msisdn-location-api/
├── src/
│   ├── config/           # Configuration management
│   ├── controllers/      # Request handlers
│   ├── middleware/       # Authentication, validation
│   ├── models/          # Data models
│   ├── routes/          # API routes
│   ├── services/        # Business logic
│   │   └── providers/   # Location providers
│   ├── utils/           # Utilities (logger, validator)
│   └── index.js         # Application entry point
├── docs/                # Documentation
│   ├── API.md          # API documentation
│   └── SETUP.md        # Setup guide
├── tests/              # Test files
├── .env.example        # Example environment config
└── package.json        # Dependencies
```

## Documentation

- [API Documentation](./docs/API.md) - Complete API reference
- [Setup Guide](./docs/SETUP.md) - Detailed installation and configuration

## Features in Detail

### MSISDN Validation

Automatic validation and normalization of phone numbers:

- Supports international format (+1234567890)
- Accepts without prefix (1234567890)
- Validates length (7-15 digits)
- Extracts country code automatically

### Caching

Optional Redis caching reduces lookup costs:

- Configurable TTL (default: 5 minutes)
- Cache invalidation endpoint
- `skipCache` query parameter for fresh data

### Rate Limiting

Protect your API from abuse:

- Default: 100 requests per 15 minutes
- Configurable limits per IP
- Rate limit headers in responses

### Batch Processing

Efficient bulk lookups:

- Up to 100 MSISDNs per request
- Parallel processing
- Individual success/failure status
- Summary statistics

### Logging

Comprehensive logging with Winston:

- Structured JSON logs
- Console and file output
- Configurable log levels
- Request tracking

## Security

- API key authentication
- Rate limiting
- Helmet.js security headers
- CORS configuration
- Input validation
- Error message sanitization

## Development

```bash
# Install dependencies
npm install

# Run in development mode (with auto-reload)
npm run dev

# Run tests
npm test

# Run tests in watch mode
npm run test:watch
```

## Production Deployment

### Using PM2

```bash
npm install -g pm2
pm2 start src/index.js --name msisdn-api
pm2 save
pm2 startup
```

### Using Docker

```bash
docker build -t msisdn-location-api .
docker run -p 3000:3000 --env-file .env msisdn-location-api
```

## Testing

Test the API with various MSISDNs:

```bash
# US number
curl -X GET "http://localhost:3000/api/v1/location/+15551234567" \
  -H "X-API-Key: test-key"

# UK number
curl -X GET "http://localhost:3000/api/v1/location/+442071234567" \
  -H "X-API-Key: test-key"

# Batch lookup
curl -X POST "http://localhost:3000/api/v1/location/batch" \
  -H "X-API-Key: test-key" \
  -H "Content-Type: application/json" \
  -d '{"msisdns": ["+15551234567", "+442071234567", "+919876543210"]}'
```

## Performance

- Average response time: <500ms (mock provider)
- Cached responses: <50ms
- Batch processing: Linear scaling up to 100 MSISDNs
- Memory efficient: ~50MB base memory usage

## Use Cases

- **Fraud Detection**: Verify location against expected patterns
- **User Verification**: Confirm user location during registration
- **Emergency Services**: Locate emergency callers
- **Network Optimization**: Analyze user distribution
- **Compliance**: Geographic verification for regulations
- **Analytics**: Track user geographic patterns

## Requirements

- Node.js 18.x or higher
- Redis (optional, for caching)
- Access to location provider (HLR service, SS7 gateway, etc.)

## License

MIT

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## Support

For issues and questions:

- Check the [API Documentation](./docs/API.md)
- Review the [Setup Guide](./docs/SETUP.md)
- Open an issue on GitHub

## Roadmap

- [ ] Additional location providers (Google Maps, OpenCellID)
- [ ] WebSocket support for real-time updates
- [ ] GraphQL API
- [ ] Enhanced geocoding capabilities
- [ ] Historical location tracking
- [ ] Dashboard UI
- [ ] Prometheus metrics
- [ ] OpenAPI/Swagger documentation

## Acknowledgments

Built with:

- Express.js - Web framework
- Winston - Logging
- Redis - Caching
- Joi - Validation
- Helmet - Security
