# meridian-cli

meridian-cli is the command-line tool. It runs `muse` as the session agent and
can spawn the other agents as separate sessions, each with its own context.

## Setup

Add the package to the project, then sync it.

```bash
meridian mars add haowjy/creative-writing-skills
meridian mars sync
```

Run `meridian` in the project directory. The session runs as `muse`; a new
project runs the setup bootstrap on first launch.

## First Session

1. Run this setup skill if the project hasn't been set up yet. Answer the
   interview; it writes the project's instruction file, the kb layout, and
   style files when samples exist. Meridian gives each task its own work
   directory, so setup does not need to create a project-level `work/`
   directory.
2. Start `muse` (or `meridian -a spark` for lightweight single-chat fiction, or
   `meridian -a press` for nonfiction) and describe what you are working on. It
   reads the project's instructions and the kb before proposing a next step.
