(() => {
  if (window.__menzilScreensInit) return;
  window.__menzilScreensInit = true;

  const NAME_KEY = "menzil-player-name";
  const AGENT_KEY = "aim-agent";

  const getPlayerName = () => {
    try {
      return (localStorage.getItem(NAME_KEY) || "").trim() || "Oyuncu";
    } catch {
      return "Oyuncu";
    }
  };

  const getLocalStats = () => {
    let runs = 0;
    let best = 0;
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i) || "";
        if (!/history|record|score|runs|aim-web/i.test(k)) continue;
        const raw = localStorage.getItem(k);
        if (!raw || (raw[0] !== "[" && raw[0] !== "{")) continue;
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

  // Real skinnable weapons in openVaim Collection
  const WEAPON_CATALOG = [
    { id: "vandal", name: "VANDAL", cat: "rifles", count: 43, key: "es-vandal-skin", fallbackImg: "/aim-ui/collection/vandal--champions-vandal.webp" },
    { id: "phantom", name: "PHANTOM", cat: "rifles", count: 19, key: "es-phantom-skin", fallbackImg: "/aim-ui/collection/phantom--ayakashi-phantom-red.webp" },
    { id: "guardian", name: "GUARDIAN", cat: "rifles", count: 2, key: "es-guardian-skin", fallbackImg: "/aim-ui/collection/guardian--prime-guardian.webp" },
    { id: "ghost", name: "GHOST", cat: "pistols", count: 3, key: "es-ghost-skin", fallbackImg: "/aim-ui/collection/ghost--phaseguard-ghost.png" },
    { id: "sheriff", name: "SHERIFF", cat: "pistols", count: 5, key: "es-sheriff-skin", fallbackImg: "/aim-ui/collection/sheriff--arcane-sheriff.webp" },
    { id: "operator", name: "OPERATOR", cat: "snipers", count: 2, key: "es-operator-skin", fallbackImg: "/aim-ui/collection/operator--rogue-operator.webp" },
    { id: "melee", name: "YAKIN DÖVÜŞ", cat: "melee", count: 57, key: "es-melee-skin", fallbackImg: "/aim-ui/collection/melee--champions-2021-karambit-mvp.webp" },
  ];

  const SPRAYS_CATALOG = [
    { name: "Kar Leoparı", img: "/aim-sprays/snow-leopard.jpg", desc: "Varsayılan sprey" },
    { name: "Ortaya Çıkış", img: "/aim-sprays/spray-reveal.png", desc: "Taktik sprey" },
    { name: "Zırhlı Kutu", img: "/aim-sprays/trash-can-armor.png", desc: "Topluluk spreyi" },
  ];

  // 7 real playable agents supported by openVaim engine (aim-agent localStorage key)
  const PLAYABLE_AGENTS = [
    {
      id: "reyna",
      name: "REYNA",
      role: "DÜELLOCU",
      face: "/local/loading/faces/reyna.png",
      art: "/images/agent-art/reyna.webp",
      desc: "Reyna, karşılaşmalarda her öldürmede güçlenen, ruh küreleriyle canını yenileyen veya kısa süreliğine hasar almaz hale gelen keskin bir düellocudur.",
      abilities: [
        { key: "Q", name: "SÖMÜR", desc: "Öldürdüğün rakiplerin ruh küresini çekerek canını hızla yenile." },
        { key: "E", name: "AZLET", desc: "Ruh küresini tüketerek kısa süreliğine soyut ve dokunulmaz ol." },
      ],
    },
    {
      id: "jett",
      name: "JETT",
      role: "DÜELLOCU",
      face: "/local/loading/faces/jett.png",
      art: "/images/agent-art/jett.webp",
      desc: "Jett, çevik ve agresif oyun tarzıyla kimsenin alamayacağı riskleri alır; ani hamlelerle rakip açıları bozar.",
      abilities: [
        { key: "C", name: "DUMAN BULUTU", desc: "Görüşü anında kesen hızlı bir sis bulutu fırlat." },
        { key: "Q", name: "HAFİFLE", desc: "Kendini anında havaya fırlatarak yükseklik avantajı kazan." },
        { key: "E", name: "RÜZGAR GİBİ", desc: "Hareket ettiğin yöne doğru ışık hızında atıl." },
        { key: "X", name: "KESKİN FIRTINA", desc: "İsabetli fırlatma bıçaklarını kuşan; öldürmede yenilenir." },
      ],
    },
    {
      id: "neon",
      name: "NEON",
      role: "DÜELLOCU",
      face: "/local/loading/faces/neon.png",
      art: "/images/agent-art/neon.webp",
      desc: "Neon, yüksek elektrik hızıyla haritayı saniyeler içinde kateder ve ani kaymalarla rakiplerini hazırlıksız yakalar.",
      abilities: [
        { key: "E", name: "YÜKSEK HIZ", desc: "Elektrik enerjisini odaklayarak yüksek süratte koş." },
        { key: "SAĞ", name: "KAYMA", desc: "Koşarken sağ tıkla hızlıca kayarak rakip nişanını boz." },
      ],
    },
    {
      id: "iso",
      name: "ISO",
      role: "DÜELLOCU",
      face: "/local/loading/faces/iso.png",
      art: "/images/agent-art/iso.webp",
      desc: "Iso, enerji kalkanıyla bire bir düellolara hükmeder ve her öldürmede yeni bir koruma kalkanı kazanır.",
      abilities: [
        { key: "E", name: "ÇİFTE DOKUNUŞ", desc: "İlk hasarı emen koruyucu enerji kalkanını etkinleştir." },
      ],
    },
    {
      id: "raze",
      name: "RAZE",
      role: "DÜELLOCU",
      face: "/local/loading/faces/raze.png",
      art: "/images/agent-art/raze.webp",
      desc: "Raze, patlayıcı çantaları ve ağır ateş gücüyle kapalı alanları temizler ve beklenmedik açılardan baskın yapar.",
      abilities: [
        { key: "Q", name: "PATLAYICI ÇANTA", desc: "Yüzeye yapışan çantayı patlatarak havalan veya rakipleri savur." },
        { key: "X", name: "NEFES KESEN", desc: "Yüksek alan hasarı veren roketatarı kuşan." },
      ],
    },
    {
      id: "chamber",
      name: "CHAMBER",
      role: "GÖZCÜ",
      face: "/local/loading/faces/chamber.png",
      art: "/images/agent-art/chamber.webp",
      desc: "Chamber, özel üretim silahları ve keskin isabetiyle rakipleri uzak mesafeden tek atışta etkisiz hale getirir.",
      abilities: [
        { key: "Q", name: "KELLE AVCISI", desc: "Dürbünlü ağır tabancanı anında kuşan." },
        { key: "X", name: "KESKİN NİŞAN", desc: "Doğrudan isabette tek atan özel keskin nişancı tüfeğini çıkar." },
      ],
    },
    {
      id: "cypher",
      name: "CYPHER",
      role: "GÖZCÜ",
      face: "/local/loading/faces/cypher.png",
      art: "/images/agent-art/cypher.webp",
      desc: "Cypher, bilgi ağı ve tuzaklarıyla rakiplerin her hareketini takip eder ve bölge kontrolünü elinde tutar.",
      abilities: [
        { key: "C", name: "BUBİ TUZAĞI", desc: "İki duvar arasına gizli tetik teli kur." },
        { key: "Q", name: "SİBER KAFES", desc: "Aktifleştirildiğinde görüşü kesen siber kafes fırlat." },
        { key: "E", name: "GİZLİ KAMERA", desc: "Bölgeyi izlemek için gizli kamera yerleştir." },
      ],
    },
  ];

  const getSavedAgentId = () => {
    try {
      const v = localStorage.getItem(AGENT_KEY);
      if (PLAYABLE_AGENTS.some((a) => a.id === v)) return v;
    } catch {}
    return "reyna";
  };

  const clickRealCollectionWeapon = (weaponId) => {
    // Open real openVaim Collection tab, then click the requested weapon tab inside .es-col-tabs
    const openColTab = () => {
      const tabs = Array.from(document.querySelectorAll(".hall-topnav .hall-tab"));
      const colTab = tabs.find((t) => /^(collection|koleksiyon)$/i.test((t.textContent || "").trim()));
      if (colTab) colTab.click();
    };
    openColTab();
    let tries = 25;
    const pickWeapon = () => {
      const btn = document.querySelector(`.es-col-tabs button[data-weapon="${weaponId}"]`);
      if (btn) {
        btn.click();
        injectCollectionBackButton();
        return;
      }
      if (--tries > 0) setTimeout(pickWeapon, 90);
    };
    setTimeout(pickWeapon, 90);
  };

  const injectCollectionBackButton = () => {
    const head = document.querySelector(".es-col .es-col-head");
    if (!head || head.querySelector(".mz-col-back-btn")) return;
    const back = document.createElement("button");
    back.type = "button";
    back.className = "mz-col-back-btn";
    back.textContent = "← MENZİL ENVANTER'E DÖN";
    back.addEventListener("click", () => window.__menzilInventory?.open());
    head.prepend(back);
  };

  // =========================================================
  // 1. BUILD MENZİL ENVANTER SCREEN
  // =========================================================
  let invEl = null;
  let invCat = "all";
  let invSubTab = "weapons";

  const renderInvGrid = () => {
    if (!invEl) return;
    const grid = invEl.querySelector("[data-mz-inv-grid]");
    if (!grid) return;

    if (invSubTab === "sprays") {
      grid.innerHTML = SPRAYS_CATALOG.map(
        (sp) => `
          <div class="mz-weapon-card" style="cursor:default">
            <div class="mz-weapon-img-box"><img src="${sp.img}" alt="${sp.name}" loading="lazy"></div>
            <div class="mz-weapon-foot">
              <div><span class="mz-weapon-name">${sp.name}</span><span class="mz-weapon-sub">${sp.desc}</span></div>
              <span class="mz-diamond" aria-hidden="true"></span>
            </div>
          </div>
        `
      ).join("");
      return;
    }

    const filtered = invCat === "all" ? WEAPON_CATALOG : WEAPON_CATALOG.filter((w) => w.cat === invCat);
    grid.innerHTML = filtered
      .map((w) => {
        let eqLabel = "Varsayılan";
        try {
          const saved = localStorage.getItem(w.key);
          if (saved && saved !== "default" && saved !== "default-vandal") {
            eqLabel = saved.replace(/-/g, " ");
          }
        } catch {}
        return `
          <button type="button" class="mz-weapon-card" data-mz-weapon="${w.id}">
            <div class="mz-weapon-img-box"><img src="${w.fallbackImg}" alt="${w.name}" loading="lazy"></div>
            <div class="mz-weapon-foot">
              <div>
                <span class="mz-weapon-name">${w.name}</span>
                <span class="mz-weapon-sub">${w.count} kaplama · ${eqLabel}</span>
              </div>
              <span class="mz-diamond" aria-hidden="true"></span>
            </div>
          </button>
        `;
      })
      .join("");
  };

  const buildInventory = () => {
    if (document.getElementById("menzil-inventory")) return;
    const stats = getLocalStats();
    invEl = document.createElement("div");
    invEl.id = "menzil-inventory";
    invEl.className = "mz-screen";
    invEl.setAttribute("role", "dialog");
    invEl.setAttribute("aria-label", "MENZİL Envanter");

    invEl.innerHTML = `
      <header class="mz-inv-nav">
        <button type="button" class="mz-inv-brand" data-mz-inv-nav="home" title="MENZİL Ana Menü">
          <span class="mz-slashes" aria-hidden="true"><i></i><i></i></span>
          <span class="mz-brand-name">MENZİL</span>
        </button>
        <nav class="mz-inv-center-tabs">
          <button type="button" class="mz-inv-center-tab" data-mz-inv-nav="play">OYNA</button>
          <button type="button" class="mz-inv-center-tab is-active" data-mz-inv-nav="inventory">ENVANTER</button>
          <button type="button" class="mz-inv-center-tab" data-mz-inv-nav="settings">AYARLAR</button>
        </nav>
        <div class="mz-top-right">
          <button type="button" class="mz-icon-btn" data-mz-inv-nav="history" title="Antrenman Geçmişi">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>
          </button>
          <div class="mz-stats-strip">
            <span class="mz-stat-item"><span class="mz-stat-badge">✓</span><span data-mz-inv-runs>${stats.runs}</span></span>
            <span class="mz-stat-item"><span class="mz-stat-badge">S</span><span>${stats.scenarios}</span></span>
            <span class="mz-stat-item"><span class="mz-stat-badge">◆</span><span data-mz-inv-best>${stats.best.toLocaleString("tr-TR")}</span></span>
          </div>
          <button type="button" class="mz-icon-btn" data-mz-inv-nav="settings" title="Ayarlar">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.85 1 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z"/></svg>
          </button>
        </div>
      </header>

      <div class="mz-inv-subbar">
        <div class="mz-inv-subtabs">
          <button type="button" class="mz-inv-subtab is-active" data-mz-subtab="weapons">SİLAHLAR</button>
          <button type="button" class="mz-inv-subtab" data-mz-subtab="sprays">SPREYLER</button>
          <button type="button" class="mz-inv-subtab" data-mz-subtab="buddies">ANAHTARLIKLAR</button>
        </div>
      </div>

      <div class="mz-inv-body">
        <aside class="mz-inv-cats">
          <button type="button" class="mz-inv-cat is-active" data-mz-cat="all">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/></svg>
            <span>TÜM SİLAHLAR</span>
          </button>
          <button type="button" class="mz-inv-cat" data-mz-cat="pistols">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 9h15l2 2-1 3h-6l-2 6H7l1.5-6H3V9Z"/></svg>
            <span>TABANCALAR</span>
          </button>
          <button type="button" class="mz-inv-cat" data-mz-cat="rifles">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 12h15l4-2v4l-4-1h-4l-1 4H9l1-4H5l-2 2-1-3Z"/></svg>
            <span>TÜFEKLER</span>
          </button>
          <button type="button" class="mz-inv-cat" data-mz-cat="snipers">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 13h20M10 9h5M12 9v4M6 13l-2 4h3l1-4"/></svg>
            <span>KESKİN NİŞANCI TÜFEKLERİ</span>
          </button>
          <button type="button" class="mz-inv-cat" data-mz-cat="melee">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M19 5 9 15l-4 4 1-5L16 4l3 1Z"/></svg>
            <span>YAKIN DÖVÜŞ SİLAHLARI</span>
          </button>
        </aside>

        <section class="mz-inv-grid-wrap">
          <div class="mz-inv-grid" data-mz-inv-grid></div>
        </section>

        <aside class="mz-inv-card">
          <div class="mz-inv-card-art">
            <span class="mz-inv-card-level" data-mz-inv-level>${stats.level}</span>
          </div>
          <div class="mz-inv-card-who">
            <b data-mz-inv-name></b>
            <span class="mz-status" style="justify-content:center;margin-top:4px"><i></i>Çevrimiçi</span>
          </div>
          <div class="mz-inv-card-stats">
            <h4>OYUNCU İSTATİSTİKLERİ</h4>
            <div class="mz-inv-stat-row"><span>Toplam Antrenman</span><strong data-mz-inv-runs2>${stats.runs}</strong></div>
            <div class="mz-inv-stat-row"><span>Hazır Senaryo</span><strong>${stats.scenarios}</strong></div>
            <div class="mz-inv-stat-row"><span>En Yüksek Skor</span><strong data-mz-inv-best2>${stats.best.toLocaleString("tr-TR")}</strong></div>
          </div>
        </aside>
      </div>
    `;

    const closeInv = () => invEl.classList.remove("is-open");
    const openInv = () => {
      const s = getLocalStats();
      invEl.querySelector("[data-mz-inv-name]").textContent = getPlayerName();
      invEl.querySelector("[data-mz-inv-level]").textContent = String(s.level);
      invEl.querySelector("[data-mz-inv-runs]").textContent = String(s.runs);
      invEl.querySelector("[data-mz-inv-runs2]").textContent = String(s.runs);
      invEl.querySelector("[data-mz-inv-best]").textContent = s.best.toLocaleString("tr-TR");
      invEl.querySelector("[data-mz-inv-best2]").textContent = s.best.toLocaleString("tr-TR");
      invSubTab = "weapons";
      invEl.querySelectorAll("[data-mz-subtab]").forEach((b) => b.classList.toggle("is-active", b.dataset.mzSubtab === "weapons"));
      renderInvGrid();
      window.__menzilHome?.hide();
      invEl.classList.add("is-open");
    };

    invEl.addEventListener("click", (e) => {
      const navBtn = e.target.closest("[data-mz-inv-nav]");
      if (navBtn) {
        const dest = navBtn.dataset.mzInvNav;
        if (dest === "home") {
          closeInv();
          window.__menzilHome?.show();
        } else if (dest === "play") {
          closeInv();
          const tabs = Array.from(document.querySelectorAll(".hall-topnav .hall-tab"));
          tabs.find((t) => /valorant/i.test((t.textContent || "").trim()))?.click();
        } else if (dest === "settings") {
          closeInv();
          const tabs = Array.from(document.querySelectorAll(".hall-topnav .hall-tab"));
          tabs.find((t) => /^(settings|ayarlar)$/i.test((t.textContent || "").trim()))?.click();
        } else if (dest === "history") {
          closeInv();
          const tabs = Array.from(document.querySelectorAll(".hall-topnav .hall-tab"));
          tabs.find((t) => /history|geçmişi/i.test((t.textContent || "").trim()))?.click();
        }
        return;
      }

      const subBtn = e.target.closest("[data-mz-subtab]");
      if (subBtn) {
        const st = subBtn.dataset.mzSubtab;
        if (st === "buddies") {
          closeInv();
          clickRealCollectionWeapon("buddies");
          return;
        }
        invSubTab = st;
        invEl.querySelectorAll("[data-mz-subtab]").forEach((b) => b.classList.toggle("is-active", b === subBtn));
        renderInvGrid();
        return;
      }

      const catBtn = e.target.closest("[data-mz-cat]");
      if (catBtn) {
        invCat = catBtn.dataset.mzCat;
        invSubTab = "weapons";
        invEl.querySelectorAll("[data-mz-subtab]").forEach((b) => b.classList.toggle("is-active", b.dataset.mzSubtab === "weapons"));
        invEl.querySelectorAll("[data-mz-cat]").forEach((b) => b.classList.toggle("is-active", b === catBtn));
        renderInvGrid();
        return;
      }

      const wBtn = e.target.closest("[data-mz-weapon]");
      if (wBtn) {
        const wid = wBtn.dataset.mzWeapon;
        closeInv();
        clickRealCollectionWeapon(wid);
      }
    });

    document.body.appendChild(invEl);
    window.__menzilInventory = { open: openInv, close: closeInv };
  };

  // =========================================================
  // 2. BUILD MENZİL KARAKTER SEÇİMİ SCREEN (Pre-Match)
  // =========================================================
  let agEl = null;
  let selectedAgentId = getSavedAgentId();
  let timerHandle = 0;
  let secondsLeft = 25;
  let pendingStartButton = null;
  let bypassNextStart = false;

  const paintAgentSelect = () => {
    if (!agEl) return;
    const agent = PLAYABLE_AGENTS.find((a) => a.id === selectedAgentId) || PLAYABLE_AGENTS[0];
    const artImg = agEl.querySelector("[data-mz-ag-art]");
    if (artImg) artImg.src = agent.art;
    agEl.querySelector("[data-mz-ag-role]").textContent = agent.role;
    agEl.querySelector("[data-mz-ag-name]").textContent = agent.name;
    agEl.querySelector("[data-mz-ag-desc]").textContent = agent.desc;

    agEl.querySelector("[data-mz-ag-keys]").innerHTML = agent.abilities
      .map((ab) => `<div class="mz-ag-key-pill"><span>${ab.key}</span><small>${ab.name}</small></div>`)
      .join("");

    agEl.querySelector("[data-mz-ag-abilities]").innerHTML = agent.abilities
      .map((ab) => `<div class="mz-ag-ability"><kbd>${ab.key}</kbd><div><strong>${ab.name}</strong><p>${ab.desc}</p></div></div>`)
      .join("");

    const meFace = agEl.querySelector("[data-mz-me-face]");
    if (meFace) meFace.src = agent.face;
    const meState = agEl.querySelector("[data-mz-me-state]");
    if (meState) meState.textContent = `${agent.name} · Seçim Yapıyor...`;

    agEl.querySelectorAll("[data-mz-ag-pick]").forEach((btn) => {
      btn.classList.toggle("is-selected", btn.dataset.mzAgPick === agent.id);
    });
  };

  const closeAgentSelect = () => {
    clearInterval(timerHandle);
    timerHandle = 0;
    if (agEl) agEl.classList.remove("is-open");
  };

  const lockInAndLaunch = () => {
    try { localStorage.setItem(AGENT_KEY, selectedAgentId); } catch {}
    closeAgentSelect();
    if (pendingStartButton && document.contains(pendingStartButton)) {
      const btn = pendingStartButton;
      pendingStartButton = null;
      bypassNextStart = true;
      btn.click();
      setTimeout(() => { bypassNextStart = false; }, 400);
    }
  };

  const detectCurrentMapLabel = () => {
    const activeMap = document.querySelector(".es-ml-map.is-on, .al-wk-map.is-on, .hall-map.is-active");
    const activeDrill = document.querySelector(".es-ml-card.is-on strong, .al-wk-card.is-on h3, .al-wk-detail h2");
    const m = (activeMap?.textContent || "").replace(/\d+/g, "").trim();
    const d = (activeDrill?.textContent || "").trim();
    if (m && d) return `${m} | ${d.slice(0, 26)}`;
    if (m) return `${m} | ANTRENMAN`;
    return "MENZİL | ANTRENMAN";
  };

  const openAgentSelect = (startButton) => {
    if (!agEl) buildAgentSelect();
    pendingStartButton = startButton;
    selectedAgentId = getSavedAgentId();
    agEl.querySelector("[data-mz-me-name]").textContent = getPlayerName();
    agEl.querySelector("[data-mz-ag-map]").textContent = detectCurrentMapLabel();
    paintAgentSelect();

    clearInterval(timerHandle);
    secondsLeft = 25;
    const timerEl = agEl.querySelector("[data-mz-ag-timer]");
    timerEl.textContent = "0:25";
    agEl.classList.add("is-open");

    timerHandle = setInterval(() => {
      secondsLeft -= 1;
      timerEl.textContent = `0:${String(Math.max(0, secondsLeft)).padStart(2, "0")}`;
      if (secondsLeft <= 0) {
        lockInAndLaunch();
      }
    }, 1000);
  };

  const buildAgentSelect = () => {
    if (document.getElementById("menzil-agent-select")) return;
    agEl = document.createElement("div");
    agEl.id = "menzil-agent-select";
    agEl.className = "mz-screen";
    agEl.setAttribute("role", "dialog");
    agEl.setAttribute("aria-label", "MENZİL Karakter Seçimi");

    const stripHtml = PLAYABLE_AGENTS.map(
      (a) => `<button type="button" class="mz-ag-pick" data-mz-ag-pick="${a.id}" title="${a.name}"><img src="${a.face}" alt="${a.name}"><span>${a.name}</span></button>`
    ).join("");

    agEl.innerHTML = `
      <div class="mz-ag-bg-art"><img data-mz-ag-art src="/images/agent-art/reyna.webp" alt=""></div>

      <header class="mz-ag-top">
        <button type="button" class="mz-inv-brand" data-mz-ag-cancel title="Lobiye Dön">
          <span class="mz-slashes" aria-hidden="true"><i></i><i></i></span>
          <span class="mz-brand-name">MENZİL</span>
        </button>
        <div class="mz-ag-timer-box">
          <small>KARAKTER SEÇİMİ</small>
          <strong data-mz-ag-timer>0:25</strong>
        </div>
        <div class="mz-ag-map-tag" data-mz-ag-map>MENZİL | ANTRENMAN</div>
      </header>

      <main class="mz-ag-mid">
        <aside class="mz-ag-squad">
          <div class="mz-ag-slot is-me">
            <img data-mz-me-face src="/local/loading/faces/reyna.png" alt="">
            <div class="mz-ag-slot-info">
              <b data-mz-me-name>Oyuncu</b>
              <span data-mz-me-state>Seçim Yapıyor...</span>
            </div>
          </div>
          <div class="mz-ag-slot">
            <img src="/local/loading/faces/jett.png" alt="Jett">
            <div class="mz-ag-slot-info"><b>Jett Bot</b><span>Antrenman Hedefi</span></div>
          </div>
          <div class="mz-ag-slot">
            <img src="/local/loading/faces/neon.png" alt="Neon">
            <div class="mz-ag-slot-info"><b>Neon Bot</b><span>Antrenman Hedefi</span></div>
          </div>
          <div class="mz-ag-slot">
            <img src="/local/loading/faces/chamber.png" alt="Chamber">
            <div class="mz-ag-slot-info"><b>Chamber Bot</b><span>Antrenman Hedefi</span></div>
          </div>
        </aside>

        <section class="mz-ag-info">
          <span class="mz-ag-role" data-mz-ag-role>DÜELLOCU</span>
          <h2 class="mz-ag-name" data-mz-ag-name>REYNA</h2>
          <div class="mz-ag-keys" data-mz-ag-keys></div>
          <p class="mz-ag-desc" data-mz-ag-desc></p>
          <div class="mz-ag-abilities-title">YETENEKLER</div>
          <div class="mz-ag-abilities" data-mz-ag-abilities></div>
        </section>
      </main>

      <footer class="mz-ag-bottom">
        <button type="button" class="mz-ag-cancel" data-mz-ag-cancel>← LOBİYE DÖN</button>
        <div class="mz-ag-strip">${stripHtml}</div>
        <button type="button" class="mz-ag-lock" data-mz-ag-lock>✓ ONAYLA</button>
      </footer>
    `;

    agEl.addEventListener("click", (e) => {
      const pick = e.target.closest("[data-mz-ag-pick]");
      if (pick) {
        selectedAgentId = pick.dataset.mzAgPick;
        paintAgentSelect();
        return;
      }
      if (e.target.closest("[data-mz-ag-lock]")) {
        lockInAndLaunch();
        return;
      }
      if (e.target.closest("[data-mz-ag-cancel]")) {
        pendingStartButton = null;
        closeAgentSelect();
      }
    });

    document.body.appendChild(agEl);
    window.__menzilAgentSelect = { open: openAgentSelect, close: closeAgentSelect };
  };

  // Intercept "Antrenmanı başlat" / "Start training" button in lobby to show Karakter Seçimi first
  document.addEventListener(
    "click",
    (e) => {
      if (bypassNextStart) return;
      if (document.body.classList.contains("al-training-active")) return;
      const btn = e.target.closest("button");
      if (!btn || btn.closest("#menzil-home, #menzil-inventory, #menzil-agent-select")) return;
      const text = (btn.textContent || "").trim();
      const inTopNav = !!btn.closest(".hall-topnav, .es-bar, [role='tablist']");
      const isStart =
        btn.classList.contains("es-ml-go") ||
        /^(start training|antrenmanı başlat)$/i.test(text) ||
        (!inTopNav && /^(play|oyna)$/i.test(text));
      if (!isStart) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      openAgentSelect(btn);
    },
    true
  );

  // Protect Turkish UI strings from translator
  window.__aimLang?.protect?.(
    "SİLAHLAR", "SPREYLER", "ANAHTARLIKLAR", "TÜM SİLAHLAR", "TABANCALAR", "TÜFEKLER",
    "KESKİN NİŞANCI TÜFEKLERİ", "YAKIN DÖVÜŞ SİLAHLARI", "OYUNCU İSTATİSTİKLERİ",
    "KARAKTER SEÇİMİ", "DÜELLOCU", "GÖZCÜ", "YETENEKLER", "ONAYLA", "LOBİYE DÖN"
  );

  const boot = () => {
    buildInventory();
    buildAgentSelect();
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot, { once: true });
  } else {
    boot();
  }
})();
