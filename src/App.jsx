import { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Clapperboard, Film, Heart, RotateCcw, Sparkles, Tv, Bookmark, Play, SlidersHorizontal } from 'lucide-react';
import { catalog } from './data.js';

const baseQuestions = [
  { id:'type', title:'Ne izlemek istiyorsun?', subtitle:'Önce formatı seçelim.', options:[['all','Fark etmez','Hem film hem dizi'],['film','Film','Tek oturuşta bitsin'],['series','Dizi','Bölüm bölüm ilerleyelim']] },
  { id:'genres', title:'Hangi türler ilgini çekiyor?', subtitle:'Birden fazla seçim yapabilirsin.', multiple:true, options:['Aksiyon','Bilim Kurgu','Dram','Romantik','Komedi','Gizem','Suç','Macera','Animasyon','Fantastik','Gerilim','Müzik','Spor'].map(x=>[x,x]) },
  { id:'era', title:'Hangi dönemden olsun?', subtitle:'Eski bir klasik de olabilir, yepyeni bir yapım da.', options:[['any','Fark etmez'],['new','2018 ve sonrası'],['mid','2000–2017'],['classic','2000 öncesi']] },
  { id:'mood', title:'Şu an nasıl bir şey izlemek istersin?', subtitle:'Ruh haline uygun öneriler bulalım.', options:[['any','Sürprize açığım'],['Eğlenceli','Eğlenceli','Keyifli ve hafif'],['Duygusal','Duygusal','İçten ve etkileyici'],['Gerilimli','Gerilimli','Merak uyandıran'],['Romantik','Romantik','Aşk ve ilişkiler'],['Düşündüren','Düşündüren','Üzerine düşündüren'],['İç ısıtan','İç ısıtan','İyi hissettiren'],['Sürükleyici','Sürükleyici','Bir bölüm daha dedirten']] },
  { id:'popularity', title:'Ne kadar bilinen bir yapım olsun?', subtitle:'İstersen gizli kalmış bir keşif de bulabiliriz.', options:[['any','Fark etmez'],['popular','Çok sevilenler'],['cult','Kült / sağlam klasikler'],['hidden','Daha az bilinenler']] }
];

function buildQuestions(answers) {
  const q = [...baseQuestions];
  const genres = answers.genres || [];
  if (genres.includes('Romantik')) q.push({ id:'romance', title:'Romantizm ne kadar ön planda olsun?', subtitle:'Hikâyenin merkezinde aşk mı olsun, yoksa yan tema mı?', options:[['any','Fark etmez'],['Yoğun','Belirgin romantizm'],['Az','Az romantizm'],['Yok','Romantizm olmasın']] });
  if (genres.some(g=>['Aksiyon','Suç','Gizem','Bilim Kurgu','Gerilim'].includes(g))) q.push({ id:'pace', title:'Hikâyenin temposu nasıl olsun?', subtitle:'İzlerken nasıl bir akış arıyorsun?', options:[['any','Fark etmez'],['Hızlı','Hızlı ve hareketli'],['Dengeli','Dengeli tempo'],['Yavaş','Yavaş ve atmosferik']] });
  return q;
}

const labels = { all:'Film veya dizi', film:'Film', series:'Dizi' };

function scoreItem(item, a) {
  let score = 0;
  if (a.type && a.type !== 'all' && item.type !== a.type) return -100;
  const genres = a.genres || [];
  if (genres.length) {
    const matches = genres.filter(g=>item.genres.includes(g)).length;
    score += matches * 8 - (genres.length - matches) * 1.3;
  }
  if (a.era === 'new') score += item.year >= 2018 ? 5 : -3;
  if (a.era === 'mid') score += item.year >= 2000 && item.year <= 2017 ? 5 : -2;
  if (a.era === 'classic') score += item.year < 2000 ? 5 : -3;
  if (a.mood && a.mood !== 'any') score += item.mood.includes(a.mood) ? 7 : -2;
  if (a.popularity === 'popular') score += item.popularity === 'Popüler' ? 4 : -1;
  if (a.popularity === 'cult') score += item.popularity === 'Kült' ? 5 : -1;
  if (a.popularity === 'hidden') score += item.popularity === 'Orta' ? 5 : -2;
  if (a.romance && a.romance !== 'any') score += item.romance === a.romance ? 5 : -2;
  if (a.pace && a.pace !== 'any') score += item.pace === a.pace ? 4 : -1;
  return score;
}

