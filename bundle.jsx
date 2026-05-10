// === tweaks-panel.jsx ===

// tweaks-panel.jsx
// Reusable Tweaks shell + form-control helpers.
//
// Owns the host protocol (listens for __activate_edit_mode / __deactivate_edit_mode,
// posts __edit_mode_available / __edit_mode_set_keys / __edit_mode_dismissed) so
// individual prototypes don't re-roll it. Ships a consistent set of controls so you
// don't hand-draw <input type="range">, segmented radios, steppers, etc.
//
// Usage (in an HTML file that loads React + Babel):
//
//   const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
//     "primaryColor": "#D97757",
//     "palette": ["#D97757", "#29261b", "#f6f4ef"],
//     "fontSize": 16,
//     "density": "regular",
//     "dark": false
//   }/*EDITMODE-END*/;
//
//   function App() {
//     const [t, setTweak] = useTweaks(TWEAK_DEFAULTS);
//     return (
//       <div style={{ fontSize: t.fontSize, color: t.primaryColor }}>
//         Hello
//         <TweaksPanel>
//           <TweakSection label="Typography" />
//           <TweakSlider label="Font size" value={t.fontSize} min={10} max={32} unit="px"
//                        onChange={(v) => setTweak('fontSize', v)} />
//           <TweakRadio  label="Density" value={t.density}
//                        options={['compact', 'regular', 'comfy']}
//                        onChange={(v) => setTweak('density', v)} />
//           <TweakSection label="Theme" />
//           <TweakColor  label="Primary" value={t.primaryColor}
//                        options={['#D97757', '#2A6FDB', '#1F8A5B', '#7A5AE0']}
//                        onChange={(v) => setTweak('primaryColor', v)} />
//           <TweakColor  label="Palette" value={t.palette}
//                        options={[['#D97757', '#29261b', '#f6f4ef'],
//                                  ['#475569', '#0f172a', '#f1f5f9']]}
//                        onChange={(v) => setTweak('palette', v)} />
//           <TweakToggle label="Dark mode" value={t.dark}
//                        onChange={(v) => setTweak('dark', v)} />
//         </TweaksPanel>
//       </div>
//     );
//   }
//
// ─────────────────────────────────────────────────────────────────────────────

