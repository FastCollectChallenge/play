// New Year Machine (côté client) : affiche seulement, le serveur décide
(function () {
  // chances de la roue selon la mise (MÊME fonction dans newyear.js et newyear-machine.js)
  // en moyenne la roue rend 95 % de la mise, et chaque pomme plus chère que la mise garde une chance de jackpot
  function wheelOdds(pool, bet) { // pool = [[pomme, valeur], ...]
    const RTP = .95, JACKPOT = .2, SIGMA = .35, FLOOR = .03;
    const big = pool.filter(x => x[1] > bet).length;
    const jack = pool.map(x => x[1] > bet ? JACKPOT * bet / (big * x[1]) : 0), pj = jack.reduce((a, b) => a + b, 0);
    const small = pool.length - big; // les pommes <= mise se partagent FLOOR : aucune n'a une chance quasi nulle
  const low = pool.map(x => x[1] > bet ? 0 : FLOOR / small);
  const main = c => {
      const w = pool.map(x => Math.exp(-Math.pow(Math.log10(x[1]) - c, 2) / (2 * SIGMA * SIGMA))), sum = w.reduce((a, b) => a + b, 0);
      return w.map((v, k) => v / sum * (1 - pj - (small ? FLOOR : 0)) + low[k]);
    };
    let lo = -3, hi = 12;
    for (let i = 0; i < 50; i++) {
      const c = (lo + hi) / 2, ev = main(c).reduce((s, p, k) => s + p * pool[k][1], 0) + (big ? JACKPOT * bet : 0);
      if (ev < RTP * bet) lo = c; else hi = c;
    }
    const m = main(lo);
    return pool.map((x, i) => ({ type: x[0], p: m[i] + jack[i] }));
  }

  const css = document.createElement("style");
  css.textContent = `#ny-ov{position:fixed;inset:0;z-index:2100;display:none;color:#fff}
#ny-box{position:fixed;left:5vw;width:90vw;top:max(5vh,40px);height:calc(95vh - max(5vh,40px));display:flex;flex-direction:column;gap:1.2vh;padding:min(30px,3vh) min(30px,3vw);box-sizing:border-box;border-radius:24px;background:rgba(10,13,20,.80);border:1px solid rgba(255,255,255,.10);backdrop-filter:blur(24px) saturate(140%);box-shadow:0 30px 80px rgba(0,0,0,.6)}
#ny-box>.screen-header{margin-bottom:0}
#ny-info{text-align:center;font-size:14px;font-weight:600;color:#a5b4fc;min-height:36px}
#ny-box>*{flex:none}#ny-box>#ny-grid{flex:1 1 0;min-height:0;overflow:hidden;position:relative}
#ny-in{position:absolute;left:0;top:0;width:100%;transform-origin:0 0;display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:10px;align-content:start}
.ny-card{background:linear-gradient(145deg,rgba(255,255,255,.07),rgba(255,255,255,.02));border:1px solid rgba(255,255,255,.10);border-radius:20px;transition:border-color .2s,transform .2s;padding:10px;display:flex;flex-direction:column;align-items:center;gap:5px;font-size:12px;text-align:center}
.ny-card:hover{border-color:rgba(124,92,255,.6);transform:translateY(-3px)}
.ny-card img{width:48px;height:48px;object-fit:contain}
.ny-b{border:0;border-radius:10px;padding:8px 14px;background:#7c5cff;color:#fff;font-weight:700;cursor:pointer}
.ny-b:disabled{opacity:.4;cursor:not-allowed}
#ny-tabs{display:flex;gap:10px;justify-content:center;flex-wrap:wrap}#ny-gift{align-self:center}
.ny-wide{grid-column:1/-1;display:flex;flex-direction:column;align-items:center;gap:10px}
#ny-grid>#ny-boxtab{position:absolute;inset:0;display:flex;gap:16px;align-items:center;justify-content:center;overflow:hidden}
#ny-left{flex:none;display:flex;flex-direction:column;align-items:center;gap:8px;padding-top:8px}
#ny-wheel-wrap{position:relative;flex:none;aspect-ratio:1/1}#ny-wheel{position:absolute;left:0;top:0;width:100%;height:100%;border-radius:50%}
#ny-legend{position:relative;overflow:hidden;align-self:stretch;flex:1 1 0;min-width:0;min-height:0}
#ny-legend>div{position:absolute;left:0;top:0;width:100%;transform-origin:0 0;display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:6px 16px}
#ny-pin{position:absolute;top:-6px;left:50%;margin-left:-11px;border-left:11px solid transparent;border-right:11px solid transparent;border-top:24px solid #fff;z-index:2}
.ny-odd{display:flex;align-items:center;gap:8px;font-size:12px}.ny-odd i{width:12px;height:12px;border-radius:3px}.ny-odd img{width:22px;height:22px;object-fit:contain}.ny-odd b{margin-left:auto}
#ny-bet{width:180px;padding:8px 10px;border-radius:10px;border:1px solid rgba(255,255,255,.10);background:rgba(255,255,255,.06);color:#fff;font-weight:700;text-align:center}
#ny-bet:focus{outline:none;border-color:#7c5cff;box-shadow:0 0 0 3px rgba(124,92,255,.25)}
#ny-win{font-size:12px;color:#4ADE80;text-align:center;max-width:260px;min-height:16px}
#ny-count{position:fixed;top:6px;left:50%;transform:translateX(-50%);z-index:9600;pointer-events:none;white-space:nowrap;padding:6px 12px;border-radius:12px;background:rgba(61,59,95,.85);border:1px solid rgba(255,255,255,.12);box-shadow:0 6px 18px rgba(0,0,0,.35);backdrop-filter:blur(10px);color:#fff;font-size:11px;font-weight:600;line-height:1;font-variant-numeric:tabular-nums}
#cm-timer{padding-top:44px}#cm-lcol{padding-top:86px}#cm-recipes{top:86px}
#ny-pop{position:fixed;inset:0;z-index:9700;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.5);backdrop-filter:blur(6px)}
#ny-pop>div{display:flex;flex-direction:column;align-items:center;gap:14px;min-width:280px;max-width:90vw;max-height:90vh;overflow:auto;box-sizing:border-box;padding:28px 36px;border-radius:20px;background:rgba(17,22,35,.94);border:1px solid rgba(255,255,255,.10);box-shadow:0 30px 80px rgba(0,0,0,.6);color:#fff;font-size:16px;font-weight:800;text-align:center}
.ny-pop-list{display:flex;flex-wrap:wrap;gap:16px;justify-content:center}
.ny-pop-item{display:flex;flex-direction:column;align-items:center;gap:6px;font-size:12px}
.ny-pop-item img{width:110px;height:110px;object-fit:contain}
.ny-pop-list.many img{width:64px;height:64px}`;
  document.head.appendChild(css);

  const ov = document.createElement("div"); ov.id = "ny-ov";
  ov.innerHTML = `<div id="ny-box"><div class="screen-header"><div class="money-badge">$ <span id="ny-money">0</span></div><h2 class="inv-title-text">NEW YEAR MACHINE</h2><button class="close-screen-btn" id="ny-x">Close ✖</button></div>
<div id="ny-info">Loading...</div><div id="ny-tabs"></div><button class="ny-b" id="ny-gift" disabled>Free hourly gift</button><div id="ny-grid"></div></div>`;
  document.body.appendChild(ov);
  const $ = id => document.getElementById(id);
  let S = null, offset = 0, loading = false, tab = "shop", spinning = false, angle = 0, bet = "1000";
  const COLORS = { dark: "#3b2a4d", cheezy: "#ffc93c", sand: "#e6c98a", amethyst: "#9b59b6", ice: "#a5f2f3", sapphire: "#0f52ba", rainbow: "#ff66cc", canneloni: "#e4572e",
    red: "#e74c3c", green: "#2ecc71", golden: "#f1c40f", diamond: "#74e0ff", candy: "#ff8fc7", lava: "#e8590c", galaxy: "#5b3fd1",
    cotton: "#ffc2e2", chocolate: "#7b4a2b", pastel: "#b8e8c8", redstone: "#c0392b", glass: "#cfefff", ruby: "#e0115f",
    skull: "#d9d9d9", poisoned: "#7bd94a", frostfire: "#5fd4ff", elixir: "#c06bff", corrupted: "#8a1c4a", ghost: "#e8f4ff", pumpkini: "#ff8a1f", sun: "#ffd23f", moony: "#bfc1c2", bloodmoon: "#8b0000" };
  const pct = p => (p * 100 >= 0.01 ? (p * 100).toFixed(2) : (p * 100).toPrecision(2)) + "%";
  const TABS = { shop: "Shop", offer: "Hourly offer", box: "Lucky Wheel", recycle: "Recycle" };
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
  const appleImg = t => { const i = new Image(); i.src = IMG_FRUITS[t]; return i; };
  const say = msg => showAdvancedMsg(msg, "top", { color: "white" });
  function button(text, click, disabled) { const b = el("button", "ny-b", text); b.disabled = !!disabled; b.onclick = click; return b; }

  // les tranches ont une taille minimale pour que chaque pomme reste visible ; les vraies chances sont listées dessous
  function slices(odds) {
    const min = Math.min(10, 240 / odds.length), rest = 360 - min * odds.length;
    let a = 0;
    return odds.map(o => { const size = min + rest * o.p, s = { type: o.type, from: a, to: a + size }; a += size; return s; });
  }
  const ICONS = {};
  // pop-up "You got ..." pour une ou plusieurs pommes
  function popupGot(types) {
    if (!types.length) return;
    const box = el("div"), inner = el("div"), list = el("div", "ny-pop-list" + (types.length > 2 ? " many" : ""));
    const name = APPLE_NAMES[types[0]];
    const title = types.length > 1 ? "You got " + types.length + " apples"
      : "You got " + (types[0] === "eleventh" ? "the " : /^[AEIOU]/.test(name) ? "an " : "a ") + name;
    types.forEach(t => {
      const item = el("div", "ny-pop-item"), rar = appleRarity(t);
      item.appendChild(appleImg(t));
      if (types.length > 1) item.appendChild(el("span", "", APPLE_NAMES[t]));
      if (rar) item.appendChild(el("span", rar.cls, rar.name));
      list.appendChild(item);
    });
    const ok = el("button", "confirm-btn yes", "OK");
    ok.onclick = () => box.remove();
    box.id = "ny-pop";
    inner.append(list, el("div", "", title), ok);
    box.appendChild(inner); document.body.appendChild(box);
  }
  // pomme obtenue + 11th Update Apple si le serveur la signale, dans un seul pop-up
  const withBonus = (types, first) => first && !types.includes("eleventh") ? [...types, "eleventh"] : types;
  function drawWheel(cv, list) {
    const g = cv.getContext("2d"), R = 200, rad = d => (d - 90) * Math.PI / 180;
    g.clearRect(0, 0, 400, 400);
    const icons = [];
    list.forEach(s => {
      g.beginPath(); g.moveTo(R, R); g.arc(R, R, 196, rad(s.from), rad(s.to)); g.closePath();
      g.fillStyle = COLORS[s.type] || "#888"; g.fill(); g.strokeStyle = "#0a0d14"; g.lineWidth = 2; g.stroke();
      icons.push([s.type, rad((s.from + s.to) / 2)]);
    });
    const version = cv.version = (cv.version || 0) + 1; // ignore les images d'un ancien dessin (mise modifiée)
    icons.forEach(([t, m], i) => {
      const im = ICONS[t] || (ICONS[t] = appleImg(t)), r = i % 2 ? 140 : 172;
      const paint = () => { if (cv.version !== version) return; g.fillStyle = "rgba(0,0,0,.45)"; const x = R + Math.cos(m) * r, y = R + Math.sin(m) * r; g.beginPath(); g.arc(x, y, 13, 0, 7); g.fill(); g.drawImage(im, x - 11, y - 11, 22, 22); };
      if (im.complete && im.naturalWidth) paint(); else im.addEventListener("load", paint, { once: true });
    });
  }

  function renderBox(grid) {
    const wrap = el("div"), left = el("div"), legend = el("div"), rows = el("div"), holder = el("div"), pin = el("div"), cv = el("canvas");
    const input = el("input"), win = el("div");
    holder.id = "ny-wheel-wrap"; pin.id = "ny-pin"; cv.id = "ny-wheel"; cv.width = cv.height = 400;
    cv.style.transform = `rotate(${angle}deg)`; holder.append(pin, cv);
    input.id = "ny-bet"; input.type = "number"; input.min = S.box.min; input.max = S.box.max; input.step = 1;
    input.placeholder = "Your bet ($)"; input.value = bet; input.disabled = spinning;
    win.id = "ny-win";
    const valid = () => { const n = Number(bet); return Number.isInteger(n) && n >= S.box.min && n <= S.box.max; };
    let list = [];
    const spin = button("Spin", () => {
      if (!valid() || spinning) return;
      const amount = Number(bet);
      showCustomConfirm(`Spin the wheel for $${fmtNum(amount)}?`, ok => {
        if (!ok || spinning) return;
        update(); // la roue affichée correspond à la mise confirmée
        spinning = true; spin.disabled = input.disabled = true;
        window.FC.act("/ny/box", { bet: amount }).then(r => {
          const s = list.find(x => x.type === r.result), stop = s.from + (s.to - s.from) * (.2 + Math.random() * .6);
          angle += 1800 + ((360 - stop - angle % 360) + 360) % 360;
          cv.style.transition = "transform 4s cubic-bezier(.15,.7,.1,1)"; cv.style.transform = `rotate(${angle}deg)`;
          setTimeout(() => { spinning = false; render(r.ny); popupGot(withBonus([r.result], r.first)); }, 4200);
        }).catch(() => { spinning = false; load(); });
      });
    });
    function update() {
      const ok = valid(), n = ok ? Number(bet) : S.box.min, odds = wheelOdds(S.box.pool, n);
      list = slices(odds); drawWheel(cv, list);
      spin.disabled = !ok || spinning;
      const price = Object.fromEntries(S.box.pool);
      win.textContent = ok ? "Chance to get $" + fmtNum(n) + " or more: " + pct(odds.reduce((a, o) => a + (price[o.type] >= n ? o.p : 0), 0))
        : "Enter a bet from $" + fmtNum(S.box.min) + " to $" + fmtNum(S.box.max);
      rows.textContent = "";
      [...odds].reverse().forEach(o => {
        const row = el("div", "ny-odd"), dot = el("i"); dot.style.background = COLORS[o.type] || "#888";
        row.append(dot, appleImg(o.type), el("span", "", APPLE_NAMES[o.type]), el("b", "", ok ? pct(o.p) : "-")); rows.appendChild(row);
      });
    }
    input.oninput = () => { bet = input.value; update(); fit(); };
    wrap.id = "ny-boxtab"; left.id = "ny-left"; legend.id = "ny-legend";
    left.append(holder, input, spin, win); legend.appendChild(rows); wrap.append(left, legend);
    grid.appendChild(wrap);
    update();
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
    const size = Math.max(80, Math.floor(Math.min(H * (tall ? .6 : 1) - (tall ? 130 : 150), W * (tall ? .95 : .5))));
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
    wrap.appendChild(card(o.type, ["This hour only", "Shop price $" + fmtNum(o.old)], button(o.bought ? "Already bought" : "$" + fmtNum(o.price), () => showCustomConfirm(`Buy 1 ${APPLE_NAMES[o.type]} for $${fmtNum(o.price)}?`, ok => {
      if (ok) window.FC.act("/ny/offer", { h: S.h }).then(r => { render(r.ny); if (r.first) popupGot(["eleventh"]); }).catch(load);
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
          render(r.ny); if (r.result) popupGot([r.result]); else say("Recycling failed");
        }).catch(load);
      }))));
    });
  }
  function showMoney() { const a = accounts[currentAccountName]; if (a) $("ny-money").textContent = fmtNum(a.money); }
  function draw() {
    showMoney();
    const tabs = $("ny-tabs"); tabs.innerHTML = "";
    Object.entries(TABS).forEach(([k, label]) => {
      const b = button(label, () => { if (spinning) return; tab = k; draw(); }); b.className = "tab-btn" + (k === tab ? " active" : ""); tabs.appendChild(b);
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
        if (ok) window.FC.act("/ny/buy", { type: it.type, qty: 1, h: s.h }).then(r => { render(r.ny); if (r.first) popupGot(["eleventh"]); }).catch(load);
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
      render(r.ny);
      popupGot(r.got);
    }).catch(load);
  };
  setInterval(() => {
    if (ov.style.display !== "flex" && ov.style.display !== "block") return;
    showMoney();
    if (!S) return;
    const left = Math.max(0, Math.ceil((S.next - Date.now() - offset) / 1000));
    $("ny-info").innerHTML = `New stock in <b>${fmtTime(left)}</b><br><span class="rainbow-text">${S.event}</span>`;
    if (!left && !spinning) load();
  }, 1000);

  /* ---------- countdown 2027, toujours visible, à l'heure du serveur ---------- */
  const count = el("div"); count.id = "ny-count"; document.body.appendChild(count);
  let base = null, syncing = false, lastTry = 0; // base = heure serveur - performance.now() (insensible à l'horloge du PC)
  function syncTime() {
    if (syncing || !window.FC) return;
    syncing = true; lastTry = performance.now();
    window.FC.api("/time").then(j => { if (j && j.now) base = j.now - (lastTry + performance.now()) / 2; })
      .catch(() => {}).then(() => { syncing = false; });
  }
  function tickCount() {
    if (performance.now() - lastTry > (base === null ? 5000 : 300000)) syncTime();
    const now = base !== null ? base + performance.now() : window.FC ? window.FC.srvNow() : Date.now();
    const left = Math.ceil((Date.UTC(2027, 0, 1) - now) / 1000), two = n => String(n).padStart(2, "0");
    const d = Math.floor(left / 86400);
    count.textContent = left <= 0 ? "HAPPY NEW YEAR 2027!"
      : "2027 in " + (d ? d + "d " : "") + two(Math.floor(left / 3600) % 24) + ":" + two(Math.floor(left / 60) % 60) + ":" + two(left % 60) + " (UTC)";
  }
  tickCount(); setInterval(tickCount, 250);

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
  const open = document.createElement("button"); open.className = "side-btn"; open.style.cssText = "color:#fff;font-weight:800;font-size:16px"; open.textContent = "2027";
  const openMachine = () => { hidePrompt(); ov.style.display = "flex"; load(); };
  open.onclick = openMachine;
  const close = () => ov.style.display = "none";

  /* ---------- la machine dans le jeu, à gauche de la Craft Machine ---------- */
  const map = new Image(); map.id = "ny-map"; map.src = "GUI/new%20years%20machine.png"; map.alt = ""; map.draggable = false;
  const prompt = document.createElement("div"); prompt.id = "ny-prompt";
  prompt.innerHTML = "<b>E</b><span>Enter the New Year Machine</span>";
  const style = document.createElement("style");
  style.textContent = `#ny-map{position:fixed;z-index:-1;pointer-events:none;display:none;transition:filter .2s,transform .2s}
#ny-map.hot{filter:drop-shadow(0 0 14px #7c5cff) drop-shadow(0 0 4px #fff);transform:scale(1.06)}
#ny-prompt{position:fixed;z-index:31;display:none;align-items:center;gap:10px;padding:8px 12px 8px 8px;background:rgba(12,16,26,.85);border:1px solid rgba(124,92,255,.6);border-radius:12px;color:#fff;font-size:9px;white-space:nowrap;cursor:pointer}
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
