"use client";
import { useState } from "react";
import Reveal from "./Reveal";
import { SectionLabel } from "./Services";

const testimonials = [
  {
    company: "VDREX Lanka",
    role: "Distribution Partner",
    initial: "V",
    project: "Siyal Distribution System",
    badge: "LATEST",
    type: "Web",
    quote:
      "VDREX Lanka would like to extend its sincere gratitude to the Niolla Team for successfully developing and implementing the Siyal Distribution System tailored to our business requirements.\n\nFrom the initial planning stage through to implementation, the Niolla Team demonstrated a strong understanding of our operational needs and delivered a solution that effectively supports our distribution processes. Their ability to customize the system according to our specific requirements has significantly improved the efficiency and management of our day-to-day operations.\n\nThroughout the project, the team maintained a highly professional, responsive, and collaborative approach. They were always willing to listen to our feedback, address our requirements promptly, and provide practical solutions whenever needed.\n\nWe sincerely appreciate the dedication, expertise, and continuous support provided by the Niolla Team. Their commitment to delivering a high-quality solution and ensuring customer satisfaction has made them a trusted technology partner for our organization.\n\nWe highly recommend Niolla to any business seeking reliable, innovative, and customized software solutions.",
  },
  {
    company: "Reliance PAY",
    role: "FinTech Partner",
    initial: "R",
    project: "Device Management System",
    badge: "LATEST",
    type: "Mobile",
    quote:
      "I have had the pleasure of working with Niolla on the development of our Device Management system, and I am thoroughly impressed with the results.\n\nThe quality of their technical work is exceptional. They have a deep understanding of system architecture and successfully delivered a robust, functional system that meets all our requirements. Beyond their technical expertise, Niolla is an incredibly reliable partner. Their communication is consistently clear and professional, and they are remarkably fast to respond to any queries or updates.\n\nWhat I appreciate most is their availability; no matter the time, they are ready to connect, provide support, and ensure the project moves forward without delays. I highly recommend Niolla to anyone looking for a skilled, dedicated, and highly responsive developer for complex system integration and web development projects.",
  },
  {
    company: "Horizon Ventures",
    role: "Technology Partner",
    initial: "H",
    project: "Custom Software Solution",
    badge: "NEW",
    type: "Web",
    quote:
      "The NIOLLA Team transformed our business logic into a flawless digital reality. Their expertise in custom software solutions combined with a highly professional and flexible development process exceeded our expectations. For any organization looking to scale confidently with modern technology, NIOLLA is the ultimate choice.",
  },
  {
    company: "Apex Global Holdings",
    role: "Enterprise Partner",
    initial: "A",
    project: "Enterprise System",
    badge: "NEW",
    type: "Mobile",
    quote:
      "We would like to express our deepest appreciation to the NIOLLA Team for architecting and deploying our enterprise system. From the blueprints to the final release, their technical prowess in customizing complex workflows completely revolutionized our daily operations. The team's responsive, collaborative, and elite engineering approach ensured a seamless transition. NIOLLA is undeniably a trusted tech partner for any enterprise seeking cutting-edge, innovative software architecture.",
  },
];

function StarRating() {
  return (
    <div style={{ display: "flex", gap: 3, marginBottom: 16 }}>
      {[...Array(5)].map((_, i) => (
        <svg key={i} width="14" height="14" viewBox="0 0 24 24" fill="rgba(255,255,255,0.85)">
          <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
        </svg>
      ))}
    </div>
  );
}

function QuoteIcon({ color }: { color: string }) {
  return (
    <svg width="32" height="22" viewBox="0 0 32 22" fill="none" style={{ marginBottom: 16, opacity: 0.18 }}>
      <path d="M0 22V13.4C0 9.667 0.933 6.6 2.8 4.2 4.667 1.8 7.333.4 10.8 0l1.4 2.6C9.467 3.267 7.667 4.333 6.4 5.8 5.133 7.267 4.4 9 4.2 11H8V22H0zm18 0V13.4c0-3.733.933-6.8 2.8-9.2C22.667 1.8 25.333.4 28.8 0l1.4 2.6c-2.733.667-4.533 1.733-5.8 3.2-1.267 1.467-2 3.2-2.2 5.2H26V22H18z" fill={color} />
    </svg>
  );
}

