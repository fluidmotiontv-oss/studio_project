#!/usr/bin/env bash
set -euo pipefail

cd "$HOME"

echo "=== 1. Remaining lines of update_honolulu_surf_shop.sh, update_paypal_shop.sh & verify_shop_tiers.sh ==="
[ -f "$HOME/update_honolulu_surf_shop.sh" ] && tail -n +125 "$HOME/update_honolulu_surf_shop.sh" || true
for s in update_paypal_shop.sh verify_shop_tiers.sh; do
  echo "----- $s -----"
  [ -f "$HOME/$s" ] && cat "$HOME/$s" || echo "(missing: $s)"
done

BACKUP_DIR="${TMPDIR:-$HOME/.tmp}/shop-merge-backup-$(date +%s)"
mkdir -p "$BACKUP_DIR"
[ -f "$HOME/index.html" ] && cp "$HOME/index.html" "$BACKUP_DIR/root-index.html"
[ -f "$HOME/studio_project/index.html" ] && cp "$HOME/studio_project/index.html" "$BACKUP_DIR/studio-index.html"
echo "Backed up to: $BACKUP_DIR"

echo "=== 2. Writing Merged Multi-Zone Storefront + Honolulu Bodyboard/Surf/APB/Matcher ==="
cat << 'HTML' > "$HOME/studio_project/index.html"
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <title>Fluid Motion TV | FlowTouch 3D Beachfront &amp; Dragon 9</title>
  <style>
    :root {
      --bg: #040812;
      --panel: rgba(8, 14, 26, 0.88);
      --border: rgba(56, 189, 248, 0.35);
      --accent: #38bdf8;
      --gold: #f59e0b;
      --text: #f1f5f9;
      --muted: #94a3b8;
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      background: radial-gradient(circle at top, #0b1f3a 0%, var(--bg) 65%);
      color: var(--text);
      font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      line-height: 1.5;
      min-height: 100vh;
      padding-bottom: 56px;
    }
    header {
      position: sticky;
      top: 0;
      z-index: 20;
      background: rgba(4, 8, 18, 0.94);
      backdrop-filter: blur(12px);
      border-bottom: 1px solid var(--border);
      padding: 12px 16px;
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
      align-items: center;
      justify-content: space-between;
    }
    .brand { font-weight: 800; letter-spacing: 0.04em; color: var(--accent); font-size: 14px; }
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
    main { max-width: 1140px; margin: 0 auto; padding: 20px 16px; display: grid; gap: 18px; }
    .card {
      background: var(--panel);
      border: 1px solid var(--border);
      border-radius: 14px;
      padding: 18px;
    }
    h1 { font-size: 24px; margin-bottom: 6px; }
    h2 { font-size: 18px; color: var(--accent); margin-bottom: 10px; }
    .grid-2 { display: grid; grid-template-columns: repeat(auto-fit, minmax(270px, 1fr)); gap: 14px; }
    .grid-3 { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 12px; }
    .tile {
      background: rgba(15, 23, 42, 0.75);
      border: 1px solid rgba(148, 163, 184, 0.22);
      border-radius: 10px;
      padding: 14px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 8px;
    }
    .tier { color: var(--gold); font-weight: 800; font-size: 15px; }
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
      <div class="sub" data-en="26x54m Dragon 9 Synchronise Time · 432Hz / 528Hz · APB &amp; Honolulu Bodyboard Hub" data-jp="26×54分 ドラゴン9 同期時間 · 432Hz / 528Hz · ホノルル・ボディボードハブ">26x54m Dragon 9 Synchronise Time · 432Hz / 528Hz · APB &amp; Honolulu Bodyboard Hub</div>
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
      <p class="sub" style="margin-bottom:14px;" data-en="West Coast, New Zealand beachfront gateway — 432Hz harmonic flow, direct local MP3 streams, zero tracking, and multi-zone FlowTouch access." data-jp="ニュージーランド西海岸のビーチフロントゲートウェイ — 432Hzハーモニック、ローカルMP3、トラッキングなし。">West Coast, New Zealand beachfront gateway — 432Hz harmonic flow, direct local MP3 streams, zero tracking, and multi-zone FlowTouch access.</p>
      <div class="grid-2">
        <div class="tile">
          <div>
            <h2 data-en="Direct Local Audio Streams" data-jp="ローカル音声ストリーム">Direct Local Audio Streams</h2>
            <p class="sub" style="margin-bottom:8px;">Raw Power — Raw Proof (35% default) &amp; Dawn Mix</p>
            <audio id="rawPowerAudio" controls preload="none" style="width:100%;margin-bottom:8px;" src="audio/raw-power.mp3"></audio>
            <audio id="dawnAudio" controls preload="none" style="width:100%;" src="audio/dawn1music.mp3"></audio>
          </div>
        </div>
        <div class="tile">
          <div>
            <h2 data-en="Dragon 9 Live Clock Readout" data-jp="ドラゴン9 同期クロック">Dragon 9 Live Clock Readout</h2>
            <p id="d9ClockDisplay" class="tier" style="font-size:18px;margin:8px 0;">Calculating 26x54m cycle...</p>
            <p class="sub">Twin 18m Apex windows: 11:51–12:09 &amp; 23:51–00:09.</p>
          </div>
        </div>
      </div>
    </section>

    <section class="card zone-panel hidden" id="zone-beachfront">
      <h2 data-en="Tauranganui Beachfront Horizon" data-jp="タウランガヌイ・ビーチフロント">Tauranganui Beachfront Horizon</h2>
      <p class="sub" style="margin-bottom:12px;" data-en="West Coast, New Zealand swell lines, tide rhythm, and direct entry into the 3D spatial engine." data-jp="ニュージーランド西海岸のうねりと3D空間エンジンへのゲートウェイ。">West Coast, New Zealand swell lines, tide rhythm, and direct entry into the 3D spatial engine.</p>
      <div class="grid-3">
        <div class="tile"><div><strong>Swell &amp; Drop-Knee Lineup</strong><p class="sub">West Coast bar &amp; beach break sessions tuned to 432Hz.</p></div></div>
        <div class="tile"><div><strong>27-Agent Creative Roster</strong><p class="sub">Papa, Grandma, Nina, RepoMan, Aria, Blaze, Cipher &amp; Dash.</p></div></div>
        <div class="tile"><div><strong>Spatial WebGL Viewer</strong><p class="sub"><a href="webgl.html" style="color:var(--accent);">Open webgl.html &rarr;</a></p></div></div>
      </div>
    </section>

    <section class="card zone-panel hidden" id="zone-bodyboard">
      <h2 data-en="Honolulu Bodyboard Shop &amp; APB Biometric Shaper Matcher" data-jp="ホノルル・ボディボードショップ＆APBシェイパー適合">Honolulu Bodyboard Shop &amp; APB Biometric Shaper Matcher</h2>
      <p class="sub" style="margin-bottom:14px;" data-en="Supporting Mike Stewart, Jacob Romero, Hubboards (Jeff Hubbard), NMD (Nick Meseritz Designs), Dolphin bodyboards from Japan, and the Association for the Progression of Bodyboarding (APB). Biometric rider-to-shaper matching concept credited to Jesa." data-jp="マイク・スチュワート、ジェイコブ・ロメロ、Hubboards（ジェフ・ハバード）、NMD、日本のDolphin、APBをサポート。ライダー適合コンセプトはJesaにクレジット。">Supporting Mike Stewart, Jacob Romero, Hubboards (Jeff Hubbard), NMD (Nick Meseritz Designs), Dolphin bodyboards from Japan, and the Association for the Progression of Bodyboarding (APB). Biometric rider-to-shaper matching concept credited to Jesa.</p>

      <div class="grid-3" style="margin-bottom:16px;">
        <div class="tile">
          <div>
            <span class="sub">PRO MODEL</span>
            <h3>Science Mike 7-7 PP</h3>
            <p class="sub">Mike Stewart signature template for speed &amp; projection.</p>
            <div class="tier">$540</div>
          </div>
          <a class="btn gold" target="_blank" rel="noopener" href="https://www.paypal.com/cgi-bin/webscr?cmd=_xclick&business=fluidmotion.tv@gmail.com&item_name=Science+Mike+7-7+PP+Bodyboard&amount=540.00&currency_code=USD">Buy via PayPal ($540)</a>
        </div>
        <div class="tile">
          <div>
            <span class="sub">PRO MODEL</span>
            <h3>Hubboards Dubb Edition</h3>
            <p class="sub">Jeff Hubbard high-performance contours &amp; aerial pop.</p>
            <div class="tier">$270</div>
          </div>
          <a class="btn gold" target="_blank" rel="noopener" href="https://www.paypal.com/cgi-bin/webscr?cmd=_xclick&business=fluidmotion.tv@gmail.com&item_name=Hubboards+Dubb+Edition+Bodyboard&amount=270.00&currency_code=USD">Buy via PayPal ($270)</a>
        </div>
        <div class="tile">
          <div>
            <span class="sub">HAWAIIAN LEGACY</span>
            <h3>Jacob Romero Signature</h3>
            <p class="sub">Honolulu shop &amp; No. 6 bat-tail high-flyer line (with NMD &amp; Dolphin Japan).</p>
            <div class="tier">$270</div>
          </div>
          <a class="btn gold" target="_blank" rel="noopener" href="https://www.paypal.com/cgi-bin/webscr?cmd=_xclick&business=fluidmotion.tv@gmail.com&item_name=Jacob+Romero+Signature+Bodyboard&amount=270.00&currency_code=USD">Buy via PayPal ($270)</a>
        </div>
      </div>

      <div class="grid-2">
        <div class="tile">
          <div>
            <h2 style="font-size:15px;">APB &amp; Shaper Lineup</h2>
            <ul style="padding-left:18px;font-size:13px;display:grid;gap:6px;">
              <li><strong>Association for the Progression of Bodyboarding (APB)</strong> — Global tour &amp; progression</li>
              <li><strong>Science Bodyboards (Mike Stewart)</strong> — Hollow reef &amp; barrel templates</li>
              <li><strong>Hubboards (Jeff Hubbard)</strong> — Aerial &amp; high-performance shapes</li>
              <li><strong>Jacob Romero Hawaii Shop</strong> — Honolulu flagship &amp; signature shapes</li>
              <li><strong>NMD (Nick Meseritz Designs) &amp; Dolphin Bodyboards (Japan)</strong> — DK &amp; coastal craft</li>
            </ul>
          </div>
        </div>
        <div class="tile">
          <div>
            <h2 style="font-size:15px;">Biometric Rider-to-Shaper Matcher (Concept Credit: Jesa)</h2>
            <label for="riderHeight">Rider Height (cm)</label>
            <input id="riderHeight" type="number" value="178" min="130" max="220" />
            <label for="riderWeight">Rider Weight (kg)</label>
            <input id="riderWeight" type="number" value="75" min="35" max="150" />
            <label for="riderStyle">Primary Skill &amp; Wave Style</label>
            <select id="riderStyle">
              <option value="heavy">Heavy Slab / Pipeline Chargers (High Speed / Pro)</option>
              <option value="aerial">High-Flying Airs &amp; Recoil (Jacob Romero Style)</option>
              <option value="dropknee">Drop-Knee &amp; Carving Transitions</option>
              <option value="allround">All-Rounder / Everyday Progression</option>
            </select>
            <button type="button" class="btn gold" id="matchShaperBtn">Find Shaper Match &amp; Board Recommendation</button>
            <p id="matchResult" style="margin-top:10px;font-size:13px;color:#fde68a;"></p>
          </div>
        </div>
      </div>
    </section>

    <section class="card zone-panel hidden" id="zone-surfboard">
      <h2 data-en="Surfboard Shop" data-jp="サーフボードショップ">Surfboard Shop</h2>
      <p class="sub" style="margin-bottom:12px;" data-en="West Coast twin-fin, performance thruster, and long-glide hulls paired with biometric wave-energy profiles." data-jp="西海岸のツインフィン・パフォーマンス＆クルーズボード。">West Coast twin-fin, performance thruster, and long-glide hulls paired with biometric wave-energy profiles.</p>
      <div class="grid-3">
        <div class="tile"><div><strong>Tauranganui Twin-Keel</strong><p class="sub">Fast down-the-line trim for hollow West Coast banks.</p></div></div>
        <div class="tile"><div><strong>Dragon 9 Performance Short</strong><p class="sub">Responsive rocker and rail release for steep sections.</p></div></div>
        <div class="tile"><div><strong>9'2&quot; Sunset Glide</strong><p class="sub">Early wave entry and smooth noseride stability.</p></div></div>
      </div>
    </section>

    <section class="card zone-panel hidden" id="zone-mall">
      <h2 data-en="3D Beachfront Mall — Holographic Pedestals" data-jp="3Dビーチフロントモール — ホログラム台座">3D Beachfront Mall — Holographic Pedestals</h2>
      <p class="sub" style="margin-bottom:14px;" data-en="Ebooks &amp; software packages by Dr. Agonine (Distinguished Thoughts) and Fluid Motion TV in harmonic tiers ($3 to $5,400) routed to fluidmotion.tv@gmail.com." data-jp="Dr. Agonine（Distinguished Thoughts）およびFluid Motion TVのデジタル作品・ソフトウェア（$3〜$5,400、fluidmotion.tv@gmail.com）。">Ebooks &amp; software packages by Dr. Agonine (Distinguished Thoughts) and Fluid Motion TV in harmonic tiers ($3 to $5,400) routed to fluidmotion.tv@gmail.com.</p>
      <div class="grid-3">
        <div class="tile">
          <div>
            <div class="tier">$3 · Tier 3</div>
            <strong>Distinguished Thoughts Vol. I (Ebook)</strong>
            <p class="sub">Dr. Agonine field notes &amp; aphorisms.</p>
          </div>
          <a class="btn" target="_blank" rel="noopener" href="https://www.paypal.com/cgi-bin/webscr?cmd=_xclick&business=fluidmotion.tv@gmail.com&item_name=Distinguished+Thoughts+Vol+1+Ebook&amount=3.00&currency_code=USD">PayPal $3</a>
        </div>
        <div class="tile">
          <div>
            <div class="tier">$54 · Tier 54</div>
            <strong>Dragon 9 Chronos &amp; Harmonic Pack</strong>
            <p class="sub">26x54m clock &amp; 432Hz tuning toolkit.</p>
          </div>
          <a class="btn" target="_blank" rel="noopener" href="https://www.paypal.com/cgi-bin/webscr?cmd=_xclick&business=fluidmotion.tv@gmail.com&item_name=Dragon+9+Chronos+Harmonic+Pack&amount=54.00&currency_code=USD">PayPal $54</a>
        </div>
        <div class="tile">
          <div>
            <div class="tier">$540 · Tier 540</div>
            <strong>FlowTouch Spatial Studio Suite</strong>
            <p class="sub">3D beachfront &amp; biometric shaper bundle.</p>
          </div>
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
      const h = Number(document.getElementById("riderHeight").value);
      const w = Number(document.getElementById("riderWeight").value);
      const style = document.getElementById("riderStyle").value;
      const out = document.getElementById("matchResult");
      if (!h || !w) {
        out.textContent = "Please enter both height (cm) and weight (kg) for shaper matching.";
        return;
      }
      let board = 'Science Mike 7-7 PP 42"';
      let note = "Tuned for heavy water projection and speed (Mike Stewart / APB lineage).";
      if (style === "aerial") {
        board = 'Jacob Romero Signature No. 6 Bat Tail 41.5"';
        note = "Optimized for explosive airs, recoil, and pocket snaps (Hubboards / Jacob Romero).";
      } else if (style === "dropknee") {
        board = 'NMD / Dolphin Japan Drop-Knee Shape 42.5"';
        note = "Built for drop-knee stance balance and carving transitions.";
      } else if (style === "allround") {
        board = 'Hubboards Dubb Edition / All-Rounder 41.5"';
        note = "Versatile everyday progression across beach and reef breaks.";
      }
      const lenIn = Math.round((h * 0.235) * 10) / 10;
      out.textContent = `Match (${h}cm / ${w}kg · ~${lenIn}" target): ${board} — ${note} (Concept credit: Jesa).`;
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

echo "=== 3. Stashing Unstaged Changes, Rebasing & Pushing to origin/main ==="
git add index.html
git commit -m "Merge Honolulu bodyboard/APB/matcher details into multi-zone storefront" || true
git stash push -m "Auto-stash before rebase/push in merge_and_deploy_shops.sh" || true
git pull --rebase origin main
git push origin main

echo "=== 4. Live Check ==="
curl -sI "https://fluidmotiontv.site/?t=$(date +%s)" | grep -iE "HTTP/|etag|last-modified|age" || true
echo "DONE."
