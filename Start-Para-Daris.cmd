@echo off
cd /d "%~dp0"
if exist "..\work\package\bin\npm-cli.js" (
 node "..\work\package\bin\npm-cli.js" run dev
) else (
 if not exist node_modules call npm install
 call npm run dev
)
