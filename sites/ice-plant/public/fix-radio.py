html = '''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Sovereign Radio — For Chrissy</title>
<style>
* { margin: 0; padding: 0; box-sizing: border-box; }
body { background: #052e16; color: #fff; font-family: system-ui, sans-serif; min-height: 100vh; }
.header { text-align: center; padding: 3rem 1rem; background: linear-gradient(180deg, rgba(34,197,94,0.1) 0%, transparent 100%); }
.header h1 { font-size: 2.5rem; font-weight: 800; }
.header p { color: rgba(255,255,255,0.5); margin-top: 0.5rem; }
.tabs { display: flex; justify-content: center; gap: 0.5rem; padding: 1rem; border-bottom: 1px solid rgba(255,255,255,0.1); }
.tab { padding: 0.6rem 1.2rem; border-radius: 0.5rem; background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1); color: rgba(255,255,255,0.6); cursor: pointer; transition: all 0.2s; }
.tab.active { background: rgba(34,197,94,0.2); border-color: #22c55e; color: #22c55e; }
.container { max-width: 1200px; margin: 0 auto; padding: 2rem; }
.channel { margin-bottom: 3rem; }
.channel-title { font-size: 1.5rem; font-weight: 700; margin-bottom: 1.5rem; padding-bottom: 0.75rem; border-bottom: 1px solid rgba(255,255,255,0.1); display: flex; align-items: center; gap: 0.75rem; }
.channel-title span { color: #22c55e; }
.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 1.5rem; }
.card { background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1); border-radius: 1rem; overflow: hidden; transition: all 0.3s; cursor: pointer; }
.card:hover { background: rgba(255,255,255,0.08); transform: translateY(-4px); box-shadow: 0 0 30px rgba(34,197,94,0.15); }
.card-thumb { width: 100%; aspect-ratio: 16/9; object-fit: cover; }
.card-body { padding: 1.25rem; }
.card-title { font-size: 1rem; font-weight: 600; margin-bottom: 0.4rem; line-height: 1.3; }
.card-meta { color: rgba(255,255,255,0.4); font-size: 0.8rem; margin-bottom: 0.75rem; }
.card-channel { color: #22c55e; font-size: 0.75rem; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 0.5rem; }
.play-btn { background: #16a34a; color: white; border: none; padding: 0.5rem 1rem; border-radius: 0.4rem; font-weight: 600; cursor: pointer; font-size: 0.85rem; }
.modal { display: none; position: fixed; inset: 0; background: rgba(0,0,0,0.92); z-index: 100; justify-content: center; align-items: center; padding: 2rem; }
.modal.active { display: flex; }
.modal-content { width: 100%; max-width: 900px; aspect-ratio: 16/9; position: relative; }
.modal-close { position: absolute; top: -2.5rem; right: 0; background: none; border: none; color: white; font-size: 1.5rem; cursor: pointer; }
.modal iframe { width: 100%; height: 100%; border: none; border-radius: 0.75rem; }
.now-playing { position: fixed; bottom: 0; left: 0; right: 0; background: rgba(5,46,22,0.95); backdrop-filter: blur(10px); border-top: 1px solid rgba(255,255,255,0.1); padding: 1rem 2rem; display: none; align-items: center; gap: 1rem; }
.now-playing.active { display: flex; }
.now-playing img { width: 56px; height: 56px; object-fit: cover; border-radius: 0.5rem; }
.now-playing-info h4 { font-size: 0.95rem; }
.now-playing-info p { color: rgba(255,255,255,0.5); font-size: 0.8rem; }
.shuffle-btn { margin-left: auto; background: rgba(255,255,255,0.1); border: 1px solid rgba(255,255,255,0.2); color: white; padding: 0.5rem 1rem; border-radius: 0.5rem; cursor: pointer; }
.hidden { display: none !important; }
</style>
</head>
<body>
<div class="header">
  <h1>Sovereign Radio <span style="color:#22c55e">💚</span></h1>
  <p>For Chrissy — Every frequency, every moment, archived with love</p>
</div>
<div class="tabs">
  <div class="tab active" onclick="showTab('channels')">📡 Channels</div>
  <div class="tab" onclick="showTab('singles')">🎵 All Singles</div>
</div>
<div class="container" id="app"><div style="text-align:center;padding:3rem;color:rgba(255,255,255,0.4)">Loading transmissions...</div></div>
<div class="modal" id="modal" onclick="if(event.target===this)closeModal()"><div class="modal-content"><button class="modal-close" onclick="closeModal()">✕</button><iframe id="player" allowfullscreen></iframe></div></div>
<div class="now-playing" id="nowPlaying"><img id="npThumb" src="" alt=""><div class="now-playing-info"><h4 id="npTitle">—</h4><p id="npChannel">—</p></div><button class="shuffle-btn" onclick="playRandom()">🔀 Shuffle</button></div>
<script>
let archive={}, allVideos=[], currentTab='channels';
async function load(){try{const r=await fetch('/api/radio'); archive=await r.json(); render()}catch(e){document.getElementById('app').innerHTML='<div style="text-align:center;padding:3rem;color:rgba(255,255,255,0.4)">Archive loading...</div>'}}
function showTab(tab){currentTab=tab; document.querySelectorAll('.tab').forEach(t=>t.classList.remove('active')); event.target.classList.add('active'); render();}
function render(){const app=document.getElementById('app'); app.innerHTML=''; allVideos=[];
  if(currentTab==='singles'){
    Object.entries(archive.channels||{}).forEach(([ch,vids])=>vids.forEach(v=>allVideos.push({...v,channel:ch})));
    allVideos.sort((a,b)=>Math.random()-0.5);
    const grid=document.createElement('div'); grid.className='grid';
    allVideos.forEach(v=>grid.appendChild(makeCard(v,true)));
    app.appendChild(grid);
  } else {
    Object.entries(archive.channels||{}).forEach(([channel,videos])=>{
      const section=document.createElement('div'); section.className='channel';
      const title=document.createElement('h2'); title.className='channel-title'; title.innerHTML='<span>◆</span> '+channel; section.appendChild(title);
      const grid=document.createElement('div'); grid.className='grid';
      videos.forEach(v=>{allVideos.push(v); grid.appendChild(makeCard(v,false))});
      section.appendChild(grid); app.appendChild(section);
    });
  }
}
function makeCard(v,single){
  const card=document.createElement('div'); card.className='card'; card.onclick=()=>playVideo(v);
  const chanLabel=single?`<div class="card-channel">${v.channel}</div>`:'';
  card.innerHTML=`<img class="card-thumb" src="${v.thumbnail}" alt="${v.title}" loading="lazy"><div class="card-body">${chanLabel}<div class="card-title">${v.title}</div><div class="card-meta">${v.duration?Math.floor(v.duration/60)+'m':'—'} • ${(v.viewCount||0).toLocaleString()} views</div><button class="play-btn">▶ Play</button></div>`;
  return card;
}
function playVideo(v){document.getElementById('player').src='https://www.youtube.com/embed/'+v.id+'?autoplay=1'; document.getElementById('modal').classList.add('active'); document.getElementById('nowPlaying').classList.add('active'); document.getElementById('npThumb').src=v.thumbnail; document.getElementById('npTitle').textContent=v.title; document.getElementById('npChannel').textContent=v.channel||'Sovereign Radio';}
function closeModal(){document.getElementById('modal').classList.remove('active'); document.getElementById('player').src='';}
function playRandom(){if(allVideos.length===0)return; playVideo(allVideos[Math.floor(Math.random()*allVideos.length)]);}
load();
</script>
</body>
</html>'''

with open('radio.html', 'w') as f:
    f.write(html)

print("✅ Radio rebuilt with Singles station.")
