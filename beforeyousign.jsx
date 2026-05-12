import { useState, useEffect, useRef } from "react";

const RISKS = {
  safe: {
    label: "SAFE",
    color: "#00ff88",
    bg: "rgba(0,255,136,0.08)",
    border: "rgba(0,255,136,0.3)",
    score: 12,
  },
  medium: {
    label: "MEDIUM RISK",
    color: "#ffb800",
    bg: "rgba(255,184,0,0.08)",
    border: "rgba(255,184,0,0.3)",
    score: 55,
  },
  high: {
    label: "HIGH RISK",
    color: "#ff6b00",
    bg: "rgba(255,107,0,0.08)",
    border: "rgba(255,107,0,0.3)",
    score: 78,
  },
  dangerous: {
    label: "DANGEROUS",
    color: "#ff2244",
    bg: "rgba(255,34,68,0.08)",
    border: "rgba(255,34,68,0.3)",
    score: 95,
  },
};

const DEMO_TRANSACTIONS = [
  {
    input: "setApprovalForAll",
    fn: "setApprovalForAll(address,bool)",
    risk: "dangerous",
    explanation: "This contract will gain PERMANENT permission to move ALL NFTs in your wallet. This is the #1 method used by wallet drainers.",
    assets: ["All NFTs in collection (847 items)", "Future NFTs in this collection"],
    approvals: ["Unlimited NFT transfer rights", "Permanent until revoked"],
    simulation: { before: "847 NFTs", after: "0 NFTs (if exploited)", eth: "−0 ETH" },
    flags: ["⚠️ Unverified contract", "⚠️ Deployed 2 hours ago", "⚠️ Known drainer pattern", "⚠️ No source code"],
    contract: { age: "2 hours", verified: false, interactions: 3 },
  },
  {
    input: "0xa9059cbb",
    fn: "transfer(address,uint256)",
    risk: "safe",
    explanation: "A standard ERC-20 token transfer. You are sending 500 USDC to the specified address. This is a routine, well-understood operation.",
    assets: ["500 USDC"],
    approvals: [],
    simulation: { before: "1,200 USDC", after: "700 USDC", eth: "−0.002 ETH (gas)" },
    flags: ["✅ Verified contract", "✅ 2+ years old", "✅ 1M+ interactions"],
    contract: { age: "2 years", verified: true, interactions: 1400000 },
  },
  {
    input: "approve",
    fn: "approve(address,uint256)",
    risk: "medium",
    explanation: "This app is requesting permission to spend your USDT. The amount approved is unlimited — meaning it can drain your entire USDT balance at any time.",
    assets: ["Unlimited USDT spending rights"],
    approvals: ["Unlimited USDT approval"],
    simulation: { before: "3,400 USDT", after: "Up to 0 USDT (if exploited)", eth: "−0.001 ETH (gas)" },
    flags: ["⚠️ Unlimited approval amount", "✅ Contract is verified", "✅ Protocol is 8 months old"],
    contract: { age: "8 months", verified: true, interactions: 42000 },
  },
];

const SCAM_ALERTS = [
  { time: "2m ago", text: "Fake Blur airdrop drains 34 ETH via setApprovalForAll", risk: "dangerous" },
  { time: "11m ago", text: "New phishing site mimicking Uniswap v4 detected", risk: "high" },
  { time: "28m ago", text: "Unlimited USDC approval disguised as 'claim' button", risk: "high" },
  { time: "1h ago", text: "Meme token with freeze function deployed on Base", risk: "medium" },
];

function RiskMeter({ score, color }) {
  const [animated, setAnimated] = useState(0);
  useEffect(() => {
    const t = setTimeout(() => setAnimated(score), 100);
    return () => clearTimeout(t);
  }, [score]);
  return (
    <div style={{ position: "relative", width: 120, height: 120, margin: "0 auto 16px" }}>
      <svg width="120" height="120" viewBox="0 0 120 120">
        <circle cx="60" cy="60" r="50" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="8" />
        <circle
          cx="60" cy="60" r="50"
          fill="none"
          stroke={color}
          strokeWidth="8"
          strokeDasharray={`${(animated / 100) * 314} 314`}
          strokeLinecap="round"
          transform="rotate(-90 60 60)"
          style={{ transition: "stroke-dasharray 1.2s cubic-bezier(.4,0,.2,1)", filter: `drop-shadow(0 0 8px ${color})` }}
        />
      </svg>
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
        <span style={{ fontSize: 28, fontWeight: 800, color, fontFamily: "'Courier New', monospace" }}>{animated}</span>
        <span style={{ fontSize: 10, color: "rgba(255,255,255,0.4)", letterSpacing: 2 }}>RISK</span>
      </div>
    </div>
  );
}

