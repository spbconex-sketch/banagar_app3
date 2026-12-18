#!/usr/bin/env bash
# Owner-operated signing setup. Never run with bash -x; never share passwords or keys.
set +x
set -euo pipefail
umask 077
export LC_ALL=C
repo=spbconex-sketch/banagar_app3
alias_name=banagar_automation
pin_name=BANAGAR_APP_EXPECTED_CERT_SHA256
secret_names=(BANAGAR_APP_KEYSTORE_B64 BANAGAR_APP_STORE_PASSWORD BANAGAR_APP_KEY_ALIAS BANAGAR_APP_KEY_PASSWORD)
dir="$HOME/.banagar-signing"
key="$dir/banagar-automation.p12"

fail() { printf '\nSTOP: %s\n' "$*" >&2; exit 1; }
for cmd in gh keytool base64 sha256sum cmp; do
  command -v "$cmd" >/dev/null || fail "Missing command: $cmd"
done
[[ -t 0 ]] || fail "Open Termux and run directly (interactive terminal required)."
[[ "$(gh api user --jq .login)" == "spbconex-sketch" ]] || fail "Sign in to GitHub as spbconex-sketch first."
[[ "$(gh api "repos/$repo" --jq .permissions.admin)" == "true" ]] || fail "Repository administrator permission required."
secret_list="$(gh secret list --repo "$repo" --json name --jq '.[].name')"
variable_list="$(gh variable list --repo "$repo" --json name --jq '.[].name')"
has_name() { grep -Fxq -- "$1" <<<"$2"; }
existing=0
for name in "${secret_names[@]}"; do
  if has_name "$name" "$secret_list"; then existing=$((existing+1)); fi
done
pin=""
if has_name "$pin_name" "$variable_list"; then
  pin="$(gh api "repos/$repo/actions/variables/$pin_name" --jq .value)"
  [[ "$pin" =~ ^[0-9a-f]{64}$ ]] || fail "Existing certificate pin has an unexpected format. No changes made."
fi
if [[ $existing -eq 4 && -n "$pin" && ! -f "$key" ]]; then
  printf '\nEXISTING_SIGNING_CONFIG_FOUND: no new key generated; no existing secrets changed.\n'
  printf 'Ask the maintainer to verify the existing configuration and ensure the original key backup is available.\n'
  exit 0
fi
if [[ $existing -gt 0 && -z "$pin" ]]; then
  fail "Existing signing secrets found without a public certificate pin. No secrets overwritten."
fi
if [[ -n "$pin" && ! -f "$key" ]]; then
  fail "Existing certificate pin found. Restore the original encrypted key; never generate a replacement."
fi
mkdir -p "$dir"
chmod 700 "$dir"
printf '\nBANAGAR permanent Android signing key (new integrated app only)\n'
printf 'The existing black BANAGAR app and its backup are NOT changed.\n'
printf 'Keep a password from your password manager, at least 20 ASCII letters/digits or ._~- .\n'
printf 'Keep the encrypted key backup and the password separately. Never send either in chat.\n'
if [[ "${1:-}" == "--generate" && ! -f "$key" && -z "$pin" && $existing -eq 0 ]]; then
  command -v od >/dev/null || fail "Random generator unavailable."
  BANAGAR_SETUP_PASSWORD="$(od -An -v -N24 -tx1 /dev/urandom | tr -d ' \n')"
  [[ "$BANAGAR_SETUP_PASSWORD" =~ ^[0-9a-f]{48}$ ]] || fail "Random password generation failed."
  printf '\nNEW PRIVATE PASSWORD (save in your password manager, DO NOT photograph or share):\n%s\n' "$BANAGAR_SETUP_PASSWORD"
  printf 'Long-press and copy the password. Save it privately BEFORE continuing.\n'
  read -r -p 'After saving, press Enter to continue automatically (Ctrl+C cancels). ' _
  # Clear visible output and scrollback where supported; never claim secure erasure.
  printf '\033[2J\033[H\033[3J'
  printf 'Password saved? Continuing with the generated password.\n'
else
  if [[ -f "$key" ]]; then
    printf 'Existing local key found; enter its original password.\n'
  fi
  read -r -s -p 'Keystore password (typing is hidden): ' BANAGAR_SETUP_PASSWORD
  printf '\n'
  [[ "$BANAGAR_SETUP_PASSWORD" =~ ^[A-Za-z0-9._~-]{20,}$ ]] || fail "Use a strong password at least 20 characters, letters/digits or ._~-."
  read -r -s -p 'Confirm same password: ' confirmation
  printf '\n'
  [[ "$confirmation" == "$BANAGAR_SETUP_PASSWORD" ]] || fail "Passwords did not match. Nothing uploaded."
  unset confirmation
