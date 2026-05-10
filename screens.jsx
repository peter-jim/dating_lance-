// All booking-flow screen components for "Dinner with Lance"
// Globals exposed at the bottom for app.jsx to consume.

const { useState, useEffect, useMemo, useRef } = React;

// ============ Shared bits ============

const PRICE = 199;
const LANCE_TAGS = [
  "AI 行业 5 年", "Vibe Coding", "AI 工具实战",
  "自媒体冷启动", "独立开发", "Prompt 工程",
  "副业变现", "RAG · Agent", "AIGC 内容",
  "成都生活", "夜跑 & 咖啡", "电影聊天"
];

const FAQ_ITEMS = [
  {
    q: "这顿饭怎么吃？",
    a: "Lance 会在成都市区选一家安静、可以好好聊天的餐厅，一对一或最多 2 人。预约成功后会在微信发详细地址 + 当晚菜单方向；到店各自落座、Lance 会准时到场，整顿饭大约 90 分钟到 2 小时。",
  },
  {
    q: "可以聊点什么？",
    a: "聊你最近被卡住的 AI / 开发问题、想做的产品、自媒体冷启动、独立开发出海、副业变现……或者就单纯吃顿饭聊聊电影和成都。带具体问题来效果最好；Lance 会在饭前提前看一眼你的资料。",
  },
  {
    q: "餐费怎么算？",
    a: "预约费 ¥" + PRICE + " 包含 Lance 的时间。当晚饭费 AA。如果你坚持要请，那也可以——但不影响预约。",
  },
  {
    q: "退款规则？",
    a: "提前 48 小时取消，全额退款。48 小时以内取消，可改期一次。无故失约不退款。Lance 这边因为不可抗力取消，全额退款 + 赠送一次免费预约。",
  },
  {
    q: "我能带朋友吗？",
    a: "可以,但最多 2 人 (含你),需要在留言里写清楚。3 人及以上请单独私信 Lance 安排。",
  },
];

// ============ Calendar helpers ============

function buildCalendar(daysAhead = 21) {
  // Returns array of { date: Date, available: bool, slots: [...] }
  const today = new Date();
  today.setHours(0,0,0,0);
  const results = [];
  for (let i = 1; i <= daysAhead; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() + i);
    const dow = d.getDay();
    // Monday rest, mostly available weekday evenings + weekends both
    const isMon = dow === 1;
    const isWeekend = dow === 0 || dow === 6;
    const slots = [];
    if (!isMon) {
      if (isWeekend) {
        slots.push({ id: "lunch", label: "午餐", time: "12:30" });
      }
      slots.push({ id: "dinner", label: "晚餐", time: "19:00" });
    }
    // pseudo-random unavailability based on date
    const seed = (d.getDate() * 7 + d.getMonth() * 31) % 11;
    const fullyBooked = seed === 3 || seed === 7;
    results.push({
      date: d,
      available: slots.length > 0 && !fullyBooked,
      slots: fullyBooked ? [] : slots,
    });
  }
  return results;
}

const WEEK_CN = ["日","一","二","三","四","五","六"];
const fmtDay = (d) => d.getDate().toString().padStart(2,"0");
const fmtMonth = (d) => (d.getMonth() + 1).toString().padStart(2,"0");
const fmtFull = (d) => `${d.getFullYear()}.${fmtMonth(d)}.${fmtDay(d)}`;

// ============ Hero / Landing ============

function MastheadBar() {
  return (
    <div style={{
      display:"flex", alignItems:"center", justifyContent:"space-between",
      padding: "14px 22px",
      borderBottom: "1px solid var(--rule)",
      fontFamily: "JetBrains Mono, monospace",
      fontSize: 11, letterSpacing: ".18em", textTransform: "uppercase",
      color: "var(--ink-soft)",
    }}>
      <span>Vol. 01</span>
      <span style={{ color:"var(--accent)" }}>● 成都 / Chengdu</span>
      <span>May 2026</span>
    </div>
  );
}

function HeroPortrait({ layout }) {
  // image-slot. Aspect ratio kept tall for magazine cover feel.
  return (
    <div style={{
      position: "relative",
      width: "100%",
      aspectRatio: layout === "portrait" ? "4 / 5" : "16 / 11",
      background: "var(--paper-2)",
      overflow: "hidden",
    }}>
      <image-slot
        id="lance-hero"
        placeholder="把 Lance 的人物照片拖进来"
        shape="rect"
        style={{ width:"100%", height:"100%", "--placeholder-bg":"linear-gradient(135deg, var(--accent-soft), var(--paper-2))" }}
      ></image-slot>

      <div style={{
        position:"absolute", right:14, top:14,
        transform:"rotate(6deg)",
        background:"var(--paper)", color:"var(--ink)",
        border:"1px solid var(--ink)",
        padding:"10px 12px", borderRadius:4,
        font:"500 11px/1.3 'JetBrains Mono', monospace",
        letterSpacing:".1em", textTransform:"uppercase",
        boxShadow: "var(--shadow)",
      }}>
        约一顿饭<br/>¥{PRICE} / 位
      </div>

      {/* Bottom gradient + tag */}
      <div style={{
        position:"absolute", left:0, right:0, bottom:0,
        padding: "60px 18px 18px",
        background: "linear-gradient(180deg, transparent, rgba(0,0,0,.45))",
        color:"#fff",
        display:"flex", justifyContent:"space-between", alignItems:"flex-end",
        gap:12,
      }}>
        <div style={{ font:"500 11px/1.3 'JetBrains Mono', monospace", letterSpacing:".18em", textTransform:"uppercase", opacity:.85 }}>
          a private dinner / 一顿私人晚餐
        </div>
        <div style={{ font:"500 11px/1.3 'JetBrains Mono', monospace", letterSpacing:".18em", opacity:.85 }}>
          90–120 min
        </div>
      </div>
    </div>
  );
}

