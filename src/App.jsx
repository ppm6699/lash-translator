import { useState } from "react";

const GEMINI_KEY = import.meta.env.VITE_GEMINI_KEY;

const QUICK_TAGS = [
  { label: "✨ 自然有神", text: "我想要自然一點，眼睛看起來要有神" },
  { label: "🌸 低調修正", text: "上次太誇張了，這次想低調一點" },
  { label: "🔥 韓系放電", text: "我想要像韓系那種感覺，很放電" },
  { label: "👁️ 放大眼型", text: "我眼皮很厚，想讓眼睛看起來大一點" },
  { label: "💍 婚禮出席", text: "下個月要參加婚禮，想美一點但不要太假" },
  { label: "💼 職場日常", text: "平常上班，老闆比較保守，不能太誇張" },
];

const OCCASIONS = ["日常", "職場", "婚禮", "約會", "拍照／活動"];

export default function App() {
  const [input, setInput] = useState("");
  const [occasion, setOccasion] = useState("日常");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  async function translate() {
    if (!input.trim()) return;
    setLoading(true);
    setError("");
    setResult(null);

    const prompt = `你是資深日式美睫師，判讀顧客模糊需求翻譯成精確施作配方。場合：${occasion}。

顧客說：「${input}」

只輸出以下 JSON，不要任何其他文字或符號：
{"curl":"捲翹度如C CC D J B","curl_note":"原因一句","length":"長度如10-12mm","length_note":"原因一句","thickness":"粗細如0.10 0.12 0.15","thickness_note":"原因一句","focal":"焦點如中段 後段 全段均勻","focal_note":"原因一句","confidence":75,"script":"親切話術60字內繁體中文","tips":["提醒1","提醒2","提醒3"]}`;

    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${GEMINI_KEY}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: { temperature: 0.7, maxOutputTokens: 1000 },
          }),
        }
      );
      const data = await res.json();
      const raw = data.candidates?.[0]?.content?.parts?.[0]?.text || "";
      const clean = raw.replace(/```json|```/g, "").trim();
      const r = JSON.parse(clean);
      setResult(r);
    } catch (e) {
      setError("翻譯失敗，請再試一次。");
    } finally {
      setLoading(false);
    }
  }

  function copyScript() {
    if (!result?.script) return;
    navigator.clipboard.writeText(result.script).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    });
  }

  const formulaItems = result
    ? [
        { key: "捲翹度", val: result.curl, note: result.curl_note },
        { key: "長度", val: result.length, note: result.length_note },
        { key: "粗細", val: result.thickness, note: result.thickness_note },
        { key: "焦點", val: result.focal, note: result.focal_note, small: true },
      ]
    : [];

  return (
    <div style={s.page}>
      <link href="https://fonts.googleapis.com/css2?family=Noto+Serif+TC:wght@300;400;600&family=Noto+Sans+TC:wght@300;400;500&display=swap" rel="stylesheet" />

      <header style={s.header}>
        <div style={s.brand}>著迷國際美睫學院</div>
        <h1 style={s.h1}>美睫語言翻譯器</h1>
        <div style={s.subtitle}>顧客說的話 → 精確施作配方</div>
      </header>

      <main style={s.main}>
        <div style={s.sectionLabel}>顧客說了什麼</div>

        <div style={s.tagRow}>
          {QUICK_TAGS.map((t) => (
            <button key={t.label} style={s.tag} onClick={() => setInput(t.text)}>
              {t.label}
            </button>
          ))}
        </div>

        <textarea
          style={s.textarea}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={"直接貼上顧客說的話，或自己輸入描述…\n例：「我想要眼睛大一點，但自然不假，上次的捲度太捲了我不喜歡」"}
        />

        <div style={s.occasionRow}>
          <span style={s.occLabel}>場合：</span>
          {OCCASIONS.map((o) => (
            <button
              key={o}
              style={occasion === o ? { ...s.occBtn, ...s.occBtnActive } : s.occBtn}
              onClick={() => setOccasion(o)}
            >
              {o}
            </button>
          ))}
        </div>

        <button
          style={loading || !input.trim() ? { ...s.btn, ...s.btnDisabled } : s.btn}
          onClick={translate}
          disabled={loading || !input.trim()}
        >
          {loading ? "翻譯中…" : "翻譯成施作配方"}
        </button>

        {error && <div style={s.errorBox}>{error}</div>}

        {result && (
          <div style={s.resultWrap}>
            <div style={{ ...s.sectionLabel, marginTop: 32 }}>翻譯結果</div>

            {/* 配方卡 */}
            <div style={s.card}>
              <div style={s.cardHeader}>
                <span style={s.cardIcon}>✦</span>
                <span style={s.cardTitle}>建議施作配方</span>
              </div>
              <div style={s.cardBody}>
                <div style={s.grid}>
                  {formulaItems.map((item) => (
                    <div key={item.key} style={s.gridItem}>
                      <div style={s.gridKey}>{item.key}</div>
                      <div style={{ ...s.gridVal, fontSize: item.small ? 15 : 22 }}>{item.val}</div>
                      <div style={s.gridNote}>{item.note}</div>
                    </div>
                  ))}
                </div>
                <div style={s.confRow}>
                  <span style={s.confLabel}>判讀信心度</span>
                  <div style={s.confTrack}>
                    <div style={{ ...s.confFill, width: result.confidence + "%" }} />
                  </div>
                  <span style={s.confPct}>{result.confidence}%</span>
                </div>
              </div>
            </div>

            {/* 話術卡 */}
            <div style={s.card}>
              <div style={s.cardHeader}>
                <span style={s.cardIcon}>🗣</span>
                <span style={s.cardTitle}>建議回應話術</span>
              </div>
              <div style={s.cardBody}>
                <div style={s.bubble}>
                  <div style={s.bubbleText}>{result.script}</div>
                </div>
                <button style={s.copyBtn} onClick={copyScript}>
                  {copied ? "✓ 已複製" : "複製話術"}
                </button>
              </div>
            </div>

            {/* 提醒卡 */}
            <div style={s.card}>
              <div style={s.cardHeader}>
                <span style={s.cardIcon}>💡</span>
                <span style={s.cardTitle}>施作提醒</span>
              </div>
              <div style={s.cardBody}>
                {result.tips?.map((tip, i) => (
                  <div
                    key={i}
                    style={{
                      ...s.tipRow,
                      borderTop: i === 0 ? "none" : "1px solid rgba(201,169,110,0.2)",
                    }}
                  >
                    <span style={s.tipIcon}>{["⚠️", "✅", "📌"][i] || "•"}</span>
                    <span style={s.tipText}>{tip}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>

      <footer style={s.footer}>LASH ADORE · 美睫語言翻譯器</footer>
    </div>
  );
}

const gold = "#c9a96e";
const ink = "#1a1614";
const paper = "#faf8f5";
const accent = "#8b6f5e";
const border = "rgba(201,169,110,0.3)";
const mist = "#f0ece6";

const s = {
  page: { background: paper, minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center" },
  header: { width: "100%", padding: "28px 24px 20px", textAlign: "center", borderBottom: `1px solid ${border}`, background: "linear-gradient(180deg,#fff 0%,${paper} 100%)" },
  brand: { fontSize: 11, letterSpacing: "0.3em", color: gold, marginBottom: 8, fontWeight: 300 },
  h1: { fontFamily: "'Noto Serif TC', serif", fontSize: 26, fontWeight: 400, color: ink, letterSpacing: "0.05em", marginBottom: 6 },
  subtitle: { fontSize: 13, color: accent, fontWeight: 300, letterSpacing: "0.08em" },
  main: { width: "100%", maxWidth: 680, padding: "28px 20px 60px" },
  sectionLabel: { fontSize: 11, fontWeight: 500, letterSpacing: "0.25em", color: gold, textTransform: "uppercase", marginBottom: 12 },
  tagRow: { display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 12 },
  tag: { padding: "6px 14px", border: `1px solid ${border}`, borderRadius: 20, fontSize: 12, color: accent, background: "white", whiteSpace: "nowrap" },
  textarea: { width: "100%", minHeight: 100, padding: "14px 16px", border: `1px solid ${border}`, borderRadius: 12, background: "white", fontSize: 15, color: ink, resize: "vertical", outline: "none", fontFamily: "inherit", lineHeight: 1.7 },
  occasionRow: { display: "flex", gap: 8, marginTop: 10, flexWrap: "wrap", alignItems: "center" },
  occLabel: { fontSize: 12, color: accent },
  occBtn: { padding: "6px 14px", border: `1px solid ${border}`, borderRadius: 8, fontSize: 12, color: accent, background: "white" },
  occBtnActive: { background: "rgba(201,169,110,0.15)", borderColor: gold, color: ink },
  btn: { width: "100%", padding: 15, marginTop: 18, background: gold, color: "white", border: "none", borderRadius: 12, fontSize: 16, letterSpacing: "0.15em", fontFamily: "inherit" },
  btnDisabled: { background: "#e8d5b0", cursor: "not-allowed" },
  errorBox: { marginTop: 12, padding: "14px 16px", background: "#fff5f5", border: "1px solid #fcc", borderRadius: 10, color: "#c44", fontSize: 13 },
  resultWrap: {},
  card: { background: "white", border: `1px solid ${border}`, borderRadius: 16, overflow: "hidden", marginBottom: 14 },
  cardHeader: { padding: "14px 18px", background: "linear-gradient(135deg,rgba(201,169,110,0.12),rgba(255,255,255,0))", borderBottom: `1px solid ${border}`, display: "flex", alignItems: "center", gap: 8 },
  cardIcon: { fontSize: 16 },
  cardTitle: { fontFamily: "'Noto Serif TC', serif", fontSize: 14, fontWeight: 600, color: ink, letterSpacing: "0.05em" },
  cardBody: { padding: 18 },
  grid: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 14 },
  gridItem: { background: mist, borderRadius: 10, padding: "11px 13px" },
  gridKey: { fontSize: 10, fontWeight: 500, letterSpacing: "0.2em", color: gold, textTransform: "uppercase", marginBottom: 4 },
  gridVal: { fontWeight: 500, color: ink, marginBottom: 3 },
  gridNote: { fontSize: 11, color: accent, fontWeight: 300 },
  confRow: { display: "flex", alignItems: "center", gap: 10 },
  confLabel: { fontSize: 11, color: accent, whiteSpace: "nowrap" },
  confTrack: { flex: 1, height: 4, background: mist, borderRadius: 2, overflow: "hidden" },
  confFill: { height: "100%", background: `linear-gradient(90deg,${gold}88,${gold})`, borderRadius: 2 },
  confPct: { fontSize: 11, fontWeight: 500, color: gold },
  bubble: { background: mist, borderRadius: 12, padding: "14px 16px", marginBottom: 10 },
  bubbleText: { fontSize: 14, lineHeight: 1.8, color: ink, fontWeight: 300 },
  copyBtn: { width: "100%", padding: 11, border: `1px solid ${border}`, borderRadius: 10, background: "white", fontSize: 13, color: accent },
  tipRow: { display: "flex", gap: 8, alignItems: "flex-start", padding: "10px 0" },
  tipIcon: { fontSize: 14, flexShrink: 0, marginTop: 1 },
  tipText: { fontSize: 13, color: accent, lineHeight: 1.6, fontWeight: 300 },
  footer: { textAlign: "center", padding: 20, fontSize: 11, color: "#e8d5b0", letterSpacing: "0.15em", borderTop: `1px solid ${border}`, width: "100%", marginTop: "auto" },
};
