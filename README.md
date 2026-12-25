# tharunam-kittiyathu.github.io

The public page for **Tharunam Kittiyathu** (தருணம் கிட்டியது), served by GitHub Pages at
<https://tharunam-kittiyathu.github.io/>.

| Page | File |
| :--- | :--- |
| Links to the channel, Instagram and Facebook | `index.html` |
| Wallpapers from each episode | `wallpapers/` |
| `/latest/`: forwards to the newest episode (the channel until the first is out) | `latest/index.html` |
| Privacy policy | `privacy.html` |

Plain HTML and CSS, no build step. `.nojekyll` turns off GitHub's Jekyll processing.
Fonts (Inter and Noto Sans Tamil) are served from `assets/fonts/`, subset to the
characters the site uses, under the SIL Open Font License (`assets/fonts/OFL.txt`).

Only finished, released assets go here: this repo is public. One exception: an episode's
wallpapers, title and video ID may be added once its teaser is out, in the same commit that
adds the episode to `/latest/`. The page shows the wallpapers, and `/latest/` opens the
episode, from its publish time on.

The logo, artwork and text are © Tharunam Kittiyathu, all rights reserved. Wallpapers are
free for personal use.
