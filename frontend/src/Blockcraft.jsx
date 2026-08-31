import React, { useState, useEffect } from 'react';
import './Blockcraft.css';

// Retro 8-bit Sound Generator using Web Audio API
const playSound = (type) => {
  try {
    const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.connect(gain);
    gain.connect(audioCtx.destination);

    if (type === 'click') {
      osc.type = 'square';
      osc.frequency.setValueAtTime(440, audioCtx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(880, audioCtx.currentTime + 0.08);
      gain.gain.setValueAtTime(0.1, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.08);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.08);
    } else if (type === 'mine') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(150, audioCtx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(40, audioCtx.currentTime + 0.15);
      gain.gain.setValueAtTime(0.15, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.15);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.15);
    }
  } catch (e) {
    // AudioContext blocked safeguard
  }
};

export default function Blockcraft() {
  const [isNight, setIsNight] = useState(false);
  const [toastMsg, setToastMsg] = useState('');
  
  // 1. DYNAMIC VILLAGERS
  const villagerPool = [
    { name: "SHOPKEEP", role: "Sells starter fits", codes: ["VOLT10", "STREET15", "FRESH20"], line: "Fresh stock just loaded! Use code" },
    { name: "BLACKSMITH", role: "Forges heavyweight gear", codes: ["FORGE2", "HEAVY50", "IRON10"], line: "Armor up for the weekend. Try code" },
    { name: "WANDERER", role: "Knows secret archives", codes: ["SECRET01", "VOID99", "DARKDROP"], line: "Found a hidden ledger. Enter code" },
    { name: "ALCHEMIST", role: "Brewing midnight discounts", codes: ["POTION5", "ELIXIR12", "GLOW30"], line: "The brew is ready. Claim your discount:" }
  ];
  const [activeVillagers, setActiveVillagers] = useState([]);
  const [activeBubble, setActiveBubble] = useState(null);

  // 2. DYNAMIC MINING GRID
  const [mineBlocks, setMineBlocks] = useState({});
  const [minedState, setMinedState] = useState({});
  const [minedCount, setMinedCount] = useState(0);

  // 3. EXPANDED MODULAR WARDROBE (CRAFT YOUR FIT)
  const wardrobeCatalog = {
    tops: [
      { id: 't1', name: 'Oversized Anime Tee', icon: '👕', value: 1299 },
      { id: 't2', name: 'Heavyweight Graphic Hoodie', icon: '🧥', value: 2499 },
      { id: 't3', name: 'Vintage Acid Wash Tee', icon: '👕', value: 1499 },
      { id: 't4', name: 'Boxy Fit Flannel Shirt', icon: '👔', value: 1999 }
    ],
    bottoms: [
      { id: 'b1', name: 'Slim Fit Chinos', icon: '👖', value: 1899 },
      { id: 'b2', name: 'Raw Denim Jeans', icon: '👖', value: 3499 },
      { id: 'b3', name: 'Cargo Utility Pants', icon: '👖', value: 2799 },
      { id: 'b4', name: 'Relaxed Track Joggers', icon: '👖', value: 1599 }
    ],
    outerwear: [
      { id: 'o1', name: 'Oversized Denim Jacket', icon: '🧥', value: 3499 },
      { id: 'o2', name: 'Puffer Bomber Vest', icon: '🦺', value: 2999 },
      { id: 'o3', name: 'None / Skip Outerwear', icon: '❌', value: 0 }
    ],
    accessories: [
      { id: 'a1', name: 'Haikyuu!! Edition Jersey', icon: '🧢', value: 999 },
      { id: 'a2', name: 'Minimalist Beanie', icon: '🧶', value: 699 },
      { id: 'a3', name: 'Crossbody Utility Bag', icon: '🎒', value: 1299 },
      { id: 'a4', name: 'None / Skip Accessory', icon: '❌', value: 0 }
    ]
  };

  const [selectedTop, setSelectedTop] = useState(wardrobeCatalog.tops[0]);
  const [selectedBottom, setSelectedBottom] = useState(wardrobeCatalog.bottoms[0]);
  const [selectedOuter, setSelectedOuter] = useState(wardrobeCatalog.outerwear[2]);
  const [selectedAcc, setSelectedAcc] = useState(wardrobeCatalog.accessories[0]);
  const [craftedBundle, setCraftedBundle] = useState(null);

  // 4. DYNAMIC XP & LEVEL PROGRESSION
  const [xp, setXp] = useState(650);
  const [level, setLevel] = useState(3);
  const xpNeeded = level * 350;

  // 5. DYNAMIC LEADERBOARD
  const [leaderboard, setLeaderboard] = useState([
    { name: 'xX_StreetKing_Xx', score: 48200 },
    { name: 'denim_diva', score: 39100 },
    { name: 'fit_forager', score: 31750 },
    { name: 'you (Miner #88)', score: 12400 }
  ]);

  useEffect(() => {
    const shuffledVillagers = [...villagerPool].sort(() => 0.5 - Math.random()).slice(0, 3);
    setActiveVillagers(shuffledVillagers);

    const rewards = {};
    const rewardTypes = ['🪙 ₹100 Wallet', '💎 Rare Gem Code', '🎟️ 25% Off Pass', '⭐ 200 XP Boost'];
    let placed = 0;
    while(placed < 4) {
      const idx = Math.floor(Math.random() * 12);
      if (!rewards[idx]) {
        rewards[idx] = rewardTypes[Math.floor(Math.random() * rewardTypes.length)];
        placed++;
      }
    }
    setMineBlocks(rewards);

    setLeaderboard(prev => prev.map(item => item.name.includes('you') ? item : { ...item, score: item.score + Math.floor(Math.random() * 500) }).sort((a,b) => b.score - a.score));
  }, []);

  const fireAchievement = (msg) => {
    playSound('click');
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 3000);
    setXp(prev => {
      const nextXp = prev + 75;
      if (nextXp >= xpNeeded) {
        setLevel(l => l + 1);
        fireAchievement(`LEVEL UP! You reached Level ${level + 1}! 🎉`);
        return nextXp - xpNeeded;
      }
      return nextXp;
    });
  };

  const handleMineBlock = (index) => {
    if (minedState[index] !== undefined) return;
    playSound('mine');
    const reward = mineBlocks[index];
    setMinedCount(prev => prev + 1);

    if (reward) {
      setMinedState(prev => ({ ...prev, [index]: reward }));
      fireAchievement(`SUCCESS! Mined: ${reward}`);
    } else {
      setMinedState(prev => ({ ...prev, [index]: '·' }));
      fireAchievement('Found empty stone. Keep digging!');
    }
  };

  const handleCraftBundle = () => {
    playSound('click');
    const totalPrice = selectedTop.value + selectedBottom.value + selectedOuter.value + selectedAcc.value;
    const discountedPrice = Math.floor(totalPrice * 0.80);
    setCraftedBundle({
      name: `Custom Modular Fit Kit`,
      original: totalPrice,
      discounted: discountedPrice,
      code: `KIT${Math.floor(100 + Math.random() * 900)}`
    });
    fireAchievement('Custom Fit Kit Forged Successfully! 20% Off Unlocked 🎽');
  };

  return (
    <div className={`blockcraft-wrapper ${isNight ? 'night' : ''}`}>
      <div className="bc-nav">
        <div className="logo pixel">VOLT⛏ <span style={{fontSize: '9px', color: '#fff'}}>SEED #{Math.floor(Math.random()*8999+1000)}</span></div>
        <ul className="bc-nav-links mono">
          <li><a href="#npcs">Villagers</a></li>
          <li><a href="#mine">Mine</a></li>
          <li><a href="#craft">Craft</a></li>
          <li><a href="#progress">Progress</a></li>
          <li><a href="#leaderboard">Leaderboard</a></li>
        </ul>
        <button className="day-toggle mono" onClick={() => { playSound('click'); setIsNight(!isNight); }}>
          {isNight ? '🌙 Night Mode' : '☀️ Day Mode'}
        </button>
      </div>

      <section className="bc-hero">
        <div className="celestial"></div>
        <div className="mountains"></div>
        <div className="ground-strip"></div>
        <div className="bc-hero-content">
          <h1 className="pixel">BLOCKCRAFT WORLD</h1>
          <p className="mono">Dynamic seed environment — refreshes layouts, trades, and rewards on every session.</p>
          <button className="pixel-btn pixel" onClick={() => fireAchievement('Exploration Started!')}>
            Explore World ↓
          </button>
        </div>
      </section>

      <section className="bc-section" id="npcs">
        <div className="section-title pixel">MEET THE VILLAGERS</div>
        <div className="section-sub mono">Traders rotate inventory on every refresh. Click to inspect offers.</div>
        <div className="npc-row">
          {activeVillagers.map((villager, idx) => {
            const bubbleKey = `villager-${idx}`;
            const randomCode = villager.codes[Math.floor(Math.random() * villager.codes.length)];
            return (
              <div key={idx} className="npc-card" onClick={() => { playSound('click'); setActiveBubble(activeBubble === bubbleKey ? null : bubbleKey); }}>
                <div className="npc-sprite npc-shopkeeper"><div className="head"></div><div className="body"></div></div>
                <div className="npc-name pixel">{villager.name}</div>
                <div className="npc-role mono">{villager.role}</div>
                <div className={`npc-bubble mono ${activeBubble === bubbleKey ? 'show' : ''}`}>
                  "{villager.line} <span className="npc-code">{randomCode}</span>"
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="bc-section" id="mine">
        <div className="section-title pixel">MINE FOR DEALS</div>
        <div className="section-sub mono">Ore veins randomize on load. Uncover rare drops and wallet credits!</div>
        <div className="mine-grid">
          {[...Array(12)].map((_, index) => (
            <div 
              key={index}
              className={`ore-block ${minedState[index] !== undefined ? 'mined' : ''}`}
              onClick={() => handleMineBlock(index)}
            >
              {minedState[index] !== undefined ? (
                <span style={{fontSize: '11px', textAlign: 'center', padding: '2px'}}>{minedState[index]}</span>
              ) : (
                <span>⛏</span>
              )}
            </div>
          ))}
        </div>
        <div className="mine-hint mono">Blocks Mined: {minedCount} / 12 · 4 Hidden Rewards Active</div>
      </section>

      <section className="bc-section" id="craft">
        <div className="section-title pixel">CRAFT YOUR FIT (MODULAR WARDROBE)</div>
        <div className="section-sub mono">Mix and match tops, bottoms, outerwear, and accessories to build a custom bundle.</div>
        
        <div style={{display: 'flex', flexDirection: 'column', gap: '30px', maxWidth: '900px', margin: '0 auto'}}>
          
          <div>
            <div className="pixel" style={{fontSize: '11px', color: 'var(--lime)', marginBottom: '10px'}}>1. SELECT TOP LAYER</div>
            <div style={{display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '12px'}}>
              {wardrobeCatalog.tops.map(item => (
                <div key={item.id} onClick={() => { playSound('click'); setSelectedTop(item); }} style={{background: selectedTop.id === item.id ? '#253810' : 'var(--panel)', border: selectedTop.id === item.id ? '2px solid var(--lime)' : '2px solid #333', padding: '15px', cursor: 'pointer', textAlign: 'center'}}>
                  <div style={{fontSize: '28px'}}>{item.icon}</div>
                  <div className="mono" style={{fontSize: '12px', margin: '8px 0'}}>{item.name}</div>
                  <div className="mono" style={{fontSize: '11px', color: 'var(--lime)'}}>₹{item.value}</div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <div className="pixel" style={{fontSize: '11px', color: 'var(--lime)', marginBottom: '10px'}}>2. SELECT BOTTOM LAYER</div>
            <div style={{display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '12px'}}>
              {wardrobeCatalog.bottoms.map(item => (
                <div key={item.id} onClick={() => { playSound('click'); setSelectedBottom(item); }} style={{background: selectedBottom.id === item.id ? '#253810' : 'var(--panel)', border: selectedBottom.id === item.id ? '2px solid var(--lime)' : '2px solid #333', padding: '15px', cursor: 'pointer', textAlign: 'center'}}>
                  <div style={{fontSize: '28px'}}>{item.icon}</div>
                  <div className="mono" style={{fontSize: '12px', margin: '8px 0'}}>{item.name}</div>
                  <div className="mono" style={{fontSize: '11px', color: 'var(--lime)'}}>₹{item.value}</div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <div className="pixel" style={{fontSize: '11px', color: 'var(--lime)', marginBottom: '10px'}}>3. SELECT OUTERWEAR (OPTIONAL)</div>
            <div style={{display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '12px'}}>
              {wardrobeCatalog.outerwear.map(item => (
                <div key={item.id} onClick={() => { playSound('click'); setSelectedOuter(item); }} style={{background: selectedOuter.id === item.id ? '#253810' : 'var(--panel)', border: selectedOuter.id === item.id ? '2px solid var(--lime)' : '2px solid #333', padding: '15px', cursor: 'pointer', textAlign: 'center'}}>
                  <div style={{fontSize: '28px'}}>{item.icon}</div>
                  <div className="mono" style={{fontSize: '12px', margin: '8px 0'}}>{item.name}</div>
                  <div className="mono" style={{fontSize: '11px', color: 'var(--lime)'}}>₹{item.value}</div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <div className="pixel" style={{fontSize: '11px', color: 'var(--lime)', marginBottom: '10px'}}>4. SELECT ACCESSORY (OPTIONAL)</div>
            <div style={{display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '12px'}}>
              {wardrobeCatalog.accessories.map(item => (
                <div key={item.id} onClick={() => { playSound('click'); setSelectedAcc(item); }} style={{background: selectedAcc.id === item.id ? '#253810' : 'var(--panel)', border: selectedAcc.id === item.id ? '2px solid var(--lime)' : '2px solid #333', padding: '15px', cursor: 'pointer', textAlign: 'center'}}>
                  <div style={{fontSize: '28px'}}>{item.icon}</div>
                  <div className="mono" style={{fontSize: '12px', margin: '8px 0'}}>{item.name}</div>
                  <div className="mono" style={{fontSize: '11px', color: 'var(--lime)'}}>₹{item.value}</div>
                </div>
              ))}
            </div>
          </div>

          <div style={{textAlign: 'center', marginTop: '10px'}}>
            <button className="pixel-btn" onClick={handleCraftBundle}>FORGE MODULAR FIT KIT ⚡</button>
          </div>

          {craftedBundle && (
            <div style={{background: 'var(--panel)', border: '3px solid var(--lime)', padding: '25px', maxWidth: '450px', margin: '0 auto', textAlign: 'center'}}>
              <div className="pixel" style={{fontSize: '11px', color: 'var(--lime)', marginBottom: '8px'}}>COMPLETE OUTFIT FORGED!</div>
              <div className="mono" style={{fontSize: '13px', marginBottom: '12px'}}>
                {selectedTop.icon} {selectedTop.name} <br/>
                {selectedBottom.icon} {selectedBottom.name} <br/>
                {selectedOuter.value > 0 ? <>{selectedOuter.icon} {selectedOuter.name} <br/></> : null}
                {selectedAcc.value > 0 ? <>{selectedAcc.icon} {selectedAcc.name}</> : null}
              </div>
              <div className="mono" style={{fontSize: '12px', color: 'var(--grey)', textDecoration: 'line-through'}}>Original Total: ₹{craftedBundle.original}</div>
              <div className="pixel" style={{fontSize: '16px', color: '#fff', margin: '8px 0'}}>Bundle Price: ₹{craftedBundle.discounted} (20% OFF)</div>
              <div className="mono" style={{fontSize: '11px', background: '#000', padding: '8px', color: 'var(--lime)', marginTop: '10px'}}>Use Checkout Promo Code: <b>{craftedBundle.code}</b></div>
            </div>
          )}

        </div>
      </section>

      <section className="bc-section" id="progress">
        <div className="section-title pixel">YOUR PROGRESS &amp; INVENTORY</div>
        <div className="xp-block">
          <div className="xp-label mono">LEVEL {level} · {xp} / {xpNeeded} XP to Level {level + 1} (₹500 Vault Voucher Unlocks at Level {level + 1})</div>
          <div className="xp-bar">
            <div className="xp-fill" style={{ width: `${Math.min(100, (xp / xpNeeded) * 100)}%` }}></div>
          </div>
        </div>
        <div className="hotbar">
          <div className="hotbar-slot"><span className="num">1</span>{selectedTop?.icon || '👕'}</div>
          <div className="hotbar-slot"><span className="num">2</span>{selectedBottom?.icon || '👖'}</div>
          <div className="hotbar-slot"><span className="num">3</span>{selectedOuter?.icon || '🧥'}</div>
          <div className="hotbar-slot"><span className="num">4</span>{selectedAcc?.icon || '🧢'}</div>
          <div className="hotbar-slot"><span className="num">5</span>🪙<span className="qty">{minedCount}</span></div>
          <div className="hotbar-slot"><span className="num">6</span></div>
          <div className="hotbar-slot"><span className="num">7</span></div>
          <div className="hotbar-slot"><span className="num">8</span></div>
          <div className="hotbar-slot">🛒</div>
        </div>
      </section>

      <section className="bc-section" id="leaderboard">
        <div className="section-title pixel">TOP MINERS &amp; SPENDERS</div>
        <div className="section-sub mono">Season rankings fluctuate dynamically based on community activity.</div>
        <div className="leaderboard mono">
          {leaderboard.map((user, idx) => (
            <div key={idx} className="lb-row">
              <span className={`lb-rank ${idx === 0 ? 'gold' : idx === 1 ? 'silver' : idx === 2 ? 'bronze' : ''}`}>#{idx + 1}</span>
              <span className="lb-name">{user.name}</span>
              <span className="lb-score">₹{user.score.toLocaleString()}</span>
            </div>
          ))}
        </div>
      </section>

      <footer className="craft-footer">
        <div className="logo pixel">VOLT⛏</div>
        <p className="mono">Dynamic Seed Instance · Randomized Live Environment</p>
      </footer>

      <div className={`bc-achievement ${toastMsg ? 'show' : ''}`}>
        <div className="ach-icon">✓</div>
        <div className="ach-text pixel">
          <div className="ach-title">ACHIEVEMENT GET!</div>
          <div className="ach-desc">{toastMsg}</div>
        </div>
      </div>
    </div>
  );
}