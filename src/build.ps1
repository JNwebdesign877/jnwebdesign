# Builds the static site in ..\site from templates/ and strings/.
# Run from anywhere:  powershell -ExecutionPolicy Bypass -File src\build.ps1
# English (the default) goes in site\, Finnish in site\fi\, Swedish in site\sv\.
# Finnish-only local search pages (strings/fi-landing.json) go in site\fi\ too.

$ErrorActionPreference = 'Stop'
$src   = $PSScriptRoot
$out   = Join-Path (Split-Path $src -Parent) 'site'
$utf8  = New-Object System.Text.UTF8Encoding($false)
$domain = 'https://jnwebdesign.com/'

$langs = @('en', 'fi', 'sv')
$default = 'en'
$pages = @('index', 'work', 'services', 'about', 'contact', 'check', 'build')

function Read-Text($path) { [IO.File]::ReadAllText($path, $utf8) }

$config = Read-Text (Join-Path $src 'config.json') | ConvertFrom-Json

# Visitor analytics: Cloudflare Web Analytics (no cookies, no personal data).
# Paste the site token from dash.cloudflare.com > Web Analytics into config.json
# as cf_analytics_token. While it is empty, no analytics script is added.
$analytics = ''
if ($config.cf_analytics_token) {
  $analytics = "  <script defer src=`"https://static.cloudflareinsights.com/beacon.min.js`" data-cf-beacon='{`"token`": `"$($config.cf_analytics_token)`"}'></script>`n"
}

# Google tag (Google Analytics through Google Tag Manager). Google asks for it right after <head>
# on every page. Set google_tag_id in config.json; while it is empty, no Google tag is added.
$googleTag = ''
if ($config.google_tag_id) {
  $googleTag = "  <!-- Google tag -->`n  <script async src=`"https://www.googletagmanager.com/gtm.js?id=$($config.google_tag_id)`"></script>`n  <script>`n    window.dataLayer = window.dataLayer || [];`n    function gtag(){dataLayer.push(arguments);}`n    gtag('js', new Date());`n  </script>`n"
}

$layout = Read-Text (Join-Path $src 'templates/_layout.html')
$cta    = Read-Text (Join-Path $src 'templates/_cta.html')

function Get-LangPath($lang) { if ($lang -eq $default) { '' } else { "$lang/" } }

# Which look each page gets. Home, work and packages (services) have their own scroll scenes;
# the other pages use the light paper look and also load the older content styles.
$views = @{ index = 'home'; work = 'work'; services = 'pk'; check = 'check'; build = 'build' }
function Get-View($page) { if ($views.ContainsKey($page)) { $views[$page] } else { 'plain' } }
function Get-PageCss($page, $base) { if ((Get-View $page) -eq 'plain') { "  <link rel=""stylesheet"" href=""$($base)assets/css/style.css"">`n" } else { '' } }

# Finnish local search pages: one template, one entry per business type.
$landing = Read-Text (Join-Path $src 'strings/fi-landing.json') | ConvertFrom-Json
$footerLp = "`n          <li><a href=""$($landing.pages[0].slug).html"">$($landing.shared.footer_industries)</a></li>"

# Fill {{key}} from $v, recording keys with no value.
function Fill($html, $v, $where) {
  [regex]::Replace($html, '\{\{([a-z0-9_]+)\}\}', {
    param($m)
    $k = $m.Groups[1].Value
    if ($v.ContainsKey($k)) { [string]$v[$k] } else { $missing["$where : $k"] = 1; $m.Value }
  })
}

