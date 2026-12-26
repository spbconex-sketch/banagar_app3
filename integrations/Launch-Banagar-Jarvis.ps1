# Runs as the current Windows user. No administrator privileges and no public listener.
[CmdletBinding()]
param([string]$Root = "$env:LOCALAPPDATA\Banagar\integrations")
$ErrorActionPreference='Stop'
$rootFull=[IO.Path]::GetFullPath($Root)
$settings=Join-Path $rootFull 'settings.json'
$start=Join-Path $PSScriptRoot 'Start-Banagar-Services.ps1'
$install=Join-Path $PSScriptRoot 'Install-Banagar-Services.ps1'
foreach($tool in @('node','ollama','git','uv')) {
  if(!(Get-Command $tool -ErrorAction SilentlyContinue)){throw "Required tool missing: $tool. Install it first, then reopen PowerShell."}
}
if([int](& node -p "process.versions.node.split('.')[0]") -lt 22){throw 'Node.js 22 or newer required.'}
function Start-Local($script,[switch]$Jarvis) {
  $args=@('-NoProfile','-ExecutionPolicy','RemoteSigned','-NoExit','-File',('"' + $script + '"'),'-Root',('"' + $rootFull + '"'))
  if($Jarvis){$args+='-Jarvis'}
  Start-Process powershell.exe -ArgumentList $args
}
function Test-LocalPort([int]$Port) {
  $client=[Net.Sockets.TcpClient]::new()
  try { $ar=$client.BeginConnect('127.0.0.1',$Port,$null,$null);if(!$ar.AsyncWaitHandle.WaitOne(500)){return $false};$client.EndConnect($ar);return $true } catch {return $false} finally {$client.Dispose()}
}
if(!(Test-LocalPort 11434)){
  Start-Process ollama -ArgumentList 'serve'
  for($i=0;$i -lt 30 -and !(Test-LocalPort 11434);$i++){Start-Sleep -Seconds 1}
}
if(!(Test-LocalPort 11434)){throw 'Ollama not responding locally. Open Ollama and retry.'}
$installed=@((& ollama list) | ForEach-Object { ($_ -split '\s+')[0] })
if($LASTEXITCODE -ne 0){throw 'Cannot list local models.'}
$preferred=@('qwen2.5:7b','qwen2.5:3b','qwen2.5:14b') | Where-Object { $installed -contains $_ } | Select-Object -First 1
if(!$preferred){throw 'No supported Qwen model. Run ollama pull qwen2.5:3b (downloads model), then retry.'}
$cfg=$null
if(Test-Path $settings){$cfg=Get-Content -Raw -Encoding UTF8 $settings|ConvertFrom-Json}
if(!$cfg -or !$cfg.jarvis.enabled -or !(Test-Path (Join-Path $rootFull 'OpenJarvis'))){
  if((Read-Host 'Install pinned OpenJarvis and its dependencies now? [y/N]') -notmatch '^[yY]$'){return}
  & $install -Root $rootFull -InstallJarvis
  $cfg=Get-Content -Raw -Encoding UTF8 $settings|ConvertFrom-Json
}
if($cfg.workspace -ne 'main' -or !$cfg.gatewayKey -or !$cfg.jarvis.key){throw 'Private main workspace configuration is incomplete. Do not share settings.'}
if($cfg.jarvis.model -ne 'auto' -and $cfg.jarvis.model -and ($installed -notcontains $cfg.jarvis.model)){throw 'Configured model not installed. Review private settings or install that model.'}
if(!(Test-LocalPort 17829)){Start-Local $start -Jarvis}
if(!(Test-LocalPort 17828)){Start-Local $start}
$result=$null
$headers=@{Authorization='Bearer '+$cfg.gatewayKey;Origin='https://spbconex-sketch.github.io'}
$body=@{workspace='main';op='status';body=@{}}|ConvertTo-Json -Compress
for($i=0;$i -lt 25;$i++){
  try {$result=Invoke-RestMethod -Uri 'http://127.0.0.1:17828/v1/business' -Method Post -Headers $headers -ContentType 'application/json' -Body $body -TimeoutSec 5;if($result.ok -and $result.jarvis.ok){break}}catch{}
  Start-Sleep -Seconds 2
}
if(!$result -or !$result.ok){throw 'Private gateway not responding or key mismatch. Inspect the gateway window; do not share the key.'}
Write-Host 'Private gateway: connected.'
if($result.jarvis.ok){Write-Host ('OpenJarvis model: '+$result.jarvis.model)}else{Write-Warning 'Gateway ready, OpenJarvis not ready. Inspect the Jarvis console and installed model.'}
try {$voice=Invoke-RestMethod -Uri 'http://127.0.0.1:17827/health' -Headers @{Origin='http://127.0.0.1:17827';'X-Banagar'='1'} -TimeoutSec 4;Write-Host 'Local voice service responded.'}catch{Write-Warning 'Voice service not responding. Start windows-voice/Start.cmd after its installation.'}
if((Read-Host 'Copy only local gateway key to Windows clipboard for Banagar? [y/N]') -match '^[yY]$'){Set-Clipboard -Value ([string]$cfg.gatewayKey);Write-Host 'Paste into Banagar Hadi/Jarvis, then clear the clipboard. Never send it in chat.'}
Write-Host 'Keep service windows open. Open Banagar > Hadi/Jarvis > Connect > Persian response test.'
