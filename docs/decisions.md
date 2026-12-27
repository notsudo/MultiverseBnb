# Decisions

Newest first. Each entry: date, decision, why.

## 2026-11-28: Orchestrator and workers
- The main session plans and checks. Haiku workers (scout, builder) take exact, quick jobs. Sonnet workers (engineer, reviewer) take jobs that need judgment.
- Why: cheaper and faster for simple work, and every result gets checked by someone other than the worker that produced it.

## 2026-11-28: Reviewer is read-only
- The reviewer only has Read, Grep and Glob. The orchestrator saves the diff to a file and passes its path in the brief.
- Why: a reviewer that can edit stops being a reviewer.
