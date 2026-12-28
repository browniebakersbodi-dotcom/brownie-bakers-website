BROWNIE BAKERS - AUTOMATIC KOT PRINT SETUP (Windows branch laptop)

1. Owner login: browniebakers.in/owner-admin.html (Staff ID: owner)
2. Printer Settings -> your branch (BODI / CBM / CMR) -> set a strong Print-agent token -> Save. Remember this token, it is not shown again.
3. Branch laptop: install Python from python.org (tick Add Python to PATH).
4. Download and unzip Brownie-KOT-Agent.zip. Double-click INSTALL.bat.
5. Open config.json in Notepad. Set branch, token (same as step 2), printer name (blank = default printer). Save.
6. Connect 80mm thermal printer, set it as Windows default printer, load paper, switch ON.
7. Double-click START-KOT-AGENT.bat. Keep window open. It polls every 5 seconds and prints new KOT automatically, no clicking.
8. Optional auto-start: double-click AUTO-START-ON.bat once.
9. Test: Owner Printer Settings -> Test Print for that branch. KOT should print and dashboard queue should show printed (agent acknowledgement).

Offline: if internet/printer off, jobs stay queued and retry. Duplicate: agent remembers printed job IDs, server queue prevents duplicate original KOT. Reprint button creates DUPLICATE KOT on purpose.
Browser fallback: keep Staff Portal open, Printer Settings -> Browser auto-print fallback ON, Chrome shortcut with --kiosk-printing for silent browser print.
