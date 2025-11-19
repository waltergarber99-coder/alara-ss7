# MSISDN Location API Documentation

## Overview

The MSISDN Location API provides real-time location retrieval for mobile phone numbers (MSISDNs). The API supports multiple location providers including mock data, HLR lookup services, SS7 gateway integration, and cell tower triangulation.

## Base URL

```
http://localhost:3000/api/v1
```

## Authentication

All endpoints (except `/health` and root) require API key authentication via the `X-API-Key` header.

```bash
X-API-Key: your-api-key-here
```

## Rate Limiting

- Default: 100 requests per 15 minutes per IP address
- Rate limit headers are included in responses
- Exceeding the limit returns HTTP 429

## Endpoints

### 1. Health Check

Check the API and provider health status.

**Endpoint:** `GET /health`

**Authentication:** Not required

**Response:**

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
  },
  "cache": {
    "enabled": false
  }
}
```

### 2. Get Single Location

Retrieve location data for a single MSISDN.

**Endpoint:** `GET /location/:msisdn`

**Authentication:** Required

**Parameters:**

- `msisdn` (path, required): The MSISDN to lookup (e.g., +1234567890 or 1234567890)

**Query Parameters:**

- `skipCache` (optional): Set to `true` to bypass cache and fetch fresh data
- `format` (optional): Response format (`full` or `minimal`). Default: `full`

**Example Request:**

```bash
curl -X GET "http://localhost:3000/api/v1/location/+1234567890" \
  -H "X-API-Key: your-api-key"
```

**Example Response (Full):**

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

**Example Response (Minimal):**

```json
{
  "success": true,
  "data": {
    "msisdn": "1234567890",
    "timestamp": "2025-11-19T10:30:00.000Z",
    "country": "United States",
    "countryCode": "US",
    "networkOperator": "AT&T",
    "status": "active",
    "roaming": false,
    "cached": false
  }
}
```

### 3. Batch Location Lookup

Retrieve location data for multiple MSISDNs in a single request.

**Endpoint:** `POST /location/batch`

**Authentication:** Required

**Request Body:**

```json
{
  "msisdns": [
    "+1234567890",
    "+442071234567",
    "+919876543210"
  ]
}
```

**Query Parameters:**

- `skipCache` (optional): Set to `true` to bypass cache
- `format` (optional): Response format (`full` or `minimal`)

**Limits:** Maximum 100 MSISDNs per request

**Example Request:**

```bash
curl -X POST "http://localhost:3000/api/v1/location/batch" \
  -H "X-API-Key: your-api-key" \
  -H "Content-Type: application/json" \
  -d '{
    "msisdns": ["+1234567890", "+442071234567"]
  }'
```

**Example Response:**

```json
{
  "success": true,
  "summary": {
    "total": 2,
    "successful": 2,
    "failed": 0
  },
  "data": [
    {
      "msisdn": "+1234567890",
      "success": true,
      "data": {
        "msisdn": "1234567890",
        "timestamp": "2025-11-19T10:30:00.000Z",
        "location": { ... },
        "status": "active",
        "roaming": false,
        "provider": "mock",
        "cached": false
      }
    },
    {
      "msisdn": "+442071234567",
      "success": true,
      "data": { ... }
    }
  ]
}
```

### 4. Invalidate Cache

Remove cached location data for a specific MSISDN.

**Endpoint:** `DELETE /location/:msisdn/cache`

**Authentication:** Required

**Parameters:**

- `msisdn` (path, required): The MSISDN to invalidate

**Example Request:**

```bash
curl -X DELETE "http://localhost:3000/api/v1/location/+1234567890/cache" \
  -H "X-API-Key: your-api-key"
