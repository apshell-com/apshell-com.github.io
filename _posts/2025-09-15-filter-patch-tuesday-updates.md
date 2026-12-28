---
title: "Cut Patch Tuesday down to the products you run"
description: "Pull the monthly Microsoft updates, drop the products you don't have, and search what's left."
date: 2025-09-15 09:00:00 -0600
categories: [Windows Server]
tags: [windows, powershell, patching]
cover: |
  $excludeProducts = @(
    "Windows Server 2008*",
    "Office 2013",
    "Azure*",
    "Xbox Gaming Services*"
  )
source: "https://github.com/amolsp777/PowerShell_Scripts/tree/HEAD/Windows-Related/MS_PatchTusday_review"
---

The monthly Microsoft update list covers far more products than most of us run. This script gets the list, removes the products you name, and opens the rest in a searchable table.

## Install the modules

```powershell
Install-Module -Name MsrcSecurityUpdates
Install-Module -Name PSWriteHTML
Import-Module MsrcSecurityUpdates, PSWriteHTML
```

`MsrcSecurityUpdates` gets the data from Microsoft. `PSWriteHTML` provides `Out-HtmlView`, which draws the table.

## Get one month of updates

Change the ID to the month you want:

```powershell
$docId = "2025-Sep"
$msTuePatches = Get-MsrcCvrfDocument -ID $docId | Get-MsrcCvrfAffectedSoftware
```

## List what you don't run

Wildcards work here, so one line can cover a whole family of products.

```powershell
$excludeProducts = @(
    "Windows Server 2012",
    "Windows Server 2008*",
    "Office 2013",
    "Azure*",
    "Xbox Gaming Services*",
    "Microsoft * 2016 *"
)
```

## Show the rest

```powershell
$msTuePatches |
    Where-Object {
        $fullNames = @($_.FullProductName)
        -not ($fullNames | Where-Object {
            $name = $_
            $excludeProducts | Where-Object { $name -like $_ }
        })
    } |
    Select-Object CVE, Severity, Impact,
        @{Name = 'RestartRequired'; Expression = { $_.RestartRequired -join ', ' }},
        @{Name = 'KBArticleID'; Expression = { $_.KBArticle.ID }},
        @{Name = 'Product'; Expression = { $_.FullProductName -join '; ' }} |
    Out-HtmlView -SearchPane -Filtering
```

The full script adds more columns, including the KB link, weakness type and which update each one replaces.
