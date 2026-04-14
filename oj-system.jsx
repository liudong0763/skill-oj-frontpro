import { useState, useEffect, useCallback, useMemo } from "react";

/* ───────────────────── DESIGN TOKENS ───────────────────── */
const T = {
  bg: "#FAFAF8",
  surface: "#FFFFFF",
  surfaceAlt: "#F5F5F0",
  border: "#E8E8E0",
  borderLight: "#F0F0EA",
  text: "#1A1A18",
  textSecondary: "#6B6B60",
  textTertiary: "#9B9B90",
  accent: "#0047FF",
  accentLight: "#E8EFFF",
  accentDark: "#0035CC",
  success: "#1A8754",
  successBg: "#E8F5EE",
  warning: "#C47800",
  warningBg: "#FFF6E0",
  danger: "#D03030",
  dangerBg: "#FDECEC",
  purple: "#6B3FA0",
  purpleBg: "#F3EEFA",
  radius: "3px",
  radiusMd: "6px",
  shadow: "0 1px 3px rgba(0,0,0,0.04), 0 1px 2px rgba(0,0,0,0.02)",
  shadowHover: "0 4px 12px rgba(0,0,0,0.06), 0 2px 4px rgba(0,0,0,0.03)",
  font: "'Clash Display', 'Satoshi', 'SF Pro Display', sans-serif",
  mono: "'JetBrains Mono', 'Fira Code', 'SF Mono', monospace",
  transition: "all 0.2s cubic-bezier(0.4, 0, 0.2, 1)",
};

