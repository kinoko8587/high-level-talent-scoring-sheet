import { useState, useMemo } from "react";

const C = {
  bg: "#0f1117",
  surface: "#1a1d27",
  card: "#21253a",
  border: "#2e3354",
  accent: "#4f7cff",
  accentLight: "#7fa3ff",
  success: "#22d3a5",
  warning: "#f5a623",
  danger: "#ff5f6d",
  text: "#e8ecff",
  muted: "#8892b0",
  labelBg: "#2a3060",
  checkBg: "#162040",
};

const cats = [
  { id: "i",  label: "イ｜高度学術研究", sub: "教授・研究など" },
  { id: "ro", label: "ロ｜高度専門・技術", sub: "技人国・企業内転勤など" },
  { id: "ha", label: "ハ｜高度経営・管理", sub: "経営管理など" },
];

// ── helpers ──────────────────────────────────────────────
const agePoints = (cat, age) => {
  if (cat === "ha") return 0;
  if (age < 30) return 15;
  if (age < 35) return 10;
  if (age < 40) return 5;
  return 0;
};

const incomePoints = (cat, income, age) => {
  if (cat === "ha") {
    if (income >= 3000) return 40;
    if (income >= 2500) return 30;
    if (income >= 2000) return 25;
    if (income >= 1500) return 20;
    if (income >= 1000) return 10;
    return 0;
  }
  // イ・ロ: 正確な年齢×年収テーブル（出入国在留管理庁公式）
  // 年収(万円) → [29以下, 30-34, 35-39, 40以上]
  const rows = [
    [1000, 40, 40, 40, 40],
    [ 900, 35, 35, 35, 35],
    [ 800, 30, 30, 30, 30],
    [ 700, 25, 25, 25,  0],
    [ 600, 20, 20, 20,  0],
    [ 500, 15, 15,  0,  0],
    [ 400, 10,  0,  0,  0],
    [ 300,  0,  0,  0,  0],
  ];
  const ageCol = age < 30 ? 1 : age < 35 ? 2 : age < 40 ? 3 : 4;
  for (const [threshold, ...pts] of rows) {
    if (income >= threshold) return pts[ageCol - 1];
  }
  return 0;
};

// ── GrowthPopup ───────────────────────────────────────────
const GROWTH_FIELDS = [
  { ministry: "内閣府", projects: [
    "医療研究開発革新基盤創成事業（CiCLE）",
    "戦略的イノベーション創造プログラム（SIP）",
    "研究開発とSociety 5.0との橋渡しプログラム（BRIDGE）",
    "中小企業イノベーション創出推進事業",
  ]},
  { ministry: "総務省", projects: [
    "医療・介護・健康データ利活用基盤高度化事業",
    "革新的情報通信技術（Beyond 5G／6G）基金事業",
  ]},
  { ministry: "文部科学省", projects: [
    "AIP：AI／ビッグデータ／IoT／サイバーセキュリティ統合プロジェクト",
    "医療研究開発推進事業費補助金",
    "未来社会創造事業",
    "戦略的創造研究推進事業（新技術シーズ創出）",
    "ムーンショット型研究開発プログラム",
    "光・量子飛躍フラッグシッププログラム（Q-LEAP）",
    "Society5.0実現化研究拠点支援事業",
    "宇宙輸送システム／国際宇宙ステーション開発費補助金",
    "衛星による宇宙利用 / 月・探査ミッション研究",
    "航空科学技術に係る研究開発",
    "北極域研究加速プロジェクト",
    "気候変動適応戦略イニシアチブ",
    "その他 海洋・地球環境・材料・放射線医療 等",
  ]},
  { ministry: "厚生労働省", projects: [
    "創薬支援推進事業",
    "革新的がん医療実用化研究事業",
    "再生医療・細胞治療の実用化に向けた研究",
    "難治性疾患実用化研究事業",
    "新興・再興感染症に対する革新的医薬品等開発推進研究事業",
  ]},
  { ministry: "農林水産省", projects: [
    "農林水産業・食品産業科学技術研究推進事業",
    "スマート農業技術の開発・実証プロジェクト",
  ]},
  { ministry: "経済産業省", projects: [
    "脱炭素社会実現に向けた省エネルギー技術の研究開発・社会実装促進事業",
    "グリーンイノベーション基金事業",
    "研究開発型スタートアップ支援事業（SBIR）",
    "Connected Industries推進のための協調領域データ共有・AIシステム開発促進事業",
    "IoT社会実現のための研究開発事業",
    "次世代人工知能・ロボット中核技術開発",
  ]},
  { ministry: "内閣府・文科省・厚労省・経産省", projects: [
    "革新的医療技術創出拠点プロジェクト",
    "橋渡し研究戦略的推進プログラム",
  ]},
];

