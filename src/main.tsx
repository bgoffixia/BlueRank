import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import SuperAdmin from "./SuperAdmin";\nimport Editor from "./Editor";
import "./style.css";

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    void navigator.serviceWorker.register("/service-worker.js").catch(() => undefined);
  });
}

const Root = window.location.pathname.startsWith("/super-admin") ? SuperAdmin : window.location.pathname.startsWith("/editor") ? Editor : App;

createRoot(document.getElementById("root")!).render(
  <React.StrictMode><Root /></React.StrictMode>,
);
