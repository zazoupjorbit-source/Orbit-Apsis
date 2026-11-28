# Orbit Apsis pour Claude Code - installateur Windows
# Usage :  powershell -ExecutionPolicy Bypass -File installer.ps1 [-Dossier "C:\chemin\du\kit"]
# Ce que ca fait (rien n'est supprime, tout ce qui est remplace est sauvegarde avant) :
#   1. cree le dossier du kit (carte des projets, fiches, sauvegardes, controle verifier.mjs, Station)
#   2. ajoute (ou met a jour) le bloc "orbit-apsis" dans ~/.claude/CLAUDE.md
#   3. installe la competence station-univers dans ~/.claude/skills
#   4. installe l'agent lecteur (Haiku, lecture seule) dans ~/.claude/agents
#   5. lance un premier controle (tailles, cout fixe de chaque session)
#   -Depot proprietaire/nom : depot GitHub du registre des pseudos (par defaut : celui d'ou vient ce clone)
param([string]$Dossier = (Join-Path ([Environment]::GetFolderPath('MyDocuments')) 'Claude'), [string]$Depot = '')

$ErrorActionPreference = 'Stop'
$Ici = Split-Path -Parent $MyInvocation.MyCommand.Path
$Claude = if ($env:CLAUDE_CONFIG_DIR) { $env:CLAUDE_CONFIG_DIR } else { Join-Path $HOME '.claude' }
$Utf8 = New-Object System.Text.UTF8Encoding($false)
$Date = Get-Date -Format 'yyyy-MM-dd'
$DossierFwd = $Dossier -replace '\\', '/'
$Station = Join-Path $Dossier 'station'
$StationFwd = $Station -replace '\\', '/'

