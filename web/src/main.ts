import "@fontsource-variable/outfit";
import "./styles/global.css";

import { mount } from "svelte";

import App from "./App.svelte";

const root = document.getElementById("root");
if (!root) throw new Error("Falta el elemento #root en el HTML");

mount(App, { target: root });

if (import.meta.env.PROD && "serviceWorker" in navigator) {
  navigator.serviceWorker.register("/sw.js", { updateViaCache: "none" }).then(registration => {
    // Una app instalada puede pasar días abierta en segundo plano.
    let checked = Date.now();
    document.addEventListener("visibilitychange", () => {
      if (document.hidden || !navigator.onLine || Date.now() - checked < 60_000) return;
      checked = Date.now();
      void registration.update().catch(console.error);
    });
  }).catch(console.error);
}
