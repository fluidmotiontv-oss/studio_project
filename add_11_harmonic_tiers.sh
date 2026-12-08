#!/usr/bin/env bash
set -euo pipefail

cd "$HOME"

BACKUP_DIR="${TMPDIR:-$HOME/.tmp}/tiers11-backup-$(date +%s)"
mkdir -p "$BACKUP_DIR"
[ -f "$HOME/studio_project/index.html" ] && cp "$HOME/studio_project/index.html" "$BACKUP_DIR/studio-index.html"
[ -f "$HOME/index.html" ] && cp "$HOME/index.html" "$BACKUP_DIR/root-index.html"
echo "Backed up to: $BACKUP_DIR"

cat << 'HTML' > "$HOME/studio_project/index.html"
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <title>Fluid Motion TV | FlowTouch 3D 14-Zone World</title>
  <style>
    :root {
      --bg: #040812;
      --panel: rgba(8, 14, 26, 0.9);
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
      background: rgba(4, 8, 18, 0.95);
      backdrop-filter: blur(12px);
      border-bottom: 1px solid var(--border);
      padding: 12px 16px;
      display: grid;
      gap: 10px;
    }
    .top-bar { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; justify-content: space-between; }
    .brand { font-weight: 800; letter-spacing: 0.04em; color: var(--accent); font-size: 14px; cursor: pointer; }
    .sub { font-size: 12px; color: var(--muted); }
    nav.zones { display: flex; flex-wrap: wrap; gap: 6px; }
    nav.zones button, .btn {
      cursor: pointer;
      background: rgba(14, 116, 144, 0.28);
      color: var(--text);
      border: 1px solid var(--border);
      border-radius: 8px;
      padding: 6px 10px;
      font-size: 12px;
      font-weight: 600;
      text-decoration: none;
      display: inline-block;
    }
    nav.zones button.active, .btn.gold {
      background: rgba(245, 158, 11, 0.22);
      border-color: var(--gold);
      color: #fde68a;
    }
    main { max-width: 1180px; margin: 0 auto; padding: 20px 16px; display: grid; gap: 18px; }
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
      background: rgba(15, 23, 42, 0.78);
      border: 1px solid rgba(148, 163, 184, 0.22);
      border-radius: 10px;
      padding: 14px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 10px;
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
    <div class="top-bar">
      <div>
        <div class="brand" data-en="FLUID MOTION TV · WEST COAST, NEW ZEALAND (TAURANGANUI)" data-jp="フルイド・モーションTV · ニュージーランド西海岸（タウランガヌイ）">FLUID MOTION TV · WEST COAST, NEW ZEALAND (TAURANGANUI)</div>
        <div class="sub" data-en="14-Zone FlowTouch World · 26x54m Dragon 9 Synchronise Time · 432Hz / 528Hz · Zero Tracking" data-jp="14ゾーン FlowTouch ワールド · 26×54分 ドラゴン9 同期時間 · 432Hz / 528Hz · トラッキングなし">14-Zone FlowTouch World · 26x54m Dragon 9 Synchronise Time · 432Hz / 528Hz · Zero Tracking</div>
      </div>
      <div style="display:flex;gap:8px;align-items:center;">
        <button type="button" class="btn" id="langBtn">EN / 日本語</button>
        <a class="btn gold" href="webgl.html" data-en="Launch 3D Engine" data-jp="3Dエンジン起動">Launch 3D Engine</a>
      </div>
    </div>
    <nav class="zones" id="zoneNav">
      <button type="button" data-zone="entrance" class="active">1. Entrance</button>
      <button type="button" data-zone="foyer">2. Foyer</button>
      <button type="button" data-zone="elevator">3. Elevator Bay</button>
      <button type="button" data-zone="welcome">4. Welcome &amp; Viva La Resolution</button>
      <button type="button" data-zone="beachfront">5. Beachfront</button>
      <button type="button" data-zone="bodyboard">6. Honolulu Bodyboard Shop</button>
      <button type="button" data-zone="surfboard">7. Surfboard Shop</button>
      <button type="button" data-zone="cafe">8. Cafe</button>
      <button type="button" data-zone="bargain">9. Bargain Shop</button>
      <button type="button" data-zone="private">10. Private Shops</button>
      <button type="button" data-zone="music">11. Music Shop</button>
      <button type="button" data-zone="library">12. Library</button>
      <button type="button" data-zone="medical">13. Medical Center</button>
      <button type="button" data-zone="theater">14. Theater</button>
    </nav>
  </header>

  <main>
    <section class="card zone-panel" id="zone-entrance">
      <h1 data-en="Zone 1 — Entrance" data-jp="ゾーン1 — エントランス">Zone 1 — Entrance</h1>
      <p class="sub" style="margin-bottom:14px;" data-en="Outer arrival threshold for the West Coast, New Zealand beachfront complex — local-first, zero tracking, no public currency balances." data-jp="ニュージーランド西海岸ビーチフロント複合施設のエントランス — ローカルファースト・トラッキングなし。">Outer arrival threshold for the West Coast, New Zealand beachfront complex — local-first, zero tracking, no public currency balances.</p>
      <div class="grid-3">
        <div class="tile"><div><strong>Harmonic Gate</strong><p class="sub">432Hz &amp; 528Hz Pythagorean alignment on arrival.</p></div></div>
        <div class="tile"><div><strong>Privacy Standard</strong><p class="sub">Zero data harvesting; all checkouts route to fluidmotion.tv@gmail.com.</p></div></div>
        <div class="tile"><div><strong>3D Spatial View</strong><p class="sub"><a href="webgl.html" style="color:var(--accent);">Open webgl.html &rarr;</a></p></div></div>
      </div>
    </section>

    <section class="card zone-panel hidden" id="zone-foyer">
      <h2>Zone 2 — Foyer</h2>
      <p class="sub" style="margin-bottom:12px;">Central reception lobby linking all 14 zones, live 26×54m Dragon 9 clock readout, and EN/JP language toggle.</p>
      <div class="grid-2">
        <div class="tile"><div><strong>Dragon 9 Synchronise Time</strong><p id="d9ClockDisplay" class="tier">Calculating 26x54m cycle...</p><p class="sub">Twin 18m Apex windows: 11:51–12:09 &amp; 23:51–00:09.</p></div></div>
        <div class="tile"><div><strong>11 Harmonic Tiers Active</strong><p class="sub">$3, $9, $18, $27, $54, $270, $540, $810, $1800, $2700, $5400 routed strictly to fluidmotion.tv@gmail.com.</p></div></div>
      </div>
    </section>

    <section class="card zone-panel hidden" id="zone-elevator">
      <h2>Zone 3 — Elevator Bay (Future Expansion)</h2>
      <p class="sub" style="margin-bottom:12px;">Reserved vertical lift shaft and expansion bay for future upper/lower deck levels across the Dragon 9 spatial build.</p>
      <div class="tile"><div><strong>Lift Shaft Status: Standby / Expansion Ready</strong><p class="sub">Structured for future multi-deck vertical travel without altering existing zone routing.</p></div></div>
    </section>

    <section class="card zone-panel hidden" id="zone-welcome">
      <h2>Zone 4 — Welcome &amp; Viva La Resolution</h2>
      <p class="sub" style="margin-bottom:12px;">Opening declaration for independent creators, coastal rhythm, and sovereign media.</p>
      <div class="tile"><div><strong>Viva La Resolution</strong><p class="sub">Built for sovereign creative work, direct local audio, and open multi-zone exploration.</p></div></div>
    </section>

    <section class="card zone-panel hidden" id="zone-beachfront">
      <h2>Zone 5 — Beachfront (Tauranganui)</h2>
      <p class="sub" style="margin-bottom:12px;">West Coast, New Zealand ocean horizon, swell lines, and direct FlowTouch 3D launch.</p>
      <div class="grid-2">
        <div class="tile"><div><strong>Coastal Lineup</strong><p class="sub">West Coast swell &amp; drop-knee session framing.</p></div></div>
        <div class="tile"><div><strong>3D Engine</strong><p class="sub"><a href="webgl.html" style="color:var(--accent);">Launch FlowTouch 3D &rarr;</a></p></div></div>
      </div>
    </section>

    <section class="card zone-panel hidden" id="zone-bodyboard">
      <h2>Zone 6 — Honolulu Bodyboard Shop &amp; Biometric Shaper Matcher</h2>
      <p class="sub" style="margin-bottom:14px;">Supporting Mike Stewart, Jacob Romero, Hubboards (Jeff Hubbard), NMD (Nick Meseritz Designs), Dolphin bodyboards from Japan, and APB. Biometric rider-to-shaper matching concept credited to Jesa.</p>
      <div class="grid-3" style="margin-bottom:14px;">
        <div class="tile">
          <div>
            <span class="sub">PRO MODEL</span>
            <strong>Science Mike 7-7 PP</strong>
            <p class="sub">Mike Stewart signature template.</p>
            <div class="tier">$540</div>
          </div>
          <a class="btn gold" target="_blank" rel="noopener" href="https://www.paypal.com/cgi-bin/webscr?cmd=_xclick&business=fluidmotion.tv@gmail.com&item_name=Science+Mike+7-7+PP+Bodyboard&amount=540.00&currency_code=USD">Buy via PayPal ($540)</a>
        </div>
        <div class="tile">
          <div>
            <span class="sub">PRO MODEL</span>
            <strong>Hubboards Dubb Edition</strong>
            <p class="sub">Jeff Hubbard high-performance line.</p>
            <div class="tier">$270</div>
          </div>
          <a class="btn gold" target="_blank" rel="noopener" href="https://www.paypal.com/cgi-bin/webscr?cmd=_xclick&business=fluidmotion.tv@gmail.com&item_name=Hubboards+Dubb+Edition+Bodyboard&amount=270.00&currency_code=USD">Buy via PayPal ($270)</a>
        </div>
        <div class="tile">
          <div>
            <span class="sub">HAWAIIAN LEGACY</span>
            <strong>Jacob Romero Signature</strong>
            <p class="sub">Honolulu shop + NMD &amp; Dolphin Japan + APB.</p>
            <div class="tier">$270</div>
          </div>
          <a class="btn gold" target="_blank" rel="noopener" href="https://www.paypal.com/cgi-bin/webscr?cmd=_xclick&business=fluidmotion.tv@gmail.com&item_name=Jacob+Romero+Signature+Bodyboard&amount=270.00&currency_code=USD">Buy via PayPal ($270)</a>
        </div>
      </div>
      <div class="tile">
        <div>
          <h2 style="font-size:15px;">Biometric Rider-to-Shaper Matcher (Concept Credit: Jesa)</h2>
          <div class="grid-3">
            <div><label for="riderHeight">Height (cm)</label><input id="riderHeight" type="number" value="178" /></div>
            <div><label for="riderWeight">Weight (kg)</label><input id="riderWeight" type="number" value="75" /></div>
            <div>
              <label for="riderStyle">Wave / Riding Style</label>
              <select id="riderStyle">
                <option value="heavy">Heavy Slab / Pro</option>
                <option value="aerial">High-Flying Airs (Jacob Romero Style)</option>
                <option value="dropknee">Drop-Knee (NMD / Dolphin Japan)</option>
                <option value="allround">All-Rounder (Hubboards)</option>
              </select>
            </div>
          </div>
          <button type="button" class="btn gold" id="matchShaperBtn">Calculate Match</button>
          <p id="matchResult" style="margin-top:10px;font-size:13px;color:#fde68a;"></p>
        </div>
      </div>
    </section>

    <section class="card zone-panel hidden" id="zone-surfboard">
      <h2>Zone 7 — Surfboard Shop</h2>
      <p class="sub" style="margin-bottom:12px;">Twin-fin, performance thruster, and long-glide hulls matched to rider and wave energy.</p>
      <div class="grid-3">
        <div class="tile"><div><strong>West Coast Twin-Keel</strong><p class="sub">Fast down-the-line trim and release.</p></div></div>
        <div class="tile"><div><strong>Performance Thruster</strong><p class="sub">Responsive rocker for steep pocket turns.</p></div></div>
        <div class="tile"><div><strong>Long-Glide Hull</strong><p class="sub">Smooth trim on rolling swells.</p></div></div>
      </div>
    </section>

    <section class="card zone-panel hidden" id="zone-cafe">
      <h2>Zone 8 — Cafe</h2>
      <p class="sub" style="margin-bottom:12px;">Coastal refreshment stop &amp; seasonal culinary notes (including Japanese shaved ice / sundaes &amp; winter oden inspirations).</p>
      <div class="grid-2">
        <div class="tile"><div><strong>Summer &amp; Warm Sessions</strong><p class="sub">Chilled refreshers, shaved ice &amp; sundae pairings.</p></div></div>
        <div class="tile"><div><strong>Cool &amp; Winter Sessions</strong><p class="sub">Warm broths, oden &amp; herbal brews.</p></div></div>
      </div>
    </section>

    <section class="card zone-panel hidden" id="zone-bargain">
      <h2>Zone 9 — Bargain Shop &amp; Full 11-Tier Harmonic Catalog ($3 – $5,400)</h2>
      <p class="sub" style="margin-bottom:14px;">All 11 harmonic tiers ($3, $9, $18, $27, $54, $270, $540, $810, $1800, $2700, $5400) routed strictly to fluidmotion.tv@gmail.com.</p>
      <div class="grid-3">
        <div class="tile"><div><div class="tier">$3 · Tier 3</div><strong>Distinguished Thoughts Pocket Note</strong><p class="sub">Dr. Agonine entry edition.</p></div><a class="btn" target="_blank" rel="noopener" href="https://www.paypal.com/cgi-bin/webscr?cmd=_xclick&business=fluidmotion.tv@gmail.com&item_name=Harmonic+Tier+3+Distinguished+Thoughts+Note&amount=3.00&currency_code=USD">PayPal $3</a></div>
        <div class="tile"><div><div class="tier">$9 · Tier 9</div><strong>432Hz Field Study Edition</strong><p class="sub">Harmonic tuning &amp; notes.</p></div><a class="btn" target="_blank" rel="noopener" href="https://www.paypal.com/cgi-bin/webscr?cmd=_xclick&business=fluidmotion.tv@gmail.com&item_name=Harmonic+Tier+9+432Hz+Field+Study&amount=9.00&currency_code=USD">PayPal $9</a></div>
        <div class="tile"><div><div class="tier">$18 · Tier 18</div><strong>Apex 18m Rhythm Ebook</strong><p class="sub">18-minute cycle &amp; coastal notes.</p></div><a class="btn" target="_blank" rel="noopener" href="https://www.paypal.com/cgi-bin/webscr?cmd=_xclick&business=fluidmotion.tv@gmail.com&item_name=Harmonic+Tier+18+Apex+Rhythm+Ebook&amount=18.00&currency_code=USD">PayPal $18</a></div>
        <div class="tile"><div><div class="tier">$27 · Tier 27</div><strong>Dragon 9 Creator Workbook</strong><p class="sub">Essays &amp; workflow guide.</p></div><a class="btn" target="_blank" rel="noopener" href="https://www.paypal.com/cgi-bin/webscr?cmd=_xclick&business=fluidmotion.tv@gmail.com&item_name=Harmonic+Tier+27+Creator+Workbook&amount=27.00&currency_code=USD">PayPal $27</a></div>
        <div class="tile"><div><div class="tier">$54 · Tier 54</div><strong>54-Minute Hour Chronos Pack</strong><p class="sub">26x54m clock &amp; reference suite.</p></div><a class="btn" target="_blank" rel="noopener" href="https://www.paypal.com/cgi-bin/webscr?cmd=_xclick&business=fluidmotion.tv@gmail.com&item_name=Harmonic+Tier+54+Chronos+Pack&amount=54.00&currency_code=USD">PayPal $54</a></div>
        <div class="tile"><div><div class="tier">$270 · Tier 270</div><strong>Fluid Media Studio Pack</strong><p class="sub">Ebooks &amp; interactive tools.</p></div><a class="btn gold" target="_blank" rel="noopener" href="https://www.paypal.com/cgi-bin/webscr?cmd=_xclick&business=fluidmotion.tv@gmail.com&item_name=Harmonic+Tier+270+Fluid+Media+Pack&amount=270.00&currency_code=USD">PayPal $270</a></div>
        <div class="tile"><div><div class="tier">$540 · Tier 540</div><strong>FlowTouch Spatial Studio Suite</strong><p class="sub">3D beachfront &amp; shaper module.</p></div><a class="btn gold" target="_blank" rel="noopener" href="https://www.paypal.com/cgi-bin/webscr?cmd=_xclick&business=fluidmotion.tv@gmail.com&item_name=Harmonic+Tier+540+FlowTouch+Suite&amount=540.00&currency_code=USD">PayPal $540</a></div>
        <div class="tile"><div><div class="tier">$810 · Tier 810</div><strong>Multi-Zone Production Suite</strong><p class="sub">Expanded spatial &amp; audio toolkit.</p></div><a class="btn gold" target="_blank" rel="noopener" href="https://www.paypal.com/cgi-bin/webscr?cmd=_xclick&business=fluidmotion.tv@gmail.com&item_name=Harmonic+Tier+810+Production+Suite&amount=810.00&currency_code=USD">PayPal $810</a></div>
        <div class="tile"><div><div class="tier">$1,800 · Tier 1800</div><strong>Regional Node &amp; Archive Kit</strong><p class="sub">Full library &amp; node templates.</p></div><a class="btn gold" target="_blank" rel="noopener" href="https://www.paypal.com/cgi-bin/webscr?cmd=_xclick&business=fluidmotion.tv@gmail.com&item_name=Harmonic+Tier+1800+Regional+Node+Kit&amount=1800.00&currency_code=USD">PayPal $1800</a></div>
        <div class="tile"><div><div class="tier">$2,700 · Tier 2700</div><strong>Enterprise Sovereign Suite</strong><p class="sub">Complete 14-zone &amp; media package.</p></div><a class="btn gold" target="_blank" rel="noopener" href="https://www.paypal.com/cgi-bin/webscr?cmd=_xclick&business=fluidmotion.tv@gmail.com&item_name=Harmonic+Tier+2700+Enterprise+Suite&amount=2700.00&currency_code=USD">PayPal $2700</a></div>
        <div class="tile"><div><div class="tier">$5,400 · Tier 5400</div><strong>Sovereign Master License</strong><p class="sub">Top harmonic tier license.</p></div><a class="btn gold" target="_blank" rel="noopener" href="https://www.paypal.com/cgi-bin/webscr?cmd=_xclick&business=fluidmotion.tv@gmail.com&item_name=Harmonic+Tier+5400+Master+License&amount=5400.00&currency_code=USD">PayPal $5400</a></div>
      </div>
    </section>

    <section class="card zone-panel hidden" id="zone-private">
      <h2>Zone 10 — Private Shops</h2>
      <p class="sub" style="margin-bottom:12px;">Dedicated private rooms for bespoke editions and studio software routed to fluidmotion.tv@gmail.com.</p>
      <div class="grid-3">
        <div class="tile"><div><div class="tier">$810 · Tier 810</div><strong>Private Studio Room</strong></div><a class="btn gold" target="_blank" rel="noopener" href="https://www.paypal.com/cgi-bin/webscr?cmd=_xclick&business=fluidmotion.tv@gmail.com&item_name=Private+Shop+Tier+810&amount=810.00&currency_code=USD">PayPal $810</a></div>
        <div class="tile"><div><div class="tier">$2,700 · Tier 2700</div><strong>Private Archive Edition</strong></div><a class="btn gold" target="_blank" rel="noopener" href="https://www.paypal.com/cgi-bin/webscr?cmd=_xclick&business=fluidmotion.tv@gmail.com&item_name=Private+Shop+Tier+2700&amount=2700.00&currency_code=USD">PayPal $2700</a></div>
        <div class="tile"><div><div class="tier">$5,400 · Tier 5400</div><strong>Private Sovereign Suite</strong></div><a class="btn gold" target="_blank" rel="noopener" href="https://www.paypal.com/cgi-bin/webscr?cmd=_xclick&business=fluidmotion.tv@gmail.com&item_name=Private+Shop+Tier+5400&amount=5400.00&currency_code=USD">PayPal $5400</a></div>
      </div>
    </section>

    <section class="card zone-panel hidden" id="zone-music">
      <h2>Zone 11 — Music Shop</h2>
      <p class="sub" style="margin-bottom:12px;">432Hz &amp; 528Hz audio releases linked directly to local repository MP3 tracks (no Spotify embeds).</p>
      <div class="grid-2">
        <div class="tile">
          <div><strong>Raw Power — Raw Proof (35% default)</strong></div>
          <audio id="rawPowerAudio" controls preload="none" style="width:100%;" src="audio/raw-power.mp3"></audio>
        </div>
        <div class="tile">
          <div><strong>Dawn Mix</strong></div>
          <audio id="dawnAudio" controls preload="none" style="width:100%;" src="audio/dawn1music.mp3"></audio>
        </div>
      </div>
    </section>

    <section class="card zone-panel hidden" id="zone-library">
      <h2>Zone 12 — Library</h2>
      <p class="sub" style="margin-bottom:12px;">Dr. Agonine's <em>Distinguished Thoughts</em> ebooks, native NZ flora/medicinal reference notes, and archive index.</p>
      <div class="grid-2">
        <div class="tile"><div><strong>Distinguished Thoughts (Dr. Agonine)</strong><p class="sub">Philosophical essays &amp; notes on holographic pedestals.</p></div></div>
        <div class="tile"><div><strong>Native NZ Flora &amp; Medicinal Notes</strong><p class="sub">Botanical name &amp; medicinal reference archive.</p></div></div>
      </div>
    </section>

    <section class="card zone-panel hidden" id="zone-medical">
      <h2>Zone 13 — Medical Center</h2>
      <p class="sub" style="margin-bottom:12px;">Dedicated medical &amp; wellness app showcase space (separate from the Theater).</p>
      <div class="grid-2">
        <div class="tile"><div><strong>Doctor &amp; Wellness Apps</strong><p class="sub">Interactive health &amp; clinical reference modules.</p></div></div>
        <div class="tile"><div><strong>Biometric &amp; Recovery Notes</strong><p class="sub">Rider recovery &amp; ergonomic wellness tools.</p></div></div>
      </div>
    </section>

    <section class="card zone-panel hidden" id="zone-theater">
      <h2>Zone 14 — Theater</h2>
      <p class="sub" style="margin-bottom:12px;">Dedicated screening &amp; media theater space for surf sessions, animations, and 432Hz audiovisual works.</p>
      <div class="grid-2">
        <div class="tile"><div><strong>Surf &amp; Coastal Screenings</strong><p class="sub">West Coast sessions &amp; visual reels.</p></div></div>
        <div class="tile"><div><strong>3D &amp; Animation Stage</strong><p class="sub">Blender, Three.js &amp; Dragon 9 visual screenings.</p></div></div>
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
        out.textContent = "Please enter both height (cm) and weight (kg).";
        return;
      }
      let board = 'Science Mike 7-7 PP 42"';
      if (style === "aerial") board = 'Jacob Romero Signature No. 6 Bat Tail 41.5"';
      else if (style === "dropknee") board = 'NMD / Dolphin Japan Drop-Knee Shape 42.5"';
      else if (style === "allround") board = 'Hubboards Dubb Edition / All-Rounder 41.5"';
      const lenIn = Math.round((h * 0.235) * 10) / 10;
      out.textContent = `Match (${h}cm / ${w}kg · ~${lenIn}" target): ${board} (Concept credit: Jesa).`;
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

git add index.html
if git diff --cached --quiet; then
  echo "No staged changes in index.html."
else
  git commit -m 'Add all 11 harmonic pricing tiers ($3 to $5400) routed to fluidmotion.tv@gmail.com'
fi
git push origin main

echo "=== Verifying All 11 Harmonic Tiers & PayPal Email ==="
grep -oE "amount=[0-9]+\.00" "$HOME/index.html" | sort -u
grep -c "fluidmotion.tv@gmail.com" "$HOME/index.html" || true

echo "=== Live Check ==="
curl -sI "https://fluidmotiontv.site/?t=$(date +%s)" | grep -iE "HTTP/|etag|last-modified|age" || true
echo "DONE."
