---
title: "Quick daily checks for a Windows server"
description: "Uptime, reboots, disk space, memory and errors, with one short command for each."
date: 2024-09-27 09:00:00 -0600
categories: [Windows Server]
tags: [windows, powershell, cheat sheet]
cover: |
  PS C:\> Get-Volume
  
  C   OS      42.10 GB free
  D   Data   318.55 GB free
  E   Logs     9.72 GB free
source: "https://github.com/amolsp777/PowerShell_Scripts/tree/HEAD/_System%20Admin%20Daily%20Use"
source_label: "See the original note on GitHub"
---

These are the commands to keep close for a quick look at a server.

## When did it last start?

```powershell
(Get-CimInstance Win32_OperatingSystem).LastBootUpTime
```

To see the last five shutdowns, look for event 6006:

```powershell
Get-WinEvent -FilterHashtable @{ LogName = 'System'; Id = 6006 } -MaxEvents 5 |
    Select-Object TimeCreated, Message
```

## Is a disk filling up?

```powershell
Get-Volume | Where-Object { $_.DriveType -eq 'Fixed' -and $_.DriveLetter } |
    Sort-Object DriveLetter |
    Select-Object DriveLetter, FileSystemLabel,
        @{Name = 'FreeGB'; Expression = { [math]::Round($_.SizeRemaining / 1GB, 2) }},
        @{Name = 'TotalGB'; Expression = { [math]::Round($_.Size / 1GB, 2) }},
        @{Name = 'Free'; Expression = { '{0:P0}' -f ($_.SizeRemaining / $_.Size) }}
```

## Is it short of memory or CPU?

```powershell
Get-CimInstance Win32_OperatingSystem |
    Select-Object TotalVisibleMemorySize, FreePhysicalMemory

Get-Counter '\Processor(_Total)\% Processor Time'
```

Both memory values are in kilobytes.

## Any recent errors?

Level 1 is critical and level 2 is error:

```powershell
Get-WinEvent -FilterHashtable @{ LogName = 'System'; Level = 1, 2 } -MaxEvents 10 |
    Select-Object TimeCreated, ProviderName, Message
```

## Did a service stop?

This lists services that should start by themselves but aren't running. A few are normal, because some stop when they have nothing to do.

```powershell
Get-Service | Where-Object { $_.StartType -eq 'Automatic' -and $_.Status -ne 'Running' }
```

## From a command prompt

| Command | What it shows |
|---|---|
| `ipconfig /all` | Network settings |
| `systeminfo` | OS version, patches and hardware |
| `driverquery` | Installed drivers |
| `tracert hostname` | The route to another machine |
