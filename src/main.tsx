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

const rawPath = window.location.pathname;
const currentPath = rawPath.length > 1 && rawPath.endsWith("/") ? rawPath.slice(0, -1) : rawPath;
const isEditorRoute = currentPath === "/editor" || currentPath === "/editor/login" || currentPath.startsWith("/editor/");
const Root = currentPath.startsWith("/super-admin") ? SuperAdmin : isEditorRoute ? Editor : App;

createRoot(document.getElementById("root")!).render(
  <React.StrictMode><Root /></React.StrictMode>,
);
