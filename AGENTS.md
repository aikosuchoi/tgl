# Project instructions

## Commands

- Build: `dotnet build`
- Run locally: `dotnet run`
- Publish a production build: `dotnet publish -c Release -o release`

## Before completing work

- Run `dotnet build` and resolve all errors before considering a task complete.
- Keep game state, rules, scoring, and progress calculations as plain C# under `Game/`.
- Keep presentation and browser interaction in Razor components under `Pages/` or `Components/` and their CSS.
- Keep high scores and player progress behind a storage abstraction that uses browser `localStorage`.

## GitHub Pages

- The repository is `tgl`; the published app uses `/tgl/` as its base path.
- Keep the Pages workflow in `.github/workflows/deploy.yml` and publish only static files from `wwwroot`.