fi
export BANAGAR_SETUP_PASSWORD
trap 'unset BANAGAR_SETUP_PASSWORD' EXIT
if [[ ! -f "$key" ]]; then
  keytool -genkeypair -keyalg RSA -keysize 3072 -sigalg SHA256withRSA -validity 12000 \
    -dname 'CN=BANAGAR Automation' -alias "$alias_name" -storetype PKCS12 \
    -keystore "$key" -storepass:env BANAGAR_SETUP_PASSWORD -keypass:env BANAGAR_SETUP_PASSWORD
fi
chmod 600 "$key"
fingerprint="$(keytool -exportcert -storetype PKCS12 -keystore "$key" -alias "$alias_name" \
  -storepass:env BANAGAR_SETUP_PASSWORD | sha256sum | cut -d' ' -f1)"
[[ "$fingerprint" =~ ^[0-9a-f]{64}$ ]] || fail "Cannot fingerprint local key."
if [[ -n "$pin" && "$pin" != "$fingerprint" ]]; then
  fail "Local key does not match the existing GitHub certificate pin. No changes made."
fi
# Backup must exist before a new identity is registered. It is an encrypted PKCS12, not a plaintext key.
if [[ ! -d "$HOME/storage/downloads" ]]; then
  command -v termux-setup-storage >/dev/null || fail "Termux shared storage setup unavailable."
  termux-setup-storage
  read -r -p 'Grant Termux file permission, then press Enter. ' _
fi
[[ -d "$HOME/storage/downloads" ]] || fail "Downloads folder not available. No key uploaded."
backup="$HOME/storage/downloads/BANAGAR-SIGNING-${fingerprint:0:12}.p12"
if [[ -e "$backup" ]]; then
  cmp -s "$key" "$backup" || fail "Backup filename already exists with different content. No overwrite."
else
  (set -o noclobber; cat "$key" > "$backup") || fail "Cannot create encrypted backup."
  cmp -s "$key" "$backup" || fail "Encrypted backup copy failed."
fi
printf '\nEncrypted backup: Downloads/%s\n' "${backup##*/}"
printf 'Keep this file privately and copy it to a second trusted backup location later.\n'
# Recheck metadata before saving; the pin is registered first for safe retry.
secret_list="$(gh secret list --repo "$repo" --json name --jq '.[].name')"
variable_list="$(gh variable list --repo "$repo" --json name --jq '.[].name')"
if has_name "$pin_name" "$variable_list"; then
  [[ "$(gh api "repos/$repo/actions/variables/$pin_name" --jq .value)" == "$fingerprint" ]] || fail "GitHub certificate pin changed. No secrets overwritten."
else
  for name in "${secret_names[@]}"; do
    if has_name "$name" "$secret_list"; then fail "Existing secret appeared without a pin. No changes made."; fi
  done
  gh variable set "$pin_name" --repo "$repo" --body "$fingerprint"
fi
# No secrets printed, no secret values in command-line arguments, no existing secret overwritten.
if ! has_name BANAGAR_APP_KEYSTORE_B64 "$secret_list"; then
  base64 -w0 "$key" | gh secret set BANAGAR_APP_KEYSTORE_B64 --repo "$repo"
fi
if ! has_name BANAGAR_APP_STORE_PASSWORD "$secret_list"; then
  printf '%s' "$BANAGAR_SETUP_PASSWORD" | gh secret set BANAGAR_APP_STORE_PASSWORD --repo "$repo"
fi
if ! has_name BANAGAR_APP_KEY_ALIAS "$secret_list"; then
  printf '%s' "$alias_name" | gh secret set BANAGAR_APP_KEY_ALIAS --repo "$repo"
fi
if ! has_name BANAGAR_APP_KEY_PASSWORD "$secret_list"; then
  printf '%s' "$BANAGAR_SETUP_PASSWORD" | gh secret set BANAGAR_APP_KEY_PASSWORD --repo "$repo"
fi
secret_list="$(gh secret list --repo "$repo" --json name --jq '.[].name')"
for name in "${secret_names[@]}"; do
  has_name "$name" "$secret_list" || fail "Signing setup incomplete. Retry with same local key and password."
done
[[ "$(gh api "repos/$repo/actions/variables/$pin_name" --jq .value)" == "$fingerprint" ]] || fail "Certificate pin verification failed."
unset BANAGAR_SETUP_PASSWORD
printf '\nBANAGAR_SIGNING_READY\n'
printf 'Public certificate SHA-256: %s\n' "$fingerprint"
printf 'Configuration names verified; signed CI build must still verify the actual signing key.\n'
printf 'No APK installed, no existing app removed. Send only BANAGAR_SIGNING_READY to the maintainer.\n'
