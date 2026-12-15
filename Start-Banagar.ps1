$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot
if ([int](node -p "process.versions.node.split('.')[0]") -lt 22) { throw 'Install Node.js 22 or newer.' }
$env:HOST='127.0.0.1'
$env:PORT='3000'
$key = Read-Host 'OpenAI API key (Enter for offline mode)' -AsSecureString
try {
 $env:OPENAI_API_KEY = [System.Net.NetworkCredential]::new('', $key).Password
 $env:BANAGAR_TEAM_TOKEN = [guid]::NewGuid().ToString('N') + [guid]::NewGuid().ToString('N')
 if ($key.Length) { Write-Host "Private team code for this session: $env:BANAGAR_TEAM_TOKEN" }
 Write-Host 'Open http://127.0.0.1:3000/index.html in your browser. Ctrl+C to stop.'
 node server.mjs
} finally {
 $env:OPENAI_API_KEY=$null
 $env:BANAGAR_TEAM_TOKEN=$null
 $key.Dispose()
}
