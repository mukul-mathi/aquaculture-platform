@echo off
echo Starting Aquaculture Frontend...
SET NPM="C:\Program Files\nodejs\npm.cmd"
SET NODE_PATH=C:\Program Files\nodejs
SET PATH=%NODE_PATH%;%PATH%
cd /d C:\Users\m.mathi\claude\aquaculture-platform\frontend
%NPM% install
%NPM% run dev
pause