function Poster({ item, large=false }) {
  const [failed, setFailed] = useState(false);
  return <div className={`poster ${large?'poster-large':''} tone-${item.accent}`}>
    {!failed && item.poster ? <img src={item.poster} alt={item.title} onError={()=>setFailed(true)} /> : <div className="poster-fallback"><Clapperboard size={34}/><span>{item.title}</span></div>}
    <span className="poster-shade" />
    <span className="poster-type">{item.type==='film'?'FİLM':'DİZİ'}</span>
  </div>;
}

function App() {
  const [answers, setAnswers] = useState({});
  const [step, setStep] = useState(-1);
  const [saved, setSaved] = useState([]);
  const [showAll, setShowAll] = useState(false);
  const [savedOpen, setSavedOpen] = useState(false);
  const questions = useMemo(()=>buildQuestions(answers),[answers]);
  const results = useMemo(()=>catalog.map(item=>({...item, score:scoreItem(item,answers)})).filter(x=>x.score>-50).sort((a,b)=>b.score-a.score || b.year-a.year),[answers]);
  const current = questions[step];
  const isResults = step >= questions.length && step >= 0;
  const selected = current ? answers[current.id] : undefined;

  function choose(value) {
    setAnswers(prev=>({...prev,[current.id]:value}));
    if (!current.multiple) setStep(s=>s+1);
  }
  function toggleGenre(value) {
    const list = answers.genres || [];
    setAnswers(prev=>({...prev,genres:list.includes(value)?list.filter(x=>x!==value):[...list,value]}));
  }
  function next() { setStep(s=>s+1); }
  function back() { setStep(s=>Math.max(-1,s-1)); }
  function restart() { setAnswers({}); setStep(-1); setShowAll(false); }
  function toggleSave(id) { setSaved(prev=>prev.includes(id)?prev.filter(x=>x!==id):[...prev,id]); }

  return <div className="app-shell">
    <header className="topbar">
      <a className="brand" href="#" onClick={e=>{e.preventDefault();restart();}}><span className="brand-mark"><Clapperboard size={19}/></span><span>PERDE <b>ARKASI</b></span></a>
      <div className="top-note"><span className="live-dot"/> Sana özel keşif alanı</div>
      <button className="saved-link" onClick={()=>setSavedOpen(v=>!v)}><Bookmark size={16}/> Kaydettiklerim <span>{saved.length}</span></button>
    </header>

    {step === -1 && <main className="hero">
      <div className="hero-copy">
        <div className="eyebrow"><Sparkles size={14}/> İZLEME LİSTENİN YENİ HALİ</div>
        <h1>Bu akşam<br/><em>ne izlesek?</em></h1>
        <p>Ne sevdiğini birkaç soruda anlayalım. Sana gerçekten uyabilecek film ve dizileri birlikte keşfedelim.</p>
        <button className="primary-btn" onClick={()=>setStep(0)}>Bana öner <ArrowRight size={18}/></button>
        <div className="hero-meta"><span><Film size={15}/> Film</span><i/> <span><Tv size={15}/> Dizi</span><i/> <span><Heart size={15}/> Zevkine göre</span></div>
      </div>
      <div className="hero-art" aria-label="Film gecesi atmosferi">
        <div className="art-glow"/><div className="art-frame frame-one"><span>01</span><b>THE<br/>STORY</b></div><div className="art-frame frame-two"><span>02</span><b>YOUR<br/>NEXT<br/>FAVORITE</b></div><div className="art-orbit"/><div className="art-caption">HER HİKÂYE<br/>BİR YERDE BAŞLAR</div>
      </div>
      <div className="hero-bottom"><span>01 / KENDİNİ KEŞFET</span><span>İYİ BİR HİKÂYE, DOĞRU SEÇİMLE BAŞLAR.</span></div>
    </main>}

    {step >= 0 && !isResults && current && <main className="quiz-wrap">
      <div className="quiz-top"><button className="back-btn" onClick={back}><ArrowLeft size={17}/> Geri</button><span>ZEVKİNİ TANIYALIM</span><button className="exit-btn" onClick={restart}>Başa dön <RotateCcw size={14}/></button></div>
      <div className="progress"><div style={{width:`${Math.min(100,((step+1)/questions.length)*100)}%`}}/></div>
      <section className="question-area">
        <div className="question-count">SORU {String(step+1).padStart(2,'0')} <span>/ {String(questions.length).padStart(2,'0')}</span></div>
        <h2>{current.title}</h2><p>{current.subtitle}</p>
        <div className={`option-grid ${current.multiple?'genre-grid':''}`}>
          {current.options.map((option,i)=>{
            const [value,label,desc] = option;
            const active = current.multiple ? (answers.genres||[]).includes(value) : selected===value;
            return <button key={value} className={`option-card ${active?'active':''}`} onClick={()=>current.multiple?toggleGenre(value):choose(value)}>
              <span className="option-indicator">{active?'✓':String(i+1).padStart(2,'0')}</span><span className="option-text"><b>{label}</b>{desc&&<small>{desc}</small>}</span>
            </button>;
          })}
        </div>
        {current.multiple && <div className="multi-footer"><span>{(answers.genres||[]).length} tür seçildi</span><button className="primary-btn" onClick={next}>Devam et <ArrowRight size={17}/></button></div>}
      </section>
      <div className="quiz-foot"><span>PERDE ARKASI / KİŞİSEL KEŞİF</span><span>HER CEVAP ÖNERİLERİ ŞEKİLLENDİRİR</span></div>
    </main>}

    {isResults && <main className="results-wrap">
      <div className="results-heading"><div><div className="eyebrow"><Sparkles size={14}/> SEÇİMLERİNE GÖRE HAZIRLANDI</div><h1>Bu üçlüye <em>bir şans ver.</em></h1><p>Yanıtlarına en çok uyan yapımları senin için sıraladık.</p></div><button className="restart-btn" onClick={restart}><RotateCcw size={15}/> Yeniden keşfet</button></div>
      <div className="results-list">
        {(showAll?results:results.slice(0,3)).slice(0,showAll?results.length:3).map((item,index)=><article className={`result-card rank-${index+1}`} key={item.id}>
          <div className="rank-number">0{index+1}</div><Poster item={item} large/>
          <div className="result-info"><div className="result-kicker">{item.type==='film'?'SİNEMA':'DİZİ'} <span/> {item.year}</div><h2>{item.title}</h2><p>{item.description}</p><div className="tags">{item.genres.slice(0,3).map(g=><span key={g}>{g}</span>)}</div><div className="result-meta">{item.duration} <span>•</span> {item.popularity}</div></div>
          <button className={`save-btn ${saved.includes(item.id)?'is-saved':''}`} onClick={()=>toggleSave(item.id)} aria-label="Kaydet"><Heart size={19} fill={saved.includes(item.id)?'currentColor':'none'}/></button>
        </article>)}
      </div>
      {results.length>3&&<button className="more-btn" onClick={()=>setShowAll(v=>!v)}>{showAll?'İlk üç öneriye dön':'Diğer önerileri de gör'} <ArrowRight size={16}/></button>}
      <p className="prototype-note">Bu ilk sürüm örnek bir katalogla çalışıyor. Daha geniş ve güncel film/dizi kataloğu sonraki aşamada eklenecek.</p>
    </main>}

    {savedOpen && <div className="saved-drawer"><div className="drawer-head"><h3>Kaydettiklerin</h3><button onClick={()=>setSavedOpen(false)}>Kapat ×</button></div>{saved.length===0?<p>Henüz kaydettiğin bir yapım yok. Öneriler arasından kalp simgesine dokunabilirsin.</p>:saved.map(id=>{const item=catalog.find(x=>x.id===id);return <div className="saved-item" key={id}><b>{item.title}</b><span>{item.year} · {item.type==='film'?'Film':'Dizi'}</span><button onClick={()=>toggleSave(id)}>Kaldır</button></div>;})}</div>}
    <footer className="site-footer"><span>© 2026 PERDE ARKASI</span><span>İYİ SEYİRLER.</span></footer>
  </div>;
}

export default App;