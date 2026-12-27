---
name: reflect
description: End-of-session reflection. Lists what went wrong or took too long, proposes the smallest edit to a skill or CLAUDE.md that would have prevented each one, and waits for the user's OK before applying anything. Use when the user says /reflect or at the end of a session.
---

# Reflect

1. Go back through this session and list every time something:
   - went wrong (a failed check, a worker sent back, a wrong assumption), or
   - took too long (repeated searches, a brief that had to be rewritten, a job moved from builder to engineer).
2. For each one, give:
   - **What happened:** one line, with the evidence (the failing command and its output, or the message where it went wrong).
   - **Smallest fix:** the exact edit to one file (CLAUDE.md, a file in `.claude/agents/`, a skill, or `docs/known-issues.md`), shown as before/after lines.
3. Skip anything a fix wouldn't have prevented. If nothing went wrong, say so in one line.
4. Stop and wait for the user's OK. Apply only the edits they approve, then list what you applied.