const __TWEAKS_STYLE = `
  .twk-panel{position:fixed;right:16px;bottom:16px;z-index:2147483646;width:280px;
    max-height:calc(100vh - 32px);display:flex;flex-direction:column;
    transform:scale(var(--dc-inv-zoom,1));transform-origin:bottom right;
    background:rgba(250,249,247,.78);color:#29261b;
    -webkit-backdrop-filter:blur(24px) saturate(160%);backdrop-filter:blur(24px) saturate(160%);
    border:.5px solid rgba(255,255,255,.6);border-radius:14px;
    box-shadow:0 1px 0 rgba(255,255,255,.5) inset,0 12px 40px rgba(0,0,0,.18);
    font:11.5px/1.4 ui-sans-serif,system-ui,-apple-system,sans-serif;overflow:hidden}
  .twk-hd{display:flex;align-items:center;justify-content:space-between;
    padding:10px 8px 10px 14px;cursor:move;user-select:none}
  .twk-hd b{font-size:12px;font-weight:600;letter-spacing:.01em}
  .twk-x{appearance:none;border:0;background:transparent;color:rgba(41,38,27,.55);
    width:22px;height:22px;border-radius:6px;cursor:default;font-size:13px;line-height:1}
  .twk-x:hover{background:rgba(0,0,0,.06);color:#29261b}
  .twk-body{padding:2px 14px 14px;display:flex;flex-direction:column;gap:10px;
    overflow-y:auto;overflow-x:hidden;min-height:0;
    scrollbar-width:thin;scrollbar-color:rgba(0,0,0,.15) transparent}
  .twk-body::-webkit-scrollbar{width:8px}
  .twk-body::-webkit-scrollbar-track{background:transparent;margin:2px}
  .twk-body::-webkit-scrollbar-thumb{background:rgba(0,0,0,.15);border-radius:4px;
    border:2px solid transparent;background-clip:content-box}
  .twk-body::-webkit-scrollbar-thumb:hover{background:rgba(0,0,0,.25);
    border:2px solid transparent;background-clip:content-box}
  .twk-row{display:flex;flex-direction:column;gap:5px}
  .twk-row-h{flex-direction:row;align-items:center;justify-content:space-between;gap:10px}
  .twk-lbl{display:flex;justify-content:space-between;align-items:baseline;
    color:rgba(41,38,27,.72)}
  .twk-lbl>span:first-child{font-weight:500}
  .twk-val{color:rgba(41,38,27,.5);font-variant-numeric:tabular-nums}

  .twk-sect{font-size:10px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;
    color:rgba(41,38,27,.45);padding:10px 0 0}
  .twk-sect:first-child{padding-top:0}

  .twk-field{appearance:none;width:100%;height:26px;padding:0 8px;
    border:.5px solid rgba(0,0,0,.1);border-radius:7px;
    background:rgba(255,255,255,.6);color:inherit;font:inherit;outline:none}
  .twk-field:focus{border-color:rgba(0,0,0,.25);background:rgba(255,255,255,.85)}
  select.twk-field{padding-right:22px;
    background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='10' height='6' viewBox='0 0 10 6'><path fill='rgba(0,0,0,.5)' d='M0 0h10L5 6z'/></svg>");
    background-repeat:no-repeat;background-position:right 8px center}

  .twk-slider{appearance:none;-webkit-appearance:none;width:100%;height:4px;margin:6px 0;
    border-radius:999px;background:rgba(0,0,0,.12);outline:none}
  .twk-slider::-webkit-slider-thumb{-webkit-appearance:none;appearance:none;
    width:14px;height:14px;border-radius:50%;background:#fff;
    border:.5px solid rgba(0,0,0,.12);box-shadow:0 1px 3px rgba(0,0,0,.2);cursor:default}
  .twk-slider::-moz-range-thumb{width:14px;height:14px;border-radius:50%;
    background:#fff;border:.5px solid rgba(0,0,0,.12);box-shadow:0 1px 3px rgba(0,0,0,.2);cursor:default}

  .twk-seg{position:relative;display:flex;padding:2px;border-radius:8px;
    background:rgba(0,0,0,.06);user-select:none}
  .twk-seg-thumb{position:absolute;top:2px;bottom:2px;border-radius:6px;
    background:rgba(255,255,255,.9);box-shadow:0 1px 2px rgba(0,0,0,.12);
    transition:left .15s cubic-bezier(.3,.7,.4,1),width .15s}
  .twk-seg.dragging .twk-seg-thumb{transition:none}
  .twk-seg button{appearance:none;position:relative;z-index:1;flex:1;border:0;
    background:transparent;color:inherit;font:inherit;font-weight:500;min-height:22px;
    border-radius:6px;cursor:default;padding:4px 6px;line-height:1.2;
    overflow-wrap:anywhere}

  .twk-toggle{position:relative;width:32px;height:18px;border:0;border-radius:999px;
    background:rgba(0,0,0,.15);transition:background .15s;cursor:default;padding:0}
  .twk-toggle[data-on="1"]{background:#34c759}
  .twk-toggle i{position:absolute;top:2px;left:2px;width:14px;height:14px;border-radius:50%;
    background:#fff;box-shadow:0 1px 2px rgba(0,0,0,.25);transition:transform .15s}
  .twk-toggle[data-on="1"] i{transform:translateX(14px)}

  .twk-num{display:flex;align-items:center;height:26px;padding:0 0 0 8px;
    border:.5px solid rgba(0,0,0,.1);border-radius:7px;background:rgba(255,255,255,.6)}
  .twk-num-lbl{font-weight:500;color:rgba(41,38,27,.6);cursor:ew-resize;
    user-select:none;padding-right:8px}
  .twk-num input{flex:1;min-width:0;height:100%;border:0;background:transparent;
    font:inherit;font-variant-numeric:tabular-nums;text-align:right;padding:0 8px 0 0;
    outline:none;color:inherit;-moz-appearance:textfield}
  .twk-num input::-webkit-inner-spin-button,.twk-num input::-webkit-outer-spin-button{
    -webkit-appearance:none;margin:0}
  .twk-num-unit{padding-right:8px;color:rgba(41,38,27,.45)}

  .twk-btn{appearance:none;height:26px;padding:0 12px;border:0;border-radius:7px;
    background:rgba(0,0,0,.78);color:#fff;font:inherit;font-weight:500;cursor:default}
  .twk-btn:hover{background:rgba(0,0,0,.88)}
  .twk-btn.secondary{background:rgba(0,0,0,.06);color:inherit}
  .twk-btn.secondary:hover{background:rgba(0,0,0,.1)}

  .twk-swatch{appearance:none;-webkit-appearance:none;width:56px;height:22px;
    border:.5px solid rgba(0,0,0,.1);border-radius:6px;padding:0;cursor:default;
    background:transparent;flex-shrink:0}
  .twk-swatch::-webkit-color-swatch-wrapper{padding:0}
  .twk-swatch::-webkit-color-swatch{border:0;border-radius:5.5px}
  .twk-swatch::-moz-color-swatch{border:0;border-radius:5.5px}

  .twk-chips{display:flex;gap:6px}
  .twk-chip{position:relative;appearance:none;flex:1;min-width:0;height:46px;
    padding:0;border:0;border-radius:6px;overflow:hidden;cursor:default;
    box-shadow:0 0 0 .5px rgba(0,0,0,.12),0 1px 2px rgba(0,0,0,.06);
    transition:transform .12s cubic-bezier(.3,.7,.4,1),box-shadow .12s}
  .twk-chip:hover{transform:translateY(-1px);
    box-shadow:0 0 0 .5px rgba(0,0,0,.18),0 4px 10px rgba(0,0,0,.12)}
  .twk-chip[data-on="1"]{box-shadow:0 0 0 1.5px rgba(0,0,0,.85),
    0 2px 6px rgba(0,0,0,.15)}
  .twk-chip>span{position:absolute;top:0;bottom:0;right:0;width:34%;
    display:flex;flex-direction:column;box-shadow:-1px 0 0 rgba(0,0,0,.1)}
  .twk-chip>span>i{flex:1;box-shadow:0 -1px 0 rgba(0,0,0,.1)}
  .twk-chip>span>i:first-child{box-shadow:none}
  .twk-chip svg{position:absolute;top:6px;left:6px;width:13px;height:13px;
    filter:drop-shadow(0 1px 1px rgba(0,0,0,.3))}
`;

