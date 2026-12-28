---
title: "Find ESXi hosts without secure boot"
description: "A short PowerCLI loop that shows the boot and encryption settings on every host."
date: 2023-03-06 09:00:00 -0600
categories: [VMware]
tags: [vmware, powercli, security]
cover: |
  foreach ($esx in Get-VMHost) {
    $esxcli = Get-EsxCli `
      -VMHost $esx -V2
  }
source: "https://github.com/amolsp777/VMWare_scripts/tree/HEAD/Check%20ESXi%20Secure%20boot"
---

Connect to your vCenter server, then run this to see how each ESXi host is set up.

```powershell
Connect-VIServer -Server "vcenter.example.com"

$report = foreach ($esx in Get-VMHost) {
    $esxcli = Get-EsxCli -VMHost $esx -V2
    $esxcli.system.settings.encryption.get.Invoke() |
        Select-Object @{Name = "VMHost"; Expression = { $esx.Name }},
            Mode, RequireSecureBoot, RequireExecutablesOnlyFromInstalledVIBs
}

$report | Format-Table -AutoSize
```

To keep a copy:

```powershell
$report | Export-Csv -Path "C:\Reports\esxi-secure-boot.csv" -NoTypeInformation
```

## Reading the output

- **Mode** shows how the host protects its configuration, for example with a TPM.
- **RequireSecureBoot** shows whether the host is set to require secure boot.
- **RequireExecutablesOnlyFromInstalledVIBs** shows whether it only runs programs that came from installed packages.

The last one matters for security. Attackers have used unsigned packages to hide on ESXi hosts, and VMware has [guidance on finding them](https://kb.vmware.com/s/article/89619).
