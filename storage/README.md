# Student Storage Layout

This directory stores human-readable learning context for each student in Markdown format.

## Planned Structure (Phase 1+)

```text
storage/
└── users/
    └── {userId}/
        └── persona.md
```

- Structured records (authentication, lesson history, progress metrics, token usage) are stored in MongoDB.
- Evolving student context (knowledge level, preferred language, teaching strategy evidence, common mistakes, revision notes) is persisted in `persona.md`.
- User directories under `storage/users/` are git-ignored to protect student privacy.
