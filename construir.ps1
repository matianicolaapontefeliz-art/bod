# Construye XIOM.IA (Bod.exe) e instala el programa en esta computadora.
# No necesita instalar nada: usa el compilador de C# y el motor de Edge (WebView2) que ya trae Windows 10/11.
# Solo descarga una vez las piezas de WebView2 (unos 10 MB) desde NuGet, el sitio oficial de Microsoft.
# Uso:  clic derecho > "Ejecutar con PowerShell"   o   pwsh -File construir.ps1
$ErrorActionPreference = 'Stop'
$origen  = $PSScriptRoot
$obra    = Join-Path $env:LOCALAPPDATA 'bod-build'
$destino = Join-Path $env:LOCALAPPDATA 'Programs\Bod'
$version = '1.0.4402.50'
$csc     = Join-Path $env:WINDIR 'Microsoft.NET\Framework64\v4.0.30319\csc.exe'

if (-not (Test-Path $csc)) { throw 'No encontré el compilador de C# de Windows (.NET Framework 4).' }
New-Item -ItemType Directory -Force (Join-Path $obra 'webview2'), (Join-Path $obra 'salida') | Out-Null

Write-Host '1/4  Piezas de WebView2...'
$paquete = Join-Path $obra "webview2\wv2-$version.nupkg"
if (-not (Test-Path $paquete)) {
  Invoke-WebRequest "https://api.nuget.org/v3-flatcontainer/microsoft.web.webview2/$version/microsoft.web.webview2.$version.nupkg" -OutFile $paquete
}
Add-Type -AssemblyName System.IO.Compression.FileSystem
$zip = [IO.Compression.ZipFile]::OpenRead($paquete)
try {
  foreach ($e in $zip.Entries) {
    if ($e.FullName -in 'lib/net462/Microsoft.Web.WebView2.Core.dll', 'lib/net462/Microsoft.Web.WebView2.WinForms.dll', 'runtimes/win-x64/native/WebView2Loader.dll') {
      [IO.Compression.ZipFileExtensions]::ExtractToFile($e, (Join-Path $obra "salida\$($e.Name)"), $true)
    }
  }
} finally { $zip.Dispose() }

$ver = (Get-Content (Join-Path $origen 'version.json') -Raw -Encoding UTF8 | ConvertFrom-Json).version
Write-Host "2/4  Armando Bod.exe (versión $ver)..."
$salida = Join-Path $obra 'salida'
$num = (($ver -split '\.') + @('0', '0', '0'))[0..3] -join '.'
Set-Content (Join-Path $obra 'Version.cs') "[assembly: System.Reflection.AssemblyVersion(`"$num`")]`n[assembly: System.Reflection.AssemblyFileVersion(`"$num`")]`n[assembly: System.Reflection.AssemblyInformationalVersion(`"$ver`")]" -Encoding UTF8
& $csc /nologo /target:winexe /platform:x64 /optimize+ /out:"$salida\Bod.exe" /win32icon:"$origen\iconos\icono.ico" `
  /r:"$salida\Microsoft.Web.WebView2.Core.dll" /r:"$salida\Microsoft.Web.WebView2.WinForms.dll" `
  /r:System.Windows.Forms.dll /r:System.Drawing.dll /r:System.Web.Extensions.dll "$origen\Bod.cs" "$obra\Version.cs"
if ($LASTEXITCODE) { throw 'No se pudo armar Bod.exe' }
Copy-Item "$origen\chat.html", "$origen\version.json", "$origen\vendor\qrcode.js" $salida -Force

Write-Host '3/4  Instalando en' $destino
Get-Process Bod -ErrorAction SilentlyContinue | Where-Object { $_.Path -like "$destino*" } | Stop-Process -Force
Start-Sleep -Milliseconds 500
New-Item -ItemType Directory -Force $destino | Out-Null
Remove-Item (Join-Path $destino 'terminal.css'), (Join-Path $destino 'terminal.js') -ErrorAction SilentlyContinue
Copy-Item "$salida\*" $destino -Force

Write-Host '4/4  Accesos directos...'
$shell = New-Object -ComObject WScript.Shell
foreach ($carpeta in [Environment]::GetFolderPath('Desktop'), (Join-Path $env:APPDATA 'Microsoft\Windows\Start Menu\Programs')) {
  Remove-Item (Join-Path $carpeta 'Bod.lnk'), (Join-Path $carpeta 'Asistente Bod.lnk') -ErrorAction SilentlyContinue
  $acceso = $shell.CreateShortcut((Join-Path $carpeta 'XIOM.IA.lnk'))
  $acceso.TargetPath = Join-Path $destino 'Bod.exe'
  $acceso.WorkingDirectory = $destino
  $acceso.IconLocation = (Join-Path $destino 'Bod.exe') + ',0'
  $acceso.Description = 'XIOM.IA: aprende contigo cada día'
  $acceso.Save()
}
Write-Host "Listo. XIOM.IA $ver quedó en el escritorio y en el menú Inicio."
if (-not (Test-Path (Join-Path $env:LOCALAPPDATA 'Bod\config.json'))) {
  Write-Warning 'Falta %LOCALAPPDATA%\Bod\config.json con la dirección del servidor y la clave: {"servidor": "https://...workers.dev", "clave": "..."}'
}
