import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import SuperAdmin from "./SuperAdmin";
import Editor from "./Editor";
import "./style.css";

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    void navigator.serviceWorker.register("/service-worker.js").catch(() => undefined);
  });
}

const currentPath = window.location.pathname.replace(/\\/+$/, "") || "/";
const isEditorRoute = currentPath === "/editor" || currentPath === "/editor/login" || currentPath.startsWith("/editor/");
const Root = currentPath.startsWith("/super-admin") ? SuperAdmin : isEditorRoute ? Editor : App;

createRoot(document.getElementById("root")!).render(
  <React.StrictMode><Root /></React.StrictMode>,
);
