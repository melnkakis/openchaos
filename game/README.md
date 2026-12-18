# game/

The game OpenChaos plays in year two lives here. For now, the folder is empty on purpose.

Every entry in the Year 2 game jam is a pull request that fills this folder with a playable game. Entries compete for the same folder, so only one moves in: the one with the most votes when the jam closes. From then on, everyone builds on the winner, one weekly merge at a time.

This file is the guide for entrants. When your entry is ready, replace it with your own README (see "Your README" below).

## The one rule

It's played together online, free, in the browser, and it's still worth playing when you're the only one online. It will be the starting point for everyone to iterate on. Unlike year one's website, it can have its own server and a database to keep its state. When you make it, think of the people who come after you, so it's easy for them to keep building your game.

## Timeline

1. **Tue 5 January:** Year 2 begins. Build, and open your pull request whenever it's ready.
2. **Until 30 January:** keep improving your entry. Votes don't count yet.
3. **Sat 30 January, 19:00 UTC:** entries freeze. The weekly merge comments the commit your entry is frozen at; any change after that takes it out of the running.
4. **Sat 6 February, 19:00 UTC:** voting closes. The entry with the most 👍 cast during the voting week wins, and is merged.
5. **From Sat 13 February:** weekly merges return, building on the winner.

The full rules are in the [main README](../README.md#during-the-year-2-game-jam).

## What your entry must do

Any language, any framework, any engine that runs in a browser. These are the only technical requirements, so that every entry can be run, tried and voted on the same way:

1. **Everything lives in `game/`.** An entry changes nothing outside this folder. That keeps entries from clashing with each other and with the website.
2. **A `Dockerfile` in `game/`** builds your game and starts it. The maintainers run every demo, and later the winner, with exactly this:

   ```sh
   docker build -t openchaos-game game/
   docker run --rm -p 8080:8080 -v openchaos-data:/data openchaos-game
   ```

   Then the game is at <http://localhost:8080>.
3. **It serves everything on port 8080:** the page, its assets, and the multiplayer connection (WebSockets or whatever you use), all on the same port. Listen on `0.0.0.0`, and read the port from the `PORT` environment variable when it's set (the default is 8080).
4. **It works behind HTTPS on its own domain.** Demos run at addresses like `https://pr-241.demo.openchaos.dev`, and the winner at `https://play.openchaos.dev`. So connect back to the same host the page came from, with no hard-coded addresses: for WebSockets, `wss://` when the page is on `https://`, and `ws://` when it isn't.
5. **State stays inside.** If the game needs a database, it runs inside the container: SQLite, or a database your container starts itself. Keep what should survive a restart in `/data`, which is a volume. No outside services.
6. **Demos can be reset at any time,** so don't rely on a demo's data lasting.
7. **No secrets, no paid services, no tracking.** It needs no API keys or accounts to run, it costs players nothing, and it sends nothing about them anywhere else.
8. **Expect modest limits on the demo server:** about 512 MB of memory and one CPU core. The image should build in a few minutes.
9. **Everything in it can be shared under the repository's licence, the [GNU AGPL, version 3 or later](../LICENSE):** your code, and assets you made or that come under a compatible open licence (such as CC BY or CC BY-SA). Credit other people's assets wherever their licence asks for it.
10. **The game links to its source.** Somewhere players can find it, such as the title screen or a menu, link to <https://github.com/melnkakis/openchaos>. The AGPL asks that everyone who plays a version of the game over the network can get its source.

## Your README

Replace this file with your game's own README. The people who come after you will start here, so it should say:

1. **The game:** what it is, and how you play it, together and alone.
2. **How to run it:** the two `docker` commands above, and how to run it without Docker while developing, if that's faster.
3. **How it's organised:** where the client, the server and the game's rules live.
4. **How to add things:** where someone would add a new item, enemy, level or rule. This is what makes your game easy to keep building, and it's what everyone will do after the jam.

## Opening your pull request

1. **A rhyming title.** Every OpenChaos pull request needs two rhyming words in its title, or it can't be merged.
2. **The game in one line** at the top of the description, as `<!-- chaos-pitch: Your game in one line -->`. It's shown on the homepage.
3. **A maintainer labels it `game-proposal`,** which makes it an entry, and deploys it. Its demo link is added to your description as `<!-- chaos-demo: https://… -->`, and your entry gets a ▶ Play button on the homepage.
4. **Keep it passing CI.** The website's build skips `game/`, so your game can't break it, but the checks still have to pass.

## Tips

- **Start small.** A month is short. A simple game that's fun and easy to extend beats a big one that's half done.
- **AI is welcome, and so is building by hand.** Either way, make sure you understand what you submit: others will build on it.
- **Teams are welcome.** Find teammates on the [OpenChaos Discord](https://discord.gg/PkxdY7wgK6).
- **Show your progress** there too, long before the voting week.
