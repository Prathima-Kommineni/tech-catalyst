@REM Maven Wrapper script for Windows
@REM This script downloads and runs the Maven wrapper

@echo off
setlocal

set "MAVEN_PROJECTBASEDIR=%~dp0"
set "MAVEN_WRAPPER_PROPERTIES=%MAVEN_PROJECTBASEDIR%.mvn\wrapper\maven-wrapper.properties"

if exist "%MAVEN_PROJECTBASEDIR%\mvnw.cmd" (
    set "WRAPPER_LAUNCHER=org.apache.maven.wrapper.MavenWrapperMain"
)

set "MAVEN_CMD=mvn"

if exist "%MAVEN_PROJECTBASEDIR%.mvn\wrapper\maven-wrapper.jar" (
    set "MAVEN_CMD=java -jar %MAVEN_PROJECTBASEDIR%.mvn\wrapper\maven-wrapper.jar"
) else (
    where mvn >nul 2>&1
    if %ERRORLEVEL% neq 0 (
        echo Maven not found. Please install Maven or provide the maven-wrapper.jar
        exit /b 1
    )
)

%MAVEN_CMD% %*

endlocal
