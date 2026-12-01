import React from "react";
import ReactDOM from "react-dom/client";
import { App } from "./app/App";
import { HttpApiClient } from "./shared/api";
import { resolveApiBase } from "./shared/config";
import { browserSession } from "./shared/session";

const api = new HttpApiClient(resolveApiBase(import.meta.env.VITE_API_BASE));

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App api={api} session={browserSession()} />
  </React.StrictMode>
);