// ── useTweaks ───────────────────────────────────────────────────────────────
// Single source of truth for tweak values. setTweak persists via the host
// (__edit_mode_set_keys → host rewrites the EDITMODE block on disk).
function useTweaks(defaults) {
  const [values, setValues] = React.useState(defaults);
  // Accepts either setTweak('key', value) or setTweak({ key: value, ... }) so a
  // useState-style call doesn't write a "[object Object]" key into the persisted
  // JSON block.
  const setTweak = React.useCallback((keyOrEdits, val) => {
    const edits = typeof keyOrEdits === 'object' && keyOrEdits !== null
      ? keyOrEdits : { [keyOrEdits]: val };
    setValues((prev) => ({ ...prev, ...edits }));
    window.parent.postMessage({ type: '__edit_mode_set_keys', edits }, '*');
    // Same-window signal so in-page listeners (deck-stage rail thumbnails)
    // can react — the parent message only reaches the host, not peers.
    window.dispatchEvent(new CustomEvent('tweakchange', { detail: edits }));
  }, []);
  return [values, setTweak];
}

// ── TweaksPanel ─────────────────────────────────────────────────────────────
// Floating shell. Registers the protocol listener BEFORE announcing
// availability — if the announce ran first, the host's activate could land
// before our handler exists and the toolbar toggle would silently no-op.
// The close button posts __edit_mode_dismissed so the host's toolbar toggle
// flips off in lockstep; the host echoes __deactivate_edit_mode back which
// is what actually hides the panel.
function TweaksPanel({ title = 'Tweaks', noDeckControls = false, children }) {
  const [open, setOpen] = React.useState(false);
  const dragRef = React.useRef(null);
  // Auto-inject a rail toggle when a <deck-stage> is on the page. The
  // toggle drives the deck's per-viewer _railVisible via window message;
  // state is mirrored from the same localStorage key the deck reads so
  // the control reflects reality across reloads. The mechanism is the
  // message — authors who want custom placement can post it directly
  // and pass noDeckControls to suppress this one.
  const hasDeckStage = React.useMemo(
    () => typeof document !== 'undefined' && !!document.querySelector('deck-stage'),
    [],
  );
  // Hide the toggle until the host has actually enabled the rail (the
  // __omelette_rail_enabled window message, posted only when the
  // omelette_deck_rail_enabled flag is on for this user). The initial read
  // covers TweaksPanel mounting after the message already arrived; the
  // listener covers the common case of mounting first.
  const [railEnabled, setRailEnabled] = React.useState(
    () => hasDeckStage && !!document.querySelector('deck-stage')?._railEnabled,
  );
  React.useEffect(() => {
    if (!hasDeckStage || railEnabled) return undefined;
    const onMsg = (e) => {
      if (e.data && e.data.type === '__omelette_rail_enabled') setRailEnabled(true);
    };
    window.addEventListener('message', onMsg);
    return () => window.removeEventListener('message', onMsg);
  }, [hasDeckStage, railEnabled]);
  const [railVisible, setRailVisible] = React.useState(() => {
    try { return localStorage.getItem('deck-stage.railVisible') !== '0'; } catch (e) { return true; }
  });
  const toggleRail = (on) => {
    setRailVisible(on);
    window.postMessage({ type: '__deck_rail_visible', on }, '*');
  };
  const offsetRef = React.useRef({ x: 16, y: 16 });
  const PAD = 16;

  const clampToViewport = React.useCallback(() => {
    const panel = dragRef.current;
    if (!panel) return;
    const w = panel.offsetWidth, h = panel.offsetHeight;
    const maxRight = Math.max(PAD, window.innerWidth - w - PAD);
    const maxBottom = Math.max(PAD, window.innerHeight - h - PAD);
    offsetRef.current = {
      x: Math.min(maxRight, Math.max(PAD, offsetRef.current.x)),
      y: Math.min(maxBottom, Math.max(PAD, offsetRef.current.y)),
    };
    panel.style.right = offsetRef.current.x + 'px';
    panel.style.bottom = offsetRef.current.y + 'px';
  }, []);

  React.useEffect(() => {
    if (!open) return;
    clampToViewport();
    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', clampToViewport);
      return () => window.removeEventListener('resize', clampToViewport);
    }
    const ro = new ResizeObserver(clampToViewport);
    ro.observe(document.documentElement);
    return () => ro.disconnect();
  }, [open, clampToViewport]);

  React.useEffect(() => {
    const onMsg = (e) => {
      const t = e?.data?.type;
      if (t === '__activate_edit_mode') setOpen(true);
      else if (t === '__deactivate_edit_mode') setOpen(false);
    };
    window.addEventListener('message', onMsg);
    window.parent.postMessage({ type: '__edit_mode_available' }, '*');
    return () => window.removeEventListener('message', onMsg);
  }, []);

  const dismiss = () => {
    setOpen(false);
    window.parent.postMessage({ type: '__edit_mode_dismissed' }, '*');
  };

  const onDragStart = (e) => {
    const panel = dragRef.current;
    if (!panel) return;
    const r = panel.getBoundingClientRect();
    const sx = e.clientX, sy = e.clientY;
    const startRight = window.innerWidth - r.right;
    const startBottom = window.innerHeight - r.bottom;
    const move = (ev) => {
      offsetRef.current = {
        x: startRight - (ev.clientX - sx),
        y: startBottom - (ev.clientY - sy),
      };
      clampToViewport();
    };
    const up = () => {
      window.removeEventListener('mousemove', move);
      window.removeEventListener('mouseup', up);
    };
    window.addEventListener('mousemove', move);
    window.addEventListener('mouseup', up);
  };

  if (!open) return null;
  return (
    <>
      <style>{__TWEAKS_STYLE}</style>
      <div ref={dragRef} className="twk-panel" data-noncommentable=""
           style={{ right: offsetRef.current.x, bottom: offsetRef.current.y }}>
        <div className="twk-hd" onMouseDown={onDragStart}>
          <b>{title}</b>
          <button className="twk-x" aria-label="Close tweaks"
                  onMouseDown={(e) => e.stopPropagation()}
                  onClick={dismiss}>✕</button>
        </div>
        <div className="twk-body">
          {children}
          {hasDeckStage && railEnabled && !noDeckControls && (
            <TweakSection label="Deck">
              <TweakToggle label="Thumbnail rail" value={railVisible} onChange={toggleRail} />
            </TweakSection>
          )}
        </div>
      </div>
    </>
  );
}