function GrowthPopup({ onClose }) {
  return (
    <div
      onClick={onClose}
      style={{
        position: "fixed", inset: 0, zIndex: 1000,
        background: "rgba(0,0,0,0.65)",
        display: "flex", alignItems: "center", justifyContent: "center",
        padding: 20,
      }}
    >
      <div
        onClick={e => e.stopPropagation()}
        style={{
          background: C.card, borderRadius: 16, border: `1px solid ${C.border}`,
          width: "100%", maxWidth: 560, maxHeight: "80vh",
          display: "flex", flexDirection: "column", overflow: "hidden",
        }}
      >
        {/* header */}
        <div style={{
          display: "flex", justifyContent: "space-between", alignItems: "center",
          padding: "16px 20px", borderBottom: `1px solid ${C.border}`,
        }}>
          <div>
            <div style={{ fontSize: 14, fontWeight: 700, color: C.text }}>成長分野の先端的事業 一覧</div>
            <div style={{ fontSize: 11, color: C.muted, marginTop: 2 }}>令和8年3月時点 ・ 法務大臣が認める事業</div>
          </div>
          <button
            onClick={onClose}
            style={{
              background: "transparent", border: `1px solid ${C.border}`,
              borderRadius: 6, color: C.muted, cursor: "pointer",
              fontSize: 18, lineHeight: 1, padding: "2px 8px",
            }}
          >×</button>
        </div>
        {/* body */}
        <div style={{ overflowY: "auto", padding: "16px 20px", flex: 1 }}>
          <div style={{ fontSize: 12, color: C.muted, marginBottom: 14, lineHeight: 1.7 }}>
            勤務先企業がこれらの補助金等を受けており、かつ本人がそのプロジェクトに関与している場合に<span style={{ color: C.accentLight, fontWeight: 700 }}>+10点</span>が加算されます。
          </div>
          {GROWTH_FIELDS.map(g => (
            <div key={g.ministry} style={{ marginBottom: 16 }}>
              <div style={{
                fontSize: 11, fontWeight: 700, color: C.accent,
                background: `${C.accent}18`, borderRadius: 6,
                padding: "3px 10px", display: "inline-block", marginBottom: 8,
              }}>
                {g.ministry}
              </div>
              <ul style={{ margin: 0, paddingLeft: 18, display: "flex", flexDirection: "column", gap: 4 }}>
                {g.projects.map(p => (
                  <li key={p} style={{ fontSize: 12, color: C.muted, lineHeight: 1.6 }}>{p}</li>
                ))}
              </ul>
            </div>
          ))}
          <div style={{ fontSize: 11, color: C.muted, marginTop: 8, padding: "10px 12px", background: C.surface, borderRadius: 8 }}>
            ※ 対象かどうかは勤務先の人事部門に確認してください。個人での判断はできません。
          </div>
        </div>
      </div>
    </div>
  );
}

