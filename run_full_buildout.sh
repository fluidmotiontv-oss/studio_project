#!/usr/bin/env bash
set -euo pipefail

cd "$HOME/studio_project"

echo "=== 1. Running 27-Agent Roster & RepoMan Checkpoint ==="
if [ -f "$HOME/unified-studio/agents/agent_runner.py" ]; then
  python3 "$HOME/unified-studio/agents/agent_runner.py" || true
fi

BACKUP_DIR="${TMPDIR:-$HOME/.tmp}/full-buildout-backup-$(date +%s)"
mkdir -p "$BACKUP_DIR"
for f in "$HOME/studio_project/index.html" "$HOME/index.html" "$HOME/webgl.html"; do
  [ -f "$f" ] && cp "$f" "$BACKUP_DIR/$(basename "$f")"
done
echo "Backed up current files to: $BACKUP_DIR"

echo "=== 2. Building Multi-Zone Storefront (Welcome / Viva La Resolution, Beachfront, Bodyboard & Surf Shops, 3D Mall) ==="
cat << 'HTML' > "$HOME/studio_project/index.html"
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <title>Fluid Motion TV | FlowTouch 3D Beachfront &amp; Dragon 9</title>
  <style>
    :root {
      --bg: #040913;
      --panel: rgba(8, 19, 36, 0.88);
      --border: rgba(56, 189, 248, 0.35);
      --accent: #38bdf8;
      --gold: #f59e0b;
      --text: #e2e8f0;
      --muted: #94a3b8;
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      background: radial-gradient(circle at top, #0b1f3a 0%, var(--bg) 65%);
      color: var(--text);
      font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      line-height: 1.5;
      min-height: 100vh;
      padding-bottom: 48px;
    }
    header {
      position: sticky;
      top: 0;
      z-index: 20;
      background: rgba(4, 9, 19, 0.92);
      backdrop-filter: blur(10px);
      border-bottom: 1px solid var(--border);
      padding: 12px 16px;
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
      align-items: center;
      justify-content: space-between;
    }
    .brand { font-weight: 800; letter-spacing: 0.04em; color: var(--accent); }
    .sub { font-size: 12px; color: var(--muted); }
    nav.zones { display: flex; flex-wrap: wrap; gap: 6px; }
    nav.zones button, .btn {
      cursor: pointer;
      background: rgba(14, 116, 144, 0.3);
      color: var(--text);
      border: 1px solid var(--border);
      border-radius: 8px;
      padding: 6px 11px;
      font-size: 12px;
      font-weight: 600;
      text-decoration: none;
    }
    nav.zones button.active, .btn.gold {
      background: rgba(245, 158, 11, 0.22);
      border-color: var(--gold);
      color: #fde68a;
    }
    main { max-width: 1120px; margin: 0 auto; padding: 20px 16px; display: grid; gap: 18px; }
    .card {
      background: var(--panel);
      border: 1px solid var(--border);
      border-radius: 14px;
      padding: 18px;
    }
    h1 { font-size: 24px; margin-bottom: 6px; }
    h2 { font-size: 18px; color: var(--accent); margin-bottom: 10px; }
    .grid-2 { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 14px; }
    .grid-3 { display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 12px; }
    .tile {
      background: rgba(15, 23, 42, 0.72);
      border: 1px solid rgba(148, 163, 184, 0.22);
      border-radius: 10px;
      padding: 12px;
    }
    .tier { color: var(--gold); font-weight: 700; font-size: 14px; }
    label { display: block; font-size: 12px; color: var(--muted); margin-bottom: 4px; }
    select, input {
      width: 100%;
      padding: 8px 10px;
      border-radius: 8px;
      border: 1px solid var(--border);
      background: #061021;
      color: var(--text);
      margin-bottom: 10px;
    }
    #kombucha-toast {
      display: none;
      position: fixed;
      bottom: 16px;
      left: 16px;
      z-index: 40;
      background: #082f49;
      border: 1px solid var(--gold);
      color: #fef08a;
      padding: 10px 14px;
      border-radius: 10px;
      font-size: 12px;
      font-weight: 700;
    }
    .hidden { display: none; }
  </style>
