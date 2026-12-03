@echo off
setlocal
set "mavi_node=node.exe"
where node.exe >nul 2>nul
if errorlevel 1 (
    if exist "%ProgramFiles%\nodejs\node.exe" (
        set "mavi_node=%ProgramFiles%\nodejs\node.exe"
    ) else (
        set "mavi_node=%ProgramFiles%\WindowsApps\OpenAI.CodexPrimaryRuntime.v26-1201-1055-0_26.1201.1055.0_x64__3k8sg7r9htsxt\dependencies\node\bin\node.exe"
    )
)
"%mavi_node%" -e "process.exit(Number(process.versions.node.split('.')[0]) < 22 ? 1 : 0)" >nul 2>nul
if errorlevel 1 (
    echo Para abrir MAVI con Gemini se necesita Node.js 22 o posterior.
    pause
    exit /b 1
)
"%mavi_node%" "%~dp0mavi.mjs" --configurar
if errorlevel 1 pause
