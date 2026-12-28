---
title: "Install tools on a self-hosted Azure DevOps agent"
description: "No SSH access to the agent? Let a pipeline install the packages for you."
date: 2025-02-14 09:00:00 -0600
categories: [Azure]
tags: [azure devops, ci/cd, linux]
cover: |
  steps:
  - task: Bash@3
    displayName: Install tools
    inputs:
      script: |
        sudo apt-get install -y zip
source: "https://github.com/amolsp777/AzureDevOps_What-you-need/tree/HEAD/Execute%20Command%20on%20Self%20Pool%20"
---

Self-hosted agents often miss a package that your pipeline needs. If you can't connect to the machine over SSH, you can install the package from a pipeline instead.

This example is for an Ubuntu agent pool, such as one that runs on a VM scale set.

```yaml
trigger: none

pool:
  name: mypool  # your self-hosted pool

steps:
- task: Bash@3
  displayName: Install zip and unzip
  inputs:
    targetType: inline
    script: |
      sudo apt-get update
      sudo apt-get install -y zip unzip

- task: Bash@3
  displayName: Install PowerShell
  inputs:
    targetType: inline
    script: |
      wget -q https://github.com/PowerShell/PowerShell/releases/download/v7.5.0/powershell_7.5.0-1.deb_amd64.deb
      sudo dpkg -i powershell_7.5.0-1.deb_amd64.deb
      sudo apt-get install -f -y
      rm powershell_7.5.0-1.deb_amd64.deb
```

Check the [PowerShell releases page](https://github.com/PowerShell/PowerShell/releases) for a newer version before you use this.

## Which agent gets the packages

A pipeline job runs on **one** agent in the pool. If the pool has several, the others won't have the packages.

New scale set instances also start from the original image, so they won't have them either. For a permanent fix, add the packages to the image. For a quick one, keep the install steps at the start of the pipeline that needs them.
