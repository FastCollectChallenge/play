// New Year Machine (côté client) : affiche seulement, le serveur décide
(function () {
  const css = document.createElement("style");
  css.textContent = `#ny-ov{position:fixed;inset:0;z-index:2100;background:rgba(0,0,0,.55);backdrop-filter:blur(6px);display:none;align-items:center;justify-content:center;color:#fff}
#ny-box{position:fixed;top:5vh;left:5vw;width:90vw;height:90vh;display:flex;flex-direction:column;gap:1.2vh;padding:min(30px,3vh) min(30px,3vw);box-sizing:border-box;border-radius:24px;background:linear-gradient(160deg,#1b1240,#0a0d14);border:2px solid #ffd23f;box-shadow:0 0 60px rgba(255,210,63,.35)}
#ny-head{display:flex;justify-content:space-between;align-items:center;font-size:22px;font-weight:800;color:#ffd23f}
#ny-info{text-align:center;font-size:14px;min-height:36px}
#ny-box>*{flex:none}#ny-box>#ny-grid{flex:1 1 0;min-height:0;overflow:hidden;position:relative}
#ny-in{position:absolute;left:0;top:0;width:100%;transform-origin:0 0;display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:10px;align-content:start}
.ny-card{background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.12);border-radius:16px;padding:10px;display:flex;flex-direction:column;align-items:center;gap:5px;font-size:12px;text-align:center}
.ny-card img{width:48px;height:48px;object-fit:contain}
.ny-b{border:0;border-radius:10px;padding:8px 14px;background:#7c5cff;color:#fff;font-weight:700;cursor:pointer}
.ny-b:disabled{opacity:.4;cursor:not-allowed}
#ny-tabs{display:flex;gap:8px;justify-content:center;flex-wrap:wrap}.ny-tab{background:rgba(255,255,255,.1)}.ny-tab.on{background:#e0a800}
.ny-wide{grid-column:1/-1;display:flex;flex-direction:column;align-items:center;gap:10px}
#ny-grid>#ny-boxtab{position:absolute;inset:0;display:flex;gap:16px;align-items:center;justify-content:center;overflow:hidden}
#ny-left{flex:none;display:flex;flex-direction:column;align-items:center;gap:10px}
#ny-wheel-wrap{position:relative;flex:none;aspect-ratio:1/1}#ny-wheel{position:absolute;left:0;top:0;width:100%;height:100%;border-radius:50%}
#ny-legend{position:relative;overflow:hidden;align-self:stretch;flex:1 1 0;min-width:0;min-height:0}
#ny-legend>div{position:absolute;left:0;top:0;width:100%;transform-origin:0 0;display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:6px 16px}
#ny-pin{position:absolute;top:-6px;left:50%;margin-left:-11px;border-left:11px solid transparent;border-right:11px solid transparent;border-top:24px solid #fff;z-index:2}
.ny-odd{display:flex;align-items:center;gap:8px;font-size:12px}.ny-odd i{width:12px;height:12px;border-radius:3px}.ny-odd img{width:22px;height:22px;object-fit:contain}.ny-odd b{margin-left:auto}`;
  document.head.appendChild(css);

  const ov = document.createElement("div"); ov.id = "ny-ov";
  ov.innerHTML = `<div id="ny-box"><div id="ny-head"><span>New Year Machine</span><button class="ny-b" id="ny-x">Close</button></div>
<div id="ny-info">Loading...</div><div id="ny-tabs"></div><button class="ny-b" id="ny-gift" style="background:#e0a800" disabled>Free hourly gift</button><div id="ny-grid"></div></div>`;
  document.body.appendChild(ov);
  const $ = id => document.getElementById(id);
  let S = null, offset = 0, loading = false, tab = "shop", spinning = false, angle = 0;
  const COLORS = { dark: "#3b2a4d", cheezy: "#ffc93c", sand: "#e6c98a", amethyst: "#9b59b6", ice: "#a5f2f3", sapphire: "#0f52ba", rainbow: "#ff66cc", canneloni: "#e4572e",
    skull: "#d9d9d9", poisoned: "#7bd94a", frostfire: "#5fd4ff", elixir: "#c06bff", corrupted: "#8a1c4a", ghost: "#e8f4ff", pumpkini: "#ff8a1f", sun: "#ffd23f", moony: "#bfc1c2", bloodmoon: "#8b0000" };
  const pct = p => (p * 100 >= 0.01 ? (p * 100).toFixed(2) : (p * 100).toPrecision(2)) + "%";
  const TABS = { shop: "Shop", offer: "Hourly offer", box: "Mystery Box", recycle: "Recycle" };
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
  const appleImg = t => { const i = new Image(); i.src = IMG_FRUITS[t]; return i; };
  const say = (msg, good) => showAdvancedMsg(msg, "top", good ? { isRainbow: true } : { color: "white" });
  function button(text, click, disabled) { const b = el("button", "ny-b", text); b.disabled = !!disabled; b.onclick = click; return b; }

  // les tranches ont une taille minimale pour que chaque pomme reste visible ; les vraies chances sont listées dessous
  function slices(odds) {
    const min = Math.min(10, 240 / odds.length), rest = 360 - min * odds.length;
    let a = 0;
    return odds.map(o => { const size = min + rest * o.p, s = { type: o.type, from: a, to: a + size }; a += size; return s; });
  }
  function drawWheel(cv, list) {
    const g = cv.getContext("2d"), R = 200, rad = d => (d - 90) * Math.PI / 180;
    g.clearRect(0, 0, 400, 400);
    const icons = [];
    list.forEach(s => {
      g.beginPath(); g.moveTo(R, R); g.arc(R, R, 196, rad(s.from), rad(s.to)); g.closePath();
      g.fillStyle = COLORS[s.type] || "#888"; g.fill(); g.strokeStyle = "#0a0d14"; g.lineWidth = 2; g.stroke();
      icons.push([s.type, rad((s.from + s.to) / 2)]);
    });
    icons.forEach(([t, m], i) => {
      const im = appleImg(t), r = i % 2 ? 140 : 172;
      const paint = () => { g.fillStyle = "rgba(0,0,0,.45)"; const x = R + Math.cos(m) * r, y = R + Math.sin(m) * r; g.beginPath(); g.arc(x, y, 15, 0, 7); g.fill(); g.drawImage(im, x - 13, y - 13, 26, 26); };
      if (im.complete && im.naturalWidth) paint(); else im.onload = paint;
    });
  }

  function renderBox(grid) {
    const wrap = el("div"), left = el("div"), legend = el("div"), rows = el("div"), holder = el("div"), pin = el("div"), cv = el("canvas");
    holder.id = "ny-wheel-wrap"; pin.id = "ny-pin"; cv.id = "ny-wheel"; cv.width = cv.height = 400;
    cv.style.transform = `rotate(${angle}deg)`;
    const list = slices(S.box.odds); drawWheel(cv, list); holder.append(pin, cv);
    const spin = button("Open for $" + fmtNum(S.box.price), () => showCustomConfirm(`Open a Mystery Box for $${fmtNum(S.box.price)}?`, ok => {
      if (!ok || spinning) return;
      spinning = true; spin.disabled = true;
      window.FC.act("/ny/box", { price: S.box.price }).then(r => {
        const s = list.find(x => x.type === r.result), stop = s.from + (s.to - s.from) * (.2 + Math.random() * .6);
        angle += 1800 + ((360 - stop - angle % 360) + 360) % 360;
        cv.style.transition = "transform 4s cubic-bezier(.15,.7,.1,1)"; cv.style.transform = `rotate(${angle}deg)`;
        setTimeout(() => { spinning = false; say("You got a " + APPLE_NAMES[r.result] + "!", true); render(r.ny); }, 4200);
      }).catch(() => { spinning = false; load(); });
    }));
    wrap.id = "ny-boxtab"; left.id = "ny-left"; legend.id = "ny-legend";
    left.append(holder, spin); legend.appendChild(rows); wrap.append(left, legend);
    S.box.odds.forEach(o => {
      const row = el("div", "ny-odd"), dot = el("i"); dot.style.background = COLORS[o.type] || "#888";
      row.append(dot, appleImg(o.type), el("span", "", APPLE_NAMES[o.type]), el("b", "", pct(o.p))); rows.appendChild(row);
    });
    grid.appendChild(wrap);
  }
  // réduit un bloc jusqu'à ce qu'il tienne en hauteur (jamais de scroll)
  function shrink(node, height) {
    let z = 1;
    for (;;) {
      node.style.width = (100 / z) + "%"; node.style.transform = `scale(${z})`;
      if (node.offsetHeight * z <= height || z <= .2) break;
      z -= .02;
    }
  }
  function fit() {
    if (ov.style.display !== "flex") return;
    const area = $("ny-grid"), inner = $("ny-in"), wrap = $("ny-boxtab");
    if (inner) shrink(inner, area.clientHeight);
    if (!wrap) return;
    const tall = area.clientHeight > area.clientWidth, W = area.clientWidth, H = area.clientHeight;
    wrap.style.flexDirection = tall ? "column" : "row";
    const size = Math.max(80, Math.floor(Math.min(H * (tall ? .6 : 1) - 60, W * (tall ? .95 : .5))));
    const holder = $("ny-wheel-wrap"); holder.style.width = holder.style.height = size + "px";
    const legend = $("ny-legend");
    legend.style.alignSelf = "stretch"; legend.style.width = "";
    shrink(legend.firstChild, legend.clientHeight);
  }
  window.addEventListener("resize", fit);
  function card(type, lines, btn) {
    const c = el("div", "ny-card"); c.append(appleImg(type), el("b", "", APPLE_NAMES[type]));
    const rar = appleRarity(type); if (rar) c.appendChild(el("span", rar.cls, rar.name));
    lines.forEach(l => c.appendChild(el("span", "", l))); c.appendChild(btn); return c;
  }
  function renderOffer(grid) {
    const o = S.offer, wrap = el("div", "ny-wide");
    wrap.appendChild(card(o.type, ["-50% this hour only", "Was $" + fmtNum(o.old)], button(o.bought ? "Already bought" : "$" + fmtNum(o.price), () => showCustomConfirm(`Buy 1 ${APPLE_NAMES[o.type]} for $${fmtNum(o.price)}?`, ok => {
      if (ok) window.FC.act("/ny/offer", { h: S.h }).then(r => render(r.ny)).catch(load);
    }), o.bought)));
    grid.appendChild(wrap);
  }
  function renderRecycle(grid) {
    const a = accounts[currentAccountName], n = S.recycle.n;
    const types = Object.keys(S.recycle.chances).filter(t => (a[APPLE_FIELDS[t]] || 0) >= n);
    if (!types.length) { grid.appendChild(el("div", "ny-wide", `You need ${n} identical apples (Common to Godly).`)); return; }
    types.forEach(t => {
      const chance = S.recycle.chances[t];
      grid.appendChild(card(t, ["You have " + fmtNum(a[APPLE_FIELDS[t]]), "Chance: " + pct(chance)], button("Recycle " + n, () => showCustomConfirm(`Recycle ${n} ${APPLE_NAMES[t]}? Chance of a higher rarity: ${pct(chance)}. If it fails, they are lost.`, ok => {
        if (ok) window.FC.act("/ny/recycle", { type: t }).then(r => {
          say(r.result ? "You got a " + APPLE_NAMES[r.result] + "!" : "Recycling failed", !!r.result); render(r.ny);
        }).catch(load);
      }))));
    });
  }
  function draw() {
    const tabs = $("ny-tabs"); tabs.innerHTML = "";
    Object.entries(TABS).forEach(([k, label]) => {
      const b = button(label, () => { if (spinning) return; tab = k; draw(); }); b.className = "ny-b ny-tab" + (k === tab ? " on" : ""); tabs.appendChild(b);
    });
    const area = $("ny-grid"); area.innerHTML = "";
    if (tab === "box") { renderBox(area); return fit(); }
    const grid = el("div"); grid.id = "ny-in"; area.appendChild(grid);
    if (tab === "offer") renderOffer(grid); else if (tab === "recycle") renderRecycle(grid); else renderShop(grid);
    fit();
  }

  function render(s) {
    S = s; offset = s.now - Date.now();
    $("ny-gift").disabled = s.gift;
    draw();
  }
  function renderShop(grid) {
    const s = S;
    [...s.items].sort((a, b) => a.price - b.price).forEach(it => {
      const rar = appleRarity(it.type), c = document.createElement("div"); c.className = "ny-card";
      c.innerHTML = `<img src="${IMG_FRUITS[it.type]}"><b>${APPLE_NAMES[it.type]}</b>${rar ? `<span class="${rar.cls}">${rar.name}</span>` : ""}<span>Stock: ${it.left}</span>`;
      const btn = document.createElement("button"); btn.className = "ny-b"; btn.textContent = "$" + fmtNum(it.price);
      btn.disabled = it.left < 1;
      btn.onclick = () => showCustomConfirm(`Buy 1 ${APPLE_NAMES[it.type]} for $${fmtNum(it.price)}?`, ok => {
        if (ok) window.FC.act("/ny/buy", { type: it.type, qty: 1, h: s.h }).then(r => render(r.ny)).catch(load);
      });
      c.appendChild(btn); grid.appendChild(c);
    });
  }
  async function load() {
    if (loading) return; loading = true;
    try { render(await window.FC.api("/ny")); } catch (e) { $("ny-info").textContent = "Server unavailable"; }
    loading = false;
  }
  $("ny-gift").onclick = () => {
    $("ny-gift").disabled = true;
    window.FC.act("/ny/gift", {}).then(r => {
      r.got.forEach(t => showAdvancedMsg("You got a " + APPLE_NAMES[t] + "!", "top", { isRainbow: true }));
      render(r.ny);
    }).catch(load);
  };
  setInterval(() => {
    if (ov.style.display === "none" || !S) return;
    const left = Math.max(0, Math.ceil((S.next - Date.now() - offset) / 1000));
    $("ny-info").innerHTML = `New stock in <b>${fmtTime(left)}</b><br><span class="rainbow-text">${S.event}</span>`;
    if (!left && !spinning) load();
  }, 1000);

  // affichage des prix du shop de potions pendant la sale (le serveur applique le vrai prix)
  function salePotions() {
    const now = window.FC ? window.FC.srvNow() : Date.now();
    const sale = now >= Date.UTC(2027, 0, 1) && now < Date.UTC(2027, 0, 2);
    let changed = false;
    SHOP_PRODUCTS.forEach(p => {
      if (p.base === undefined) p.base = p.price;
      const price = sale ? Math.floor(p.base * 7 / 10) : p.base;
      if (p.price !== price) { p.price = price; changed = true; }
    });
    if (changed && $("shop-screen").style.display === "flex") renderShopGrid();
  }
  salePotions(); setInterval(salePotions, 1000);
  const bar = $("side-buttons");
  const open = document.createElement("button"); open.className = "side-btn"; open.style.cssText = "color:#ffd23f;font-weight:800;font-size:16px"; open.textContent = "2027";
  const openMachine = () => { hidePrompt(); ov.style.display = "flex"; load(); };
  open.onclick = openMachine;
  const close = () => ov.style.display = "none";

  /* ---------- la machine dans le jeu, à gauche de la Craft Machine ---------- */
  const map = new Image(); map.id = "ny-map"; map.src = "GUI/new%20years%20machine.png"; map.alt = ""; map.draggable = false;
  const prompt = document.createElement("div"); prompt.id = "ny-prompt";
  prompt.innerHTML = "<b>E</b><span>Enter the New Year Machine</span>";
  const style = document.createElement("style");
  style.textContent = `#ny-map{position:fixed;z-index:-1;pointer-events:none;display:none;transition:filter .2s,transform .2s}
#ny-map.hot{filter:drop-shadow(0 0 14px #ffd23f) drop-shadow(0 0 4px #fff);transform:scale(1.06)}
#ny-prompt{position:fixed;z-index:31;display:none;align-items:center;gap:10px;padding:8px 12px 8px 8px;background:rgba(20,20,25,.85);border:2px solid #ffd23f;border-radius:12px;color:#fff;font-size:9px;white-space:nowrap;cursor:pointer}
#ny-prompt b{width:26px;height:26px;border-radius:8px;border:2px solid #fff;display:flex;align-items:center;justify-content:center;font-size:12px}`;
  document.head.appendChild(style);
  document.body.append(map, prompt);
  map.onerror = () => bar.appendChild(open); // image introuvable : bouton "2027" à la place
  let mx = -1, my = -1, shown = false, overPrompt = false;
  function hidePrompt() { shown = false; overPrompt = false; prompt.style.display = "none"; map.classList.remove("hot"); }
  const visible = id => { const e = $(id); return !!e && getComputedStyle(e).display !== "none"; };
  const blocked = () => ["ny-ov", "cm-dim", "cm-video", "cm-prompt", "inventory-screen", "shop-screen", "index-screen", "trade-screen", "trading-screen", "profile-page", "sell-modal", "custom-confirm-modal", "autosell-modal", "add-modal", "account-modal"].some(visible);
  function place() {
    const hud = $("hud-events"), active = gameActive && currentGameMode === "adventure" && bar.style.display !== "none";
    if (!active) { map.style.display = "none"; if (shown) hidePrompt(); return; }
    const H = Math.round(Math.max(64, Math.min(120, window.innerHeight * .18)));
    const craft = $("cm-map"), craftW = craft ? parseFloat(craft.style.width) || 0 : 0;
    const luckW = hud.children.length ? hud.offsetWidth + 20 : 0;
    const right = luckW + (craftW ? craftW + 36 : 20); // à gauche de la Craft Machine
    if (map.naturalWidth) {
      const W = Math.round(H * map.naturalWidth / map.naturalHeight);
      map.style.cssText = `display:block;width:${W}px;height:${H}px;left:${window.innerWidth - right - W}px;top:${window.innerHeight - H}px`;
    }
    const r = map.getBoundingClientRect();
    const hover = !!map.naturalWidth && mx >= r.left && mx <= r.right && my >= r.top && my <= r.bottom;
    if ((hover || overPrompt) && !blocked()) {
      shown = true; map.classList.add("hot"); prompt.style.display = "flex";
      prompt.style.left = Math.min(window.innerWidth - prompt.offsetWidth - 8, r.left + r.width / 2 - prompt.offsetWidth / 2) + "px";
      prompt.style.top = (r.top - prompt.offsetHeight - 4) + "px";
    } else if (shown) hidePrompt();
  }
  window.addEventListener("pointermove", e => { mx = e.clientX; my = e.clientY; place(); });
  prompt.addEventListener("pointerenter", () => { overPrompt = true; });
  prompt.addEventListener("pointerleave", () => { overPrompt = false; });
  prompt.addEventListener("pointerdown", e => { e.preventDefault(); openMachine(); });
  window.addEventListener("keydown", e => {
    if (e.key === "Escape" && ov.style.display === "flex") return close();
    if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || e.key.toLowerCase() !== "e") return;
    if (shown && !/^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement || {}).nodeName)) { e.preventDefault(); openMachine(); }
  });
  setInterval(place, 200);
  $("ny-x").onclick = close;
  new MutationObserver(() => { if (bar.style.display === "none") close(); }).observe(bar, { attributes: true, attributeFilter: ["style"] });
})();