```

**Example Response:**

```json
{
  "success": true,
  "message": "Cache invalidated successfully",
  "msisdn": "1234567890"
}
```

### 5. API Info

Get information about the API and available endpoints.

**Endpoint:** `GET /info`

**Authentication:** Required

**Example Response:**

```json
{
  "success": true,
  "api": {
    "name": "MSISDN Location API",
    "version": "1.0.0",
    "description": "Real-time MSISDN location retrieval service",
    "endpoints": {
      "health": "GET /health",
      "location": "GET /location/:msisdn",
      "batch": "POST /location/batch",
      "invalidateCache": "DELETE /location/:msisdn/cache"
    },
    "provider": "mock"
  }
}
```

## Error Responses

### 400 Bad Request

Invalid MSISDN format or request parameters.

```json
{
  "success": false,
  "error": "Invalid MSISDN format",
  "message": "MSISDN must be a valid international phone number (6-15 digits, optional + prefix)"
}
```

### 401 Unauthorized

Missing API key.

```json
{
  "success": false,
  "error": "Authentication required",
  "message": "API key must be provided in X-API-Key header"
}
```

### 403 Forbidden

Invalid API key.

```json
{
  "success": false,
  "error": "Invalid API key",
  "message": "The provided API key is not valid"
}
```

### 429 Too Many Requests

Rate limit exceeded.

```json
{
  "success": false,
  "error": "Too many requests",
  "message": "Rate limit exceeded. Please try again later."
}
```

### 500 Internal Server Error

Server or provider error.

```json
{
  "success": false,
  "error": "Location lookup failed",
  "message": "HLR lookup service unreachable"
}
```

## Response Fields

### Location Object

| Field | Type | Description |
|-------|------|-------------|
| `msisdn` | string | Normalized MSISDN (without + prefix) |
| `timestamp` | string | ISO 8601 timestamp of lookup |
| `location.country` | string | Country name |
| `location.countryCode` | string | ISO 3166-1 alpha-2 country code |
| `location.networkOperator` | string | Mobile network operator name |
| `location.mcc` | string | Mobile Country Code |
| `location.mnc` | string | Mobile Network Code |
| `location.cellId` | string | Cell tower ID (if available) |
| `location.lac` | string | Location Area Code (if available) |
| `location.coordinates.latitude` | number | Latitude coordinate |
| `location.coordinates.longitude` | number | Longitude coordinate |
| `location.coordinates.accuracy` | number | Accuracy in meters |
| `location.address.city` | string | City name (if available) |
| `location.address.region` | string | Region/state name (if available) |
| `location.address.postalCode` | string | Postal code (if available) |
| `status` | string | MSISDN status (`active`, `inactive`, `unknown`) |
| `roaming` | boolean | Whether the MSISDN is currently roaming |
| `provider` | string | Location provider used |
| `cached` | boolean | Whether the data was retrieved from cache |

## MSISDN Format

The API accepts MSISDNs in the following formats:

- With international prefix: `+1234567890`, `+442071234567`
- Without prefix: `1234567890`, `442071234567`
- Length: 7-15 digits total
- No spaces or special characters (except optional leading +)

## Caching

- Location data is cached by default (if Redis is enabled)
- Default cache TTL: 5 minutes (300 seconds)
- Use `skipCache=true` query parameter to bypass cache
- Cache can be manually invalidated via DELETE endpoint

## Location Providers

The API supports multiple location providers:

1. **Mock Provider** (`mock`): Returns simulated data for testing
2. **HLR Lookup** (`hlr_lookup`): Real-time HLR database queries
3. **SS7 Gateway** (`ss7_gateway`): Direct SS7 network integration
4. **Cell Tower** (`cell_tower`): Cell tower triangulation

Configure the provider in the `.env` file.

## Best Practices

1. **Cache Results**: Enable Redis caching to reduce lookup costs
2. **Use Batch Requests**: For multiple lookups, use the batch endpoint
3. **Handle Errors**: Implement proper error handling for all responses
4. **Rate Limiting**: Monitor rate limit headers and implement backoff
5. **MSISDN Validation**: Validate MSISDNs client-side before making requests
6. **Secure API Keys**: Never expose API keys in client-side code

## Examples

### Node.js

```javascript
const axios = require('axios');

async function getLocation(msisdn) {
  try {
    const response = await axios.get(
      `http://localhost:3000/api/v1/location/${msisdn}`,
      {
        headers: {
          'X-API-Key': 'your-api-key'
        }
      }
    );

    return response.data;
  } catch (error) {
    console.error('Location lookup failed:', error.response?.data);
    throw error;
  }
}

// Usage
getLocation('+1234567890').then(data => {
  console.log('Location:', data.data.location);
});
```

### Python

```python
import requests

def get_location(msisdn):
    url = f'http://localhost:3000/api/v1/location/{msisdn}'
    headers = {'X-API-Key': 'your-api-key'}

    response = requests.get(url, headers=headers)
    response.raise_for_status()

    return response.json()

# Usage
data = get_location('+1234567890')
print('Location:', data['data']['location'])
```

### cURL

```bash
# Single lookup
curl -X GET "http://localhost:3000/api/v1/location/+1234567890" \
  -H "X-API-Key: your-api-key"

# Batch lookup
curl -X POST "http://localhost:3000/api/v1/location/batch" \
  -H "X-API-Key: your-api-key" \
  -H "Content-Type: application/json" \
  -d '{"msisdns": ["+1234567890", "+442071234567"]}'

# Minimal format
curl -X GET "http://localhost:3000/api/v1/location/+1234567890?format=minimal" \
  -H "X-API-Key: your-api-key"

# Skip cache
curl -X GET "http://localhost:3000/api/v1/location/+1234567890?skipCache=true" \
  -H "X-API-Key: your-api-key"
```
