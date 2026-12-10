# Impact Techno Precision LLP — one-command deploy
#
# Usage:
#   1. Configure an AWS profile that can write to this bucket:
#        aws configure --profile impact
#   2. Run:
#        .\deploy.ps1
#
# It uploads the site files to S3 and clears the CloudFront cache.
# No credentials are stored in this file.

param(
  [string]$Profile      = "impact",
  [string]$Bucket       = "impact-techno-precision-c55409",
  [string]$Distribution = "E2BLMFM161L8N3",
  [string]$Source       = $PSScriptRoot
)

$ErrorActionPreference = "Stop"
$aws = "C:\Program Files\Amazon\AWSCLIV2\aws.exe"
if (-not (Test-Path $aws)) { $aws = (Get-Command aws -ErrorAction Stop).Source }

Write-Host "Refreshing gallery photo list ..."
& (Join-Path $Source "update-galleries.ps1") -Root $Source

# Pages and code
$pages = @(
  @{ File = "index.html";          Type = "text/html; charset=utf-8" },
  @{ File = "style.css";           Type = "text/css; charset=utf-8" },
  @{ File = "script.js";           Type = "application/javascript; charset=utf-8" },
  @{ File = "gallery-manifest.js"; Type = "application/javascript; charset=utf-8" },
  @{ File = "credits.html";        Type = "text/html; charset=utf-8" },
  @{ File = "404.html";            Type = "text/html; charset=utf-8" },
  @{ File = "favicon.ico";         Type = "image/x-icon" },
  @{ File = "sitemap.xml";         Type = "application/xml; charset=utf-8" },
  @{ File = "robots.txt";          Type = "text/plain; charset=utf-8" }
)

Write-Host "Uploading page and assets to s3://$Bucket ..."
foreach ($p in $pages) {
  & $aws s3 cp (Join-Path $Source $p.File) "s3://$Bucket/$($p.File)" `
    --profile $Profile --content-type $p.Type --cache-control "no-cache"
}

# Every image, video and gallery folder lives under images/
$imagesDir = Join-Path $Source "images"
if (Test-Path $imagesDir) {
  & $aws s3 sync $imagesDir "s3://$Bucket/images/" --profile $Profile `
    --exclude "*.txt" --exclude "README*" --delete
}

Write-Host "Clearing CloudFront cache ..."
& $aws cloudfront create-invalidation --distribution-id $Distribution --paths "/*" --profile $Profile | Out-Null

Write-Host "Done: https://d19xp8zj1tgwko.cloudfront.net"
