<#
.SYNOPSIS
    Update the Foxinsearch changelog and Hugo data using Rivet.
.EXAMPLE
    ./tools/rebuild-changelog.ps1 -RivetRoot ../rivet -DryRun
#>
[CmdletBinding()]
param(
    [string]$RivetRoot = $env:RIVET_ROOT,
    [string]$FromTag,
    [switch]$DryRun
)

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

$repository = [System.IO.Path]::GetFullPath([System.IO.Path]::Combine($PSScriptRoot, '..'))
$configPath = [System.IO.Path]::Combine($repository, '.rivet', 'repo_config.json')
if ([string]::IsNullOrWhiteSpace($RivetRoot)) {
    $RivetRoot = [System.IO.Path]::Combine($repository, 'rivet')
}
$runner = [System.IO.Path]::Combine([System.IO.Path]::GetFullPath($RivetRoot), 'run.ps1')
if (-not [System.IO.File]::Exists($runner)) {
    throw 'Set RIVET_ROOT or pass -RivetRoot with the path to a Rivet checkout containing run.ps1.'
}

if ([string]::IsNullOrWhiteSpace($FromTag)) {
    $tags = @(& git -C $repository tag --merged HEAD --sort=-version:refname)
    if ($LASTEXITCODE -ne 0) { throw 'Unable to list reachable release tags.' }
    $FromTag = $tags | Where-Object { $_ -match '^v?\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$' -and $_ -notmatch '-snapshot$' } | Select-Object -First 1
    if ([string]::IsNullOrWhiteSpace($FromTag)) {
        $config = [System.IO.File]::ReadAllText($configPath) | ConvertFrom-Json
        $FromTag = $config.changelogBaseline
    }
}

& $runner -RepositoryRoot $repository -ConfigPath $configPath -FromTag $FromTag `
    -UpdateReleaseDocs -UpdateChangelogJson -SkipVersion -SkipReadmeMetadata `
    -SkipTableOfContents -SkipReadmeValidation -DisableCommitAuthors `
    -Exclude @('docs:*', 'chore(rivet):*') -DryRun:$DryRun -UpdateMergeRequest -PrepRelease
