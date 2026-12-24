(() => {
  if (window.__menzilHomeInit) return;
  window.__menzilHomeInit = true;

  const NAME_KEY = "menzil-player-name";
  const DEFAULT_NAME = "Oyuncu";

  const getPlayerName = () => {
    try {
      const saved = (localStorage.getItem(NAME_KEY) || "").trim();
      return saved || DEFAULT_NAME;
    } catch {
      return DEFAULT_NAME;
    }
  };

  // Compute real local stats from openVaim's localStorage records (no fake numbers)
  const getLocalStats = () => {
    let runs = 0;
    let best = 0;
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i) || "";
        if (!/history|record|score|runs|aim-web/i.test(k)) continue;
        const raw = localStorage.getItem(k);
        if (!raw || raw[0] !== "[" && raw[0] !== "{") continue;
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          runs += parsed.length;
          for (const item of parsed) {
            const s = Number(item?.score ?? item?.bestScore ?? 0);
            if (Number.isFinite(s) && s > best) best = Math.round(s);
          }
        } else if (parsed && typeof parsed === "object") {
          for (const v of Object.values(parsed)) {
            if (v && typeof v === "object") {
              const s = Number(v.score ?? v.bestScore ?? v.best ?? 0);
              if (Number.isFinite(s) && s > best) best = Math.round(s);
            }
          }
        }
      }
    } catch {}
    const level = Math.max(1, Math.min(999, 1 + Math.floor(runs / 3)));
    return { runs, scenarios: 94, best, level };
  };

  // Close & dismiss real openVaim welcome <dialog> (#aim-web-home) if present
  const dismissWelcomeAndEnterLobby = () => {
    const dlg = document.getElementById("aim-web-home");
    if (dlg) {
      try { if (typeof dlg.close === "function" && dlg.open) dlg.close(); } catch {}
      dlg.removeAttribute("open");
      dlg.style.display = "none";
    }
    const buttons = Array.from(document.querySelectorAll("button, a"));
    const enterBtn = buttons.find((el) =>
      /^(enter lobby|lobiye gir)$/i.test((el.textContent || "").trim())
    );
    if (enterBtn) enterBtn.click();
  };

  // Click a specific real top-nav tab in the openVaim lobby
  const openLobbyTab = (matcher, retries = 25) => {
    dismissWelcomeAndEnterLobby();
    const tryClick = (left) => {
      const tabs = Array.from(document.querySelectorAll(".hall-topnav .hall-tab, .hall-topnav button, .hall-rail-item"));
      const target = tabs.find((el) => matcher.test((el.textContent || "").trim()));
      if (target) {
        target.click();
        return;
      }
      if (left > 0) setTimeout(() => tryClick(left - 1), 120);
    };
    setTimeout(() => tryClick(retries), 80);
  };

  const buildOverlay = () => {
    if (document.getElementById("menzil-home")) return;

    const stats = getLocalStats();
    const playerName = getPlayerName();

    const root = document.createElement("div");
    root.id = "menzil-home";
    root.setAttribute("role", "dialog");
    root.setAttribute("aria-label", "MENZİL Ana Menü");

    root.innerHTML = `
      <header class="mz-top">
        <div class="mz-brand">
          <span class="mz-slashes" aria-hidden="true"><i></i><i></i></span>
          <span class="mz-brand-name">MENZİL</span>
        </div>
        <div class="mz-top-right">
          <button type="button" class="mz-icon-btn" data-mz-action="history" title="Antrenman Geçmişi" aria-label="Antrenman Geçmişi">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>
          </button>
          <div class="mz-stats-strip" title="Yerel antrenman istatistikleri">
            <span class="mz-stat-item" title="Tamamlanan antrenmanlar"><span class="mz-stat-badge">✓</span><span data-mz-runs>${stats.runs}</span></span>
            <span class="mz-stat-item" title="Hazır senaryolar"><span class="mz-stat-badge">S</span><span>${stats.scenarios}</span></span>
            <span class="mz-stat-item" title="En yüksek skor"><span class="mz-stat-badge">◆</span><span data-mz-best>${stats.best.toLocaleString("tr-TR")}</span></span>
          </div>
          <button type="button" class="mz-icon-btn" data-mz-action="settings" title="Ayarlar" aria-label="Ayarlar">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.85 1 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z"/></svg>
          </button>
        </div>
      </header>

      <div class="mz-profile-wrap">
        <div class="mz-profile">
          <div class="mz-avatar-box">
            <div class="mz-avatar-img"></div>
            <span class="mz-level" data-mz-level>${stats.level}</span>
          </div>
          <div class="mz-profile-meta">
            <button type="button" class="mz-player-name" data-mz-rename title="Oyuncu adını değiştirmek için tıklayın"></button>
            <span class="mz-status"><i></i>Çevrimiçi</span>
          </div>
        </div>
      </div>

      <main class="mz-center">
        <nav class="mz-nav" aria-label="Ana menü">
          <button type="button" class="mz-btn is-primary" data-mz-action="play">
            <svg viewBox="0 0 24 24" fill="currentColor"><path d="M6 4.5v15l13-7.5-13-7.5Z"/></svg>
            <span>OYNA</span>
            <span class="mz-btn-arrow" aria-hidden="true">›</span>
          </button>
          <button type="button" class="mz-btn" data-mz-action="inventory">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
            <span>ENVANTER</span>
          </button>
          <button type="button" class="mz-btn" data-mz-action="settings">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.85 1 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z"/></svg>
            <span>AYARLAR</span>
          </button>
          <button type="button" class="mz-btn" data-mz-action="exit">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
            <span>ÇIKIŞ</span>
          </button>
        </nav>
      </main>

      <footer class="mz-bottom">
        <button type="button" class="mz-beta-card" data-mz-action="studio" title="Antrenman Oluşturucu (Beta)">
          <div class="mz-beta-thumb"></div>
          <div class="mz-beta-text">
            <span class="mz-beta-kicker">MENZİL</span>
            <span class="mz-beta-title">BETA<br>SÜRÜMÜ<span>›</span></span>
          </div>
        </button>
        <div class="mz-tagline">
          <span>Sınırlarını Zorla.</span>
          <span class="mz-slashes" aria-hidden="true"><i></i><i></i></span>
        </div>
      </footer>
    `;

    const nameBtn = root.querySelector("[data-mz-rename]");
    nameBtn.textContent = playerName;

    const refreshStats = () => {
      const s = getLocalStats();
      const rEl = root.querySelector("[data-mz-runs]");
      const bEl = root.querySelector("[data-mz-best]");
      const lEl = root.querySelector("[data-mz-level]");
      if (rEl) rEl.textContent = String(s.runs);
      if (bEl) bEl.textContent = s.best.toLocaleString("tr-TR");
      if (lEl) lEl.textContent = String(s.level);
    };

    const showHome = () => {
      refreshStats();
      root.classList.remove("is-hidden");
    };
    const hideHome = () => root.classList.add("is-hidden");

    nameBtn.addEventListener("click", () => {
      const next = window.prompt("Oyuncu adınız:", getPlayerName());
      if (next && next.trim()) {
        const clean = next.trim().slice(0, 24);
        try { localStorage.setItem(NAME_KEY, clean); } catch {}
        nameBtn.textContent = clean;
      }
    });

    root.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-mz-action]");
      if (!btn) return;
      const action = btn.dataset.mzAction;
      if (action === "play") {
        hideHome();
        openLobbyTab(/valorant/i);
      } else if (action === "inventory") {
        hideHome();
        if (window.__menzilInventory) {
          window.__menzilInventory.open();
        } else {
          openLobbyTab(/^(collection|koleksiyon)$/i);
        }
      } else if (action === "settings") {
        hideHome();
        openLobbyTab(/^(settings|ayarlar)$/i);
      } else if (action === "history") {
        hideHome();
        openLobbyTab(/history|geçmişi/i);
      } else if (action === "studio") {
        window.location.href = "/studio/";
      } else if (action === "exit") {
        window.location.href = "https://votecinema.com/";
      }
    });

    document.body.appendChild(root);

    // Protect MENZİL strings from being overwritten by any translator
    window.__aimLang?.protect?.(
      "MENZİL", "OYNA", "ENVANTER", "AYARLAR", "ÇIKIŞ", "BETA", "SÜRÜMÜ", "Çevrimiçi", "Sınırlarını Zorla."
    );

    // Mount a "MENZİL" home button inside the lobby top navigation so user can return anytime
    const mountLobbyHomeBtn = () => {
      const topnav = document.querySelector(".hall-topnav");
      if (!topnav || topnav.querySelector(".mz-lobby-home-btn")) return;
      const homeBtn = document.createElement("button");
      homeBtn.type = "button";
      homeBtn.className = "mz-lobby-home-btn";
      homeBtn.title = "MENZİL Ana Menü";
      homeBtn.textContent = "// MENZİL";
      homeBtn.addEventListener("click", showHome);
      const brand = topnav.querySelector(".hall-brand");
      if (brand) brand.after(homeBtn);
      else topnav.prepend(homeBtn);
    };

    mountLobbyHomeBtn();
    dismissWelcomeAndEnterLobby();
    const mo = new MutationObserver(() => {
      mountLobbyHomeBtn();
      if (document.getElementById("aim-web-home")) dismissWelcomeAndEnterLobby();
    });
    mo.observe(document.body, { childList: true, subtree: true });

    window.__menzilHome = { show: showHome, hide: hideHome };
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", buildOverlay, { once: true });
  } else {
    buildOverlay();
  }
})();
