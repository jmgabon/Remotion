@echo off
setlocal EnableDelayedExpansion
title Dorky Facts - Preview
cd /d "%~dp0"

echo.
echo  ===== DORKY FACTS - PREVIEW =====
echo.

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

if not exist "public\episodes\%EP%\script.json" (
  echo.
  echo  %EP% has no voices yet. Run make-video.bat first ^(or: npm run voice -- episodes/%EP%^).
  goto :end
)

set "PROPS=%TEMP%\dorky-facts-preview-props.json"
> "%PROPS%" echo {"episode":"%EP%"}

echo.
echo  Opening Remotion Studio with %EP% ...
echo  In the browser: click "Episode" in the list on the left, then press Space to play.
echo  Changed script.json? Run make-video.bat (or npm run voice) so the preview updates.
echo  To stop: close this window.
echo.
call npx remotion studio --props="%PROPS%"
goto :end

:badpick
echo.
echo  "%PICK%" is not on the list. Run me again and type one of the numbers.

:end
echo.
pause