// ── CheckGroup ────────────────────────────────────────────
// radio-style: only one option can be selected (value-based)
function CheckGroup({ title, icon, items, value, onChange, radio = false, onPopup }) {
  return (
    <div style={{ marginBottom: 20 }}>
      <div style={{ fontSize: 12, color: C.muted, marginBottom: 8, display: "flex", alignItems: "center", gap: 6 }}>
        <span style={{ fontSize: 15 }}>{icon}</span>
        <span style={{ letterSpacing: "0.04em", flex: 1 }}>{title}</span>
        {onPopup && (
          <button
            onClick={onPopup}
            style={{
              fontSize: 11, color: C.accentLight, background: `${C.accent}22`,
              border: `1px solid ${C.accent}55`, borderRadius: 6,
              padding: "2px 8px", cursor: "pointer", whiteSpace: "nowrap",
              fontFamily: "inherit",
            }}
          >
            対象一覧 ▸
          </button>
        )}
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        {items.map(item => {
          const checked = radio ? value === item.value : !!(value & item.value);
          return (
            <label
              key={item.label}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                padding: "9px 12px",
                borderRadius: 8,
                border: `1px solid ${checked ? C.accent : C.border}`,
                background: checked ? `${C.accent}18` : C.surface,
                cursor: "pointer",
                transition: "all 0.12s",
              }}
            >
              {/* custom checkbox / radio */}
              <div style={{
                width: 18, height: 18, borderRadius: radio ? "50%" : 5,
                border: `2px solid ${checked ? C.accent : C.border}`,
                background: checked ? C.accent : "transparent",
                flexShrink: 0,
                display: "flex", alignItems: "center", justifyContent: "center",
                transition: "all 0.12s",
              }}>
                {checked && (
                  <svg width="10" height="8" viewBox="0 0 10 8" fill="none">
                    <path d="M1 4L3.5 6.5L9 1" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                )}
              </div>
              <input
                type={radio ? "radio" : "checkbox"}
                checked={checked}
                onChange={() => {
                  if (radio) onChange(item.value);
                  else onChange(checked ? value & ~item.value : value | item.value);
                }}
                style={{ display: "none" }}
              />
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13, color: checked ? C.text : C.muted, fontWeight: checked ? 500 : 400 }}>
                  {item.label}
                </div>
                {item.sub && (
                  <div style={{ fontSize: 11, color: C.muted, marginTop: 2 }}>{item.sub}</div>
                )}
              </div>
              {item.points > 0 && (
                <div style={{
                  fontSize: 12, fontFamily: "monospace", fontWeight: 700,
                  color: checked ? C.accentLight : C.muted,
                  background: checked ? C.labelBg : "transparent",
                  padding: "2px 8px", borderRadius: 12, whiteSpace: "nowrap",
                }}>
                  +{item.points}pt
                </div>
              )}
            </label>
          );
        })}
      </div>
    </div>
  );
}

// ── NumberInput ───────────────────────────────────────────
function NumberInput({ label, icon, value, onChange, min = 0, max = 9999, suffix = "" }) {
  return (
    <div style={{ marginBottom: 20 }}>
      <div style={{ fontSize: 12, color: C.muted, marginBottom: 8, display: "flex", alignItems: "center", gap: 6 }}>
        <span style={{ fontSize: 15 }}>{icon}</span>
        <span style={{ letterSpacing: "0.04em" }}>{label}</span>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <input
          type="number" value={value} min={min} max={max}
          onChange={e => onChange(Number(e.target.value))}
          style={{
            flex: 1, background: C.surface, border: `1px solid ${C.border}`,
            borderRadius: 8, color: C.text, padding: "10px 14px", fontSize: 14, outline: "none",
          }}
        />
        {suffix && <span style={{ color: C.muted, fontSize: 13, whiteSpace: "nowrap" }}>{suffix}</span>}
      </div>
    </div>
  );
}

