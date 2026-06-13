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

@IF "%__MVNW_ARG0__%"=="" SET __MVNW_ARG0__=%~dpnx0
@SET __MVNW_CMD__=
@SET __MVNW_ERROR__=
@SET __MVNW_PSMODULEP_SAVE=%PSModulePath%
@SET PSModulePath=
@FOR /F "usebackq tokens=1* delims==" %%A IN (`powershell -noprofile "& {$scriptDir='%~dp0telerikCMS'; $defaultProperties = @{'distributionUrl' = 'https://repo.maven.apache.org/maven2/org/apache/maven/apache-maven/3.9.6/apache-maven-3.9.6-bin.zip'}; if(Test-Path (Join-Path $scriptDir '.mvn/wrapper/maven-wrapper.properties')) {$wrapperProperties = Get-Content (Join-Path $scriptDir '.mvn/wrapper/maven-wrapper.properties') | Where-Object {$_ -match '^[^#].*=.*'} | ForEach-Object {$key,$value = $_ -split '=',2; @{$key.Trim()=$value.Trim()}} ; foreach($prop in $wrapperProperties) {foreach($key in $prop.Keys) {$defaultProperties[$key] = $prop[$key]}}} ; foreach($key in $defaultProperties.Keys) {Write-Output ($key + '=' + $defaultProperties[$key])}}"`) DO @SET __MVNW_%%= %%B
@SET PSModulePath=%__MVNW_PSMODULEP_SAVE%

@SET WRAPPER_JAR="%~dp0.mvn\wrapper\maven-wrapper.jar"
@SET WRAPPER_LAUNCHER=org.apache.maven.wrapper.MavenWrapperMain

@REM Extension to allow automatically downloading the maven-wrapper.jar from Maven-Repo
@IF NOT EXIST %WRAPPER_JAR% (
    @ECHO Downloading Maven Wrapper...
    @powershell -Command "&{$uri='%__MVNW_wrapperUrl__%'; if(-not $uri) {$uri='https://repo.maven.apache.org/maven2/org/apache/maven/wrapper/maven-wrapper/3.2.0/maven-wrapper-3.2.0.jar'}; $target='%~dp0.mvn\wrapper\maven-wrapper.jar'; $webclient=new-object System.Net.WebClient; $webclient.DownloadFile($uri, $target)}"
)

@SET MAVEN_PROJECTBASEDIR=%~dp0
@SET MAVEN_CMD_LINE_ARGS=%*

@REM Find java.exe
@SET JAVA_EXE=java.exe

@IF NOT "%JAVA_HOME%"=="" SET JAVA_EXE=%JAVA_HOME%\bin\java.exe

@IF NOT EXIST "%JAVA_EXE%" (
    @ECHO Error: JAVA_HOME is not defined correctly. >&2
    @ECHO  We cannot execute %JAVA_EXE% >&2
    @GOTO error
)

%JAVA_EXE% ^
  %MAVEN_OPTS% ^
  %MAVEN_DEBUG_OPTS% ^
  -classpath %WRAPPER_JAR% ^
  "-Dmaven.multiModuleProjectDirectory=%MAVEN_PROJECTBASEDIR%" ^
  %WRAPPER_LAUNCHER% %MAVEN_CMD_LINE_ARGS%

@IF %ERRORLEVEL% NEQ 0 GOTO error
@GOTO end

:error
@SET ERROR_CODE=%ERRORLEVEL%
@IF "%OS%"=="Windows_NT" @ENDLOCAL
@EXIT /B %ERROR_CODE%

:end
@IF "%OS%"=="Windows_NT" @ENDLOCAL
