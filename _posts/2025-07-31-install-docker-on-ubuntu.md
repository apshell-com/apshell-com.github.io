---
title: "Install Docker on a fresh Ubuntu server"
description: "The full set of commands, from Docker's own repository to running without sudo."
date: 2025-07-31 09:00:00 -0600
categories: [Homelab]
tags: [docker, linux, ubuntu, homelab]
cover: |
  $ sudo apt install docker-ce
  $ sudo systemctl enable docker
  $ sudo docker run hello-world
  
  Hello from Docker!
source: "https://github.com/amolsp777/ProxmoxPVE/blob/HEAD/Setup%20Notes/Install%20Docker%20on%20Ubuntu.md"
source_label: "See the original note on GitHub"
---

These steps install Docker from Docker's own repository. They work on Ubuntu 20.04, 22.04 and similar releases.

## 1. Update the system

```bash
sudo apt update && sudo apt upgrade -y
sudo apt install -y ca-certificates curl gnupg lsb-release
```

## 2. Add Docker's signing key

```bash
sudo mkdir -p /etc/apt/keyrings
curl -fsSL https://download.docker.com/linux/ubuntu/gpg | \
    sudo gpg --dearmor -o /etc/apt/keyrings/docker.gpg
```

## 3. Add the repository

```bash
echo \
  "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.gpg] \
  https://download.docker.com/linux/ubuntu \
  $(lsb_release -cs) stable" | \
  sudo tee /etc/apt/sources.list.d/docker.list > /dev/null
```

## 4. Install and start Docker

```bash
sudo apt update
sudo apt install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
sudo systemctl enable --now docker
```

## 5. Check that it works

```bash
sudo docker run hello-world
```

## Run Docker without sudo

This step is optional.

```bash
sudo usermod -aG docker $USER
newgrp docker
docker ps
```

You may need to log out and back in before it takes effect.

> Anyone in the `docker` group effectively has root access to that machine, so only add accounts you trust.
