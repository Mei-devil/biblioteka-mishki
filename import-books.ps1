param(
    [string]$WorkspaceRoot = $PSScriptRoot,
    [string]$ImportDir = '',
    [switch]$DryRun
)

$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.IO.Compression.FileSystem

if (-not $ImportDir) {
    $ImportDir = Join-Path $WorkspaceRoot 'import'
}

$BooksDir = Join-Path $WorkspaceRoot 'books'
$DataDir = Join-Path $WorkspaceRoot 'data'
$BundledFile = Join-Path $DataDir 'bundledBooks.js'
$CustomFile = Join-Path $DataDir 'customBooks.js'
$SwFile = Join-Path $WorkspaceRoot 'sw.js'
$IndexFile = Join-Path $WorkspaceRoot 'index.html'

$Utf8NoBom = New-Object System.Text.UTF8Encoding($false)
$Utf8Strict = New-Object System.Text.UTF8Encoding($false, $true)
$Enc1251 = [System.Text.Encoding]::GetEncoding(1251)

function Decode-SmartBytes {
    param(
        [byte[]]$Bytes,
        [string]$ExplicitEncoding = ''
    )
    if ($null -eq $Bytes -or $Bytes.Length -eq 0) { return '' }

    # Detect UTF-8 / UTF-16 BOM
    if ($Bytes.Length -ge 3 -and $Bytes[0] -eq 0xEF -and $Bytes[1] -eq 0xBB -and $Bytes[2] -eq 0xBF) {
        return $Utf8NoBom.GetString($Bytes, 3, $Bytes.Length - 3)
    }
    if ($Bytes.Length -ge 2 -and $Bytes[0] -eq 0xFF -and $Bytes[1] -eq 0xFE) {
        return [System.Text.Encoding]::Unicode.GetString($Bytes, 2, $Bytes.Length - 2)
    }
    if ($Bytes.Length -ge 2 -and $Bytes[0] -eq 0xFE -and $Bytes[1] -eq 0xFF) {
        return [System.Text.Encoding]::BigEndianUnicode.GetString($Bytes, 2, $Bytes.Length - 2)
    }

    if ($ExplicitEncoding) {
        try {
            $enc = [System.Text.Encoding]::GetEncoding($ExplicitEncoding.Trim())
            return $enc.GetString($Bytes)
        } catch {
            # fall through
        }
    }

    try {
        return $Utf8Strict.GetString($Bytes)
    } catch {
        return $Enc1251.GetString($Bytes)
    }
}

function Normalize-Text {
    param([string]$Raw)
    if (-not $Raw) { return '' }
    $s = $Raw -replace "`u{00A0}", ' ' -replace "`r`n", "`n" -replace "`r", "`n"
    $lines = $s -split "`n"
    $out = New-Object System.Collections.Generic.List[string] ($lines.Length)
    $blankCount = 0
    foreach ($line in $lines) {
        $trimmed = $line.Trim() -replace '[ \t]{2,}', ' '
        if ($trimmed.Length -eq 0) {
            $blankCount++
            if ($blankCount -eq 1 -and $out.Count -gt 0) {
                $out.Add('')
            }
        } else {
            $blankCount = 0
            $out.Add($trimmed)
        }
    }
    while ($out.Count -gt 0 -and $out[$out.Count - 1].Length -eq 0) {
        $out.RemoveAt($out.Count - 1)
    }
    return ($out -join "`n").Trim()
}

function Normalize-MatchKey {
    param([string]$Text)
    if (-not $Text) { return '' }
    $s = $Text.ToLowerInvariant().Replace('ё', 'е')
    $s = [regex]::Replace($s, '[\xAB\xBB\u201E\u201C\u201D\u2018\u2019"'',.:;!?()\[\]{}\-—–_/\\]+', ' ')
    $s = [regex]::Replace($s, '\s+', ' ').Trim()
    return $s
}

