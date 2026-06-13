@REM ----------------------------------------------------------------------------
@REM Licensed to the Apache Software Foundation (ASF) under one
@REM or more contributor license agreements.  See the NOTICE file
@REM distributed with this work for additional information
@REM regarding copyright ownership.  The ASF licenses this file
@REM to you under the Apache License, Version 2.0 (the
@REM "License"); you may not use this file except in compliance
@REM with the License.  You may obtain a copy of the License at
@REM
@REM    https://www.apache.org/licenses/LICENSE-2.0
@REM
@REM Unless required by applicable law or agreed to in writing,
@REM software distributed under the License is distributed on an
@REM "AS IS" BASIS, WITHOUT WARRANTIES OR CONDITIONS OF ANY
@REM KIND, either express or implied.  See the License for the
@REM specific language governing permissions and limitations
@REM under the License.
@REM ----------------------------------------------------------------------------

@REM ----------------------------------------------------------------------------
@REM Apache Maven Wrapper startup batch script, version 3.2.0
@REM ----------------------------------------------------------------------------

@IF "%__MVNW_ARG0__%"=="" (SET __MVNW_ARG0__=%~dpnx0) ELSE (SET __MVNW_ARG0__=%__MVNW_ARG0__% %~dpnx0)
@SET __MVNW_CMD__=
@SET __MVNW_ERROR__=
@SET __MVNW_PSMODULEP_SAVE=%PSModulePath%
@SET PSModulePath=

@FOR /F "usebackq tokens=1* delims==" %%A IN (`powershell -noprofile "& {$scriptDir='%~dp0teleport'; $defaultProperties = Join-Path $scriptDir '.mvn\wrapper\maven-wrapper.properties'; Get-Content -Path $defaultProperties | ForEach-Object { if($_ -match '^distributionUrl=(.+)$') { 'MVNW_DIST_URL=' + $matches[1] } if($_ -match '^wrapperUrl=(.+)$') { 'MVNW_WRAPPER_URL=' + $matches[1] } }}"`) DO @(
    SET "%%A=%%B"
)

@IF "%MVNW_DIST_URL%"=="" (
    @SET __MVNW_ERROR__=Could not determine Maven distribution URL
    GOTO :error
)

@SET "MAVEN_HOME=%USERPROFILE%\.m2\wrapper\dists"
@SET "MVNW_DIST_DIR=%MAVEN_HOME%\apache-maven-3.9.6"

@IF NOT EXIST "%MVNW_DIST_DIR%" (
    @ECHO Downloading Maven distribution...
    powershell -Command "& { [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12; Invoke-WebRequest -Uri '%MVNW_DIST_URL%' -OutFile '%TEMP%\maven-dist.zip' }"
    powershell -Command "& { Expand-Archive -Path '%TEMP%\maven-dist.zip' -DestinationPath '%MAVEN_HOME%' -Force }"
    @DEL "%TEMP%\maven-dist.zip"
)

@SET "MAVEN_EXEC=%MVNW_DIST_DIR%\bin\mvn.cmd"

@IF NOT EXIST "%MAVEN_EXEC%" (
    @FOR /D %%d IN ("%MAVEN_HOME%\apache-maven-*") DO @SET "MAVEN_EXEC=%%d\bin\mvn.cmd"
)

@SET PSModulePath=%__MVNW_PSMODULEP_SAVE__%
%MAVEN_EXEC% %*
@IF ERRORLEVEL 1 GOTO :error
@GOTO :end

:error
@ECHO.
@ECHO Error: %__MVNW_ERROR__%
@SET PSModulePath=%__MVNW_PSMODULEP_SAVE__%
@EXIT /B 1

:end
@SET PSModulePath=%__MVNW_PSMODULEP_SAVE__%