</head>
<body>
  <header>
    <div>
      <div class="brand" data-en="FLUID MOTION TV · WEST COAST, NEW ZEALAND (TAURANGANUI)" data-jp="フルイド・モーションTV · ニュージーランド西海岸（タウランガヌイ）">FLUID MOTION TV · WEST COAST, NEW ZEALAND (TAURANGANUI)</div>
      <div class="sub" data-en="26x54m Dragon 9 Synchronise Time · 432Hz / 528Hz · Zero Tracking" data-jp="26×54分 ドラゴン9 同期時間 · 432Hz / 528Hz · トラッキングなし">26x54m Dragon 9 Synchronise Time · 432Hz / 528Hz · Zero Tracking</div>
    </div>
    <nav class="zones" id="zoneNav">
      <button type="button" data-zone="welcome" class="active" data-en="1. Welcome &amp; Viva La Resolution" data-jp="1. ウェルカム＆ビバ・ラ・レゾリューション">1. Welcome &amp; Viva La Resolution</button>
      <button type="button" data-zone="beachfront" data-en="2. Beachfront" data-jp="2. ビーチフロント">2. Beachfront</button>
      <button type="button" data-zone="bodyboard" data-en="3. Honolulu Bodyboard Shop" data-jp="3. ホノルル・ボディボードショップ">3. Honolulu Bodyboard Shop</button>
      <button type="button" data-zone="surfboard" data-en="4. Surfboard Shop" data-jp="4. サーフボードショップ">4. Surfboard Shop</button>
      <button type="button" data-zone="mall" data-en="5. 3D Beachfront Mall" data-jp="5. 3Dビーチフロントモール">5. 3D Beachfront Mall</button>
    </nav>
    <div style="display:flex;gap:8px;align-items:center;">
      <button type="button" class="btn" id="langBtn">EN / 日本語</button>
      <a class="btn gold" href="webgl.html" data-en="Launch 3D Engine" data-jp="3Dエンジン起動">Launch 3D Engine</a>
    </div>
  </header>

  <main>
    <section class="card zone-panel" id="zone-welcome">
      <h1 data-en="Welcome — Viva La Resolution" data-jp="ウェルカム — ビバ・ラ・レゾリューション">Welcome — Viva La Resolution</h1>
      <p class="sub" style="margin-bottom:14px;" data-en="Enter the sovereign West Coast, New Zealand beachfront world — built for independent creators, 432Hz harmonic flow, and local-first media." data-jp="ニュージーランド西海岸の独立クリエイターと432Hzハーモニック・ローカルファースト体験へようこそ。">Enter the sovereign West Coast, New Zealand beachfront world — built for independent creators, 432Hz harmonic flow, and local-first media.</p>
      <div class="grid-2">
        <div class="tile">
          <h2 data-en="Direct Local Audio Streams" data-jp="ローカル音声ストリーム">Direct Local Audio Streams</h2>
          <p class="sub" style="margin-bottom:8px;">Raw Power — Raw Proof (35% default) &amp; Dawn Mix</p>
          <audio id="rawPowerAudio" controls preload="none" style="width:100%;margin-bottom:8px;" src="audio/raw-power.mp3"></audio>
          <audio id="dawnAudio" controls preload="none" style="width:100%;" src="audio/dawn1music.mp3"></audio>
        </div>
        <div class="tile">
          <h2 data-en="Dragon 9 Live Clock Readout" data-jp="ドラゴン9 同期クロック">Dragon 9 Live Clock Readout</h2>
          <p id="d9ClockDisplay" class="tier" style="font-size:18px;margin:8px 0;">Calculating 26x54m cycle...</p>
          <p class="sub">Twin 18m Apex windows: 11:51–12:09 &amp; 23:51–00:09.</p>
        </div>
      </div>
    </section>

    <section class="card zone-panel hidden" id="zone-beachfront">
      <h2 data-en="Tauranganui Beachfront Horizon" data-jp="タウランガヌイ・ビーチフロント">Tauranganui Beachfront Horizon</h2>
      <p class="sub" style="margin-bottom:12px;" data-en="West Coast, New Zealand swell lines, tide rhythm, and direct entry into the 3D spatial engine." data-jp="ニュージーランド西海岸のうねりと3D空間エンジンへのゲートウェイ。">West Coast, New Zealand swell lines, tide rhythm, and direct entry into the 3D spatial engine.</p>
      <div class="grid-3">
        <div class="tile"><strong>Swell &amp; Drop-Knee Lineup</strong><p class="sub">West Coast bar &amp; beach break sessions tuned to 432Hz.</p></div>
        <div class="tile"><strong>27-Agent Creative Roster</strong><p class="sub">Papa, Grandma, Nina, RepoMan, Aria, Blaze, Cipher &amp; Dash.</p></div>
        <div class="tile"><strong>Spatial WebGL Viewer</strong><p class="sub"><a href="webgl.html" style="color:var(--accent);">Open webgl.html &rarr;</a></p></div>
      </div>
    </section>

    <section class="card zone-panel hidden" id="zone-bodyboard">
      <h2 data-en="Honolulu Bodyboard Shop &amp; Biometric Shaper Matcher" data-jp="ホノルル・ボディボードショップ＆シェイパー適合">Honolulu Bodyboard Shop &amp; Biometric Shaper Matcher</h2>
      <p class="sub" style="margin-bottom:14px;" data-en="Featuring Jacob Romero's shop, Science Bodyboards (Mike Stewart), Hubboards (Jeff Hubbard), NMD (Nick Meseritz Designs), Dolphin bodyboards from Japan, and APB. Biometric rider-to-shaper matching concept credited to Jesa." data-jp="ジェイコブ・ロメロのショップ、Science（マイク・スチュワート）、Hubboards（ジェフ・ハバード）、NMD、日本のDolphin、APBを網羅。ライダー適合コンセプトはJesaにクレジット。">Featuring Jacob Romero's shop, Science Bodyboards (Mike Stewart), Hubboards (Jeff Hubbard), NMD (Nick Meseritz Designs), Dolphin bodyboards from Japan, and APB. Biometric rider-to-shaper matching concept credited to Jesa.</p>
      <div class="grid-2">
        <div class="tile">
          <h2 style="font-size:15px;">Featured Bodyboard Lines</h2>
          <ul style="padding-left:18px;font-size:13px;display:grid;gap:6px;">
            <li><strong>Jacob Romero Hawaii Shop</strong> — Honolulu showcase &amp; custom prone/DK lines</li>
            <li><strong>Science Bodyboards (Mike Stewart)</strong> — High-speed hollow &amp; reef templates</li>
            <li><strong>Hubboards (Jeff Hubbard)</strong> — All-around &amp; aerial progression shapes</li>
            <li><strong>NMD (Nick Meseritz Designs)</strong> — Precision drop-knee &amp; pocket control</li>
            <li><strong>Dolphin Bodyboards (Japan)</strong> — Japanese craftsmanship &amp; coastal shapes</li>
            <li><strong>APB (Association of Professional Bodyboarding)</strong> — Tour archive &amp; performance specs</li>
          </ul>
        </div>
        <div class="tile">
          <h2 style="font-size:15px;">Biometric Rider-to-Shaper Matcher (Concept Credit: Jesa)</h2>
          <label for="riderStance">Riding Stance</label>
          <select id="riderStance">
            <option value="dropknee">Drop-Knee (DK)</option>
            <option value="prone">Prone / Barrel Hunter</option>
            <option value="hybrid">Prone + DK Hybrid</option>
          </select>
          <label for="riderHeight">Rider Height (cm)</label>
          <input id="riderHeight" type="number" value="178" min="130" max="220" />
          <label for="wavePower">Wave Power</label>
          <select id="wavePower">
            <option value="punchy">Punchy Hollow / Beach &amp; Reef</option>
            <option value="cruisy">Long Wall / Rolling Swell</option>
          </select>
          <button type="button" class="btn gold" id="matchShaperBtn">Calculate Shaper &amp; Board Match</button>
          <p id="shaperResult" style="margin-top:10px;font-size:13px;color:#fde68a;"></p>
        </div>
      </div>
    </section>

    <section class="card zone-panel hidden" id="zone-surfboard">
      <h2 data-en="Surfboard Shop" data-jp="サーフボードショップ">Surfboard Shop</h2>
      <p class="sub" style="margin-bottom:12px;" data-en="West Coast twin-fin, performance thruster, and long-glide hulls paired with biometric wave-energy profiles." data-jp="西海岸のツインフィン・パフォーマンス＆クルーズボード。">West Coast twin-fin, performance thruster, and long-glide hulls paired with biometric wave-energy profiles.</p>
      <div class="grid-3">
        <div class="tile"><strong>Tauranganui Twin-Keel</strong><p class="sub">Fast down-the-line trim for hollow West Coast banks.</p></div>
        <div class="tile"><strong>Dragon 9 Performance Short</strong><p class="sub">Responsive rocker and rail release for steep sections.</p></div>
        <div class="tile"><strong>9'2&quot; Sunset Glide</strong><p class="sub">Early wave entry and smooth noseride stability.</p></div>
      </div>
    </section>

    <section class="card zone-panel hidden" id="zone-mall">
      <h2 data-en="3D Beachfront Mall — Holographic Pedestals" data-jp="3Dビーチフロントモール — ホログラム台座">3D Beachfront Mall — Holographic Pedestals</h2>
      <p class="sub" style="margin-bottom:14px;" data-en="Ebooks &amp; software packages by Dr. Agonine (Distinguished Thoughts) and Fluid Motion TV in harmonic tiers ($3 to $5,400) routed to fluidmotion.tv@gmail.com." data-jp="Dr. Agonine（Distinguished Thoughts）およびFluid Motion TVのデジタル作品・ソフトウェア（$3〜$5,400、fluidmotion.tv@gmail.com）。">Ebooks &amp; software packages by Dr. Agonine (Distinguished Thoughts) and Fluid Motion TV in harmonic tiers ($3 to $5,400) routed to fluidmotion.tv@gmail.com.</p>
      <div class="grid-3">
        <div class="tile">
          <div class="tier">$3 · Tier 3</div>
          <strong>Distinguished Thoughts Vol. I (Ebook)</strong>
          <p class="sub" style="margin:6px 0 10px;">Dr. Agonine field notes &amp; aphorisms.</p>
          <a class="btn" target="_blank" rel="noopener" href="https://www.paypal.com/cgi-bin/webscr?cmd=_xclick&business=fluidmotion.tv@gmail.com&item_name=Distinguished+Thoughts+Vol+1+Ebook&amount=3.00&currency_code=USD">PayPal $3</a>
        </div>
        <div class="tile">
          <div class="tier">$54 · Tier 54</div>
          <strong>Dragon 9 Chronos &amp; Harmonic Pack</strong>
          <p class="sub" style="margin:6px 0 10px;">26x54m clock &amp; 432Hz tuning toolkit.</p>
          <a class="btn" target="_blank" rel="noopener" href="https://www.paypal.com/cgi-bin/webscr?cmd=_xclick&business=fluidmotion.tv@gmail.com&item_name=Dragon+9+Chronos+Harmonic+Pack&amount=54.00&currency_code=USD">PayPal $54</a>
        </div>
        <div class="tile">
          <div class="tier">$540 · Tier 540</div>
          <strong>FlowTouch Spatial Studio Suite</strong>
          <p class="sub" style="margin:6px 0 10px;">3D beachfront &amp; biometric shaper bundle.</p>
          <a class="btn gold" target="_blank" rel="noopener" href="https://www.paypal.com/cgi-bin/webscr?cmd=_xclick&business=fluidmotion.tv@gmail.com&item_name=FlowTouch+Spatial+Studio+Suite&amount=540.00&currency_code=USD">PayPal $540</a>
        </div>
      </div>
    </section>
  </main>

  <div id="kombucha-toast" data-secret="432HZ-KOMBUCHA-DRAGON9">432HZ KOMBUCHA BREW UNLOCKED // DRAGON 9</div>

  <script>
    const rawAudio = document.getElementById("rawPowerAudio");
    if (rawAudio) rawAudio.volume = 0.35;

    const buttons = document.querySelectorAll("#zoneNav button");
    const panels = document.querySelectorAll(".zone-panel");
    buttons.forEach((btn) => {
      btn.addEventListener("click", () => {
        buttons.forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        const target = btn.dataset.zone;
        panels.forEach((p) => p.classList.toggle("hidden", p.id !== "zone-" + target));
      });
    });

    let lang = "en";
    document.getElementById("langBtn").addEventListener("click", () => {
      lang = lang === "en" ? "jp" : "en";
      document.querySelectorAll("[data-en]").forEach((el) => {
        if (el.dataset[lang]) el.textContent = el.dataset[lang];
      });
    });

    document.getElementById("matchShaperBtn").addEventListener("click", () => {
      const stance = document.getElementById("riderStance").value;
      const height = Number(document.getElementById("riderHeight").value) || 178;
      const power = document.getElementById("wavePower").value;
      const lenIn = Math.round((height * 0.235) * 10) / 10;
      let rec = "Science Bodyboards (Mike Stewart) prone template";
      if (stance === "dropknee") rec = "NMD (Nick Meseritz Designs) & Dolphin Japan DK profile";
      else if (stance === "hybrid") rec = "Hubboards (Jeff Hubbard) or Jacob Romero Hawaii Shop hybrid";
      if (power === "cruisy") rec += " with relaxed flex for long rolling walls";
      document.getElementById("shaperResult").textContent =
        `Target length ~${lenIn}" · Match: ${rec} (Concept credit: Jesa).`;
    });

    function tickD9() {
      const now = new Date();
      const mins = now.getHours() * 60 + now.getMinutes() + now.getSeconds() / 60;
      const slot = 1440 / 26;
      const h = Math.floor(mins / slot) + 1;
      const m = Math.floor(((mins % slot) / slot) * 54);
      document.getElementById("d9ClockDisplay").textContent =
        `Dragon 9 Hour ${String(h).padStart(2, "0")} · ${String(m).padStart(2, "0")}' / 54' (432Hz)`;
    }
    tickD9();
    setInterval(tickD9, 1000);

    let brandClicks = 0;
    document.querySelector(".brand").addEventListener("click", () => {
      brandClicks += 1;
      if (brandClicks >= 5) {
        document.getElementById("kombucha-toast").style.display = "block";
      }
    });
  </script>
