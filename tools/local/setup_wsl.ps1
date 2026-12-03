# HeartGuard AI — chuẩn bị máy Windows để chạy pipeline trên dữ liệu MIMIC-IV thật, KHÔNG cần AWS.
# Chạy MỘT lần trong PowerShell (không cần quyền Administrator nếu WSL đã bật):
#     powershell -ExecutionPolicy Bypass -File tools\local\setup_wsl.ps1
#
# Làm gì:
#   1. Kiểm tra chỗ trống (ổ C: gần đầy thì mọi thứ phải nằm trên ổ D:).
#   2. Đặt giới hạn RAM/CPU cho WSL trong %USERPROFILE%\.wslconfig (sao lưu file cũ thành .wslconfig.bak).
#   3. Cài Ubuntu 24.04 tên "heartguard" với ổ đĩa ảo đặt trên D:\WSL\heartguard (không đụng ổ C:).
# Sau đó mở Ubuntu:  wsl -d heartguard   rồi làm tiếp theo tools/local/README.md (bootstrap_wsl.sh).
param(
    [string]$Location = "D:\WSL\heartguard",
    [string]$Distro = "Ubuntu-24.04",
    [string]$Name = "heartguard",
    [int]$MemoryGB = 0,
    [int]$Processors = 0
)
$ErrorActionPreference = "Stop"

# ---- 1. chỗ trống
$drive = (Split-Path -Qualifier $Location).TrimEnd(":")
$free = [math]::Round((Get-PSDrive $drive).Free / 1GB, 1)
$freeC = [math]::Round((Get-PSDrive C).Free / 1GB, 1)
Write-Host "Ổ ${drive}: còn $free GB · ổ C: còn $freeC GB"
if ($free -lt 60) { throw "Ổ ${drive}: cần ít nhất 60 GB trống (Bronze ~10 GB + Silver + Gold + Spark tạm)." }
if ($freeC -lt 2) { Write-Warning "Ổ C: gần đầy — dọn bớt trước, Windows Update/WSL vẫn cần chút chỗ trên C:." }

# ---- 2. .wslconfig: dành ~75% RAM và toàn bộ nhân cho WSL (Spark driver mặc định 16g)
$totalGB = [math]::Floor((Get-CimInstance Win32_ComputerSystem).TotalPhysicalMemory / 1GB)
if ($MemoryGB -le 0) { $MemoryGB = [math]::Max(8, [math]::Floor($totalGB * 0.75)) }
if ($Processors -le 0) { $Processors = [Environment]::ProcessorCount }
$cfg = Join-Path $env:USERPROFILE ".wslconfig"
if (Test-Path $cfg) { Copy-Item $cfg "$cfg.bak" -Force; Write-Host "Đã sao lưu $cfg → $cfg.bak" }
$swap = ($Location.Substring(0, 2) + "\WSL\swap.vhdx")
@"
[wsl2]
memory=${MemoryGB}GB
processors=$Processors
swap=8GB
swapFile=$($swap -replace '\\','\\')
"@ | Set-Content -Encoding ascii $cfg
Write-Host "WSL: memory=${MemoryGB}GB, processors=$Processors (file $cfg)"
wsl.exe --shutdown

# ---- 3. Ubuntu trên ổ D:
$existing = ((wsl.exe -l -q) -join "`n") -replace "`0", ""
if ($existing -match "(?m)^$Name\s*$") {
    Write-Host "Đã có distro '$Name' — bỏ qua bước cài."
} else {
    New-Item -ItemType Directory -Force -Path $Location | Out-Null
    wsl.exe --install $Distro --name $Name --location $Location --no-launch
    if ($LASTEXITCODE -ne 0) { throw "Cài $Distro thất bại (mã $LASTEXITCODE). Thử: wsl --update rồi chạy lại." }
}
Write-Host ""
Write-Host "Xong. Tiếp theo:"
Write-Host "  wsl -d $Name                      # lần đầu sẽ hỏi tạo user Linux"
Write-Host "  bash '/mnt/d/Dự Án/HeartGuard-AI/tools/local/bootstrap_wsl.sh'"