function Lire([string]$p) { [IO.File]::ReadAllText($p, [Text.Encoding]::UTF8) }
function Ecrire([string]$p, [string]$t) { New-Item -ItemType Directory -Force (Split-Path -Parent $p) | Out-Null; [IO.File]::WriteAllText($p, $t, $Utf8) }
if (-not $Depot -and (Get-Command git -ErrorAction SilentlyContinue)) {
    $url = "$(git -C $Ici remote get-url origin 2>$null)"
    if ($url -match 'github\.com[:/]+([\w.-]+/[\w.-]+?)(\.git)?/?$') { $Depot = $Matches[1] }
}
if ($Depot -notmatch '^[\w.-]+/[\w.-]+$') { $Depot = '{{DEPOT}}' } # pas de depot connu : la competence le signalera
function Remplir([string]$t) { $t.Replace('{{DOSSIER}}', $DossierFwd).Replace('{{STATION}}', $StationFwd).Replace('{{DATE}}', $Date).Replace('{{DEPOT}}', $Depot) }
function Sauver([string]$fichier, [string]$quoi) {
    $base = Join-Path $Dossier ("sauvegardes\claude\" + (Get-Date -Format 'yyyy-MM-dd_HHmmss') + "_$quoi")
    $d = $base; $n = 2
    while (Test-Path $d) { $d = "$base-$n"; $n++ } # jamais ecrasee par un 2e passage, meme dans la meme seconde
    New-Item -ItemType Directory -Force $d | Out-Null
    Copy-Item $fichier $d -Force
    Ecrire (Join-Path $d 'note.txt') "Quoi : $fichier avant l'installation d'Orbit Apsis.`r`nRemettre : recopier ce fichier a son emplacement d'origine.`r`n"
}

Write-Host "Orbit Apsis -> $Dossier"

# 1. Dossier du kit
foreach ($s in 'fiches', 'sauvegardes', 'modeles') { New-Item -ItemType Directory -Force (Join-Path $Dossier $s) | Out-Null }
$carte = Join-Path $Dossier 'carte-projets.md'
if (-not (Test-Path $carte)) { Ecrire $carte (Remplir (Lire "$Ici\methode\carte-projets.md")); Write-Host "[ok] carte des projets creee" }
else { Write-Host "[ok] carte des projets deja la (gardee)" }
$modele = Join-Path $Dossier 'fiches\_modele.md'
if (-not (Test-Path $modele)) { Copy-Item "$Ici\methode\fiches\_modele.md" $modele }
Copy-Item "$Ici\methode\competences\_modele\SKILL.md" (Join-Path $Dossier 'modeles\competence-SKILL.md') -Force
Write-Host "[ok] modeles de fiche et de competence"
Copy-Item "$Ici\methode\verifier.mjs" (Join-Path $Dossier 'verifier.mjs') -Force
Write-Host "[ok] controle verifier.mjs"

# 2. Bloc de regles dans ~/.claude/CLAUDE.md
$cm = Join-Path $Claude 'CLAUDE.md'
$bloc = (Remplir (Lire "$Ici\methode\CLAUDE.md")).TrimEnd()
if (Test-Path $cm) {
    Sauver $cm 'avant-kit'
    $t = Lire $cm
    $re = '(?s)<!-- orbit-apsis:debut.*?<!-- orbit-apsis:fin -->'
    if ($t -match $re) { $t = [regex]::Replace($t, $re, [Text.RegularExpressions.MatchEvaluator] { param($m) $bloc }) }
    else { $t = $t.TrimEnd() + "`r`n`r`n" + $bloc + "`r`n" }
    Ecrire $cm $t
} else { Ecrire $cm ($bloc + "`r`n") }
Write-Host "[ok] regles ajoutees a $cm (ancienne version sauvegardee)"

# 3. Station des agents (theme.json et config.json de l'utilisateur gardes)
New-Item -ItemType Directory -Force (Join-Path $Station 'fenetre') | Out-Null
foreach ($f in 'index.html', 'serveur.mjs', 'lancer.bat', 'THEME.md', 'fenetre\Station.cs', 'fenetre\compiler.bat') {
    Copy-Item "$Ici\station\$f" (Join-Path $Station $f) -Force
}
if (-not (Test-Path (Join-Path $Station 'theme.json'))) { Copy-Item "$Ici\station\theme.json" (Join-Path $Station 'theme.json') }
Write-Host "[ok] Station installee dans $Station"

# 4. Competence station-univers
$sk = Join-Path $Claude 'skills\station-univers\SKILL.md'
Ecrire $sk (Remplir (Lire "$Ici\station\competence\station-univers\SKILL.md"))
Write-Host "[ok] competence station-univers installee"

# 5. Agent lecteur (Haiku, lecture seule) : un ancien fichier different est sauvegarde avant
$ag = Join-Path $Claude 'agents\lecteur.md'
$texteAg = Remplir (Lire "$Ici\methode\agents\lecteur.md")
if ((Test-Path $ag) -and ((Lire $ag) -ne $texteAg)) { Sauver $ag 'agent-lecteur' }
Ecrire $ag $texteAg
Write-Host "[ok] agent lecteur (Haiku) installe"

# 6. Node.js et premier controle
$node = [bool](Get-Command node -ErrorAction SilentlyContinue)
if ($node) { Write-Host "[ok] Node.js $(node --version)" }
else { Write-Host "[!] Node.js introuvable : installe-le (https://nodejs.org) pour la Station et le controle." }
if ($node) {
    Write-Host ""
    Write-Host "Premier controle :"
    & node (Join-Path $Dossier 'verifier.mjs')
}

Write-Host ""
Write-Host "Termine."
Write-Host "  - Controler la methode : node $Dossier\verifier.mjs"
Write-Host "  - Lancer la Station : $Station\lancer.bat  (page : http://127.0.0.1:8777)"
Write-Host "  - Creer ton univers : ouvre Claude Code et dis 'cree mon univers de station'"
Write-Host "  - Remplir ta carte  : dis a Claude 'remplis ma carte des projets'"
