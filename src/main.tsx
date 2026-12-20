import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import SuperAdmin from "./SuperAdmin";
import "./style.css";

const Root = window.location.pathname.startsWith("/super-admin") ? SuperAdmin : App;

createRoot(document.getElementById("root")!).render(
  <React.StrictMode><Root /></React.StrictMode>,
);
