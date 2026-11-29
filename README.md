# Scavhunt Website

![Time Spent](https://hackatime.hackclub.com/api/v1/badge/U0825RGKK7S/deR0R0/scavhunt)

This repository holds the code that runs the scav hunt website. If you have any questions, contact the current webmaster.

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
This site only collects Ion information such as your Ion username, Ion id, and your full name. Scavcomm has the right to remove your permission to solve challenges if found cheating.

## Contribute?
Contributions are welcome. Fully AI-automated contributions are not, if your pull request is found fully automated (without a human on the other end), it will be immediately closed without discussion.
That said, AI-assisted pull requests are welcome but you must state that you used AI.