function HeroTitle({ layout }) {
  return (
    <div style={{
      padding: layout === "portrait" ? "26px 22px 10px" : "44px 22px 10px",
      position: "relative",
    }}>
      <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom: 14 }}>
        <span className="sticker">No. 001</span>
        <span style={{ font:"400 12px/1 'JetBrains Mono', monospace", color:"var(--ink-mute)", letterSpacing:".14em", textTransform:"uppercase" }}>
          A series of dinners
        </span>
      </div>

      <h1 className="display" style={{
        margin: 0,
        fontSize: "clamp(56px, 13vw, 132px)",
        lineHeight: .92,
        letterSpacing: "-0.015em",
        fontWeight: 400,
      }}>
        Dinner<br/>
        <span style={{ fontStyle:"italic", color:"var(--accent)" }}>with</span> Lance.
      </h1>

      <div className="cn-serif" style={{
        marginTop: 14,
        fontSize: "clamp(20px, 5.4vw, 34px)",
        lineHeight: 1.25,
        color: "var(--ink-soft)",
        letterSpacing: ".02em",
        fontWeight: 500,
      }}>
        与 <span style={{ color:"var(--ink)" }}>Lance</span> 在成都同桌吃一顿饭
      </div>
    </div>
  );
}

function HeroLede() {
  return (
    <div style={{
      padding: "16px 22px 4px",
      display:"grid",
      gridTemplateColumns: "minmax(0,1fr)",
      gap: 18,
    }}>
      <p className="cn-serif" style={{
        margin: 0,
        font: "500 17px/1.65 'Noto Serif SC', serif",
        color: "var(--ink-soft)",
        textWrap: "pretty",
      }}>
        5 年 AI 行业开发，自媒体博主。擅长 <em style={{ color:"var(--accent-deep)", fontStyle:"italic" }}>vibe coding</em> 与 AI 解答。
        把你最近卡住的产品 / 代码 / 副业问题打包带来，我们一边吃一边聊清楚。
      </p>

      <div style={{ display:"flex", flexWrap:"wrap", gap:6 }}>
        {["@lance.ai", "成都 · 高新区附近", "1 对 1 / 最多 2 人", "90–120 分钟"].map((t,i) => (
          <span key={i} className="mono" style={{
            font: "400 11px/1 'JetBrains Mono', monospace",
            color:"var(--ink-mute)", letterSpacing:".1em", textTransform:"uppercase",
            padding: "8px 0",
            borderTop: "1px solid var(--rule)",
            flex: "1 1 140px", minWidth: 100,
          }}>
            {t}
          </span>
        ))}
      </div>
    </div>
  );
}

function SectionHead({ kicker, title, num }) {
  return (
    <div style={{ padding:"32px 22px 12px", display:"flex", alignItems:"baseline", justifyContent:"space-between", gap:12 }}>
      <div>
        <div className="mono" style={{ font:"500 11px/1 'JetBrains Mono', monospace", color:"var(--accent)", letterSpacing:".22em", textTransform:"uppercase", marginBottom:8 }}>
          {kicker}
        </div>
        <h2 className="display" style={{ margin:0, fontSize:"clamp(28px,6.5vw,44px)", lineHeight:1, letterSpacing:"-0.01em", fontWeight:400 }}>
          {title}
        </h2>
      </div>
      {num && (
        <div className="mono" style={{ font:"400 11px/1 'JetBrains Mono', monospace", color:"var(--ink-mute)", letterSpacing:".18em" }}>
          {num}
        </div>
      )}
    </div>
  );
}

function TopicTags() {
  return (
    <section>
      <SectionHead kicker="What we talk about" title="可以聊什么" num="01" />
      <div style={{ padding:"10px 22px 0", display:"flex", flexWrap:"wrap", gap:8 }}>
        {LANCE_TAGS.map((t, i) => (
          <span key={i} className="tag">{t}</span>
        ))}
      </div>
    </section>
  );
}

