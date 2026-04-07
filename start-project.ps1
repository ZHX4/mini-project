[CmdletBinding()]
param()

$ErrorActionPreference = "Stop"

function Write-Step {
    param([string]$Message)
    Write-Host "[quiz-launcher] $Message" -ForegroundColor Cyan
}

function Resolve-BinaryPath {
    param([string]$BinaryName)

    $command = Get-Command $BinaryName -ErrorAction SilentlyContinue | Select-Object -First 1
    if ($command -and $command.Source) {
        return $command.Source
    }

    $searchRoots = @(
        "C:\Program Files\MySQL",
        "C:\Program Files (x86)\MySQL"
    )

    foreach ($root in $searchRoots) {
        if (-not (Test-Path $root)) {
            continue
        }

        $match = Get-ChildItem -Path $root -Filter $BinaryName -Recurse -ErrorAction SilentlyContinue | Select-Object -First 1
        if ($match) {
            return $match.FullName
        }
    }

    return $null
}

function Initialize-TemplateFile {
    param(
        [string]$TemplatePath,
        [string]$TargetPath
    )

    if (-not (Test-Path $TargetPath)) {
        Copy-Item -Path $TemplatePath -Destination $TargetPath
        Write-Step "Created $(Split-Path -Leaf $TargetPath) from template."
    }
}

function Set-EnvKey {
    param(
        [string]$FilePath,
        [string]$Key,
        [string]$Value
    )

    $lines = @(Get-Content -Path $FilePath)
    $pattern = "^\s*" + [regex]::Escape($Key) + "\s*="
    $updated = $false

    for ($index = 0; $index -lt $lines.Count; $index++) {
        if ($lines[$index] -match $pattern) {
            $lines[$index] = "$Key=$Value"
            $updated = $true
            break
        }
    }

    if (-not $updated) {
        $lines += "$Key=$Value"
    }

    Set-Content -Path $FilePath -Value $lines -Encoding ASCII
}

function Test-PortListening {
    param([int]$Port)

    try {
        $connections = Get-NetTCPConnection -LocalPort $Port -State Listen -ErrorAction Stop
        return ($connections | Measure-Object).Count -gt 0
    }
    catch {
        return $false
    }
}

function Test-MySqlReady {
    param(
        [string]$MySqlExe,
        [int]$Port
    )

    try {
        & $MySqlExe -h 127.0.0.1 -P $Port -u root --protocol=TCP -e "SELECT 1;" *> $null
        return $LASTEXITCODE -eq 0
    }
    catch {
        return $false
    }
}

