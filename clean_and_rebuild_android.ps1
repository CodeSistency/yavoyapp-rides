# Script para limpiar y regenerar el proyecto Android
# Esto asegura que la API key de Google Maps se agregue correctamente al manifest

Write-Host "Limpiando proyecto Android..." -ForegroundColor Yellow

# 1. Limpiar carpeta android (si existe)
if (Test-Path "android") {
    Write-Host "   Eliminando carpeta android..." -ForegroundColor Cyan
    Remove-Item -Recurse -Force "android"
    Write-Host "   Carpeta android eliminada" -ForegroundColor Green
} else {
    Write-Host "   Carpeta android no existe" -ForegroundColor Gray
}

# 2. Limpiar node_modules/.cache si existe
if (Test-Path "node_modules\.cache") {
    Write-Host "   Limpiando cache de node_modules..." -ForegroundColor Cyan
    Remove-Item -Recurse -Force "node_modules\.cache"
    Write-Host "   Cache limpiado" -ForegroundColor Green
}

# 3. Limpiar .expo si existe
if (Test-Path ".expo") {
    Write-Host "   Limpiando .expo..." -ForegroundColor Cyan
    Remove-Item -Recurse -Force ".expo"
    Write-Host "   .expo limpiado" -ForegroundColor Green
}

Write-Host ""
Write-Host "Regenerando proyecto Android con prebuild..." -ForegroundColor Yellow
Write-Host "   Esto puede tomar unos minutos..." -ForegroundColor Gray

# 4. Ejecutar prebuild para regenerar android
npx expo prebuild --platform android --clean

if ($LASTEXITCODE -eq 0) {
    Write-Host ""
    Write-Host "Proyecto Android regenerado exitosamente!" -ForegroundColor Green
    Write-Host ""
    Write-Host "Verificando que la API key este en el manifest..." -ForegroundColor Yellow
    
    # 5. Verificar que la API key este en el manifest
    $manifestPath = "android\app\src\main\AndroidManifest.xml"
    if (Test-Path $manifestPath) {
        $manifestContent = Get-Content $manifestPath -Raw
        if ($manifestContent -match "com\.google\.android\.geo\.API_KEY") {
            Write-Host "   API key encontrada en AndroidManifest.xml" -ForegroundColor Green
        } else {
            Write-Host "   API key NO encontrada en AndroidManifest.xml" -ForegroundColor Red
            Write-Host "   Necesitaras agregarla manualmente" -ForegroundColor Yellow
        }
    } else {
        Write-Host "   AndroidManifest.xml no encontrado" -ForegroundColor Red
    }
    
    Write-Host ""
    Write-Host "Proximos pasos:" -ForegroundColor Cyan
    Write-Host "   1. Verifica que la API key este en android/app/src/main/AndroidManifest.xml" -ForegroundColor White
    Write-Host "   2. Ejecuta: npx expo run:android" -ForegroundColor White
    Write-Host ""
} else {
    Write-Host ""
    Write-Host "Error al regenerar el proyecto" -ForegroundColor Red
    Write-Host "   Revisa los errores arriba" -ForegroundColor Yellow
    exit 1
}