// ── ScorePanel ────────────────────────────────────────────
function ScorePanel({ score }) {
  const color = score >= 80 ? C.success : score >= 70 ? C.accent : score >= 50 ? C.warning : C.danger;
  const msg = score >= 80
    ? "みなし高度専門職 — 最短1年で永住申請可"
    : score >= 70
    ? "高度専門職1号 — 3年で永住申請可"
    : score >= 50
    ? "あと少し！ボーナス項目を確認しよう"
    : "まだ要件に達していません（目標70点）";

  return (
    <div style={{
      background: C.card, borderRadius: 16, padding: "24px 20px",
      border: `2px solid ${color}44`, position: "relative", overflow: "hidden", textAlign: "center",
    }}>
      <div style={{
        position: "absolute", top: 0, left: 0, right: 0, height: 3,
        background: `linear-gradient(90deg, transparent, ${color}, transparent)`,
      }} />
      <div style={{ fontSize: 11, letterSpacing: "0.15em", color: C.muted, marginBottom: 6, textTransform: "uppercase" }}>合計ポイント</div>
      <div style={{ fontSize: 80, fontWeight: 800, color, lineHeight: 1, fontFamily: "monospace", marginBottom: 10 }}>{score}</div>
      <div style={{
        display: "inline-block", background: `${color}22`, border: `1px solid ${color}44`,
        borderRadius: 20, padding: "5px 18px", fontSize: 12, color, fontWeight: 500,
      }}>{msg}</div>
      <div style={{ marginTop: 20 }}>
        <div style={{ height: 8, background: C.surface, borderRadius: 99, overflow: "hidden" }}>
          <div style={{ height: "100%", width: `${Math.min(score, 100)}%`, background: color, borderRadius: 99, transition: "width 0.4s ease" }} />
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: C.muted, marginTop: 4 }}>
          <span>0</span>
          <span style={{ color: score >= 70 ? C.accent : C.muted }}>70</span>
          <span style={{ color: score >= 80 ? C.success : C.muted }}>80</span>
          <span>100</span>
        </div>
      </div>
    </div>
  );
}

// ── BreakdownRow ──────────────────────────────────────────
function BreakdownRow({ label, pts, show = true }) {
  if (!show || pts <= 0) return null;
  return (
    <div style={{
      display: "flex", justifyContent: "space-between", alignItems: "center",
      padding: "7px 0", borderBottom: `1px solid ${C.border}`, fontSize: 13,
    }}>
      <span style={{ color: C.muted }}>{label}</span>
      <span style={{
        color: C.accentLight, fontWeight: 600, fontFamily: "monospace",
        background: C.labelBg, padding: "2px 10px", borderRadius: 12,
      }}>+{pts}</span>
    </div>
  );
}

