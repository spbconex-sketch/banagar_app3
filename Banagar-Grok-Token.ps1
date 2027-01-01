# Creates a 5-minute browser credential. Never installs or changes Windows/Google credentials.
$ErrorActionPreference = 'Stop'
$key = Read-Host 'Enter your full xAI API key (hidden; never saved)' -AsSecureString
$ptr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($key)
try {
  $plain = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($ptr)
  if ($plain -notmatch '^xai-[A-Za-z0-9_-]{20,}$' -or $plain -match '^xai-realtime-client-secret-') { throw 'Enter the actual full API key from the xAI dashboard.' }
  $r = Invoke-RestMethod -Method Post -Uri 'https://api.grok.com/v1/realtime/client_secrets' -Headers @{Authorization="Bearer $plain"} -ContentType 'application/json' -Body '{"expires_after":{"seconds":300}}' -TimeoutSec 30
  if ($r.value -notmatch '^xai-realtime-client-secret-[A-Za-z0-9._~-]+$') { throw 'Unexpected client credential format. Do not copy the full API key.' }
  Write-Host 'Temporary Grok code (valid for five minutes; paste only in the Banagar Grok screen):'
  Write-Host $r.value
} catch {
  Write-Host 'Could not create a temporary code. Check the full API key, Voice API permission, Internet and credit.' -ForegroundColor Yellow
  exit 1
} finally {
  $plain=$null; $r=$null
  [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($ptr)
  $key.Dispose()
}
