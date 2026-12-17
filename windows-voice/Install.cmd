@echo off
setlocal
cd /d "%~dp0"
echo Banagar Persian Voice - Windows x64
echo Step 1: Python 3.12 and local speech engines
py -3.12 -V >nul 2>&1
if errorlevel 1 (
  winget install -e --id Python.Python.3.12 --scope user
  echo After Python installation, reopen Install.cmd. If needed, install Python 3.12 x64 from python.org.
  pause
  exit /b
)
py -3.12 -m venv .venv || goto fail
.venv\Scripts\python.exe -m pip install piper-tts==1.9.2 vosk==0.3.45 || goto fail
.venv\Scripts\python.exe setup_models.py || goto fail
echo Step 2: Optional Qwen 2.5 3B local chat model via Ollama, about 2 GB.
choice /m "Install the local chat model now"
if errorlevel 2 goto start
where ollama >nul 2>&1
if errorlevel 1 (
  winget install -e --id Ollama.Ollama
  echo Open Ollama and run Install.cmd again if the model download fails.
)
set "PATH=%LOCALAPPDATA%\Programs\Ollama;%PATH%"
ollama pull qwen2.5:3b || echo Chat is unavailable until you start Ollama and run ollama pull qwen2.5:3b
:start
call Start.cmd
exit /b
:fail
echo Installation incomplete. Check your connection, Windows x64 and Python 3.12.
pause
