# Runs the same checks as GitHub on this computer
$root = Split-Path $PSScriptRoot
$failed = @()

node "$PSScriptRoot/check-repo.cjs"
if ($LASTEXITCODE -ne 0) { $failed += 'repository check' }

node --test "$root/tests/site.test.cjs"
if ($LASTEXITCODE -ne 0) { $failed += 'website tests' }

if ($failed) { Write-Host "FAILED: $($failed -join ', ')" -ForegroundColor Red; exit 1 }
Write-Host 'Everything passed' -ForegroundColor Green
