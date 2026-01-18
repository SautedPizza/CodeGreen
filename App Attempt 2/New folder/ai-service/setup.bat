@echo off
echo Setting up AI Recommendation Service for Agricultural Subsidies
echo =================================================================

cd ai-service

echo Installing Python dependencies...
pip install -r requirements.txt

if %errorlevel% neq 0 (
    echo Error installing Python dependencies
    pause
    exit /b 1
)

echo Creating necessary directories...
if not exist models mkdir models
if not exist data mkdir data

echo Generating enhanced training data...
python data_utils.py

if %errorlevel% neq 0 (
    echo Error generating training data
    pause
    exit /b 1
)

echo Training AI model...
python train_model.py

if %errorlevel% neq 0 (
    echo Error training model
    pause
    exit /b 1
)

echo AI service setup completed successfully!
echo.
echo To start the AI service, run: python app.py
echo The service will be available at http://localhost:5001
echo.
pause