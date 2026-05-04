@echo off
echo Starting Aquaculture Backend...
SET PYTHON=C:\Users\m.mathi\AppData\Local\Programs\Python\Python314\python.exe
cd backend
%PYTHON% -m pip install -r requirements.txt
%PYTHON% -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
pause
