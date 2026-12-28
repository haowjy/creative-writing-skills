<!-- For a reader who hasn't seen the prompts or the session: what agents do differently
     after this, and why. Keep every heading; write "None." and why when one doesn't apply.

     This repo is public. Describe what happened in general terms. Leave out transcript
     quotes, story content, private project names and links, local paths, machine names,
     personal emails and keys. -->

## Changelog

<!-- One line per change that someone using the package would notice, in at most 300
     characters: what the agent or skill does differently and what that fixes. The release
     copies these lines into CHANGELOG.md with a link here, so don't edit that file.
       - Changed: agents check facts the user states before acting on them.
     Start each with Added:, Changed:, Fixed: or Removed:. When nobody would notice, write
     "None: <why>". -->

## What changes

<!-- One bullet per change in behavior: what an agent did before, and what it does now.
     Name the file. -->

## Examples

<!-- For each change in behavior, one task and what an agent did with it, in a few lines.
     Shorten and reword a real run; never paste a transcript.
       **Task:** "The API caps uploads at 5 MB, so split the file."
       **Before:** split the file without checking the limit.
       **After:** checked, found the cap is 50 MB, and said so before changing anything.
       **Source:** before from c8080 turn 73; after is what we expect, not yet run.
     Source says which parts are real runs (cite the session) and which are made up or
     expected. Add a screenshot only when the result is something to look at, such as a
     page or a mockup. For a rewording that should change nothing, write "None: <why>". -->

## Evidence

<!-- Required to merge. Why each change is needed: the session where it went wrong or was
     asked for, and what happened there, so the reason is clear without opening it.
       - c8080 turn 73: the user asked for agent methods to live in skills, so that people
         who don't use subagents can load them.
     A session on another machine: "c1234, on another machine: ...".
     When no session led to it:
       - No session: <why>, <link to the issue, paper or docs> -->

## Alternatives

<!-- What else you considered, deleting the instruction included, and why this won. -->

## Checks

<!-- What you ran and what it showed: a reviewer's verdict and model, a test run of the
     prompt, a downstream try. The reviewer opens the sessions above and confirms that they
     support the change. -->

## Not yet shown

<!-- Behavior you expect but no real run has shown, and where AGENTS.md's Watching section
     tracks it. -->

## Issues

<!-- "Fixes #12" closes the issue on merge; "Part of #12" only links it. For another repo:
     "Fixes haowjy/meridian-base#12". Search the open issues first. Or "None: <why>". -->

## Release order

<!-- Linked PRs in other packages, and which must merge and release first. -->