export default function Testimonials() {
  const [expanded, setExpanded] = useState<number | null>(null);

  return (
    <section id="testimonials" style={{
      padding: "clamp(80px,10vw,120px) clamp(24px,5vw,80px)",
      position: "relative", zIndex: 1, overflow: "hidden",
      background: "rgba(8,8,8,0.34)",
    }}>
      {/* Subtle top divider glow */}
      <div style={{
        position: "absolute", top: 0, left: "10%", right: "10%", height: 1,
        background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.08) 30%, rgba(255,255,255,0.08) 70%, transparent)",
        pointerEvents: "none",
      }} />

      <div style={{ maxWidth: "var(--max-w,1400px)", margin: "0 auto", position: "relative", zIndex: 1 }}>

        {/* Header */}
        <Reveal direction="up">
          <div style={{ marginBottom: "clamp(44px,5.5vw,72px)" }}>
            <SectionLabel label="Client Stories" />
            <h2 style={{
              fontFamily: "var(--font-outfit)", fontSize: "clamp(28px,3.8vw,50px)",
              fontWeight: 900, color: "#fff", letterSpacing: -2, lineHeight: 1.08,
              marginBottom: 14,
            }}>
              Built Together,{" "}
              <span style={{ color: "rgba(255,255,255,0.38)" }}>Proven Together</span>
            </h2>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <p style={{ fontSize: 14, color: "rgba(255,255,255,0.42)", lineHeight: 1.75, margin: 0 }}>
                Our most recent client recommendations — unfiltered, direct, and earned.
              </p>
              <span style={{
                flexShrink: 0, fontSize: 8, fontWeight: 800, letterSpacing: ".16em",
                textTransform: "uppercase", padding: "3px 8px", borderRadius: 3,
                border: "1px solid rgba(255,255,255,0.14)",
                color: "rgba(255,255,255,0.35)",
                fontFamily: "monospace",
              }}>
                4 Reviews
              </span>
            </div>
          </div>
        </Reveal>

        {/* Cards */}
        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(min(100%,520px),1fr))",
          gap: "clamp(18px,2.5vw,32px)",
        }}>
          {testimonials.map((t, i) => {
            const isOpen = expanded === i;
            const SHORT_LIMIT = 360;
            const needsTruncation = t.quote.length > SHORT_LIMIT;
            const displayedQuote = needsTruncation && !isOpen
              ? t.quote.slice(0, SHORT_LIMIT).trimEnd() + "…"
              : t.quote;

            return (
              <Reveal key={i} direction="up" delay={i * 0.1}>
                <div style={{
                  position: "relative",
                  borderRadius: 16,
                  border: "1px solid rgba(255,255,255,0.09)",
                  background: "#0a0a0e",
                  padding: "clamp(28px,3vw,40px)",
                  display: "flex", flexDirection: "column",
                  transition: "border-color .3s, box-shadow .3s",
                  boxShadow: "0 20px 60px rgba(0,0,0,0.55)",
                }}
                  onMouseEnter={e => {
                    (e.currentTarget as HTMLDivElement).style.borderColor = "rgba(255,255,255,0.18)";
                    (e.currentTarget as HTMLDivElement).style.boxShadow = "0 28px 80px rgba(0,0,0,0.70)";
                  }}
                  onMouseLeave={e => {
                    (e.currentTarget as HTMLDivElement).style.borderColor = "rgba(255,255,255,0.09)";
                    (e.currentTarget as HTMLDivElement).style.boxShadow = "0 20px 60px rgba(0,0,0,0.55)";
                  }}
                >
                  {/* Top accent line */}
                  <div style={{
                    position: "absolute", top: 0, left: "12%", right: "12%", height: 1,
                    background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.20), transparent)",
                    borderRadius: 1,
                  }} />

                  {/* Top-right badges row */}
                  <div style={{
                    position: "absolute", top: 20, right: 20,
                    display: "flex", alignItems: "center", gap: 6,
                  }}>
                    {/* Type badge — Web / Mobile */}
                    <div style={{
                      fontSize: 7, fontWeight: 800, letterSpacing: ".18em",
                      textTransform: "uppercase", padding: "3px 9px", borderRadius: 3,
                      background: t.type === "Mobile"
                        ? "rgba(130,100,255,0.12)"
                        : "rgba(40,180,255,0.10)",
                      border: t.type === "Mobile"
                        ? "1px solid rgba(130,100,255,0.30)"
                        : "1px solid rgba(40,180,255,0.28)",
                      color: t.type === "Mobile"
                        ? "rgba(160,130,255,0.90)"
                        : "rgba(80,190,255,0.90)",
                      fontFamily: "monospace",
                    }}>
                      {t.type}
                    </div>
                    {/* Status badge */}
                    <div style={{
                      fontSize: 7, fontWeight: 800, letterSpacing: ".18em",
                      textTransform: "uppercase", padding: "3px 8px", borderRadius: 3,
                      border: "1px solid rgba(255,255,255,0.12)",
                      color: "rgba(255,255,255,0.28)", fontFamily: "monospace",
                    }}>
                      {t.badge}
                    </div>
                  </div>

                  {/* Quote icon */}
                  <QuoteIcon color="#fff" />

                  {/* Stars */}
                  <StarRating />

                  {/* Quote text */}
                  <div style={{
                    fontSize: 13.5, color: "rgba(255,255,255,0.62)", lineHeight: 1.82,
                    fontFamily: "var(--font-outfit)", flex: 1,
                    whiteSpace: "pre-line", marginBottom: 20,
                  }}>
                    {displayedQuote}
                  </div>

                  {/* Read more / less toggle */}
                  {needsTruncation && (
                    <button
                      onClick={() => setExpanded(isOpen ? null : i)}
                      style={{
                        alignSelf: "flex-start",
                        background: "none", border: "none", cursor: "pointer",
                        fontSize: 11, fontWeight: 700, letterSpacing: ".10em",
                        textTransform: "uppercase", fontFamily: "monospace",
                        color: "rgba(255,255,255,0.45)",
                        padding: "0 0 16px",
                        transition: "color .2s",
                      }}
                      onMouseEnter={e => (e.currentTarget.style.color = "rgba(255,255,255,0.85)")}
                      onMouseLeave={e => (e.currentTarget.style.color = "rgba(255,255,255,0.45)")}
                    >
                      {isOpen ? "↑ Show less" : "Read full recommendation →"}
                    </button>
                  )}

                  {/* Divider */}
                  <div style={{
                    height: 1, marginBottom: 20,
                    background: "linear-gradient(90deg, rgba(255,255,255,0.10), transparent)",
                  }} />

                  {/* Company info */}
                  <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                    <div style={{
                      width: 44, height: 44, borderRadius: "50%", flexShrink: 0,
                      background: "rgba(255,255,255,0.07)",
                      border: "1px solid rgba(255,255,255,0.14)",
                      display: "flex", alignItems: "center", justifyContent: "center",
                      fontFamily: "var(--font-outfit)", fontSize: 16, fontWeight: 900,
                      color: "rgba(255,255,255,0.70)",
                    }}>
                      {t.initial}
                    </div>
                    <div>
                      <div style={{
                        fontFamily: "var(--font-outfit)", fontSize: 14, fontWeight: 800,
                        color: "#fff", lineHeight: 1.2, marginBottom: 3,
                      }}>
                        {t.company}
                      </div>
                      <div style={{
                        fontSize: 10, fontWeight: 600, letterSpacing: ".10em",
                        textTransform: "uppercase", color: "rgba(255,255,255,0.32)",
                        fontFamily: "monospace",
                      }}>
                        {t.role} · {t.project}
                      </div>
                    </div>
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>

      </div>
    </section>
  );
}
