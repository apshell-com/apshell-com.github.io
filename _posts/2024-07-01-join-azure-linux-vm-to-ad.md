---
title: "Create an Azure Linux VM that joins your domain"
description: "Terraform builds the Ubuntu VM, then a script joins it to Active Directory."
date: 2024-07-01 09:00:00 -0600
categories: [Azure]
tags: [azure, terraform, linux, active directory]
cover: |
  PS C:\> terraform init
  PS C:\> terraform plan
  PS C:\> terraform apply
  
  Apply complete!
source: "https://github.com/amolsp777/Terraform/tree/HEAD/Azure/LinuxVM"
source_label: "Get the code on GitHub"
---

This Terraform code creates an Ubuntu VM in Azure, then runs a script that joins it to your Active Directory domain.

## What you need

- Terraform and an Azure subscription
- A domain account that is allowed to join machines
- Internet access from the VM, because it downloads `join-ad.sh` from this GitHub repo
- A network where the VM can reach your domain controllers and their DNS

## Set the variables

Put your values in `terraform.tfvars`:

```hcl
ad_domain      = "your-ad-domain.com"
ad_user        = "ad-user"
ad_ou          = "OU path for the computer account"
ad_group       = "AD group that should have access"
admin_username = "vm-admin"
```

Set the two passwords as environment variables in the same PowerShell session, so they don't sit in that file:

```powershell
$env:TF_VAR_ad_password    = Read-Host "AD password"
$env:TF_VAR_admin_password = Read-Host "VM admin password"
```

> Terraform can store these values in its state file, so keep the state somewhere private and never commit it to Git.

## Build it

```powershell
terraform init
terraform plan
terraform apply
```

Read the plan, then type `yes` when Terraform asks.

## Check the domain join

Connect to the VM and list the domains it belongs to:

```bash
realm list
```

If nothing comes back, look in `/var/log/azure` for the output of the script extension.

## Remove everything

```powershell
terraform destroy
```

This deletes every resource that this configuration created.
