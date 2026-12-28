@echo off
title Brownie Bakers KOT Agent Install
echo Installing Python packages for KOT printing...
py -m pip install --upgrade pywin32
if not exist config.json copy config.example.json config.json
echo.
echo DONE. Now open config.json in Notepad:
echo  branch = BODI or CBM or CMR
echo  token = token you set in Owner Printer Settings
echo  printer = thermal printer name, or blank for Windows default printer
echo Then double-click START-KOT-AGENT.bat
pause