</body>
</html>
HTML

cp "$HOME/studio_project/index.html" "$HOME/index.html"

if [ ! -f "$HOME/webgl.html" ]; then
cat << 'HTML' > "$HOME/webgl.html"
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <title>Fluid Motion TV | FlowTouch 3D Spatial Engine</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body { width: 100%; height: 100%; overflow: hidden; background: #040913; color: #e2e8f0; font-family: system-ui, sans-serif; }
    canvas { position: fixed; inset: 0; width: 100%; height: 100%; }
    .bar { position: fixed; top: 12px; left: 12px; right: 12px; display: flex; justify-content: space-between; align-items: center; gap: 10px; z-index: 10; }
    .box { background: rgba(8, 19, 36, 0.85); border: 1px solid rgba(56, 189, 248, 0.35); border-radius: 10px; padding: 8px 12px; font-size: 13px; }
    a.btn { color: #fde68a; background: rgba(245, 158, 11, 0.2); border: 1px solid #f59e0b; padding: 6px 10px; border-radius: 8px; text-decoration: none; font-weight: 700; font-size: 12px; }
  </style>
</head>
<body>
  <canvas id="c"></canvas>
  <div class="bar">
    <div class="box"><strong>FlowTouch 3D</strong> — West Coast, NZ · 432Hz</div>
    <a class="btn" href="index.html">Back to Storefront</a>
  </div>
  <script>
    const c = document.getElementById("c"), ctx = c.getContext("2d");
    let yaw = 0, pitch = 0.25, down = false, lx = 0, ly = 0;
    c.addEventListener("pointerdown", e => { down = true; lx = e.clientX; ly = e.clientY; });
    window.addEventListener("pointerup", () => down = false);
    window.addEventListener("pointermove", e => {
      if (!down) return;
      yaw += (e.clientX - lx) * 0.008;
      pitch = Math.max(-1, Math.min(1, pitch + (e.clientY - ly) * 0.008));
      lx = e.clientX; ly = e.clientY;
    });
    function resize() { c.width = innerWidth; c.height = innerHeight; }
    addEventListener("resize", resize); resize();
    function frame(t) {
      requestAnimationFrame(frame);
      const s = (t || 0) * 0.001;
      ctx.fillStyle = "#040913"; ctx.fillRect(0, 0, c.width, c.height);
      const cx = c.width / 2 + Math.sin(yaw) * 35;
      const cy = c.height / 2 + Math.sin(pitch) * 35;
      const r = Math.min(cx, cy) * 0.42;
      ctx.strokeStyle = "#38bdf8"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(cx, cy, r + Math.sin(s * 2) * 8, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = "#f59e0b";
      ctx.beginPath(); ctx.ellipse(cx, cy, r * 1.4, r * 0.5, s * 0.25, 0, Math.PI * 2); ctx.stroke();
    }
    requestAnimationFrame(frame);
  </script>
</body>
</html>
HTML
fi

echo "=== 3. Committing and Pushing to origin/main in fluidmotiontv-site (~) ==="
cd "$HOME"
git add index.html webgl.html
if git diff --cached --quiet; then
  echo "No staged changes in ~."
else
  git commit -m "Build multi-zone FlowTouch storefront (Welcome, Beachfront, Honolulu Bodyboard & Surf Shops, 3D Mall)"
fi
git pull --rebase origin main
git push origin main

echo "=== 4. Live Check ==="
curl -sI "https://fluidmotiontv.site/?t=$(date +%s)" | grep -iE "HTTP/|etag|last-modified|age" || true
echo "ALL DONE."
