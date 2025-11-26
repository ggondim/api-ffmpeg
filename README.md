# api-ffmpeg

Video conversion API using `ffmpeg`, built with Bun and TypeScript.

This service exposes a minimal HTTP endpoint that accepts a file (`multipart/form-data`) and returns the converted file (for example, MOV -> MP4). Conversion is performed by calling the `ffmpeg` binary inside the container or on the host.

---

## Key features

- Bun-based HTTP server (TypeScript)
- `POST /convert` endpoint (multipart/form-data)
- Uses `ffmpeg` for conversions (default: `libx264` for video, `aac` for audio)
- Docker image based on `oven/bun` with `ffmpeg` installed
- Supports conversion options: `bitrate`, `preset`, `maxrate`, `bufsize`, `noAudio`

## Requirements

- Docker & Docker Compose (recommended)
- Bun (optional, to run locally)
- `ffmpeg` (required if running without Docker; Docker image includes it)

## Environment variables

- `PORT` (default: `3000`) — server listen port
- `CONCURRENCY_LIMIT` (default: `5`) — concurrency limit for conversions

## Running (production / Docker)

Build and start with Docker Compose:

```bash
docker compose up --build -d
```

View logs:

```bash
docker compose logs -f
```

Example `curl` request (replace `test/videoComSom.mp4` with your file):

```bash
curl -s -X POST "http://localhost:3000/convert" \
  -F "file=@test/videoComSom.mp4;type=video/mp4" \
  -F "from=mp4" \
  -F "to=mp4" \
  -o converted.mp4
```

Example with conversion parameters:

```bash
curl -X POST "http://localhost:3000/convert" \
  -F "file=@test/videoComSom.mp4;type=video/mp4" \
  -F "from=mp4" -F "to=mp4" \
  -F "noAudio=true" \
  -F "bitrate=1000k" \
  -F "preset=slow" \
  -F "maxrate=1200k" \
  -F "bufsize=2400k" \
  -o converted.mp4
```

## Running locally (without Docker)

Install dependencies with Bun:

```bash
bun install
```

Start the server:

```bash
bun run src/server.ts
```

> Note: running locally requires `ffmpeg` installed on the host.

## Form fields (multipart/form-data)

- `file` — file to convert
- `from` — source extension (e.g. `mov`, `mp4`)
- `to` — target extension (e.g. `mp4`)
- `noAudio` — optional: `true` or `1` to strip audio
- `bitrate` — optional: target video bitrate (e.g. `1000k`)
- `preset` — optional: x264 preset (e.g. `veryfast`, `slow`)
- `maxrate` — optional: ffmpeg `-maxrate` value
- `bufsize` — optional: ffmpeg `-bufsize` value

## API behavior

- On success, the service returns the binary content of the converted file with a `Content-Disposition` header suggesting a filename.
- The server also saves the converted file to the project `./test` directory. It will not overwrite an existing file — it appends `-converted-<timestamp>` when necessary.
- On failure, the API returns JSON with diagnostic details (for example, `stderr` from `ffmpeg`).

## Testing with `httpyac`

An example request file is included at `test/convert_request.http` for use with `httpyac`:

```bash
httpyac send ./test/convert_request.http --output body --silent > ./test/converted.mp4
```

## Operational notes

- `ffmpeg` can output messages to stdout/stderr; the API attempts to return the output file even if `ffmpeg` writes warnings to stderr.
- If conversion fails and no output file is produced, the service returns `ffmpeg` output to help debugging.
- Tune `CONCURRENCY_LIMIT` for your environment. For high throughput, consider queuing (Redis, RabbitMQ) and worker processes.

## Security

- Do not process untrusted uploads on hosts with access to sensitive resources. Even in containers, validate and sanitize uploads where possible.
- Limit maximum upload size and validate file extensions before processing.

## Production recommendations

- Deploy in a container orchestration platform (Kubernetes, ECS) and use queues for long-running jobs.
- Use object storage (S3, Azure Blob) for input/output persistence instead of container local disk.
- Protect the endpoint with authentication and monitor usage.

## Project structure

Key files:

- `src/server.ts` — Bun server entrypoint
- `src/lib/convert.ts` — conversion logic using `ffmpeg`
- `src/common/class/FileTemp.ts` — temporary file helper
- `Dockerfile` — image and system dependencies (ffmpeg)
- `docker-compose.yml` — local orchestration

## License

This project is licensed under the MIT License. See the `LICENSE` file for details.
