import { useState, useEffect } from "react";

/* ─────────────────────────────────────────────
   DONNÉES INITIALES
───────────────────────────────────────────── */
const INITIAL_TASKS = [
  { id: 1,  label: "Ranger sa chambre",    emoji: "🛏️", points: 10, category: "maison"  },
  { id: 2,  label: "Mettre la table",      emoji: "🍽️", points: 5,  category: "maison"  },
  { id: 3,  label: "Faire la vaisselle",   emoji: "🧽", points: 8,  category: "maison"  },
  { id: 4,  label: "Passer l'aspirateur", emoji: "🧹", points: 12, category: "maison"  },
  { id: 5,  label: "Devoirs de maths",     emoji: "📐", points: 15, category: "devoirs" },
  { id: 6,  label: "Devoirs de français",  emoji: "📝", points: 15, category: "devoirs" },
  { id: 7,  label: "Lecture 20 min",       emoji: "📖", points: 10, category: "devoirs" },
  { id: 8,  label: "Révisions",            emoji: "🔄", points: 12, category: "devoirs" },
  { id: 9,  label: "Sortir les poubelles", emoji: "🗑️", points: 8,  category: "maison"  },
  { id: 10, label: "Arroser les plantes",  emoji: "🌿", points: 5,  category: "maison"  },
];
const INITIAL_REWARDS = [
  { id: 1, label: "30 min de jeux vidéo en plus", emoji: "🎮", cost: 30  },
  { id: 2, label: "Choisir le film du soir",       emoji: "🎬", cost: 25  },
  { id: 3, label: "Sortie glace",                  emoji: "🍦", cost: 50  },
  { id: 4, label: "Dormir chez un ami",             emoji: "🌙", cost: 80  },
  { id: 5, label: "Cadeau surprise",               emoji: "🎁", cost: 120 },
];
const DAYS         = ["Lun","Mar","Mer","Jeu","Ven","Sam","Dim"];
const EMOJIS       = ["⭐","🎯","🏆","💪","🌟","🔥","✨","🎉","🎈","🌈","🦄","🐶","🐱","🦊","🐸","🎮","📚","🎨","⚽","🎵","🍕","🍦","🍩","🎁","🌺","🏠","🛏️","🍽️","🧽","🧹","📐","📝","📖","🔄","🗑️","🌿"];
const CHILD_EMOJIS = ["👦","👧","🧒","🧑","🦊","🐱","🐶","🦄","⭐","🎮","⚽","🎨"];
const CHILD_COLORS = [
  { primary:"#f59e0b", secondary:"#ef4444", bg:"rgba(245,158,11,0.15)", border:"rgba(245,158,11,0.3)",  ring:"#f59e0b" },
  { primary:"#06b6d4", secondary:"#8b5cf6", bg:"rgba(6,182,212,0.15)",  border:"rgba(6,182,212,0.3)",   ring:"#06b6d4" },
];

const mkChild = (id, name, emoji) => ({
  id, name, emoji,
  tasks:         JSON.parse(JSON.stringify(INITIAL_TASKS)),
  rewards:       JSON.parse(JSON.stringify(INITIAL_REWARDS)),
  completions:   Array.from({ length: 7 }, () => []),
  totalPoints:   0,
  usedPoints:    0,
  rewardHistory: [],
});

const INITIAL_CHILDREN = [mkChild(1,"Enfant 1","👦"), mkChild(2,"Enfant 2","👧")];

/* ─────────────────────────────────────────────
   UTILS
───────────────────────────────────────────── */
function useLocalStorage(key, initial) {
  const [val, setVal] = useState(() => {
    try {
      const stored = localStorage.getItem(key);
      if (stored) return JSON.parse(stored);
    } catch {}
    return typeof initial === "function" ? initial() : initial;
  });
  useEffect(() => { try { localStorage.setItem(key, JSON.stringify(val)); } catch {} }, [key, val]);
  return [val, setVal];
}

/* ─────────────────────────────────────────────
   SOUS-COMPOSANTS
───────────────────────────────────────────── */
function StarRating({ points }) {
  const s = points >= 15 ? 3 : points >= 10 ? 2 : 1;
  return <span style={{ fontSize:10, color:"#f59e0b" }}>{"★".repeat(s)}{"☆".repeat(3-s)}</span>;
}

function ProgressRing({ value, max, size=72, color="#f59e0b" }) {
  const r = (size-10)/2, c = 2*Math.PI*r, p = Math.min(value/Math.max(max,1),1);
  return (
    <svg width={size} height={size} style={{ transform:"rotate(-90deg)" }}>
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="8"/>
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={color} strokeWidth="8"
        strokeDasharray={c} strokeDashoffset={c*(1-p)} strokeLinecap="round"
        style={{ transition:"stroke-dashoffset 0.6s ease" }}/>
    </svg>
  );
}

function EmojiPicker({ value, onChange, pool }) {
  const [open, setOpen] = useState(false);
  const list = pool || EMOJIS;
  return (
    <div style={{ position:"relative" }}>
      <button type="button" onClick={() => setOpen(o=>!o)}
        style={{ width:52,height:44,borderRadius:10,background:"rgba(255,255,255,0.1)",border:"1px solid rgba(255,255,255,0.2)",color:"white",fontSize:22,cursor:"pointer" }}>{value}</button>
      {open && (
        <div style={{ position:"absolute",top:50,left:0,zIndex:99,background:"#1e1b4b",border:"1px solid rgba(255,255,255,0.15)",borderRadius:14,padding:10,display:"flex",flexWrap:"wrap",gap:4,width:220,boxShadow:"0 8px 32px rgba(0,0,0,0.6)" }}>
          {list.map(e=>(
            <button type="button" key={e} onClick={()=>{onChange(e);setOpen(false);}}
              style={{ width:34,height:34,borderRadius:8,background:e===value?"rgba(245,158,11,0.3)":"transparent",border:"none",fontSize:18,cursor:"pointer" }}>{e}</button>
          ))}
        </div>
      )}
    </div>
  );
}

const INP = { borderRadius:10,padding:"9px 12px",background:"rgba(255,255,255,0.1)",border:"1px solid rgba(255,255,255,0.2)",color:"white",fontSize:14,outline:"none",fontFamily:"inherit",WebkitAppearance:"none" };

