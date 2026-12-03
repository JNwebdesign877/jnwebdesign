# Builds the static site in ..\site from templates\ and strings\.
# Run from anywhere:  powershell -ExecutionPolicy Bypass -File src\build.ps1
# English (the default) goes in site\, Finnish in site\fi\, Swedish in site\sv\.

$ErrorActionPreference = 'Stop'
$src   = $PSScriptRoot
$out   = Join-Path (Split-Path $src -Parent) 'site'
$utf8  = New-Object System.Text.UTF8Encoding($false)
$domain = 'https://jnwebdesign.com/'

$langs = @('en', 'fi', 'sv')
$default = 'en'
$pages = @('index', 'work', 'services', 'about', 'contact')

function Read-Text($path) { [IO.File]::ReadAllText($path, $utf8) }

$config = Read-Text (Join-Path $src 'config.json') | ConvertFrom-Json

# Visitor analytics: Cloudflare Web Analytics (no cookies, no personal data).
# Paste the site token from dash.cloudflare.com > Web Analytics into config.json
# as cf_analytics_token. While it is empty, no analytics script is added.
$analytics = ''
if ($config.cf_analytics_token) {
  $analytics = "  <script defer src=`"https://static.cloudflareinsights.com/beacon.min.js`" data-cf-beacon='{`"token`": `"$($config.cf_analytics_token)`"}'></script>`n"
}

$layout = Read-Text (Join-Path $src 'templates\_layout.html')
$cta    = Read-Text (Join-Path $src 'templates\_cta.html')

function Get-LangPath($lang) { if ($lang -eq $default) { '' } else { "$lang/" } }

$missing = @{}
foreach ($lang in $langs) {
  $json = Read-Text (Join-Path $src "strings\$lang.json") | ConvertFrom-Json
  $s = @{}
  $json.PSObject.Properties | ForEach-Object { $s[$_.Name] = $_.Value }
  $config.PSObject.Properties | ForEach-Object { $s[$_.Name] = $_.Value }

  $dir = Join-Path $out (Get-LangPath $lang)
  if (-not (Test-Path $dir)) { New-Item -ItemType Directory -Force $dir | Out-Null }
  $base = if ($lang -eq $default) { '' } else { '../' }

  foreach ($page in $pages) {
    $file = "$page.html"
    $body = (Read-Text (Join-Path $src "templates\$file")).Replace('{{cta_band}}', $cta.TrimEnd())
    $html = $layout.Replace('{{content}}', $body.TrimEnd())

    $v = @{} + $s
    $v['page']  = $page
    $v['analytics'] = $analytics
    $v['base']  = $base
    $v['title'] = $s["t_$page"]
    $v['desc']  = $s["d_$page"]
    foreach ($p in 'work','services','about','contact') { $v["cur_$p"] = if ($p -eq $page) { ' aria-current="page"' } else { '' } }
    foreach ($l in $langs) {
      $v["href_$l"]    = $base + (Get-LangPath $l) + $file
      $v["abs_$l"]     = $domain + (Get-LangPath $l) + $(if ($page -eq 'index') { '' } else { $file })
      $v["curlang_$l"] = if ($l -eq $lang) { ' aria-current="true"' } else { '' }
    }
    $v['abs_self'] = $v["abs_$lang"]

    $html = [regex]::Replace($html, '\{\{([a-z0-9_]+)\}\}', {
      param($m)
      $k = $m.Groups[1].Value
      if ($v.ContainsKey($k)) { [string]$v[$k] } else { $missing["$lang/$file : $k"] = 1; $m.Value }
    })
    [IO.File]::WriteAllText((Join-Path $dir $file), $html.Replace("`r`n", "`n"), $utf8)
  }
  "built $lang"
}
# sitemap.xml and robots.txt: every page in every language, with language alternates.
$sm = New-Object System.Text.StringBuilder
[void]$sm.Append("<?xml version=`"1.0`" encoding=`"UTF-8`"?>`n")
[void]$sm.Append("<urlset xmlns=`"http://www.sitemaps.org/schemas/sitemap/0.9`" xmlns:xhtml=`"http://www.w3.org/1999/xhtml`">`n")
foreach ($page in $pages) {
  $file = if ($page -eq 'index') { '' } else { "$page.html" }
  foreach ($lang in $langs) {
    [void]$sm.Append("  <url>`n    <loc>$domain$(Get-LangPath $lang)$file</loc>`n")
    foreach ($l in $langs) {
      [void]$sm.Append("    <xhtml:link rel=`"alternate`" hreflang=`"$l`" href=`"$domain$(Get-LangPath $l)$file`"/>`n")
    }
    [void]$sm.Append("    <xhtml:link rel=`"alternate`" hreflang=`"x-default`" href=`"$domain$(Get-LangPath $default)$file`"/>`n  </url>`n")
  }
}
# Single-language landing pages that are not built from the templates above.
# Each one is listed only once its file exists in site/, so the sitemap never points to a missing page.
$extra = @(
  'fi/kotisivut-yritykselle-helsinki.html',
  'fi/kotisivut-ravintolalle-helsinki.html',
  'fi/kotisivut-remonttiyritykselle-helsinki.html',
  'fi/kotisivut-kauneushoitolalle-helsinki.html'
)
foreach ($e in $extra) {
  if (Test-Path (Join-Path $out $e)) { [void]$sm.Append("  <url>`n    <loc>$domain$e</loc>`n  </url>`n") }
}
[void]$sm.Append("</urlset>`n")
[IO.File]::WriteAllText((Join-Path $out 'sitemap.xml'), $sm.ToString(), $utf8)
[IO.File]::WriteAllText((Join-Path $out 'robots.txt'), "User-agent: *`nAllow: /`n`nSitemap: ${domain}sitemap.xml`n", $utf8)
"built sitemap.xml and robots.txt"

if ($missing.Count) { "MISSING KEYS:"; $missing.Keys | Sort-Object; exit 1 }
