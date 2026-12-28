---
title: "Is that AD account on every domain controller?"
description: "Check each domain controller for a user, group or computer when replication looks suspicious."
date: 2024-09-25 09:00:00 -0600
categories: [Active Directory]
tags: [active directory, powershell, troubleshooting]
cover: |
  DomainController  Status
  ----------------  ------
  DC1               Present
  DC2               Not present
  DC3               Present
source: "https://github.com/amolsp777/PowerShell_Scripts/tree/HEAD/Active%20Directory%20Related/Check_ADobject_Status"
---

You create an account, but one site says it doesn't exist. This script asks every domain controller whether it has the object, so you can see where replication is behind.

You need the `ActiveDirectory` module and an account that can read AD.

```powershell
$objectName = "JohnDoe"
$objectType = "User"   # User, Group or Computer

$results = foreach ($dc in Get-ADDomainController -Filter *) {
    $server = $dc.HostName
    try {
        $object = switch ($objectType) {
            "User"     { Get-ADUser     -Filter "Name -eq '$objectName'" -Server $server -ErrorAction Stop }
            "Group"    { Get-ADGroup    -Filter "Name -eq '$objectName'" -Server $server -ErrorAction Stop }
            "Computer" { Get-ADComputer -Filter "Name -eq '$objectName'" -Server $server -ErrorAction Stop }
        }
        $status = if ($object) { "Present" } else { "Not present" }
    }
    catch {
        Write-Warning "Could not check ${server}: $_"
        $status = "Could not check"
    }
    [PSCustomObject]@{ DomainController = $server; Status = $status }
}

$results | Format-Table -AutoSize
```

## What you get

```text
DomainController   Status
----------------   ------
DC1                Present
DC2                Not present
DC3                Present
```

A server that can't be reached shows "Could not check", so you don't mistake an outage for a missing account.

## If one is missing

Wait for the normal replication cycle, then run it again. If the object still isn't there, [check replication with repadmin](/posts/check-ad-replication/).

The script matches on the **Name** attribute. To search by login name, use `SamAccountName` in the filter instead.