function TaskEditForm({ task, onSave, onDelete, onCancel, isNew }) {
  const [loc, setLoc] = useState({ ...task });
  return (
    <div style={{ background:"rgba(255,255,255,0.08)",borderRadius:14,padding:14,border:"1px solid rgba(245,158,11,0.3)",marginTop:6 }}>
      <div style={{ display:"flex",gap:8,marginBottom:8 }}>
        <EmojiPicker value={loc.emoji} onChange={e=>setLoc(l=>({...l,emoji:e}))}/>
        <input value={loc.label} onChange={e=>setLoc(l=>({...l,label:e.target.value}))} placeholder="Nom…" style={{ ...INP,flex:1 }}/>
      </div>
      <div style={{ display:"flex",gap:8,marginBottom:10 }}>
        <select value={loc.category} onChange={e=>setLoc(l=>({...l,category:e.target.value}))} style={{ ...INP,flex:1 }}>
          <option value="maison">🏠 Maison</option>
          <option value="devoirs">📚 Devoirs</option>
        </select>
        <div style={{ display:"flex",alignItems:"center",gap:6,background:"rgba(255,255,255,0.1)",borderRadius:10,padding:"0 10px",border:"1px solid rgba(255,255,255,0.2)" }}>
          <button type="button" onClick={()=>setLoc(l=>({...l,points:Math.max(5,l.points-5)}))} style={{ background:"none",border:"none",color:"white",fontSize:18,cursor:"pointer",padding:"4px 6px" }}>−</button>
          <span style={{ fontWeight:800,minWidth:52,textAlign:"center",fontSize:13 }}>{loc.points} pts</span>
          <button type="button" onClick={()=>setLoc(l=>({...l,points:l.points+5}))} style={{ background:"none",border:"none",color:"white",fontSize:18,cursor:"pointer",padding:"4px 6px" }}>+</button>
        </div>
      </div>
      <div style={{ display:"flex",gap:6 }}>
        {!isNew && <button type="button" onClick={()=>onDelete(loc.id)} style={{ flex:1,padding:"9px 0",borderRadius:10,background:"rgba(239,68,68,0.2)",border:"1px solid rgba(239,68,68,0.4)",color:"#f87171",fontWeight:700,fontSize:13,cursor:"pointer" }}>🗑</button>}
        <button type="button" onClick={onCancel} style={{ flex:1,padding:"9px 0",borderRadius:10,background:"rgba(255,255,255,0.1)",border:"none",color:"white",fontWeight:700,fontSize:13,cursor:"pointer" }}>Annuler</button>
        <button type="button" onClick={()=>onSave(loc)} style={{ flex:1,padding:"9px 0",borderRadius:10,background:"linear-gradient(135deg,#f59e0b,#ef4444)",border:"none",color:"white",fontWeight:800,fontSize:13,cursor:"pointer" }}>Enregistrer</button>
      </div>
    </div>
  );
}

