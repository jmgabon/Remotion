@echo off
setlocal EnableDelayedExpansion
title Dorky Facts - Make video
cd /d "%~dp0"

echo.
echo  ===== DORKY FACTS - MAKE VIDEO =====
echo.

rem ---- 1. Pick the episode -------------------------------------------
set COUNT=0
for /d %%D in (episodes\*) do (
  if exist "%%D\script.json" (
    set /a COUNT+=1
    set "EP_!COUNT!=%%~nxD"
    echo    !COUNT!. %%~nxD
  )
)
if %COUNT%==0 (
  echo  No episodes found. Put a script.json in episodes\^<name^>\ first.
  goto :end
)
echo.
set "PICK="
set /p "PICK= Type the number (or the folder name) and press Enter: "
if "%PICK%"=="" goto :badpick
set "EP="
if defined EP_%PICK% set "EP=!EP_%PICK%!"
if not defined EP if exist "episodes\%PICK%\script.json" set "EP=%PICK%"
if not defined EP goto :badpick

echo.
echo  Episode: %EP%
echo.

rem ---- 2. Voices (only missing or changed lines; asks before spending) --
echo  ----- Step 1 of 2: voices -----
call npm run voice -- "episodes/%EP%"
if errorlevel 1 (
  echo.
  echo  STOPPED: the voice step did not finish. Read the message above.
  goto :end
)

rem ---- 3. Render -----------------------------------------------------------
echo.
echo  ----- Step 2 of 2: render video (takes a few minutes) -----
if not exist out mkdir out
set "PROPS=%TEMP%\dorky-facts-render-props.json"
> "%PROPS%" echo {"episode":"%EP%"}
call npx remotion render Episode "out/%EP%.mp4" --props="%PROPS%"
if errorlevel 1 (
  echo.
  echo  STOPPED: the render failed. Read the message above.
  goto :end
)

echo.
echo  DONE. Your video: out\%EP%.mp4
explorer /select,"%CD%\out\%EP%.mp4"
goto :end

:badpick
echo.
echo  "%PICK%" is not on the list. Run me again and type one of the numbers.

:end
echo.
pause