// ── Layout helpers ──────────────────────────────────────────────────────────

function TweakSection({ label, children }) {
  return (
    <>
      <div className="twk-sect">{label}</div>
      {children}
    </>
  );
}

function TweakRow({ label, value, children, inline = false }) {
  return (
    <div className={inline ? 'twk-row twk-row-h' : 'twk-row'}>
      <div className="twk-lbl">
        <span>{label}</span>
        {value != null && <span className="twk-val">{value}</span>}
      </div>
      {children}
    </div>
  );
}

// ── Controls ────────────────────────────────────────────────────────────────

function TweakSlider({ label, value, min = 0, max = 100, step = 1, unit = '', onChange }) {
  return (
    <TweakRow label={label} value={`${value}${unit}`}>
      <input type="range" className="twk-slider" min={min} max={max} step={step}
             value={value} onChange={(e) => onChange(Number(e.target.value))} />
    </TweakRow>
  );
}

function TweakToggle({ label, value, onChange }) {
  return (
    <div className="twk-row twk-row-h">
      <div className="twk-lbl"><span>{label}</span></div>
      <button type="button" className="twk-toggle" data-on={value ? '1' : '0'}
              role="switch" aria-checked={!!value}
              onClick={() => onChange(!value)}><i /></button>
    </div>
  );
}

