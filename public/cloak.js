(function () {
  const defaults = {
    cloakEnabled: false,
    title: "Google Drive",
    icon: "https://gstatic.com",
    panicKey: "`",
    panicUrl: "https://google.com",
    proxyEnabled: true,
    antiClose: false,
    barHidden: false
  };

  let settings = JSON.parse(localStorage.getItem("siteSettings")) || defaults;
  settings = { ...defaults, ...settings };

  function saveSettings() {
    localStorage.setItem("siteSettings", JSON.stringify(settings));
    applySettings();
  }

  function applySettings() {
    if (settings.cloakEnabled) {
      document.title = settings.title || defaults.title;
      let link = document.querySelector("link[rel*='icon']");
      if (!link) {
        link = document.createElement("link");
        link.rel = "shortcut icon";
        document.head.appendChild(link);
      }
      link.href = settings.icon || defaults.icon;
    }

    window.onbeforeunload = settings.antiClose
      ? function () { return "Are you sure you want to leave?"; }
      : null;
  }

  window.addEventListener("keydown", function (e) {
    if (["INPUT", "TEXTAREA"].includes(document.activeElement.tagName)) return;
    if (settings.panicKey && e.key.toLowerCase() === settings.panicKey.toLowerCase()) {
      window.location.replace(settings.panicUrl || "https://google.com");
    }
  });

  window.openAboutBlank = function () {
    const win = window.open("about:blank", "_blank");
    if (!win) {
      alert("Pop-up blocked! Please allow pop-ups for this site to use about:blank.");
      return;
    }
    const doc = win.document;
    doc.title = settings.title || "Google Drive";
    const link = doc.createElement("link");
    link.rel = "icon";
    link.href = settings.icon || defaults.icon;
    doc.head.appendChild(link);

    const iframe = doc.createElement("iframe");
    iframe.src = window.location.href;
    iframe.style.cssText = "position:fixed;top:0;left:0;width:100vw;height:100vh;border:none;margin:0;padding:0;";
    doc.body.style.margin = "0";
    doc.body.appendChild(iframe);

    window.location.replace(settings.panicUrl || "https://google.com");
  };

  window.isProxyEnabled = function () {
    return settings.proxyEnabled;
  };

  window.addEventListener("DOMContentLoaded", function () {
    applySettings();

    const wrapper = document.createElement("div");
    wrapper.innerHTML = `
      <style>
        #cloak-bar {
          position: fixed; top: 0; left: 0; width: 100%; z-index: 99999;
          background: #18181b; color: #f4f4f5; font-family: system-ui, sans-serif;
          border-bottom: 1px solid #3f3f46; box-shadow: 0 4px 12px rgba(0,0,0,0.4);
          font-size: 14px;
        }
        #cloak-header {
          display: flex; justify-content: space-between; align-items: center;
          padding: 8px 16px; background: #09090b; flex-wrap: wrap; gap: 8px;
        }
        #cloak-controls {
          display: none; padding: 14px 16px; gap: 14px; flex-wrap: wrap;
          align-items: flex-end; background: #18181b;
        }
        #cloak-controls.open { display: flex; }
        .c-group { display: flex; flex-direction: column; gap: 4px; }
        .c-group label { font-size: 11px; color: #a1a1aa; text-transform: uppercase; font-weight: bold; }
        .c-group input[type="text"] {
          background: #27272a; border: 1px solid #3f3f46; color: #fff;
          padding: 6px 10px; border-radius: 6px; outline: none; min-width: 150px;
        }
        .c-btn {
          background: #2563eb; color: white; border: none; padding: 7px 12px;
          border-radius: 6px; cursor: pointer; font-weight: 600;
        }
        .c-btn:hover { background: #1d4ed8; }
        .c-btn.danger { background: #dc2626; }
        .c-btn.secondary { background: #3f3f46; }
        .c-toggle { display: flex; align-items: center; gap: 6px; cursor: pointer; padding: 6px 0; }
        #cloak-restore-btn {
          display: none; position: fixed; top: 10px; right: 10px; z-index: 99999;
          background: #18181b; color: #fff; border: 1px solid #3f3f46;
          padding: 6px 10px; border-radius: 8px; cursor: pointer; font-size: 14px;
          opacity: 0.75; box-shadow: 0 2px 8px rgba(0,0,0,0.5);
        }
        #cloak-restore-btn:hover { opacity: 1; }
      </style>

      <button id="cloak-restore-btn" title="Show Stealth Bar">⚙️</button>

      <div id="cloak-bar">
        <div id="cloak-header">
          <div style="display:flex; align-items:center; gap:10px;">
            <strong>⚙️ Stealth & Proxy Bar</strong>
            <button class="c-btn secondary" id="toggle-drawer-btn">Settings ▼</button>
          </div>
          <div style="display:flex; align-items:center; gap:8px;">
            <button class="c-btn" onclick="openAboutBlank()">🕵️ about:blank</button>
            <button class="c-btn danger" id="quick-panic-btn">🚨 Panic (${settings.panicKey})</button>
            <button class="c-btn secondary" id="hide-bar-btn" title="Hide Bar">Hide ✕</button>
          </div>
        </div>

        <div id="cloak-controls">
          <div class="c-group">
            <label>Master Switches</label>
            <label class="c-toggle"><input type="checkbox" id="cfg-cloak"> Enable Tab Cloak</label>
            <label class="c-toggle"><input type="checkbox" id="cfg-proxy"> Proxy Mode (ON/OFF)</label>
            <label class="c-toggle"><input type="checkbox" id="cfg-anticlose"> Anti-Close Warning</label>
          </div>

          <div class="c-group">
            <label>Quick Presets</label>
            <div style="display:flex; gap:6px;">
              <button class="c-btn secondary" onclick="setPreset('Google Drive', 'https://gstatic.com')">Drive</button>
              <button class="c-btn secondary" onclick="setPreset('Home - Classroom', 'https://gstatic.com')">Classroom</button>
              <button class="c-btn secondary" onclick="setPreset('Google Docs', 'https://gstatic.com')">Docs</button>
            </div>
          </div>

          <div class="c-group">
            <label>Custom Tab Title</label>
            <input type="text" id="cfg-title" placeholder="e.g. Google Drive">
          </div>

          <div class="c-group">
            <label>Custom Icon URL (.png/.ico)</label>
            <input type="text" id="cfg-icon" placeholder="https://.../icon.png">
          </div>

          <div class="c-group">
            <label>Panic Key (1 Letter/Symbol)</label>
            <input type="text" id="cfg-panickey" maxlength="1" style="width:50px; min-width:50px; text-align:center;">
          </div>

          <div class="c-group">
            <label>Panic Redirect URL</label>
            <input type="text" id="cfg-panicurl" placeholder="https://google.com">
          </div>

          <div class="c-group">
            <button class="c-btn" id="cfg-save">Save & Apply</button>
          </div>
        </div>
      </div>
    `;

    document.body.appendChild(wrapper);

    const bar = document.getElementById("cloak-bar");
    const restoreBtn = document.getElementById("cloak-restore-btn");
    const drawer = document.getElementById("cloak-controls");
    const toggleBtn = document.getElementById("toggle-drawer-btn");

    function updateBarVisibility() {
      if (settings.barHidden) {
        bar.style.display = "none";
        restoreBtn.style.display = "block";
        document.body.style.paddingTop = "0px";
      } else {
        bar.style.display = "block";
        restoreBtn.style.display = "none";
        document.body.style.paddingTop = "48px";
      }
    }

    updateBarVisibility();

    document.getElementById("hide-bar-btn").onclick = () => {
      settings.barHidden = true;
      drawer.classList.remove("open");
      toggleBtn.textContent = "Settings ▼";
      saveSettings();
      updateBarVisibility();
    };

    restoreBtn.onclick = () => {
      settings.barHidden = false;
      saveSettings();
      updateBarVisibility();
    };

    document.getElementById("cfg-cloak").checked = settings.cloakEnabled;
    document.getElementById("cfg-proxy").checked = settings.proxyEnabled;
    document.getElementById("cfg-anticlose").checked = settings.antiClose;
    document.getElementById("cfg-title").value = settings.title;
    document.getElementById("cfg-icon").value = settings.icon;
    document.getElementById("cfg-panickey").value = settings.panicKey;
    document.getElementById("cfg-panicurl").value = settings.panicUrl;

    toggleBtn.onclick = () => {
      drawer.classList.toggle("open");
      toggleBtn.textContent = drawer.classList.contains("open") ? "Close ▲" : "Settings ▼";
    };

    window.setPreset = function (title, icon) {
      document.getElementById("cfg-cloak").checked = true;
      document.getElementById("cfg-title").value = title;
      document.getElementById("cfg-icon").value = icon;
      document.getElementById("cfg-save").click();
    };

    document.getElementById("quick-panic-btn").onclick = () => {
      window.location.replace(settings.panicUrl || "https://google.com");
    };

    document.getElementById("cfg-save").onclick = () => {
      settings.cloakEnabled = document.getElementById("cfg-cloak").checked;
      settings.proxyEnabled = document.getElementById("cfg-proxy").checked;
      settings.antiClose = document.getElementById("cfg-anticlose").checked;
      settings.title = document.getElementById("cfg-title").value;
      settings.icon = document.getElementById("cfg-icon").value;
      settings.panicKey = document.getElementById("cfg-panickey").value;
      settings.panicUrl = document.getElementById("cfg-panicurl").value;
      saveSettings();
      document.getElementById("quick-panic-btn").textContent = `🚨 Panic (${settings.panicKey || "None"})`;
if (!settings.cloakEnabled) location.reload();
};
});
})();
