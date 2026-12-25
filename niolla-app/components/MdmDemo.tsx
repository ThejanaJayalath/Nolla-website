"use client";
/**
 * MdmDemo — interactive "Mobile Device Management" playground.
 * Press a command on the console; it is "sent" to the 3-D phone, which locks,
 * unlocks, takes a temporary unlock or asks for a one-time code.
 */
import { useEffect, useRef, useState } from "react";
import { Lock, Unlock, Clock, KeyRound, ShieldCheck, Wifi, Battery, Send, Check } from "lucide-react";
import Reveal from "./Reveal";
import Tilt from "./Tilt";
import { SectionLabel } from "./Services";

type Mode = "unlocked" | "locked" | "temp" | "code";
type Log = { id: number; t: string; text: string; ok: boolean };

const now = () => new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", second: "2-digit" });

export default function MdmDemo() {
  const [mode, setMode] = useState<Mode>("unlocked");
  const [busy, setBusy] = useState<string | null>(null);
  const [logs, setLogs] = useState<Log[]>([{ id: 0, t: "--:--:--", text: "Device connected · app installed", ok: true }]);
  const [clock, setClock] = useState("11:20");
  const [secs, setSecs] = useState(3 * 24 * 3600);        // temp-unlock countdown
  const [digits, setDigits] = useState("");
  const [shake, setShake] = useState(0);
  const [hint, setHint] = useState(true);
  const idRef = useRef(1);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const later = (fn: () => void, ms: number) => { timers.current.push(setTimeout(fn, ms)); };

  useEffect(() => {
    const tick = () => setClock(new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }));
    setLogs(l => l.map(x => x.id === 0 ? { ...x, t: now() } : x));
    tick(); const id = setInterval(tick, 20000);
    return () => { clearInterval(id); timers.current.forEach(clearTimeout); };
  }, []);

  /* temp-unlock countdown — runs fast so the demo feels alive */
  useEffect(() => {
    if (mode !== "temp") return;
    const id = setInterval(() => setSecs(s => Math.max(0, s - 3607)), 120);
    return () => clearInterval(id);
  }, [mode]);

  const addLog = (text: string, ok = true) => setLogs(l => [{ id: idRef.current++, t: now(), text, ok }, ...l].slice(0, 5));

  const send = (cmd: "lock" | "unlock" | "temp" | "code") => {
    if (busy) return;
    setHint(false);
    timers.current.forEach(clearTimeout); timers.current = [];
    setBusy(cmd);
    const label = { lock: "Lock now", unlock: "Unlock", temp: "Unlock for 3 days", code: "Unlock code" }[cmd];
    addLog(`Command sent · ${label}`, true);
    later(() => {
      if (cmd === "lock") { setMode("locked"); setShake(s => s + 1); addLog("Delivered · device locked", false); setBusy(null); }
      else if (cmd === "unlock") { setMode("unlocked"); addLog("Delivered · device unlocked", true); setBusy(null); }
      else if (cmd === "temp") { setSecs(3 * 24 * 3600); setMode("temp"); addLog("Delivered · unlocked until Sun, 10:00", true); setBusy(null); }
      else {
        setMode("code"); setDigits(""); addLog("One-time code 483 921 generated", true);
        "483921".split("").forEach((_, i) => later(() => setDigits("483921".slice(0, i + 1)), 450 + i * 330));
        later(() => { setMode("unlocked"); addLog("Code accepted · device unlocked", true); setBusy(null); }, 450 + 6 * 330 + 700);
      }
    }, 900);
  };

  const d = Math.floor(secs / 86400), h = Math.floor((secs % 86400) / 3600), m = Math.floor((secs % 3600) / 60);
  const locked = mode === "locked", code = mode === "code";

  const BTN: { k: "lock" | "unlock" | "temp" | "code"; label: string; I: typeof Lock; tone: string }[] = [
    { k: "lock", label: "Lock now", I: Lock, tone: "255,90,110" },
    { k: "unlock", label: "Unlock", I: Unlock, tone: "110,235,190" },
    { k: "temp", label: "Unlock for 3 days", I: Clock, tone: "255,190,90" },
    { k: "code", label: "Unlock code", I: KeyRound, tone: "150,130,255" },
  ];

  const btnsEl = (
  <div className="mdm-btns">
    {BTN.map(({ k, label, I, tone }) => (
      <button key={k} onClick={() => send(k)} disabled={!!busy} className={`mdm-btn ${hint && k === "lock" ? "hint" : ""}`} style={{ ["--t" as string]: tone }}>
        <I size={15} strokeWidth={2.2} /> {label}
        {busy === k && <u className="mdm-spin" />}
      </button>
    ))}
  </div>
  );
  const logEl = (
  <div className="mdm-log">
    <div className="mdm-log-h"><Send size={12} /> Command log {busy && <em>sending…</em>}</div>
    {logs.map(l => (
      <div key={l.id} className={`mdm-l ${l.ok ? "" : "bad"}`}><time>{l.t}</time><span>{l.text}</span></div>
    ))}
  </div>
  );
  const phoneEl = (
  <div className={`mdm-phone ${shake ? "shake" : ""}`} key={`p${shake}`}>
    <div className="mdm-notch" />
    <div className={`mdm-screen ${locked ? "is-locked" : ""}`}>
      <div className="mdm-status"><span>{clock}</span><span style={{ display: "flex", gap: 5 }}><Wifi size={11} /><Battery size={12} /></span></div>

      {/* home */}
      <div className="mdm-home" style={{ opacity: locked || code ? 0 : 1, transform: locked || code ? "scale(.94)" : "none" }}>
        <div className="mdm-time">{clock}</div>
        <div className="mdm-sub">{mode === "temp" ? `Unlocked · ${d}d ${String(h).padStart(2, "0")}h ${String(m).padStart(2, "0")}m left` : "Phone is working normally"}</div>
        <div className="mdm-apps">{["📞", "💬", "📷", "🗺️", "🎵", "🛒", "⚙️", "📧"].map((e, i) => <span key={i} style={{ animationDelay: `${i * 60}ms` }}>{e}</span>)}</div>
      </div>

      {/* locked */}
      <div className="mdm-lock" style={{ opacity: locked ? 1 : 0, pointerEvents: locked ? "auto" : "none" }}>
        <div className="mdm-padlock"><Lock size={34} strokeWidth={2.2} /></div>
        <h4>Device locked</h4>
        <p>Your instalment payment is overdue. Please contact MMM Stores to unlock your phone.</p>
        <div className="mdm-pay">Pay now · Rs 7,500</div>
        <div className="mdm-scan" />
      </div>

      {/* unlock code keypad */}
      <div className="mdm-code" style={{ opacity: code ? 1 : 0, pointerEvents: "none" }}>
        <KeyRound size={26} />
        <h4>Enter unlock code</h4>
        <div className="mdm-dig">{[0, 1, 2, 3, 4, 5].map(i => <i key={i} className={digits[i] ? "on" : ""}>{digits[i] ?? ""}</i>)}</div>
        <div className="mdm-keys">{[1, 2, 3, 4, 5, 6, 7, 8, 9, "", 0, "⌫"].map((k, i) => <span key={i} className={digits.includes(String(k)) && k !== "" ? "hit" : ""}>{k}</span>)}</div>
      </div>
    </div>
  </div>
  );

  return (
    <section id="mdm" style={{ position: "relative", zIndex: 1, background: "transparent", padding: "clamp(80px,10vw,130px) clamp(18px,5vw,80px)" }}>
      <div style={{ maxWidth: 1240, margin: "0 auto" }}>
        <Reveal direction="up">
          <div style={{ textAlign: "center", marginBottom: "clamp(36px,5vw,70px)" }}>
            <div style={{ display: "flex", justifyContent: "center" }}><SectionLabel label="Our MDM system" /></div>
            <h2 style={{ fontFamily: "var(--font-outfit)", fontSize: "clamp(30px,4.4vw,60px)", fontWeight: 900, color: "var(--t1)", letterSpacing: -2, lineHeight: 1.05, marginBottom: 14 }}>
              Control the phone, <span style={{ color: "var(--accent)" }}>remotely</span>
            </h2>
            <p style={{ fontSize: 14.5, color: "var(--t3)", lineHeight: 1.75, maxWidth: 580, margin: "0 auto" }}>
              Mobile device management for shops that sell on instalments. Try the console — press a command and watch what happens on the customer&apos;s phone.
            </p>
          </div>
        </Reveal>

        {/* phones: one compact card — phone and commands side by side, everything on one screen */}
        <div className="mdm-mobile">
          <div className="g3d" style={{ ["--a" as string]: "150,130,255", padding: 14 }}>
            <div className="mdm-m-top">
              <div style={{ display: "flex", alignItems: "center", gap: 8, fontFamily: "var(--font-outfit)", fontWeight: 800, fontSize: 15, color: "#fff" }}>
                <span className="mdm-ico" style={{ width: 28, height: 28 }}><ShieldCheck size={15} /></span> NIOLLA MDM
              </div>
              <span className="mdm-live"><i /> Live</span>
            </div>
            <div className="mdm-m-row">
              <div className="mdm-m-phone">{phoneEl}</div>
              <div className="mdm-m-side">
                <div className="mdm-m-dev"><b>Samsung Galaxy S21</b>
                  <span className={`mdm-pill ${locked ? "bad" : mode === "temp" ? "warn" : "ok"}`}>{locked ? "Locked" : mode === "temp" ? "Temp unlock" : "Unlocked"}</span></div>
                {btnsEl}
              </div>
            </div>
            {logEl}
          </div>
        </div>

        <div className="mdm-grid mdm-desktop">
          {/* ── console ── */}
          <Reveal direction="left">
            <Tilt max={4}>
              <div className="g3d mdm-console" style={{ ["--a" as string]: "150,130,255", padding: "clamp(20px,2.6vw,34px)" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10, fontFamily: "var(--font-outfit)", fontWeight: 800, fontSize: 18, color: "#fff" }}>
                    <span className="mdm-ico"><ShieldCheck size={18} /></span> NIOLLA MDM
                  </div>
                  <span className="mdm-live"><i /> Live</span>
                </div>

                <div className="mdm-device">
                  <div><b>Samsung Galaxy S21</b><small>IMEI 3567•••••4512387</small></div>
                  <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                    <span className="mdm-pill ok"><Check size={11} /> App installed</span>
                    <span className={`mdm-pill ${locked ? "bad" : mode === "temp" ? "warn" : "ok"}`}>{locked ? "Locked" : mode === "temp" ? "Temp unlock" : "Unlocked"}</span>
                  </div>
                </div>

                <div className="mdm-row"><span>Auto-lock</span><b>{mode === "temp" ? "Sun, 10:00" : "12 Dec 2026, 10:00"}</b></div>

                {btnsEl}

                {logEl}
              </div>
            </Tilt>
          </Reveal>

          {/* ── phone ── */}
          <Reveal direction="right" delay={0.1}>
            <div className="mdm-stage">
              <div className="mdm-aura" style={{ background: locked ? "radial-gradient(circle, rgba(255,70,100,.35), transparent 65%)" : "radial-gradient(circle, rgba(130,110,255,.35), transparent 65%)" }} />
              {phoneEl}
            </div>
          </Reveal>
        </div>
      </div>

      <style>{`
        .mdm-grid{ display:grid; grid-template-columns:1.05fr .95fr; gap:clamp(20px,4vw,64px); align-items:center; }
        .mdm-grid > *{ min-width:0 }
        .mdm-mobile{ display:none }
        .mdm-m-top{ display:flex; justify-content:space-between; align-items:center; margin-bottom:10px }
        .mdm-m-row{ display:grid; grid-template-columns:minmax(0,150px) 1fr; gap:12px; align-items:center }
        .mdm-m-phone{ display:grid; place-items:center }
        .mdm-m-phone .mdm-phone{ width:100%; border-radius:30px; padding:6px; animation:none }
        .mdm-m-phone .mdm-screen{ border-radius:25px }
        .mdm-m-phone .mdm-notch{ top:12px; width:46px; height:14px; margin-left:-23px }
        .mdm-m-phone .mdm-status{ top:9px; left:14px; right:14px; font-size:8px }
        .mdm-m-phone .mdm-time{ font-size:34px } .mdm-m-phone .mdm-home{ padding-top:20% } .mdm-m-phone .mdm-sub{ font-size:7.5px; padding:0 8px }
        .mdm-m-phone .mdm-apps{ gap:6px; padding:0 10px; margin-bottom:9% } .mdm-m-phone .mdm-apps span{ font-size:11px; border-radius:8px }
        .mdm-m-phone .mdm-lock{ padding:0 12px; gap:5px } .mdm-m-phone .mdm-padlock{ width:42px; height:42px } .mdm-m-phone .mdm-padlock svg{ width:20px; height:20px }
        .mdm-m-phone .mdm-lock h4{ font-size:13px; margin-top:2px } .mdm-m-phone .mdm-lock p{ font-size:7.5px; line-height:1.4 } .mdm-m-phone .mdm-pay{ font-size:8px; padding:6px 10px; margin-top:3px }
        .mdm-m-phone .mdm-code{ gap:7px } .mdm-m-phone .mdm-code h4{ font-size:9.5px } .mdm-m-phone .mdm-dig{ gap:3px } .mdm-m-phone .mdm-dig i{ width:14px; height:19px; font-size:9px; border-radius:5px }
        .mdm-m-phone .mdm-keys{ gap:3px; width:84% } .mdm-m-phone .mdm-keys span{ padding:3px 0; font-size:8px; border-radius:6px }
        .mdm-m-side{ display:flex; flex-direction:column; gap:10px; min-width:0 }
        .mdm-m-dev{ display:flex; flex-direction:column; align-items:flex-start; gap:6px } .mdm-m-dev b{ color:#fff; font-size:13.5px; font-family:var(--font-outfit) }
        .mdm-m-side .mdm-btns{ grid-template-columns:1fr; gap:7px } .mdm-m-side .mdm-btn{ justify-content:flex-start; padding:11px 12px; font-size:12px; border-radius:11px }
        .mdm-mobile .mdm-log{ margin-top:12px; min-height:0 } .mdm-mobile .mdm-l:nth-of-type(n+4){ display:none }
        .mdm-console{ height:auto; gap:18px; }
        .mdm-ico{ width:34px; height:34px; border-radius:11px; display:grid; place-items:center; color:#cbbfff; background:rgba(150,130,255,.18); border:1px solid rgba(150,130,255,.4) }
        .mdm-live{ display:inline-flex; align-items:center; gap:7px; font-size:11px; font-weight:800; color:rgb(110,235,190); background:rgba(110,235,190,.1); border:1px solid rgba(110,235,190,.3); padding:4px 12px; border-radius:99px }
        .mdm-live i{ width:7px; height:7px; border-radius:50%; background:rgb(110,235,190); animation:mdmBlink 1.6s infinite } @keyframes mdmBlink{ 50%{ opacity:.3 } }
        .mdm-device{ display:flex; justify-content:space-between; align-items:center; gap:12px; flex-wrap:wrap; padding:14px 0; border-top:1px solid rgba(255,255,255,.1); border-bottom:1px solid rgba(255,255,255,.1) }
        .mdm-device b{ display:block; color:#fff; font-size:16px; font-family:var(--font-outfit) } .mdm-device small{ color:rgba(255,255,255,.45); font-size:11px; letter-spacing:.05em }
        .mdm-pill{ display:inline-flex; align-items:center; gap:5px; font-size:11px; font-weight:800; padding:4px 11px; border-radius:99px; transition:all .4s }
        .mdm-pill.ok{ color:#7ff0c4; background:rgba(110,235,190,.12) } .mdm-pill.bad{ color:#ff8ea0; background:rgba(255,90,110,.16) } .mdm-pill.warn{ color:#ffd08a; background:rgba(255,190,90,.14) }
        .mdm-row{ display:flex; justify-content:space-between; font-size:13px; color:rgba(255,255,255,.55) } .mdm-row b{ color:#fff }
        .mdm-btns{ display:grid; grid-template-columns:1fr 1fr; gap:10px }
        .mdm-btn{ position:relative; cursor:pointer; display:flex; align-items:center; justify-content:center; gap:9px; padding:14px 12px; border-radius:14px; font-family:var(--font-inter); font-size:13px; font-weight:800; color:rgb(var(--t));
          background:rgba(var(--t),.08); border:1px solid rgba(var(--t),.35); transition:transform .25s var(--ease), background .25s, box-shadow .25s; overflow:hidden }
        .mdm-btn:hover:not(:disabled){ transform:translateY(-3px); background:rgba(var(--t),.18); box-shadow:0 12px 30px rgba(var(--t),.25) }
        .mdm-btn:active:not(:disabled){ transform:scale(.96) } .mdm-btn:disabled{ opacity:.55; cursor:wait }
        .mdm-btn.hint{ animation:mdmHint 1.8s infinite } @keyframes mdmHint{ 0%{ box-shadow:0 0 0 0 rgba(255,90,110,.55) } 100%{ box-shadow:0 0 0 14px rgba(255,90,110,0) } }
        .mdm-spin{ position:absolute; right:12px; width:13px; height:13px; border-radius:50%; border:2px solid rgba(var(--t),.3); border-top-color:rgb(var(--t)); animation:mdmRot .7s linear infinite } @keyframes mdmRot{ to{ transform:rotate(360deg) } }
        .mdm-log{ border-radius:14px; background:rgba(0,0,0,.3); border:1px solid rgba(255,255,255,.08); padding:12px 14px; display:flex; flex-direction:column; gap:7px; min-height:150px }
        .mdm-log-h{ display:flex; align-items:center; gap:7px; font-size:10px; font-weight:800; letter-spacing:.16em; text-transform:uppercase; color:rgba(255,255,255,.5) } .mdm-log-h em{ margin-left:auto; color:#cbbfff; font-style:normal }
        .mdm-l{ display:flex; gap:10px; font-size:12px; color:rgba(255,255,255,.8); animation:mdmIn .4s var(--ease) both } .mdm-l time{ color:rgba(255,255,255,.4); font-variant-numeric:tabular-nums } .mdm-l.bad span{ color:#ff9db0 }
        @keyframes mdmIn{ from{ opacity:0; transform:translateY(-8px) } to{ opacity:1; transform:none } }

        .mdm-stage{ position:relative; display:grid; place-items:center; min-height:560px; perspective:1400px }
        .mdm-aura{ position:absolute; width:520px; height:520px; max-width:100%; border-radius:50%; filter:blur(10px); transition:background .8s }
        .mdm-phone{ position:relative; width:min(290px,72vw); aspect-ratio:9/18.5; border-radius:46px; padding:9px; background:linear-gradient(145deg,#2a2e3b,#0b0d14); box-shadow:0 40px 90px rgba(0,0,0,.65), 0 0 0 2px #3a3f50 inset, 0 0 70px rgba(130,110,255,.25);
          transform:rotateY(-14deg) rotateX(5deg); transition:transform .8s var(--ease); animation:mdmFloat 6s ease-in-out infinite }
        .mdm-phone:hover{ transform:rotateY(-4deg) rotateX(2deg) } @keyframes mdmFloat{ 50%{ translate:0 -10px } }
        .mdm-phone.shake{ animation:mdmFloat 6s ease-in-out infinite, mdmShake .6s } @keyframes mdmShake{ 20%{ rotate:-2.5deg } 40%{ rotate:2.5deg } 60%{ rotate:-1.5deg } 80%{ rotate:1deg } }
        .mdm-notch{ position:absolute; top:17px; left:50%; width:84px; height:24px; margin-left:-42px; border-radius:99px; background:#000; z-index:5 }
        .mdm-screen{ position:relative; width:100%; height:100%; border-radius:38px; overflow:hidden; background:linear-gradient(170deg,#6a55ff 0%,#3b1d8f 45%,#150a3a 100%); transition:background .8s; color:#fff }
        .mdm-screen.is-locked{ background:linear-gradient(170deg,#3a0f1c 0%,#1d0711 50%,#08030a 100%) }
        .mdm-status{ position:absolute; top:14px; left:24px; right:24px; display:flex; justify-content:space-between; font-size:11px; font-weight:700; z-index:4 }
        .mdm-home,.mdm-lock,.mdm-code{ position:absolute; inset:0; display:flex; flex-direction:column; align-items:center; transition:opacity .6s, transform .6s var(--ease) }
        .mdm-home{ padding-top:22%; } .mdm-time{ font-family:var(--font-outfit); font-size:62px; font-weight:300; letter-spacing:-2px; line-height:1 } .mdm-sub{ margin-top:8px; font-size:11px; opacity:.85; text-align:center; padding:0 18px }
        .mdm-apps{ margin-top:auto; margin-bottom:12%; display:grid; grid-template-columns:repeat(4,1fr); gap:12px; padding:0 18px; width:100% }
        .mdm-apps span{ aspect-ratio:1; display:grid; place-items:center; font-size:20px; border-radius:15px; background:rgba(255,255,255,.14); backdrop-filter:blur(6px); animation:mdmPop .5s var(--ease) both } @keyframes mdmPop{ from{ opacity:0; transform:scale(.6) } to{ opacity:1; transform:none } }
        .mdm-lock{ justify-content:center; padding:0 22px; text-align:center; gap:10px }
        .mdm-padlock{ width:78px; height:78px; border-radius:50%; display:grid; place-items:center; color:#ff8ea0; background:rgba(255,70,100,.16); border:1.5px solid rgba(255,90,120,.6); box-shadow:0 0 50px rgba(255,70,100,.5); animation:mdmDrop .7s var(--ease) both }
        @keyframes mdmDrop{ from{ transform:translateY(-60px) scale(1.5); opacity:0 } 60%{ transform:translateY(6px) } to{ transform:none; opacity:1 } }
        .mdm-lock h4{ font-family:var(--font-outfit); font-size:22px; font-weight:900; margin-top:6px } .mdm-lock p{ font-size:11.5px; line-height:1.55; opacity:.75 }
        .mdm-pay{ margin-top:8px; padding:11px 22px; border-radius:99px; background:linear-gradient(110deg,#ff6b88,#ff9d6b); font-size:12px; font-weight:900; color:#2a0710 }
        .mdm-scan{ position:absolute; left:0; right:0; height:70px; top:-70px; background:linear-gradient(180deg,transparent,rgba(255,90,120,.28),transparent); animation:mdmScan 2.6s linear infinite } @keyframes mdmScan{ to{ top:110% } }
        .mdm-code{ justify-content:center; gap:14px; background:rgba(10,6,30,.82); backdrop-filter:blur(8px); text-align:center } .mdm-code h4{ font-family:var(--font-outfit); font-size:15px; font-weight:800 }
        .mdm-dig{ display:flex; gap:7px } .mdm-dig i{ width:28px; height:36px; border-radius:9px; display:grid; place-items:center; font-style:normal; font-weight:900; font-size:17px; background:rgba(255,255,255,.1); border:1px solid rgba(255,255,255,.2); transition:all .25s } .mdm-dig i.on{ background:rgba(150,130,255,.4); border-color:#cbbfff; transform:translateY(-3px) }
        .mdm-keys{ display:grid; grid-template-columns:repeat(3,1fr); gap:8px; width:78% } .mdm-keys span{ padding:9px 0; border-radius:12px; background:rgba(255,255,255,.08); font-size:14px; font-weight:700; transition:background .2s } .mdm-keys span.hit{ background:rgba(150,130,255,.45) }
        @media (max-width:900px){ .mdm-desktop{ display:none } .mdm-mobile{ display:block } .mdm-grid{ grid-template-columns:1fr; gap:14px } .mdm-grid > *:nth-child(2){ order:-1 } .mdm-stage{ min-height:0; padding:8px 0 4px } .mdm-phone{ transform:none; width:min(236px,64vw) } .mdm-aura{ width:340px; height:340px } }
        @media (max-width:600px){
          .mdm-console{ padding:16px !important; gap:12px } .mdm-device{ padding:10px 0 } .mdm-device b{ font-size:15px }
          .mdm-btn{ padding:12px 8px; font-size:12px; gap:6px; border-radius:12px } .mdm-btns{ gap:8px }
          .mdm-log{ min-height:0; padding:10px 12px } .mdm-l{ font-size:11px } .mdm-l:nth-of-type(n+4){ display:none }
          .mdm-time{ font-size:50px } .mdm-sub{ font-size:10px } .mdm-apps{ gap:9px; padding:0 14px } .mdm-apps span{ font-size:17px; border-radius:12px }
          .mdm-lock p{ font-size:10.5px } .mdm-lock h4{ font-size:19px } .mdm-padlock{ width:64px; height:64px } .mdm-pay{ padding:9px 18px; font-size:11px }
        }
        @media (prefers-reduced-motion: reduce){ .mdm-phone,.mdm-scan,.mdm-btn.hint{ animation:none } }
      `}</style>
    </section>
  );
}