try {
    $projectRoot = Split-Path -Parent $MyInvocation.MyCommand.Path
    $backendDir = Join-Path $projectRoot "backend"
    $backendPublicDir = Join-Path $backendDir "public"
    $frontendDir = Join-Path $projectRoot "frontend"

    if (-not (Test-Path $backendDir) -or -not (Test-Path $frontendDir)) {
        throw "Run this script from the project root where backend and frontend folders exist."
    }

    if (-not (Get-Command php -ErrorAction SilentlyContinue)) {
        throw "PHP was not found in PATH. Install PHP 8+ and retry."
    }

    if (-not (Get-Command npm -ErrorAction SilentlyContinue)) {
        throw "npm was not found in PATH. Install Node.js (which includes npm) and retry."
    }

    $backendEnvTemplate = Join-Path $backendDir ".env.example"
    $backendEnv = Join-Path $backendDir ".env"
    $frontendEnvTemplate = Join-Path $frontendDir ".env.example"
    $frontendEnv = Join-Path $frontendDir ".env"

    Initialize-TemplateFile -TemplatePath $backendEnvTemplate -TargetPath $backendEnv
    Initialize-TemplateFile -TemplatePath $frontendEnvTemplate -TargetPath $frontendEnv

    $mysqldExe = Resolve-BinaryPath -BinaryName "mysqld.exe"
    $mysqlExe = Resolve-BinaryPath -BinaryName "mysql.exe"

    if (-not $mysqldExe -or -not $mysqlExe) {
        throw "MySQL Server binaries were not found. Install MySQL Server, then retry."
    }

    $mysqlBaseDir = Split-Path -Parent (Split-Path -Parent $mysqldExe)
    $localMySqlDir = Join-Path $backendDir ".local-mysql"
    $mysqlDataDir = Join-Path $localMySqlDir "data"
    $mysqlTmpDir = Join-Path $localMySqlDir "tmp"
    $mysqlPort = 3307

    New-Item -ItemType Directory -Path $localMySqlDir -Force | Out-Null
    New-Item -ItemType Directory -Path $mysqlDataDir -Force | Out-Null
    New-Item -ItemType Directory -Path $mysqlTmpDir -Force | Out-Null

    $mysqlSystemDir = Join-Path $mysqlDataDir "mysql"
    if (-not (Test-Path $mysqlSystemDir)) {
        Write-Step "Initializing local MySQL data directory..."
        & $mysqldExe "--initialize-insecure" "--basedir=$mysqlBaseDir" "--datadir=$mysqlDataDir" *> $null
        if ($LASTEXITCODE -ne 0) {
            throw "Failed to initialize MySQL data directory."
        }
    }

    if (-not (Test-MySqlReady -MySqlExe $mysqlExe -Port $mysqlPort)) {
        Write-Step "Starting local MySQL on port $mysqlPort..."
        $mysqldArgs = @(
            "--basedir=$mysqlBaseDir",
            "--datadir=$mysqlDataDir",
            "--tmpdir=$mysqlTmpDir",
            "--port=$mysqlPort",
            "--bind-address=127.0.0.1"
        )

        Start-Process -FilePath $mysqldExe -ArgumentList $mysqldArgs -WindowStyle Minimized | Out-Null

        $isReady = $false
        for ($attempt = 0; $attempt -lt 45; $attempt++) {
            Start-Sleep -Seconds 1
            if (Test-MySqlReady -MySqlExe $mysqlExe -Port $mysqlPort) {
                $isReady = $true
                break
            }
        }

        if (-not $isReady) {
            throw "MySQL did not become ready on port $mysqlPort."
        }
    }
    else {
        Write-Step "Local MySQL is already running on port $mysqlPort."
    }

    Set-EnvKey -FilePath $backendEnv -Key "APP_URL" -Value "http://127.0.0.1:8000"
    Set-EnvKey -FilePath $backendEnv -Key "DB_HOST" -Value "127.0.0.1"
    Set-EnvKey -FilePath $backendEnv -Key "DB_PORT" -Value "$mysqlPort"
    Set-EnvKey -FilePath $backendEnv -Key "DB_NAME" -Value "quiz_platform"
    Set-EnvKey -FilePath $backendEnv -Key "DB_USER" -Value "root"
    Set-EnvKey -FilePath $backendEnv -Key "DB_PASSWORD" -Value ""
    Set-EnvKey -FilePath $backendEnv -Key "CORS_ALLOW_ORIGIN" -Value "http://127.0.0.1:5173"

    Set-EnvKey -FilePath $frontendEnv -Key "VITE_API_URL" -Value "http://127.0.0.1:8000"

    $schemaFile = Join-Path $backendDir "sql\schema.sql"
    $seedFile = Join-Path $backendDir "sql\seed.sql"

    Write-Step "Applying schema and seed data..."
    Get-Content -Path $schemaFile -Raw | & $mysqlExe -h 127.0.0.1 -P $mysqlPort -u root --protocol=TCP
    if ($LASTEXITCODE -ne 0) {
        throw "Failed to apply schema.sql"
    }

    Get-Content -Path $seedFile -Raw | & $mysqlExe -h 127.0.0.1 -P $mysqlPort -u root --protocol=TCP
    if ($LASTEXITCODE -ne 0) {
        throw "Failed to apply seed.sql"
    }

    $frontendNodeModules = Join-Path $frontendDir "node_modules"
    if (-not (Test-Path $frontendNodeModules)) {
        Write-Step "Installing frontend dependencies..."
        Push-Location $frontendDir
        try {
            & npm install
            if ($LASTEXITCODE -ne 0) {
                throw "npm install failed"
            }
        }
        finally {
            Pop-Location
        }
    }

    $shellExe = if (Get-Command pwsh -ErrorAction SilentlyContinue) { "pwsh" } else { "powershell" }

    if (-not (Test-PortListening -Port 8000)) {
        Write-Step "Starting backend API on http://127.0.0.1:8000"
        $backendCommand = "Set-Location '$backendPublicDir'; php -S 127.0.0.1:8000"
        Start-Process -FilePath $shellExe -ArgumentList @("-NoExit", "-Command", $backendCommand) | Out-Null
    }
    else {
        Write-Step "Port 8000 already in use. Backend start skipped."
    }

    if (-not (Test-PortListening -Port 5173)) {
        Write-Step "Starting frontend on http://127.0.0.1:5173"
        $frontendCommand = "Set-Location '$frontendDir'; npm run dev -- --host 127.0.0.1 --port 5173"
        Start-Process -FilePath $shellExe -ArgumentList @("-NoExit", "-Command", $frontendCommand) | Out-Null
    }
    else {
        Write-Step "Port 5173 already in use. Frontend start skipped."
    }

    Write-Host ""
    Write-Host "Presentation stack is ready:" -ForegroundColor Green
    Write-Host "  Frontend: http://127.0.0.1:5173"
    Write-Host "  Backend:  http://127.0.0.1:8000"
    Write-Host "  Admin:    admin / Admin@123"
    Write-Host ""
    Write-Host "Close the spawned terminal windows when you are done presenting." -ForegroundColor Yellow
}
catch {
    Write-Host "[quiz-launcher] ERROR: $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}
