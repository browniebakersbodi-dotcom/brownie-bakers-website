@echo off
set "AGENT_DIR=%~dp0"
schtasks /Create /TN "BrownieKOTAgent" /TR "cmd /c cd /d \"%AGENT_DIR%\" && py brownie_kot_agent.py" /SC ONLOGON /F
echo Auto-start ON. Agent will start when Windows user logs in.
pause
