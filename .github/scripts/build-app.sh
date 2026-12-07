#!/usr/bin/env bash
# Build the app the suite runs against, in containers, on a CI runner or a machine with Docker (or
# Podman as `docker`): nothing is installed on the host.
#
#   1. A toolchain image (Dockerfile.toolchain): the installer's CLI, Rust with a C linker and Node.js, pinned.
#   2. PostgreSQL and Mailpit, each in its own container, on a network of the build.
#   3. A new app made by the installer (`laravel new <name> --rust`), the framework pinned in Cargo.lock,
#      the test app of this pack put on it (test-app/apply.sh), the front end and the app built,
#      the database migrated and seeded with the accounts of cucumber.js.
#   4. The app served in production mode at http://127.0.0.1:${APP_PORT}, Mailpit at
#      http://127.0.0.1:${MAIL_PORT}.
#
# Every container is capped (memory); the compiler runs two jobs at a time so the build fits.
# Run it again to start from nothing. .github/scripts/app.sh puts the app down or up, restarts it in
# debug mode, and removes everything.
set -euo pipefail

here="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
root="$(cd "${here}/../.." && pwd)"
NAME="${BUILD_NAME:-laravel-rust-steps}"
SITE_DIR="${SITE_DIR:-${root}/../laravel-rust-app}"
APP_PORT="${APP_PORT:-8000}"
MAIL_PORT="${MAIL_PORT:-8125}"
FRAMEWORK_VERSION="${FRAMEWORK_VERSION:-0.2.0}"
IMAGE="${NAME}-toolchain:1"

docker build -q -t "${IMAGE}" -f "${here}/Dockerfile.toolchain" "${here}" > /dev/null
"${here}/app.sh" remove > /dev/null 2>&1 || true
[ -d "${SITE_DIR}" ] && chmod -R u+w "${SITE_DIR}"
rm -rf "${SITE_DIR}" && mkdir -p "${SITE_DIR}"
SITE_DIR="$(cd "${SITE_DIR}" && pwd)"
mkdir -p "${SITE_DIR}/home"

docker network create "${NAME}" > /dev/null
docker run -d --name "${NAME}-db" --network "${NAME}" --memory 512m \
  -e POSTGRES_HOST_AUTH_METHOD=trust -e POSTGRES_DB=laravel postgres:17 > /dev/null
docker run -d --name "${NAME}-mail" --network "${NAME}" --memory 128m \
  -p "127.0.0.1:${MAIL_PORT}:8025" axllent/mailpit:v1.29 > /dev/null
docker run -d --name "${NAME}-app" --network "${NAME}" --memory 2560m --memory-swap 2560m \
  --user "$(id -u):$(id -g)" -p "127.0.0.1:${APP_PORT}:8000" \
  -v "${SITE_DIR}:/work" -v "${root}/test-app:/test-app:ro" -w /work \
  "${IMAGE}" sleep infinity > /dev/null

run() { docker exec "${NAME}-app" bash -c "$1" < /dev/null; }

echo "Making a new app with the installer ($(run 'laravel --version'), Rust ${FRAMEWORK_VERSION} of the framework)."
# The CLI compiles the app as its last step; it reports a failed compile but leaves the app. The build
# below compiles it again and fails for real.
run 'laravel new app --rust' || true
run 'test -f app/Cargo.toml' || { echo "The installer made no app." >&2; exit 1; }
run "cd app && cargo update -p laravel-rust --precise ${FRAMEWORK_VERSION}"
run '/test-app/apply.sh app'

# Each key where the installer's .env has it (the first line of a key is the one the app reads), else at the end.
dotenv_set() {
  local file="$1" pair key ; shift
  for pair in "$@" ; do
    key="${pair%%=*}"
    if grep -qE "^#? ?${key}=" "${file}" ; then
      sed -i -E "0,/^#? ?${key}=.*/s||${pair//|/\\|}|" "${file}"
    else
      printf '%s\n' "${pair}" >> "${file}"
    fi
  done
}
dotenv_set "${SITE_DIR}/app/.env" "DATABASE_URL=postgres://postgres@${NAME}-db/laravel" MAIL_MAILER=smtp \
  "MAIL_HOST=${NAME}-mail" MAIL_PORT=1025 QUEUE_CONNECTION=sync "APP_URL=http://127.0.0.1:${APP_PORT}"

until docker exec "${NAME}-db" pg_isready -U postgres > /dev/null 2>&1; do sleep 1; done
# The binary is named after the package in Cargo.toml (the installer names it after the app).
run 'cd app && npm run build > /dev/null && cargo build && ln -sf "$(grep -m1 "^name" Cargo.toml | cut -d\" -f2)" target/debug/webship-app && ./target/debug/webship-app migrate -n --force && ./target/debug/webship-app db:seed -n --force'
"${here}/app.sh" start

echo "The app: http://127.0.0.1:${APP_PORT} (accounts member@example.com, unverified@example.com); its mail: http://127.0.0.1:${MAIL_PORT}"
echo "LAUNCH_URL=http://127.0.0.1:${APP_PORT}"
[ -n "${GITHUB_ENV:-}" ] && echo "LAUNCH_URL=http://127.0.0.1:${APP_PORT}" >> "${GITHUB_ENV}"
exit 0
