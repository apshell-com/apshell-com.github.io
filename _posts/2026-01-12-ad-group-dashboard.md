---
title: "Build a dashboard of your Active Directory groups"
description: "Find empty groups, nested groups and groups with no owner, all in one filterable HTML report."
date: 2026-01-12 09:00:00 -0600
categories: [Active Directory]
tags: [active directory, powershell, reporting]
image: /assets/img/ad-dashboard-cover.jpg
source: "https://github.com/amolsp777/PowerShell_Scripts/tree/HEAD/Active%20Directory%20Related/Get-ADGroupMember_count"
---

`Get-ADGroupMember_NoRecursive_count.ps1` counts the direct members of your AD groups and turns the results into an interactive HTML dashboard. It also saves a CSV if you want to work with the data yourself.

![Dashboard with key metrics and group summary charts](/assets/img/ad-dashboard-1.jpg)

## What it shows

- Groups with and without members
- The largest groups, and the ones with the most nested groups
- The oldest groups, and groups that haven't changed in a year
- Groups with no description or no manager
- Groups created or changed recently

It counts **direct members only**. If a group contains another group, that counts as one member.

## Before you run it

You need PowerShell 5.1 or later, read access to AD, and two modules: `ActiveDirectory`, which comes with RSAT, and `PSWriteHTML`.

```powershell
Install-Module -Name PSWriteHTML
Import-Module ActiveDirectory
```

PowerShell 7 is worth using here, because it processes groups in parallel.

## Try it on a few groups first

```powershell
.\Get-ADGroupMember_NoRecursive_count.ps1 -MaxGroups 10
```

When that looks right, point it at an OU:

```powershell
.\Get-ADGroupMember_NoRecursive_count.ps1 `
    -SearchBase "OU=Groups,DC=contoso,DC=com" `
    -OutputPath "C:\Reports" `
    -ThrottleLimit 15
```

`ThrottleLimit` sets how many groups it checks at once. The default is 10, and going much higher can put load on your domain controllers.

![Dashboard with top groups and group age tables](/assets/img/ad-dashboard-2.jpg)

## See it without an AD domain

The folder also has a sample generator. It builds the same dashboard from made-up data, so you can see the layout or show someone before you run the real thing.

```powershell
.\Generate-SampleDashboard.ps1
```

## If something goes wrong

- **Parallel processing hangs:** run it with `-UseSequential`. It's slower but steadier.
- **It's too slow:** use `-SearchBase` to limit it to the OUs you care about.
- **You see "Access Denied":** check that your account can read the groups and their members.
