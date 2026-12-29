# LifeHub code layout

- `src/main.jsx` starts the app
- `src/app/` sign-in state and the main screen
- `src/features/` one folder per area: auth, overview, funds, planner, habits, wellness, settings
- `src/shared/` reusable UI, charts, translation and styles
- `src/domain/` plain rules with no UI: validation, record types, calculations
- `src/infrastructure/` database, sync and the AI call

Rules: `domain` imports nothing from the UI. Features may use `shared`, `domain` and `infrastructure`.