function RewardEditForm({ reward, onSave, onDelete, onCancel, isNew }) {
  const [loc, setLoc] = useState({ ...reward });
  return (
    <div style={{ background:"rgba(255,255,255,0.08)",borderRadius:14,padding:14,border:"1px solid rgba(139,92,246,0.3)",marginTop:6 }}>
      <div style={{ display:"flex",gap:8,marginBottom:8 }}>
        <EmojiPicker value={loc.emoji} onChange={e=>setLoc(l=>({...l,emoji:e}))}/>
        <input value={loc.label} onChange={e=>setLoc(l=>({...l,label:e.target.value}))} placeholder="Nom…" style={{ ...INP,flex:1 }}/>
      </div>
      <div style={{ display:"flex",alignItems:"center",gap:8,marginBottom:10,background:"rgba(255,255,255,0.1)",borderRadius:10,padding:"0 12px",border:"1px solid rgba(255,255,255,0.2)",height:44 }}>
        <span style={{ fontSize:12,opacity:0.7,flex:1 }}>Coût en points</span>
        <button type="button" onClick={()=>setLoc(l=>({...l,cost:Math.max(5,l.cost-5)}))} style={{ background:"none",border:"none",color:"white",fontSize:18,cursor:"pointer",padding:"4px 6px" }}>−</button>
        <span style={{ fontWeight:800,minWidth:60,textAlign:"center",fontSize:13 }}>{loc.cost} pts</span>
        <button type="button" onClick={()=>setLoc(l=>({...l,cost:l.cost+5}))} style={{ background:"none",border:"none",color:"white",fontSize:18,cursor:"pointer",padding:"4px 6px" }}>+</button>
      </div>
      <div style={{ display:"flex",gap:6 }}>
        {!isNew && <button type="button" onClick={()=>onDelete(loc.id)} style={{ flex:1,padding:"9px 0",borderRadius:10,background:"rgba(239,68,68,0.2)",border:"1px solid rgba(239,68,68,0.4)",color:"#f87171",fontWeight:700,fontSize:13,cursor:"pointer" }}>🗑</button>}
        <button type="button" onClick={onCancel} style={{ flex:1,padding:"9px 0",borderRadius:10,background:"rgba(255,255,255,0.1)",border:"none",color:"white",fontWeight:700,fontSize:13,cursor:"pointer" }}>Annuler</button>
        <button type="button" onClick={()=>onSave(loc)} style={{ flex:1,padding:"9px 0",borderRadius:10,background:"linear-gradient(135deg,#8b5cf6,#ec4899)",border:"none",color:"white",fontWeight:800,fontSize:13,cursor:"pointer" }}>Enregistrer</button>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────
   APP PRINCIPALE
───────────────────────────────────────────── */
export default function App() {
  const today = new Date().getDay() === 0 ? 6 : new Date().getDay() - 1;
  const [view,           setView]           = useLocalStorage("tf_view", "parent");
  const [activeDay,      setActiveDay]      = useState(today);
  const [tab,            setTab]            = useState("tasks");
  const [children,       setChildren]       = useLocalStorage("tf_children", INITIAL_CHILDREN);
  const [celebrateTask,  setCelebrateTask]  = useState(null);
  const [claimedReward,  setClaimedReward]  = useState(null);
  const [confirmResetId, setConfirmResetId] = useState(null);
  const [editingTask,    setEditingTask]    = useState(null);
  const [showAddTask,    setShowAddTask]    = useState(false);
  const [editingReward,  setEditingReward]  = useState(null);
  const [showAddReward,  setShowAddReward]  = useState(false);
  const [editingChildId, setEditingChildId] = useState(null);
  const [tmpChildName,   setTmpChildName]   = useState("");
  const [tmpChildEmoji,  setTmpChildEmoji]  = useState("");

  const updateChild = (id, fn) => setChildren(cs => cs.map(c => c.id === id ? fn(c) : c));
  const child       = (id) => children.find(c => c.id === id);
  const activeChild = view !== "parent" ? child(Number(view)) : null;
  const activeColor = activeChild ? CHILD_COLORS[(activeChild.id - 1) % CHILD_COLORS.length] : CHILD_COLORS[0];

  const dayPoints    = (c, i) => c.completions[i].reduce((a,tid) => { const t=c.tasks.find(t=>t.id===tid); return a+(t?.points||0); }, 0);
  const weeklyPoints = (c)    => c.completions.reduce((a,ds) => a+ds.reduce((b,tid) => { const t=c.tasks.find(t=>t.id===tid); return b+(t?.points||0); },0), 0);

  const toggleTask = (taskId) => {
    if (!activeChild) return;
    const task = activeChild.tasks.find(t => t.id === taskId);
    if (!task) return;
    updateChild(activeChild.id, c => {
      const hasDone = c.completions[activeDay].includes(taskId);
      const comp = c.completions.map((ds,i) => i!==activeDay ? ds : hasDone ? ds.filter(x=>x!==taskId) : [...ds,taskId]);
      const delta = hasDone ? -task.points : task.points;
      if (delta > 0) { setCelebrateTask(task); setTimeout(()=>setCelebrateTask(null),1800); }
      return { ...c, completions:comp, totalPoints:c.totalPoints+delta };
    });
  };

  const claimReward = (reward) => {
    if (!activeChild) return;
    if (activeChild.totalPoints - activeChild.usedPoints < reward.cost) return;
    updateChild(activeChild.id, c => ({
      ...c,
      usedPoints:    c.usedPoints + reward.cost,
      rewardHistory: [{ ...reward, date:DAYS[activeDay], id:Date.now() }, ...c.rewardHistory],
    }));
    setClaimedReward(reward);
    setTimeout(()=>setClaimedReward(null), 2500);
  };

  const taskSave    = (cid,upd,isNew) => { updateChild(cid,c=>({...c,tasks:isNew?[...c.tasks,{...upd,id:Date.now()}]:c.tasks.map(t=>t.id===upd.id?upd:t)})); setEditingTask(null); setShowAddTask(false); };
  const taskDelete  = (cid,tid)       => { updateChild(cid,c=>({...c,tasks:c.tasks.filter(t=>t.id!==tid),completions:c.completions.map(ds=>ds.filter(x=>x!==tid))})); setEditingTask(null); };
  const rewardSave  = (cid,upd,isNew) => { updateChild(cid,c=>({...c,rewards:isNew?[...c.rewards,{...upd,id:Date.now()}]:c.rewards.map(r=>r.id===upd.id?upd:r)})); setEditingReward(null); setShowAddReward(false); };
  const rewardDelete= (cid,rid)       => { updateChild(cid,c=>({...c,rewards:c.rewards.filter(r=>r.id!==rid)})); setEditingReward(null); };
  const resetWeek   = (cid)           => { updateChild(cid,c=>({...c,completions:Array.from({length:7},()=>[]),totalPoints:0,usedPoints:0,rewardHistory:[]})); setConfirmResetId(null); };

  /* ── RENDER ── */
  return (
    <div style={{ minHeight:"100vh",minHeight:"100dvh",background:"linear-gradient(135deg,#0f0c29 0%,#302b63 50%,#24243e 100%)",fontFamily:"'Nunito',system-ui,sans-serif",color:"white",position:"relative",overflow:"hidden" }}>

      {/* bg orbs */}
      <div style={{ position:"fixed",inset:0,overflow:"hidden",pointerEvents:"none",zIndex:0 }}>
        {[...Array(10)].map((_,i)=>(
          <div key={i} style={{ position:"absolute",borderRadius:"50%",background:`radial-gradient(circle,${["#f59e0b33","#ec489933","#8b5cf633","#06b6d433"][i%4]} 0%,transparent 70%)`,width:`${140+(i*37)%180}px`,height:`${140+(i*37)%180}px`,top:`${(i*173)%100}%`,left:`${(i*97)%100}%`,transform:"translate(-50%,-50%)",animation:`float${i%3} ${8+i%5}s ease-in-out infinite` }}/>
        ))}
      </div>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700;800;900&display=swap');
        @keyframes float0{0%,100%{transform:translate(-50%,-50%) scale(1)}50%{transform:translate(-50%,-60%) scale(1.05)}}
        @keyframes float1{0%,100%{transform:translate(-50%,-50%) scale(1)}50%{transform:translate(-40%,-50%) scale(0.95)}}
        @keyframes float2{0%,100%{transform:translate(-50%,-50%) scale(1)}50%{transform:translate(-55%,-45%) scale(1.08)}}
        @keyframes celebrate{0%{transform:scale(0) rotate(-20deg);opacity:0}50%{transform:scale(1.2) rotate(5deg);opacity:1}80%{transform:scale(0.95) rotate(-2deg);opacity:1}100%{transform:scale(1) rotate(0);opacity:0}}
        @keyframes slideUp{from{transform:translateY(16px);opacity:0}to{transform:translateY(0);opacity:1}}
        .card{animation:slideUp 0.32s ease both}
        .trow{transition:transform 0.15s;cursor:pointer}.trow:active{transform:scale(0.97)}
        button{-webkit-tap-highlight-color:transparent}
        input::placeholder{color:rgba(255,255,255,0.3)}
        select option{background:#1e1b4b;color:white}
        ::-webkit-scrollbar{display:none}
      `}</style>

      {/* celebrate overlays */}
      {celebrateTask && (
        <div style={{ position:"fixed",inset:0,display:"flex",alignItems:"center",justifyContent:"center",zIndex:200,pointerEvents:"none" }}>
          <div style={{ background:"linear-gradient(135deg,#f59e0b,#ef4444)",borderRadius:24,padding:"28px 44px",textAlign:"center",boxShadow:"0 0 60px rgba(245,158,11,0.6)",animation:"celebrate 1.8s ease forwards" }}>
            <div style={{ fontSize:58 }}>{celebrateTask.emoji}</div>
            <div style={{ fontSize:24,fontWeight:900,marginTop:8 }}>Bravo ! 🎉</div>
            <div style={{ fontSize:16,marginTop:4 }}>+{celebrateTask.points} pts</div>
          </div>
        </div>
      )}
      {claimedReward && (
        <div style={{ position:"fixed",inset:0,display:"flex",alignItems:"center",justifyContent:"center",zIndex:200,pointerEvents:"none" }}>
          <div style={{ background:"linear-gradient(135deg,#8b5cf6,#ec4899)",borderRadius:24,padding:"28px 44px",textAlign:"center",boxShadow:"0 0 60px rgba(139,92,246,0.6)",animation:"celebrate 2.5s ease forwards" }}>
            <div style={{ fontSize:58 }}>{claimedReward.emoji}</div>
            <div style={{ fontSize:20,fontWeight:900,marginTop:8 }}>Récompense obtenue !</div>
            <div style={{ fontSize:14,marginTop:4,opacity:0.9 }}>{claimedReward.label}</div>
          </div>
        </div>
      )}

      <div style={{ position:"relative",zIndex:1,maxWidth:520,margin:"0 auto",padding:"0 14px 56px",paddingTop:"env(safe-area-inset-top,0px)" }}>

        {/* Header */}
        <div style={{ paddingTop:24,paddingBottom:4,textAlign:"center" }}>
          <div style={{ fontSize:30,fontWeight:900,letterSpacing:"-1px" }}>⭐ TaskFamily</div>
          <div style={{ fontSize:11,opacity:0.4,marginTop:1 }}>La famille qui progresse ensemble</div>
        </div>

        {/* View switcher */}
        <div style={{ display:"flex",gap:6,background:"rgba(255,255,255,0.07)",borderRadius:16,padding:5,margin:"10px 0" }}>
          <button type="button" onClick={()=>{setView("parent");setTab("tasks");}} style={{ flex:1,padding:"9px 4px",borderRadius:11,border:"none",background:view==="parent"?"linear-gradient(135deg,#f59e0b,#ef4444)":"transparent",color:"white",fontWeight:view==="parent"?800:600,fontSize:12,cursor:"pointer" }}>
            👨‍👩‍👧 Parent
          </button>
          {children.map((c,ci)=>{
            const col=CHILD_COLORS[ci%CHILD_COLORS.length]; const active=String(view)===String(c.id);
            return (
              <button type="button" key={c.id} onClick={()=>{setView(c.id);setTab("tasks");}} style={{ flex:1,padding:"9px 4px",borderRadius:11,border:"none",background:active?`linear-gradient(135deg,${col.primary},${col.secondary})`:"transparent",color:"white",fontWeight:active?800:600,fontSize:12,cursor:"pointer" }}>
                {c.emoji} {c.name.split(" ")[0]}
              </button>
            );
          })}
        </div>

        {/* ══════════════ PARENT VIEW ══════════════ */}
        {view === "parent" && (
          <div>
            {/* Children overview cards */}
            <div style={{ display:"flex",gap:9,marginBottom:12 }}>
              {children.map((c,ci)=>{
                const col=CHILD_COLORS[ci%CHILD_COLORS.length];
                const avail=c.totalPoints-c.usedPoints; const wp=weeklyPoints(c); const dp=dayPoints(c,activeDay);
                return (
                  <div key={c.id} className="card trow" onClick={()=>{setView(c.id);setTab("tasks");}} style={{ flex:1,background:col.bg,border:`1px solid ${col.border}`,borderRadius:18,padding:14,cursor:"pointer" }}>
                    <div style={{ display:"flex",alignItems:"center",gap:7,marginBottom:9 }}>
                      <span style={{ fontSize:24 }}>{c.emoji}</span>
                      <div><div style={{ fontWeight:800,fontSize:13 }}>{c.name}</div><div style={{ fontSize:9,opacity:0.4 }}>Tap →</div></div>
                    </div>
                    <div style={{ position:"relative",width:58,height:58,margin:"0 auto 9px" }}>
                      <ProgressRing value={avail} max={Math.max(avail,150)} size={58} color={col.ring}/>
                      <div style={{ position:"absolute",inset:0,display:"flex",alignItems:"center",justifyContent:"center",flexDirection:"column" }}>
                        <div style={{ fontSize:14,fontWeight:900,lineHeight:1 }}>{avail}</div>
                        <div style={{ fontSize:7,opacity:0.5 }}>pts</div>
                      </div>
                    </div>
                    <div style={{ textAlign:"center" }}>
                      <div style={{ fontSize:10,opacity:0.5 }}>Semaine</div>
                      <div style={{ fontSize:17,fontWeight:900,color:col.primary }}>{wp} pts</div>
                    </div>
                    <div style={{ marginTop:6,display:"flex",justifyContent:"space-between",fontSize:10,opacity:0.45 }}>
                      <span>Aujourd'hui</span><span style={{ fontWeight:700 }}>{dp} pts</span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Day selector */}
            <div style={{ display:"flex",gap:5,marginBottom:12,overflowX:"auto",paddingBottom:2 }}>
              {DAYS.map((d,i)=>{
                const isToday=i===today; const tdp=children.reduce((a,c)=>a+dayPoints(c,i),0);
                return (
                  <button type="button" key={i} onClick={()=>setActiveDay(i)} style={{ flex:"0 0 auto",minWidth:48,padding:"6px 4px",borderRadius:11,border:"none",background:activeDay===i?"linear-gradient(135deg,#8b5cf6,#ec4899)":isToday?"rgba(139,92,246,0.2)":"rgba(255,255,255,0.07)",color:"white",fontSize:10,fontWeight:activeDay===i?800:600,cursor:"pointer",outline:isToday&&activeDay!==i?"1px solid rgba(139,92,246,0.4)":"none" }}>
                    <div>{d}</div>
                    <div style={{ fontSize:11,marginTop:2,fontWeight:900,color:tdp>0?"#f59e0b":"rgba(255,255,255,0.2)" }}>{tdp||"–"}</div>
                  </button>
                );
              })}
            </div>

            {/* Comparison chart */}
            <div className="card" style={{ background:"rgba(255,255,255,0.07)",borderRadius:16,padding:16,marginBottom:12 }}>
              <div style={{ fontWeight:800,fontSize:13,marginBottom:12 }}>📊 Comparaison semaine</div>
              <div style={{ display:"flex",gap:7,alignItems:"flex-end",height:100 }}>
                {DAYS.map((d,i)=>{
                  const vals=children.map(c=>dayPoints(c,i));
                  const maxV=Math.max(...children.flatMap(c=>DAYS.map((_,ii)=>dayPoints(c,ii))),1);
                  return (
                    <div key={i} onClick={()=>setActiveDay(i)} style={{ flex:1,display:"flex",flexDirection:"column",alignItems:"center",gap:3,cursor:"pointer" }}>
                      <div style={{ width:"100%",display:"flex",gap:2,alignItems:"flex-end",justifyContent:"center" }}>
                        {children.map((c,ci)=>{
                          const col=CHILD_COLORS[ci%CHILD_COLORS.length]; const h=Math.round((vals[ci]/maxV)*76)+3;
                          return <div key={c.id} style={{ flex:1,height:`${h}px`,borderRadius:4,background:i===activeDay?`linear-gradient(180deg,${col.primary},${col.secondary})`:`${col.primary}88`,transition:"height 0.4s" }}/>;
                        })}
                      </div>
                      <div style={{ fontSize:10,opacity:i===activeDay?1:0.45,fontWeight:i===activeDay?800:400 }}>{d}</div>
                    </div>
                  );
                })}
              </div>
              <div style={{ display:"flex",gap:12,marginTop:8,justifyContent:"center" }}>
                {children.map((c,ci)=>{ const col=CHILD_COLORS[ci%CHILD_COLORS.length]; return <div key={c.id} style={{ display:"flex",alignItems:"center",gap:5,fontSize:10 }}><div style={{ width:9,height:9,borderRadius:3,background:col.primary }}/>{c.emoji} {c.name}</div>; })}
              </div>
            </div>

            {/* Leaderboard */}
            <div className="card" style={{ background:"rgba(255,255,255,0.07)",borderRadius:16,padding:16,marginBottom:12 }}>
              <div style={{ fontWeight:800,fontSize:13,marginBottom:10 }}>🏆 Classement semaine</div>
              {[...children].sort((a,b)=>weeklyPoints(b)-weeklyPoints(a)).map((c,rank)=>{
                const col=CHILD_COLORS[(c.id-1)%CHILD_COLORS.length]; const wp=weeklyPoints(c); const avail=c.totalPoints-c.usedPoints;
                return (
                  <div key={c.id} style={{ display:"flex",alignItems:"center",gap:10,padding:"9px 11px",borderRadius:13,background:rank===0?"rgba(245,158,11,0.1)":"rgba(255,255,255,0.04)",marginBottom:5,border:rank===0?"1px solid rgba(245,158,11,0.25)":"1px solid transparent" }}>
                    <span style={{ fontSize:20 }}>{rank===0?"🥇":"🥈"}</span>
                    <span style={{ fontSize:22 }}>{c.emoji}</span>
                    <div style={{ flex:1 }}>
                      <div style={{ fontWeight:800,fontSize:13 }}>{c.name}</div>
                      <div style={{ fontSize:10,opacity:0.5 }}>{avail} pts disponibles</div>
                    </div>
                    <div style={{ textAlign:"right" }}>
                      <div style={{ fontSize:18,fontWeight:900,color:col.primary }}>{wp}</div>
                      <div style={{ fontSize:9,opacity:0.4 }}>pts semaine</div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Settings button */}
            <button type="button" onClick={()=>setTab(t=>t==="settings"?"tasks":"settings")} style={{ width:"100%",padding:12,borderRadius:14,background:"rgba(255,255,255,0.07)",border:"1px solid rgba(255,255,255,0.1)",color:"white",fontWeight:700,fontSize:13,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",gap:8,marginBottom:12 }}>
              ⚙️ Paramètres {tab==="settings"?"▲":"▼"}
            </button>

            {/* Settings panel */}
            {tab==="settings" && children.map((c,ci)=>{
              const col=CHILD_COLORS[ci%CHILD_COLORS.length];
              return (
                <div key={c.id} className="card" style={{ background:"rgba(255,255,255,0.06)",borderRadius:18,padding:16,marginBottom:14,border:`1px solid ${col.border}` }}>
                  {/* child identity */}
                  <div style={{ display:"flex",alignItems:"center",gap:9,marginBottom:12 }}>
                    <span style={{ fontSize:26 }}>{c.emoji}</span>
                    {editingChildId===c.id ? (
                      <div style={{ flex:1,display:"flex",gap:6 }}>
                        <EmojiPicker value={tmpChildEmoji} onChange={setTmpChildEmoji} pool={CHILD_EMOJIS}/>
                        <input value={tmpChildName} onChange={e=>setTmpChildName(e.target.value)} style={{ ...INP,flex:1 }} autoFocus/>
                        <button type="button" onClick={()=>{updateChild(c.id,ch=>({...ch,name:tmpChildName||ch.name,emoji:tmpChildEmoji||ch.emoji}));setEditingChildId(null);}} style={{ padding:"0 12px",borderRadius:10,background:"linear-gradient(135deg,#f59e0b,#ef4444)",border:"none",color:"white",fontWeight:800,cursor:"pointer" }}>✓</button>
                        <button type="button" onClick={()=>setEditingChildId(null)} style={{ padding:"0 10px",borderRadius:10,background:"rgba(255,255,255,0.1)",border:"none",color:"white",cursor:"pointer" }}>✕</button>
                      </div>
                    ) : (
                      <>
                        <div style={{ flex:1,fontWeight:800,fontSize:15 }}>{c.name}</div>
                        <button type="button" onClick={()=>{setEditingChildId(c.id);setTmpChildName(c.name);setTmpChildEmoji(c.emoji);}} style={{ padding:"6px 12px",borderRadius:9,background:"rgba(255,255,255,0.1)",border:"none",color:"white",fontWeight:700,fontSize:11,cursor:"pointer" }}>Modifier</button>
                      </>
                    )}
                  </div>

                  {/* tasks */}
                  <div style={{ fontWeight:800,fontSize:12,marginBottom:7 }}>✅ Tâches</div>
                  {c.tasks.map(task=>(
                    <div key={task.id} style={{ marginBottom:4 }}>
                      <div onClick={()=>setEditingTask(editingTask?.cid===c.id&&editingTask?.id===task.id?null:{...task,cid:c.id})} style={{ display:"flex",alignItems:"center",gap:8,background:"rgba(255,255,255,0.05)",borderRadius:10,padding:"8px 10px",cursor:"pointer" }}>
                        <span style={{ fontSize:16 }}>{task.emoji}</span>
                        <span style={{ flex:1,fontSize:12,fontWeight:600 }}>{task.label}</span>
                        <span style={{ fontSize:10,color:col.primary,fontWeight:700 }}>{task.points}pts</span>
                        <span style={{ fontSize:10,opacity:0.35 }}>{task.category==="maison"?"🏠":"📚"}</span>
                        <span style={{ fontSize:10,opacity:0.35 }}>{editingTask?.cid===c.id&&editingTask?.id===task.id?"▲":"▼"}</span>
                      </div>
                      {editingTask?.cid===c.id&&editingTask?.id===task.id&&<TaskEditForm task={editingTask} onSave={upd=>taskSave(c.id,upd,false)} onDelete={tid=>taskDelete(c.id,tid)} onCancel={()=>setEditingTask(null)} isNew={false}/>}
                    </div>
                  ))}
                  {showAddTask!==c.id
                    ? <button type="button" onClick={()=>setShowAddTask(c.id)} style={{ width:"100%",padding:9,borderRadius:10,background:`${col.primary}11`,border:`2px dashed ${col.border}`,color:col.primary,fontWeight:700,fontSize:11,cursor:"pointer",marginTop:4,marginBottom:10 }}>+ Tâche</button>
                    : <div style={{ marginBottom:10 }}><TaskEditForm task={{label:"",emoji:"⭐",points:10,category:"maison"}} onSave={upd=>taskSave(c.id,upd,true)} onDelete={()=>{}} onCancel={()=>setShowAddTask(false)} isNew={true}/></div>
                  }

                  {/* rewards */}
                  <div style={{ fontWeight:800,fontSize:12,marginBottom:7 }}>🎁 Récompenses</div>
                  {c.rewards.map(r=>(
                    <div key={r.id} style={{ marginBottom:4 }}>
                      <div onClick={()=>setEditingReward(editingReward?.cid===c.id&&editingReward?.id===r.id?null:{...r,cid:c.id})} style={{ display:"flex",alignItems:"center",gap:8,background:"rgba(255,255,255,0.05)",borderRadius:10,padding:"8px 10px",cursor:"pointer" }}>
                        <span style={{ fontSize:16 }}>{r.emoji}</span>
                        <span style={{ flex:1,fontSize:12,fontWeight:600 }}>{r.label}</span>
                        <span style={{ fontSize:10,color:"#8b5cf6",fontWeight:700 }}>{r.cost}pts</span>
                        <span style={{ fontSize:10,opacity:0.35 }}>{editingReward?.cid===c.id&&editingReward?.id===r.id?"▲":"▼"}</span>
                      </div>
                      {editingReward?.cid===c.id&&editingReward?.id===r.id&&<RewardEditForm reward={editingReward} onSave={upd=>rewardSave(c.id,upd,false)} onDelete={rid=>rewardDelete(c.id,rid)} onCancel={()=>setEditingReward(null)} isNew={false}/>}
                    </div>
                  ))}
                  {showAddReward!==c.id
                    ? <button type="button" onClick={()=>setShowAddReward(c.id)} style={{ width:"100%",padding:9,borderRadius:10,background:"rgba(139,92,246,0.08)",border:"2px dashed rgba(139,92,246,0.3)",color:"#8b5cf6",fontWeight:700,fontSize:11,cursor:"pointer",marginTop:4,marginBottom:10 }}>+ Récompense</button>
                    : <div style={{ marginBottom:10 }}><RewardEditForm reward={{label:"",emoji:"🎁",cost:30}} onSave={upd=>rewardSave(c.id,upd,true)} onDelete={()=>{}} onCancel={()=>setShowAddReward(false)} isNew={true}/></div>
                  }

                  {/* reset */}
                  {confirmResetId!==c.id
                    ? <button type="button" onClick={()=>setConfirmResetId(c.id)} style={{ width:"100%",padding:9,borderRadius:10,background:"rgba(239,68,68,0.1)",border:"1px solid rgba(239,68,68,0.2)",color:"#f87171",fontWeight:700,fontSize:11,cursor:"pointer" }}>🔄 Nouvelle semaine pour {c.name}</button>
                    : <div style={{ background:"rgba(239,68,68,0.1)",borderRadius:11,padding:10 }}>
                        <div style={{ fontSize:11,color:"#f87171",fontWeight:700,marginBottom:7 }}>⚠️ Confirmer remise à zéro ?</div>
                        <div style={{ display:"flex",gap:6 }}>
                          <button type="button" onClick={()=>setConfirmResetId(null)} style={{ flex:1,padding:"8px 0",borderRadius:9,background:"rgba(255,255,255,0.1)",border:"none",color:"white",fontWeight:700,cursor:"pointer",fontSize:12 }}>Annuler</button>
                          <button type="button" onClick={()=>resetWeek(c.id)} style={{ flex:1,padding:"8px 0",borderRadius:9,background:"rgba(239,68,68,0.3)",border:"1px solid rgba(239,68,68,0.5)",color:"#f87171",fontWeight:800,cursor:"pointer",fontSize:12 }}>Confirmer</button>
                        </div>
                      </div>
                  }
                </div>
              );
            })}
          </div>
        )}

        {/* ══════════════ CHILD VIEW ══════════════ */}
        {activeChild && (
          <div>
            {/* points banner */}
            <div className="card" style={{ background:activeColor.bg,border:`1px solid ${activeColor.border}`,borderRadius:18,padding:"12px 14px",marginBottom:11,display:"flex",alignItems:"center",gap:11 }}>
              <div style={{ position:"relative",width:62,height:62,flexShrink:0 }}>
                <ProgressRing value={activeChild.totalPoints-activeChild.usedPoints} max={Math.max(activeChild.totalPoints-activeChild.usedPoints,150)} size={62} color={activeColor.ring}/>
                <div style={{ position:"absolute",inset:0,display:"flex",alignItems:"center",justifyContent:"center",flexDirection:"column" }}>
                  <div style={{ fontSize:15,fontWeight:900,lineHeight:1 }}>{activeChild.totalPoints-activeChild.usedPoints}</div>
                  <div style={{ fontSize:7,opacity:0.5 }}>pts</div>
                </div>
              </div>
              <div style={{ flex:1 }}>
                <div style={{ fontSize:11,opacity:0.55 }}>Bonjour, <strong>{activeChild.name}</strong> {activeChild.emoji}</div>
                <div style={{ fontSize:19,fontWeight:900,marginTop:1 }}>{activeChild.totalPoints-activeChild.usedPoints} points</div>
                <div style={{ fontSize:10,opacity:0.4,marginTop:1 }}>Total: {activeChild.totalPoints} · Utilisés: {activeChild.usedPoints}</div>
              </div>
              <div style={{ fontSize:28 }}>🏆</div>
            </div>

            {/* day selector */}
            <div style={{ display:"flex",gap:5,marginBottom:11,overflowX:"auto",paddingBottom:2 }}>
              {DAYS.map((d,i)=>{
                const dp=dayPoints(activeChild,i); const isToday=i===today;
                return (
                  <button type="button" key={i} onClick={()=>setActiveDay(i)} style={{ flex:"0 0 auto",minWidth:48,padding:"6px 4px",borderRadius:11,border:"none",background:activeDay===i?`linear-gradient(135deg,${activeColor.primary},${activeColor.secondary})`:isToday?"rgba(139,92,246,0.2)":"rgba(255,255,255,0.07)",color:"white",fontSize:10,fontWeight:activeDay===i?800:600,cursor:"pointer" }}>
                    <div>{d}</div>
                    <div style={{ fontSize:11,marginTop:2,fontWeight:900,color:dp>0?activeColor.primary:"rgba(255,255,255,0.2)" }}>{dp||"–"}</div>
                  </button>
                );
              })}
            </div>

            {/* tabs */}
            <div style={{ display:"flex",gap:5,marginBottom:11 }}>
              {[["tasks","✅ Tâches"],["rewards","🎁 Récompenses"],["bilan","📊 Bilan"]].map(([t,label])=>(
                <button type="button" key={t} onClick={()=>setTab(t)} style={{ flex:1,padding:"8px 2px",borderRadius:10,border:"none",fontSize:11,fontWeight:700,cursor:"pointer",background:tab===t?"rgba(255,255,255,0.13)":"rgba(255,255,255,0.05)",color:tab===t?"white":"rgba(255,255,255,0.4)",borderBottom:tab===t?`2px solid ${activeColor.primary}`:"2px solid transparent" }}>{label}</button>
              ))}
            </div>

            {/* TASKS */}
            {tab==="tasks" && (
              <div>
                {[{cat:"maison",label:"Tâches ménagères",emoji:"🏠"},{cat:"devoirs",label:"Devoirs & Révisions",emoji:"📚"}].map(({cat,label,emoji})=>{
                  const items=activeChild.tasks.filter(t=>t.category===cat);
                  const doneCount=activeChild.completions[activeDay].filter(id=>activeChild.tasks.find(t=>t.id===id)?.category===cat).length;
                  return (
                    <div key={cat} style={{ marginBottom:14 }}>
                      <div style={{ display:"flex",alignItems:"center",gap:6,marginBottom:8 }}>
                        <span style={{ fontSize:16 }}>{emoji}</span>
                        <span style={{ fontWeight:800,fontSize:13 }}>{label}</span>
                        <span style={{ marginLeft:"auto",fontSize:10,opacity:0.4 }}>{doneCount}/{items.length}</span>
                      </div>
                      <div style={{ display:"flex",flexDirection:"column",gap:6 }}>
                        {items.map(task=>{
                          const isDone=activeChild.completions[activeDay].includes(task.id);
                          const dc=cat==="maison"?"#22c55e":"#8b5cf6";
                          return (
                            <button type="button" key={task.id} onClick={()=>toggleTask(task.id)} className="trow" style={{ display:"flex",alignItems:"center",gap:10,background:isDone?`${dc}22`:"rgba(255,255,255,0.06)",border:isDone?`1px solid ${dc}44`:"1px solid rgba(255,255,255,0.1)",borderRadius:12,padding:"10px 12px",color:"white",textAlign:"left",width:"100%",cursor:"pointer" }}>
                              <div style={{ width:34,height:34,borderRadius:9,background:isDone?`${dc}33`:"rgba(255,255,255,0.1)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:17,flexShrink:0 }}>{task.emoji}</div>
                              <div style={{ flex:1 }}>
                                <div style={{ fontWeight:700,fontSize:12,textDecoration:isDone?"line-through":"none",opacity:isDone?0.5:1 }}>{task.label}</div>
                                <div style={{ fontSize:10,opacity:0.4,marginTop:1 }}><StarRating points={task.points}/> {task.points} pts</div>
                              </div>
                              <div style={{ width:22,height:22,borderRadius:6,background:isDone?dc:"rgba(255,255,255,0.1)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:12,flexShrink:0 }}>{isDone?"✓":""}</div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* REWARDS */}
            {tab==="rewards" && (
              <div>
                <div style={{ marginBottom:10,fontSize:12,opacity:0.55,textAlign:"center" }}>
                  Tu as <span style={{ color:activeColor.primary,fontWeight:900,fontSize:15 }}>{activeChild.totalPoints-activeChild.usedPoints}</span> points 🌟
                </div>
                {activeChild.rewards.map(r=>{
                  const canClaim=(activeChild.totalPoints-activeChild.usedPoints)>=r.cost;
                  return (
                    <div key={r.id} className="card" style={{ display:"flex",alignItems:"center",gap:12,background:canClaim?"rgba(255,255,255,0.09)":"rgba(255,255,255,0.04)",border:canClaim?`1px solid ${activeColor.border}`:"1px solid rgba(255,255,255,0.06)",borderRadius:14,padding:"11px 13px",opacity:canClaim?1:0.5,marginBottom:7 }}>
                      <div style={{ fontSize:30 }}>{r.emoji}</div>
                      <div style={{ flex:1 }}>
                        <div style={{ fontWeight:700,fontSize:12 }}>{r.label}</div>
                        <div style={{ fontSize:11,marginTop:2 }}><span style={{ color:activeColor.primary,fontWeight:800 }}>{r.cost} pts</span>{canClaim&&<span style={{ color:"#22c55e",marginLeft:5 }}>✓</span>}</div>
                      </div>
                      <button type="button" onClick={()=>claimReward(r)} disabled={!canClaim} style={{ padding:"8px 11px",borderRadius:9,border:"none",background:canClaim?`linear-gradient(135deg,${activeColor.primary},${activeColor.secondary})`:"rgba(255,255,255,0.1)",color:"white",fontWeight:800,fontSize:11,cursor:canClaim?"pointer":"not-allowed" }}>
                        {canClaim?"Obtenir":"🔒"}
                      </button>
                    </div>
                  );
                })}
                {activeChild.rewardHistory.length>0&&(
                  <div style={{ marginTop:14 }}>
                    <div style={{ fontWeight:800,fontSize:11,marginBottom:6,opacity:0.5 }}>Historique</div>
                    {activeChild.rewardHistory.slice(0,5).map(r=>(
                      <div key={r.id} style={{ display:"flex",alignItems:"center",gap:8,background:"rgba(255,255,255,0.05)",borderRadius:9,padding:"7px 10px",marginBottom:4 }}>
                        <span style={{ fontSize:16 }}>{r.emoji}</span>
                        <span style={{ flex:1,fontSize:11 }}>{r.label}</span>
                        <span style={{ fontSize:10,opacity:0.35 }}>−{r.cost}pts</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* BILAN */}
            {tab==="bilan" && (
              <div>
                <div className="card" style={{ background:"linear-gradient(135deg,rgba(139,92,246,0.2),rgba(236,72,153,0.15))",border:"1px solid rgba(139,92,246,0.3)",borderRadius:18,padding:16,marginBottom:11,textAlign:"center" }}>
                  <div style={{ fontSize:11,opacity:0.55,marginBottom:2 }}>Points cette semaine</div>
                  <div style={{ fontSize:44,fontWeight:900,color:activeColor.primary }}>{weeklyPoints(activeChild)}</div>
                  <div style={{ fontSize:11,opacity:0.4 }}>points ⭐</div>
                </div>
                <div className="card" style={{ background:"rgba(255,255,255,0.07)",borderRadius:15,padding:14,marginBottom:11 }}>
                  <div style={{ fontWeight:800,marginBottom:10,fontSize:12 }}>Points par jour</div>
                  <div style={{ display:"flex",gap:6,alignItems:"flex-end",height:88 }}>
                    {DAYS.map((d,i)=>{
                      const dp=dayPoints(activeChild,i); const maxV=Math.max(...DAYS.map((_,ii)=>dayPoints(activeChild,ii)),1); const h=Math.round((dp/maxV)*72)+3;
                      return (
                        <div key={i} onClick={()=>{setActiveDay(i);setTab("tasks");}} style={{ flex:1,display:"flex",flexDirection:"column",alignItems:"center",gap:3,cursor:"pointer" }}>
                          <div style={{ fontSize:9,fontWeight:800,color:dp>0?activeColor.primary:"rgba(255,255,255,0.15)" }}>{dp||""}</div>
                          <div style={{ width:"100%",height:`${h}px`,borderRadius:4,background:i===activeDay?`linear-gradient(180deg,${activeColor.primary},${activeColor.secondary})`:dp>0?`${activeColor.primary}77`:"rgba(255,255,255,0.1)",transition:"height 0.4s" }}/>
                          <div style={{ fontSize:9,opacity:i===activeDay?1:0.4,fontWeight:i===activeDay?800:400 }}>{d}</div>
                        </div>
                      );
                    })}
                  </div>
                </div>
                <div className="card" style={{ display:"flex",gap:8,marginBottom:11 }}>
                  {[{label:"Ménage",emoji:"🏠",color:"#22c55e",cat:"maison"},{label:"Devoirs",emoji:"📚",color:"#8b5cf6",cat:"devoirs"}].map(({label,emoji,color,cat})=>{
                    let count=0,pts=0;
                    activeChild.completions.forEach(ds=>ds.forEach(id=>{const t=activeChild.tasks.find(t=>t.id===id);if(t?.category===cat){count++;pts+=t.points;}}));
                    return (
                      <div key={cat} style={{ flex:1,background:`${color}22`,border:`1px solid ${color}44`,borderRadius:13,padding:12,textAlign:"center" }}>
                        <div style={{ fontSize:22 }}>{emoji}</div>
                        <div style={{ fontWeight:800,fontSize:17,color,marginTop:2 }}>{pts}</div>
                        <div style={{ fontSize:9,opacity:0.5 }}>pts · {count}</div>
                        <div style={{ fontSize:10,fontWeight:700,marginTop:1 }}>{label}</div>
                      </div>
                    );
                  })}
                </div>
                <div className="card" style={{ background:"rgba(245,158,11,0.08)",border:"1px solid rgba(245,158,11,0.2)",borderRadius:13,padding:12 }}>
                  <div style={{ fontWeight:800,fontSize:11,marginBottom:4 }}>💬 Message de la semaine</div>
                  <div style={{ fontSize:12 }}>
                    {weeklyPoints(activeChild)>=100?"🌟 Excellent travail ! Tu mérites une belle récompense.":
                     weeklyPoints(activeChild)>=50?"👍 Bien joué ! On peut encore progresser.":
                     "💪 C'est un début, ne lâche pas ! Chaque tâche compte."}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
