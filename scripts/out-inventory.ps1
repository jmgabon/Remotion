# out-inventory.ps1 — what is actually in out\ and why (read-only, deletes nothing)
# Usage (from the project root, e.g. .\scripts\out-inventory.ps1):
#   .\scripts\out-inventory.ps1              -> summary + every mp4 grouped by folder
#   .\scripts\out-inventory.ps1 -Duplicates  -> also hash the mp4s and list byte-identical copies
# Rule behind the file count: CLAUDE.md 4 / skill 5 "keep every version" - a fix pass is a full
# re-render (out/<ep>.mp4), the previous one is copied to out/<ep>-vN.mp4, and review/phase
# test clips stay where they were made. Nothing in out/ is generated twice by the voice step.

param([switch]$Duplicates)

$ErrorActionPreference = 'Stop'
$root = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$outDir = Join-Path $root 'out'
if (-not (Test-Path -LiteralPath $outDir)) { Write-Output 'No out\ folder yet - nothing has been rendered.'; exit 0 }
$prefix = $outDir.TrimEnd('\') + '\'

function MB($bytes) { [math]::Round($bytes / 1MB, 1) }
function RelPath($file) { $file.FullName.Substring($prefix.Length) }
function Folder($file) {
  $rel = RelPath $file
  if ($rel -like '*\*') { return ($rel -split '\\')[0] + '\' }
  return '(out root)'
}

$mp4 = Get-ChildItem -LiteralPath $outDir -Recurse -File -Filter '*.mp4'
$all = Get-ChildItem -LiteralPath $outDir -Recurse -File

Write-Output "out\: $($all.Count) files, $(MB (($all | Measure-Object Length -Sum).Sum)) MB"
Write-Output "      $($mp4.Count) mp4 videos, $(MB (($mp4 | Measure-Object Length -Sum).Sum)) MB"
Write-Output ''

$mp4 | Group-Object { Folder $_ } | Sort-Object Name | ForEach-Object {
  $sum = ($_.Group | Measure-Object Length -Sum).Sum
  Write-Output ("{0,-14} {1,3} mp4   {2,7} MB" -f $_.Name, $_.Count, (MB $sum))
}

Write-Output ''
Write-Output '--- every mp4 (newest last) ---'
$mp4 | Sort-Object LastWriteTime | ForEach-Object {
  Write-Output ("{0,7} MB  {1:yyyy-MM-dd HH:mm}  {2}" -f (MB $_.Length), $_.LastWriteTime, (RelPath $_))
}

if ($Duplicates) {
  Write-Output ''
  Write-Output '--- byte-identical duplicates ---'
  $dups = $mp4 | Get-FileHash -Algorithm SHA256 | Group-Object Hash | Where-Object Count -gt 1
  if (-not $dups) { Write-Output 'none' }
  foreach ($g in $dups) {
    $first = $g.Group[0].Path
    Write-Output ("{0,7} MB  {1}" -f (MB (Get-Item -LiteralPath $first).Length), $first.Substring($prefix.Length))
    $g.Group | Select-Object -Skip 1 | ForEach-Object { Write-Output ('            = ' + $_.Path.Substring($prefix.Length)) }
  }
}

Write-Output ''
Write-Output 'Nothing is deleted. Phase/test clips (out\phase*, out\opening-fix, out\preview\*, out\review\*) are'
Write-Output 'old proofs; the episode versions (out\<ep>-vN.mp4) and the title-named upload copies stay.'