function ScanResult({ tx }) {
  const risk = RISKS[tx.risk];
  const [tab, setTab] = useState("overview");

  return (
    <div style={{
      background: "rgba(10,10,15,0.95)",
      border: `1px solid ${risk.border}`,
      borderRadius: 16,
      overflow: "hidden",
      boxShadow: `0 0 60px ${risk.bg}`,
      animation: "slideUp 0.4s ease",
    }}>
      {/* Header */}
      <div style={{ background: risk.bg, borderBottom: `1px solid ${risk.border}`, padding: "20px 24px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div>
          <div style={{ fontSize: 11, letterSpacing: 3, color: risk.color, fontWeight: 700, marginBottom: 4 }}>TRANSACTION ANALYSIS</div>
          <div style={{ fontFamily: "'Courier New', monospace", fontSize: 13, color: "rgba(255,255,255,0.5)" }}>{tx.fn}</div>
        </div>
        <div style={{ textAlign: "right" }}>
          <div style={{ fontSize: 11, letterSpacing: 3, color: risk.color, fontWeight: 700 }}>{risk.label}</div>
          <RiskMeter score={risk.score} color={risk.color} />
        </div>
      </div>

      {/* Explanation */}
      <div style={{ padding: "20px 24px", borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
        <div style={{ fontSize: 11, letterSpacing: 2, color: "rgba(255,255,255,0.3)", marginBottom: 8 }}>WHAT THIS DOES</div>
        <div style={{ fontSize: 15, color: "#fff", lineHeight: 1.6, fontWeight: 400 }}>{tx.explanation}</div>
      </div>

      {/* Tabs */}
      <div style={{ display: "flex", borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
        {["overview", "simulation", "contract"].map(t => (
          <button key={t} onClick={() => setTab(t)} style={{
            flex: 1, padding: "12px 0", background: "none", border: "none", cursor: "pointer",
            fontSize: 11, letterSpacing: 2, fontWeight: 700,
            color: tab === t ? risk.color : "rgba(255,255,255,0.3)",
            borderBottom: tab === t ? `2px solid ${risk.color}` : "2px solid transparent",
            transition: "all 0.2s",
          }}>{t.toUpperCase()}</button>
        ))}
      </div>

      <div style={{ padding: "20px 24px" }}>
        {tab === "overview" && (
          <div style={{ display: "grid", gap: 16 }}>
            {tx.assets.length > 0 && (
              <div>
                <div style={{ fontSize: 11, letterSpacing: 2, color: "rgba(255,255,255,0.3)", marginBottom: 8 }}>ASSETS AT RISK</div>
                {tx.assets.map((a, i) => (
                  <div key={i} style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 12px", background: "rgba(255,34,68,0.06)", border: "1px solid rgba(255,34,68,0.15)", borderRadius: 8, marginBottom: 6 }}>
                    <span style={{ color: "#ff2244", fontSize: 14 }}>◈</span>
                    <span style={{ fontSize: 13, color: "#fff" }}>{a}</span>
                  </div>
                ))}
              </div>
            )}
            <div>
              <div style={{ fontSize: 11, letterSpacing: 2, color: "rgba(255,255,255,0.3)", marginBottom: 8 }}>SECURITY FLAGS</div>
              {tx.flags.map((f, i) => (
                <div key={i} style={{ fontSize: 13, color: f.startsWith("✅") ? "#00ff88" : "#ffb800", padding: "4px 0", lineHeight: 1.8 }}>{f}</div>
              ))}
            </div>
          </div>
        )}
        {tab === "simulation" && (
          <div style={{ display: "grid", gap: 12 }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12 }}>
              {[["BEFORE", tx.simulation.before, "#fff"], ["AFTER", tx.simulation.after, risk.color], ["GAS", tx.simulation.eth, "rgba(255,255,255,0.4)"]].map(([label, val, col]) => (
                <div key={label} style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 10, padding: 16, textAlign: "center" }}>
                  <div style={{ fontSize: 10, letterSpacing: 2, color: "rgba(255,255,255,0.3)", marginBottom: 6 }}>{label}</div>
                  <div style={{ fontSize: 14, fontWeight: 700, color: col, fontFamily: "'Courier New', monospace" }}>{val}</div>
                </div>
              ))}
            </div>
          </div>
        )}
        {tab === "contract" && (
          <div style={{ display: "grid", gap: 10 }}>
            {[
              ["Contract Age", tx.contract.age],
              ["Source Verified", tx.contract.verified ? "Yes ✅" : "No ⚠️"],
              ["Total Interactions", tx.contract.interactions.toLocaleString()],
            ].map(([k, v]) => (
              <div key={k} style={{ display: "flex", justifyContent: "space-between", padding: "10px 14px", background: "rgba(255,255,255,0.03)", borderRadius: 8 }}>
                <span style={{ fontSize: 13, color: "rgba(255,255,255,0.4)" }}>{k}</span>
                <span style={{ fontSize: 13, color: "#fff", fontFamily: "'Courier New', monospace" }}>{v}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* CTA */}
      <div style={{ padding: "0 24px 24px", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        <button style={{
          padding: "12px 0", borderRadius: 10, border: "1px solid rgba(255,255,255,0.12)", background: "rgba(255,255,255,0.05)",
          color: "rgba(255,255,255,0.6)", fontSize: 13, fontWeight: 600, cursor: "pointer", letterSpacing: 1
        }}>← Back</button>
        <button style={{
          padding: "12px 0", borderRadius: 10, border: `1px solid ${risk.color}`, background: risk.bg,
          color: risk.color, fontSize: 13, fontWeight: 700, cursor: "pointer", letterSpacing: 1,
          boxShadow: `0 0 20px ${risk.bg}`
        }}>
          {tx.risk === "dangerous" ? "🚫 DO NOT SIGN" : tx.risk === "high" ? "⚠️ PROCEED WITH CARE" : "✅ SIGN TRANSACTION"}
        </button>
      </div>
    </div>
  );
}

export default function BeforeYouSign() {
  const [input, setInput] = useState("");
  const [result, setResult] = useState(null);
  const [scanning, setScanning] = useState(false);
  const [progress, setProgress] = useState(0);
  const [step, setStep] = useState("");
  const [walletConnected, setWalletConnected] = useState(false);

  const scan = () => {
    if (!input.trim()) return;
    setScanning(true);
    setResult(null);
    setProgress(0);

    const steps = [
      [15, "Decoding calldata..."],
      [35, "Simulating transaction..."],
      [55, "Checking contract reputation..."],
      [75, "Analyzing approval risks..."],
      [90, "Running scam pattern matching..."],
      [100, "Analysis complete."],
    ];

    let i = 0;
    const interval = setInterval(() => {
      if (i < steps.length) {
        setProgress(steps[i][0]);
        setStep(steps[i][1]);
        i++;
      } else {
        clearInterval(interval);
        setTimeout(() => {
          const lower = input.toLowerCase();
          let tx = DEMO_TRANSACTIONS[2];
          if (lower.includes("setapproval") || lower.includes("setApproval")) tx = DEMO_TRANSACTIONS[0];
          else if (lower.includes("0xa9059") || lower.includes("transfer")) tx = DEMO_TRANSACTIONS[1];
          setScanning(false);
          setResult(tx);
        }, 400);
      }
    }, 350);
  };

  return (
    <div style={{
      minHeight: "100vh",
      background: "#080810",
      fontFamily: "'DM Sans', 'Segoe UI', sans-serif",
      color: "#fff",
      overflowX: "hidden",
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600;700;800&family=DM+Mono:wght@400;500&display=swap');
        * { box-sizing: border-box; margin: 0; }
        @keyframes slideUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes pulse { 0%,100% { opacity:1; } 50% { opacity:0.4; } }
        @keyframes scanline { 0% { top: -2px; } 100% { top: 100%; } }
        @keyframes float { 0%,100% { transform:translateY(0); } 50% { transform:translateY(-8px); } }
        @keyframes ticker { 0% { transform: translateX(0); } 100% { transform: translateX(-50%); } }
      `}</style>

      {/* Grid background */}
      <div style={{
        position: "fixed", inset: 0, pointerEvents: "none", zIndex: 0,
        backgroundImage: `linear-gradient(rgba(0,255,136,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(0,255,136,0.03) 1px, transparent 1px)`,
        backgroundSize: "60px 60px",
      }} />

      {/* Glow orbs */}
      <div style={{ position: "fixed", top: "10%", left: "5%", width: 400, height: 400, borderRadius: "50%", background: "radial-gradient(circle, rgba(0,255,136,0.06) 0%, transparent 70%)", pointerEvents: "none", zIndex: 0 }} />
      <div style={{ position: "fixed", top: "40%", right: "5%", width: 500, height: 500, borderRadius: "50%", background: "radial-gradient(circle, rgba(255,34,68,0.05) 0%, transparent 70%)", pointerEvents: "none", zIndex: 0 }} />

      {/* Nav */}
      <nav style={{ position: "relative", zIndex: 10, padding: "20px 40px", display: "flex", alignItems: "center", justifyContent: "space-between", borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 32, height: 32, background: "linear-gradient(135deg, #00ff88, #00cc66)", borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16 }}>🛡</div>
          <span style={{ fontSize: 18, fontWeight: 800, letterSpacing: -0.5 }}>BeforeYouSign</span>
        </div>
        <div style={{ display: "flex", gap: 32 }}>
          {["Scan", "Extension", "Pricing", "Docs"].map(l => (
            <span key={l} style={{ fontSize: 13, color: "rgba(255,255,255,0.4)", cursor: "pointer", letterSpacing: 0.5, fontWeight: 500 }}>{l}</span>
          ))}
        </div>
        <button
          onClick={() => setWalletConnected(!walletConnected)}
          style={{
            padding: "8px 20px", borderRadius: 10,
            background: walletConnected ? "rgba(0,255,136,0.1)" : "rgba(255,255,255,0.06)",
            border: walletConnected ? "1px solid rgba(0,255,136,0.3)" : "1px solid rgba(255,255,255,0.12)",
            color: walletConnected ? "#00ff88" : "#fff",
            fontSize: 13, fontWeight: 600, cursor: "pointer",
          }}>
          {walletConnected ? "● 0x3f...9a2e" : "Connect Wallet"}
        </button>
      </nav>

      {/* Ticker */}
      <div style={{ overflow: "hidden", borderBottom: "1px solid rgba(255,255,255,0.04)", background: "rgba(255,34,68,0.04)" }}>
        <div style={{ display: "flex", animation: "ticker 30s linear infinite", width: "max-content" }}>
          {[...SCAM_ALERTS, ...SCAM_ALERTS].map((a, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 32px", whiteSpace: "nowrap", borderRight: "1px solid rgba(255,255,255,0.04)" }}>
              <span style={{ fontSize: 10, letterSpacing: 2, color: RISKS[a.risk]?.color || "#fff" }}>ALERT</span>
              <span style={{ fontSize: 12, color: "rgba(255,255,255,0.5)" }}>{a.text}</span>
              <span style={{ fontSize: 11, color: "rgba(255,255,255,0.2)" }}>{a.time}</span>
            </div>
          ))}
        </div>
      </div>

      <main style={{ position: "relative", zIndex: 5, maxWidth: 900, margin: "0 auto", padding: "60px 24px" }}>

        {/* Hero */}
        {!result && (
          <div style={{ textAlign: "center", marginBottom: 56, animation: "slideUp 0.6s ease" }}>
            <div style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "6px 16px", borderRadius: 100, border: "1px solid rgba(0,255,136,0.2)", background: "rgba(0,255,136,0.06)", marginBottom: 28 }}>
              <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#00ff88", animation: "pulse 2s infinite" }} />
              <span style={{ fontSize: 11, letterSpacing: 2, color: "#00ff88", fontWeight: 600 }}>LIVE SCAM DETECTION ACTIVE</span>
            </div>
            <h1 style={{ fontSize: "clamp(36px, 6vw, 64px)", fontWeight: 900, lineHeight: 1.05, letterSpacing: -2, marginBottom: 20 }}>
              Understand Every<br />
              <span style={{ color: "#00ff88", position: "relative" }}>
                Crypto Transaction
                <span style={{ position: "absolute", left: 0, right: 0, bottom: 2, height: 3, background: "linear-gradient(90deg, #00ff88, transparent)", borderRadius: 2 }} />
              </span><br />
              Before You Sign
            </h1>
            <p style={{ fontSize: 18, color: "rgba(255,255,255,0.45)", maxWidth: 520, margin: "0 auto 40px", lineHeight: 1.7, fontWeight: 400 }}>
              AI-powered transaction analysis. Stop wallet drains, fake approvals, and malicious contracts before they cost you everything.
            </p>

            {/* Stats */}
            <div style={{ display: "flex", justifyContent: "center", gap: 40, marginBottom: 48 }}>
              {[["$2.4B", "Stolen in 2024"], ["847K", "Scans Run"], ["99.2%", "Detection Rate"]].map(([n, l]) => (
                <div key={l}>
                  <div style={{ fontSize: 24, fontWeight: 800, color: "#00ff88", fontFamily: "'DM Mono', monospace" }}>{n}</div>
                  <div style={{ fontSize: 11, color: "rgba(255,255,255,0.3)", letterSpacing: 1 }}>{l}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Scan Input */}
        <div style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 16, padding: 24, marginBottom: 32 }}>
          <div style={{ fontSize: 11, letterSpacing: 3, color: "rgba(255,255,255,0.3)", marginBottom: 16, fontWeight: 600 }}>PASTE TRANSACTION TO ANALYZE</div>
          <div style={{ display: "flex", gap: 12 }}>
            <input
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === "Enter" && scan()}
              placeholder="Tx hash, calldata, or contract address — try 'setApprovalForAll'"
              style={{
                flex: 1, padding: "14px 18px", borderRadius: 10,
                background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)",
                color: "#fff", fontSize: 14, outline: "none",
                fontFamily: "'DM Mono', monospace",
              }}
            />
            <button
              onClick={scan}
              style={{
                padding: "14px 28px", borderRadius: 10,
                background: "linear-gradient(135deg, #00ff88, #00cc66)",
                border: "none", color: "#000", fontSize: 14, fontWeight: 800,
                cursor: "pointer", letterSpacing: 0.5, whiteSpace: "nowrap",
                boxShadow: "0 0 30px rgba(0,255,136,0.3)",
              }}>
              Scan →
            </button>
          </div>

          {/* Quick demos */}
          <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
            <span style={{ fontSize: 11, color: "rgba(255,255,255,0.25)", marginTop: 4 }}>Try:</span>
            {["setApprovalForAll", "0xa9059cbb (transfer)", "approve"].map(demo => (
              <button key={demo} onClick={() => { setInput(demo.split(" ")[0]); setResult(null); }} style={{
                padding: "4px 12px", borderRadius: 100, border: "1px solid rgba(255,255,255,0.1)",
                background: "rgba(255,255,255,0.03)", color: "rgba(255,255,255,0.4)", fontSize: 11,
                cursor: "pointer", fontFamily: "'DM Mono', monospace",
              }}>{demo}</button>
            ))}
          </div>
        </div>

        {/* Scanning animation */}
        {scanning && (
          <div style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(0,255,136,0.2)", borderRadius: 16, padding: 32, marginBottom: 24, animation: "slideUp 0.3s ease" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 20 }}>
              <div style={{ width: 10, height: 10, borderRadius: "50%", background: "#00ff88", animation: "pulse 1s infinite" }} />
              <span style={{ fontSize: 13, color: "rgba(255,255,255,0.6)", fontFamily: "'DM Mono', monospace" }}>{step}</span>
            </div>
            <div style={{ height: 3, background: "rgba(255,255,255,0.06)", borderRadius: 2, overflow: "hidden" }}>
              <div style={{ height: "100%", width: `${progress}%`, background: "linear-gradient(90deg, #00ff88, #00cc66)", transition: "width 0.3s ease", borderRadius: 2 }} />
            </div>
          </div>
        )}

        {/* Result */}
        {result && <ScanResult tx={result} />}

        {/* Feature grid — show only if no result */}
        {!result && !scanning && (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16, marginTop: 48 }}>
            {[
              { icon: "🔬", title: "Transaction Decoder", desc: "Turn raw calldata into plain English instantly" },
              { icon: "⚡", title: "Live Simulation", desc: "See exact token flows before confirming anything" },
              { icon: "🧠", title: "AI Risk Engine", desc: "Pattern-match against 10,000+ known attack vectors" },
              { icon: "🚨", title: "Scam Alerts", desc: "Real-time warnings on malicious contracts and phishing" },
              { icon: "🛡", title: "Approval Scanner", desc: "Find dangerous unlimited approvals in your wallet" },
              { icon: "🔌", title: "Browser Extension", desc: "Auto-scan every transaction before MetaMask signs" },
            ].map(f => (
              <div key={f.title} style={{
                padding: 20, borderRadius: 14,
                background: "rgba(255,255,255,0.02)",
                border: "1px solid rgba(255,255,255,0.06)",
                transition: "border-color 0.2s",
              }}>
                <div style={{ fontSize: 28, marginBottom: 10 }}>{f.icon}</div>
                <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 6 }}>{f.title}</div>
                <div style={{ fontSize: 12, color: "rgba(255,255,255,0.35)", lineHeight: 1.6 }}>{f.desc}</div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer style={{ position: "relative", zIndex: 5, borderTop: "1px solid rgba(255,255,255,0.06)", padding: "24px 40px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <span style={{ fontSize: 12, color: "rgba(255,255,255,0.2)" }}>© 2025 BeforeYouSign — The Security Layer of Web3</span>
        <div style={{ display: "flex", gap: 24 }}>
          {["Twitter", "Discord", "Docs", "API"].map(l => (
            <span key={l} style={{ fontSize: 12, color: "rgba(255,255,255,0.2)", cursor: "pointer" }}>{l}</span>
          ))}
        </div>
      </footer>
    </div>
  );
}
