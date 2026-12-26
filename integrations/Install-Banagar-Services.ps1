# Run as the normal Windows user. No elevation, no deleting/replacing existing folders.
[CmdletBinding()]
param([string]$Root = "$env:LOCALAPPDATA\Banagar\integrations", [ValidatePattern('^(main|w[a-z0-9]{1,60})$')][string]$Workspace='main', [switch]$InstallJarvis, [switch]$PrepareWacrm, [switch]$PrepareStrongerPersianModel)
$ErrorActionPreference='Stop'
function Check-Exit($action) { if($LASTEXITCODE -ne 0){throw "$action failed ($LASTEXITCODE). Existing files were not removed."} }
function Checkout-Pinned($name,$url,$sha){
  $dest=Join-Path $Root $name
  if(Test-Path $dest){
    $actual=(& git -C $dest rev-parse HEAD); Check-Exit 'Check existing checkout'
    if($actual -ne $sha){throw "Existing $name has different revision; use another folder instead of overwriting."}
    return $dest
  }
  & git clone --no-checkout --filter=blob:none $url $dest; Check-Exit 'Clone'
  & git -C $dest fetch --depth 1 origin $sha; Check-Exit 'Fetch exact source'
  & git -C $dest checkout --detach $sha; Check-Exit 'Checkout'
  return $dest
}
$null=Get-Command git
$null=New-Item -ItemType Directory -Force $Root
$settings=Join-Path $Root 'settings.json'
if(!(Test-Path $settings)){
  $bytes=New-Object byte[] 32; $rng=[Security.Cryptography.RandomNumberGenerator]::Create()
  try{$rng.GetBytes($bytes);$gateway=[BitConverter]::ToString($bytes).Replace('-','').ToLowerInvariant();$rng.GetBytes($bytes);$jarvis=[BitConverter]::ToString($bytes).Replace('-','').ToLowerInvariant()}finally{$rng.Dispose()}
  $data=@{workspace=$Workspace;gatewayKey=$gateway;jarvis=@{enabled=$false;key=$jarvis;model='auto'};crm=@{}}
  $json=ConvertTo-Json $data -Depth 6
  [IO.File]::WriteAllText($settings,$json,[Text.UTF8Encoding]::new($false))
  # Restrict secrets to the current Windows user and SYSTEM.
  $me=[Security.Principal.WindowsIdentity]::GetCurrent().Name
  & icacls $settings /inheritance:r /grant:r "${me}:(F)" 'SYSTEM:(F)' | Out-Null; Check-Exit 'Protect settings'
}
$data=Get-Content -Raw -Encoding UTF8 $settings | ConvertFrom-Json
if($data.workspace -ne $Workspace){throw 'Workspace mismatch; use a different installation directory.'}
if($InstallJarvis){
  $null=Get-Command uv
  $dest=Checkout-Pinned 'OpenJarvis' 'https://github.com/open-jarvis/openjarvis.git' 'd5ec4b29e72056fb3f965e0697651de50f9911b4'
  Push-Location $dest
  try { & uv sync --extra server; Check-Exit 'OpenJarvis dependencies' } finally {Pop-Location}
  $config=Join-Path $Root 'jarvis.toml'
  if(!(Test-Path $config)){
    @'
[engine]
default = "ollama"
[intelligence]
default_model = "qwen2.5:7b"
[agent]
default_agent = "simple"
[server]
host = "127.0.0.1"
port = 17829
[analytics]
enabled = false
'@ | Set-Content -Encoding ASCII $config
  }
  $data.jarvis.enabled=$true
  [IO.File]::WriteAllText($settings,(ConvertTo-Json $data -Depth 6),[Text.UTF8Encoding]::new($false))
}
if($PrepareStrongerPersianModel){
  $null=Get-Command ollama
  Write-Host 'Optional 14B download (large model; existing 7B stays installed). Select it in Banagar only when ready.'
  & ollama pull qwen2.5:14b; Check-Exit 'Prepare optional Persian model'
}
if($PrepareWacrm){
  $dest=Checkout-Pinned 'WACRM' 'https://github.com/ArnasDon/wacrm.git' 'd5b642f01c03696e4fa9b886e89721cfa82b1ba5'
  Write-Host "WACRM source ready: $dest"
  Write-Host "Configure private Supabase and Meta account, apply upstream migrations and run npm ci / npm run build following README. No DB credentials or messages are created automatically."
}
Write-Host "Private configuration: $settings"
Write-Host "OpenJarvis and existing Ollama model are separate from Banagar-HUB. Run Start-Banagar-Services.ps1 after setup."
