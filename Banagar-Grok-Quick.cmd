@echo off
setlocal
title Banagar - Grok Quick Setup
echo BANAGAR - Secure Grok setup
echo Use only your full API key from https://console.x.ai/
echo The key is hidden, never stored, and sent only to api.grok.com.
powershell.exe -NoLogo -NoProfile -Command "$ErrorActionPreference='Stop'; $key=$null; $ptr=[IntPtr]::Zero; try { $key=Read-Host 'Enter full Grok API key (hidden)' -AsSecureString; $ptr=[Runtime.InteropServices.Marshal]::SecureStringToBSTR($key); $plain=[Runtime.InteropServices.Marshal]::PtrToStringBSTR($ptr); if($plain -notmatch '^xai-[A-Za-z0-9_-]{20,}$' -or $plain -match '^xai-realtime-client-secret-'){throw 'Invalid key'}; $body=@{expires_after=@{seconds=300}} | ConvertTo-Json -Compress; $result=Invoke-RestMethod -Method Post -Uri 'https://api.grok.com/v1/realtime/client_secrets' -Headers @{Authorization=('Bearer '+$plain)} -ContentType 'application/json' -Body $body -TimeoutSec 30 -MaximumRedirection 0; $code=$result.value; if($code -notmatch '^xai-realtime-client-secret-[A-Za-z0-9._~-]+$'){throw 'Invalid token'}; Write-Host 'Temporary code is valid for 5 minutes. Paste only into Banagar Grok.' -ForegroundColor Cyan; if((Read-Host 'Copy temporary code to clipboard? (Y/N)') -eq 'Y'){try{Set-Clipboard -Value $code; Write-Host 'Copied. Open Banagar and use Paste temporary code.'}catch{Write-Host 'Clipboard unavailable; copy the code shown below.'; Write-Host $code}}else{Write-Host $code}; Write-Host 'Do not share this code with anyone. Clear clipboard after use.'; exit 0 } catch { $http=$null; try{$http=[int]$_.Exception.Response.StatusCode}catch{}; if($http){Write-Host ('HTTP status: '+$http) -ForegroundColor Yellow}; Write-Host 'Could not issue temporary code. Check key, API credits, Voice permission and internet.' -ForegroundColor Yellow; exit 1 } finally { $plain=$null; $result=$null; $code=$null; if($ptr -ne [IntPtr]::Zero){[Runtime.InteropServices.Marshal]::ZeroFreeBSTR($ptr)}; if($key){$key.Dispose()} }"
set RESULT=%ERRORLEVEL%
echo.
pause
exit /b %RESULT%
