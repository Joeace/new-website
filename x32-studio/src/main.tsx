import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource/barlow/400.css";
import "@fontsource/barlow/500.css";
import "@fontsource/barlow/600.css";
import "@fontsource/barlow-condensed/500.css";
import "@fontsource/barlow-condensed/600.css";
import "./styles/app.css";
import "./styles/console.css";
import "./styles/lcd.css";
import { App } from "./App";
import { autosave, loadSaved } from "./model/store";

loadSaved();
autosave();
createRoot(document.getElementById("root")!).render(<StrictMode><App /></StrictMode>);