function Escape-JsDouble {
    param([string]$Text)
    if ($null -eq $Text) { return '' }
    $sb = New-Object System.Text.StringBuilder ($Text.Length + [int]($Text.Length * 0.05) + 32)
    for ($i = 0; $i -lt $Text.Length; $i++) {
        $ch = $Text[$i]
        $code = [int][char]$ch
        switch ($code) {
            0x5C { [void]$sb.Append('\\') }
            0x22 { [void]$sb.Append('\"') }
            0x0A { [void]$sb.Append('\n') }
            0x0D { [void]$sb.Append('\r') }
            0x09 { [void]$sb.Append('\t') }
            0x08 { [void]$sb.Append('\b') }
            0x0C { [void]$sb.Append('\f') }
            0x2028 { [void]$sb.Append('\u2028') }
            0x2029 { [void]$sb.Append('\u2029') }
            default {
                if ($code -lt 0x20) {
                    [void]$sb.Append('\u' + $code.ToString('x4'))
                } else {
                    [void]$sb.Append($ch)
                }
            }
        }
    }
    return $sb.ToString()
}

function Escape-JsSingle {
    param([string]$Text)
    if (-not $Text) { return '' }
    $s = $Text.Replace('\', '\\').Replace("'", "\'").Replace("`r", ' ').Replace("`n", ' ')
    return ([regex]::Replace($s, '\s+', ' ')).Trim()
}

function Clean-HtmlToText {
    param([string]$Html)
    if (-not $Html) { return '' }
    $s = $Html
    $s = [regex]::Replace($s, '<script[\s\S]*?</script>', '', 'IgnoreCase')
    $s = [regex]::Replace($s, '<style[\s\S]*?</style>', '', 'IgnoreCase')
    $s = [regex]::Replace($s, '<!--[\s\S]*?-->', '')
    $s = [regex]::Replace($s, '<br\s*/?>', "`n", 'IgnoreCase')
    $s = [regex]::Replace($s, '</?(?:p|h[1-6]|div|li|tr|blockquote|center|section|article|header|footer|hr)[^>]*>', "`n`n", 'IgnoreCase')
    $s = [regex]::Replace($s, '<[^>]+>', '')
    $s = [System.Net.WebUtility]::HtmlDecode($s)
    return (Normalize-Text $s)
}

function Parse-Fb2Bytes {
    param(
        [byte[]]$Bytes,
        [string]$FallbackTitle
    )
    $headLen = [Math]::Min(300, $Bytes.Length)
    $headAscii = [System.Text.Encoding]::ASCII.GetString($Bytes, 0, $headLen)
    $explicitEnc = ''
    if ($headAscii -match 'encoding=["'']([^"'']+)["'']') {
        $explicitEnc = $matches[1]
    }
    $xmlText = Decode-SmartBytes -Bytes $Bytes -ExplicitEncoding $explicitEnc

    $title = ''
    $author = ''
    $paras = New-Object System.Collections.Generic.List[string]
    $parsedViaDom = $false

    try {
        [xml]$doc = $xmlText
        $ns = New-Object System.Xml.XmlNamespaceManager($doc.NameTable)
        $nsUri = $doc.DocumentElement.NamespaceURI
        if ($nsUri) {
            $ns.AddNamespace('fb', $nsUri)
            $tNode = $doc.SelectSingleNode('//fb:description/fb:title-info/fb:book-title', $ns)
            if ($tNode -and $tNode.InnerText) { $title = $tNode.InnerText.Trim() }
            $aNode = $doc.SelectSingleNode('//fb:description/fb:title-info/fb:author', $ns)
            if ($aNode) {
                $fn = $aNode.SelectSingleNode('fb:first-name', $ns)
                $mn = $aNode.SelectSingleNode('fb:middle-name', $ns)
                $ln = $aNode.SelectSingleNode('fb:last-name', $ns)
                $parts = @()
                if ($fn -and $fn.InnerText.Trim()) { $parts += $fn.InnerText.Trim() }
                if ($ln -and $ln.InnerText.Trim()) { $parts += $ln.InnerText.Trim() }
                if ($parts.Count -eq 0 -and $mn -and $mn.InnerText.Trim()) { $parts += $mn.InnerText.Trim() }
                $author = ($parts -join ' ').Trim()
            }
            $bodyNode = $doc.SelectSingleNode('//fb:body[not(@name)]', $ns)
            if (-not $bodyNode) { $bodyNode = $doc.SelectSingleNode('//fb:body', $ns) }
            if ($bodyNode) {
                $nodes = $bodyNode.SelectNodes('.//fb:title | .//fb:subtitle | .//fb:p | .//fb:v', $ns)
                foreach ($nd in $nodes) {
                    $local = $nd.LocalName
                    if ($local -eq 'p' -and $nd.ParentNode -and $nd.ParentNode.LocalName -eq 'title') { continue }
                    $txt = ($nd.InnerText -replace '\s+', ' ').Trim()
                    if ($txt) { $paras.Add($txt) }
                }
            }
        } else {
            $tNode = $doc.SelectSingleNode('//description/title-info/book-title')
            if ($tNode -and $tNode.InnerText) { $title = $tNode.InnerText.Trim() }
            $aNode = $doc.SelectSingleNode('//description/title-info/author')
            if ($aNode) {
                $parts = @()
                if ($aNode.'first-name') { $parts += ([string]$aNode.'first-name').Trim() }
                if ($aNode.'last-name') { $parts += ([string]$aNode.'last-name').Trim() }
                $author = ($parts -join ' ').Trim()
            }
            $bodyNode = $doc.SelectSingleNode('//body[not(@name)]')
            if (-not $bodyNode) { $bodyNode = $doc.SelectSingleNode('//body') }
            if ($bodyNode) {
                $nodes = $bodyNode.SelectNodes('.//title | .//subtitle | .//p | .//v')
                foreach ($nd in $nodes) {
                    if ($nd.LocalName -eq 'p' -and $nd.ParentNode -and $nd.ParentNode.LocalName -eq 'title') { continue }
                    $txt = ($nd.InnerText -replace '\s+', ' ').Trim()
                    if ($txt) { $paras.Add($txt) }
                }
            }
        }
        $parsedViaDom = ($paras.Count -gt 0)
    } catch {
        $parsedViaDom = $false
    }

    if (-not $parsedViaDom) {
        # Fallback regex parser for non-strict FB2 XML
        if (-not $title -and $xmlText -match '<book-title[^>]*>([\s\S]*?)</book-title>') {
            $title = ([System.Net.WebUtility]::HtmlDecode(($matches[1] -replace '<[^>]+>', '')) -replace '\s+', ' ').Trim()
        }
        if (-not $author) {
            $fn = if ($xmlText -match '<first-name[^>]*>([\s\S]*?)</first-name>') { ($matches[1] -replace '<[^>]+>', '').Trim() } else { '' }
            $ln = if ($xmlText -match '<last-name[^>]*>([\s\S]*?)</last-name>') { ($matches[1] -replace '<[^>]+>', '').Trim() } else { '' }
            $author = (@($fn, $ln) | Where-Object { $_ }) -join ' '
        }
        $bodyRaw = $xmlText
        if ($xmlText -match '<body(?:\s[^>]*)?>([\s\S]*?)</body>') {
            $bodyRaw = $matches[1]
        }
        $paras.Clear()
        foreach ($m in [regex]::Matches($bodyRaw, '<(?:p|v|subtitle)[^>]*>([\s\S]*?)</(?:p|v|subtitle)>', 'IgnoreCase')) {
            $clean = [System.Net.WebUtility]::HtmlDecode(($m.Groups[1].Value -replace '<[^>]+>', ''))
            $clean = ($clean -replace '\s+', ' ').Trim()
            if ($clean) { $paras.Add($clean) }
        }
    }

    if (-not $title) { $title = $FallbackTitle }
    if (-not $author) { $author = 'Автор не указан' }
    $content = Normalize-Text ($paras -join "`n`n")
    return @{
        title = $title
        author = $author
        format = 'fb2'
        content = $content
    }
}

function Read-ZipEntryBytes {
    param($Entry)
    $stream = $Entry.Open()
    try {
        $ms = New-Object System.IO.MemoryStream
        $stream.CopyTo($ms)
        return $ms.ToArray()
    } finally {
        $stream.Close()
    }
}

function Parse-Fb2Zip {
    param(
        [string]$ZipPath,
        [string]$FallbackTitle
    )
    $zip = [System.IO.Compression.ZipFile]::OpenRead($ZipPath)
    try {
        $entry = $zip.Entries | Where-Object { $_.Name -match '\.fb2$' } | Select-Object -First 1
        if (-not $entry) {
            throw 'Внутри ZIP-архива не найден файл .fb2'
        }
        $bytes = Read-ZipEntryBytes $entry
        return (Parse-Fb2Bytes -Bytes $bytes -FallbackTitle $FallbackTitle)
    } finally {
        $zip.Dispose()
    }
}

function Resolve-ZipPath {
    param([string]$BaseDir, [string]$Href)
    $decoded = [System.Uri]::UnescapeDataString($Href)
    $combined = ($BaseDir + $decoded).Replace('\', '/')
    # Normalize ./ and ../ segments
    $parts = New-Object System.Collections.Generic.List[string]
    foreach ($seg in ($combined -split '/')) {
        if ($seg -eq '' -or $seg -eq '.') { continue }
        if ($seg -eq '..') {
            if ($parts.Count -gt 0) { $parts.RemoveAt($parts.Count - 1) }
        } else {
            $parts.Add($seg)
        }
    }
    return ($parts -join '/')
}

function Parse-Epub {
    param(
        [string]$EpubPath,
        [string]$FallbackTitle
    )
    $zip = [System.IO.Compression.ZipFile]::OpenRead($EpubPath)
    try {
        $entryMap = @{}
        foreach ($e in $zip.Entries) {
            $entryMap[$e.FullName.Replace('\', '/')] = $e
        }

        $title = $FallbackTitle
        $author = ''
        $orderedFiles = New-Object System.Collections.Generic.List[string]

        $opfPath = ''
        if ($entryMap.ContainsKey('META-INF/container.xml')) {
            $cBytes = Read-ZipEntryBytes $entryMap['META-INF/container.xml']
            $cXml = Decode-SmartBytes $cBytes
            if ($cXml -match 'full-path=["'']([^"'']+)["'']') {
                $opfPath = $matches[1].Replace('\', '/')
            }
        }

        if ($opfPath -and $entryMap.ContainsKey($opfPath)) {
            $opfDir = if ($opfPath.Contains('/')) { $opfPath.Substring(0, $opfPath.LastIndexOf('/') + 1) } else { '' }
            $opfBytes = Read-ZipEntryBytes $entryMap[$opfPath]
            $opfXml = Decode-SmartBytes $opfBytes

            if ($opfXml -match '<(?:dc:)?title[^>]*>([\s\S]*?)</(?:dc:)?title>') {
                $t = [System.Net.WebUtility]::HtmlDecode(($matches[1] -replace '<[^>]+>', '')).Trim()
                if ($t) { $title = $t }
            }
            if ($opfXml -match '<(?:dc:)?creator[^>]*>([\s\S]*?)</(?:dc:)?creator>') {
                $a = [System.Net.WebUtility]::HtmlDecode(($matches[1] -replace '<[^>]+>', '')).Trim()
                if ($a) { $author = $a }
            }

            $manifest = @{}
            foreach ($im in [regex]::Matches($opfXml, '<item\b[^>]*>', 'IgnoreCase')) {
                $tag = $im.Value
                if ($tag -match 'id=["'']([^"'']+)["'']') { $mid = $matches[1] } else { continue }
                if ($tag -match 'href=["'']([^"'']+)["'']') { $mhref = $matches[1] } else { continue }
                $manifest[$mid] = Resolve-ZipPath -BaseDir $opfDir -Href $mhref
            }
            foreach ($sm in [regex]::Matches($opfXml, '<itemref\b[^>]*idref=["'']([^"'']+)["'']', 'IgnoreCase')) {
                $refId = $sm.Groups[1].Value
                if ($manifest.ContainsKey($refId)) {
                    $orderedFiles.Add($manifest[$refId])
                }
            }
        }

        if ($orderedFiles.Count -eq 0) {
            $fallbackList = $entryMap.Keys | Where-Object { $_ -match '\.(xhtml|html|htm)$' } | Sort-Object
            foreach ($fk in $fallbackList) { $orderedFiles.Add($fk) }
        }

        $sections = New-Object System.Collections.Generic.List[string]
        foreach ($fpath in $orderedFiles) {
            if (-not $entryMap.ContainsKey($fpath)) { continue }
            $hBytes = Read-ZipEntryBytes $entryMap[$fpath]
            $hText = Decode-SmartBytes $hBytes
            if ($hText -match '<body[^>]*>([\s\S]*?)</body>') {
                $hText = $matches[1]
            }
            $cleaned = Clean-HtmlToText $hText
            if ($cleaned.Length -gt 0) {
                $sections.Add($cleaned)
            }
        }

        if ($sections.Count -eq 0) {
            throw 'Не удалось извлечь текст из EPUB'
        }
        if (-not $author) { $author = 'Автор не указан' }

        return @{
            title = $title
            author = $author
            format = 'epub'
            content = Normalize-Text ($sections -join "`n`n")
        }
    } finally {
        $zip.Dispose()
    }
}

function Parse-HtmlBytes {
    param([byte[]]$Bytes, [string]$FallbackTitle)
    $html = Decode-SmartBytes $Bytes
    $title = $FallbackTitle
    if ($html -match '<title[^>]*>([\s\S]*?)</title>') {
        $t = [System.Net.WebUtility]::HtmlDecode(($matches[1] -replace '<[^>]+>', '')).Trim()
        if ($t) { $title = $t }
    }
    $body = $html
    if ($html -match '<body[^>]*>([\s\S]*?)</body>') {
        $body = $matches[1]
    }
    return @{
        title = $title
        author = 'Автор не указан'
        format = 'html'
        content = Clean-HtmlToText $body
    }
}

function Parse-TxtBytes {
    param([byte[]]$Bytes, [string]$FallbackTitle)
    $txt = Decode-SmartBytes $Bytes
    return @{
        title = $FallbackTitle
        author = 'Личная библиотека'
        format = 'txt'
        content = Normalize-Text $txt
    }
}

function Load-CatalogEntries {
    param([string]$FilePath)
    if (-not (Test-Path $FilePath)) { return @() }
    $raw = [System.IO.File]::ReadAllText($FilePath, $Utf8NoBom)
    $list = New-Object System.Collections.Generic.List[hashtable]
    # Split safely by object blocks containing id: '...'
    $pattern = "id:\s*'([^']+)'[\s\S]*?title:\s*'((?:\\'|[^'])*)'[\s\S]*?author:\s*'((?:\\'|[^'])*)'"
    foreach ($m in [regex]::Matches($raw, $pattern)) {
        $id = $m.Groups[1].Value
        $title = $m.Groups[2].Value.Replace("\'", "'")
        $author = $m.Groups[3].Value.Replace("\'", "'")
        $list.Add(@{
            id = $id
            title = $title
            author = $author
            normTitle = Normalize-MatchKey $title
            normAuthor = Normalize-MatchKey $author
        })
    }
    return ,$list
}

function Load-CustomBooksRaw {
    param([string]$FilePath)
    $list = New-Object System.Collections.Generic.List[hashtable]
    if (-not (Test-Path $FilePath)) { return ,$list }
    $raw = [System.IO.File]::ReadAllText($FilePath, $Utf8NoBom)
    $pat = "\{\s*id:\s*'([^']+)',\s*title:\s*'((?:\\'|[^'])*)',\s*author:\s*'((?:\\'|[^'])*)',\s*year:\s*'((?:\\'|[^'])*)',\s*category:\s*'((?:\\'|[^'])*)',\s*subgenre:\s*'((?:\\'|[^'])*)',\s*mood:\s*'((?:\\'|[^'])*)',\s*description:\s*'((?:\\'|[^'])*)',\s*bearNote:\s*'((?:\\'|[^'])*)',?\s*\}"
    foreach ($m in [regex]::Matches($raw, $pat)) {
        $list.Add(@{
            id = $m.Groups[1].Value
            title = $m.Groups[2].Value.Replace("\'", "'")
            author = $m.Groups[3].Value.Replace("\'", "'")
            year = $m.Groups[4].Value.Replace("\'", "'")
            category = $m.Groups[5].Value.Replace("\'", "'")
            subgenre = $m.Groups[6].Value.Replace("\'", "'")
            mood = $m.Groups[7].Value.Replace("\'", "'")
            description = $m.Groups[8].Value.Replace("\'", "'")
            bearNote = $m.Groups[9].Value.Replace("\'", "'")
            normTitle = Normalize-MatchKey ($m.Groups[2].Value.Replace("\'", "'"))
        })
    }
    return ,$list
}

function Save-CustomBooks {
    param([string]$FilePath, $Items)
    if ($Items.Count -eq 0) {
        $js = "window.APP_DATA = window.APP_DATA || {};`nwindow.APP_DATA.customBooks = [];`n"
        [System.IO.File]::WriteAllText($FilePath, $js, $Utf8NoBom)
        return
    }
    $blocks = New-Object System.Collections.Generic.List[string]
    foreach ($b in $Items) {
        $block = @"
  {
    id: '$($b.id)',
    title: '$(Escape-JsSingle $b.title)',
    author: '$(Escape-JsSingle $b.author)',
    year: '$(Escape-JsSingle $b.year)',
    category: '$(Escape-JsSingle $b.category)',
    subgenre: '$(Escape-JsSingle $b.subgenre)',
    mood: '$(Escape-JsSingle $b.mood)',
    description: '$(Escape-JsSingle $b.description)',
    bearNote: '$(Escape-JsSingle $b.bearNote)',
  }
"@
        $blocks.Add($block)
    }
    $js = "window.APP_DATA = window.APP_DATA || {};`nwindow.APP_DATA.customBooks = [`n" + ($blocks -join ",`n") + "`n];`n"
    [System.IO.File]::WriteAllText($FilePath, $js, $Utf8NoBom)
}

function Find-CatalogMatch {
    param(
        [string]$BaseName,
        [string]$MetaTitle,
        [string]$MetaAuthor,
        $Catalog
    )
    # 1. Exact ID in filename (e.g. cont-1.fb2, fic-76_uve.epub)
    if ($BaseName -match '^(art|fic|cont)-(\d+)(?:\b|_|-|\s|$)') {
        $candId = "$($matches[1])-$($matches[2])"
        $found = $Catalog | Where-Object { $_.id -eq $candId } | Select-Object -First 1
        if ($found) { return $found }
    }

    $normMetaTitle = Normalize-MatchKey $MetaTitle
    $normFileName = Normalize-MatchKey $BaseName
    $normMetaAuthor = Normalize-MatchKey $MetaAuthor

    # 2. Exact normalized title match
    foreach ($cand in @($normMetaTitle, $normFileName)) {
        if (-not $cand) { continue }
        $exactHits = @($Catalog | Where-Object { $_.normTitle -eq $cand })
        if ($exactHits.Count -eq 1) { return $exactHits[0] }
        if ($exactHits.Count -gt 1 -and $normMetaAuthor) {
            $surname = ($normMetaAuthor -split ' ')[-1]
            $best = $exactHits | Where-Object { $_.normAuthor.Contains($surname) } | Select-Object -First 1
            if ($best) { return $best }
            return $exactHits[0]
        }
    }

    # 3. Fuzzy contains match (length >= 6)
    $fuzzyHits = New-Object System.Collections.Generic.List[hashtable]
    foreach ($entry in $Catalog) {
        if ($entry.normTitle.Length -lt 6) { continue }
        $m1 = ($normMetaTitle.Length -ge 6 -and ($normMetaTitle.Contains($entry.normTitle) -or $entry.normTitle.Contains($normMetaTitle)))
        $m2 = ($normFileName.Length -ge 6 -and ($normFileName.Contains($entry.normTitle) -or $entry.normTitle.Contains($normFileName)))
        if ($m1 -or $m2) {
            $fuzzyHits.Add($entry)
        }
    }
    if ($fuzzyHits.Count -eq 1) { return $fuzzyHits[0] }
    if ($fuzzyHits.Count -gt 1 -and $normMetaAuthor) {
        $surname = ($normMetaAuthor -split ' ')[-1]
        $best = $fuzzyHits | Where-Object { $_.normAuthor.Contains($surname) } | Select-Object -First 1
        if ($best) { return $best }
    }
    return $null
}

# Ensure import folder exists
if (-not (Test-Path $ImportDir)) {
    New-Item -ItemType Directory -Path $ImportDir | Out-Null
}
if (-not (Test-Path $BooksDir)) {
    New-Item -ItemType Directory -Path $BooksDir | Out-Null
}

# Collect supported files recursively
$files = Get-ChildItem -Path $ImportDir -Recurse -File | Where-Object {
    $name = $_.Name
    if ($name -ieq 'КАК_ДОБАВИТЬ_КНИГИ.txt' -or $name -imatch '^README.*\.txt$') { return $false }
    return ($name -imatch '\.(fb2\.zip|fb2|zip|epub|txt|html|htm)$')
} | Sort-Object FullName

if ($files.Count -eq 0) {
    Write-Host "В папке «$ImportDir» пока нет файлов книг (.fb2, .fb2.zip, .epub, .txt, .html)."
    Write-Host 'Скопируйте туда файлы книг и запустите import-books.bat снова.'
    exit 0
}

Write-Host "Найдено файлов для импорта: $($files.Count)"
if ($DryRun) { Write-Host '[Режим проверки -DryRun: файлы не изменяются]' }

# Load catalogs
$catalog = New-Object System.Collections.Generic.List[hashtable]
foreach ($catFile in @('artBooks.js', 'fictionBooks.js', 'contemporaryBooks.js')) {
    $entries = Load-CatalogEntries (Join-Path $DataDir $catFile)
    foreach ($e in $entries) { $catalog.Add($e) }
}
$customBooks = Load-CustomBooksRaw $CustomFile

# Load bundledBooks map
$bundledMap = @{}
if (Test-Path $BundledFile) {
    $bRaw = [System.IO.File]::ReadAllText($BundledFile, $Utf8NoBom)
    foreach ($m in [regex]::Matches($bRaw, '"([^"]+)":\s*\{\s*path:\s*"\./books/[^"]+\.js",\s*sizeBytes:\s*(\d+)\s*\}')) {
        $bundledMap[$m.Groups[1].Value] = [int64]$m.Groups[2].Value
    }
}

$importedCount = 0
$matchedCount = 0
$customAddedCount = 0
$failedList = @()

foreach ($file in $files) {
    try {
        $nameLower = $file.Name.ToLowerInvariant()
        $baseName = $file.Name -replace '\.fb2\.zip$', '' -replace '\.[^.]+$', ''
        $fallbackTitle = ($baseName -replace '[_]+', ' ' -replace '\s{2,}', ' ').Trim()

        $parsed = $null
        if ($nameLower.EndsWith('.fb2.zip')) {
            $parsed = Parse-Fb2Zip -ZipPath $file.FullName -FallbackTitle $fallbackTitle
        } elseif ($nameLower.EndsWith('.zip')) {
            $parsed = Parse-Fb2Zip -ZipPath $file.FullName -FallbackTitle $fallbackTitle
        } elseif ($nameLower.EndsWith('.fb2')) {
            $bytes = [System.IO.File]::ReadAllBytes($file.FullName)
            $parsed = Parse-Fb2Bytes -Bytes $bytes -FallbackTitle $fallbackTitle
        } elseif ($nameLower.EndsWith('.epub')) {
            $parsed = Parse-Epub -EpubPath $file.FullName -FallbackTitle $fallbackTitle
        } elseif ($nameLower.EndsWith('.html') -or $nameLower.EndsWith('.htm')) {
            $bytes = [System.IO.File]::ReadAllBytes($file.FullName)
            $parsed = Parse-HtmlBytes -Bytes $bytes -FallbackTitle $fallbackTitle
        } else {
            $bytes = [System.IO.File]::ReadAllBytes($file.FullName)
            $parsed = Parse-TxtBytes -Bytes $bytes -FallbackTitle $fallbackTitle
        }

        if (-not $parsed.content -or $parsed.content.Length -lt 50) {
            throw 'Текст книги пуст или слишком короткий'
        }

        $match = Find-CatalogMatch -BaseName $baseName -MetaTitle $parsed.title -MetaAuthor $parsed.author -Catalog $catalog
        $targetId = ''
        $label = ''

        if ($match) {
            $targetId = $match.id
            $label = "каталог «$($match.title)» ($targetId)"
            $matchedCount++
        } else {
            $normNew = Normalize-MatchKey $parsed.title
            $existingCustom = $customBooks | Where-Object { $_.normTitle -eq $normNew -and $normNew.Length -gt 0 } | Select-Object -First 1
            if ($existingCustom) {
                $targetId = $existingCustom.id
                $label = "обновлена своя книга «$($existingCustom.title)» ($targetId)"
            } else {
                $maxNum = 0
                foreach ($cb in $customBooks) {
                    if ($cb.id -match '^custom-(\d+)$') {
                        $num = [int]$matches[1]
                        if ($num -gt $maxNum) { $maxNum = $num }
                    }
                }
                $targetId = "custom-$($maxNum + 1)"
                $newCard = @{
                    id = $targetId
                    title = $parsed.title
                    author = $parsed.author
                    year = ''
                    category = 'contemporary'
                    subgenre = 'Добавлено с компьютера'
                    mood = 'светлое'
                    description = "Книга добавлена из личной папки на компьютере (формат $($parsed.format.ToUpperInvariant())). Готова к уютному чтению прямо в приложении."
                    bearNote = 'Эту книгу вы бережно положили на полку специально для уютных вечеров.'
                    normTitle = $normNew
                }
                $customBooks.Add($newCard)
                $label = "новая книга в «Современной прозе» ($targetId)"
                $customAddedCount++
            }
        }

        $byteLen = $Utf8NoBom.GetByteCount($parsed.content)
        if (-not $DryRun) {
            $escaped = Escape-JsDouble $parsed.content
            $bookJs = "window.__BUNDLED_BOOK_TEXTS = window.__BUNDLED_BOOK_TEXTS || {};`nwindow.__BUNDLED_BOOK_TEXTS[`"$targetId`"] = `"$escaped`";"
            [System.IO.File]::WriteAllText((Join-Path $BooksDir "$targetId.js"), $bookJs, $Utf8NoBom)
            $bundledMap[$targetId] = $byteLen
        }

        $importedCount++
        Write-Host ("OK   {0} -> {1} ({2:N1} КБ)" -f $file.Name, $label, ($byteLen / 1024.0))
    } catch {
        $msg = $_.Exception.Message
        $failedList += "$($file.Name): $msg"
        Write-Host ("FAIL {0}: {1}" -f $file.Name, $msg)
    }
}

if (-not $DryRun -and $importedCount -gt 0) {
    # Update data/bundledBooks.js
    $bLines = New-Object System.Collections.Generic.List[string]
    foreach ($k in ($bundledMap.Keys | Sort-Object)) {
        $bLines.Add("  `"$k`": { path: `"./books/$k.js`", sizeBytes: $($bundledMap[$k]) }")
    }
    $bOut = "window.APP_DATA = window.APP_DATA || {};`nwindow.APP_DATA.bundledBooks = {`n" + ($bLines -join ",`n") + "`n};"
    [System.IO.File]::WriteAllText($BundledFile, $bOut, $Utf8NoBom)

    # Update data/customBooks.js
    Save-CustomBooks -FilePath $CustomFile -Items $customBooks

    # Auto-bump CACHE_NAME in sw.js
    if (Test-Path $SwFile) {
        $swRaw = [System.IO.File]::ReadAllText($SwFile, $Utf8NoBom)
        if ($swRaw -match "CACHE_NAME\s*=\s*'bear-library-v(\d+)'") {
            $nextVer = [int]$matches[1] + 1
            $swRaw = [regex]::Replace($swRaw, "CACHE_NAME\s*=\s*'bear-library-v\d+'", "CACHE_NAME = 'bear-library-v$nextVer'")
            [System.IO.File]::WriteAllText($SwFile, $swRaw, $Utf8NoBom)
            Write-Host "Обновлена версия кэша sw.js: bear-library-v$nextVer"
        }
    }

    # Auto-bump ?v= in index.html for bundledBooks.js and customBooks.js
    if (Test-Path $IndexFile) {
        $idxRaw = [System.IO.File]::ReadAllText($IndexFile, $Utf8NoBom)
        foreach ($scriptName in @('bundledBooks.js', 'customBooks.js')) {
            $escName = [regex]::Escape($scriptName)
            if ($idxRaw -match "$escName\?v=(\d+)") {
                $nextV = [int]$matches[1] + 1
                $idxRaw = [regex]::Replace($idxRaw, "$escName\?v=\d+", "${scriptName}?v=$nextV")
            }
        }
        [System.IO.File]::WriteAllText($IndexFile, $idxRaw, $Utf8NoBom)
    }
}

Write-Host '========================================'
Write-Host ("ИТОГО: обработано={0}, совпало с каталогом={1}, новых карточек={2}, ошибок={3}, всего встроенных книг={4}" -f $importedCount, $matchedCount, $customAddedCount, $failedList.Count, $bundledMap.Count)
if ($failedList.Count -gt 0) {
    Write-Host 'Файлы с ошибками:'
    $failedList | ForEach-Object { Write-Host "  - $_" }
}
