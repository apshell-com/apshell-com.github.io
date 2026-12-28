---
title: "Fix refused root SSH in an LXC container"
description: "Many systems block root login over SSH. Here's how to allow it in a lab container."
date: 2025-07-31 09:00:00 -0600
categories: [Homelab]
tags: [proxmox, linux, ssh, homelab]
cover: |
  # /etc/ssh/sshd_config
  
  PermitRootLogin yes
  
  $ systemctl restart ssh
source: "https://github.com/amolsp777/ProxmoxPVE/blob/HEAD/Setup%20Notes/ubuntu-lxc-enable-ssh.md"
source_label: "See the original note on GitHub"
---

If SSH refuses the root login on a new LXC container, the usual cause is the `PermitRootLogin` setting. Many systems turn root login off, or allow it only with a key.

> Only do this on a private lab network. For anything reachable from outside, log in as a normal user with an SSH key and use `sudo`.

## 1. Open the container's console

In Proxmox VE, select the container and open **Console**, then log in as root.

## 2. Edit the SSH settings

```bash
nano /etc/ssh/sshd_config
```

Find `PermitRootLogin`, remove the `#` in front if there is one, and set it:

```text
PermitRootLogin yes
```

If you already use SSH keys, this is the safer choice, because it blocks password logins for root:

```text
PermitRootLogin prohibit-password
```

## 3. Restart SSH

On Ubuntu and Debian:

```bash
systemctl restart ssh
```

On most other distributions, the service is called `sshd`.

## 4. Test it

Keep the console open while you connect from another machine, so you can undo the change if something is wrong.

```bash
ssh root@your-container-ip
```