/* ───────────────────── GLOBAL STYLES ───────────────────── */
const GlobalStyle = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
    @import url('https://api.fontshare.com/v2/css?f[]=clash-display@400;500;600;700&f[]=satoshi@400;500;600;700&display=swap');
    @import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600&display=swap');

    * { margin:0; padding:0; box-sizing:border-box; }
    html { font-size:15px; -webkit-font-smoothing:antialiased; }
    body { font-family: ${T.font}; background:${T.bg}; color:${T.text}; }
    ::selection { background:${T.accentLight}; color:${T.accent}; }
    ::-webkit-scrollbar { width:6px; }
    ::-webkit-scrollbar-track { background:transparent; }
    ::-webkit-scrollbar-thumb { background:${T.border}; border-radius:3px; }
    ::-webkit-scrollbar-thumb:hover { background:${T.textTertiary}; }

    @keyframes fadeUp {
      from { opacity:0; transform:translateY(12px); }
      to { opacity:1; transform:translateY(0); }
    }
    @keyframes countUp { from { opacity:0; } to { opacity:1; } }
    @keyframes pulse { 0%,100% { opacity:1; } 50% { opacity:0.5; } }
    @keyframes slideIn {
      from { opacity:0; transform:translateX(-8px); }
      to { opacity:1; transform:translateX(0); }
    }
    @keyframes cursorBlink { 0%,100% { opacity:1; } 50% { opacity:0; } }
  `}</style>
);

/* ───────────────────── MOCK DATA ───────────────────── */
const PROBLEMS = [
  { id: 1001, title: "两数之和", difficulty: "Easy", acceptance: 49.2, tags: ["数组", "哈希表"], solved: true },
  { id: 1002, title: "两数相加", difficulty: "Medium", acceptance: 40.1, tags: ["链表", "数学"], solved: true },
  { id: 1003, title: "无重复字符的最长子串", difficulty: "Medium", acceptance: 33.8, tags: ["字符串", "滑动窗口"], solved: false },
  { id: 1004, title: "寻找两个正序数组的中位数", difficulty: "Hard", acceptance: 36.1, tags: ["二分搜索", "分治"], solved: false },
  { id: 1005, title: "最长回文子串", difficulty: "Medium", acceptance: 32.4, tags: ["字符串", "动态规划"], solved: true },
  { id: 1006, title: "Z 字形变换", difficulty: "Medium", acceptance: 44.5, tags: ["字符串"], solved: false },
  { id: 1007, title: "整数反转", difficulty: "Medium", acceptance: 27.2, tags: ["数学"], solved: false },
  { id: 1008, title: "字符串转换整数 (atoi)", difficulty: "Medium", acceptance: 16.6, tags: ["字符串"], solved: false },
  { id: 1009, title: "回文数", difficulty: "Easy", acceptance: 53.4, tags: ["数学"], solved: true },
  { id: 1010, title: "正则表达式匹配", difficulty: "Hard", acceptance: 28.1, tags: ["字符串", "动态规划", "递归"], solved: false },
  { id: 1011, title: "盛最多水的容器", difficulty: "Medium", acceptance: 54.3, tags: ["数组", "双指针"], solved: true },
  { id: 1012, title: "整数转罗马数字", difficulty: "Medium", acceptance: 61.2, tags: ["数学", "字符串"], solved: false },
  { id: 1013, title: "罗马数字转整数", difficulty: "Easy", acceptance: 58.7, tags: ["数学", "字符串"], solved: true },
  { id: 1014, title: "最长公共前缀", difficulty: "Easy", acceptance: 41.0, tags: ["字符串", "字典树"], solved: false },
  { id: 1015, title: "三数之和", difficulty: "Medium", acceptance: 32.5, tags: ["数组", "双指针", "排序"], solved: false },
  { id: 1016, title: "电话号码的字母组合", difficulty: "Medium", acceptance: 56.4, tags: ["字符串", "回溯"], solved: true },
  { id: 1017, title: "四数之和", difficulty: "Medium", acceptance: 37.1, tags: ["数组", "双指针", "排序"], solved: false },
  { id: 1018, title: "删除链表的倒数第 N 个节点", difficulty: "Medium", acceptance: 40.4, tags: ["链表", "双指针"], solved: true },
  { id: 1019, title: "有效的括号", difficulty: "Easy", acceptance: 40.2, tags: ["字符串", "栈"], solved: true },
  { id: 1020, title: "合并两个有序链表", difficulty: "Easy", acceptance: 62.3, tags: ["链表", "递归"], solved: true },
];

const LEADERBOARD = [
  { rank: 1, username: "tourist", rating: 3842, solved: 2847, streak: 365, country: "BY", avatar: "T" },
  { rank: 2, username: "Petr", rating: 3612, solved: 2654, streak: 280, country: "RU", avatar: "P" },
  { rank: 3, username: "ecnerwala", rating: 3501, solved: 2531, streak: 210, country: "US", avatar: "E" },
  { rank: 4, username: "Benq", rating: 3445, solved: 2498, streak: 195, country: "US", avatar: "B" },
  { rank: 5, username: "jiangly", rating: 3398, solved: 2401, streak: 178, country: "CN", avatar: "J" },
  { rank: 6, username: "ksun48", rating: 3312, solved: 2356, streak: 160, country: "US", avatar: "K" },
  { rank: 7, username: "Um_nik", rating: 3289, solved: 2290, streak: 145, country: "UA", avatar: "U" },
  { rank: 8, username: "maroonrk", rating: 3201, solved: 2187, streak: 130, country: "JP", avatar: "M" },
  { rank: 9, username: "Radewoosh", rating: 3178, solved: 2134, streak: 120, country: "PL", avatar: "R" },
  { rank: 10, username: "neal_wu", rating: 3102, solved: 2098, streak: 110, country: "US", avatar: "N" },
];

const CONTESTS = [
  { id: 1, title: "周赛 412", date: "2026-04-13 10:00", duration: "1.5 小时", participants: 8420, status: "upcoming" },
  { id: 2, title: "双周赛 158", date: "2026-04-19 22:30", duration: "1.5 小时", participants: 0, status: "upcoming" },
  { id: 3, title: "周赛 411", date: "2026-04-06 10:00", duration: "1.5 小时", participants: 12340, status: "ended" },
];

const SUBMISSIONS = [
  { id: 1, problem: "两数之和", status: "Accepted", lang: "C++", runtime: "4ms", memory: "10.2MB", time: "2 小时前" },
  { id: 2, problem: "两数相加", status: "Accepted", lang: "Python", runtime: "62ms", memory: "14.1MB", time: "5 小时前" },
  { id: 3, problem: "无重复字符的最长子串", status: "Wrong Answer", lang: "C++", runtime: "—", memory: "—", time: "1 天前" },
  { id: 4, problem: "回文数", status: "Accepted", lang: "Java", runtime: "8ms", memory: "42.3MB", time: "2 天前" },
  { id: 5, problem: "有效的括号", status: "Time Limit Exceeded", lang: "Python", runtime: "—", memory: "—", time: "3 天前" },
];

/* ───────────────────── UTILITY COMPONENTS ───────────────────── */
const DifficultyBadge = ({ level }) => {
  const map = {
    Easy: { color: T.success, bg: T.successBg, label: "简单" },
    Medium: { color: T.warning, bg: T.warningBg, label: "中等" },
    Hard: { color: T.danger, bg: T.dangerBg, label: "困难" },
  };
  const s = map[level] || map.Easy;
  return (
    <span style={{
      display: "inline-flex", alignItems: "center", gap: 4,
      padding: "3px 10px", borderRadius: 20,
      background: s.bg, color: s.color,
      fontSize: "0.73rem", fontWeight: 600, letterSpacing: "0.02em",
    }}>
      <span style={{ width: 5, height: 5, borderRadius: "50%", background: s.color }} />
      {s.label}
    </span>
  );
};

const Tag = ({ children, active, onClick }) => (
  <button onClick={onClick} style={{
    padding: "4px 12px", borderRadius: 20,
    border: `1px solid ${active ? T.accent : T.border}`,
    background: active ? T.accentLight : "transparent",
    color: active ? T.accent : T.textSecondary,
    fontSize: "0.73rem", fontWeight: 500, cursor: "pointer",
    transition: T.transition, letterSpacing: "0.01em",
  }}>
    {children}
  </button>
);

const StatusBadge = ({ status }) => {
  const map = {
    "Accepted": { color: T.success, bg: T.successBg, icon: "✓", label: "通过" },
    "Wrong Answer": { color: T.danger, bg: T.dangerBg, icon: "✕", label: "答案错误" },
    "Time Limit Exceeded": { color: T.warning, bg: T.warningBg, icon: "⏱", label: "超时" },
    "Runtime Error": { color: T.purple, bg: T.purpleBg, icon: "!", label: "运行错误" },
  };
  const s = map[status] || map["Wrong Answer"];
  return (
    <span style={{
      display: "inline-flex", alignItems: "center", gap: 5,
      padding: "3px 10px", borderRadius: 20,
      background: s.bg, color: s.color,
      fontSize: "0.73rem", fontWeight: 600,
    }}>
      <span style={{ fontSize: "0.7rem" }}>{s.icon}</span>
      {s.label}
    </span>
  );
};

const StatCard = ({ label, value, sub, delay = 0 }) => (
  <div style={{
    padding: "28px 24px", background: T.surface, border: `1px solid ${T.border}`,
    borderRadius: T.radiusMd, transition: T.transition, cursor: "default",
    animation: `fadeUp 0.5s ease ${delay}s both`,
  }}
  onMouseEnter={e => { e.currentTarget.style.boxShadow = T.shadowHover; e.currentTarget.style.transform = "translateY(-2px)"; }}
  onMouseLeave={e => { e.currentTarget.style.boxShadow = "none"; e.currentTarget.style.transform = "translateY(0)"; }}
  >
    <div style={{ fontSize: "0.72rem", fontWeight: 500, color: T.textTertiary, textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 10 }}>
      {label}
    </div>
    <div style={{ fontSize: "2.1rem", fontWeight: 700, color: T.text, letterSpacing: "-0.03em", lineHeight: 1 }}>
      {value}
    </div>
    {sub && <div style={{ fontSize: "0.78rem", color: T.textSecondary, marginTop: 8 }}>{sub}</div>}
  </div>
);

/* ───────────────────── NAVIGATION ───────────────────── */
const Nav = ({ page, setPage, setSelectedProblem }) => {
  const links = [
    { key: "home", label: "首页" },
    { key: "problems", label: "题目" },
    { key: "leaderboard", label: "排行榜" },
    { key: "profile", label: "我的" },
  ];
  return (
    <nav style={{
      position: "sticky", top: 0, zIndex: 100,
      background: "rgba(250,250,248,0.85)", backdropFilter: "blur(16px)",
      borderBottom: `1px solid ${T.border}`,
    }}>
      <div style={{
        maxWidth: 1200, margin: "0 auto", padding: "0 32px",
        display: "flex", alignItems: "center", justifyContent: "space-between",
        height: 56,
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 32 }}>
          <button onClick={() => { setPage("home"); setSelectedProblem(null); }} style={{
            background: "none", border: "none", cursor: "pointer",
            display: "flex", alignItems: "center", gap: 8,
          }}>
            <div style={{
              width: 26, height: 26, borderRadius: T.radius,
              background: T.accent, display: "flex", alignItems: "center", justifyContent: "center",
              color: "#fff", fontSize: "0.7rem", fontWeight: 700,
            }}>OJ</div>
            <span style={{ fontSize: "0.95rem", fontWeight: 700, color: T.text, letterSpacing: "-0.02em" }}>
              JudgeX
            </span>
          </button>
          <div style={{ display: "flex", gap: 4 }}>
            {links.map(l => (
              <button key={l.key} onClick={() => { setPage(l.key); setSelectedProblem(null); }} style={{
                padding: "6px 14px", borderRadius: T.radius,
                background: page === l.key ? T.surfaceAlt : "transparent",
                border: "none", cursor: "pointer",
                fontSize: "0.82rem", fontWeight: page === l.key ? 600 : 400,
                color: page === l.key ? T.text : T.textSecondary,
                transition: T.transition,
              }}>
                {l.label}
              </button>
            ))}
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{
            padding: "6px 14px", borderRadius: T.radius, border: `1px solid ${T.border}`,
            fontSize: "0.78rem", color: T.textTertiary, display: "flex", alignItems: "center", gap: 8,
            background: T.surface, minWidth: 180,
          }}>
            <span style={{ opacity: 0.5 }}>⌘K</span>
            <span>搜索题目...</span>
          </div>
          <button onClick={() => setPage("admin")} style={{
            padding: "6px 13px", borderRadius: T.radius,
            border: `1px solid ${T.border}`, background: T.surface,
            fontSize: "0.75rem", color: T.textTertiary, cursor: "pointer",
            transition: T.transition, fontFamily: T.font,
          }}
            onMouseEnter={e => { e.target.style.borderColor = T.accent; e.target.style.color = T.accent; }}
            onMouseLeave={e => { e.target.style.borderColor = T.border; e.target.style.color = T.textTertiary; }}
          >管理</button>
          <div style={{
            width: 32, height: 32, borderRadius: "50%", background: T.accent,
            display: "flex", alignItems: "center", justifyContent: "center",
            color: "#fff", fontSize: "0.75rem", fontWeight: 600, cursor: "pointer",
          }}>A</div>
        </div>
      </div>
    </nav>
  );
};

/* ═══════════════════════ PAGE: HOME ═══════════════════════ */
const HomePage = ({ setPage, setSelectedProblem }) => (
  <div style={{ maxWidth: 1200, margin: "0 auto", padding: "0 32px" }}>
    {/* Hero */}
    <div style={{
      padding: "72px 0 48px", display: "grid",
      gridTemplateColumns: "1fr 1fr", gap: 64, alignItems: "center",
    }}>
      <div style={{ animation: "fadeUp 0.6s ease both" }}>
        <div style={{
          fontSize: "0.72rem", fontWeight: 600, color: T.accent,
          textTransform: "uppercase", letterSpacing: "0.12em", marginBottom: 16,
        }}>
          在线评测平台
        </div>
        <h1 style={{
          fontSize: "3.2rem", fontWeight: 700, lineHeight: 1.08,
          letterSpacing: "-0.04em", color: T.text, marginBottom: 20,
        }}>
          精通算法，<br />
          <span style={{ color: T.accent }}>一题</span><br />
          一步步来。
        </h1>
        <p style={{
          fontSize: "1.02rem", lineHeight: 1.65, color: T.textSecondary,
          maxWidth: 420, marginBottom: 32,
        }}>
          专为竞技程序员打造的精密练习环境。 
          2,000+ 道题目，实时评测，社区助你更进一步。
        </p>
        <div style={{ display: "flex", gap: 12 }}>
          <button onClick={() => setPage("problems")} style={{
            padding: "12px 28px", borderRadius: T.radius,
            background: T.accent, color: "#fff", border: "none",
            fontSize: "0.85rem", fontWeight: 600, cursor: "pointer",
            transition: T.transition, letterSpacing: "0.01em",
          }}
          onMouseEnter={e => e.currentTarget.style.background = T.accentDark}
          onMouseLeave={e => e.currentTarget.style.background = T.accent}
          >
            开始刷题 →
          </button>
          <button style={{
            padding: "12px 28px", borderRadius: T.radius,
            background: "transparent", color: T.text, border: `1px solid ${T.border}`,
            fontSize: "0.85rem", fontWeight: 500, cursor: "pointer",
            transition: T.transition,
          }}>
            查看竞赛
          </button>
        </div>
      </div>

      {/* Code preview block */}
      <div style={{
        background: "#1A1A1E", borderRadius: T.radiusMd, padding: "28px 24px",
        fontFamily: T.mono, fontSize: "0.78rem", lineHeight: 1.8,
        color: "#B0B0A8", overflow: "hidden", position: "relative",
        animation: "fadeUp 0.6s ease 0.15s both",
        border: "1px solid #2A2A2E",
      }}>
        <div style={{ display: "flex", gap: 6, marginBottom: 18 }}>
          <div style={{ width: 10, height: 10, borderRadius: "50%", background: "#FF5F57" }} />
          <div style={{ width: 10, height: 10, borderRadius: "50%", background: "#FEBC2E" }} />
          <div style={{ width: 10, height: 10, borderRadius: "50%", background: "#28C840" }} />
        </div>
        <div><span style={{ color: "#C678DD" }}>class</span> <span style={{ color: "#E5C07B" }}>Solution</span> {"{"}</div>
        <div><span style={{ color: "#C678DD" }}>public</span>:</div>
        <div>&nbsp;&nbsp;<span style={{ color: "#61AFEF" }}>vector</span>{"<"}<span style={{ color: "#E5C07B" }}>int</span>{">"} <span style={{ color: "#98C379" }}>twoSum</span>(</div>
        <div>&nbsp;&nbsp;&nbsp;&nbsp;<span style={{ color: "#61AFEF" }}>vector</span>{"<"}<span style={{ color: "#E5C07B" }}>int</span>{">&"} <span style={{ color: "#ABB2BF" }}>nums</span>,</div>
        <div>&nbsp;&nbsp;&nbsp;&nbsp;<span style={{ color: "#E5C07B" }}>int</span> <span style={{ color: "#ABB2BF" }}>target</span>) {"{"}</div>
        <div>&nbsp;&nbsp;&nbsp;&nbsp;<span style={{ color: "#61AFEF" }}>unordered_map</span>{"<"}<span style={{ color: "#E5C07B" }}>int</span>, <span style={{ color: "#E5C07B" }}>int</span>{">"} <span style={{ color: "#ABB2BF" }}>seen</span>;</div>
        <div>&nbsp;&nbsp;&nbsp;&nbsp;<span style={{ color: "#C678DD" }}>for</span> (<span style={{ color: "#E5C07B" }}>int</span> i = <span style={{ color: "#D19A66" }}>0</span>; i {"<"} nums.<span style={{ color: "#61AFEF" }}>size</span>(); i++) {"{"}</div>
        <div>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<span style={{ color: "#C678DD" }}>if</span> (seen.<span style={{ color: "#61AFEF" }}>count</span>(target - nums[i]))</div>
        <div>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<span style={{ color: "#C678DD" }}>return</span> {"{"}seen[target-nums[i]], i{"}"};</div>
        <div>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;seen[nums[i]] = i;</div>
        <div>&nbsp;&nbsp;&nbsp;&nbsp;{"}"}</div>
        <div>&nbsp;&nbsp;&nbsp;&nbsp;<span style={{ color: "#C678DD" }}>return</span> {"{}"};</div>
        <div>&nbsp;&nbsp;{"}"}</div>
        <div>{"}"};</div>
        <div style={{
          position: "absolute", bottom: 20, right: 20,
          display: "flex", alignItems: "center", gap: 6,
        }}>
          <span style={{
            width: 8, height: 8, borderRadius: "50%", background: "#28C840",
            animation: "pulse 2s ease infinite",
          }} />
          <span style={{ fontSize: "0.68rem", color: "#6B6B60" }}>通过 · 4ms</span>
        </div>
      </div>
    </div>

    {/* Stats */}
    <div style={{
      display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16,
      padding: "32px 0 48px",
    }}>
      <StatCard label="题目总数" value="2,048" sub="本周新增 +24" delay={0.1} />
      <StatCard label="活跃用户" value="186K" sub="在线: 3,241" delay={0.15} />
      <StatCard label="今日提交" value="47.2K" sub="通过率: 38.4%" delay={0.2} />
      <StatCard label="已举办竞赛" value="412" sub="下次: 明天 10:00" delay={0.25} />
    </div>

    {/* Featured + Contests Grid */}
    <div style={{
      display: "grid", gridTemplateColumns: "1fr 380px", gap: 24,
      paddingBottom: 64,
    }}>
      {/* Featured Problems */}
      <div>
        <div style={{
          display: "flex", justifyContent: "space-between", alignItems: "baseline",
          marginBottom: 18,
        }}>
          <h2 style={{ fontSize: "1.1rem", fontWeight: 700, letterSpacing: "-0.02em" }}>精选题目</h2>
          <button onClick={() => setPage("problems")} style={{
            background: "none", border: "none", color: T.accent,
            fontSize: "0.78rem", fontWeight: 500, cursor: "pointer",
          }}>查看全部 →</button>
        </div>
        <div style={{
          background: T.surface, border: `1px solid ${T.border}`,
          borderRadius: T.radiusMd, overflow: "hidden",
        }}>
          {PROBLEMS.slice(0, 6).map((p, i) => (
            <div key={p.id}
              onClick={() => { setSelectedProblem(p); setPage("detail"); }}
              style={{
                padding: "14px 20px",
                display: "grid", gridTemplateColumns: "40px 1fr auto auto",
                alignItems: "center", gap: 16,
                borderBottom: i < 5 ? `1px solid ${T.borderLight}` : "none",
                cursor: "pointer", transition: T.transition,
                animation: `fadeUp 0.4s ease ${0.05 * i}s both`,
              }}
              onMouseEnter={e => e.currentTarget.style.background = T.surfaceAlt}
              onMouseLeave={e => e.currentTarget.style.background = "transparent"}
            >
              <span style={{ fontSize: "0.78rem", color: T.textTertiary, fontFamily: T.mono }}>
                {p.id}
              </span>
              <div>
                <div style={{ fontSize: "0.88rem", fontWeight: 500, color: T.text }}>{p.title}</div>
                <div style={{ display: "flex", gap: 4, marginTop: 4 }}>
                  {p.tags.slice(0, 2).map(t => (
                    <span key={t} style={{
                      fontSize: "0.65rem", color: T.textTertiary, padding: "1px 6px",
                      background: T.surfaceAlt, borderRadius: 10,
                    }}>{t}</span>
                  ))}
                </div>
              </div>
              <DifficultyBadge level={p.difficulty} />
              <div style={{ textAlign: "right" }}>
                {p.solved && (
                  <span style={{ color: T.success, fontSize: "0.85rem", fontWeight: 600 }}>✓</span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Contests */}
      <div>
        <h2 style={{ fontSize: "1.1rem", fontWeight: 700, letterSpacing: "-0.02em", marginBottom: 18 }}>
          竞赛
        </h2>
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {CONTESTS.map((c, i) => (
            <div key={c.id} style={{
              padding: "20px", background: T.surface,
              border: `1px solid ${c.status === "upcoming" ? T.accent : T.border}`,
              borderRadius: T.radiusMd, transition: T.transition, cursor: "pointer",
              animation: `fadeUp 0.4s ease ${0.1 * i}s both`,
            }}
            onMouseEnter={e => e.currentTarget.style.boxShadow = T.shadowHover}
            onMouseLeave={e => e.currentTarget.style.boxShadow = "none"}
            >
              {c.status === "upcoming" && (
                <div style={{
                  fontSize: "0.65rem", fontWeight: 600, color: T.accent,
                  textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 8,
                  display: "flex", alignItems: "center", gap: 5,
                }}>
                  <span style={{
                    width: 6, height: 6, borderRadius: "50%", background: T.accent,
                    animation: "pulse 2s ease infinite",
                  }} />
                  即将开始
                </div>
              )}
              <div style={{ fontSize: "0.9rem", fontWeight: 600, marginBottom: 6 }}>{c.title}</div>
              <div style={{ display: "flex", gap: 16, fontSize: "0.75rem", color: T.textSecondary }}>
                <span>{c.date}</span>
                <span>{c.duration}</span>
                {c.participants > 0 && <span>{c.participants.toLocaleString()} 人参与</span>}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  </div>
);

/* ═══════════════════════ PAGE: PROBLEMS ═══════════════════════ */
const PAGE_SIZE = 10;

const ProblemsPage = ({ setPage, setSelectedProblem }) => {
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [tagFilter, setTagFilter] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);

  const allTags = useMemo(() => {
    const tags = new Set();
    PROBLEMS.forEach(p => p.tags.forEach(t => tags.add(t)));
    return Array.from(tags).sort();
  }, []);

  const filtered = PROBLEMS.filter(p => {
    if (filter !== "All" && p.difficulty !== filter) return false;
    if (search && !p.title.toLowerCase().includes(search.toLowerCase())) return false;
    if (tagFilter && !p.tags.includes(tagFilter)) return false;
    return true;
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const pagedList = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const resetPage = () => setCurrentPage(1);

  const counts = { All: PROBLEMS.length, Easy: PROBLEMS.filter(p => p.difficulty === "Easy").length, Medium: PROBLEMS.filter(p => p.difficulty === "Medium").length, Hard: PROBLEMS.filter(p => p.difficulty === "Hard").length };

  return (
    <div style={{ maxWidth: 1200, margin: "0 auto", padding: "40px 32px 64px" }}>
      <div style={{ marginBottom: 32, animation: "fadeUp 0.4s ease both" }}>
        <h1 style={{ fontSize: "1.8rem", fontWeight: 700, letterSpacing: "-0.03em", marginBottom: 6 }}>题目列表</h1>
        <p style={{ fontSize: "0.88rem", color: T.textSecondary }}>
          共 {PROBLEMS.length} 道题目 · 已解决 {PROBLEMS.filter(p => p.solved).length} 道
        </p>
      </div>

      {/* Filters */}
      <div style={{
        display: "flex", justifyContent: "space-between", alignItems: "center",
        marginBottom: 20, gap: 16, flexWrap: "wrap",
        animation: "fadeUp 0.4s ease 0.1s both",
      }}>
        <div style={{ display: "flex", gap: 6 }}>
          {[{ key: "All", label: "全部" }, { key: "Easy", label: "简单" }, { key: "Medium", label: "中等" }, { key: "Hard", label: "困难" }].map(f => (
            <button key={f.key} onClick={() => { setFilter(f.key); resetPage(); }} style={{
              padding: "6px 16px", borderRadius: 20,
              border: `1px solid ${filter === f.key ? T.accent : T.border}`,
              background: filter === f.key ? T.accentLight : "transparent",
              color: filter === f.key ? T.accent : T.textSecondary,
              fontSize: "0.78rem", fontWeight: 500, cursor: "pointer",
              transition: T.transition,
            }}>
              {f.label} <span style={{ marginLeft: 4, opacity: 0.7 }}>{counts[f.key]}</span>
            </button>
          ))}
        </div>
        <input
          type="text" value={search} onChange={e => { setSearch(e.target.value); resetPage(); }}
          placeholder="按标题搜索..."
          style={{
            padding: "8px 16px", borderRadius: T.radius,
            border: `1px solid ${T.border}`, background: T.surface,
            fontSize: "0.82rem", color: T.text, width: 240,
            outline: "none", transition: T.transition,
            fontFamily: T.font,
          }}
          onFocus={e => e.target.style.borderColor = T.accent}
          onBlur={e => e.target.style.borderColor = T.border}
        />
      </div>

      {/* Tags */}
      <div style={{
        display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 20,
        animation: "fadeUp 0.4s ease 0.15s both",
      }}>
        {allTags.map(t => (
          <Tag key={t} active={tagFilter === t} onClick={() => { setTagFilter(tagFilter === t ? null : t); resetPage(); }}>
            {t}
          </Tag>
        ))}
      </div>

      {/* Problem Table */}
      <div style={{
        background: T.surface, border: `1px solid ${T.border}`,
        borderRadius: T.radiusMd, overflow: "hidden",
        animation: "fadeUp 0.4s ease 0.2s both",
      }}>
        {/* Header */}
        <div style={{
          padding: "12px 20px",
          display: "grid", gridTemplateColumns: "28px 48px 1fr 100px 100px 80px",
          alignItems: "center", gap: 12,
          background: T.surfaceAlt, borderBottom: `1px solid ${T.border}`,
          fontSize: "0.7rem", fontWeight: 600, color: T.textTertiary,
          textTransform: "uppercase", letterSpacing: "0.08em",
        }}>
          <span></span>
          <span>#</span>
          <span>标题</span>
          <span>难度</span>
          <span style={{ textAlign: "right" }}>通过率</span>
          <span style={{ textAlign: "right" }}>状态</span>
        </div>

        {/* Rows */}
        {pagedList.map((p, i) => (
          <div key={p.id}
            onClick={() => { setSelectedProblem(p); setPage("detail"); }}
            style={{
              padding: "14px 20px",
              display: "grid", gridTemplateColumns: "28px 48px 1fr 100px 100px 80px",
              alignItems: "center", gap: 12,
              borderBottom: `1px solid ${T.borderLight}`,
              cursor: "pointer", transition: T.transition,
            }}
            onMouseEnter={e => e.currentTarget.style.background = T.surfaceAlt}
            onMouseLeave={e => e.currentTarget.style.background = "transparent"}
          >
            <span style={{ color: p.solved ? T.success : "transparent", fontSize: "0.9rem" }}>
              {p.solved ? "✓" : ""}
            </span>
            <span style={{ fontSize: "0.78rem", color: T.textTertiary, fontFamily: T.mono }}>
              {p.id}
            </span>
            <div>
              <div style={{ fontSize: "0.88rem", fontWeight: 500 }}>{p.title}</div>
              <div style={{ display: "flex", gap: 4, marginTop: 3 }}>
                {p.tags.map(t => (
                  <span key={t} style={{
                    fontSize: "0.64rem", color: T.textTertiary, padding: "1px 6px",
                    background: T.surfaceAlt, borderRadius: 10,
                  }}>{t}</span>
                ))}
              </div>
            </div>
            <DifficultyBadge level={p.difficulty} />
            <span style={{ textAlign: "right", fontSize: "0.82rem", color: T.textSecondary, fontFamily: T.mono }}>
              {p.acceptance}%
            </span>
            <span style={{ textAlign: "right" }}>
              {p.solved ? (
                <span style={{ color: T.success, fontSize: "0.75rem", fontWeight: 600 }}>已解决</span>
              ) : (
                <span style={{ color: T.textTertiary, fontSize: "0.75rem" }}>—</span>
              )}
            </span>
          </div>
        ))}

        {filtered.length === 0 && (
          <div style={{ padding: 48, textAlign: "center", color: T.textTertiary, fontSize: "0.88rem" }}>
            没有符合筛选条件的题目。
          </div>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div style={{
          display: "flex", justifyContent: "center", alignItems: "center",
          gap: 6, marginTop: 28,
        }}>
          {/* Prev */}
          <button
            onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
            disabled={currentPage === 1}
            style={{
              padding: "6px 14px", borderRadius: T.radius,
              border: `1px solid ${T.border}`, background: "transparent",
              color: currentPage === 1 ? T.textTertiary : T.textSecondary,
              fontSize: "0.78rem", cursor: currentPage === 1 ? "default" : "pointer",
              opacity: currentPage === 1 ? 0.4 : 1, transition: T.transition,
            }}
          >← 上一页</button>

          {/* Page numbers */}
          {Array.from({ length: totalPages }, (_, i) => i + 1)
            .filter(n => n === 1 || n === totalPages || Math.abs(n - currentPage) <= 2)
            .reduce((acc, n, idx, arr) => {
              if (idx > 0 && n - arr[idx - 1] > 1) acc.push('...');
              acc.push(n);
              return acc;
            }, [])
            .map((item, idx) =>
              item === '...' ? (
                <span key={`ellipsis-${idx}`} style={{ color: T.textTertiary, fontSize: "0.82rem", padding: "0 4px" }}>…</span>
              ) : (
                <button
                  key={item}
                  onClick={() => setCurrentPage(item)}
                  style={{
                    width: 34, height: 34, borderRadius: T.radius,
                    border: `1px solid ${currentPage === item ? T.accent : T.border}`,
                    background: currentPage === item ? T.accent : "transparent",
                    color: currentPage === item ? "#fff" : T.textSecondary,
                    fontSize: "0.82rem", fontWeight: currentPage === item ? 600 : 400,
                    cursor: "pointer", transition: T.transition,
                  }}
                >{item}</button>
              )
            )
          }

          {/* Next */}
          <button
            onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
            disabled={currentPage === totalPages}
            style={{
              padding: "6px 14px", borderRadius: T.radius,
              border: `1px solid ${T.border}`, background: "transparent",
              color: currentPage === totalPages ? T.textTertiary : T.textSecondary,
              fontSize: "0.78rem", cursor: currentPage === totalPages ? "default" : "pointer",
              opacity: currentPage === totalPages ? 0.4 : 1, transition: T.transition,
            }}
          >下一页 →</button>

          {/* Page info */}
          <span style={{ fontSize: "0.75rem", color: T.textTertiary, marginLeft: 8 }}>
            {(currentPage - 1) * PAGE_SIZE + 1}–{Math.min(currentPage * PAGE_SIZE, filtered.length)} / 共 {filtered.length} 题
          </span>
        </div>
      )}
    </div>
  );
};

/* ─────── SYNTAX HIGHLIGHTER ─────── */
const LANG_DEFAULTS = {
  'C++':        "class Solution {\npublic:\n    vector<int> twoSum(vector<int>& nums, int target) {\n        // Write your solution here\n        \n    }\n};",
  'Python':     "class Solution:\n    def twoSum(self, nums, target):\n        # Write your solution here\n        pass",
  'Java':       "class Solution {\n    public int[] twoSum(int[] nums, int target) {\n        // Write your solution here\n        return new int[]{};\n    }\n}",
  'JavaScript': "var twoSum = function(nums, target) {\n    // Write your solution here\n};",
  'Go':         "func twoSum(nums []int, target int) []int {\n    // Write your solution here\n    return nil\n}",
  'Rust':       "impl Solution {\n    pub fn two_sum(nums: Vec<i32>, target: i32) -> Vec<i32> {\n        // Write your solution here\n        vec![]\n    }\n}",
};

const highlightCode = (code, lang) => {
  const esc = code.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const sp = (c, t) => `<span style="color:${c}">${t}</span>`;
  const cppKw  = new Set(['class','public','private','protected','virtual','void','int','long','double','float','bool','char','return','if','else','for','while','do','break','continue','new','delete','nullptr','null','true','false','const','static','auto','template','typename','struct','enum','namespace','using','this','try','catch','throw','switch','case','default','override','final','abstract','extends','implements','interface','import','package','super','instanceof','synchronized','throws']);
  const cppTy  = new Set(['vector','string','map','unordered_map','unordered_set','set','pair','queue','priority_queue','stack','deque','list','array','cout','cin','cerr','endl','std','size_t','String','Integer','Long','Double','Boolean','List','ArrayList','HashMap','HashSet','LinkedList','Arrays','Collections','Math','System','StringBuilder','Scanner']);
  const pyKw   = new Set(['def','class','return','if','elif','else','for','while','break','continue','import','from','as','in','not','and','or','is','None','True','False','pass','lambda','with','try','except','finally','raise','del','global','nonlocal','yield','self','super','async','await']);
  const pyBi   = new Set(['print','len','range','list','dict','set','tuple','int','str','float','bool','type','isinstance','enumerate','zip','map','filter','sorted','sum','min','max','abs','round','open','input','append','any','all','next','iter']);
  const jsKw   = new Set(['const','let','var','function','return','if','else','for','while','do','break','continue','new','delete','null','undefined','true','false','class','extends','import','export','default','async','await','try','catch','finally','throw','typeof','instanceof','in','of','switch','case','this','super','static','yield','from','as']);
  const goKw   = new Set(['func','var','const','type','struct','interface','map','chan','go','return','if','else','for','range','break','continue','package','import','defer','select','case','default','switch','nil','true','false','make','new','len','cap','append','copy','delete','print','println','panic','recover']);
  const rustKw = new Set(['fn','let','mut','const','static','use','pub','impl','trait','struct','enum','type','return','if','else','match','for','while','loop','break','continue','in','as','where','self','Self','super','crate','mod','move','async','await','dyn','unsafe','ref','true','false','Vec','String','HashMap','HashSet','Option','Result','Some','None','Ok','Err','i32','i64','u32','u64','f32','f64','bool','char','str','usize','isize']);
  let re, gc;
  if (lang === 'Python') {
    re = /(#[^\n]*)|('(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*")|(\b\d+(?:\.\d+)?\b)|(\b[a-zA-Z_]\w*\b)/g;
    gc = w => pyKw.has(w) ? '#C586C0' : pyBi.has(w) ? '#DCDCAA' : /^[A-Z]/.test(w) ? '#4EC9B0' : null;
  } else if (lang === 'JavaScript') {
    re = /(\/\/[^\n]*)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')|(\b\d+(?:\.\d+)?\b)|(\b[a-zA-Z_]\w*\b)/g;
    gc = w => jsKw.has(w) ? '#C586C0' : /^[A-Z]/.test(w) ? '#4EC9B0' : null;
  } else if (lang === 'Go') {
    re = /(\/\/[^\n]*)|("(?:[^"\\]|\\.)*")|(\b\d+(?:\.\d+)?\b)|(\b[a-zA-Z_]\w*\b)/g;
    gc = w => goKw.has(w) ? '#C586C0' : /^[A-Z]/.test(w) ? '#4EC9B0' : null;
  } else if (lang === 'Rust') {
    re = /(\/\/[^\n]*)|("(?:[^"\\]|\\.)*")|(\b\d+(?:\.\d+)?\b)|(\b[a-zA-Z_]\w*\b)/g;
    gc = w => rustKw.has(w) ? '#C586C0' : /^[A-Z]/.test(w) ? '#4EC9B0' : null;
  } else {
    re = /(\/\/[^\n]*)|("(?:[^"\\]|\\.)*")|(\b\d+(?:\.\d+)?\b)|(\b[a-zA-Z_]\w*\b)/g;
    gc = w => cppKw.has(w) ? '#C586C0' : cppTy.has(w) ? '#4EC9B0' : /^[A-Z]/.test(w) ? '#4EC9B0' : null;
  }
  return esc.replace(re, (m, comment, str, num, word) => {
    if (comment !== undefined) return sp('#6A9955', m);
    if (str     !== undefined) return sp('#CE9178', m);
    if (num     !== undefined) return sp('#B5CEA8', m);
    if (word    !== undefined) { const c = gc(word); return c ? sp(c, m) : m; }
    return m;
  });
};

/* ═══════════════════════ PAGE: PROBLEM DETAIL ═══════════════════════ */
const DetailPage = ({ problem, setPage }) => {
  const [lang, setLang] = useState("C++");
  const [code, setCode] = useState(LANG_DEFAULTS['C++']);
  const [tab, setTab] = useState("description");
  const [result, setResult] = useState(null);

  useEffect(() => {
    setCode(LANG_DEFAULTS[lang] || LANG_DEFAULTS['C++']);
  }, [lang]);

  const p = problem || PROBLEMS[0];

  return (
    <div style={{
      display: "grid", gridTemplateColumns: "1fr 1fr",
      height: "calc(100vh - 56px)", overflow: "hidden",
    }}>
      {/* Left: Problem Description */}
      <div style={{
        borderRight: `1px solid ${T.border}`,
        overflow: "auto", padding: "28px 32px",
      }}>
        {/* Breadcrumb */}
        <div style={{
          display: "flex", alignItems: "center", gap: 8,
          fontSize: "0.75rem", color: T.textTertiary, marginBottom: 20,
        }}>
          <button onClick={() => setPage("problems")} style={{
            background: "none", border: "none", color: T.accent,
            cursor: "pointer", fontSize: "0.75rem", fontWeight: 500,
          }}>← 返回题目</button>
          <span>/</span>
          <span>#{p.id}</span>
        </div>

        {/* Tabs */}
        <div style={{ display: "flex", gap: 0, marginBottom: 24, borderBottom: `1px solid ${T.border}` }}>
          {["description", "solutions", "submissions"].map(t => (
            <button key={t} onClick={() => setTab(t)} style={{
              padding: "10px 18px", background: "none", border: "none",
              borderBottom: tab === t ? `2px solid ${T.accent}` : "2px solid transparent",
              cursor: "pointer", fontSize: "0.82rem",
              fontWeight: tab === t ? 600 : 400,
              color: tab === t ? T.text : T.textSecondary,
              transition: T.transition, textTransform: "capitalize",
            }}>
              {{ description: "题目描述", solutions: "解题思路", submissions: "提交记录" }[t]}
            </button>
          ))}
        </div>

        {tab === "description" && (
          <div style={{ animation: "fadeUp 0.3s ease both" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 20 }}>
              <h1 style={{ fontSize: "1.5rem", fontWeight: 700, letterSpacing: "-0.02em" }}>{p.title}</h1>
              <DifficultyBadge level={p.difficulty} />
            </div>

            <div style={{ fontSize: "0.88rem", lineHeight: 1.75, color: T.textSecondary, marginBottom: 28 }}>
              <p style={{ marginBottom: 16 }}>
                给定一个整数数组 <code style={{
                  fontFamily: T.mono, fontSize: "0.82rem", padding: "2px 6px",
                  background: T.surfaceAlt, borderRadius: 3,
                }}>nums</code> 和一个整数 <code style={{
                  fontFamily: T.mono, fontSize: "0.82rem", padding: "2px 6px",
                  background: T.surfaceAlt, borderRadius: 3,
                }}>target</code>，请返回和为 target 的那两个整数的下标。
              </p>
              <p style={{ marginBottom: 16 }}>
                你可以假设每个输入只会对应一个答案，且不能重复使用同一个元素。
              </p>
              <p>你可以按任意顺序返回答案。</p>
            </div>

            {/* Examples */}
            {[
              { input: "nums = [2,7,11,15], target = 9", output: "[0,1]", explanation: "因为 nums[0] + nums[1] == 9，所以返回 [0, 1]。" },
              { input: "nums = [3,2,4], target = 6", output: "[1,2]", explanation: null },
              { input: "nums = [3,3], target = 6", output: "[0,1]", explanation: null },
            ].map((ex, i) => (
              <div key={i} style={{
                background: T.surfaceAlt, borderRadius: T.radiusMd,
                padding: "16px 20px", marginBottom: 12,
                border: `1px solid ${T.borderLight}`,
              }}>
                <div style={{
                  fontSize: "0.72rem", fontWeight: 600, color: T.textTertiary,
                  textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 10,
                }}>
                  示例 {i + 1}
                </div>
                <div style={{ fontFamily: T.mono, fontSize: "0.8rem", lineHeight: 1.8 }}>
                  <div><span style={{ color: T.textTertiary }}>输入： </span><span style={{ color: T.text }}>{ex.input}</span></div>
                  <div><span style={{ color: T.textTertiary }}>输出： </span><span style={{ color: T.accent, fontWeight: 600 }}>{ex.output}</span></div>
                  {ex.explanation && (
                    <div style={{ color: T.textSecondary, fontSize: "0.78rem", marginTop: 4 }}>
                      {ex.explanation}
                    </div>
                  )}
                </div>
              </div>
            ))}

            {/* Constraints */}
            <div style={{ marginTop: 24 }}>
              <h3 style={{ fontSize: "0.85rem", fontWeight: 600, marginBottom: 10 }}>约束条件</h3>
              <ul style={{
                listStyle: "none", padding: 0,
                fontFamily: T.mono, fontSize: "0.78rem", color: T.textSecondary,
                display: "flex", flexDirection: "column", gap: 6,
              }}>
                <li>• 2 ≤ nums.length ≤ 10⁴</li>
                <li>• -10⁹ ≤ nums[i] ≤ 10⁹</li>
                <li>• -10⁹ ≤ target ≤ 10⁹</li>
                <li>• 只有一个有效答案。</li>
              </ul>
            </div>

            {/* Tags */}
            <div style={{ marginTop: 24, display: "flex", gap: 6 }}>
              {p.tags.map(t => (
                <span key={t} style={{
                  padding: "4px 12px", borderRadius: 20,
                  background: T.surfaceAlt, border: `1px solid ${T.border}`,
                  fontSize: "0.72rem", color: T.textSecondary,
                }}>{t}</span>
              ))}
            </div>
          </div>
        )}

        {tab === "solutions" && (
          <div style={{ animation: "fadeUp 0.3s ease both", padding: "20px 0" }}>
            <div style={{ textAlign: "center", color: T.textTertiary, fontSize: "0.88rem", padding: 40 }}>
              <div style={{ fontSize: "2rem", marginBottom: 12 }}>📖</div>
              <div style={{ fontWeight: 500, marginBottom: 4 }}>解题文章</div>
              <div style={{ fontSize: "0.82rem" }}>先完成题目，解锁社区解答。</div>
            </div>
          </div>
        )}

        {tab === "submissions" && (
          <div style={{ animation: "fadeUp 0.3s ease both" }}>
            {SUBMISSIONS.filter(s => s.problem === p.title || true).slice(0, 3).map((s, i) => (
              <div key={s.id} style={{
                padding: "14px 0", borderBottom: `1px solid ${T.borderLight}`,
                display: "flex", justifyContent: "space-between", alignItems: "center",
              }}>
                <div>
                  <StatusBadge status={s.status} />
                  <div style={{ fontSize: "0.75rem", color: T.textTertiary, marginTop: 6 }}>
                    {s.lang} · {s.time}
                  </div>
                </div>
                <div style={{ textAlign: "right", fontFamily: T.mono, fontSize: "0.78rem", color: T.textSecondary }}>
                  {s.runtime !== "—" && <div>{s.runtime} · {s.memory}</div>}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Right: Code Editor */}
      <div style={{ display: "flex", flexDirection: "column", background: "#1E1E22" }}>
        {/* Editor Header */}
        <div style={{
          display: "flex", justifyContent: "space-between", alignItems: "center",
          padding: "10px 16px", borderBottom: "1px solid #2E2E32",
        }}>
          <select value={lang} onChange={e => setLang(e.target.value)} style={{
            padding: "5px 12px", borderRadius: T.radius,
            background: "#2A2A2E", color: "#D0D0C8", border: "1px solid #3A3A3E",
            fontSize: "0.78rem", fontFamily: T.font, cursor: "pointer",
          }}>
            {["C++", "Python", "Java", "JavaScript", "Go", "Rust"].map(l => (
              <option key={l}>{l}</option>
            ))}
          </select>
          <div style={{ display: "flex", gap: 6 }}>
            <button style={{
              padding: "5px 12px", borderRadius: T.radius,
              background: "#2A2A2E", color: "#B0B0A8", border: "1px solid #3A3A3E",
              fontSize: "0.75rem", cursor: "pointer", fontFamily: T.font,
            }}>↺ 重置</button>
            <button style={{
              padding: "5px 12px", borderRadius: T.radius,
              background: "#2A2A2E", color: "#B0B0A8", border: "1px solid #3A3A3E",
              fontSize: "0.75rem", cursor: "pointer", fontFamily: T.font,
            }}>⚙ 设置</button>
          </div>
        </div>

        {/* Code Area */}
        <div style={{ flex: 1, position: "relative", overflow: "hidden" }}>
          <div style={{
            position: "absolute", left: 0, top: 0, bottom: 0, width: 48,
            background: "#1A1A1E", borderRight: "1px solid #2A2A2E",
            paddingTop: 12, textAlign: "right", paddingRight: 12,
            fontFamily: T.mono, fontSize: "0.75rem", color: "#4A4A4E", lineHeight: "1.7",
            zIndex: 3, overflowY: "hidden",
          }}>
            {code.split("\n").map((_, i) => <div key={i}>{i + 1}</div>)}
          </div>
          {/* 高亮层 */}
          <pre
            aria-hidden
            style={{
              position: "absolute", top: 0, left: 0, right: 0, bottom: 0,
              paddingLeft: 60, paddingTop: 12, paddingRight: 16,
              fontFamily: T.mono, fontSize: "0.82rem", lineHeight: "1.7",
              margin: 0, whiteSpace: "pre-wrap", wordBreak: "break-word",
              tabSize: 4, pointerEvents: "none", overflowY: "auto",
              zIndex: 1, color: "#D4D4C8",
            }}
            dangerouslySetInnerHTML={{ __html: highlightCode(code, lang) + '\n' }}
          />
          {/* 可编辑的透明层 */}
          <textarea
            value={code}
            onChange={e => setCode(e.target.value)}
            spellCheck={false}
            style={{
              position: "absolute", top: 0, left: 0, right: 0, bottom: 0,
              width: "100%", height: "100%",
              paddingLeft: 60, paddingTop: 12, paddingRight: 16,
              background: "transparent", color: "transparent",
              caretColor: "#D4D4C8",
              border: "none", outline: "none", resize: "none",
              fontFamily: T.mono, fontSize: "0.82rem", lineHeight: "1.7",
              tabSize: 4, zIndex: 2,
            }}
          />
        </div>

        {/* Result Panel */}
        {result && (
          <div style={{
            padding: "12px 16px", background: result === "AC" ? "#1A3A28" : "#3A1A1A",
            borderTop: `1px solid ${result === "AC" ? "#2A5A3A" : "#5A2A2A"}`,
            fontSize: "0.82rem", fontFamily: T.mono,
            color: result === "AC" ? "#4ADE80" : "#F87171",
          }}>
            {result === "AC" ? "✓ 通过 — 运行时间: 4ms，内存: 10.2MB" : "✕ 答案错误 — 第 3/56 个测试用例未通过"}
          </div>
        )}

        {/* Bottom Bar */}
        <div style={{
          display: "flex", justifyContent: "space-between", alignItems: "center",
          padding: "12px 16px", borderTop: "1px solid #2E2E32",
          background: "#1A1A1E",
        }}>
          <div style={{ display: "flex", gap: 8 }}>
            <button onClick={() => setResult(null)} style={{
              padding: "8px 20px", borderRadius: T.radius,
              background: "#2A2A2E", color: "#D0D0C8", border: "1px solid #3A3A3E",
              fontSize: "0.82rem", fontWeight: 500, cursor: "pointer",
              fontFamily: T.font, transition: T.transition,
            }}>
              运行代码
            </button>
            <button onClick={() => setResult(Math.random() > 0.4 ? "AC" : "WA")} style={{
              padding: "8px 24px", borderRadius: T.radius,
              background: T.accent, color: "#FFFFFF", border: "none",
              fontSize: "0.82rem", fontWeight: 600, cursor: "pointer",
              fontFamily: T.font, transition: T.transition,
            }}
            onMouseEnter={e => e.currentTarget.style.background = T.accentDark}
            onMouseLeave={e => e.currentTarget.style.background = T.accent}
            >
              提交
            </button>
          </div>
          <div style={{ fontSize: "0.72rem", color: "#6B6B60", fontFamily: T.mono }}>
            {lang} · UTF-8 · Ln {code.split("\n").length}
          </div>
        </div>
      </div>
    </div>
  );
};

/* ═══════════════════════ PAGE: LEADERBOARD ═══════════════════════ */
const LeaderboardPage = () => {
  const [period, setPeriod] = useState("all");

  return (
    <div style={{ maxWidth: 1200, margin: "0 auto", padding: "40px 32px 64px" }}>
      <div style={{ animation: "fadeUp 0.4s ease both" }}>
        <h1 style={{ fontSize: "1.8rem", fontWeight: 700, letterSpacing: "-0.03em", marginBottom: 6 }}>排行榜</h1>
        <p style={{ fontSize: "0.88rem", color: T.textSecondary, marginBottom: 28 }}>
          基于解题数量和竞赛表现的全球排名。
        </p>
      </div>

      {/* Period Filter */}
      <div style={{ display: "flex", gap: 6, marginBottom: 24, animation: "fadeUp 0.4s ease 0.1s both" }}>
        {[
          { key: "all", label: "全部" },
          { key: "year", label: "今年" },
          { key: "month", label: "本月" },
          { key: "week", label: "本周" },
        ].map(f => (
          <button key={f.key} onClick={() => setPeriod(f.key)} style={{
            padding: "6px 16px", borderRadius: 20,
            border: `1px solid ${period === f.key ? T.accent : T.border}`,
            background: period === f.key ? T.accentLight : "transparent",
            color: period === f.key ? T.accent : T.textSecondary,
            fontSize: "0.78rem", fontWeight: 500, cursor: "pointer",
            transition: T.transition,
          }}>
            {f.label}
          </button>
        ))}
      </div>

      {/* Top 3 Podium */}
      <div style={{
        display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 16,
        marginBottom: 32, animation: "fadeUp 0.4s ease 0.15s both",
      }}>
        {[LEADERBOARD[1], LEADERBOARD[0], LEADERBOARD[2]].map((u, i) => {
          const rank = [2, 1, 3][i];
          const heights = ["180px", "220px", "160px"];
          const medals = ["🥈", "🥇", "🥉"];
          return (
            <div key={u.username} style={{
              display: "flex", flexDirection: "column", alignItems: "center",
              justifyContent: "flex-end", minHeight: heights[i],
            }}>
              <div style={{
                width: 56, height: 56, borderRadius: "50%",
                background: rank === 1 ? T.accent : T.surfaceAlt,
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: "1.2rem", fontWeight: 700,
                color: rank === 1 ? "#fff" : T.text,
                border: rank === 1 ? "none" : `2px solid ${T.border}`,
                marginBottom: 10,
              }}>
                {u.avatar}
              </div>
              <div style={{ fontSize: "1.2rem", marginBottom: 4 }}>{medals[i]}</div>
              <div style={{ fontSize: "0.95rem", fontWeight: 700, marginBottom: 2 }}>{u.username}</div>
              <div style={{ fontSize: "0.78rem", color: T.textSecondary, marginBottom: 4 }}>
                评分: <span style={{ fontWeight: 600, color: T.accent, fontFamily: T.mono }}>{u.rating}</span>
              </div>
              <div style={{ fontSize: "0.72rem", color: T.textTertiary }}>
                {u.solved} 题
              </div>
            </div>
          );
        })}
      </div>

      {/* Full Table */}
      <div style={{
        background: T.surface, border: `1px solid ${T.border}`,
        borderRadius: T.radiusMd, overflow: "hidden",
        animation: "fadeUp 0.4s ease 0.2s both",
      }}>
        <div style={{
          padding: "12px 24px",
          display: "grid", gridTemplateColumns: "60px 48px 1fr 120px 120px 100px",
          alignItems: "center", gap: 12,
          background: T.surfaceAlt, borderBottom: `1px solid ${T.border}`,
          fontSize: "0.7rem", fontWeight: 600, color: T.textTertiary,
          textTransform: "uppercase", letterSpacing: "0.08em",
        }}>
          <span>排名</span>
          <span></span>
          <span>用户</span>
          <span style={{ textAlign: "right" }}>评分</span>
          <span style={{ textAlign: "right" }}>已解决</span>
          <span style={{ textAlign: "right" }}>连续</span>
        </div>
        {LEADERBOARD.map((u, i) => (
          <div key={u.username} style={{
            padding: "16px 24px",
            display: "grid", gridTemplateColumns: "60px 48px 1fr 120px 120px 100px",
            alignItems: "center", gap: 12,
            borderBottom: `1px solid ${T.borderLight}`,
            transition: T.transition, cursor: "pointer",
          }}
          onMouseEnter={e => e.currentTarget.style.background = T.surfaceAlt}
          onMouseLeave={e => e.currentTarget.style.background = "transparent"}
          >
            <span style={{
              fontSize: "0.9rem", fontWeight: 700, fontFamily: T.mono,
              color: i < 3 ? T.accent : T.textSecondary,
            }}>
              #{u.rank}
            </span>
            <div style={{
              width: 36, height: 36, borderRadius: "50%",
              background: i < 3 ? T.accentLight : T.surfaceAlt,
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: "0.82rem", fontWeight: 600,
              color: i < 3 ? T.accent : T.text,
            }}>
              {u.avatar}
            </div>
            <div>
              <div style={{ fontSize: "0.88rem", fontWeight: 600 }}>{u.username}</div>
              <div style={{ fontSize: "0.72rem", color: T.textTertiary }}>{u.country}</div>
            </div>
            <div style={{ textAlign: "right" }}>
              <span style={{
                fontFamily: T.mono, fontSize: "0.88rem", fontWeight: 700,
                color: i < 3 ? T.accent : T.text,
              }}>
                {u.rating}
              </span>
            </div>
            <div style={{ textAlign: "right", fontFamily: T.mono, fontSize: "0.82rem", color: T.textSecondary }}>
              {u.solved}
            </div>
            <div style={{
              textAlign: "right", fontSize: "0.78rem", color: T.textSecondary,
              display: "flex", alignItems: "center", justifyContent: "flex-end", gap: 4,
            }}>
              <span style={{ color: u.streak >= 200 ? T.success : T.textSecondary }}>🔥</span>
              {u.streak}天
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

/* ═══════════════════════ PAGE: PROFILE ═══════════════════════ */
const ProfilePage = () => {
  const user = {
    name: "Alex Chen",
    username: "@alexchen",
    rating: 1847,
    rank: 4521,
    totalSolved: 324,
    easy: 142, medium: 138, hard: 44,
    streak: 47,
    joined: "2024-03",
    contests: 38,
  };

  // Generate activity heatmap data (52 weeks × 7 days)
  const heatmapData = useMemo(() => {
    const data = [];
    for (let w = 0; w < 52; w++) {
      for (let d = 0; d < 7; d++) {
        const intensity = Math.random();
        let level = 0;
        if (intensity > 0.85) level = 4;
        else if (intensity > 0.7) level = 3;
        else if (intensity > 0.5) level = 2;
        else if (intensity > 0.3) level = 1;
        data.push({ week: w, day: d, level });
      }
    }
    return data;
  }, []);

  const heatColors = ["#F0F0EA", "#D1E7DD", "#86CFAC", "#3DA873", "#1A7A4B"];

  return (
    <div style={{ maxWidth: 1200, margin: "0 auto", padding: "40px 32px 64px" }}>
      {/* Profile Header */}
      <div style={{
        display: "grid", gridTemplateColumns: "auto 1fr auto",
        gap: 24, alignItems: "center", marginBottom: 40,
        animation: "fadeUp 0.4s ease both",
      }}>
        <div style={{
          width: 80, height: 80, borderRadius: "50%", background: T.accent,
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: "1.8rem", fontWeight: 700, color: "#fff",
        }}>A</div>
        <div>
          <h1 style={{ fontSize: "1.5rem", fontWeight: 700, letterSpacing: "-0.02em" }}>{user.name}</h1>
          <div style={{ fontSize: "0.85rem", color: T.textSecondary, marginTop: 2 }}>{user.username}</div>
          <div style={{ display: "flex", gap: 16, marginTop: 10, fontSize: "0.78rem", color: T.textTertiary }}>
            <span>加入于 {user.joined}</span>
            <span>{user.contests} 次竞赛</span>
            <span>🔥 {user.streak} 天连续打卡</span>
          </div>
        </div>
        <div style={{ textAlign: "right" }}>
          <div style={{
            fontSize: "2.2rem", fontWeight: 700, color: T.accent,
            fontFamily: T.mono, letterSpacing: "-0.03em",
          }}>{user.rating}</div>
          <div style={{ fontSize: "0.75rem", color: T.textTertiary }}>
            评分 · 排名 #{user.rank}
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div style={{
        display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16,
        marginBottom: 32, animation: "fadeUp 0.4s ease 0.1s both",
      }}>
        <StatCard label="总解决数" value={user.totalSolved} sub={`共 ${PROBLEMS.length * 100} 道`} />
        <StatCard label="简单" value={user.easy} sub={<span style={{ color: T.success }}>●</span>} delay={0.05} />
        <StatCard label="中等" value={user.medium} sub={<span style={{ color: T.warning }}>●</span>} delay={0.1} />
        <StatCard label="困难" value={user.hard} sub={<span style={{ color: T.danger }}>●</span>} delay={0.15} />
      </div>

      {/* Solve Progress */}
      <div style={{
        background: T.surface, border: `1px solid ${T.border}`,
        borderRadius: T.radiusMd, padding: "24px", marginBottom: 32,
        animation: "fadeUp 0.4s ease 0.15s both",
      }}>
        <h3 style={{ fontSize: "0.85rem", fontWeight: 600, marginBottom: 18 }}>解题进度</h3>
        <div style={{ display: "flex", gap: 24 }}>
          {[
            { label: "简单", solved: user.easy, total: 600, color: T.success },
            { label: "中等", solved: user.medium, total: 1100, color: T.warning },
            { label: "困难", solved: user.hard, total: 348, color: T.danger },
          ].map(d => (
            <div key={d.label} style={{ flex: 1 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                <span style={{ fontSize: "0.78rem", fontWeight: 500 }}>{d.label}</span>
                <span style={{ fontSize: "0.78rem", fontFamily: T.mono, color: T.textSecondary }}>
                  {d.solved}/{d.total}
                </span>
              </div>
              <div style={{ height: 6, background: T.surfaceAlt, borderRadius: 3, overflow: "hidden" }}>
                <div style={{
                  height: "100%", width: `${(d.solved / d.total) * 100}%`,
                  background: d.color, borderRadius: 3,
                  transition: "width 1s cubic-bezier(0.4, 0, 0.2, 1)",
                }} />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Activity + Recent Submissions */}
      <div style={{
        display: "grid", gridTemplateColumns: "1fr 380px", gap: 24,
        animation: "fadeUp 0.4s ease 0.2s both",
      }}>
        {/* Activity Heatmap */}
        <div style={{
          background: T.surface, border: `1px solid ${T.border}`,
          borderRadius: T.radiusMd, padding: "24px",
        }}>
          <div style={{
            display: "flex", justifyContent: "space-between", alignItems: "baseline",
            marginBottom: 18,
          }}>
            <h3 style={{ fontSize: "0.85rem", fontWeight: 600 }}>活跃度</h3>
            <span style={{ fontSize: "0.75rem", color: T.textTertiary }}>
              {heatmapData.filter(d => d.level > 0).length} 过去一年活跃天数
            </span>
          </div>
          <div style={{
            display: "flex", gap: 3, overflowX: "auto", paddingBottom: 8,
          }}>
            {Array.from({ length: 52 }, (_, w) => (
              <div key={w} style={{ display: "flex", flexDirection: "column", gap: 3 }}>
                {Array.from({ length: 7 }, (_, d) => {
                  const cell = heatmapData.find(c => c.week === w && c.day === d);
                  return (
                    <div key={d} style={{
                      width: 11, height: 11, borderRadius: 2,
                      background: heatColors[cell?.level || 0],
                      transition: T.transition,
                    }}
                    title={`Week ${w + 1}, Day ${d + 1}: ${cell?.level || 0} submissions`}
                    />
                  );
                })}
              </div>
            ))}
          </div>
          <div style={{ display: "flex", gap: 4, alignItems: "center", marginTop: 12 }}>
            <span style={{ fontSize: "0.68rem", color: T.textTertiary, marginRight: 4 }}>少</span>
            {heatColors.map((c, i) => (
              <div key={i} style={{ width: 11, height: 11, borderRadius: 2, background: c }} />
            ))}
            <span style={{ fontSize: "0.68rem", color: T.textTertiary, marginLeft: 4 }}>多</span>
          </div>
        </div>

        {/* Recent Submissions */}
        <div style={{
          background: T.surface, border: `1px solid ${T.border}`,
          borderRadius: T.radiusMd, padding: "24px",
        }}>
          <h3 style={{ fontSize: "0.85rem", fontWeight: 600, marginBottom: 18 }}>最近提交</h3>
          {SUBMISSIONS.map((s, i) => (
            <div key={s.id} style={{
              padding: "12px 0",
              borderBottom: i < SUBMISSIONS.length - 1 ? `1px solid ${T.borderLight}` : "none",
            }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                <span style={{ fontSize: "0.85rem", fontWeight: 500 }}>{s.problem}</span>
                <StatusBadge status={s.status} />
              </div>
              <div style={{ display: "flex", gap: 12, fontSize: "0.72rem", color: T.textTertiary }}>
                <span>{s.lang}</span>
                {s.runtime !== "—" && <span>{s.runtime}</span>}
                <span>{s.time}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

/* ═══════════════════════ ADMIN: LOGIN ═══════════════════════ */
const ADMIN_CREDS = { username: "admin", password: "admin123" };

const AdminLogin = ({ onLogin, onBack }) => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [shaking, setShaking] = useState(false);

  const handleSubmit = e => {
    e.preventDefault();
    if (username === ADMIN_CREDS.username && password === ADMIN_CREDS.password) {
      onLogin();
    } else {
      setError("用户名或密码错误");
      setShaking(true);
      setTimeout(() => setShaking(false), 500);
    }
  };

  const inputStyle = focused => ({
    width: "100%", padding: "11px 14px",
    border: `1px solid ${focused ? T.accent : error ? T.danger : T.border}`,
    borderRadius: T.radius, background: T.surface,
    fontSize: "0.88rem", color: T.text, outline: "none",
    fontFamily: T.font, transition: T.transition,
    boxShadow: focused ? `0 0 0 3px ${T.accentLight}` : "none",
  });

  return (
    <div style={{
      minHeight: "100vh", background: "#0F0F0E",
      display: "flex", alignItems: "center", justifyContent: "center",
      fontFamily: T.font,
    }}>
      <style>{`
        @keyframes shake {
          0%,100% { transform:translateX(0); }
          20% { transform:translateX(-8px); }
          40% { transform:translateX(8px); }
          60% { transform:translateX(-5px); }
          80% { transform:translateX(5px); }
        }
        .admin-shake { animation: shake 0.45s cubic-bezier(.36,.07,.19,.97) both; }
      `}</style>

      {/* Back button */}
      <button onClick={onBack} style={{
        position: "fixed", top: 24, left: 24,
        background: "none", border: "1px solid #2A2A28",
        borderRadius: T.radius, padding: "6px 14px",
        color: "#6B6B60", fontSize: "0.78rem", cursor: "pointer",
        transition: T.transition, fontFamily: T.font,
      }}
        onMouseEnter={e => { e.target.style.borderColor = "#4A4A48"; e.target.style.color = "#E8E8E0"; }}
        onMouseLeave={e => { e.target.style.borderColor = "#2A2A28"; e.target.style.color = "#6B6B60"; }}
      >← 返回前台</button>

      <div className={shaking ? "admin-shake" : ""} style={{
        width: 400, animation: "fadeUp 0.4s ease both",
      }}>
        {/* Logo */}
        <div style={{ textAlign: "center", marginBottom: 40 }}>
          <div style={{
            width: 48, height: 48, borderRadius: "8px",
            background: T.accent, margin: "0 auto 16px",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: "1rem", fontWeight: 700, color: "#fff",
          }}>OJ</div>
          <h1 style={{ fontSize: "1.4rem", fontWeight: 700, color: "#E8E8E0", letterSpacing: "-0.02em", marginBottom: 6 }}>
            后台管理系统
          </h1>
          <p style={{ fontSize: "0.82rem", color: "#6B6B60" }}>JudgeX Admin Console</p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} style={{
          background: "#1A1A18", border: "1px solid #2A2A28",
          borderRadius: T.radiusMd, padding: 32,
        }}>
          <div style={{ marginBottom: 20 }}>
            <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 600, color: "#9B9B90", marginBottom: 8, letterSpacing: "0.06em", textTransform: "uppercase" }}>用户名</label>
            <input
              value={username}
              onChange={e => { setUsername(e.target.value); setError(""); }}
              placeholder="输入管理员用户名"
              autoComplete="username"
              style={inputStyle(false)}
              onFocus={e => Object.assign(e.target.style, { borderColor: T.accent, boxShadow: `0 0 0 3px ${T.accentLight}` })}
              onBlur={e => Object.assign(e.target.style, { borderColor: error ? T.danger : T.border, boxShadow: "none" })}
            />
          </div>
          <div style={{ marginBottom: 24 }}>
            <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 600, color: "#9B9B90", marginBottom: 8, letterSpacing: "0.06em", textTransform: "uppercase" }}>密码</label>
            <div style={{ position: "relative" }}>
              <input
                type={showPw ? "text" : "password"}
                value={password}
                onChange={e => { setPassword(e.target.value); setError(""); }}
                placeholder="输入密码"
                autoComplete="current-password"
                style={{ ...inputStyle(false), paddingRight: 48 }}
                onFocus={e => Object.assign(e.target.style, { borderColor: T.accent, boxShadow: `0 0 0 3px ${T.accentLight}` })}
                onBlur={e => Object.assign(e.target.style, { borderColor: error ? T.danger : T.border, boxShadow: "none" })}
              />
              <button type="button" onClick={() => setShowPw(v => !v)} style={{
                position: "absolute", right: 14, top: "50%", transform: "translateY(-50%)",
                background: "none", border: "none", cursor: "pointer",
                fontSize: "0.78rem", color: T.textTertiary, padding: 0,
              }}>{showPw ? "隐藏" : "显示"}</button>
            </div>
          </div>

          {error && (
            <div style={{
              padding: "10px 14px", borderRadius: T.radius,
              background: T.dangerBg, marginBottom: 20,
              fontSize: "0.82rem", color: T.danger, fontWeight: 500,
            }}>{error}</div>
          )}

          <button type="submit" style={{
            width: "100%", padding: "12px",
            background: T.accent, color: "#fff",
            border: "none", borderRadius: T.radius,
            fontSize: "0.88rem", fontWeight: 600, cursor: "pointer",
            transition: T.transition, fontFamily: T.font, letterSpacing: "0.01em",
          }}
            onMouseEnter={e => e.target.style.background = T.accentDark}
            onMouseLeave={e => e.target.style.background = T.accent}
          >登录后台</button>

          {/* Demo hint */}
          <div style={{ marginTop: 20, padding: "12px 14px", background: "#0F0F0E", borderRadius: T.radius, border: "1px solid #2A2A28" }}>
            <p style={{ fontSize: "0.72rem", color: "#4A4A48", marginBottom: 4, fontWeight: 600, letterSpacing: "0.05em", textTransform: "uppercase" }}>演示账号</p>
            <p style={{ fontSize: "0.78rem", color: "#6B6B60", fontFamily: T.mono }}>admin / admin123</p>
          </div>
        </form>
      </div>
    </div>
  );
};

/* ═══════════════════════ ADMIN: PANEL ═══════════════════════ */
const DIFFICULTY_OPTIONS = ["Easy", "Medium", "Hard"];
const DIFF_LABEL = { Easy: "简单", Medium: "中等", Hard: "困难" };
const ALL_TAGS_LIST = ["数组","哈希表","链表","数学","字符串","滑动窗口","二分搜索","分治","动态规划","双指针","排序","回溯","递归","栈","队列","堆","图","树","字典树","贪心","位运算"];

const EMPTY_FORM = { title: "", difficulty: "Easy", tags: [], acceptance: "", description: "", solved: false };

const AdminPanel = ({ onLogout }) => {
  const [tab, setTab] = useState("dashboard");
  const [problems, setProblems] = useState([...PROBLEMS]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [toast, setToast] = useState(null);
  const [searchQ, setSearchQ] = useState("");
  const [diffFilter, setDiffFilter] = useState("All");

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const nextId = () => Math.max(...problems.map(p => p.id)) + 1;

  const handleSave = () => {
    if (!form.title.trim()) { showToast("标题不能为空", "error"); return; }
    if (!form.acceptance || isNaN(Number(form.acceptance))) { showToast("通过率格式错误", "error"); return; }
    if (editingId !== null) {
      setProblems(ps => ps.map(p => p.id === editingId ? { ...p, ...form, acceptance: Number(form.acceptance) } : p));
      showToast("题目已更新");
    } else {
      setProblems(ps => [...ps, { ...form, id: nextId(), acceptance: Number(form.acceptance) }]);
      showToast("题目已添加");
    }
    setForm(EMPTY_FORM);
    setEditingId(null);
    setTab("problems");
  };

  const handleEdit = p => {
    setForm({ title: p.title, difficulty: p.difficulty, tags: [...p.tags], acceptance: String(p.acceptance), description: p.description || "", solved: p.solved });
    setEditingId(p.id);
    setTab("form");
  };

  const handleDelete = id => {
    setProblems(ps => ps.filter(p => p.id !== id));
    setDeleteConfirm(null);
    showToast("题目已删除", "warning");
  };

  const toggleTag = tag => {
    setForm(f => ({
      ...f,
      tags: f.tags.includes(tag) ? f.tags.filter(t => t !== tag) : [...f.tags, tag],
    }));
  };

  const filteredProblems = problems.filter(p => {
    if (diffFilter !== "All" && p.difficulty !== diffFilter) return false;
    if (searchQ && !p.title.toLowerCase().includes(searchQ.toLowerCase())) return false;
    return true;
  });

  // Sidebar styles
  const sidebarBg = "#141413";
  const sidebarBorder = "#232321";
  const sidebarText = "#9B9B90";
  const sidebarActive = "#E8E8E0";

  const navItems = [
    { key: "dashboard", icon: "▦", label: "概览" },
    { key: "problems", icon: "≡", label: "题目管理" },
    { key: "form", icon: "+", label: "添加题目" },
  ];

  const inputCls = {
    width: "100%", padding: "10px 14px",
    border: `1px solid ${T.border}`, borderRadius: T.radius,
    background: T.surface, fontSize: "0.85rem",
    color: T.text, outline: "none", fontFamily: T.font,
    transition: T.transition,
  };

  // Stats
  const stats = [
    { label: "总题目数", value: problems.length, color: T.accent },
    { label: "简单", value: problems.filter(p => p.difficulty === "Easy").length, color: T.success },
    { label: "中等", value: problems.filter(p => p.difficulty === "Medium").length, color: T.warning },
    { label: "困难", value: problems.filter(p => p.difficulty === "Hard").length, color: T.danger },
    { label: "已解决", value: problems.filter(p => p.solved).length, color: T.purple },
  ];

  return (
    <div style={{ display: "flex", height: "100vh", fontFamily: T.font, overflow: "hidden" }}>

      {/* Toast */}
      {toast && (
        <div style={{
          position: "fixed", top: 24, right: 24, zIndex: 9999,
          padding: "12px 20px", borderRadius: T.radius,
          background: toast.type === "success" ? T.success : toast.type === "warning" ? T.warning : T.danger,
          color: "#fff", fontSize: "0.82rem", fontWeight: 600,
          boxShadow: "0 8px 24px rgba(0,0,0,0.15)",
          animation: "fadeUp 0.3s ease both",
        }}>{toast.msg}</div>
      )}

      {/* Sidebar */}
      <aside style={{
        width: 220, background: sidebarBg,
        borderRight: `1px solid ${sidebarBorder}`,
        display: "flex", flexDirection: "column",
        flexShrink: 0, overflow: "hidden",
      }}>
        {/* Logo */}
        <div style={{ padding: "20px 20px 16px", borderBottom: `1px solid ${sidebarBorder}` }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{
              width: 28, height: 28, borderRadius: T.radius,
              background: T.accent, display: "flex", alignItems: "center",
              justifyContent: "center", fontSize: "0.7rem", fontWeight: 700, color: "#fff",
            }}>OJ</div>
            <div>
              <div style={{ fontSize: "0.88rem", fontWeight: 700, color: sidebarActive, letterSpacing: "-0.02em" }}>JudgeX</div>
              <div style={{ fontSize: "0.65rem", color: "#4A4A48", letterSpacing: "0.08em", textTransform: "uppercase" }}>Admin Console</div>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav style={{ flex: 1, padding: "12px 10px" }}>
          {navItems.map(item => (
            <button key={item.key}
              onClick={() => { setTab(item.key); if (item.key === "form" && editingId !== null) { setForm(EMPTY_FORM); setEditingId(null); } }}
              style={{
                width: "100%", padding: "9px 12px",
                display: "flex", alignItems: "center", gap: 10,
                background: tab === item.key ? "#232321" : "transparent",
                border: "none", borderRadius: T.radius,
                color: tab === item.key ? sidebarActive : sidebarText,
                fontSize: "0.82rem", fontWeight: tab === item.key ? 600 : 400,
                cursor: "pointer", transition: T.transition,
                textAlign: "left", marginBottom: 2,
              }}
              onMouseEnter={e => { if (tab !== item.key) e.currentTarget.style.background = "#1C1C1A"; }}
              onMouseLeave={e => { if (tab !== item.key) e.currentTarget.style.background = "transparent"; }}
            >
              <span style={{ fontSize: "0.9rem", opacity: 0.7, fontFamily: "monospace" }}>{item.icon}</span>
              {item.label}
              {item.key === "problems" && (
                <span style={{
                  marginLeft: "auto", fontSize: "0.68rem", fontFamily: T.mono,
                  background: "#232321", color: "#6B6B60",
                  padding: "1px 7px", borderRadius: 10,
                }}>{problems.length}</span>
              )}
            </button>
          ))}
        </nav>

        {/* Logout */}
        <div style={{ padding: "12px 10px", borderTop: `1px solid ${sidebarBorder}` }}>
          <button onClick={onLogout} style={{
            width: "100%", padding: "9px 12px",
            display: "flex", alignItems: "center", gap: 10,
            background: "transparent", border: "none", borderRadius: T.radius,
            color: "#5A5A58", fontSize: "0.82rem", cursor: "pointer",
            transition: T.transition, textAlign: "left", fontFamily: T.font,
          }}
            onMouseEnter={e => { e.currentTarget.style.background = "#1C1C1A"; e.currentTarget.style.color = T.danger; }}
            onMouseLeave={e => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = "#5A5A58"; }}
          >
            <span style={{ fontSize: "0.9rem", opacity: 0.7 }}>⏻</span>
            退出登录
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main style={{ flex: 1, overflow: "auto", background: T.bg }}>

        {/* Top bar */}
        <div style={{
          position: "sticky", top: 0, zIndex: 10,
          background: "rgba(250,250,248,0.9)", backdropFilter: "blur(12px)",
          borderBottom: `1px solid ${T.border}`,
          padding: "0 32px", height: 56,
          display: "flex", alignItems: "center", justifyContent: "space-between",
        }}>
          <div>
            <span style={{ fontSize: "0.75rem", color: T.textTertiary, letterSpacing: "0.06em", textTransform: "uppercase" }}>后台管理 /</span>
            <span style={{ fontSize: "0.82rem", fontWeight: 600, color: T.text, marginLeft: 8 }}>
              {{ dashboard: "概览", problems: "题目管理", form: editingId ? "编辑题目" : "添加题目" }[tab]}
            </span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span style={{
              padding: "3px 10px", borderRadius: 20,
              background: "#E8F5EE", color: T.success,
              fontSize: "0.72rem", fontWeight: 600,
            }}>● 管理员在线</span>
          </div>
        </div>

        <div style={{ padding: "32px" }}>

          {/* ── Dashboard ── */}
          {tab === "dashboard" && (
            <div style={{ animation: "fadeUp 0.35s ease both" }}>
              <h2 style={{ fontSize: "1.3rem", fontWeight: 700, letterSpacing: "-0.02em", marginBottom: 6 }}>系统概览</h2>
              <p style={{ fontSize: "0.82rem", color: T.textSecondary, marginBottom: 28 }}>题目数据库实时统计</p>

              {/* Stats grid */}
              <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 16, marginBottom: 32 }}>
                {stats.map(s => (
                  <div key={s.label} style={{
                    background: T.surface, border: `1px solid ${T.border}`,
                    borderRadius: T.radiusMd, padding: "20px 24px",
                  }}>
                    <div style={{ fontSize: "2rem", fontWeight: 700, letterSpacing: "-0.03em", color: s.color, marginBottom: 4, fontFamily: T.mono }}>{s.value}</div>
                    <div style={{ fontSize: "0.78rem", color: T.textSecondary }}>{s.label}</div>
                  </div>
                ))}
              </div>

              {/* Quick actions */}
              <h3 style={{ fontSize: "0.85rem", fontWeight: 600, marginBottom: 16, color: T.textSecondary, letterSpacing: "0.05em", textTransform: "uppercase" }}>快捷操作</h3>
              <div style={{ display: "flex", gap: 12 }}>
                <button onClick={() => setTab("form")} style={{
                  padding: "10px 20px", background: T.accent, color: "#fff",
                  border: "none", borderRadius: T.radius, fontSize: "0.85rem",
                  fontWeight: 600, cursor: "pointer", transition: T.transition, fontFamily: T.font,
                }}
                  onMouseEnter={e => e.target.style.background = T.accentDark}
                  onMouseLeave={e => e.target.style.background = T.accent}
                >+ 添加新题目</button>
                <button onClick={() => setTab("problems")} style={{
                  padding: "10px 20px", background: "transparent",
                  border: `1px solid ${T.border}`, borderRadius: T.radius,
                  fontSize: "0.85rem", color: T.textSecondary,
                  cursor: "pointer", transition: T.transition, fontFamily: T.font,
                }}
                  onMouseEnter={e => { e.target.style.borderColor = T.text; e.target.style.color = T.text; }}
                  onMouseLeave={e => { e.target.style.borderColor = T.border; e.target.style.color = T.textSecondary; }}
                >管理题目库</button>
              </div>

              {/* Difficulty distribution bar */}
              <div style={{ marginTop: 32, background: T.surface, border: `1px solid ${T.border}`, borderRadius: T.radiusMd, padding: 24 }}>
                <h3 style={{ fontSize: "0.85rem", fontWeight: 600, marginBottom: 16 }}>难度分布</h3>
                <div style={{ display: "flex", gap: 2, height: 8, borderRadius: 4, overflow: "hidden", marginBottom: 12 }}>
                  {["Easy", "Medium", "Hard"].map(d => {
                    const cnt = problems.filter(p => p.difficulty === d).length;
                    const colors = { Easy: T.success, Medium: T.warning, Hard: T.danger };
                    return <div key={d} style={{ flex: cnt, background: colors[d], transition: "flex 0.5s ease" }} />;
                  })}
                </div>
                <div style={{ display: "flex", gap: 24 }}>
                  {["Easy", "Medium", "Hard"].map(d => {
                    const cnt = problems.filter(p => p.difficulty === d).length;
                    const pct = ((cnt / problems.length) * 100).toFixed(0);
                    const colors = { Easy: T.success, Medium: T.warning, Hard: T.danger };
                    return (
                      <div key={d} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <span style={{ width: 8, height: 8, borderRadius: "50%", background: colors[d], display: "inline-block" }} />
                        <span style={{ fontSize: "0.78rem", color: T.textSecondary }}>{DIFF_LABEL[d]}</span>
                        <span style={{ fontSize: "0.78rem", fontFamily: T.mono, color: T.textTertiary }}>{cnt} ({pct}%)</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* ── Problem List ── */}
          {tab === "problems" && (
            <div style={{ animation: "fadeUp 0.35s ease both" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 24 }}>
                <div>
                  <h2 style={{ fontSize: "1.3rem", fontWeight: 700, letterSpacing: "-0.02em", marginBottom: 4 }}>题目管理</h2>
                  <p style={{ fontSize: "0.82rem", color: T.textSecondary }}>共 {problems.length} 道题目</p>
                </div>
                <button onClick={() => { setForm(EMPTY_FORM); setEditingId(null); setTab("form"); }} style={{
                  padding: "9px 18px", background: T.accent, color: "#fff",
                  border: "none", borderRadius: T.radius, fontSize: "0.82rem",
                  fontWeight: 600, cursor: "pointer", transition: T.transition, fontFamily: T.font,
                }}
                  onMouseEnter={e => e.target.style.background = T.accentDark}
                  onMouseLeave={e => e.target.style.background = T.accent}
                >+ 添加题目</button>
              </div>

              {/* Filters */}
              <div style={{ display: "flex", gap: 10, marginBottom: 20 }}>
                <input
                  value={searchQ} onChange={e => setSearchQ(e.target.value)}
                  placeholder="搜索题目标题..."
                  style={{ ...inputCls, width: 240 }}
                  onFocus={e => e.target.style.borderColor = T.accent}
                  onBlur={e => e.target.style.borderColor = T.border}
                />
                <div style={{ display: "flex", gap: 6 }}>
                  {["All", "Easy", "Medium", "Hard"].map(d => (
                    <button key={d} onClick={() => setDiffFilter(d)} style={{
                      padding: "8px 14px", borderRadius: T.radius,
                      border: `1px solid ${diffFilter === d ? T.accent : T.border}`,
                      background: diffFilter === d ? T.accentLight : "transparent",
                      color: diffFilter === d ? T.accent : T.textSecondary,
                      fontSize: "0.78rem", fontWeight: 500, cursor: "pointer",
                      transition: T.transition, fontFamily: T.font,
                    }}>{d === "All" ? "全部" : DIFF_LABEL[d]}</button>
                  ))}
                </div>
              </div>

              {/* Table */}
              <div style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: T.radiusMd, overflow: "hidden" }}>
                {/* Header */}
                <div style={{
                  display: "grid", gridTemplateColumns: "56px 1fr 100px 80px 60px 100px",
                  padding: "10px 20px", gap: 12,
                  background: T.surfaceAlt, borderBottom: `1px solid ${T.border}`,
                  fontSize: "0.68rem", fontWeight: 600, color: T.textTertiary,
                  textTransform: "uppercase", letterSpacing: "0.08em",
                }}>
                  <span>#</span>
                  <span>标题</span>
                  <span>难度</span>
                  <span style={{ textAlign: "right" }}>通过率</span>
                  <span style={{ textAlign: "center" }}>状态</span>
                  <span style={{ textAlign: "right" }}>操作</span>
                </div>

                {filteredProblems.length === 0 && (
                  <div style={{ padding: 48, textAlign: "center", color: T.textTertiary, fontSize: "0.85rem" }}>暂无匹配题目</div>
                )}

                {filteredProblems.map((p, i) => (
                  <div key={p.id} style={{
                    display: "grid", gridTemplateColumns: "56px 1fr 100px 80px 60px 100px",
                    padding: "13px 20px", gap: 12,
                    borderBottom: i < filteredProblems.length - 1 ? `1px solid ${T.borderLight}` : "none",
                    alignItems: "center", transition: T.transition,
                  }}
                    onMouseEnter={e => e.currentTarget.style.background = T.surfaceAlt}
                    onMouseLeave={e => e.currentTarget.style.background = "transparent"}
                  >
                    <span style={{ fontSize: "0.75rem", color: T.textTertiary, fontFamily: T.mono }}>{p.id}</span>
                    <div>
                      <div style={{ fontSize: "0.85rem", fontWeight: 500, marginBottom: 3 }}>{p.title}</div>
                      <div style={{ display: "flex", gap: 4 }}>
                        {p.tags.map(t => (
                          <span key={t} style={{ fontSize: "0.62rem", color: T.textTertiary, padding: "1px 6px", background: T.surfaceAlt, borderRadius: 8 }}>{t}</span>
                        ))}
                      </div>
                    </div>
                    <DifficultyBadge level={p.difficulty} />
                    <span style={{ textAlign: "right", fontSize: "0.78rem", color: T.textSecondary, fontFamily: T.mono }}>{p.acceptance}%</span>
                    <span style={{ textAlign: "center", fontSize: "0.8rem", color: p.solved ? T.success : T.textTertiary }}>
                      {p.solved ? "✓" : "—"}
                    </span>
                    <div style={{ display: "flex", gap: 6, justifyContent: "flex-end" }}>
                      <button onClick={() => handleEdit(p)} style={{
                        padding: "5px 12px", fontSize: "0.72rem", fontWeight: 500,
                        border: `1px solid ${T.border}`, borderRadius: T.radius,
                        background: "transparent", color: T.textSecondary,
                        cursor: "pointer", transition: T.transition, fontFamily: T.font,
                      }}
                        onMouseEnter={e => { e.target.style.borderColor = T.accent; e.target.style.color = T.accent; }}
                        onMouseLeave={e => { e.target.style.borderColor = T.border; e.target.style.color = T.textSecondary; }}
                      >编辑</button>
                      <button onClick={() => setDeleteConfirm(p.id)} style={{
                        padding: "5px 12px", fontSize: "0.72rem", fontWeight: 500,
                        border: `1px solid transparent`, borderRadius: T.radius,
                        background: "transparent", color: T.danger,
                        cursor: "pointer", transition: T.transition, fontFamily: T.font,
                      }}
                        onMouseEnter={e => { e.target.style.background = T.dangerBg; e.target.style.borderColor = T.danger; }}
                        onMouseLeave={e => { e.target.style.background = "transparent"; e.target.style.borderColor = "transparent"; }}
                      >删除</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ── Add / Edit Form ── */}
          {tab === "form" && (
            <div style={{ animation: "fadeUp 0.35s ease both", maxWidth: 680 }}>
              <div style={{ marginBottom: 28 }}>
                <h2 style={{ fontSize: "1.3rem", fontWeight: 700, letterSpacing: "-0.02em", marginBottom: 4 }}>
                  {editingId !== null ? `编辑题目 #${editingId}` : "添加新题目"}
                </h2>
                <p style={{ fontSize: "0.82rem", color: T.textSecondary }}>填写题目信息并保存到题目库</p>
              </div>

              <div style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: T.radiusMd, padding: 28 }}>
                {/* Title */}
                <div style={{ marginBottom: 20 }}>
                  <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 600, color: T.textSecondary, marginBottom: 8, letterSpacing: "0.04em" }}>题目标题 *</label>
                  <input
                    value={form.title}
                    onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                    placeholder="例：两数之和"
                    style={inputCls}
                    onFocus={e => { e.target.style.borderColor = T.accent; e.target.style.boxShadow = `0 0 0 3px ${T.accentLight}`; }}
                    onBlur={e => { e.target.style.borderColor = T.border; e.target.style.boxShadow = "none"; }}
                  />
                </div>

                {/* Difficulty + Acceptance in a row */}
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 20 }}>
                  <div>
                    <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 600, color: T.textSecondary, marginBottom: 8, letterSpacing: "0.04em" }}>难度</label>
                    <div style={{ display: "flex", gap: 8 }}>
                      {DIFFICULTY_OPTIONS.map(d => {
                        const colors = { Easy: T.success, Medium: T.warning, Hard: T.danger };
                        const bgs = { Easy: T.successBg, Medium: T.warningBg, Hard: T.dangerBg };
                        const active = form.difficulty === d;
                        return (
                          <button key={d} type="button" onClick={() => setForm(f => ({ ...f, difficulty: d }))} style={{
                            padding: "8px 14px", borderRadius: T.radius,
                            border: `1px solid ${active ? colors[d] : T.border}`,
                            background: active ? bgs[d] : "transparent",
                            color: active ? colors[d] : T.textSecondary,
                            fontSize: "0.78rem", fontWeight: active ? 600 : 400,
                            cursor: "pointer", transition: T.transition, fontFamily: T.font,
                          }}>{DIFF_LABEL[d]}</button>
                        );
                      })}
                    </div>
                  </div>
                  <div>
                    <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 600, color: T.textSecondary, marginBottom: 8, letterSpacing: "0.04em" }}>通过率 (%)</label>
                    <input
                      type="number" min="0" max="100" step="0.1"
                      value={form.acceptance}
                      onChange={e => setForm(f => ({ ...f, acceptance: e.target.value }))}
                      placeholder="例：49.2"
                      style={inputCls}
                      onFocus={e => { e.target.style.borderColor = T.accent; e.target.style.boxShadow = `0 0 0 3px ${T.accentLight}`; }}
                      onBlur={e => { e.target.style.borderColor = T.border; e.target.style.boxShadow = "none"; }}
                    />
                  </div>
                </div>

                {/* Tags */}
                <div style={{ marginBottom: 20 }}>
                  <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 600, color: T.textSecondary, marginBottom: 8, letterSpacing: "0.04em" }}>
                    标签 <span style={{ fontWeight: 400, color: T.textTertiary }}>（已选 {form.tags.length} 个）</span>
                  </label>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                    {ALL_TAGS_LIST.map(tag => {
                      const active = form.tags.includes(tag);
                      return (
                        <button key={tag} type="button" onClick={() => toggleTag(tag)} style={{
                          padding: "5px 12px", borderRadius: 20,
                          border: `1px solid ${active ? T.accent : T.border}`,
                          background: active ? T.accentLight : "transparent",
                          color: active ? T.accent : T.textSecondary,
                          fontSize: "0.75rem", fontWeight: active ? 600 : 400,
                          cursor: "pointer", transition: T.transition, fontFamily: T.font,
                        }}>{tag}</button>
                      );
                    })}
                  </div>
                </div>

                {/* Description */}
                <div style={{ marginBottom: 20 }}>
                  <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 600, color: T.textSecondary, marginBottom: 8, letterSpacing: "0.04em" }}>题目描述</label>
                  <textarea
                    value={form.description}
                    onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                    placeholder="用 Markdown 编写题目描述..."
                    rows={6}
                    style={{
                      ...inputCls, resize: "vertical", lineHeight: 1.7,
                      fontFamily: T.mono, fontSize: "0.82rem",
                    }}
                    onFocus={e => { e.target.style.borderColor = T.accent; e.target.style.boxShadow = `0 0 0 3px ${T.accentLight}`; }}
                    onBlur={e => { e.target.style.borderColor = T.border; e.target.style.boxShadow = "none"; }}
                  />
                </div>

                {/* Solved toggle */}
                <div style={{ marginBottom: 28, display: "flex", alignItems: "center", gap: 12 }}>
                  <button type="button" onClick={() => setForm(f => ({ ...f, solved: !f.solved }))} style={{
                    width: 40, height: 22, borderRadius: 11,
                    background: form.solved ? T.success : T.border,
                    border: "none", cursor: "pointer", position: "relative",
                    transition: T.transition,
                  }}>
                    <span style={{
                      position: "absolute", top: 2, left: form.solved ? 20 : 2,
                      width: 18, height: 18, borderRadius: "50%",
                      background: "#fff", transition: T.transition,
                      boxShadow: "0 1px 3px rgba(0,0,0,0.2)",
                    }} />
                  </button>
                  <span style={{ fontSize: "0.82rem", color: T.textSecondary }}>标记为已解决</span>
                </div>

                {/* Actions */}
                <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
                  <button type="button" onClick={() => { setForm(EMPTY_FORM); setEditingId(null); setTab("problems"); }} style={{
                    padding: "10px 20px", background: "transparent",
                    border: `1px solid ${T.border}`, borderRadius: T.radius,
                    fontSize: "0.85rem", color: T.textSecondary,
                    cursor: "pointer", transition: T.transition, fontFamily: T.font,
                  }}
                    onMouseEnter={e => { e.target.style.borderColor = T.text; e.target.style.color = T.text; }}
                    onMouseLeave={e => { e.target.style.borderColor = T.border; e.target.style.color = T.textSecondary; }}
                  >取消</button>
                  <button type="button" onClick={handleSave} style={{
                    padding: "10px 24px", background: T.accent, color: "#fff",
                    border: "none", borderRadius: T.radius, fontSize: "0.85rem",
                    fontWeight: 600, cursor: "pointer", transition: T.transition, fontFamily: T.font,
                  }}
                    onMouseEnter={e => e.target.style.background = T.accentDark}
                    onMouseLeave={e => e.target.style.background = T.accent}
                  >{editingId !== null ? "保存更改" : "添加题目"}</button>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Delete confirm dialog */}
      {deleteConfirm && (
        <div style={{
          position: "fixed", inset: 0, zIndex: 9998,
          background: "rgba(0,0,0,0.4)", backdropFilter: "blur(4px)",
          display: "flex", alignItems: "center", justifyContent: "center",
        }} onClick={() => setDeleteConfirm(null)}>
          <div
            onClick={e => e.stopPropagation()}
            style={{
              background: T.surface, border: `1px solid ${T.border}`,
              borderRadius: T.radiusMd, padding: 28, width: 360,
              animation: "fadeUp 0.25s ease both",
              boxShadow: "0 20px 60px rgba(0,0,0,0.15)",
            }}
          >
            <h3 style={{ fontSize: "1.05rem", fontWeight: 700, marginBottom: 10 }}>确认删除</h3>
            <p style={{ fontSize: "0.85rem", color: T.textSecondary, marginBottom: 24, lineHeight: 1.6 }}>
              将永久删除题目 <strong style={{ color: T.text }}>#{deleteConfirm}</strong>，此操作无法撤销。
            </p>
            <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
              <button onClick={() => setDeleteConfirm(null)} style={{
                padding: "9px 18px", background: "transparent",
                border: `1px solid ${T.border}`, borderRadius: T.radius,
                fontSize: "0.82rem", color: T.textSecondary,
                cursor: "pointer", transition: T.transition, fontFamily: T.font,
              }}
                onMouseEnter={e => { e.target.style.borderColor = T.text; e.target.style.color = T.text; }}
                onMouseLeave={e => { e.target.style.borderColor = T.border; e.target.style.color = T.textSecondary; }}
              >取消</button>
              <button onClick={() => handleDelete(deleteConfirm)} style={{
                padding: "9px 18px", background: T.danger, color: "#fff",
                border: "none", borderRadius: T.radius, fontSize: "0.82rem",
                fontWeight: 600, cursor: "pointer", transition: T.transition, fontFamily: T.font,
              }}
                onMouseEnter={e => e.target.style.background = "#B02020"}
                onMouseLeave={e => e.target.style.background = T.danger}
              >确认删除</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};


export default function OJSystem() {
  const [page, setPage] = useState("home");
  const [selectedProblem, setSelectedProblem] = useState(null);
  const [adminLoggedIn, setAdminLoggedIn] = useState(false);

  const handleSetPage = p => {
    if (p !== "admin") setAdminLoggedIn(false);
    setPage(p);
  };

  // Admin login screen
  if (page === "admin" && !adminLoggedIn) {
    return (
      <>
        <GlobalStyle />
        <AdminLogin onLogin={() => setAdminLoggedIn(true)} onBack={() => setPage("home")} />
      </>
    );
  }

  // Admin panel (full-page, no Nav)
  if (page === "admin" && adminLoggedIn) {
    return (
      <>
        <GlobalStyle />
        <AdminPanel onLogout={() => { setAdminLoggedIn(false); setPage("home"); }} />
      </>
    );
  }

  const renderPage = () => {
    switch (page) {
      case "home":
        return <HomePage setPage={setPage} setSelectedProblem={setSelectedProblem} />;
      case "problems":
        return <ProblemsPage setPage={setPage} setSelectedProblem={setSelectedProblem} />;
      case "detail":
        return <DetailPage problem={selectedProblem} setPage={setPage} />;
      case "leaderboard":
        return <LeaderboardPage />;
      case "profile":
        return <ProfilePage />;
      default:
        return <HomePage setPage={setPage} setSelectedProblem={setSelectedProblem} />;
    }
  };

  return (
    <div style={{ minHeight: "100vh", background: T.bg }}>
      <GlobalStyle />
      <Nav page={page} setPage={handleSetPage} setSelectedProblem={setSelectedProblem} />
      {renderPage()}
    </div>
  );
}
