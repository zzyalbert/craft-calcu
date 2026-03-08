import { ensureDefaultStorage } from "./ui.js";
import { routes } from "./pages.js";

ensureDefaultStorage();

const app = document.getElementById("app");

const topbar = document.createElement("div");
topbar.className = "topbar";
topbar.innerHTML = `
  <div class="topbar-inner">
    <a class="brand" href="#/">
      <div class="logo">⚙️</div>
      <div class="title">
        <strong id="appTitle">工艺计算助手</strong>
        <span id="appSub">H5 · Node.js</span>
      </div>
    </a>
    <div class="actions">
      <button class="btn" id="btnBack" type="button">返回</button>
      <a class="btn primary" href="#/">首页</a>
    </div>
  </div>
`;

const shell = document.createElement("div");
shell.className = "shell";

app.appendChild(topbar);
app.appendChild(shell);

const btnBack = topbar.querySelector("#btnBack");
btnBack.addEventListener("click", () => history.back());

function getPath() {
  const hash = window.location.hash || "#/";
  const raw = hash.startsWith("#") ? hash.slice(1) : hash;
  const path = raw.split("?")[0].split("#")[0] || "/";
  return path.startsWith("/") ? path : `/${path}`;
}

function setTitle(title) {
  document.title = title ? `${title} - 工艺计算助手` : "工艺计算助手";
  const t = topbar.querySelector("#appTitle");
  t.textContent = title || "工艺计算助手";
}

function render() {
  const path = getPath();
  const route = routes[path] || routes["/"];

  shell.innerHTML = "";
  setTitle(route.title || "工艺计算助手");
  route.render(shell);
}

window.addEventListener("hashchange", render);
render();

