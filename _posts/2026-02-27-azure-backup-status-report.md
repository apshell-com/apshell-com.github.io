---
title: "List every Azure backup and when it expires"
description: "One script for VMs, file shares and blobs, with last backup time, retention and soft delete status."
date: 2026-02-27 09:00:00 -0600
categories: [Azure]
tags: [azure, powershell, backup, reporting]
cover: |
  PS C:\> .\Get-AzureBackupStatus.ps1
  
  Azure VM       Protected
  File share     Protected
  Blob storage   Protected
source: "https://github.com/amolsp777/PowerShell_Scripts/tree/HEAD/Azure/Get-AzureBackupStatus"
---

`Get-AzureBackupStatus.ps1` lists every resource protected by Azure Backup, across both Recovery Services vaults and Backup vaults. It's useful for audits, and for a quick look at what is protected and when it will be deleted.

It only reads backup details through the Azure CLI. It doesn't create, change or delete anything in Azure.

## What it covers

- **Azure VMs**, including OS and data disks
- **Azure file shares**
- **Azure Blob storage** with operational backup

For each one you get the vault, protection and health status, last backup status and time, retention, the date the oldest recovery point will be deleted, soft delete status and the policy name.

## Before you run it

You need PowerShell 5.1 or 7 and the Azure CLI. Your account needs read access to the vaults, such as the Reader or Backup Reader role.

```bash
az login
az account set --subscription "Your Subscription Name"
```

## Run it

Check every vault in the current subscription:

```powershell
.\Get-AzureBackupStatus.ps1
```

Limit it to one resource group:

```powershell
.\Get-AzureBackupStatus.ps1 -ResourceGroup "my-backup-rg"
```

Save the results for a report:

```powershell
.\Get-AzureBackupStatus.ps1 -ExportCsv ".\backup-report.csv"
```

Show only the table, with no progress messages:

```powershell
.\Get-AzureBackupStatus.ps1 -Quiet
```

## Reading the results

- **Times are in US Central time.**
- **Blobs show "N/A (continuous PITR)" for the last backup.** Blob operational backup uses point-in-time restore, so there are no separate backup jobs to report.
- **A message about a preview extension can be ignored.** The Azure CLI may show it once for `dataprotection`, and the script still runs.
