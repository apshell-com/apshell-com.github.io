---
title: "Find what breaks when Windows requires NTLM signing"
description: "In May 2027, Windows servers start rejecting clients that don't sign. Two short scripts show you which ones you have."
date: 2026-12-30 09:00:00 -0600
categories: [Active Directory]
tags: [active directory, windows, powershell, security]
art: shield
image:
  path: /assets/img/ntlm-signing.png
  width: 2400
  height: 1260
  alt: "Today a client that doesn't sign is let in but logged. From May 2027 the server rejects it. In the log, flags 0xE0888215 mean the client signs and 0xA0888205 mean it doesn't."
---

In **May 2027**, Windows servers will start requiring NTLM signing by default. A client that doesn't offer it won't be able to sign in with NTLM. That could be an old scanner, or that one app nobody wants to touch.

Your servers may already be logging these clients. Here's how to list them while there's still time to fix them.

## What changes and when

| When | What happens |
|---|---|
| November 10, 2026 | Updated Windows clients offer signing. Servers still accept clients that don't. |
| May 2027 | Servers require signing by default and reject clients that don't offer it. |

This is Microsoft's fix for CVE-2026-118737. Signing makes it harder for an attacker to relay someone's sign-in to another server. Kerberos isn't affected, and anonymous and guest connections are exempt. Microsoft hasn't given an exact day in May.

## Check that your servers are logging

You need events **4022** and **4023** from the NTLM log. Windows Server 2025 has them, and Server 2019 and 2022 got them in the October 13, 2026 updates. They're on by default. Microsoft's pages disagree about Server 2016, so let the check below tell you.

Run this from an admin PowerShell window, with your own server names. It uses PowerShell remoting.

```powershell
$servers = 'SRV01', 'SRV02'

$checkLog = {
    $log    = Get-WinEvent -ListLog 'Microsoft-Windows-NTLM/Operational'
    $ids    = (Get-WinEvent -ListProvider 'Microsoft-Windows-NTLM').Events.Id
    $oldest = Get-WinEvent -LogName $log.LogName -Oldest -MaxEvents 1 -ErrorAction SilentlyContinue

    [pscustomobject]@{
        Server      = $env:COMPUTERNAME
        HasEvents   = $ids -contains 4023
        LogEnabled  = $log.IsEnabled
        LogSizeMB   = [math]::Round($log.MaximumSizeInBytes / 1MB)
        OldestEvent = $oldest.TimeCreated
    }
}

Invoke-Command -ComputerName $servers -ScriptBlock $checkLog |
    Format-Table Server, HasEvents, LogEnabled, LogSizeMB, OldestEvent
```

You'll get something like this (the server names are made up):

```text
Server HasEvents LogEnabled LogSizeMB OldestEvent
------ --------- ---------- --------- -----------
SRV01       True       True        64 11/28/2026 2:14:00 AM
SRV02       True       True         1 12/29/2026 9:41:00 AM
```

SRV01 has a month of history. SRV02 only goes back to yesterday, so its log needs more room.

- **HasEvents is False:** the server needs a newer update before it can tell you anything.
- **OldestEvent is only hours ago:** the log is filling up and overwriting itself. It can be as small as 1 MB.

To keep more history, raise the limit to 64 MB on each server:

```powershell
wevtutil sl Microsoft-Windows-NTLM/Operational /ms:67108864
```

Then give it a few weeks. You want to catch the monthly jobs too.

## List the clients that don't sign

Every event records the options the client and server agreed on, as one number called the negotiated flags. If the `0x10` bit is missing, the client didn't offer signing. These are Microsoft's own two examples:

| Negotiated flags | Second digit from the end | Session key | In May 2027 |
|---|---|---|---|
| `0xE0888215` | 1, so it signs | Present | Keeps working |
| `0xA0888205` | 0, so it doesn't | Missing | Rejected |

This script checks that bit for you:

```powershell
$days = 30

$findUnsigned = {
    param($days)

    $filter = @{
        LogName   = 'Microsoft-Windows-NTLM/Operational'
        Id        = 4022, 4023
        StartTime = (Get-Date).AddDays(-$days)
    }

    foreach ($entry in Get-WinEvent -FilterHashtable $filter -ErrorAction SilentlyContinue) {
        $data = @{}
        foreach ($field in ([xml]$entry.ToXml()).Event.EventData.Data) {
            $data[$field.Name] = $field.'#text'
        }

        $flags = [Convert]::ToUInt32($data.NegotiatedFlags, 16)
        if (-not ($flags -band 0x10)) {
            [pscustomobject]@{
                Server  = $env:COMPUTERNAME
                Client  = $data.RemoteClientMachine
                IP      = $data.ClientIP
                User    = '{0}\{1}' -f $data.DomainName, $data.Username
                Process = $data.ProcessName
                Time    = $entry.TimeCreated
            }
        }
    }
}

$unsigned = Invoke-Command -ComputerName $servers -ScriptBlock $findUnsigned -ArgumentList $days

$unsigned |
    Group-Object Server, Client, IP, User, Process |
    Sort-Object Count -Descending |
    Select-Object Count, Name,
        @{Name = 'LastSeen'; Expression = { ($_.Group.Time | Measure-Object -Maximum).Maximum }} |
    Format-Table -AutoSize -Wrap
```

Here's a sample result, again with made-up names:

```text
Count Name                                                    LastSeen
----- ----                                                    --------
   42 SRV01, SCANNER-2F, 192.0.2.21, CORP\svc-scan, lsass.exe 12/29/2026 4:20:00 PM
    3 SRV02, APP-OLD, 192.0.2.34, CORP\svc-app, lsass.exe     12/29/2026 1:20:00 AM
```

Each row is a client to look into, with the busiest first. Ignore anonymous and guest rows, because those connections are exempt.

> Don't judge by the warning icon. Microsoft says signed and unsigned connections can appear at the same level, so only the flags tell you.

An empty result is good news only if the first script showed `HasEvents` as True and enough history.

## Fix what you find

1. **Move it to Kerberos.** This is the best fix, because these changes only affect NTLM. Connecting by server name instead of IP address is sometimes all it takes.
2. **Update it.** Check the vendor for new firmware or software that supports NTLM signing.
3. **Replace it.** If there's no update, start planning now.

## Has something already broken?

Some third-party devices and apps stopped working after the November update, including proxy servers and single sign-on products. If a Windows client can't sign in to one of them, this turns the new behavior off on that client:

```powershell
$path = 'HKLM:\SYSTEM\CurrentControlSet\Control\Lsa\MSV1_0'
New-ItemProperty -Path $path -Name ClientAllowUnsignedNtlm -Value 1 -PropertyType DWord -Force
```

Use it only until you have a real fix. It stops that PC from offering signing to any server, so servers that require signing will reject it. Microsoft says it may remove the setting later. To undo it, set the value back to `0`.

## Try May 2027 early

Once a server's list is empty, turn the requirement on yourself. Start with one test server, not a domain controller:

```powershell
$path = 'HKLM:\SYSTEM\CurrentControlSet\Control\Lsa\MSV1_0'
New-ItemProperty -Path $path -Name ServerRequireNtlmSign -Value 1 -PropertyType DWord -Force
```

It doesn't need a restart. If something stops connecting, set the value back to `0` and run the second script again to see what you missed.

## Read more

I checked the dates and settings here against these Microsoft pages on December 30, 2026. Look at them again before May in case something moves.

- [NTLM signing security improvements](https://support.microsoft.com/en-us/servicing/os/windows/docs/2026/11/kb5135557-ntlm-signing-security-improvements) has Microsoft's dates, settings and known issues.
- [NTLM auditing enhancements](https://support.microsoft.com/en-us/servicing/os/windows/2025/07/overview-of-ntlm-auditing-enhancements-in-windows-11-version-24h2-and-windows-server-2025) explains the events and the policies that control them.
