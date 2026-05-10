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
