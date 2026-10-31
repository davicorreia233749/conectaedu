$env:JAVA_HOME = "C:\Program Files\Java\jdk-21"
$env:Path = "$env:JAVA_HOME\bin;$env:Path"

Set-Location (Join-Path $PSScriptRoot "backend")
.\mvnw.cmd spring-boot:run
