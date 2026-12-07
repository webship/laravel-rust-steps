#!/usr/bin/env bash
# The app .github/scripts/build-app.sh built: app.sh start | debug | logs | remove
#   start   serve it in production mode (APP_ENV=production, APP_DEBUG=false)
#   debug   serve it in debug mode, for the debug page lane (CUCUMBER_TAGS=@debug-page)
#   logs    the last lines the app wrote
#   remove  the containers and the network of the build
set -euo pipefail
NAME="${BUILD_NAME:-laravel-rust-steps}"
APP_PORT="${APP_PORT:-8000}"
run() { docker exec "${NAME}-app" bash -c "$1" < /dev/null; }

serve() {
  # The server writes its PID before it starts (a pattern match on its command line would also match the
  # shell that looks for it).
  run 'if [ -f /work/serve.pid ] ; then kill "$(cat /work/serve.pid)" 2> /dev/null || true ; rm -f /work/serve.pid ; fi'
  sleep 1
  docker exec -d -e APP_ENV="$1" -e APP_DEBUG="$2" -e SERVER_HOST=0.0.0.0 "${NAME}-app" \
    bash -c 'echo $$ > /work/serve.pid && cd app && exec ./target/debug/webship-app serve >> /work/serve.log 2>&1'
  for _ in $(seq 1 60); do
    curl -fs -o /dev/null "http://127.0.0.1:${APP_PORT}/up" && { echo "Served: APP_ENV=$1 APP_DEBUG=$2"; return 0; }
    sleep 1
  done
  echo "The app did not answer at http://127.0.0.1:${APP_PORT}/up." >&2
  tail -n 30 "$(docker inspect -f '{{range .Mounts}}{{if eq .Destination "/work"}}{{.Source}}{{end}}{{end}}' "${NAME}-app")/serve.log" >&2 || true
  return 1
}

case "${1:-}" in
  start) serve production false ;;
  debug) serve local true ;;
  logs) run 'tail -n 200 /work/serve.log' ;;
  remove)
    docker rm -f "${NAME}-app" "${NAME}-db" "${NAME}-mail" > /dev/null 2>&1 || true
    docker network rm "${NAME}" > /dev/null 2>&1 || true ;;
  *) sed -n '2,7p' "$0" >&2; exit 2 ;;
esac
