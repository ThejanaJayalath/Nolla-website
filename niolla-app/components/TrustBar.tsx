import {
  Landmark, ShoppingBag, ShieldCheck, HeartPulse,
  Truck, Building2, ShoppingCart, GraduationCap,
} from "lucide-react";

const items = [
  { Icon: Landmark,      label: "Finance Sector" },
  { Icon: ShoppingBag,   label: "Retail Industry" },
  { Icon: ShieldCheck,   label: "Insurance Firms" },
  { Icon: HeartPulse,    label: "Healthcare" },
  { Icon: Truck,         label: "Logistics" },
  { Icon: Building2,     label: "Enterprise" },
  { Icon: ShoppingCart,  label: "E-Commerce" },
  { Icon: GraduationCap, label: "Education" },
];

export default function TrustBar() {
  const doubled = [...items, ...items];
  return (
    <div
      style={{
        background:"rgba(14,14,14,0.55)",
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
            <it.Icon size={17} strokeWidth={2} style={{ flexShrink:0 }} />
            {it.label}
          </div>
        ))}
      </div>

      <style>{`@keyframes marquee { 0%{transform:translateX(0)} 100%{transform:translateX(-50%)} }`}</style>
    </div>
  );
}