// ── MAIN ──────────────────────────────────────────────────
export default function App() {
  const [cat, setCat] = useState("ro");
  const [age, setAge] = useState(30);
  const [income, setIncome] = useState(500);

  // education: radio (single value)
  const [edu, setEdu] = useState(20);
  // work exp: radio
  const [exp, setExp] = useState(10);
  // research: bitmask checkbox (i only)
  const [research, setResearch] = useState(0);
  // qual: radio (ro/ha)
  const [qual, setQual] = useState(0);
  // bonus flags: bitmask checkboxes
  const [jpLangBits, setJpLangBits] = useState(0);
  const [uniRankBits, setUniRankBits] = useState(0);
  const [bonusBits, setBonusBits] = useState(0);

  // ── derived points ──
  const agePts = useMemo(() => agePoints(cat, age), [cat, age]);
  const incomePts = useMemo(() => incomePoints(cat, income, age), [cat, income, age]);

  // jp lang: max of selected
  const jpLangPts = useMemo(() => {
    let p = 0;
    if (jpLangBits & 1) p = Math.max(p, 15); // N1
    if (jpLangBits & 2) p = Math.max(p, 10); // N2
    if (jpLangBits & 4) p = Math.max(p, 10); // JP uni
    return p;
  }, [jpLangBits]);

  const uniRankPts = useMemo(() => (uniRankBits ? 10 : 0), [uniRankBits]);

  const researchPts = useMemo(() => {
    let c = 0;
    if (research & 1) c++;
    if (research & 2) c++;
    if (research & 4) c++;
    return c >= 2 ? 25 : c === 1 ? 15 : 0;
  }, [research]);

  const [isSME, setIsSME] = useState(false);
  const [showGrowthPopup, setShowGrowthPopup] = useState(false);
  // イノベーション支援措置：中小企業なら+20、大企業なら+10
  const innovationPts  = (bonusBits & 1) ? (isSME ? 20 : 10) : 0;
  const growthPts      = (bonusBits & 2) ? 10 : 0;
  const localGovPts    = (bonusBits & 4) ? 10 : 0;
  // 試験研究費比率3%超の中小企業（イノベーション支援措置と独立した加点）
  const [rdSMEBits, setRdSMEBits] = useState(0);
  const rdSMEPts = (isSME && rdSMEBits & 1) ? 5 : 0;
  // 投資運用業等：ロ・ハのみ対象
  const [investBits, setInvestBits] = useState(0);
  const investPts = (cat !== "i" && investBits & 1) ? 10 : 0;
  // 外国の資格・表彰等（5点）
  const [foreignQualBits, setForeignQualBits] = useState(0);
  const foreignQualPts = foreignQualBits ? 5 : 0;

  const total = useMemo(() => {
    let t = edu + exp + agePts + incomePts + jpLangPts + uniRankPts + innovationPts + growthPts + localGovPts + rdSMEPts + foreignQualPts;
    if (cat === "i") t += researchPts;
    if (cat === "ro" || cat === "ha") { t += qual; t += investPts; }
    return t;
  }, [edu, exp, agePts, incomePts, jpLangPts, uniRankPts, researchPts, qual, innovationPts, growthPts, localGovPts, rdSMEPts, foreignQualPts, investPts, cat]);

  // ── option definitions ──
  const eduItems = [
    { label: "博士号", points: 30, value: 30 },
    { label: "修士号（MBA / MOT）", points: 25, value: 25, sub: "経営学・技術経営学の修士" },
    { label: "修士号（その他）", points: 20, value: 20 },
    { label: "学士号（大学卒業）", points: 10, value: 10 },
    { label: "学歴なし", points: 0, value: 0 },
  ];
  const expItems = [
    { label: "10年以上", points: 20, value: 20 },
    { label: "7年以上",  points: 15, value: 15 },
    { label: "5年以上",  points: 10, value: 10 },
    { label: "3年以上",  points: 5,  value: 5 },
    { label: "3年未満",  points: 0,  value: 0 },
  ];
  const researchItems = [
    { label: "特許の発明者", sub: "日本国特許または外国特許", points: 15, value: 1 },
    { label: "国際的な賞の受賞", sub: "国際的に権威のある賞・表彰", points: 15, value: 2 },
    { label: "研究資金の受給（3回以上）", sub: "公的機関からの競争的研究資金", points: 15, value: 4 },
  ];
  const qualItems = [
    { label: "日本の国家資格 2つ以上", points: 10, value: 10 },
    { label: "日本の国家資格 1つ",     points: 5,  value: 5 },
    { label: "なし",                   points: 0,  value: 0 },
  ];
  const jpLangItems = [
    { label: "日本語能力試験 N1（または同等）", points: 15, value: 1 },
    { label: "日本語能力試験 N2（または同等）", points: 10, value: 2 },
    { label: "日本の大学卒業 / 日本語専攻",    points: 10, value: 4 },
  ];
  const uniRankItems = [
    { label: "世界ランク上位100位の大学", points: 10, value: 1 },
    { label: "日本の指定大学（経産省指定）", points: 10, value: 2 },
  ];
  const bonusItems = [
    { label: "イノベーション促進支援措置の対象", sub: `法務大臣告示の措置を受けている機関での就労（中小企業の場合は+20点）`, points: isSME ? 20 : 10, value: 1 },
    { label: "成長分野の先端的な事業に従事",     sub: "将来成長が期待される先端分野（法務大臣が認める事業）", points: 10, value: 2 },
    { label: "地方公共団体の支援措置の対象",     sub: "産業の国際競争力強化のため、地方公共団体が高度人材外国人受入れを促進する支援措置（法務大臣が認めるもの）を受けている機関での就労", points: 10, value: 4 },
  ];
  const rdSMEItems = [
    { label: "試験研究費等比率が3%超の中小企業", sub: "試験研究費＋開発費が売上高の3%を超える研究開発型中小企業", points: 5, value: 1 },
  ];
  const investItems = [
    { label: "投資運用業等に係る業務に従事", sub: "第二種金融商品取引業・投資助言・代理業・投資運用業（金融商品取引法第28条）", points: 10, value: 1 },
  ];
  const foreignQualItems = [
    { label: "米国公認会計士（USCPA）", points: 5, value: 1 },
    { label: "外国弁護士", sub: "米・英・中・台・韓・仏・独・印・豪・加など27ヵ国・地域", points: 5, value: 2 },
    { label: "米国／英国アクチュアリー資格（Fellow）", points: 5, value: 4 },
    { label: "iF デザインアワード（ゴールド）", points: 5, value: 8 },
    { label: "レッドドット賞（ベストオブザベスト）", points: 5, value: 16 },
    { label: "グッドデザイン賞（大賞・金賞）", points: 5, value: 32 },
    { label: "カンヌライオンズ（デザイン部門 ゴールド・グランプリ）", points: 5, value: 64 },
    { label: "LVMHプライズ / ウールマークプライズ / ファッション・アワード（優勝）", points: 5, value: 128 },
    { label: "その他 法務大臣が認める外国の資格・表彰等", sub: "IDEA賞ゴールド・D&ADゴールド・ADCゴールド・アジアデザイン賞グランドアワードなど", points: 5, value: 256 },
  ];

  return (
    <div style={{
      minHeight: "100vh", background: C.bg, color: C.text,
      fontFamily: "'Noto Sans JP', 'Helvetica Neue', sans-serif", padding: "32px 16px",
    }}>
      {showGrowthPopup && <GrowthPopup onClose={() => setShowGrowthPopup(false)} />}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@400;500;700;800&display=swap');
        * { box-sizing: border-box; }
        input[type=number] { color-scheme: dark; }
        input:focus, select:focus { border-color: #4f7cff !important; box-shadow: 0 0 0 3px #4f7cff22; }
        label:hover > div:first-child { border-color: #4f7cff88 !important; }
      `}</style>

      <div style={{ maxWidth: 920, margin: "0 auto" }}>
        {/* Header */}
        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <div style={{ fontSize: 11, letterSpacing: "0.2em", color: C.accent, marginBottom: 8, textTransform: "uppercase" }}>
            出入国在留管理庁 · 高度専門職ビザ
          </div>
          <h1 style={{ fontSize: 26, fontWeight: 800, margin: 0 }}>高度人材ポイント計算ツール</h1>
          <p style={{ color: C.muted, fontSize: 13, marginTop: 8 }}>該当する項目にチェックを入れると自動でポイントを計算します</p>
          <a
            href="https://www.moj.go.jp/isa/content/930001657.pdf"
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: "inline-flex", alignItems: "center", gap: 6,
              marginTop: 14,
              padding: "7px 16px",
              background: `${C.accent}18`,
              border: `1px solid ${C.accent}55`,
              borderRadius: 20,
              color: C.accentLight,
              fontSize: 12,
              textDecoration: "none",
              fontWeight: 500,
              transition: "all 0.12s",
            }}
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/>
            </svg>
            出入国在留管理庁｜公式ポイント計算表（PDF）
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/>
            </svg>
          </a>
        </div>

        {/* Category */}
        <div style={{ marginBottom: 24 }}>
          <div style={{ fontSize: 12, color: C.muted, marginBottom: 10, letterSpacing: "0.04em" }}>活動類型を選択</div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 10 }}>
            {cats.map(c => (
              <button key={c.id} onClick={() => setCat(c.id)} style={{
                background: cat === c.id ? `${C.accent}22` : C.surface,
                border: `1.5px solid ${cat === c.id ? C.accent : C.border}`,
                borderRadius: 10, padding: "12px 10px",
                color: cat === c.id ? C.accentLight : C.muted,
                cursor: "pointer", textAlign: "left", transition: "all 0.12s",
              }}>
                <div style={{ fontSize: 12, fontWeight: 700, marginBottom: 3 }}>{c.label}</div>
                <div style={{ fontSize: 11, opacity: 0.8 }}>{c.sub}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Main grid */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, alignItems: "start" }}>

          {/* LEFT: checklist inputs */}
          <div style={{ display: "flex", flexDirection: "column", gap: 0 }}>
            <div style={{ background: C.card, borderRadius: 16, padding: "22px 18px", border: `1px solid ${C.border}`, marginBottom: 14 }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: C.muted, marginBottom: 16, letterSpacing: "0.06em" }}>📋 基本情報</div>
              <NumberInput icon="🎂" label="年齢" value={age} onChange={setAge} min={18} max={70} suffix="歳" />
              <NumberInput icon="💴" label="年収" value={income} onChange={setIncome} min={0} max={9999} suffix="万円" />

              {/* age / income computed display */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 4 }}>
                {[
                  { label: "年齢ポイント", pts: agePts, show: cat !== "ha" },
                  { label: "年収ポイント", pts: incomePts, show: true },
                ].map(r => r.show && (
                  <div key={r.label} style={{
                    background: C.surface, borderRadius: 8, padding: "8px 12px",
                    border: `1px solid ${r.pts > 0 ? C.accent + "55" : C.border}`,
                  }}>
                    <div style={{ fontSize: 10, color: C.muted }}>{r.label}</div>
                    <div style={{ fontSize: 20, fontWeight: 700, fontFamily: "monospace", color: r.pts > 0 ? C.accentLight : C.muted }}>
                      {r.pts > 0 ? `+${r.pts}` : "0"}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div style={{ background: C.card, borderRadius: 16, padding: "22px 18px", border: `1px solid ${C.border}`, marginBottom: 14 }}>
              <CheckGroup title="最終学歴" icon="🎓" items={eduItems} value={edu} onChange={setEdu} radio={true} />
              <CheckGroup title="職務経験年数" icon="💼" items={expItems} value={exp} onChange={setExp} radio={true} />
            </div>

            {cat === "i" && (
              <div style={{ background: C.card, borderRadius: 16, padding: "22px 18px", border: `1px solid ${C.border}`, marginBottom: 14 }}>
                <CheckGroup
                  title="研究実績（該当するものをすべて選択）"
                  icon="🔬"
                  items={researchItems}
                  value={research}
                  onChange={setResearch}
                  radio={false}
                />
                <div style={{ fontSize: 11, color: C.muted, marginTop: -8 }}>
                  ※ 2つ以上で25点、1つで15点
                </div>
              </div>
            )}

            {(cat === "ro" || cat === "ha") && (
              <div style={{ background: C.card, borderRadius: 16, padding: "22px 18px", border: `1px solid ${C.border}`, marginBottom: 14 }}>
                <CheckGroup title="日本の国家資格" icon="📜" items={qualItems} value={qual} onChange={setQual} radio={true} />
              </div>
            )}
          </div>

          {/* RIGHT: bonus + result */}
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <ScorePanel score={total} />

            {/* Breakdown */}
            <div style={{ background: C.card, borderRadius: 16, padding: "18px", border: `1px solid ${C.border}` }}>
              <div style={{ fontSize: 12, color: C.muted, marginBottom: 12, letterSpacing: "0.06em" }}>ポイント内訳</div>
              <BreakdownRow label="学歴" pts={edu} />
              <BreakdownRow label="職務経験" pts={exp} />
              <BreakdownRow label="年齢ボーナス" pts={agePts} show={cat !== "ha"} />
              <BreakdownRow label="年収" pts={incomePts} />
              <BreakdownRow label="研究実績" pts={researchPts} show={cat === "i"} />
              <BreakdownRow label="国家資格" pts={qual} show={cat === "ro" || cat === "ha"} />
              <BreakdownRow label="日本語能力" pts={jpLangPts} />
              <BreakdownRow label="大学ランク" pts={uniRankPts} />
              <BreakdownRow label={`イノベーション${isSME ? "（中小企業）" : ""}`} pts={innovationPts} />
              <BreakdownRow label="成長分野" pts={growthPts} />
              <BreakdownRow label="地方公共団体支援" pts={localGovPts} />
              <BreakdownRow label="試験研究費比率（中小）" pts={rdSMEPts} />
              <BreakdownRow label="投資運用業等" pts={investPts} show={cat !== "i"} />
              <BreakdownRow label="外国の資格・表彰等" pts={foreignQualPts} />
              <div style={{ display: "flex", justifyContent: "space-between", marginTop: 10, paddingTop: 10, borderTop: `2px solid ${C.border}` }}>
                <span style={{ fontWeight: 700 }}>合計</span>
                <span style={{ fontWeight: 800, fontSize: 22, fontFamily: "monospace", color: total >= 70 ? C.success : C.warning }}>{total} 点</span>
              </div>
            </div>

            {/* Bonus checkboxes */}
            <div style={{ background: C.card, borderRadius: 16, padding: "22px 18px", border: `1px solid ${C.border}` }}>
              {/* 中小企業トグル */}
              <div style={{ marginBottom: 18 }}>
                <div style={{ fontSize: 12, color: C.muted, marginBottom: 8, display: "flex", alignItems: "center", gap: 6 }}>
                  <span style={{ fontSize: 15 }}>🏭</span>
                  <span style={{ letterSpacing: "0.04em" }}>就労機関の規模</span>
                </div>
                <label style={{
                  display: "flex", alignItems: "center", gap: 10,
                  padding: "9px 12px", borderRadius: 8,
                  border: `1px solid ${isSME ? C.accent : C.border}`,
                  background: isSME ? `${C.accent}18` : C.surface,
                  cursor: "pointer",
                }}>
                  <div style={{
                    width: 18, height: 18, borderRadius: 5,
                    border: `2px solid ${isSME ? C.accent : C.border}`,
                    background: isSME ? C.accent : "transparent",
                    flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center",
                  }}>
                    {isSME && <svg width="10" height="8" viewBox="0 0 10 8" fill="none"><path d="M1 4L3.5 6.5L9 1" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>}
                  </div>
                  <input type="checkbox" checked={isSME} onChange={e => setIsSME(e.target.checked)} style={{ display: "none" }} />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 13, color: isSME ? C.text : C.muted, fontWeight: isSME ? 500 : 400 }}>中小企業に就労</div>
                    <div style={{ fontSize: 11, color: C.muted, marginTop: 2 }}>中小企業基本法第2条の中小企業者（業種により資本金・従業員数の基準が異なる）</div>
                  </div>
                  {isSME && <div style={{ fontSize: 11, color: C.warning, background: `${C.warning}22`, padding: "2px 8px", borderRadius: 8, whiteSpace: "nowrap", fontWeight: 600 }}>イノベ加点+10↑</div>}
                </label>
              </div>
              <CheckGroup title="日本語能力（最大1項目が有効）" icon="🗣️" items={jpLangItems} value={jpLangBits} onChange={setJpLangBits} radio={false} />
              <CheckGroup title="出身大学ランク（最大10点）" icon="🏫" items={uniRankItems} value={uniRankBits} onChange={setUniRankBits} radio={false} />
              <CheckGroup title="その他ボーナス" icon="⭐" items={bonusItems} value={bonusBits} onChange={setBonusBits} radio={false} onPopup={() => setShowGrowthPopup(true)} />
              {isSME && (
                <CheckGroup title="中小企業の研究開発加点" icon="🔭" items={rdSMEItems} value={rdSMEBits} onChange={setRdSMEBits} radio={false} />
              )}
              {cat !== "i" && (
                <CheckGroup title="金融関係（ロ・ハ類型のみ）" icon="💹" items={investItems} value={investBits} onChange={setInvestBits} radio={false} />
              )}
              <CheckGroup title="職務関連の外国資格・表彰等（+5点）" icon="🏆" items={foreignQualItems} value={foreignQualBits} onChange={setForeignQualBits} radio={false} />
            </div>

            {/* Notes */}
            <div style={{ background: C.card, borderRadius: 12, padding: "14px 16px", border: `1px solid ${C.border}`, fontSize: 12, color: C.muted, lineHeight: 1.8 }}>
              <div style={{ color: C.warning, fontWeight: 700, marginBottom: 6 }}>⚠️ 注意事項</div>
              <div>・ロ・ハ分野は年収<span style={{ color: C.text }}>300万円未満</span>の場合、70点以上でも申請不可</div>
              <div>・本ツールは参考用です。正式申請前に専門家へご相談ください</div>
            </div>

            <div style={{ fontSize: 11, color: C.muted, textAlign: "center" }}>
              出典：出入国在留管理庁（令和6年度版）
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
