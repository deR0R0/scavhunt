# Scavhunt Website

![Time Spent](https://hackatime.hackclub.com/api/v1/badge/U0825RGKK7S/deR0R0/scavhunt)

This repository holds the code that runs the scav hunt website. If you have any questions, contact the current webmaster.

As a note, some files may have comments and some may not. If you're curious, implementation stuff is in this readme down below, don't try to read the comments.

## Demo (unfinished)
https://github.com/user-attachments/assets/e04a599d-c9f4-4231-bb50-6d4da4901772

## Local Dev Environment Setup

This website runs Next.js 16.4.6, drizzle with postgres. The following is the suggested way of setting up the environment.

1. Clone the repository to your local machine
2. Using `.env.local.example`, fill out the required environmental variables. Then, rename the file to `.env.local` (remove the .example extension)
3. Use **docker** - run `docker compose up` to start the postgres server in the container. The default port forwarded is 5432, so ensure that port is free.
4. (not sure if you have to do this), but run `bun run db:generate` and `bun run db:migrate` (or whatever package manager you're using) to migrate the database
5. Start up the dev server using `bun run dev` (again, with your respective package manager)

## Features
1. postgresql integration with drizzle - you can view the tables in ./app/db/schema.ts
2. ion oauth for logging in - uses betterauth so there should be betterauth tables in the database as well
3. admin panel
4. others (?)

## Privacy Policy
This site collects Ion information such as your Ion username, Ion id, and your full name. To stop people from getting around bans, it also stores a random ID in a cookie (`scav_device`, lasts 30 days) and a fingerprint of your device: a hash made from things like your screen size, graphics card, language, and timezone. Your IP address is also stored and logged for the same reason. These are linked to your Ion username and are only used to find ban evasion. Scavcomm has the right to remove your permission to solve challenges if found cheating.

## Implementation/Stuff
- (obviously) The app source code is in `./app`
- there is a `drizzle` folder for database migrations
- there are ~7 actual page contents, `admin`, `challenges`, `profile`, `leaderboard`, `scavdle`, `profile`, `/` (which is login)
- each challenge card has their own respective id that they will submit to at the api endpoint `/api/challenge/submit` which checks their answer with db
- admins can add challenges on the admin page, which submits a form to `/api/challenge/add` (which also checks their permissions)
- category editing can be found at `/api/category/edit` where the description can be changed
- speaking of category, it's handled weirdly. it's a seperate table in the database so some funky stuff is going on there
- `/challenges` loads all challenges (as long as they're not hidden) and renders it. it is cached with next.js's default cache timings (5 minutes?)
- `/challenges` also loads solves and renders it as well. it's also cached with the default cache timings
- shared db queries is stored in `./app/lib/queries.ts`. other queries are hard coded in api routes.
- i probably missed a lot. just clone this repo and ask claude & gpt. my job is gonna get replaced either way.

## Contribute?
Contributions are welcome. Fully AI-automated contributions are not, if your pull request is found fully automated (without a human on the other end), it will be immediately closed without discussion.
That said, AI-assisted pull requests are welcome but you must state that you used AI.
