---
title: "Initialize and format new disks in one go"
description: "Bring new disks online as NTFS drives with a log of every step. Read the warning before you run it."
date: 2025-06-27 09:00:00 -0600
categories: [Windows Server]
tags: [windows, powershell, storage]
cover: |
  PS C:\> Get-Disk
  
  Number  Status    Style
  0       Online    GPT
  1       Offline   RAW
  2       Offline   RAW
source: "https://github.com/amolsp777/PowerShell_Scripts/tree/HEAD/Windows-Related/Get-disk_and_formate"
---

When you add several disks to a Windows server, setting each one up by hand gets old quickly. This script finds the new ones and prepares them all.

> **This script erases disks without asking.** It picks up offline disks as well as empty ones, and wipes everything on them. Before you run it, check that every offline disk on the server is safe to wipe.

## Check what it will touch

Look at the disks first:

```powershell
Get-Disk | Sort-Object Number |
    Format-Table Number, FriendlyName, OperationalStatus, PartitionStyle, NumberOfPartitions, Size
```

The script acts on disks that are offline, have a `RAW` partition style, or have no partitions. If an offline disk belongs to a cluster or holds data you need, don't run it on that server.

## What it does to each disk

1. Brings the disk online and clears the read-only flag.
2. Wipes the disk, including any partitions and data.
3. Initializes it as GPT.
4. Creates one NTFS partition that uses all the space.
5. Assigns a free drive letter from G to Z.

## Run it

Open PowerShell as an administrator:

```powershell
.\Get-disk_and_formate.ps1
```

It logs each step to `C:\Temp\disk-init.log`, including the drive letters it assigned and any errors.
