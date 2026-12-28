# Publica Batuta en tu GitHub (repositorio publico) y activa GitHub Pages.
# Usalo tambien para subir cambios. Necesita git y gh con la sesion iniciada.
Set-Location $PSScriptRoot
$repo = "batuta"
function Comprobar($paso) { if ($LASTEXITCODE -ne 0) { Write-Host "Ha fallado: $paso" -ForegroundColor Red; exit 1 } }
# Repite una orden de git si el disco falla un momento
function Insistir($paso, $orden) {
  for ($i = 1; $i -le 5; $i++) { git @orden; if ($LASTEXITCODE -eq 0) { return }; Write-Host "Reintento $i..."; Start-Sleep -Seconds 1 }
  Write-Host "Ha fallado: $paso" -ForegroundColor Red; exit 1
}

if (Select-String -Path "config.js" -Pattern "clave:\s*'(sb_secret_|eyJ)" -Quiet) {
  Write-Host "config.js lleva una clave que no es la publicable (sb_publishable_). No subo nada." -ForegroundColor Red; exit 1
}
$login = gh api user --jq .login; Comprobar "leer tu usuario de GitHub (prueba con: gh auth login)"
$id = gh api user --jq .id; Comprobar "leer tu usuario de GitHub"

if (-not (Test-Path ".git")) { git init -b main; Comprobar "crear el repositorio local" }
# Correo anonimo de GitHub, para no publicar el tuyo
git config user.name "$login"
git config user.email "$id+$login@users.noreply.github.com"
# Solo en este repositorio: no forzar el volcado a disco (daba "fsync error") y no cambiar los finales de linea
git config core.fsync none
git config core.autocrlf false
Insistir "preparar los archivos" @("add", "-A")
git diff --cached --quiet
if ($LASTEXITCODE -ne 0) { Insistir "guardar los cambios" @("commit", "-q", "-m", "Actualiza Batuta") }
# Como no se fuerza el volcado, se comprueba que todo ha quedado bien escrito
git fsck --no-dangling --no-progress; Comprobar "comprobar que los archivos estan bien guardados"

git remote get-url origin 2>$null | Out-Null
if ($LASTEXITCODE -ne 0) {
  $si = Read-Host "Se creara el repositorio PUBLICO $login/$repo. Cualquiera podra ver el codigo. Escribe SI para seguir"
  if ($si -ne "SI") { Write-Host "Cancelado."; exit 0 }
  gh repo create $repo --public --source . --remote origin; Comprobar "crear el repositorio"
}
Insistir "subir los archivos" @("push", "-u", "origin", "main")

gh api "repos/$login/$repo/pages" 2>$null | Out-Null
if ($LASTEXITCODE -ne 0) {
  gh api -X POST "repos/$login/$repo/pages" -f "source[branch]=main" -f "source[path]=/" | Out-Null; Comprobar "activar Pages (tambien puedes hacerlo en Settings > Pages)"
}
# Descripcion, enlace y temas que se ven a la derecha del repositorio
gh repo edit "$login/$repo" --description "App web para musicos: saca los acordes de tus canciones, separa las pistas, entrena el oido y afina. Gratis y en espanol." --homepage "https://$($login.ToLower()).github.io/$repo/" --add-topic "musica,acordes,guitarra,piano,ukelele,afinador,ear-training,chord-recognition,pwa,javascript"
if ($LASTEXITCODE -ne 0) { Write-Host "No he podido poner la descripcion y los temas. Lo demas si esta subido." -ForegroundColor Yellow }

Write-Host ""
Write-Host "Listo. En un par de minutos estara en https://$($login.ToLower()).github.io/$repo/" -ForegroundColor Green
