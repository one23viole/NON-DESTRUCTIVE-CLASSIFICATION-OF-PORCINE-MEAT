@echo off
rem Build the thesis PDF into _thesis-docs\build\Thesis-Proposal.pdf
rem Needs MiKTeX (https://miktex.org/download) or TeX Live with pdflatex and biber.
rem Usage: double-click this file, or run  _thesis-docs\tool\build.bat
setlocal
cd /d "%~dp0.."
set MAIN=0_main_CTU-CoE-Thesis-Template
set JOB=Thesis-Proposal
set OUT=build
where pdflatex >nul 2>nul || (echo ERROR: pdflatex not found. Install MiKTeX first. & goto :fail)
where biber >nul 2>nul || (echo ERROR: biber not found. Install it from the MiKTeX Console. & goto :fail)
for %%d in ("%OUT%" "%OUT%\main" "%OUT%\preliminaries" "%OUT%\supplementary" "%OUT%\include") do if not exist %%d mkdir %%d
echo [1/4] pdflatex
call :latex || goto :texfail
echo [2/4] biber
biber --input-directory=%OUT% --output-directory=%OUT% %JOB% >nul || (echo ERROR: biber failed, see %OUT%\%JOB%.blg & goto :fail)
echo [3/4] pdflatex
call :latex || goto :texfail
echo [4/4] pdflatex
call :latex || goto :texfail
findstr /r /c:"Citation .* undefined" "%OUT%\%JOB%.log" >nul && echo WARNING: some citations are undefined, see %OUT%\%JOB%.log
echo Done: _thesis-docs\%OUT%\%JOB%.pdf
pause
exit /b 0

:latex
pdflatex -interaction=nonstopmode -output-directory=%OUT% -jobname=%JOB% %MAIN%.tex >nul
exit /b %errorlevel%

:texfail
echo ERROR: pdflatex failed. First error in %OUT%\%JOB%.log:
findstr /n /c:"!" "%OUT%\%JOB%.log"
:fail
pause
exit /b 1
