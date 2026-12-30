# APShell

The APShell blog and script library. GitHub Pages builds it with Jekyll, so there is nothing to install.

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
art: prompt
source: "https://github.com/amolsp777/PowerShell_Scripts"
---
```

- `art` is the cover drawing. Choose one: backup, blocks, calendar, checkpoint, containers, disks, extend, groups, key, pipeline, printer, prompt, pulse, servers, shield, sort, sync, vm-disk, vm-host or vm-secure.
- `image` (optional) replaces the drawing at the top of the post and sets the picture shown when the post is shared. Give it a `path`, `width`, `height` and `alt`, as in the NTLM signing post. Cards still use `art`. The scripts that draw these pictures are in `_sketches`.
- `source` adds a button to the end of the post. Leave the line out if you don't need it.
- A post with a future date stays hidden until the site is next built after that date.

## Change other pages

- Topics and their colors: `_data/categories.yml`. A post's category must match a name there to get its color and its place in the rack.
- Scripts: `_data/scripts.yml`
- Projects: `_data/projects.yml`
- Colors and drawings for script and project groups: `_data/groups.yml`
- Tools navigator: `_data/tools.yml`, with the tools themselves in `tools.html` and `assets/tools.js`
- Menu and contact links: `_data/menu.yml` and `_data/contact.yml`
- About: `about.html`
- Site name, tagline, address and description: `_config.yml`

## The home page

`assets/home.js` holds the shell commands and the on-call game. `assets/quiz.js` holds the quiz questions. `assets/lab.js` holds the network map, pipeline and quiz, and `_includes/lab-games.html` is their markup, shared by the home page and `lab.html`. `assets/print3d.js` holds the support and brim tools. `assets/tools.js` holds the calculators on the Tools page.

## Visitor statistics

GoatCounter counts visits at https://apshell.goatcounter.com. The script tag is in `_layouts/default.html`, and `tally()` in `assets/site.js` counts which tools people open. The 3D Printing Cheat Sheet reports to the same account.

To leave out your own visits, open https://apshell-com.github.io/#toggle-goatcounter once in each browser you use.
