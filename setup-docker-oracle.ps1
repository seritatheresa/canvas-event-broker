#!/usr/bin/env powershell

# Docker Oracle Setup Script for Canvas Event Broker

Write-Host "Docker Oracle Setup for Canvas DB" -ForegroundColor Cyan
Write-Host "===================================" -ForegroundColor Cyan
Write-Host ""

# Check Docker
Write-Host "Checking Docker..." -ForegroundColor Yellow
docker --version
if ($LASTEXITCODE -ne 0) {
    Write-Host "Docker not found. Install Docker Desktop first." -ForegroundColor Red
    exit 1
}

# Try to start Docker if not running
Write-Host "Ensuring Docker daemon is running..." -ForegroundColor Yellow
docker ps > $null 2>&1
if ($LASTEXITCODE -ne 0) {
    Write-Host "Starting Docker Desktop..." -ForegroundColor Cyan
    & "C:\Program Files\Docker\Docker\Docker Desktop.exe" > $null 2>&1
    Start-Sleep -Seconds 15
    docker ps > $null 2>&1
    if ($LASTEXITCODE -ne 0) {
        Write-Host "Docker daemon failed to start. Please open Docker Desktop manually." -ForegroundColor Red
        exit 1
    }
}
Write-Host "Docker daemon is running" -ForegroundColor Green
Write-Host ""

# Pull Oracle image
Write-Host "Pulling Oracle XE image..." -ForegroundColor Yellow
docker pull gvenzl/oracle-xe:latest
if ($LASTEXITCODE -ne 0) {
    Write-Host "Failed to pull Oracle image" -ForegroundColor Red
    exit 1
}
Write-Host ""

# Clean up existing container
Write-Host "Checking for existing oracle-canvas container..." -ForegroundColor Yellow
$container = docker ps -a -q --filter name=oracle-canvas 2>$null
if ($container) {
    Write-Host "Stopping and removing existing container..." -ForegroundColor Cyan
    docker stop oracle-canvas 2>$null
    docker rm oracle-canvas 2>$null
}
Write-Host ""

# Start Oracle container
Write-Host "Starting Oracle XE container..." -ForegroundColor Yellow
docker run -d -p 1521:1521 --name oracle-canvas -e ORACLE_PWD=canvas_password -e ORACLE_CHARACTERSET=AL32UTF8 gvenzl/oracle-xe:latest
if ($LASTEXITCODE -ne 0) {
    Write-Host "Failed to start Oracle container" -ForegroundColor Red
    exit 1
}
Write-Host "Container started" -ForegroundColor Green
Write-Host ""

# Wait for Oracle to be ready
Write-Host "Waiting for Oracle to initialize (2-3 minutes)..." -ForegroundColor Yellow
$maxWait = 180
$elapsed = 0
$ready = $false

while ($elapsed -lt $maxWait) {
    $logs = docker logs oracle-canvas 2>&1 | Out-String
    if ($logs -match "Database ready to use") {
        $ready = $true
        break
    }
    Start-Sleep -Seconds 10
    $elapsed += 10
    Write-Host "  Still waiting... $elapsed seconds" -ForegroundColor Cyan
}

if ($ready) {
    Write-Host "Oracle is ready!" -ForegroundColor Green
} else {
    Write-Host "Timeout waiting for Oracle. It may still be initializing." -ForegroundColor Yellow
    Write-Host "Check status with: docker logs oracle-canvas" -ForegroundColor Cyan
}

Write-Host ""
Write-Host "Setup Complete!" -ForegroundColor Green
Write-Host "Connection Details:" -ForegroundColor Cyan
Write-Host "  Host: localhost:1521" -ForegroundColor White
Write-Host "  SID: XE" -ForegroundColor White
Write-Host "  User: sys" -ForegroundColor White
Write-Host "  Password: canvas_password" -ForegroundColor White
Write-Host ""
Write-Host "Next: Create Canvas tables with:" -ForegroundColor Cyan
Write-Host "  docker cp sql/01_CREATE_CANVASDB.sql oracle-canvas:/tmp/" -ForegroundColor White
Write-Host "  docker exec oracle-canvas sqlplus sys/canvas_password@XE as sysdba @/tmp/01_CREATE_CANVASDB.sql" -ForegroundColor White
Write-Host ""
