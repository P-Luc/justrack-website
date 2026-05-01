#!/usr/bin/env bash
# Generates an Ed25519 keypair for signing Justrack licenses.
# Writes the raw 32-byte public key to rustracker/src-tauri/keys/license_pub.key
# and prints the base64-encoded private key to stdout.
#
# Usage: ./scripts/gen-license-keys.sh [path/to/license_pub.key]
#
# LibreSSL (/usr/bin/openssl on macOS) does NOT support Ed25519 — use Homebrew's
# openssl.
set -euo pipefail

OPENSSL="${OPENSSL:-/opt/homebrew/opt/openssl/bin/openssl}"
if [ ! -x "$OPENSSL" ]; then
  OPENSSL="$(command -v openssl)"
fi
if ! "$OPENSSL" list -algorithms 2>&1 | grep -q Ed25519; then
  echo "ERROR: $OPENSSL does not support Ed25519. Install via 'brew install openssl'." >&2
  exit 1
fi

OUT_PUB="${1:-../rustracker/src-tauri/keys/license_pub.key}"
TMP_PRIV="$(mktemp)"
TMP_PUB="$(mktemp)"
trap 'rm -f "$TMP_PRIV" "$TMP_PUB"' EXIT

"$OPENSSL" genpkey -algorithm Ed25519 -outform DER -out "$TMP_PRIV"
"$OPENSSL" pkey -in "$TMP_PRIV" -inform DER -pubout -outform DER -out "$TMP_PUB"

mkdir -p "$(dirname "$OUT_PUB")"
tail -c 32 "$TMP_PUB" > "$OUT_PUB"
PRIV_B64="$(tail -c 32 "$TMP_PRIV" | base64)"

echo "Public key written to: $OUT_PUB"
echo ""
echo "Private key (base64, 32 bytes) — store in 1Password and Cloudflare:"
echo "  $PRIV_B64"
echo ""
echo "Install in Cloudflare:"
echo "  echo -n '$PRIV_B64' | bunx wrangler secret put LICENSE_SIGNING_KEY"
