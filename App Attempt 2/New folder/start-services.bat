@echo off
echo Starting Agricultural Platform with AI Recommendations
echo =====================================================

echo Starting AI Recommendation Service...
start "AI Service" cmd /k "cd ai-service && python app.py"

timeout /t 3 /nobreak > nul

echo Starting Main Application Server...
start "Main Server" cmd /k "node server.js"

echo.
echo Services starting up...
echo - AI Service: http://localhost:5002
echo - Main App: http://localhost:5000
echo.
echo Press any key to stop all services...
pause > nul

echo Stopping services...
taskkill /fi "WINDOWTITLE eq AI Service*" /t /f > nul 2>&1
taskkill /fi "WINDOWTITLE eq Main Server*" /t /f > nul 2>&1

echo All services stopped.
pause