function CalendarPreview({ onPick }) {
  const days = useMemo(() => buildCalendar(14), []);
  return (
    <section>
      <SectionHead kicker="Available dates" title="近期空闲" num="02" />
      <div style={{ padding:"6px 12px 0" }}>
        <div className="rail" style={{ padding:"4px 10px 14px" }}>
          {days.map((day, i) => {
            const dow = WEEK_CN[day.date.getDay()];
            const isWknd = day.date.getDay() === 0 || day.date.getDay() === 6;
            return (
              <button
                key={i}
                onClick={() => day.available && onPick(day.date)}
                disabled={!day.available}
                style={{
                  width: 76, height: 100,
                  border: "1px solid " + (day.available ? "var(--rule)" : "transparent"),
                  borderRadius: 14,
                  background: day.available ? "var(--cream)" : "transparent",
                  color: day.available ? "var(--ink)" : "var(--ink-mute)",
                  display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"space-between",
                  padding: "10px 0", cursor: day.available ? "pointer" : "not-allowed",
                  transition: "transform .2s ease, border-color .2s ease, background .2s ease",
                  position: "relative",
                  fontFamily:"DM Sans, sans-serif",
                }}
                onMouseEnter={e => { if(day.available) e.currentTarget.style.transform="translateY(-3px)"; }}
                onMouseLeave={e => { e.currentTarget.style.transform=""; }}
              >
                <div className="mono" style={{ fontSize:10, letterSpacing:".18em", color: isWknd ? "var(--accent)" : "var(--ink-mute)" }}>
                  周{dow}
                </div>
                <div className="display" style={{ fontSize: 36, lineHeight: 1, fontWeight:400 }}>
                  {fmtDay(day.date)}
                </div>
                <div className="mono" style={{ fontSize:10, color:"var(--ink-mute)", letterSpacing:".12em" }}>
                  {day.available ? `${day.slots.length} 时段` : "已满"}
                </div>
                {day.available && (
                  <div style={{
                    position:"absolute", top:8, right:8, width:6, height:6, borderRadius:99,
                    background: "var(--accent)"
                  }} />
                )}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function FaqList() {
  const [open, setOpen] = useState(0);
  return (
    <section>
      <SectionHead kicker="Frequently asked" title="常见问题" num="03" />
      <div style={{ padding: "8px 22px 0" }}>
        {FAQ_ITEMS.map((item, i) => {
          const isOpen = open === i;
          return (
            <div key={i} style={{ borderTop: "1px solid var(--rule)" }}>
              <button
                onClick={() => setOpen(isOpen ? -1 : i)}
                style={{
                  width:"100%", textAlign:"left",
                  background:"transparent", border:0, color:"var(--ink)",
                  padding:"18px 0",
                  display:"flex", alignItems:"center", justifyContent:"space-between", gap:12,
                  cursor:"pointer", fontFamily:"DM Sans, Noto Sans SC, sans-serif",
                }}>
                <span style={{ display:"flex", alignItems:"baseline", gap:14 }}>
                  <span className="mono" style={{ fontSize:11, color:"var(--ink-mute)", letterSpacing:".18em" }}>
                    {String(i+1).padStart(2,"0")}
                  </span>
                  <span className="cn-serif" style={{ fontSize: 19, lineHeight:1.3, fontWeight:500 }}>{item.q}</span>
                </span>
                <span className="display" style={{ fontSize:28, lineHeight:1, color:"var(--accent)", transform: isOpen?"rotate(45deg)":"none", transition:"transform .25s ease" }}>+</span>
              </button>
              <div style={{
                maxHeight: isOpen ? 360 : 0, overflow:"hidden",
                transition:"max-height .35s cubic-bezier(.2,.7,.2,1), opacity .25s ease",
                opacity: isOpen ? 1 : 0,
              }}>
                <p className="cn-serif" style={{
                  margin:0, padding:"0 0 22px 38px",
                  font:"400 15px/1.7 'Noto Serif SC', serif",
                  color:"var(--ink-soft)", textWrap:"pretty",
                }}>
                  {item.a}
                </p>
              </div>
            </div>
          );
        })}
        <hr className="rule" />
      </div>
    </section>
  );
}

function FooterColophon() {
  return (
    <footer style={{
      padding: "40px 22px 32px",
      borderTop: "1px solid var(--rule)",
      marginTop: 24,
      display:"flex", flexWrap:"wrap", gap:12, justifyContent:"space-between", alignItems:"center",
      fontFamily: "JetBrains Mono, monospace",
      fontSize: 11, letterSpacing: ".15em", textTransform:"uppercase",
      color: "var(--ink-mute)",
    }}>
      <span>© Lance 2026 · A series of dinners</span>
      <span>仅限私域粉丝 · Friends of Lance</span>
    </footer>
  );
}

function Hero({ goto, layout }) {
  return (
    <div className="page">
      <MastheadBar />
      <HeroTitle layout={layout} />
      <HeroLede />

      {/* Inline CTA strip */}
      <div style={{ padding:"22px 22px 4px" }}>
        <button className="btn" data-variant="accent" onClick={() => goto("time")} style={{ width:"100%", padding:"18px", fontSize:16 }}>
          约一顿饭 · ¥{PRICE} <span className="arrow">→</span>
        </button>
        <p className="mono" style={{ marginTop:10, fontSize:11, color:"var(--ink-mute)", letterSpacing:".14em", textTransform:"uppercase", textAlign:"center" }}>
          Pay-after-pick · 选时段后付款
        </p>
      </div>

      <TopicTags />
      <CalendarPreview onPick={(d) => goto("time", { date: d })} />
      <FaqList />
      <FooterColophon />
    </div>
  );
}

// ============ Time selection screen ============

function TimeScreen({ ctx, setCtx, goto }) {
  const days = useMemo(() => buildCalendar(21), []);
  const [selectedDate, setSelectedDate] = useState(ctx.date || null);
  const [selectedSlot, setSelectedSlot] = useState(ctx.slot || null);

  useEffect(() => {
    if (ctx.date && !selectedDate) setSelectedDate(ctx.date);
  }, [ctx.date]);

  const dayObj = selectedDate ? days.find(d => d.date.toDateString() === selectedDate.toDateString()) : null;
  const slots = dayObj ? dayObj.slots : [];

  const ready = selectedDate && selectedSlot;

  return (
    <div className="page" style={{ paddingBottom: 120 }}>
      <ScreenHeader step={1} total={3} title="选个时段" kicker="Pick a date & time" onBack={() => goto("hero")} />

      <div style={{ padding:"16px 22px 0" }}>
        <div className="mono" style={{ fontSize:11, color:"var(--ink-mute)", letterSpacing:".18em", textTransform:"uppercase", marginBottom:10 }}>
          A · 选日期
        </div>
        <div className="rail" style={{ marginLeft:-22, marginRight:-22, paddingLeft:22, paddingRight:22 }}>
          {days.map((day, i) => {
            const isSel = selectedDate && selectedDate.toDateString() === day.date.toDateString();
            const dow = WEEK_CN[day.date.getDay()];
            const isWknd = day.date.getDay() === 0 || day.date.getDay() === 6;
            return (
              <button
                key={i}
                disabled={!day.available}
                onClick={() => { setSelectedDate(day.date); setSelectedSlot(null); }}
                style={{
                  width:72, height:96,
                  border: isSel ? "1px solid var(--accent)" : "1px solid " + (day.available ? "var(--rule)" : "transparent"),
                  background: isSel ? "var(--accent)" : (day.available ? "var(--cream)" : "transparent"),
                  color: isSel ? "#fff" : (day.available ? "var(--ink)" : "var(--ink-mute)"),
                  borderRadius: 14,
                  display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", gap:6,
                  cursor: day.available ? "pointer" : "not-allowed",
                  transition: "transform .2s ease, background .2s ease, border-color .2s ease, color .2s ease",
                  fontFamily:"DM Sans, sans-serif",
                }}
              >
                <span className="mono" style={{ fontSize:10, letterSpacing:".18em", color: isSel ? "rgba(255,255,255,.7)" : (isWknd ? "var(--accent)" : "var(--ink-mute)") }}>
                  周{dow}
                </span>
                <span className="display" style={{ fontSize:32, lineHeight:1, fontWeight:400 }}>{fmtDay(day.date)}</span>
                <span className="mono" style={{ fontSize:9, letterSpacing:".14em", color: isSel ? "rgba(255,255,255,.7)" : "var(--ink-mute)" }}>
                  {fmtMonth(day.date)}月
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div style={{ padding:"22px 22px 0" }}>
        <div className="mono" style={{ fontSize:11, color:"var(--ink-mute)", letterSpacing:".18em", textTransform:"uppercase", marginBottom:10 }}>
          B · 选时段
        </div>
        {!selectedDate && (
          <p className="cn-serif" style={{ margin:0, color:"var(--ink-mute)", fontSize:15 }}>← 先选一个日期</p>
        )}
        {selectedDate && slots.length === 0 && (
          <p className="cn-serif" style={{ margin:0, color:"var(--ink-mute)", fontSize:15 }}>这天已经满了，看看其他日期？</p>
        )}
        {selectedDate && slots.length > 0 && (
          <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit, minmax(140px, 1fr))", gap:10 }}>
            {slots.map((s) => {
              const isSel = selectedSlot && selectedSlot.id === s.id;
              return (
                <button key={s.id}
                  onClick={() => setSelectedSlot(s)}
                  style={{
                    border: "1px solid " + (isSel ? "var(--accent)" : "var(--rule)"),
                    background: isSel ? "var(--accent)" : "transparent",
                    color: isSel ? "#fff" : "var(--ink)",
                    borderRadius: 14, padding: "16px 18px", cursor:"pointer",
                    display:"flex", flexDirection:"column", alignItems:"flex-start", gap:6,
                    fontFamily:"DM Sans, Noto Sans SC, sans-serif",
                    transition: "all .2s ease",
                  }}>
                  <span className="cn-serif" style={{ fontSize:18, fontWeight:500 }}>{s.label}</span>
                  <span className="mono" style={{ fontSize:13, letterSpacing:".1em", opacity:.8 }}>{s.time} · 90 min</span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Location card */}
      <div style={{ padding:"28px 22px 0" }}>
        <div className="mono" style={{ fontSize:11, color:"var(--ink-mute)", letterSpacing:".18em", textTransform:"uppercase", marginBottom:10 }}>
          C · 地点
        </div>
        <div style={{
          border:"1px solid var(--rule)", borderRadius:18, padding:18,
          background:"var(--cream)",
          display:"flex", gap:14, alignItems:"flex-start",
        }}>
          <div style={{
            width:48, height:48, flex:"0 0 48px",
            borderRadius:12, background:"var(--accent)", color:"#fff",
            display:"flex", alignItems:"center", justifyContent:"center",
            fontFamily:"Instrument Serif, serif", fontSize:28, fontStyle:"italic"
          }}>
            ⌖
          </div>
          <div>
            <div className="cn-serif" style={{ fontSize:17, fontWeight:500, marginBottom:4 }}>成都市区 · 高新区附近</div>
            <p className="mono" style={{ margin:0, fontSize:12, color:"var(--ink-mute)", letterSpacing:".08em", lineHeight:1.6 }}>
              确认预约后，Lance 会通过微信发送具体地址 + 当晚菜系方向。
            </p>
          </div>
        </div>
      </div>

      <BottomBar disabled={!ready} ctaLabel={`下一步 · 付款 ¥${PRICE}`} onClick={() => {
        setCtx({ ...ctx, date: selectedDate, slot: selectedSlot });
        goto("pay");
      }}>
        <Summary date={selectedDate} slot={selectedSlot} />
      </BottomBar>
    </div>
  );
}

function ScreenHeader({ step, total, title, kicker, onBack }) {
  return (
    <header style={{ padding:"18px 22px 0" }}>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
        <button className="btn" data-variant="link" onClick={onBack} style={{ padding:"6px 0", fontFamily:"JetBrains Mono, monospace", fontSize:11, letterSpacing:".18em", textTransform:"uppercase", color:"var(--ink-mute)" }}>
          ← 返回
        </button>
        <span className="mono" style={{ fontSize:11, color:"var(--ink-mute)", letterSpacing:".18em", textTransform:"uppercase" }}>
          Step {step} / {total}
        </span>
      </div>
      <div style={{ marginTop:18 }}>
        <div className="mono" style={{ fontSize:11, color:"var(--accent)", letterSpacing:".22em", textTransform:"uppercase", marginBottom:8 }}>
          {kicker}
        </div>
        <h2 className="display" style={{ margin:0, fontSize:"clamp(40px, 9vw, 64px)", lineHeight:.95, fontWeight:400, letterSpacing:"-0.01em" }}>
          {title}
        </h2>
      </div>
      <hr className="rule" style={{ marginTop:18 }} />
    </header>
  );
}

function Summary({ date, slot }) {
  if (!date) return null;
  return (
    <div className="cn-serif" style={{ fontSize:13, color:"var(--ink-mute)", lineHeight:1.5 }}>
      {fmtFull(date)} · 周{WEEK_CN[date.getDay()]}{slot ? ` · ${slot.label} ${slot.time}` : ""}
    </div>
  );
}

function BottomBar({ children, ctaLabel, disabled, onClick, loading }) {
  return (
    <div className="safe-bottom" style={{
      position:"sticky", bottom:0, left:0, right:0,
      padding:"14px 22px 14px",
      background:"linear-gradient(180deg, transparent, var(--paper) 30%)",
      backdropFilter:"blur(6px)",
      marginTop: 32,
      borderTop:"1px solid var(--rule)",
    }}>
      <div style={{ display:"flex", gap:14, alignItems:"center", justifyContent:"space-between" }}>
        <div style={{ minWidth:0, flex:"1 1 auto" }}>
          {children}
        </div>
        <button className="btn" data-variant="accent" disabled={disabled || loading} onClick={onClick} style={{ flex:"0 0 auto", padding:"14px 18px" }}>
          {loading ? "处理中…" : <>{ctaLabel} <span className="arrow">→</span></>}
        </button>
      </div>
    </div>
  );
}

// ============ Payment ============

function QrCode({ kind }) {
  // SVG-based fake QR. Deterministic from kind.
  const SIZE = 25;
  const cells = useMemo(() => {
    const c = [];
    let seed = kind === "wechat" ? 7 : 13;
    for (let y=0; y<SIZE; y++) {
      const row = [];
      for (let x=0; x<SIZE; x++) {
        seed = (seed * 9301 + 49297) % 233280;
        row.push(seed % 100 < 48 ? 1 : 0);
      }
      c.push(row);
    }
    // finder squares (3 corners)
    const finders = [[0,0],[0,SIZE-7],[SIZE-7,0]];
    finders.forEach(([fy,fx]) => {
      for (let y=0; y<7; y++) for (let x=0; x<7; x++) {
        const isBorder = y===0||y===6||x===0||x===6;
        const isCenter = y>=2&&y<=4&&x>=2&&x<=4;
        c[fy+y][fx+x] = (isBorder||isCenter) ? 1 : 0;
      }
    });
    return c;
  }, [kind]);

  const fg = kind === "wechat" ? "#0a0a0a" : "#0a0a0a";
  return (
    <svg viewBox={`0 0 ${SIZE} ${SIZE}`} width="100%" style={{ display:"block", aspectRatio:"1/1", background:"#fff", borderRadius:6 }}>
      {cells.map((row, y) => row.map((v, x) => v ? (
        <rect key={`${y}-${x}`} x={x} y={y} width="1" height="1" fill={fg} />
      ) : null))}
      {/* central logo */}
      <rect x={SIZE/2 - 2.5} y={SIZE/2 - 2.5} width="5" height="5" fill="#fff" />
      <rect x={SIZE/2 - 2} y={SIZE/2 - 2} width="4" height="4" fill={kind==="wechat" ? "#06b758" : "#1677ff"} />
      <text x={SIZE/2} y={SIZE/2 + 0.7} textAnchor="middle" fontSize="2.4" fill="#fff" fontFamily="sans-serif" fontWeight="700">
        {kind === "wechat" ? "微" : "支"}
      </text>
    </svg>
  );
}

function WechatModal({ visible, onClose }) {
  if (!visible) return null;
  return (
    <div style={{
      position:"fixed", inset:0, zIndex:999,
      background:"rgba(0,0,0,.55)",
      display:"flex", alignItems:"center", justifyContent:"center",
      padding:20,
      animation: "pageIn 300ms ease both",
    }} onClick={onClose}>
      <div onClick={e => e.stopPropagation()} style={{
        background:"var(--paper)",
        borderRadius:24,
        padding:"36px 28px 28px",
        maxWidth:380,
        width:"100%",
        boxShadow:"0 24px 64px -16px rgba(0,0,0,.4)",
        textAlign:"center",
        position:"relative",
      }}>
        {/* Close button */}
        <button onClick={onClose} style={{
          position:"absolute", top:14, right:14,
          width:32, height:32, borderRadius:99,
          border:"1px solid var(--rule)", background:"transparent",
          color:"var(--ink-mute)", cursor:"pointer",
          font:"400 18px/1 sans-serif",
          display:"flex", alignItems:"center", justifyContent:"center",
        }}>×</button>

        {/* Success icon */}
        <div style={{
          width:64, height:64, borderRadius:99,
          background:"var(--accent)", color:"#fff",
          display:"flex", alignItems:"center", justifyContent:"center",
          margin:"0 auto 18px",
          fontSize:28, fontFamily:"Instrument Serif, serif", fontStyle:"italic",
        }}>✓</div>

        <div className="cn-serif" style={{ fontSize:22, fontWeight:700, marginBottom:6, color:"var(--ink)" }}>
          支付成功
        </div>
        <p className="cn-serif" style={{ margin:"0 0 20px", fontSize:15, color:"var(--ink-soft)", lineHeight:1.6 }}>
          请添加 Lance 的微信，备注「约饭」
        </p>

        {/* WeChat ID card */}
        <div style={{
          background:"var(--cream)",
          border:"1px solid var(--rule)",
          borderRadius:16,
          padding:"18px 20px",
          marginBottom:20,
        }}>
          <div className="mono" style={{ fontSize:10, letterSpacing:".2em", textTransform:"uppercase", color:"var(--ink-mute)", marginBottom:8 }}>
            WeChat ID · 微信号
          </div>
          <div style={{
            fontSize:28, fontWeight:700,
            fontFamily:"JetBrains Mono, monospace",
            color:"var(--accent)",
            letterSpacing:".04em",
            userSelect:"all",
            cursor:"text",
          }}>
            lancese999
          </div>
          <p className="cn-serif" style={{ margin:"10px 0 0", fontSize:12, color:"var(--ink-mute)", lineHeight:1.5 }}>
            长按复制 · Lance 会在 24h 内通过好友请求
          </p>
        </div>

        <button className="btn" data-variant="accent" onClick={onClose} style={{ width:"100%", padding:"16px", fontSize:15 }}>
          我已添加，继续 →
        </button>
      </div>
    </div>
  );
}

function PayScreen({ ctx, setCtx, goto }) {
  const [loading, setLoading] = useState(false);
  const [showWechat, setShowWechat] = useState(false);
  const date = ctx.date;
  const slot = ctx.slot;

  const onPaid = () => {
    setLoading(true);
    setTimeout(() => {
      const orderNo = makeOrderNo();
      setCtx({ ...ctx, paid: true, paidAt: new Date(), orderNo });
      setLoading(false);
      setShowWechat(true);
    }, 700);
  };

  const onWechatClose = () => {
    setShowWechat(false);
    goto("done");
  };

  return (
    <div className="page" style={{ paddingBottom: 120 }}>
      <WechatModal visible={showWechat} onClose={onWechatClose} />
      <ScreenHeader step={2} total={3} title="结账" kicker="Payment" onBack={() => goto("time")} />

      {/* Order summary card */}
      <div style={{ padding: "18px 22px 0" }}>
        <div style={{
          border:"1px solid var(--rule)", borderRadius:18, overflow:"hidden",
          background:"var(--cream)",
        }}>
          <div style={{
            padding:"14px 18px", borderBottom:"1px solid var(--rule)",
            display:"flex", justifyContent:"space-between", alignItems:"center",
            background:"var(--paper-2)",
          }}>
            <span className="mono" style={{ fontSize:11, letterSpacing:".2em", textTransform:"uppercase", color:"var(--ink-mute)" }}>
              Order · 订单
            </span>
            <span className="mono" style={{ fontSize:11, color:"var(--ink-mute)" }}>
              {makeOrderNo()}
            </span>
          </div>
          <div style={{ padding:"18px" }}>
            <div className="cn-serif" style={{ fontSize:22, fontWeight:500, marginBottom:8 }}>
              与 Lance 同桌 · 1 位
            </div>
            <Row label="日期" value={date ? `${fmtFull(date)} · 周${WEEK_CN[date.getDay()]}` : "—"} />
            <Row label="时段" value={slot ? `${slot.label} ${slot.time}` : "—"} />
            <Row label="地点" value="成都市区 · 付款后微信告知" />
            <Row label="时长" value="约 90 分钟" />
            <hr className="rule" style={{ margin:"14px 0" }} />
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"baseline" }}>
              <span className="mono" style={{ fontSize:11, color:"var(--ink-mute)", letterSpacing:".18em", textTransform:"uppercase" }}>合计</span>
              <span className="display" style={{ fontSize:42, lineHeight:1, fontWeight:400 }}>
                ¥<span style={{ color:"var(--accent)" }}>{PRICE}</span>
              </span>
            </div>
            <p className="mono" style={{ margin:"8px 0 0", fontSize:11, color:"var(--ink-mute)", letterSpacing:".08em" }}>
              当晚饭费 AA · 不含
            </p>
          </div>
        </div>
      </div>

      {/* QR codes */}
      <div style={{ padding:"28px 22px 0" }}>
        <div className="mono" style={{ fontSize:11, color:"var(--accent)", letterSpacing:".22em", textTransform:"uppercase", marginBottom:14 }}>
          扫码付款 · Scan to pay
        </div>
        <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit, minmax(220px, 1fr))", gap:14 }}>
          <QrCard kind="wechat" />
          <QrCard kind="alipay" />
        </div>
        <p className="cn-serif" style={{ margin:"14px 0 0", fontSize:13, color:"var(--ink-mute)", lineHeight:1.6, textWrap:"pretty" }}>
          长按 / 截图保存二维码，到对应 App 扫码支付 ¥{PRICE}。备注里写"约饭"或这个订单号即可，方便对账。
        </p>
      </div>

      <BottomBar disabled={false} loading={loading} ctaLabel="我已支付" onClick={onPaid}>
        <div className="cn-serif" style={{ fontSize:13, color:"var(--ink-mute)", lineHeight:1.5 }}>
          支付完成后点这里 →
        </div>
      </BottomBar>
    </div>
  );
}

function QrCard({ kind }) {
  const isWechat = kind === "wechat";
  const brand = isWechat ? "微信支付" : "支付宝";
  const en = isWechat ? "WeChat Pay" : "Alipay";
  const accent = isWechat ? "#06b758" : "#1677ff";
  const imgSrc = isWechat ? "assets/qr-wechat.jpg" : "assets/qr-alipay.jpg";
  return (
    <div style={{
      border:"1px solid var(--rule)", borderRadius:18, padding:14,
      background:"var(--cream)",
      display:"flex", flexDirection:"column", gap:10,
    }}>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
        <span className="cn-serif" style={{ fontSize:15, fontWeight:500 }}>{brand}</span>
        <span className="mono" style={{ fontSize:10, letterSpacing:".15em", color:accent, textTransform:"uppercase" }}>
          {en}
        </span>
      </div>
      <div style={{ position:"relative", padding:10, background:"#fff", borderRadius:10, border:"1px solid var(--rule)" }}>
        <img src={imgSrc} alt={brand + " 收款码"} style={{ display:"block", width:"100%", borderRadius:6 }} />
        <div style={{
          position:"absolute", top:6, left:6,
          width:8, height:8, borderTop:`2px solid ${accent}`, borderLeft:`2px solid ${accent}`,
        }} />
        <div style={{
          position:"absolute", top:6, right:6,
          width:8, height:8, borderTop:`2px solid ${accent}`, borderRight:`2px solid ${accent}`,
        }} />
        <div style={{
          position:"absolute", bottom:6, left:6,
          width:8, height:8, borderBottom:`2px solid ${accent}`, borderLeft:`2px solid ${accent}`,
        }} />
        <div style={{
          position:"absolute", bottom:6, right:6,
          width:8, height:8, borderBottom:`2px solid ${accent}`, borderRight:`2px solid ${accent}`,
        }} />
      </div>
      <div className="mono" style={{ fontSize:10, letterSpacing:".12em", color:"var(--ink-mute)", textAlign:"center" }}>
        Lance · ¥{PRICE}
      </div>
    </div>
  );
}

function Row({ label, value }) {
  return (
    <div style={{ display:"flex", justifyContent:"space-between", alignItems:"baseline", padding:"6px 0", gap:14 }}>
      <span className="mono" style={{ fontSize:11, color:"var(--ink-mute)", letterSpacing:".15em", textTransform:"uppercase", flex:"0 0 auto" }}>{label}</span>
      <span className="cn-serif" style={{ fontSize:14, color:"var(--ink)", textAlign:"right" }}>{value}</span>
    </div>
  );
}

function makeOrderNo() {
  // Stable per render? we'll seed via current second. Caller decides.
  const d = new Date();
  return `LD${d.getFullYear()}${String(d.getMonth()+1).padStart(2,"0")}${String(d.getDate()).padStart(2,"0")}-${Math.floor(Math.random()*9000+1000)}`;
}

// ============ Contact screen removed — WeChat popup handles it ============

// ============ Confirmation ============

function DoneScreen({ ctx, reset, goto }) {
  const date = ctx.date;
  const slot = ctx.slot;
  const orderNo = ctx.orderNo;

  return (
    <div className="page" style={{ paddingBottom: 80 }}>
      <header style={{ padding:"18px 22px 0", display:"flex", justifyContent:"space-between", alignItems:"center" }}>
        <span className="mono" style={{ fontSize:11, letterSpacing:".18em", textTransform:"uppercase", color:"var(--ink-mute)" }}>
          Step 3 / 3
        </span>
        <span className="mono" style={{ fontSize:11, letterSpacing:".18em", textTransform:"uppercase", color:"var(--accent)" }}>
          ● Confirmed
        </span>
      </header>

      <div style={{ padding:"40px 22px 0" }}>
        <div className="display" style={{
          fontSize:"clamp(56px, 14vw, 116px)", lineHeight:.92, fontWeight:400, letterSpacing:"-0.01em",
        }}>
          <span style={{ fontStyle:"italic", color:"var(--accent)" }}>see you</span><br/>
          at dinner.
        </div>
        <p className="cn-serif" style={{ marginTop:18, fontSize:18, lineHeight:1.5, color:"var(--ink-soft)", textWrap:"pretty" }}>
          Lance 已经收到你的预约。
          请添加微信 <strong style={{ color:"var(--accent)" }}>lancese999</strong> 并备注「约饭」，Lance 会在 24 小时内通过好友请求，确认餐厅地址 + 当晚菜系。
        </p>
      </div>

      <div style={{ padding:"32px 22px 0" }}>
        <div style={{
          border:"1px solid var(--rule)", borderRadius:18, padding:"6px 18px",
          background:"var(--cream)",
        }}>
          <Row label="订单号" value={orderNo || "—"} />
          <Row label="微信" value="lancese999" />
          <Row label="日期" value={date ? `${fmtFull(date)} · 周${WEEK_CN[date.getDay()]}` : "—"} />
          <Row label="时段" value={slot ? `${slot.label} ${slot.time}` : "—"} />
          <Row label="地点" value="成都市区 · 微信告知" />
          <Row label="时长" value="约 90 分钟" />
          <Row label="已支付" value={`¥${PRICE}`} />

        </div>
      </div>

      <div style={{ padding:"32px 22px 0", display:"flex", flexDirection:"column", gap:10 }}>
        <button className="btn" style={{ width:"100%", padding:"16px" }} onClick={() => alert("已加入日历（演示）")}>
          加入日历 · Add to Calendar
        </button>
        <button className="btn" data-variant="ghost" style={{ width:"100%", padding:"16px" }} onClick={() => { reset(); goto("hero"); }}>
          再约一次
        </button>
      </div>

      <p className="mono" style={{ padding:"36px 22px 24px", fontSize:11, letterSpacing:".15em", textTransform:"uppercase", color:"var(--ink-mute)", textAlign:"center" }}>
        © Lance 2026 · A series of dinners
      </p>
    </div>
  );
}

// ============ Floating CTA (only on hero) ============
function FloatingCTA({ visible, onClick }) {
  if (!visible) return null;
  return (
    <div className="safe-bottom" style={{
      position:"fixed", left:0, right:0, bottom:0, zIndex:50,
      pointerEvents:"none",
      display:"flex", justifyContent:"center",
      padding:"0 16px 14px",
    }}>
      <button onClick={onClick} className="btn" data-variant="accent" style={{
        pointerEvents:"auto",
        width:"min(560px, 100%)",
        padding:"16px 20px",
        boxShadow:"0 12px 28px -10px #00000066",
        backdropFilter:"blur(8px)",
      }}>
        约一顿饭 · ¥{PRICE} <span className="arrow">→</span>
      </button>
    </div>
  );
}

// Expose to other scripts
Object.assign(window, {
  Hero, TimeScreen, PayScreen, DoneScreen,
  FloatingCTA,
  PRICE,
});