function TweakRadio({ label, value, options, onChange }) {
  const trackRef = React.useRef(null);
  const [dragging, setDragging] = React.useState(false);
  // The active value is read by pointer-move handlers attached for the lifetime
  // of a drag — ref it so a stale closure doesn't fire onChange for every move.
  const valueRef = React.useRef(value);
  valueRef.current = value;

  // Segments wrap mid-word once per-segment width runs out. The track is
  // ~248px (280 panel − 28 body pad − 4 seg pad), each button loses 12px
  // to its own padding, and 11.5px system-ui averages ~6.3px/char — so 2
  // options fit ~16 chars each, 3 fit ~10. Past that (or >3 options), fall
  // back to a dropdown rather than wrap.
  const labelLen = (o) => String(typeof o === 'object' ? o.label : o).length;
  const maxLen = options.reduce((m, o) => Math.max(m, labelLen(o)), 0);
  const fitsAsSegments = maxLen <= ({ 2: 16, 3: 10 }[options.length] ?? 0);
  if (!fitsAsSegments) {
    // <select> emits strings — map back to the original option value so the
    // fallback stays type-preserving (numbers, booleans) like the segment path.
    const resolve = (s) => {
      const m = options.find((o) => String(typeof o === 'object' ? o.value : o) === s);
      return m === undefined ? s : typeof m === 'object' ? m.value : m;
    };
    return <TweakSelect label={label} value={value} options={options}
                        onChange={(s) => onChange(resolve(s))} />;
  }
  const opts = options.map((o) => (typeof o === 'object' ? o : { value: o, label: o }));
  const idx = Math.max(0, opts.findIndex((o) => o.value === value));
  const n = opts.length;

  const segAt = (clientX) => {
    const r = trackRef.current.getBoundingClientRect();
    const inner = r.width - 4;
    const i = Math.floor(((clientX - r.left - 2) / inner) * n);
    return opts[Math.max(0, Math.min(n - 1, i))].value;
  };

  const onPointerDown = (e) => {
    setDragging(true);
    const v0 = segAt(e.clientX);
    if (v0 !== valueRef.current) onChange(v0);
    const move = (ev) => {
      if (!trackRef.current) return;
      const v = segAt(ev.clientX);
      if (v !== valueRef.current) onChange(v);
    };
    const up = () => {
      setDragging(false);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
  };

  return (
    <TweakRow label={label}>
      <div ref={trackRef} role="radiogroup" onPointerDown={onPointerDown}
           className={dragging ? 'twk-seg dragging' : 'twk-seg'}>
        <div className="twk-seg-thumb"
             style={{ left: `calc(2px + ${idx} * (100% - 4px) / ${n})`,
                      width: `calc((100% - 4px) / ${n})` }} />
        {opts.map((o) => (
          <button key={o.value} type="button" role="radio" aria-checked={o.value === value}>
            {o.label}
          </button>
        ))}
      </div>
    </TweakRow>
  );
}

function TweakSelect({ label, value, options, onChange }) {
  return (
    <TweakRow label={label}>
      <select className="twk-field" value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map((o) => {
          const v = typeof o === 'object' ? o.value : o;
          const l = typeof o === 'object' ? o.label : o;
          return <option key={v} value={v}>{l}</option>;
        })}
      </select>
    </TweakRow>
  );
}

function TweakText({ label, value, placeholder, onChange }) {
  return (
    <TweakRow label={label}>
      <input className="twk-field" type="text" value={value} placeholder={placeholder}
             onChange={(e) => onChange(e.target.value)} />
    </TweakRow>
  );
}