$missing = @{}
foreach ($lang in $langs) {
  $json = Read-Text (Join-Path $src "strings/$lang.json") | ConvertFrom-Json
  $s = @{}
  $json.PSObject.Properties | ForEach-Object { $s[$_.Name] = $_.Value }
  $config.PSObject.Properties | ForEach-Object { $s[$_.Name] = $_.Value }

  $dir = Join-Path $out (Get-LangPath $lang)
  if (-not (Test-Path $dir)) { New-Item -ItemType Directory -Force $dir | Out-Null }
  $base = if ($lang -eq $default) { '' } else { '../' }

  foreach ($page in $pages) {
    $file = "$page.html"
    $body = (Read-Text (Join-Path $src "templates/$file")).Replace('{{cta_band}}', $cta.TrimEnd())
    $html = $layout.Replace('{{content}}', $body.TrimEnd())

    $v = @{} + $s
    $v['page']  = $page
    $v['view']  = Get-View $page
    $v['page_css'] = Get-PageCss $page $base
    $v['analytics'] = $analytics
    $v['google_tag'] = $googleTag
    $v['base']  = $base
    $v['title'] = $s["t_$page"]
    $v['desc']  = $s["d_$page"]
    foreach ($p in 'work','services','about','contact','check','build') { $v["cur_$p"] = if ($p -eq $page) { ' aria-current="page"' } else { '' } }
    foreach ($l in $langs) {
      $v["href_$l"]    = $base + (Get-LangPath $l) + $file
      $v["abs_$l"]     = $domain + (Get-LangPath $l) + $(if ($page -eq 'index') { '' } else { $file })
      $v["curlang_$l"] = if ($l -eq $lang) { ' aria-current="true"' } else { '' }
    }
    $v['abs_self'] = $v["abs_$lang"]
    $v['alternates'] = (@('fi', 'sv', 'en') | ForEach-Object { "<link rel=""alternate"" hreflang=""$_"" href=""$($v["abs_$_"])"">" }) -join "`n  "
    $v['alternates'] += "`n  <link rel=""alternate"" hreflang=""x-default"" href=""$($v['abs_en'])"">"
    $v['footer_lp'] = if ($lang -eq 'fi') { $footerLp } else { '' }

    $html = Fill $html $v "$lang/$file"
    [IO.File]::WriteAllText((Join-Path $dir $file), $html.Replace("`r`n", "`n"), $utf8)
  }
  if ($lang -eq 'fi') { $fiStrings = $s }
  "built $lang"
}

# Finnish local search pages, in site\fi\. They have no English or Swedish
# version, so the language links go to the services page in that language.
$lpTemplate = Read-Text (Join-Path $src 'templates/landing.html')
$dir = Join-Path $out 'fi'
foreach ($p in $landing.pages) {
  $file = "$($p.slug).html"
  $links = ($landing.pages | Where-Object { $_.slug -ne $p.slug } | ForEach-Object {
    "          <li><a href=""$($_.slug).html"">$($_.link)</a></li>"
  }) -join "`n"
  $demo = Read-Text (Join-Path $src "templates/_lp_demo_$($p.demo).html")
  $body = $lpTemplate.Replace('{{cta_band}}', $cta.TrimEnd()).Replace('{{lp_demo}}', $demo.TrimEnd()).Replace('{{lp_links}}', $links)
  $html = $layout.Replace('{{content}}', $body.TrimEnd())

  $v = @{} + $fiStrings
  $landing.shared.PSObject.Properties | ForEach-Object { $v[$_.Name] = $_.Value }
  $p.PSObject.Properties | ForEach-Object { $v[$_.Name] = $_.Value }
  $v['page']  = 'landing'
  $v['view']  = 'plain'
  $v['page_css'] = Get-PageCss 'landing' '../'
  $v['base']  = '../'
  $v['title'] = $p.t
  $v['desc']  = $p.d
  foreach ($q in 'work','services','about','contact','check','build') { $v["cur_$q"] = '' }
  $v['href_fi'] = $file
  $v['href_en'] = '../services.html'
  $v['href_sv'] = '../sv/services.html'
  foreach ($l in $langs) { $v["curlang_$l"] = if ($l -eq 'fi') { ' aria-current="true"' } else { '' } }
  $v['abs_self'] = $domain + 'fi/' + $file
  $v['alternates'] = "<link rel=""alternate"" hreflang=""fi"" href=""$($v['abs_self'])"">"
  $v['footer_lp'] = $footerLp
  $v['analytics'] = $analytics
  $v['google_tag'] = $googleTag

  $html = Fill $html $v "fi/$file"
  [IO.File]::WriteAllText((Join-Path $dir $file), $html.Replace("`r`n", "`n"), $utf8)
}
"built $($landing.pages.Count) Finnish local pages"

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
$extra = $landing.pages | ForEach-Object { "fi/$($_.slug).html" }
foreach ($e in $extra) {
  if (Test-Path (Join-Path $out $e)) { [void]$sm.Append("  <url>`n    <loc>$domain$e</loc>`n  </url>`n") }
}
[void]$sm.Append("</urlset>`n")
[IO.File]::WriteAllText((Join-Path $out 'sitemap.xml'), $sm.ToString(), $utf8)
[IO.File]::WriteAllText((Join-Path $out 'robots.txt'), "User-agent: *`nAllow: /`n`nSitemap: ${domain}sitemap.xml`n", $utf8)
"built sitemap.xml and robots.txt"

if ($missing.Count) { "MISSING KEYS:"; $missing.Keys | Sort-Object; exit 1 }
