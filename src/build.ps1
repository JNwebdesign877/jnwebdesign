# Builds the static site in ..\site from templates\ and strings\.
# Run from anywhere:  powershell -ExecutionPolicy Bypass -File src\build.ps1
# English (the default) goes in site\, Finnish in site\fi\, Swedish in site\sv\.
# Finnish-only local search pages (strings\fi-landing.json) go in site\fi\ too.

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

$layout = Read-Text (Join-Path $src 'templates\_layout.html')
$cta    = Read-Text (Join-Path $src 'templates\_cta.html')

function Get-LangPath($lang) { if ($lang -eq $default) { '' } else { "$lang/" } }

# Finnish local search pages: one template, one entry per business type.
$landing = Read-Text (Join-Path $src 'strings\fi-landing.json') | ConvertFrom-Json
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
$lpTemplate = Read-Text (Join-Path $src 'templates\landing.html')
$dir = Join-Path $out 'fi'
foreach ($p in $landing.pages) {
  $file = "$($p.slug).html"
  $links = ($landing.pages | Where-Object { $_.slug -ne $p.slug } | ForEach-Object {
    "          <li><a href=""$($_.slug).html"">$($_.link)</a></li>"
  }) -join "`n"
  $demo = Read-Text (Join-Path $src "templates\_lp_demo_$($p.demo).html")
  $body = $lpTemplate.Replace('{{cta_band}}', $cta.TrimEnd()).Replace('{{lp_demo}}', $demo.TrimEnd()).Replace('{{lp_links}}', $links)
  $html = $layout.Replace('{{content}}', $body.TrimEnd())

  $v = @{} + $fiStrings
  $landing.shared.PSObject.Properties | ForEach-Object { $v[$_.Name] = $_.Value }
  $p.PSObject.Properties | ForEach-Object { $v[$_.Name] = $_.Value }
  $v['page']  = 'landing'
  $v['base']  = '../'
  $v['title'] = $p.t
  $v['desc']  = $p.d
  foreach ($q in 'work','services','about','contact') { $v["cur_$q"] = '' }
  $v['href_fi'] = $file
  $v['href_en'] = '../services.html'
  $v['href_sv'] = '../sv/services.html'
  foreach ($l in $langs) { $v["curlang_$l"] = if ($l -eq 'fi') { ' aria-current="true"' } else { '' } }
  $v['abs_self'] = $domain + 'fi/' + $file
  $v['alternates'] = "<link rel=""alternate"" hreflang=""fi"" href=""$($v['abs_self'])"">"
  $v['footer_lp'] = $footerLp

  $html = Fill $html $v "fi/$file"
  [IO.File]::WriteAllText((Join-Path $dir $file), $html.Replace("`r`n", "`n"), $utf8)
}
"built $($landing.pages.Count) Finnish local pages"
if ($missing.Count) { "MISSING KEYS:"; $missing.Keys | Sort-Object; exit 1 }
