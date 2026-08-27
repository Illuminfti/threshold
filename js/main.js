import { subscribe } from "./store.js";
import { mount } from "./ui.js";
import { bootWebmcp, syncTools, webmcpStatus } from "./webmcp.js";
import { playDemoScript, toolFns } from "./tools.js";

const root = document.getElementById("app");
mount(root);
subscribe(() => syncTools());
bootWebmcp();

window.Split = {
  tools: toolFns,
  playDemoScript,
  status: webmcpStatus,
  syncTools,
};

document.documentElement.classList.add("is-booted");