function TweakNumber({ label, value, min, max, step = 1, unit = '', onChange }) {
  const clamp = (n) => {
    if (min != null && n < min) return min;
    if (max != null && n > max) return max;
    return n;
  };
  const startRef = React.useRef({ x: 0, val: 0 });
  const onScrubStart = (e) => {
    e.preventDefault();
    startRef.current = { x: e.clientX, val: value };
    const decimals = (String(step).split('.')[1] || '').length;
    const move = (ev) => {
      const dx = ev.clientX - startRef.current.x;
      const raw = startRef.current.val + dx * step;
      const snapped = Math.round(raw / step) * step;
      onChange(clamp(Number(snapped.toFixed(decimals))));
    };
    const up = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
  };
  return (
    <div className="twk-num">
      <span className="twk-num-lbl" onPointerDown={onScrubStart}>{label}</span>
      <input type="number" value={value} min={min} max={max} step={step}
             onChange={(e) => onChange(clamp(Number(e.target.value)))} />
      {unit && <span className="twk-num-unit">{unit}</span>}
    </div>
  );
}

// Relative-luminance contrast pick — checkmarks drawn over a swatch need to
// read on both #111 and #fafafa without per-option configuration. Hex input
// only (#rgb / #rrggbb); named or rgb()/hsl() colors fall through to "light".
function __twkIsLight(hex) {
  const h = String(hex).replace('#', '');
  const x = h.length === 3 ? h.replace(/./g, (c) => c + c) : h.padEnd(6, '0');
  const n = parseInt(x.slice(0, 6), 16);
  if (Number.isNaN(n)) return true;
  const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  return r * 299 + g * 587 + b * 114 > 148000;
}

const __TwkCheck = ({ light }) => (
  <svg viewBox="0 0 14 14" aria-hidden="true">
    <path d="M3 7.2 5.8 10 11 4.2" fill="none" strokeWidth="2.2"
          strokeLinecap="round" strokeLinejoin="round"
          stroke={light ? 'rgba(0,0,0,.78)' : '#fff'} />
  </svg>
);

// TweakColor — curated color/palette picker. Each option is either a single
// hex string or an array of 1-5 hex strings; the card adapts — a lone color
// renders solid, a palette renders colors[0] as the hero (left ~2/3) with the
// rest stacked in a sharp column on the right. onChange emits the
// option in the shape it was passed (string stays string, array stays array).
// Without options it falls back to the native color input for back-compat.
function TweakColor({ label, value, options, onChange }) {
  if (!options || !options.length) {
    return (
      <div className="twk-row twk-row-h">
        <div className="twk-lbl"><span>{label}</span></div>
        <input type="color" className="twk-swatch" value={value}
               onChange={(e) => onChange(e.target.value)} />
      </div>
    );
  }
  // Native <input type=color> emits lowercase hex per the HTML spec, so
  // compare case-insensitively. String() guards JSON.stringify(undefined),
  // which returns the primitive undefined (no .toLowerCase).
  const key = (o) => String(JSON.stringify(o)).toLowerCase();
  const cur = key(value);
  return (
    <TweakRow label={label}>
      <div className="twk-chips" role="radiogroup">
        {options.map((o, i) => {
          const colors = Array.isArray(o) ? o : [o];
          const [hero, ...rest] = colors;
          const sup = rest.slice(0, 4);
          const on = key(o) === cur;
          return (
            <button key={i} type="button" className="twk-chip" role="radio"
                    aria-checked={on} data-on={on ? '1' : '0'}
                    aria-label={colors.join(', ')} title={colors.join(' · ')}
                    style={{ background: hero }}
                    onClick={() => onChange(o)}>
              {sup.length > 0 && (
                <span>
                  {sup.map((c, j) => <i key={j} style={{ background: c }} />)}
                </span>
              )}
              {on && <__TwkCheck light={__twkIsLight(hero)} />}
            </button>
          );
        })}
      </div>
    </TweakRow>
  );
}

function TweakButton({ label, onClick, secondary = false }) {
  return (
    <button type="button" className={secondary ? 'twk-btn secondary' : 'twk-btn'}
            onClick={onClick}>{label}</button>
  );
}

Object.assign(window, {
  useTweaks, TweaksPanel, TweakSection, TweakRow,
  TweakSlider, TweakToggle, TweakRadio, TweakSelect,
  TweakText, TweakNumber, TweakColor, TweakButton,
});

// === screens.jsx ===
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
      <ScreenHeader step={1} total={4} title="选个时段" kicker="Pick a date & time" onBack={() => goto("hero")} />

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

