# Real-time MSISDN Location API

A lightweight Express.js service for retrieving subscriber locations from a third-party provider.

## Features

- REST API with input validation and structured logging
- Configurable provider endpoint and authentication
- Centralized error handling with helpful status codes

## Getting Started

### Prerequisites

- Node.js >= 20
- A reachable location provider service

### Environment Variables

| Variable | Required | Description |
| --- | --- | --- |
| `LOCATION_PROVIDER_ENDPOINT` | ✅ | Base URL of the location provider service, e.g. `https://api.provider.com/v1` |
| `LOCATION_PROVIDER_API_KEY` | ❌ | API key or bearer token to authorize against the provider |
| `PORT` | ❌ | Port for the HTTP server (defaults to `3000`) |
| `LOG_PRETTY` | ❌ | Pretty-print logs (default `true`) |

Create a `.env` file with the required variables:

```bash
cp .env.example .env
```

### Install dependencies

```bash
npm install
```

### Run the server

```bash
npm start
```

The API will be available at `http://localhost:3000/api/location` (or the port you set).

## API Reference

### `GET /api/location`

Retrieves the real-time location data for a given MSISDN.

#### Query Parameters

| Name | Required | Description |
| --- | --- | --- |
| `msisdn` | ✅ | MSISDN in E.164 format (`+` prefix optional) |

#### Response Example

```json
{
  "msisdn": "+1234567890",
  "location": {
    "lat": 40.7128,
    "lon": -74.0060,
    "timestamp": "2024-03-19T12:34:56Z"
  }
}
```

#### Error Responses

- `400 Bad Request`: Invalid MSISDN format
- `404 Not Found`: Provider cannot locate subscriber
- `503 Service Unavailable`: Provider service is unreachable
- `500 Internal Server Error`: Unhandled errors

## Development

- Use `npm run dev` with a watcher (e.g. nodemon) for iterative development.
- Add tests under `__tests__` directory and run them via `npm test`.

## License

MIT
