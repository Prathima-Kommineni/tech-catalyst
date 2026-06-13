@REM Maven Wrapper script for Windows
@REM This script downloads and runs the Maven wrapper

@echo off
setlocal

set "MAVEN_WRAPPER_PROPERTIES=.mvn\wrapper\maven-wrapper.properties"
set "MAVEN_HOME=%USERPROFILE%\.m2\wrapper\dists"

for /f "tokens=1,* delims==" %%a in ('findstr "distributionUrl" "%MAVEN_WRAPPER_PROPERTIES%"') do set "MAVEN_DIST_URL=%%b"

if not exist "%MAVEN_HOME%" mkdir "%MAVEN_HOME%"

set MAVEN_CMD=mvn
if exist "%MAVEN_HOME%\bin\mvn.cmd" set "MAVEN_CMD=%MAVEN_HOME%\bin\mvn.cmd"

%MAVEN_CMD% %*
