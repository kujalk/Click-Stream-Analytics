#!/bin/bash
set -e

echo "============================================="
echo "  CLICKSTREAM ANALYTICS DEMO"
echo "  Kafka + Go + Flink + React"
echo "============================================="
echo ""

# Check Docker
if ! command -v docker &> /dev/null; then
    echo "ERROR: Docker is required. Install from https://docker.com"
    exit 1
fi

if ! docker compose version &> /dev/null && ! docker-compose version &> /dev/null; then
    echo "ERROR: Docker Compose is required."
    exit 1
fi

COMPOSE_CMD="docker compose"
if ! docker compose version &> /dev/null 2>&1; then
    COMPOSE_CMD="docker-compose"
fi

echo ">> Building and starting all services..."
echo ""
$COMPOSE_CMD up --build -d

echo ""
echo ">> Waiting for services to initialize..."
sleep 5

echo ""
echo "============================================="
echo "  ALL SERVICES RUNNING!"
echo "============================================="
echo ""
echo "  Dashboard:       http://localhost:3000"
echo "  Click API:       http://localhost:8080"
echo "  WebSocket:       ws://localhost:8085/ws"
echo "  Flink UI:        http://localhost:8081"
echo ""
echo "  Health Checks:"
echo "    curl http://localhost:8080/health"
echo "    curl http://localhost:8085/health"
echo ""
echo "  Send a test click:"
echo '    curl -X POST http://localhost:8080/api/click \'
echo '      -H "Content-Type: application/json" \'
echo '      -d '"'"'{"session_id":"test","user_id":"u1","page":"/home","element":"btn","x":100,"y":200,"viewport_w":1920,"viewport_h":1080}'"'"
echo ""
echo "  Logs:"
echo "    $COMPOSE_CMD logs -f"
echo ""
echo "  Stop:"
echo "    $COMPOSE_CMD down"
echo "============================================="
