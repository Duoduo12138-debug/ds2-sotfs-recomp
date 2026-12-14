$ErrorActionPreference = "Stop"

$ScriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$AndroidDir = Split-Path -Parent $ScriptDir
$BuildDir = Join-Path $ScriptDir "build-arm64"
$OutDir = Join-Path $AndroidDir "app\src\main\jniLibs\arm64-v8a"

$SdkDir = "C:\Users\Administrator\AppData\Local\Android\Sdk"
$NdkDir = Join-Path $SdkDir "ndk\28.2.13676358"
$CmakeExe = Join-Path $SdkDir "cmake\3.31.6\bin\cmake.exe"
$NinjaExe = Join-Path $SdkDir "cmake\3.31.6\bin\ninja.exe"
$Toolchain = Join-Path $NdkDir "build\cmake\android.toolchain.cmake"

if (!(Test-Path $CmakeExe)) { throw "CMake not found: $CmakeExe" }
if (!(Test-Path $NinjaExe)) { throw "Ninja not found: $NinjaExe" }
if (!(Test-Path $Toolchain)) { throw "NDK toolchain not found: $Toolchain" }

& $CmakeExe `
    -S $ScriptDir `
    -B $BuildDir `
    -G "Ninja" `
    "-DCMAKE_MAKE_PROGRAM=$NinjaExe" `
    "-DCMAKE_TOOLCHAIN_FILE=$Toolchain" `
    "-DANDROID_ABI=arm64-v8a" `
    "-DANDROID_PLATFORM=android-26" `
    "-DANDROID_STL=c++_static" `
    "-DCMAKE_BUILD_TYPE=Release"

if ($LASTEXITCODE -ne 0) { throw "CMake configure failed ($LASTEXITCODE)" }

& $CmakeExe --build $BuildDir --config Release
if ($LASTEXITCODE -ne 0) { throw "CMake build failed ($LASTEXITCODE)" }

$BuiltSo = Join-Path $BuildDir "libds2_pocket_ext.so"
if (!(Test-Path $BuiltSo)) { throw "Built library missing: $BuiltSo" }

if (!(Test-Path $OutDir)) { New-Item -ItemType Directory -Path $OutDir -Force | Out-Null }
Copy-Item -Path $BuiltSo -Destination (Join-Path $OutDir "libds2_pocket_ext.so") -Force

$Item = Get-Item (Join-Path $OutDir "libds2_pocket_ext.so")
Write-Host "OK: Built and staged $($Item.FullName) ($($Item.Length) bytes)"
