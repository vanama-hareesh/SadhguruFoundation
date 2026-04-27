Deploy notes — quick steps

Frontend (Vercel)
1. In the GitHub repo, import the `frontend/` folder as a project on Vercel (or import the repo and set the Root Directory to `frontend`).
2. In Vercel project settings set Environment Variables:
   - `BACKEND_URL` = https://<your-backend-url>
3. Ensure Vercel has the following build settings (the included `vercel.json` sets `dist/livekit-frontend`):
   - Build Command: `npm run build`
   - Output Directory: `dist/livekit-frontend`
4. On push to `main` the workflow `.github/workflows/deploy-frontend.yml` will run and deploy (requires `VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID` set in GitHub Secrets).

Backend (Render)
1. Create a new service on Render and connect your GitHub repo, or use `render.yaml` template.
2. Choose Docker environment and set Dockerfile path to `backend/Dockerfile`.
3. In Render service settings add the following Environment Variables / Secrets:
   - `LIVEKIT_API_KEY` = <your_livekit_api_key>
   - `LIVEKIT_API_SECRET` = <your_livekit_api_secret>
4. Deploy. Render will expose a public URL (e.g. `https://your-backend.onrender.com`).

Post-deploy change
- Update Vercel `BACKEND_URL` to the Render public URL (or configure `window.BACKEND_URL` at runtime).
- Alternatively edit `frontend/src/app/app.component.ts` to hardcode the backend URL for a one-off deploy.

Optional: GitHub Actions for backend
- You can add a workflow to build and publish your backend container to GHCR or to call Render's API for automated deploys.

Security
- Never commit `LIVEKIT_API_SECRET` in the repo. Use platform secrets.

If you want, I can:
- Create a GitHub repo and push this project.
- Generate a GitHub Actions workflow to build & push the backend container to GHCR and trigger a Render deploy (requires Render API key).

GitHub Secrets and CI
---------------------
- Add these secrets to your GitHub repository (Settings → Secrets):
   - `RENDER_API_KEY` — Render API key (for triggering deploys).
   - `RENDER_SERVICE_ID` — Render service id (from the Render dashboard)
   - `VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID` — for the Vercel Action in the frontend workflow
   - `BACKEND_URL` — public backend URL used by the integration test workflow

CI / Integration
- I added two GitHub Actions workflows:
   - `.github/workflows/deploy-frontend.yml` — builds frontend and deploys to Vercel (requires Vercel secrets).
   - `.github/workflows/deploy-backend.yml` — triggers a Render deploy for the `backend/` folder on push to `main` (requires `RENDER_API_KEY` and `RENDER_SERVICE_ID`).
   - `.github/workflows/integration-tests.yml` — manual workflow that runs a lightweight backend verification script (needs `BACKEND_URL` secret).

How to finish
- Push this project to GitHub and add the required secrets.
- Connect Vercel to the repo or set the Vercel secrets in GitHub as noted above.
- In Render, either import the repo (recommended) or keep using the `render.yaml` template and set `RENDER_SERVICE_ID`/`RENDER_API_KEY` as repository secrets so the backend workflow can trigger a deploy.

Once those pieces are in place, pushes to `main` will automatically deploy and you can run the integration test workflow to verify the backend token endpoint.
