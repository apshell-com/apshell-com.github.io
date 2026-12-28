---
title: "Group and total data by more than one column"
description: "How Group-Object handles several properties, with a salary report as the example."
date: 2024-09-06 09:00:00 -0600
categories: [PowerShell]
tags: [powershell, reporting]
cover: |
  Import-Csv employees.csv |
    Group-Object Department,
                 JobTitle
source: "https://github.com/amolsp777/PowerShell_Scripts/tree/HEAD/_Common_Misc/Explanation%20of%20Group-Object%20for%20Multiple%20Properties"
---

`Group-Object` can group by several properties at once. List them with commas, and you get one group for each combination.

## The data

Save this as `employees.csv`:

```text
Name,Department,JobTitle,Salary
Alice,HR,Manager,70000
Bob,IT,Developer,80000
Charlie,HR,Assistant,40000
David,IT,Developer,85000
Eve,HR,Manager,75000
```

## Total salary by department and job

```powershell
Import-Csv -Path "employees.csv" |
    Group-Object -Property Department, JobTitle |
    ForEach-Object {
        [PSCustomObject]@{
            Group       = $_.Name
            People      = $_.Count
            TotalSalary = ($_.Group | Measure-Object -Property Salary -Sum).Sum
        }
    }
```

Two parts do the work:

- `$_.Name` is the group's label, such as "HR, Manager".
- `$_.Group` holds the original rows, so you can measure or list them.

## The result

```text
Group         People TotalSalary
-----         ------ -----------
HR, Assistant      1    40000.00
HR, Manager        2   145000.00
IT, Developer      2   165000.00
```

## Keep the columns separate

The label joins the values into one string. If you want separate columns, for example to export a CSV, read them from the first row of each group:

```powershell
$csvData | Group-Object -Property ZoneName, RecordType |
    Select-Object @{Name = "ZoneName"; Expression = { $_.Group[0].ZoneName }},
                  @{Name = "RecordType"; Expression = { $_.Group[0].RecordType }},
                  Count
```

That one counts DNS records by zone and type.
