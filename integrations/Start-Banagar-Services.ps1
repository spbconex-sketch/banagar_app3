[CmdletBinding()]
param([string]$Root = "$env:LOCALAPPDATA\Banagar\integrations",[switch]$Jarvis)
$ErrorActionPreference='Stop'
$env:BANAGAR_INTEGRATIONS_CONFIG=Join-Path $Root 'settings.json'
$data=Get-Content -Raw -Encoding UTF8 $env:BANAGAR_INTEGRATIONS_CONFIG|ConvertFrom-Json
if($Jarvis){
 if(!$data.jarvis.enabled){throw 'Install OpenJarvis first.'}
 $env:OPENJARVIS_CONFIG=Join-Path $Root 'jarvis.toml'
 $env:OPENJARVIS_HOME=Join-Path $Root 'jarvis-data'
 $env:OPENJARVIS_API_KEY=$data.jarvis.key
 $env:DO_NOT_TRACK='1'
 $model=$data.jarvis.model
 if(!$model -or $model -eq 'auto'){
  $installed=@((& ollama list) | ForEach-Object { ($_ -split '\s+')[0] })
  if($LASTEXITCODE -ne 0){throw 'Ollama is not ready.'}
  $model=@('qwen2.5:7b','qwen2.5:3b','qwen2.5:14b') | Where-Object { $installed -contains $_ } | Select-Object -First 1
  if(!$model){throw 'No supported Qwen model installed. Run ollama pull qwen2.5:3b first.'}
 }
 Push-Location (Join-Path $Root 'OpenJarvis')
 try { & uv run --no-sync jarvis serve --host 127.0.0.1 --port 17829 --engine ollama --model $model --agent simple } finally {Pop-Location}
}else{
 & node (Join-Path $PSScriptRoot 'gateway.cjs')
}
