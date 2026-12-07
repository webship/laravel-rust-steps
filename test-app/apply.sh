#!/usr/bin/env bash
# Put the test app's pages on a new app of the installer: test-app/apply.sh <app folder>
#
# The installer's Rust app ships a welcome page and no accounts pages. This overlay adds, from the
# framework's own documentation, the pages the official starter kits of the PHP edition have (log in,
# register, forgot and reset password, email verification, password confirmation, a dashboard and the
# settings), an SMTP mailer for a local mail catcher, the password rules of production (12 characters,
# mixed case), the accounts seeder and one fixture route that fails (for the 500 and debug pages).
# The files of test-app/app/ are copied over the app's; tokio gets its `net` feature (the mailer opens a
# TCP connection); the app's stylesheet gets the class-based dark variant the appearance settings use.
# Run it again on the same app: it changes nothing more.
set -euo pipefail
here="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
app="${1:?Usage: test-app/apply.sh <app folder>}"
[ -f "${app}/Cargo.toml" ] && [ -f "${app}/src/app.rs" ] || { echo "${app} is not an app of the installer (no Cargo.toml or src/app.rs)." >&2; exit 1; }
cp -R "${here}/app/." "${app}/"
python3 - "${app}/Cargo.toml" <<'PYEOF'
import re, sys
p = sys.argv[1]
s = open(p).read()
m = re.search(r'^tokio = \{ version = "([^"]+)", features = \[([^\]]*)\] \}$', s, re.M)
if not m:
    sys.exit('Cargo.toml has no tokio line with features: add "net" to its features by hand.')
features = [f.strip().strip('"') for f in m.group(2).split(',') if f.strip()]
if 'net' not in features:
    features.append('net')
    s = s[:m.start()] + 'tokio = { version = "%s", features = [%s] }' % (m.group(1), ', '.join('"%s"' % f for f in features)) + s[m.end():]
    open(p, 'w').write(s)
PYEOF
css="${app}/resources/css/app.css"
grep -q 'custom-variant dark' "${css}" || printf '\n@custom-variant dark (&:where(.dark, .dark *));\n' >> "${css}"
echo "The test app is on ${app}."
