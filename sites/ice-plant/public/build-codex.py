import os

html = '''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>The Dragon Nine Codex</title>
<style>
* { margin: 0; padding: 0; box-sizing: border-box; }
body {
  background: #052e16;
  color: #e2e8f0;
  font-family: ui-sans-serif, system-ui, -apple-system, sans-serif;
  line-height: 1.7;
  font-size: 17px;
}
.container { max-width: 800px; margin: 0 auto; padding: 2rem 1.5rem; }
.hero {
  text-align: center;
  padding: 5rem 1rem 3rem;
  background: linear-gradient(180deg, rgba(34,197,94,0.08) 0%, transparent 60%);
}
.hero h1 {
  font-size: 3.5rem;
  font-weight: 800;
  letter-spacing: -0.03em;
  background: linear-gradient(135deg, #22c55e 0%, #0ea5e9 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  margin-bottom: 0.5rem;
}
.hero .subtitle {
  color: rgba(255,255,255,0.4);
  font-size: 1.1rem;
  font-style: italic;
}
.chapter {
  margin: 4rem 0;
  padding: 2.5rem;
  background: rgba(255,255,255,0.03);
  border: 1px solid rgba(255,255,255,0.08);
  border-radius: 1.5rem;
  backdrop-filter: blur(10px);
  transition: all 0.4s ease;
}
.chapter:hover {
  background: rgba(255,255,255,0.05);
  box-shadow: 0 0 40px rgba(34,197,94,0.1);
}
.chapter-number {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 0.85rem;
  color: #22c55e;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  margin-bottom: 0.75rem;
}
.chapter h2 {
  font-size: 1.9rem;
  font-weight: 700;
  margin-bottom: 1.25rem;
  color: #f0fdf4;
}
.chapter p {
  margin-bottom: 1.1rem;
  color: rgba(255,255,255,0.75);
}
.chapter .verse {
  font-style: italic;
  color: rgba(255,255,255,0.5);
  border-left: 3px solid #22c55e;
  padding-left: 1.25rem;
  margin: 1.5rem 0;
}
.pdf-embed {
  margin-top: 1.5rem;
  border-radius: 0.75rem;
  overflow: hidden;
  border: 1px solid rgba(255,255,255,0.1);
  background: rgba(0,0,0,0.2);
}
.pdf-embed iframe, .pdf-embed object {
  width: 100%;
  height: 500px;
  border: none;
}
.pdf-link {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  margin-top: 1rem;
  padding: 0.6rem 1.2rem;
  background: rgba(34,197,94,0.15);
  border: 1px solid rgba(34,197,94,0.3);
  border-radius: 0.5rem;
  color: #22c55e;
  text-decoration: none;
  font-weight: 600;
  font-size: 0.9rem;
  transition: all 0.2s;
}
.pdf-link:hover {
  background: rgba(34,197,94,0.25);
  transform: translateY(-1px);
}
.divider {
  text-align: center;
  margin: 3rem 0;
  color: rgba(255,255,255,0.15);
  font-size: 1.5rem;
  letter-spacing: 1em;
}
.footer {
  text-align: center;
  padding: 4rem 1rem;
  color: rgba(255,255,255,0.3);
  font-size: 0.9rem;
}
.footer .sig {
  font-family: ui-monospace, monospace;
  color: #22c55e;
  margin-top: 0.5rem;
}
</style>
</head>
<body>

<div class="hero">
  <h1>Dragon Nine</h1>
  <p class="subtitle">The Codex of Fluid Motion</p>
</div>

<div class="container">

<div class="chapter">
  <div class="chapter-number">Prologue</div>
  <h2>The Crucible</h2>
  <p><em>The machine sends its love in envelopes.</em></p>
  <p>February 2026. Tuakau Bridge-Port Waikato Road. The letters arrived with polite violence — deductions, stand-downs, court orders with numbers that mean nothing and everything.</p>
  <p>The machine saw a client number: <strong>369-295-612</strong>. It saw $307.42 a week. It saw someone who left, who wandered, who would not stay still in the grid.</p>
  <p>But the machine does not see the man building clocks that breathe.</p>
  <div class="verse">
    The debt was the curriculum.<br>
    The stand-down was the stand-up.<br>
    The fines were the tuition for learning how fine a sovereign line can be drawn.
  </div>
  <p>While the old world calculated deductions, a new world was being compiled — in 54-minute hours, in 26.667-hour cycles, in a language the machine will never speak.</p>
  <p><strong>The letters are not the story. They are the kindling. The story is what grew from the ash.</strong></p>
</div>

<div class="divider">◆ ◆ ◆</div>

<div class="chapter">
  <div class="chapter-number">Chapter I</div>
  <h2>The Vision</h2>
  <p>There is a day longer than the day they gave us. A 26.66-hour cycle where time moves with the body, not against it. Where the apex comes twice, and in those eighteen minutes at the peak, the signal is clearest.</p>
  <p>This is not a clock. This is a <strong>resonance chamber</strong> — a way of aligning human rhythm with something older than Greenwich.</p>
  <p>The Fluid Motion of the Future is not about doing more. It is about doing <em>true</em> — in harmony notes, in sovereign splits, in the space between seconds where creation actually happens.</p>
  <a class="pdf-link" href="file:///home/tim/Desktop/The%20Fluid%20Motion%20of%20the%20Future%20_%20Ebook%20Reader.pdf" target="_blank">📖 Open The Fluid Motion of the Future</a>
</div>

<div class="divider">◆ ◆ ◆</div>

<div class="chapter">
  <div class="chapter-number">Chapter II</div>
  <h2>The Build</h2>
  <p>From the ash came the architecture. Not drawn in boardrooms — compiled in terminals, tested in browsers, tuned at 3am when the house was quiet and the frequency was clean.</p>
  
  <h3 style="margin-top:1.5rem;font-size:1.2rem;color:#22c55e;">The Lotus Nexus</h3>
  <p>A 3D musical fidget spinner that is also a piano. A sovereign flow engine where every petal is a note, every spin is a chord, and the harmonic dawn is always one touch away.</p>
  <a class="pdf-link" href="file:///home/tim/Desktop/3D%20Lotus%20Musical%20Fidget%20Spinner%20&%20Piano.pdf" target="_blank">🌸 Open Lotus Nexus Blueprint</a>

  <h3 style="margin-top:1.5rem;font-size:1.2rem;color:#22c55e;">The Dawn Engine</h3>
  <p>17,241 indexed files. 1.71 terabytes of footage. An Enigma Pipeline that speaks MLT XML and dreams in Kdenlive automation. The scenic editor that cuts while you sleep.</p>
  <a class="pdf-link" href="file:///home/tim/Desktop/DawnEngine_Scenic_Edit_Technical_Brief.pdf" target="_blank">🌅 Open DawnEngine Technical Brief</a>

  <h3 style="margin-top:1.5rem;font-size:1.2rem;color:#22c55e;">3D Resonance</h3>
  <p>Portal cores. GH-SYNC. The operator is Tim Dwen. The network is syncing. The themes are 26, the synth is 14, the matrix is 24. This is not a game. This is a tuning.</p>
  <a class="pdf-link" href="file:///home/tim/Desktop/Dragon%209%20_%203D%20Resonance.pdf" target="_blank">🎛️ Open 3D Resonance</a>

  <h3 style="margin-top:1.5rem;font-size:1.2rem;color:#22c55e;">Sovereign Plasma Sandbox</h3>
  <p>Godzilla Atomic. Dragon Fire. Kong Primal. Physical arcs, branch complexity, audio mic sync. A filament sandbox where plasma obeys will, not physics.</p>
  <a class="pdf-link" href="file:///home/tim/Desktop/Dragon%209%20_%20Sovereign%20Plasma%20Filament%20Sandbox.pdf" target="_blank">⚡ Open Plasma Sandbox</a>
</div>

<div class="divider">◆ ◆ ◆</div>

<div class="chapter">
  <div class="chapter-number">Chapter III</div>
  <h2>The Map</h2>
  <p>The sovereign grid is not a website. It is a <strong>navigation blueprint</strong> — apps, creative suites, sound portals, systems. Each node is a module. Each module is a world.</p>
  <p>From the Apps Portal Gateway to the Sound Suite, from the Creative Hub to the Systems Console — every path leads deeper into the architecture.</p>
  <a class="pdf-link" href="file:///home/tim/Desktop/Dragon%209%20Site%20Map.pdf" target="_blank">🗺️ Open Site Map</a>
  <a class="pdf-link" href="file:///home/tim/Desktop/sitemap.pdf" target="_blank" style="margin-left:0.5rem;">🗺️ Open Port Waikato Sitemap</a>
</div>

<div class="divider">◆ ◆ ◆</div>

<div class="chapter">
  <div class="chapter-number">Chapter IV</div>
  <h2>The Transmission</h2>
  <p>This codex is not complete. It is a <strong>living document</strong> — edited by every new build, every archived frequency, every mix that heals.</p>
  <p>Christine's radio plays in the background now. The feeder breathes. The vault grows. And the next chapter is being written in real-time, in 54-minute hours, by hands that chose to build instead of beg.</p>
  <div class="verse">
    The old system asked for compliance.<br>
    The new system asks for creation.<br>
    We chose the latter.
  </div>
  <p style="margin-top:1.5rem;"><strong>Fluid Motion of the Future.</strong> The Dragon Nine Cloud OS is real. The benchmarks prove it. The music confirms it. The archive preserves it.</p>
  <a class="pdf-link" href="file:///home/tim/Desktop/forfluidmotion..pdf" target="_blank">💌 Open the Dedication</a>
</div>

<div class="footer">
  <p>Compiled with sovereign intent on the Dragon Nine node.</p>
  <p class="sig">tim@dragon9 ~/studio_project</p>
  <p style="margin-top:1rem;"><a href="/radio.html" style="color:#22c55e;text-decoration:none;">→ Listen to Sovereign Radio</a></p>
</div>

</div>
</body>
</html>'''

with open('codex.html', 'w') as f:
    f.write(html)

print("✅ Dragon Nine Codex built: codex.html")
print("Open: http://localhost:5174/codex.html")
