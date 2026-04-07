const items = [
  { icon: "🏦", label: "Finance Sector" },
  { icon: "🛍️", label: "Retail Industry" },
  { icon: "🛡️", label: "Insurance Firms" },
  { icon: "🏥", label: "Healthcare" },
  { icon: "🚚", label: "Logistics" },
  { icon: "🏢", label: "Enterprise" },
  { icon: "🛒", label: "E-Commerce" },
  { icon: "🎓", label: "Education" },
];

export default function TrustBar() {
  const doubled = [...items, ...items];
  return (
    <div
      style={{
        background:"var(--bg2)",
        borderTop:"1px solid var(--border)",
        borderBottom:"1px solid var(--border)",
        overflow:"hidden", position:"relative", zIndex:1,
      }}
    >
      {/* fade edges */}
      <div style={{ position:"absolute", top:0, bottom:0, left:0, width:100, zIndex:2,
        background:"linear-gradient(90deg,var(--bg2),transparent)", pointerEvents:"none" }} />
      <div style={{ position:"absolute", top:0, bottom:0, right:0, width:100, zIndex:2,
        background:"linear-gradient(-90deg,var(--bg2),transparent)", pointerEvents:"none" }} />

      <div style={{ display:"flex", width:"max-content", animation:"marquee 28s linear infinite" }}>
        {doubled.map((it, i) => (
          <div key={i} style={{
            display:"flex", alignItems:"center", gap:10,
            padding:"24px 56px",
            fontSize:12, fontWeight:700, letterSpacing:2,
            textTransform:"uppercase", color:"var(--t3)",
            whiteSpace:"nowrap", flexShrink:0,
            borderRight:"1px solid var(--border)",
          }}>
            <span style={{ fontSize:18 }}>{it.icon}</span>
            {it.label}
          </div>
        ))}
      </div>

      <style>{`@keyframes marquee { 0%{transform:translateX(0)} 100%{transform:translateX(-50%)} }`}</style>
    </div>
  );
}
