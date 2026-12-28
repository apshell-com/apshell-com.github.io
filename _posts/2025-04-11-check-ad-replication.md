---
title: "Check Active Directory replication with repadmin"
description: "Six commands to see replication health, find errors and force a sync."
date: 2025-04-11 09:00:00 -0600
categories: [Active Directory]
tags: [active directory, windows, troubleshooting]
cover: |
  C:\> repadmin /replsummary
  C:\> repadmin /showrepl
  C:\> repadmin /queue
  C:\> repadmin /syncall dc1 /Aed
source: "https://github.com/amolsp777/Active-Directory/tree/HEAD/Replication"
source_label: "See the original note on GitHub"
---

`repadmin` answers most replication questions from one command prompt. Run it on a domain controller, or on a machine with the AD DS tools installed.

## See the overall health

```text
repadmin /replsummary
```

Start here. It gives a short summary for every domain controller, including failures and the longest time since the last sync.

## Look at each partner

```text
repadmin /showrepl
```

To see only the problems:

```text
repadmin /showrepl /errorsonly
```

## Check for a backlog

```text
repadmin /queue
```

A queue that stays above zero means changes are arriving faster than the domain controller can process them.

## Force a sync

To **pull** changes into DC1 from its partners:

```text
repadmin /syncall dc1 /Aed
```

To **push** changes made on DC1 out to the others, add `P`:

```text
repadmin /syncall dc1 /APed
```

## Find the topology generator

```text
repadmin /istg * /verbose
```

This lists the server in each site that builds the replication links between sites.
