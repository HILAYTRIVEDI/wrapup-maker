# Wrapup Maker

Turns a public GitHub year into a 44 second vertical video (1080 x 1920 MP4, with music). It is a plain web page. There is no AI, account, API key or server.

## Use it
Open `index.html` in Chrome, Edge or Safari on a computer, or put this folder on any static host such as GitHub Pages. Add `?gh=username` to the address to fill in a name.

Safari cannot draw blur on a canvas, so words fade in there instead of blurring in. Chrome gives the full look.

- **GitHub username** is required.
- **LinkedIn and Instagram** are optional. The handles show on the last poster. Neither site shares stats publicly, so people type those numbers in.
- Build names, descriptions, screenshots and "what did not work out" can all be edited.

## Where the numbers come from
- Profile, repositories and merged pull requests: the public GitHub API. Without a login it allows 60 requests an hour per network, and each wrapup uses 2, plus 1 search.
- Contribution calendar: https://github.com/grubersjoe/github-contributions-api, a free service run by someone else. If it is down, people can type their total.
- Private contributions count only if the person shows them on their GitHub profile.

## Files
- `data.js` reads GitHub. `scenes.js` draws the posters. `engine.js` has the drawing helpers. `app.js` runs the page and writes the MP4.
- Every poster has a fixed time slot that matches `assets/music.js`. If data is missing, the slot shows another real stat.
- Licences for the fonts, three.js and mp4-muxer are in `assets/`.

## Levels and badges
`score.js` holds the one scoring rule, out of 1,000 points: contributions 350, active days 250, merged pull requests 200, longest streak 100, stars 100. Levels are Casual, Steady (150), Strong (350), Elite (600) and Legend (850). Change the numbers there and both the page and the leaderboard follow.

Points measure public activity, not skill. Commit dates can be faked, so treat this as a friendly competition. The AI level is chosen by the person, labelled "self-rated", and never changes the ranking.

## Leaderboard
- Joining is optional. The button opens a GitHub issue. The account that opens it is the one that gets listed, whatever the text says.
- `.github/workflows/leaderboard.yml` then runs `.github/scripts/leaderboard.js`, which fetches the public stats again, calculates the score, saves `leaderboard.json`, replies with the rank and closes the issue. It also refreshes up to 150 scores a day.
- An issue titled "Leave leaderboard" removes the person. Old versions stay in the git history.
- This year and last year are open.
- To run your own copy, change `REPO` at the top of `score.js`, keep the default branch named `main`, and turn on Issues and Actions.
