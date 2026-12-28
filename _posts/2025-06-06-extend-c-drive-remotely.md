---
title: "Extend the C: drive on a remote server"
description: "Use DiskPart through PowerShell remoting after you've grown a VM's disk."
date: 2025-06-06 09:00:00 -0600
categories: [VMware]
tags: [vmware, windows, powershell, storage]
cover: |
  $diskpartScript = @"
  rescan
  select volume C
  extend
  exit
  "@
source: "https://github.com/amolsp777/PowerShell_Scripts/tree/HEAD/VMWare-Related/VMware_Expand%20Disk1%20and%20C%20Drive%20partition"
---

After you grow a VM's disk, Windows still needs to extend the C: partition into the new space. This does it remotely with `diskpart`, without logging in to the server.

It avoids `Resize-Partition` and `Get-PartitionSupportedSize`, which can be slow on heavily loaded servers.

## Before you start

- PowerShell remoting is enabled on the target server.
- You have admin rights on it.
- The free space sits directly after C: on the same disk. A recovery partition in between will block the extension.

## The script

```powershell
$vmName = "vm1"

$diskpartScript = @"
rescan
select volume C
extend
exit
"@

try {
    Invoke-Command -ComputerName $vmName -ErrorAction Stop -ArgumentList $diskpartScript -ScriptBlock {
        param($scriptContent)

        $scriptPath = "C:\Temp\extend_c_drive.txt"
        if (-not (Test-Path "C:\Temp")) {
            New-Item -Path "C:\Temp" -ItemType Directory -Force | Out-Null
        }

        Set-Content -Path $scriptPath -Value $scriptContent -Encoding ASCII
        diskpart /s $scriptPath
        Remove-Item $scriptPath
    }
}
catch {
    Write-Error "Could not extend C: on ${vmName}: $_"
}
```

`rescan` makes Windows look for the new disk size before it extends the volume.

## Check the result

```powershell
Invoke-Command -ComputerName $vmName -ScriptBlock {
    Get-Volume -DriveLetter C | Select-Object DriveLetter, Size, SizeRemaining
}
```

Try it on a test server first. The version on GitHub also grows the disk in VMware, so you can do both steps together.
