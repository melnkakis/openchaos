# OpenChaos.dev

**[openchaos.dev](https://openchaos.dev)**

A self-evolving open source project. The community votes on PRs, and the top-voted one is merged.

**The website IS the repo. The repo IS the website.** And now, in year two, the game.

## Year 2: the game jam

A year ago, this README said someone could submit a PR that "turns it into a game". This year, it happens, and you choose which game.

**The one rule:** it's played together online, free, in the browser, and it's still worth playing when you're the only one online. It will be the starting point for everyone to iterate on. Unlike year one's website, it can have its own server and a database to keep its state. When you make it, think of the people who come after you, so it's easy for them to keep building your game.

### Timeline

1. **Tue 5 January:** Year 2 begins. Build, and open your pull request whenever it's ready.
2. **Until 30 January:** no merges. Keep improving your entry. Votes don't count yet.
3. **Sat 30 January, 19:00 UTC:** entries freeze. The voting week begins, and every entry starts at zero.
4. **Sat 6 February, 19:00 UTC:** voting closes. The winner is merged.
5. **From Sat 13 February:** weekly merges return, every Saturday, building on the winner.

### How to enter

1. Build a game that follows the one rule, in the `game/` folder, with a `Dockerfile` that starts it on port 8080. Any language, any framework. Alone or as a team. **Everything an entry needs is in [`game/README.md`](game/README.md).**
2. Open a pull request with a one-line `chaos-pitch` (see below). A maintainer labels it `game-proposal`, deploys it, and adds its demo link to your description as `<!-- chaos-demo: https://… -->`, so everyone can play it from the homepage. Only links on `demo.openchaos.dev` are shown.
3. Win the most votes in the voting week. The winner moves into the repository and becomes the game of the year that everyone keeps iterating on, week by week.

**Follow the chaos, find teammates, ask questions and show your progress on the OpenChaos Discord: [discord.gg/PkxdY7wgK6](https://discord.gg/PkxdY7wgK6).**

### Why enter

- **The winner lives on.** Your game becomes OpenChaos itself, and the community keeps building it, week after week, all year.
- **No entry is wasted.** Every one gets a place in the jam gallery in the museum.
- **Ideas come back.** Anything from an entry that didn't win can be proposed into the winner later.
- **Teams are welcome.** Join forces and build one thing together.
- **Show what you can build in a month,** with AI or by hand. Both are welcome.

## How It Works

1. Anyone submits a PR
2. Community votes via reactions on the PR:
  - 👍 (Thumbs Up) counts as +1
  - 👎 (Thumbs Down) counts as -1
3. Every **Saturday at 19:00 UTC**, the most-voted PR gets merged (paused during the game jam, see below)
4. Vercel auto-deploys
5. Repeat forever

## Submitting a PR

When creating your PR, you can include an **optional pitch**: a short message to persuade voters why your change should win. Add it as an HTML comment in the PR body (it won't be visible in GitHub's rendered view, but will appear on the OpenChaos website):

```markdown
<!-- chaos-pitch: Your compelling pitch here -->
```

**Example:**
```markdown
<!-- chaos-pitch: Adds dark mode toggle, finally no more burning retinas at 3am! -->
```

Your pitch will be displayed on your PR card. Keep it concise (max 256 characters) and make it count! For a jam entry, it's the game in one line.

## Rules

- **Vote**: Add a 👍 reaction to support a change, or a 👎 reaction to oppose it
- **Highest Score Wins**: The winner is determined by (Total 👍) - (Total 👎)
- **Ties favor the New**: If scores are equal, the **newest PR** (created most recently) wins
- **Must have rhyming words**: Only PRs that contain **two rhyming words** in the title are eligible for merge (e.g., "botch" and "watch")
- **CI must pass**: If the build fails, the PR is not eligible
- **Minimum 10 net votes**: PRs need at least 10 net votes to be eligible. If nothing qualifies, nothing merges that week.
- **No merge conflicts**: PRs with conflicts at merge time are skipped; the next highest PR wins
- **No malware**: Maintainer can reject obviously malicious content

- **Note on RULES.md**: The RULES.md file is deprecated and no longer maintained. All current rules are documented here in the README.
- Any time the maintainer pushes code to main without following the community voting process indicated above, he must post to his X account "I'm a naughty boy" with a link to the Github commit page.

### During the Year 2 game jam

- **No merges until Saturday 6 February, 19:00 UTC.** Every pull request waits, so everyone builds on the same site.
- **Jam maintenance is the one exception.** Until the jam ends, the owner may merge, without a vote, pull requests that keep the jam running: fixes to this site, to the jam's rules or to its tooling. Each is labelled `jam-maintenance`, so all of them can be seen, and none of them counts as a naughty-boy push. The exception ends with the jam, and everything it changed can be changed again by vote afterwards.
- **Entries freeze on Saturday 30 January, 19:00 UTC.** The weekly merge comments the commit each entry is frozen at. An entry changed after that, or opened after it, can't win.
- **On 6 February, only jam entries can win**, scored by the 👍 cast during the voting week (30 January to 6 February). Earlier votes don't count, so opening early gives no head start, and 👎 don't count, so rival teams can't sink each other.
- **The entry with the most votes wins,** however few, as long as it has at least one: the 10-vote minimum doesn't apply to the jam. The other rules still apply to entries: a rhyming title, passing CI and no merge conflicts.
- **From 13 February**, weekly merges return as above. Entries that didn't win aren't merged; they live on in the jam gallery.

## What Can Be Changed

Everything. Including these rules.

Someone could submit a PR that:
- Changes the UI completely
- Adds a whole new feature
- Removes something
- Adds a backend/database
- Turns it into a game (year two: it's happening)

If it passes CI and gets votes, it can win.

## Development

```bash
npm ci
GITHUB_TOKEN=$(gh auth token) npm run dev
```

GitHub's GraphQL API needs a token, so run it with yours. The live site reads GitHub as its own app instead, with `GITHUB_APP_ID`, `GITHUB_APP_INSTALLATION_ID` and `GITHUB_APP_PRIVATE_KEY`.

- **The jam's rules**, as the weekly merge applies them, are in `.github/scripts/jam.mjs`. Test them with `node --test .github/scripts/`.
- **The year in review and the credits** come from `src/data/year-1.json`. Refresh it with `GITHUB_TOKEN=$(gh auth token) node scripts/collect-year-1.mjs`.
- **The game** lives in `game/`. The site's build and lint skip that folder, so a game in any stack can't break the website.

## Licence

OpenChaos is free software under the [GNU Affero General Public License, version 3 or later](LICENSE). Anyone may use, change and share it, and anyone who runs a changed version for others, such as a server for the game, must share its source too. Code contributed in the first year was released under the MIT License, whose notice is kept in the same file and still applies to that code.

## Tech Stack

- Next.js 16 (App Router)
- Tailwind CSS v4
- Vercel (auto-deploy)
- GitHub API (PR reactions for voting)
