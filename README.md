# AP Shell

The AP Shell blog and script library. GitHub Pages builds it with Jekyll, so there is nothing to install.

## Add a post

1. Open the `_posts` folder on GitHub and choose **Add file**, then **Create new file**.
2. Name it with the date and a short title, such as `2027-01-05-my-new-post.md`.
3. Paste this at the top, change the values, and write the post below it in Markdown.

```
---
title: "My new post"
description: "One sentence for the card on the home page."
date: 2027-01-05 09:00:00 -0600
categories: [PowerShell]
tags: [powershell, reporting]
cover: |
  PS C:\> Get-Something
source: "https://github.com/amolsp777/PowerShell_Scripts"
---
```

- `cover` is the text shown on the card. To use a picture, upload it to `assets/img` and replace `cover` with `image: /assets/img/my-picture.jpg`.
- `source` adds a button to the end of the post. Leave the line out if you don't need it.
- A post with a future date stays hidden until the site is next built after that date.

## Change other pages

- Scripts: `_data/scripts.yml`
- Projects: `_data/projects.yml`
- Menu and contact links: `_data/menu.yml` and `_data/contact.yml`
- About: `about.md`
- Site name, address and tagline: `_config.yml`
