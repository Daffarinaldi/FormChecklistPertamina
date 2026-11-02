# React + Vite

## Backend API configuration

The frontend uses `VITE_API_BASE_URL` as the backend API base URL, including `/api`.
For local development, it defaults to `http://localhost:5119/api`.

For Vercel:

1. Open **Project Settings → Environment Variables**.
2. Add `VITE_API_BASE_URL` with the public HTTPS address of the backend:
   `https://chute-december-froth.ngrok-free.dev/api`.
3. Apply it to the **Production** environment and redeploy the frontend.
4. Keep the ngrok tunnel running and make sure it forwards to the backend port
   (`5119` with the current backend configuration).

API requests include ngrok's browser-warning bypass header so the tunnel returns
the API response instead of the ngrok interstitial page.

Do not use `localhost` as the production API URL: on another device, it points to
that device rather than the computer running the backend.

The backend must allow the frontend's Vercel origin through CORS. The current
backend configuration allows `https://form-checklist-pertamina.vercel.app`.

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and Oxlint's TypeScript related rules in your project.