function PayScreen({ ctx, setCtx, goto }) {
  const [loading, setLoading] = useState(false);
  const date = ctx.date;
  const slot = ctx.slot;

  const onPaid = () => {
    setLoading(true);
    setTimeout(() => {
      setCtx({ ...ctx, paid: true, paidAt: new Date(), orderNo: makeOrderNo() });
      goto("contact");
    }, 700);
  };

  return (
    <div className="page" style={{ paddingBottom: 120 }}>
      <ScreenHeader step={2} total={4} title="结账" kicker="Payment" onBack={() => goto("time")} />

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
        <QrCode kind={kind} />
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

// ============ Contact ============

function ContactScreen({ ctx, setCtx, goto }) {
  const [wechat, setWechat] = useState(ctx.wechat || "");
  const [name, setName] = useState(ctx.name || "");
  const [phone, setPhone] = useState(ctx.phone || "");
  const [topics, setTopics] = useState(ctx.topics || []);
  const [note, setNote] = useState(ctx.note || "");
  const [loading, setLoading] = useState(false);

  const ready = wechat.trim().length >= 2 && name.trim().length >= 1;

  const toggle = (t) => setTopics(ts => ts.includes(t) ? ts.filter(x => x!==t) : [...ts, t]);

  const submit = () => {
    if (!ready) return;
    setLoading(true);
    setTimeout(() => {
      setCtx({ ...ctx, wechat, name, phone, topics, note });
      goto("done");
    }, 700);
  };

  return (
    <div className="page" style={{ paddingBottom: 120 }}>
      <ScreenHeader step={3} total={4} title="留个联系方式" kicker="So Lance can reach you" onBack={() => goto("pay")} />

      <div style={{ padding:"22px 22px 0", display:"flex", flexDirection:"column", gap:22 }}>
        <div className="field">
          <label htmlFor="wechat">微信号 / WeChat ID *</label>
          <input id="wechat" value={wechat} onChange={e=>setWechat(e.target.value)} placeholder="例如 lance_wx" autoComplete="off" />
        </div>
        <div className="field">
          <label htmlFor="name">怎么称呼你 / Name *</label>
          <input id="name" value={name} onChange={e=>setName(e.target.value)} placeholder="昵称就行" autoComplete="off" />
        </div>
        <div className="field">
          <label htmlFor="phone">手机号 / Phone（可选）</label>
          <input id="phone" inputMode="tel" value={phone} onChange={e=>setPhone(e.target.value)} placeholder="只用于当晚紧急联系" autoComplete="off" />
        </div>

        <div className="field">
          <label>这次想聊点什么</label>
          <div style={{ display:"flex", flexWrap:"wrap", gap:8, marginTop:6 }}>
            {LANCE_TAGS.slice(0,9).map((t,i) => {
              const on = topics.includes(t);
              return (
                <button key={i} type="button" onClick={() => toggle(t)} className="tag" style={{
                  borderColor: on ? "var(--accent)" : "var(--rule)",
                  background: on ? "var(--accent)" : "transparent",
                  color: on ? "#fff" : "var(--ink-soft)",
                  cursor:"pointer",
                }}>
                  {on ? "✓ " : ""}{t}
                </button>
              );
            })}
          </div>
        </div>

        <div className="field">
          <label htmlFor="note">想多说一点（可选）</label>
          <textarea id="note" value={note} onChange={e=>setNote(e.target.value)} placeholder="最近卡在什么问题上，或者想吃哪种菜系" />
        </div>

        <div className="cn-serif" style={{ fontSize:13, color:"var(--ink-mute)", lineHeight:1.6, padding:"4px 0" }}>
          这些信息只发给 Lance 本人，用于约饭联络，不会进任何群或列表。
        </div>
      </div>

      <BottomBar disabled={!ready} loading={loading} ctaLabel="提交预约" onClick={submit}>
        <div className="cn-serif" style={{ fontSize:13, color:"var(--ink-mute)", lineHeight:1.5 }}>
          {ready ? "都填好了 →" : "至少填微信 + 称呼"}
        </div>
      </BottomBar>
    </div>
  );
}

// ============ Confirmation ============

function DoneScreen({ ctx, reset, goto }) {
  const date = ctx.date;
  const slot = ctx.slot;
  const orderNo = ctx.orderNo;

  return (
    <div className="page" style={{ paddingBottom: 80 }}>
      <header style={{ padding:"18px 22px 0", display:"flex", justifyContent:"space-between", alignItems:"center" }}>
        <span className="mono" style={{ fontSize:11, letterSpacing:".18em", textTransform:"uppercase", color:"var(--ink-mute)" }}>
          Step 4 / 4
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
          会在 24 小时内通过微信 <strong style={{ color:"var(--ink)" }}>@{ctx.wechat || "lance"}</strong> 主动联系你，确认餐厅地址 + 当晚菜系。
        </p>
      </div>

      <div style={{ padding:"32px 22px 0" }}>
        <div style={{
          border:"1px solid var(--rule)", borderRadius:18, padding:"6px 18px",
          background:"var(--cream)",
        }}>
          <Row label="订单号" value={orderNo || "—"} />
          <Row label="姓名" value={ctx.name || "—"} />
          <Row label="日期" value={date ? `${fmtFull(date)} · 周${WEEK_CN[date.getDay()]}` : "—"} />
          <Row label="时段" value={slot ? `${slot.label} ${slot.time}` : "—"} />
          <Row label="地点" value="成都市区 · 微信告知" />
          <Row label="时长" value="约 90 分钟" />
          <Row label="已支付" value={`¥${PRICE}`} />
          {ctx.topics?.length > 0 && (
            <Row label="想聊" value={ctx.topics.join(" · ")} />
          )}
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
  Hero, TimeScreen, PayScreen, ContactScreen, DoneScreen,
  FloatingCTA,
  PRICE,
});

// === app.jsx ===
// Main app: state machine + tweaks integration

const TWEAK_DEFAULTS = window.__TWEAKS__;

function App() {
  const [t, setTweak] = window.useTweaks(TWEAK_DEFAULTS);

  const [screen, setScreen] = useState("hero");
  const [ctx, setCtx] = useState({});

  useEffect(() => {
    document.body.dataset.palette = t.palette || "terracotta";
    document.body.dataset.display = t.displayFont || "instrument";
  }, [t.palette, t.displayFont]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [screen]);

  const goto = (next, patch) => {
    if (patch) setCtx(c => ({ ...c, ...patch }));
    setScreen(next);
  };

  const reset = () => setCtx({});

  const TweaksPanel  = window.TweaksPanel;
  const TweakSection = window.TweakSection;
  const TweakRadio   = window.TweakRadio;
  const TweakToggle  = window.TweakToggle;
  const TweakButton  = window.TweakButton;

  return (
    <>
      {screen === "hero"    && <Hero goto={goto} layout={t.heroLayout || "portrait"} />}
      {screen === "time"    && <TimeScreen ctx={ctx} setCtx={setCtx} goto={goto} />}
      {screen === "pay"     && <PayScreen  ctx={ctx} setCtx={setCtx} goto={goto} />}
      {screen === "contact" && <ContactScreen ctx={ctx} setCtx={setCtx} goto={goto} />}
      {screen === "done"    && <DoneScreen ctx={ctx} reset={reset} goto={goto} />}

      <FloatingCTA visible={!!t.showFloatingCTA && screen === "hero"} onClick={() => setScreen("time")} />

      {TweaksPanel && (
        <TweaksPanel title="Tweaks">
          <TweakSection label="主题">
            <TweakRadio label="主题色" value={t.palette}
              options={[
                { value:"terracotta", label:"陶土" },
                { value:"wine", label:"酒红" },
                { value:"olive", label:"橄榄" },
                { value:"ink",  label:"墨黑" },
              ]}
              onChange={v => setTweak("palette", v)} />
            <TweakRadio label="标题字体" value={t.displayFont}
              options={[
                { value:"instrument", label:"Serif" },
                { value:"dm", label:"Sans" },
              ]}
              onChange={v => setTweak("displayFont", v)} />
          </TweakSection>
          <TweakSection label="Hero">
            <TweakRadio label="排版" value={t.heroLayout}
              options={[
                { value:"portrait", label:"人像主导" },
                { value:"text", label:"文字主导" },
              ]}
              onChange={v => setTweak("heroLayout", v)} />
            <TweakToggle label="底部浮动 CTA" value={!!t.showFloatingCTA}
              onChange={v => setTweak("showFloatingCTA", v)} />
          </TweakSection>
          <TweakSection label="跳转">
            <TweakButton onClick={() => setScreen("hero")}    label="1 · Hero" />
            <TweakButton onClick={() => setScreen("time")}    label="2 · 选时段" />
            <TweakButton onClick={() => setScreen("pay")}     label="3 · 付款" />
            <TweakButton onClick={() => setScreen("contact")} label="4 · 联系方式" />
            <TweakButton onClick={() => setScreen("done")}    label="5 · 完成" />
          </TweakSection>
        </TweaksPanel>
      )}
    </>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(<App />);
