import React, { useState, useEffect, useRef } from 'react';
import { UserProvider, useUser } from './context/UserContext';
import { api, INTERESTS, PARTNERS, PRIZE_CATALOGUE, KNOWLEDGE_QS, getInterestLabel, normalizeInterests } from './services/api';
import logoImg from './assets/logo.png';

// ── SVG Icons from mockup ──────────────────────────────────
const HomeIcon   = ({ color, active }) => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={active ? "2" : "1.6"} strokeLinecap="round" strokeLinejoin="round" style={{ transition: 'transform 0.2s ease-in-out', transform: active ? 'scale(1.08)' : 'scale(1)' }}>
    <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" fill={active ? `${color}1A` : "none"} />
    <polyline points="9 22 9 12 15 12 15 22" />
  </svg>
);
const SurveyIcon = ({ color, active }) => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={active ? "2" : "1.6"} strokeLinecap="round" strokeLinejoin="round" style={{ transition: 'transform 0.2s ease-in-out', transform: active ? 'scale(1.08)' : 'scale(1)' }}>
    <rect x="3" y="3" width="18" height="18" rx="3" fill={active ? `${color}1A` : "none"} />
    <path d="M9 17h8M9 12h8M9 7h8" />
    <path d="M5 7l1 1 2-2M5 12l1 1 2-2M5 17l1 1 2-2" strokeWidth={active ? "2.2" : "1.8"} />
  </svg>
);
const LottIcon   = ({ color, active }) => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={active ? "2" : "1.6"} strokeLinecap="round" strokeLinejoin="round" style={{ transition: 'transform 0.2s ease-in-out', transform: active ? 'scale(1.08)' : 'scale(1)' }}>
    <path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z" fill={active ? `${color}1A` : "none"} />
    <path d="M9 5v14" strokeDasharray="3 3" />
    <circle cx="15" cy="12" r="2.5" fill={active ? color : "none"} />
  </svg>
);
const GiftIcon   = ({ color, active }) => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={active ? "2" : "1.6"} strokeLinecap="round" strokeLinejoin="round" style={{ transition: 'transform 0.2s ease-in-out', transform: active ? 'scale(1.08)' : 'scale(1)' }}>
    <rect x="4" y="10" width="16" height="11" rx="2" fill={active ? `${color}1A` : "none"} />
    <rect x="3" y="7" width="18" height="3" rx="1" fill={active ? color : "none"} />
    <path d="M12 7v14" />
    <path d="M12 7c-1.5-2.5-4-2.5-4 0c.5 1.5 2.5 1.5 4 0z" />
    <path d="M12 7c1.5-2.5 4-2.5 4 0c-.5 1.5-2.5 1.5-4 0z" />
  </svg>
);
const UserIcon   = ({ color, active }) => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={active ? "2" : "1.6"} strokeLinecap="round" strokeLinejoin="round" style={{ transition: 'transform 0.2s ease-in-out', transform: active ? 'scale(1.08)' : 'scale(1)' }}>
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" fill={active ? `${color}1A` : "none"} />
    <circle cx="12" cy="7" r="4" fill={active ? color : "none"} />
  </svg>
);
const ChevronR   = ({ color = "#444458" }) => <svg width="14" height="14" fill="none" viewBox="0 0 24 24"><path d="M9 6l6 6-6 6" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>;
const CheckIcon  = ({ color = "#C8F04A" }) => <svg width="14" height="14" fill="none" viewBox="0 0 24 24"><path d="M5 13l4 4L19 7" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/></svg>;
const EyeOpenIcon = ({ color = "#8888A0" }) => <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke={color} strokeWidth="1.8"><path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" /><path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>;
const EyeClosedIcon = ({ color = "#8888A0" }) => <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke={color} strokeWidth="1.8"><path strokeLinecap="round" strokeLinejoin="round" d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.895 7.895L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88" /></svg>;

const C = {
  bg: "#0C0C0F",
  surface: "#111116",
  elevated: "#18181F",
  border: "#222230",
  white: "#EEEEF5",
  dim: "#8888A0",
  muted: "#444458",
  accent: "#C8F04A",
  accentDim: "#C8F04A18",
  accentMid: "#C8F04A33",
  gold: "#E8C97A",
  goldDim: "#E8C97A12",
  blue: "#5B8EFF",
  blueDim: "#5B8EFF15",
  red: "#FF5A5A",
};

const FONT = "'Outfit', sans-serif";
const mono = (size, weight = 700) => ({ fontFamily: FONT, fontSize: size, fontWeight: weight, letterSpacing: "-0.02em" });

// ── Shared components ─────────────────────────────────────
function Divider({ className }) { return <div className={className} style={{ height: 1, background: C.border }} />; }

function Tag({ children, color = C.dim }) {
  return (
    <span style={{ fontFamily: FONT, fontSize: 9, fontWeight: 600, letterSpacing: "0.12em", textTransform: "uppercase", color, padding: "3px 8px", border: `1px solid ${color}44`, borderRadius: 4, display: "inline-flex", alignItems: "center" }}>
      {children}
    </span>
  );
}

function PointsChip({ pts, t }) {
  return (
    <span style={{ display: "inline-flex", alignItems: "baseline", gap: 3, background: C.accentDim, border: `1px solid ${C.accent}33`, borderRadius: 6, padding: "3px 8px" }}>
      <span style={{ ...mono(12), color: C.accent }}>{typeof pts === "number" ? `+${pts}` : pts}</span>
      <span style={{ fontFamily: FONT, fontSize: 8, color: C.accent, fontWeight: 500, letterSpacing: "0.08em" }}>{t("pts").toUpperCase()}</span>
    </span>
  );
}

function BottomNav({ active, onNav }) {
  const { t } = useUser();
  const items = [
    { id: "home",    label: t("home"),       icon: HomeIcon,    backupLabel: "Hem" },
    { id: "surveys",  label: t("surveysSubtitle"), icon: SurveyIcon,  backupLabel: "Svara" },
    { id: "lottery", label: t("pulses"),     icon: LottIcon,    backupLabel: "Pulses" },
    { id: "rewards", label: t("rewardsHeader"), icon: GiftIcon,    backupLabel: "Priser" },
    { id: "profile", label: t("profileHeader"), icon: UserIcon,    backupLabel: "Profil" },
  ];
  return (
    <div className="bottom-nav" style={{ background: C.surface, borderTop: `1px solid ${C.border}`, display: "flex", padding: "10px 0 20px", marginTop: "auto" }}>
      {items.map(({ id, label, icon: Icon, backupLabel }) => {
        const a = active === id;
        const displayLabel = label && label !== id ? label : backupLabel;
        return (
          <div key={id} onClick={() => onNav(id)} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 5, cursor: "pointer" }}>
            <Icon color={a ? C.accent : C.muted} active={a} />
            <span style={{ fontFamily: FONT, fontSize: 9, fontWeight: 600, letterSpacing: "0.06em", color: a ? C.accent : C.muted }}>{displayLabel.toUpperCase()}</span>
          </div>
        );
      })}
    </div>
  );
}

function SidebarNav({ active, onNav }) {
  const { user, lang, setLang, t } = useUser();
  const handleLogout = () => {
    localStorage.removeItem('pp_respondent_token');
    localStorage.removeItem('pp_user');
    window.location.reload();
  };

  const items = [
    { id: "home",    label: t("home"),       icon: HomeIcon,    backupLabel: "Hem" },
    { id: "surveys",  label: t("surveysSubtitle"), icon: SurveyIcon,  backupLabel: "Svara" },
    { id: "lottery", label: t("pulses"),     icon: LottIcon,    backupLabel: "Pulses" },
    { id: "rewards", label: t("rewardsHeader"), icon: GiftIcon,    backupLabel: "Priser" },
    { id: "profile", label: t("profileHeader"), icon: UserIcon,    backupLabel: "Profil" },
  ];

  return (
    <div className="pc-sidebar" style={{
      width: 260,
      background: C.surface,
      borderRight: `1px solid ${C.border}`,
      display: "flex",
      flexDirection: "column",
      padding: "24px 20px",
      boxSizing: "border-box",
      flexShrink: 0,
      height: "100%"
    }}>
      {/* Branding */}
      <div style={{ display: "flex", alignItems: "center", marginBottom: 36 }}>
        <img src={logoImg} alt="PulsePlay Logo" style={{ height: 64, objectFit: "contain" }} />
      </div>

      {/* Navigation tabs */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 2 }}>
        {items.map(({ id, label, icon: Icon, backupLabel }) => {
          const a = active === id;
          const displayLabel = label && label !== id ? label : backupLabel;
          return (
            <div key={id} onClick={() => onNav(id)} className="pc-nav-item" style={{
              display: "flex", alignItems: "center", gap: 12,
              padding: "11px 14px 11px 12px", borderRadius: 10,
              background: a ? `${C.accent}12` : "transparent",
              borderLeft: a ? `3px solid ${C.accent}` : "3px solid transparent",
              cursor: "pointer"
            }}>
              <Icon color={a ? C.accent : C.dim} active={a} />
              <span style={{
                fontFamily: FONT, fontSize: 13, fontWeight: a ? 700 : 500,
                color: a ? C.white : C.dim
              }}>{displayLabel}</span>
              {a && <div style={{ marginLeft: "auto", width: 5, height: 5, borderRadius: "50%", background: C.accent }} />}
            </div>
          );
        })}
      </div>

      {/* Bottom area: points card, language switch, logout */}
      <div style={{ display: "flex", flexDirection: "column", gap: 16, borderTop: `1px solid ${C.border}`, paddingTop: 20 }}>
        {/* Points Display */}
        {user && (
          <div style={{
            background: `linear-gradient(135deg, ${C.accent}0e 0%, ${C.elevated} 100%)`,
            border: `1px solid ${C.accent}25`,
            borderRadius: 12, padding: "14px 14px 12px"
          }}>
            <p style={{ margin: "0 0 6px", fontSize: 9, color: C.dim, letterSpacing: "0.1em", textTransform: "uppercase" }}>{t("rewardsAvailable")}</p>
            <div style={{ display: "flex", alignItems: "baseline", gap: 5 }}>
              <span style={{ ...mono(22), color: C.accent }}>{(user.total_points ?? 0).toLocaleString(lang === 'en' ? "en-US" : "sv-SE")}</span>
              <span style={{ fontSize: 10, color: `${C.accent}99`, fontWeight: 600 }}>{t("pts").toUpperCase()}</span>
            </div>
            <div style={{ marginTop: 6, height: 2, borderRadius: 2, background: `${C.border}`, overflow: "hidden" }}>
              <div style={{ height: "100%", width: `${Math.min(100, ((user.total_points ?? 0) / 500) * 100)}%`, background: C.accent, borderRadius: 2, transition: "width 0.6s ease" }} />
            </div>
          </div>
        )}

        {/* Language selector toggle */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ fontSize: 11, color: C.dim }}>{lang === 'en' ? "Language" : "Språk"}</span>
          <div style={{ display: "flex", gap: 8, alignItems: "center", background: `${C.border}aa`, borderRadius: 6, padding: "3px 8px" }}>
            <span onClick={() => setLang('sv')} style={{ fontSize: 10, fontWeight: 800, color: lang === 'sv' ? C.accent : C.dim, cursor: "pointer" }}>SV</span>
            <span style={{ fontSize: 10, color: C.muted }}>|</span>
            <span onClick={() => setLang('en')} style={{ fontSize: 10, fontWeight: 800, color: lang === 'en' ? C.accent : C.dim, cursor: "pointer" }}>EN</span>
          </div>
        </div>

        {/* Logout */}
        <div onClick={handleLogout} style={{
          display: "flex", alignItems: "center", gap: 10, padding: "8px 12px",
          borderRadius: 8, color: C.red, fontSize: 12, fontWeight: 600, cursor: "pointer"
        }}>
          <svg width="15" height="15" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 01-3-3h4a3 3 0 013 3v1" />
          </svg>
          <span>{lang === 'en' ? "Sign out" : "Logga ut"}</span>
        </div>
      </div>
    </div>
  );
}

// Stockholm Time utility helpers
const getStockholmTime = () => {
  const localDate = new Date();
  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Europe/Stockholm',
    year: 'numeric', month: 'numeric', day: 'numeric',
    hour: 'numeric', minute: 'numeric', second: 'numeric', hour12: false
  });
  const parts = formatter.formatToParts(localDate);
  const getPart = (type) => parseInt(parts.find(p => p.type === type).value, 10);
  
  return new Date(
    getPart('year'),
    getPart('month') - 1,
    getPart('day'),
    getPart('hour'),
    getPart('minute'),
    getPart('second')
  );
};

const getNextMondayCountdown = () => {
  const nowSt = getStockholmTime();
  const targetSt = new Date(nowSt.getTime());
  
  const day = nowSt.getDay();
  let daysToMonday = (1 - day + 7) % 7;
  
  if (daysToMonday === 0 && (nowSt.getHours() > 8 || (nowSt.getHours() === 8 && nowSt.getMinutes() >= 0))) {
    daysToMonday = 7;
  }
  
  targetSt.setDate(nowSt.getDate() + daysToMonday);
  targetSt.setHours(8, 0, 0, 0);
  
  const diffMs = targetSt - nowSt;
  if (diffMs <= 0) return { d: "00", h: "00", m: "00", s: "00", rawHours: 0 };
  
  const totalSec = Math.floor(diffMs / 1000);
  const d = Math.floor(totalSec / 86400);
  const h = Math.floor((totalSec % 86400) / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  
  const pad = (n) => String(n).padStart(2, '0');
  return { 
    d: pad(d), 
    h: pad(h), 
    m: pad(m), 
    s: pad(s),
    rawHours: Math.floor(diffMs / (1000 * 60 * 60))
  };
};

const getStockholmDateLabel = (lang) => {
  const nowSt = getStockholmTime();
  const targetSt = new Date(nowSt.getTime());
  const day = nowSt.getDay();
  let daysToMonday = (1 - day + 7) % 7;
  if (daysToMonday === 0 && (nowSt.getHours() > 8 || (nowSt.getHours() === 8 && nowSt.getMinutes() >= 0))) {
    daysToMonday = 7;
  }
  targetSt.setDate(nowSt.getDate() + daysToMonday);
  
  const monthsSv = ["jan", "feb", "mar", "apr", "maj", "jun", "jul", "aug", "sep", "okt", "nov", "dec"];
  const monthsEn = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  
  if (lang === 'en') {
    return `Monday ${targetSt.getDate()} ${monthsEn[targetSt.getMonth()]}`;
  }
  return `Måndag ${targetSt.getDate()} ${monthsSv[targetSt.getMonth()]}`;
};

const getPartnerCategory = (partnerId, t) => {
  const map = {
    naturskydd: t("partner_env"),
    cancer: t("partner_child"),
    tech_hub: t("partner_edu"),
    suicide: t("partner_mental")
  };
  return map[partnerId] || "";
};

// ═══════════════════════════════════════════════════════════
// ONBOARDING SCREEN
// ═══════════════════════════════════════════════════════════
function OnboardingScreen({ onDone, userInterests, setUserInterests }) {
  const { t } = useUser();
  const [step, setStep] = useState(0);

  const toggleInterest = (id) => {
    setUserInterests(s => s.includes(id) ? s.filter(x => x !== id) : s.length < 4 ? [...s, id] : s);
  };

  const steps = [
    {
      headline: t("onboardTitle1"),
      sub: t("onboardSub1"),
      canNext: true,
      content: (
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10, marginTop: 10 }}>
          <div style={{ ...mono(52), color: C.accent, lineHeight: 1 }}>1 250</div>
          <div style={{ fontSize: 12, color: C.dim }}>{t("onboardPtsAvail")}</div>
          <div style={{ width: 140, height: 2, background: C.border, borderRadius: 2, position: "relative", overflow: "hidden" }}>
            <div style={{ position: "absolute", left: 0, top: 0, height: "100%", width: "62%", background: C.accent, borderRadius: 2 }} />
          </div>
        </div>
      ),
    },
    {
      headline: t("onboardTitle2"),
      sub: t("onboardSub2"),
      canNext: userInterests.length > 0,
      content: (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8, width: "100%", marginTop: 5 }}>
          {INTERESTS.map(({ id, emoji, color }) => {
            const active = userInterests.includes(id);
            return (
              <div key={id} onClick={() => toggleInterest(id)} style={{
                background: active ? `${color}22` : C.elevated,
                border: `1px solid ${active ? color + "88" : C.border}`,
                borderRadius: 12, padding: "10px 6px",
                textAlign: "center", cursor: "pointer", transition: "all 0.15s",
              }}>
                <div style={{ fontSize: 20, marginBottom: 4 }}>{emoji}</div>
                <div style={{ fontSize: 9, fontWeight: 700, color: active ? color : C.dim, lineHeight: 1.2 }}>{getInterestLabel(id, t)}</div>
                {active && <div style={{ marginTop: 4, display: "flex", justifyContent: "center" }}><CheckIcon color={color} /></div>}
              </div>
            );
          })}
        </div>
      ),
    },
    {
      headline: t("onboardTitle3"),
      sub: t("onboardSub3"),
      canNext: true,
      content: (
        <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 14, padding: 14, width: "100%" }}>
          <div style={{ fontSize: 9, color: C.accent, letterSpacing: "0.14em", textTransform: "uppercase", marginBottom: 8, fontWeight: 700 }}>{t("onboardLegalHeader")}</div>
          {[
            t("onboardLegal1"),
            t("onboardLegal2"),
            t("onboardLegal3"),
            t("onboardLegal4"),
          ].map((item, i) => (
            <div key={i} style={{ display: "flex", gap: 10, alignItems: "flex-start", padding: "7px 0", borderTop: i > 0 ? `1px solid ${C.border}` : "none" }}>
              <CheckIcon color={C.accent} />
              <span style={{ fontSize: 11, color: C.dim, lineHeight: 1.5 }}>{item}</span>
            </div>
          ))}
        </div>
      ),
    },
  ];

  const s = steps[step];
  const isLast = step === steps.length - 1;

  const handleNext = () => {
    if (!s.canNext) return;
    if (isLast) {
      localStorage.setItem('pp_onboarded', '1');
      onDone();
    } else {
      setStep(step + 1);
    }
  };

  const handleSkip = () => {
    setUserInterests([]);
    localStorage.setItem('pp_onboarded', '1');
    onDone();
  };

  return (
    <div className="fade-in" style={{ height: "100%", background: C.bg, display: "flex", flexDirection: "column", padding: "40px 20px 24px" }}>
      <div className="guest-form-container" style={{ display: "flex", flexDirection: "column", flex: 1 }}>
        {/* Progress indicators at top */}
        <div style={{ display: "flex", gap: 5, marginBottom: 28 }}>
          {steps.map((_, i) => (
            <div key={i} style={{ height: 2, flex: i === step ? 3 : 1, background: i <= step ? C.accent : C.border, borderRadius: 2, transition: "all 0.4s" }} />
          ))}
        </div>

        {/* Animation/Content display */}
        <div style={{ display: "flex", justifyContent: "center", marginBottom: 20, minHeight: 150 }}>
          {s.content}
        </div>

        <div style={{ flex: 1 }}>
          <h1 style={{ ...mono(26, 800), color: C.white, margin: "0 0 12px", whiteSpace: "pre-line", lineHeight: 1.15 }}>{s.headline}</h1>
          <p style={{ margin: 0, fontSize: 13, color: C.dim, lineHeight: 1.7 }}>{s.sub}</p>
        </div>

        <div onClick={handleNext} style={{
          background: s.canNext ? C.accent : C.elevated,
          border: `1px solid ${s.canNext ? "transparent" : C.border}`,
          borderRadius: 12, padding: 15, textAlign: "center",
          fontSize: 14, fontWeight: 700, color: s.canNext ? "#0C0C0F" : C.muted,
          cursor: s.canNext ? "pointer" : "default", marginTop: 24, transition: "all 0.2s",
        }}>
          {isLast ? t("onboardStartBtn") : step === 1 ? t("onboardNextWithCount", { count: userInterests.length }) : t("next")}
        </div>

        {!isLast && (
          <div onClick={handleSkip}
            style={{ marginTop: 12, textAlign: "center", fontSize: 12, color: C.muted, cursor: "pointer", padding: "4px 0" }}>{t("skip")}</div>
        )}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// REGISTER SCREEN
// ═══════════════════════════════════════════════════════════
function RegisterScreen({ onNavigate, userInterests, onAuthSuccess }) {
  const { t } = useUser();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [partnerId, setPartnerId] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleRegister = async (e) => {
    e.preventDefault();
    if (!fullName || !email || !password) {
      setError(t("regErrFields"));
      return;
    }
    if (password.length < 8) {
      setError(t("regErrPassLength"));
      return;
    }
    
    setError('');
    setSubmitting(true);
    
    const { data, error: registerErr } = await api.register({
      full_name: fullName,
      email,
      password,
      country_code: 'SE',
      interests: userInterests,
      partner_id: partnerId
    });
    
    setSubmitting(false);
    if (registerErr) {
      setError(registerErr);
    } else if (data) {
      onAuthSuccess(data.user);
    }
  };

  return (
    <div className="fade-in" style={{ height: "100%", background: C.bg, overflowY: "auto", padding: "40px 20px 24px" }}>
      <div className="guest-form-container">
        <div style={{ textAlign: "center", marginBottom: 20, display: "flex", flexDirection: "column", alignItems: "center" }}>
          <img src={logoImg} alt="PulsePlay Logo" style={{ height: 80, objectFit: "contain", marginBottom: 12 }} />
          <p style={{ fontSize: 13, color: C.dim, marginTop: 4 }}>{t("regTitle")}</p>
        </div>

        {error && (
          <div style={{ background: `${C.red}18`, border: `1px solid ${C.red}44`, borderRadius: 10, padding: "10px 14px", marginBottom: 16, color: C.red, fontSize: 12 }}>
            {error}
          </div>
        )}

        <form onSubmit={handleRegister} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <div>
            <label style={{ fontSize: 10, color: C.dim, textTransform: "uppercase", fontWeight: 600, letterSpacing: "0.05em", display: "block", marginBottom: 4 }}>{t("regNameLabel")}</label>
            <input type="text" value={fullName} onChange={e => setFullName(e.target.value)} placeholder={t("regNamePlaceholder")} style={{ width: "100%", background: C.surface, border: `1px solid ${C.border}`, borderRadius: 10, padding: 12, fontSize: 13, color: C.white, outline: "none" }} />
          </div>

          <div>
            <label style={{ fontSize: 10, color: C.dim, textTransform: "uppercase", fontWeight: 600, letterSpacing: "0.05em", display: "block", marginBottom: 4 }}>{t("regEmailLabel")}</label>
            <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder={t("regEmailPlaceholder")} style={{ width: "100%", background: C.surface, border: `1px solid ${C.border}`, borderRadius: 10, padding: 12, fontSize: 13, color: C.white, outline: "none" }} />
          </div>

          <div style={{ position: "relative" }}>
            <label style={{ fontSize: 10, color: C.dim, textTransform: "uppercase", fontWeight: 600, letterSpacing: "0.05em", display: "block", marginBottom: 4 }}>{t("regPassLabel")}</label>
            <input type={showPassword ? "text" : "password"} value={password} onChange={e => setPassword(e.target.value)} placeholder={t("regPassPlaceholder")} style={{ width: "100%", background: C.surface, border: `1px solid ${C.border}`, borderRadius: 10, padding: 12, paddingRight: 40, fontSize: 13, color: C.white, outline: "none" }} />
            <div onClick={() => setShowPassword(!showPassword)} style={{ position: "absolute", right: 12, bottom: 12, cursor: "pointer", display: "flex", alignItems: "center" }}>
              {showPassword ? <EyeClosedIcon /> : <EyeOpenIcon />}
            </div>
          </div>

          {/* Partner Section */}
          <div style={{ marginTop: 8 }}>
            <p style={{ fontSize: 11, fontWeight: 600, color: C.white, marginBottom: 8 }}>{t("regPartnerTitle")}</p>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
              {PARTNERS.map((p) => {
                const active = partnerId === p.id;
                return (
                  <div key={p.id} onClick={() => setPartnerId(active ? '' : p.id)} style={{
                    background: C.surface,
                    border: `1px solid ${active ? p.color : C.border}`,
                    borderRadius: 12, padding: "10px 12px",
                    cursor: "pointer", transition: "all 0.15s",
                  }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                      <span style={{ fontSize: 14 }}>{p.emoji}</span>
                      <span style={{ fontSize: 10, fontWeight: 700, color: active ? p.color : C.white, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{p.name}</span>
                    </div>
                    <div style={{ fontSize: 8, color: C.dim, marginTop: 4 }}>{getPartnerCategory(p.id, t)}</div>
                  </div>
                );
              })}
            </div>
          </div>

          <button type="submit" disabled={submitting} style={{
            background: C.accent, border: "none", borderRadius: 12, padding: 14,
            fontSize: 13, fontWeight: 700, color: "#0C0C0F", cursor: "pointer",
            marginTop: 16, width: "100%", textAlign: "center", outline: "none",
          }}>
            {submitting ? t("regBtnProgress") : t("regBtn")}
          </button>
        </form>

        <div onClick={() => onNavigate('login')} style={{ textAlign: "center", fontSize: 12, color: C.dim, cursor: "pointer", marginTop: 20, padding: "8px 0" }}>
          {t("regToLogin")}
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// LOGIN SCREEN
// ═══════════════════════════════════════════════════════════
function LoginScreen({ onNavigate, onAuthSuccess }) {
  const { t } = useUser();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      setError(t("loginErrFields"));
      return;
    }
    
    setError('');
    setSubmitting(true);
    
    const { data, error: loginErr } = await api.login({ email, password });
    setSubmitting(false);
    
    if (loginErr) {
      setError(loginErr);
    } else if (data) {
      onAuthSuccess(data.user);
    }
  };

  return (
    <div className="fade-in" style={{ height: "100%", background: C.bg, display: "flex", flexDirection: "column", justifyContent: "center", padding: "40px 20px 24px" }}>
      <div className="guest-form-container">
        <div style={{ textAlign: "center", marginBottom: 28, display: "flex", flexDirection: "column", alignItems: "center" }}>
          <img src={logoImg} alt="PulsePlay Logo" style={{ height: 80, objectFit: "contain", marginBottom: 12 }} />
          <p style={{ fontSize: 13, color: C.dim, marginTop: 4 }}>{t("loginTitle")}</p>
        </div>

        {error && (
          <div style={{ background: `${C.red}18`, border: `1px solid ${C.red}44`, borderRadius: 10, padding: "10px 14px", marginBottom: 16, color: C.red, fontSize: 12 }}>
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div>
            <label style={{ fontSize: 10, color: C.dim, textTransform: "uppercase", fontWeight: 600, letterSpacing: "0.05em", display: "block", marginBottom: 4 }}>{t("regEmailLabel")}</label>
            <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder={t("regEmailPlaceholder")} style={{ width: "100%", background: C.surface, border: `1px solid ${C.border}`, borderRadius: 10, padding: 12, fontSize: 13, color: C.white, outline: "none" }} />
          </div>

          <div>
            <label style={{ fontSize: 10, color: C.dim, textTransform: "uppercase", fontWeight: 600, letterSpacing: "0.05em", display: "block", marginBottom: 4 }}>{t("regPassLabel")}</label>
            <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" style={{ width: "100%", background: C.surface, border: `1px solid ${C.border}`, borderRadius: 10, padding: 12, fontSize: 13, color: C.white, outline: "none" }} />
          </div>

          <button type="submit" disabled={submitting} style={{
            background: C.accent, border: "none", borderRadius: 12, padding: 14,
            fontSize: 13, fontWeight: 700, color: "#0C0C0F", cursor: "pointer",
            marginTop: 10, width: "100%", textAlign: "center", outline: "none",
          }}>
            {submitting ? t("loginBtnProgress") : t("loginBtn")}
          </button>
        </form>

        <div onClick={() => onNavigate('register')} style={{ textAlign: "center", fontSize: 12, color: C.dim, cursor: "pointer", marginTop: 24, padding: "8px 0" }}>
          {t("loginToReg")}
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// HOME SCREEN
// ═══════════════════════════════════════════════════════════
function HomeScreen({ onNav, onSelectSurvey, completedSurveyIds = [] }) {
  const { user, t, lang } = useUser();
  const [surveys, setSurveys] = useState([]);
  const [loading, setLoading] = useState(true);
  const [countdown, setCountdown] = useState(getNextMondayCountdown());

  useEffect(() => {
    let active = true;
    const fetchSurveys = async () => {
      const { data } = await api.surveys();
      if (active) {
        setSurveys(data || []);
        setLoading(false);
      }
    };
    fetchSurveys();
    return () => { active = false; };
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown(getNextMondayCountdown());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const partner = PARTNERS.find(p => p.id === user?.partner_id);

  // Sum transactions in last 7 days
  const recentPointsSum = (user?.recent_transactions || [])
    .filter(t => {
      if (!t.date) return false;
      const txDate = new Date(t.date);
      if (isNaN(txDate.getTime())) return true;
      const diffDays = (Date.now() - txDate.getTime()) / (1000 * 60 * 60 * 24);
      return diffDays <= 7 && t.amount > 0;
    })
    .reduce((sum, t) => sum + t.amount, 0);

  // Calculate tier details
  let targetTierName = "Silver";
  let targetPoints = 500;
  let progress = 0;
  
  if (user?.total_points < 500) {
    targetTierName = "Silver";
    targetPoints = 500;
    progress = user.total_points / 500;
  } else if (user?.total_points < 2000) {
    targetTierName = "Gold";
    targetPoints = 2000;
    progress = user.total_points / 2000;
  } else if (user?.total_points < 5000) {
    targetTierName = "Platinum";
    targetPoints = 5000;
    progress = user.total_points / 5000;
  } else {
    targetTierName = "Platinum";
    targetPoints = 5000;
    progress = 1.0;
  }

  const progressPercent = Math.min(Math.round(progress * 100), 100);

  // Filter first 3 surveys matching interest or general
  const filteredSurveys = surveys.filter(s => 
    !user?.interests?.length || user.interests.includes(s.interest)
  );
  
  const displaySurveys = filteredSurveys.length > 0 
    ? filteredSurveys.slice(0, 3) 
    : surveys.slice(0, 3);

  return (
    <div className="fade-in" style={{ height: "100%", display: "flex", flexDirection: "column", background: C.bg }}>
      <div className="pc-home-scroll-wrapper" style={{ flex: 1, overflowY: "auto", display: "flex", flexDirection: "column" }}>

        <div className="pc-home-grid" style={{ display: "flex", flexDirection: "column", flex: 1 }}>
          
          <div className="pc-home-left">
            {/* Profile Header */}
            <div style={{ padding: "36px 20px 20px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                <div>
                  <p style={{ margin: "0 0 6px", fontSize: 10, color: C.dim, letterSpacing: "0.12em", textTransform: "uppercase", fontWeight: 600 }}>{t("welcome")}</p>
                  <h1 style={{ margin: 0, ...mono(28), color: C.white }}>{user?.full_name || "—"}</h1>
                </div>
                <div onClick={() => onNav("profile")} style={{ width: 38, height: 38, borderRadius: "50%", background: C.elevated, border: `1px solid ${C.border}`, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}>
                  <span style={{ ...mono(12), color: C.dim }}>
                    {user?.full_name?.split(' ').map(n => n[0]).join('')}
                  </span>
                </div>
              </div>

              {/* User Interests Tags */}
              {user?.interests?.length > 0 && (
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 10 }}>
                  {user.interests.map(id => {
                    const meta = INTERESTS.find(i => i.id === id);
                    return meta ? <Tag key={id} color={meta.color}>{meta.emoji} {getInterestLabel(id, t)}</Tag> : null;
                  })}
                </div>
              )}

              {/* Partner Affinity */}
              {partner && (
                <div style={{ marginTop: 10, display: "inline-flex", alignItems: "center", gap: 8, background: `${partner.color}15`, border: `1px solid ${partner.color}33`, borderRadius: 8, padding: "6px 12px" }}>
                  <span style={{ fontSize: 14 }}>{partner.emoji}</span>
                  <span style={{ fontSize: 10, color: partner.color, fontWeight: 600 }}>{t("profilePartnerSupports", { partner: partner.name })}</span>
                </div>
              )}
            </div>

            {/* Points Balance Card */}
            <div className="pc-points-card" style={{ margin: "0 16px 8px", background: `linear-gradient(160deg, #181f0a 0%, ${C.surface} 55%)`, border: `1px solid ${C.accent}33`, borderRadius: 16, padding: "22px 20px", boxShadow: `0 0 32px ${C.accent}08, inset 0 1px 0 ${C.accent}18` }}>
              <p style={{ margin: "0 0 4px", fontSize: 10, color: C.dim, letterSpacing: "0.12em", textTransform: "uppercase", fontWeight: 500 }}>{t("pointsBalance")}</p>
              <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between" }}>
                <div>
                  <div style={{ display: "flex", alignItems: "baseline", gap: 6 }}>
                    <span style={{ ...mono(44), color: C.white, lineHeight: 1 }}>{(user?.total_points ?? 0).toLocaleString(lang === 'en' ? "en-US" : "sv-SE")}</span>
                    <span style={{ fontSize: 14, color: C.dim, fontWeight: 500 }}>{t("pts")}</span>
                  </div>
                  <div style={{ marginTop: 8, display: "flex", gap: 6, alignItems: "center" }}>
                    <div style={{ width: 6, height: 6, borderRadius: "50%", background: C.accent }} />
                    <span style={{ fontSize: 11, color: C.accent, fontWeight: 600 }}>{t("pointsLast7", { amount: recentPointsSum })}</span>
                  </div>
                </div>
                
                {/* Dynamic Progress Ring */}
                <div style={{ textAlign: "center", position: "relative" }}>
                  <svg width="58" height="58" style={{ transform: "rotate(-90deg)" }}>
                    <circle cx="29" cy="29" r="23" fill="none" stroke={C.border} strokeWidth="3.5" />
                    <circle cx="29" cy="29" r="23" fill="none" stroke={C.accent} strokeWidth="3.5"
                      strokeDasharray={`${progress * 2 * Math.PI * 23} ${2 * Math.PI * 23}`} strokeLinecap="round" />
                  </svg>
                  <div style={{ position: "absolute", top: 0, left: 0, width: 58, height: 58, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
                    <span style={{ ...mono(11), color: C.white }}>{user?.tier}</span>
                    <span style={{ fontSize: 9, color: C.dim }}>{progressPercent}%</span>
                  </div>
                </div>
              </div>
              <div style={{ display: "flex", gap: 8, marginTop: 16 }}>
                <div onClick={() => onNav("rewards")} style={{ flex: 1, background: C.accent, borderRadius: 10, padding: "11px", textAlign: "center", fontSize: 12, fontWeight: 700, color: "#0C0C0F", cursor: "pointer" }}>{t("redeemBtn")}</div>
                <div onClick={() => onNav("lottery")} style={{ flex: 1, background: C.elevated, border: `1px solid ${C.border}`, borderRadius: 10, padding: "11px", textAlign: "center", fontSize: 12, fontWeight: 600, color: C.dim, cursor: "pointer" }}>{t("myPulsesBtn")}</div>
              </div>
            </div>

            {/* Lottery Nudge Banner */}
            <div onClick={() => onNav("lottery")} style={{ margin: "0 16px 8px", background: `linear-gradient(135deg, ${C.gold}12, ${C.goldDim})`, border: `1px solid ${C.gold}33`, borderRadius: 14, padding: "14px 16px", display: "flex", justifyContent: "space-between", alignItems: "center", cursor: "pointer" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <span style={{ fontSize: 22 }}>🎟</span>
                <div>
                  <p style={{ margin: "0 0 2px", fontSize: 12, fontWeight: 700, color: C.gold }}>{t("drawInHours", { hours: countdown.rawHours })}</p>
                  <p style={{ margin: 0, fontSize: 10, color: C.dim }}>{t("drawQuestionNotice")}</p>
                </div>
              </div>
              <div style={{ fontSize: 11, color: C.gold, fontWeight: 700, padding: "5px 10px", background: `${C.gold}15`, borderRadius: 7, border: `1px solid ${C.gold}22`, whiteSpace: "nowrap" }}>{t("showMore")} →</div>
            </div>
          </div>

          <div className="pc-home-right">
            {/* Surveys Heading */}
            <div style={{ padding: "32px 24px 14px", borderBottom: `1px solid ${C.border}`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <p style={{ margin: "0 0 2px", fontSize: 9, color: C.dim, letterSpacing: "0.14em", textTransform: "uppercase", fontWeight: 600 }}>
                  {user?.interests?.length > 0 ? t("surveysHeaderCustom") : t("surveysHeaderOpen")}
                </p>
                <p style={{ margin: 0, ...mono(16), color: C.white }}>Surveys</p>
              </div>
              <span onClick={() => onNav("surveys")} style={{ fontSize: 11, color: C.accent, fontWeight: 700, cursor: "pointer", padding: "5px 10px", background: `${C.accent}12`, borderRadius: 7, border: `1px solid ${C.accent}22` }}>{t("showAll")}</span>
            </div>

            {/* Surveys List */}
            <div>
              {loading ? (
                [1, 2, 3].map(n => (
                  <div key={n} style={{ display: "flex", alignItems: "center", gap: 14, padding: "14px 20px" }}>
                    <div className="shimmer-bg" style={{ width: 38, height: 38, borderRadius: 10 }} />
                    <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 6 }}>
                      <div className="shimmer-bg" style={{ height: 12, width: "70%", borderRadius: 3 }} />
                      <div className="shimmer-bg" style={{ height: 8, width: "40%", borderRadius: 2 }} />
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 6 }}>
                      <div className="shimmer-bg" style={{ height: 20, width: 50, borderRadius: 6 }} />
                    </div>
                  </div>
                ))
              ) : (
                displaySurveys.map((s, i) => {
                  const meta = INTERESTS.find(x => x.id === s.interest);
                  const isCompleted = completedSurveyIds.includes(s.id);
                  return (
                    <div key={s.id}>
                      <div onClick={() => onSelectSurvey(s)} className="pc-survey-row" style={{ 
                        display: "flex", 
                        alignItems: "center", 
                        gap: 14, 
                        padding: "16px 24px", 
                        borderLeft: `3px solid ${isCompleted ? C.border : (meta ? meta.color + "66" : C.border)}`,
                        opacity: isCompleted ? 0.75 : 1
                      }}>
                        <div style={{ 
                          width: 42, height: 42, borderRadius: 12, 
                          background: isCompleted ? `${C.border}33` : (meta ? `${meta.color}1a` : `${C.dim}18`), 
                          border: `1px solid ${isCompleted ? C.border : (meta ? meta.color + "33" : C.border)}`, 
                          display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, flexShrink: 0 
                        }}>
                          {isCompleted ? <CheckIcon color={C.accent} /> : (meta ? meta.emoji : "📋")}
                        </div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <p style={{ 
                            margin: "0 0 5px", fontSize: 13, fontWeight: 600, 
                            color: isCompleted ? C.dim : C.white, 
                            lineHeight: 1.3, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" 
                          }}>{s.title}</p>
                          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                            <Tag color={isCompleted ? C.border : (meta ? meta.color : C.dim)}>{s.industry}</Tag>
                            <span style={{ fontSize: 10, color: C.dim }}>{s.loi} min</span>
                          </div>
                        </div>
                        <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 5, flexShrink: 0 }}>
                          {isCompleted ? (
                            <span style={{ fontSize: 10, fontWeight: 700, color: C.dim, background: `${C.border}55`, padding: "4px 8px", borderRadius: 6 }}>
                              {lang === 'en' ? "Completed" : "Klar"}
                            </span>
                          ) : (
                            <PointsChip pts={s.points_reward} t={t} />
                          )}
                          <ChevronR color={C.muted} />
                        </div>
                      </div>
                      {i < displaySurveys.length - 1 && <div style={{ height: 1, background: C.border, margin: "0 24px" }} />}
                    </div>
                  );
                })
              )}
            </div>
          </div>

        </div>

      </div>
      
      <BottomNav active="home" onNav={onNav} />
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// SURVEY LIST SCREEN (Svara tab)
// ═══════════════════════════════════════════════════════════
function SurveyListScreen({ onNav, onSelectSurvey, completedSurveyIds = [] }) {
  const { user, t } = useUser();
  const [surveys, setSurveys] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('alla');

  useEffect(() => {
    let active = true;
    const fetchSurveys = async () => {
      const { data } = await api.surveys();
      if (active) {
        setSurveys(data || []);
        setLoading(false);
      }
    };
    fetchSurveys();
    return () => { active = false; };
  }, []);

  const tabs = ['alla', ...normalizeInterests(user?.interests)];

  const filteredSurveys = activeTab === 'alla'
    ? surveys
    : surveys.filter(s => s.interest === activeTab);

  return (
    <div className="fade-in" style={{ height: "100%", display: "flex", flexDirection: "column", background: C.bg }}>
      <div style={{ flex: 1, display: "flex", flexDirection: "column", overflowY: "auto" }}>
        
        {/* Header */}
        <div style={{ padding: "36px 20px 14px" }}>
          <p style={{ margin: "0 0 4px", fontSize: 10, color: C.dim, letterSpacing: "0.12em", textTransform: "uppercase", fontWeight: 500 }}>{t("surveysSubtitle")}</p>
          <h1 style={{ margin: 0, ...mono(24), color: C.white }}>{t("surveysTitle")}</h1>
        </div>

        {/* Filter Tab Chips (Horizontal Scroll) */}
        <div style={{ overflowX: "auto", display: "flex", gap: 8, padding: "0 20px 14px", flexShrink: 0 }}>
          {tabs.map(tabId => {
            const isAlla = tabId === 'alla';
            const meta = INTERESTS.find(i => i.id === tabId);
            const isActive = activeTab === tabId;
            const tabColor = isAlla ? C.accent : (meta?.color || C.dim);

            return (
              <div key={tabId} onClick={() => setActiveTab(tabId)} style={{
                display: "flex", alignItems: "center", gap: 6,
                padding: "7px 14px", borderRadius: 8,
                background: isActive ? `${tabColor}22` : C.elevated,
                border: `1px solid ${isActive ? tabColor + "66" : C.border}`,
                cursor: "pointer", whiteSpace: "nowrap", transition: "all 0.2s",
              }}>
                {!isAlla && <span style={{ fontSize: 13 }}>{meta?.emoji}</span>}
                <span style={{ fontSize: 11, fontWeight: 700, color: isActive ? tabColor : C.dim }}>
                  {isAlla ? t("all") : getInterestLabel(tabId, t)}
                </span>
              </div>
            );
          })}
        </div>

        <Divider />

        {/* Survey Cards List */}
        <div style={{ flex: 1, overflowY: "auto" }}>
          <div className="pc-survey-grid">
            {loading ? (
              [1, 2, 3].map(n => (
                <div key={n} className="pc-survey-card" style={{ padding: 18, borderBottom: `1px solid ${C.border}` }}>
                  <div style={{ display: "flex", gap: 12, marginBottom: 10 }}>
                    <div className="shimmer-bg" style={{ width: 38, height: 38, borderRadius: 10 }} />
                    <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 6 }}>
                      <div className="shimmer-bg" style={{ height: 12, width: "80%", borderRadius: 3 }} />
                      <div className="shimmer-bg" style={{ height: 8, width: "30%", borderRadius: 2 }} />
                    </div>
                  </div>
                </div>
              ))
            ) : filteredSurveys.length === 0 ? (
              <div style={{ textAlign: "center", padding: "40px 20px", color: C.dim, fontSize: 13, gridColumn: "1 / -1" }}>
                {t("noSurveys")}
              </div>
            ) : (
              filteredSurveys.map((s, idx) => {
                const meta = INTERESTS.find(x => x.id === s.interest);
                const progressVal = s.completes_count / s.completes_goal;
                const spotsText = s.spots_remaining <= 30 ? t("spotsLeft", { spots: s.spots_remaining }) : null;
                const isCompleted = completedSurveyIds.includes(s.id);

                return (
                  <div key={s.id} onClick={() => onSelectSurvey(s)} className="pc-survey-card" style={{ 
                    padding: "16px 20px", 
                    borderBottom: `1px solid ${C.border}`, 
                    cursor: "pointer",
                    opacity: isCompleted ? 0.75 : 1
                  }}>
                    <div style={{ display: "flex", alignItems: "flex-start", gap: 12, marginBottom: 10 }}>
                      <div style={{ 
                        width: 38, height: 38, borderRadius: 10, 
                        background: isCompleted ? `${C.border}33` : (meta ? `${meta.color}22` : `${C.dim}22`), 
                        border: `1px solid ${isCompleted ? C.border : (meta ? meta.color : C.dim)}44`, 
                        display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, flexShrink: 0 
                      }}>
                        {isCompleted ? <CheckIcon color={C.accent} /> : (meta ? meta.emoji : "📋")}
                      </div>
                      <div style={{ flex: 1 }}>
                        <p style={{ 
                          margin: "0 0 4px", fontSize: 13, fontWeight: 600, 
                          color: isCompleted ? C.dim : C.white, 
                          lineHeight: 1.3 
                        }}>{s.title}</p>
                        <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 4 }}>
                          <Tag color={isCompleted ? C.border : (meta ? meta.color : C.dim)}>{s.industry}</Tag>
                          <Tag color={C.dim}>{s.country_code}</Tag>
                          <Tag color={C.dim}>{s.loi} MIN</Tag>
                          <Tag color={C.dim}>IR {s.ir}%</Tag>
                        </div>
                      </div>
                      {isCompleted ? (
                        <span style={{ fontSize: 10, fontWeight: 700, color: C.dim, background: `${C.border}55`, padding: "4px 8px", borderRadius: 6, alignSelf: "flex-start" }}>
                          {lang === 'en' ? "Completed" : "Klar"}
                        </span>
                      ) : (
                        <PointsChip pts={s.points_reward} t={t} />
                      )}
                    </div>

                    {/* Completes Progress bar */}
                    <div style={{ display: "flex", alignItems: "center", justifySpaceBetween: "space-between", gap: 12, marginTop: 12 }}>
                      <div style={{ flex: 1, height: 4, background: C.border, borderRadius: 2, position: "relative", overflow: "hidden" }}>
                        <div style={{ position: "absolute", left: 0, top: 0, height: "100%", width: `${progressVal * 100}%`, background: C.accent, borderRadius: 2 }} />
                      </div>
                      <div style={{ fontSize: 10, fontWeight: 600, color: spotsText ? C.red : C.dim }}>
                        {spotsText || t("responsesText", { count: s.completes_count, goal: s.completes_goal })}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

      </div>
      <BottomNav active="surveys" onNav={onNav} />
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// SURVEY DETAIL SCREEN
// ═══════════════════════════════════════════════════════════
function SurveyDetailScreen({ survey, onBack, onStartSuccess, completedSurveyIds = [], onMarkCompleted }) {
  const { user, lang, t } = useUser();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [inlineMsg, setInlineMsg] = useState('');

  const meta = INTERESTS.find(x => x.id === survey.interest);
  const progressVal = survey.completes_count / survey.completes_goal;
  const isCompleted = completedSurveyIds.includes(survey.id);

  const handleStart = async () => {
    setLoading(true);
    setError('');
    setInlineMsg('');
    
    const res = await api.startSurvey(survey.id);
    setLoading(false);
    
    if (res.error) {
      if (res.status === 409) {
        const msg = lang === 'en' ? "You've already completed this survey" : "Du har redan genomfört denna enkät";
        setInlineMsg(msg);
        if (onMarkCompleted) onMarkCompleted(survey.id);
      } else {
        setError(res.error);
      }
    } else if (res.data) {
      const data = res.data;
      // Store survey session
      localStorage.setItem('pp_survey_session', JSON.stringify({
        tgId: data.session_token,
        token: data.session_token,
        pointsReward: data.points_reward,
        surveyId: survey.id,
        surveyName: survey.title,
        oldTier: user?.tier,
        oldPoints: user?.total_points
      }));

      if (data.survey_url) {
        window.open(data.survey_url, '_blank');
        onStartSuccess(); // transition to waiting screen
      } else {
        setError(t("surveyNotConfigured"));
      }
    }
  };

  const getCountryName = (code) => {
    return code === 'SE' ? 'Sverige' : code;
  };

  return (
    <div className="fade-in" style={{ height: "100%", background: C.bg, display: "flex", flexDirection: "column", padding: "40px 20px 24px" }}>
      
      {/* Top back button */}
      <div onClick={onBack} style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 13, color: C.dim, cursor: "pointer", marginBottom: 20 }}>
        <span>← {t("back")}</span>
      </div>

      <div style={{ flex: 1, overflowY: "auto" }}>
        
        {/* Title */}
        <h1 style={{ ...mono(24), color: C.white, marginBottom: 12, lineHeight: 1.3 }}>{survey.title}</h1>
        
        {/* Points Reward Box */}
        <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 14, padding: 16, marginBottom: 16, textAlign: "center" }}>
          <p style={{ margin: "0 0 6px", fontSize: 11, color: C.dim, fontWeight: 500 }}>{t("surveyRewardLabel")}</p>
          <div style={{ display: "flex", justifyContent: "center" }}>
            <PointsChip pts={survey.points_reward} t={t} />
          </div>
        </div>

        {/* Survey Stats Tags */}
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 20 }}>
          <Tag color={meta ? meta.color : C.dim}>🇸🇪 {survey.language}</Tag>
          <Tag color={C.dim}>{survey.loi} {t("surveysSubtitle")}</Tag>
          <Tag color={C.dim}>IR {survey.ir}%</Tag>
          <Tag color={meta ? meta.color : C.dim}>{survey.industry}</Tag>
        </div>

        {/* Completes Progress */}
        <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 14, padding: 14, marginBottom: 16 }}>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: C.dim, marginBottom: 6 }}>
            <span>{t("surveyResponsesCollected")}</span>
            <span>{survey.completes_count} / {survey.completes_goal}</span>
          </div>
          <div style={{ height: 4, background: C.border, borderRadius: 2, position: "relative", overflow: "hidden" }}>
            <div style={{ position: "absolute", left: 0, top: 0, height: "100%", width: `${progressVal * 100}%`, background: C.accent, borderRadius: 2 }} />
          </div>
        </div>

        {/* Details Card */}
        <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 14, padding: "14px 16px", display: "flex", flexDirection: "column", gap: 12 }}>
          <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
            <span style={{ fontSize: 16 }}>⏱</span>
            <span style={{ fontSize: 12, color: C.dim }}>{t("surveyDurationDetail", { loi: survey.loi })}</span>
          </div>
          <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
            <span style={{ fontSize: 16 }}>🎯</span>
            <span style={{ fontSize: 12, color: C.dim }}>{t("surveySpotsDetail", { spots: survey.spots_remaining })}</span>
          </div>
          <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
            <span style={{ fontSize: 16 }}>📍</span>
            <span style={{ fontSize: 12, color: C.dim }}>{t("surveyTargetDetail")}</span>
          </div>
        </div>

        {error && (
          <div style={{ background: `${C.red}18`, border: `1px solid ${C.red}44`, borderRadius: 10, padding: "10px 14px", marginTop: 16, color: C.red, fontSize: 12 }}>
            {error}
          </div>
        )}

      </div>

      {/* Inline message when completed */}
      {(isCompleted || inlineMsg) && (
        <div style={{
          background: `${C.border}55`,
          border: `1px solid ${C.border}`,
          borderRadius: 10,
          padding: "10px 14px",
          marginTop: 12,
          color: C.dim,
          fontSize: 12,
          display: "flex",
          alignItems: "center",
          gap: 8
        }}>
          <span style={{ color: C.accent }}>✓</span>
          <span>{inlineMsg || (lang === 'en' ? "You've already completed this survey" : "Du har redan genomfört denna enkät")}</span>
        </div>
      )}

      {isCompleted ? (
        <button disabled style={{
          background: C.muted, border: "none", borderRadius: 12, padding: 15,
          fontSize: 14, fontWeight: 700, color: C.dim, cursor: "default",
          width: "100%", textAlign: "center", outline: "none", marginTop: 12
        }}>
          {lang === 'en' ? "Completed" : "Genomförd"}
        </button>
      ) : (
        <button onClick={handleStart} disabled={loading} style={{
          background: C.accent, border: "none", borderRadius: 12, padding: 15,
          fontSize: 14, fontWeight: 700, color: "#0C0C0F", cursor: "pointer",
          width: "100%", textAlign: "center", outline: "none", marginTop: 12
        }}>
          {loading ? t("surveyStartProgress") : t("surveyStartBtn")}
        </button>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// WAITING SCREEN (after survey opens)
// ═══════════════════════════════════════════════════════════
function WaitingScreen({ onCompleted }) {
  const { refreshUser, t } = useUser();
  const [checking, setChecking] = useState(false);

  useEffect(() => {
    const onFocus = () => { refreshUser(); };
    window.addEventListener('focus', onFocus);
    return () => window.removeEventListener('focus', onFocus);
  }, []);

  const handleDone = async () => {
    setChecking(true);
    await refreshUser();
    setChecking(false);
    onCompleted();
  };

  return (
    <div className="fade-in" style={{ height: "100%", background: C.bg, display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "40px 20px 24px" }}>
      <div />

      {/* Center animations */}
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 24, textAlign: "center" }}>
        
        {/* Pulsing CSS circle indicator */}
        <div className="pulse-circle" style={{
          width: 80, height: 80, borderRadius: "50%",
          background: C.accentDim, border: `3px solid ${C.accent}`,
          display: "flex", alignItems: "center", justifyContent: "center"
        }}>
          <span style={{ fontSize: 28 }}>📋</span>
        </div>

        <div>
          <h2 style={{ ...mono(20), color: C.white, marginBottom: 8 }}>{t("waitingTitle")}</h2>
          <p style={{ fontSize: 13, color: C.dim, lineHeight: 1.6, padding: "0 20px" }}>
            {t("waitingDesc")}
          </p>
        </div>
      </div>

      <button onClick={handleDone} disabled={checking} style={{
        background: C.accent, border: "none", borderRadius: 12, padding: 15,
        fontSize: 14, fontWeight: 700, color: "#0C0C0F", cursor: "pointer",
        width: "100%", textAlign: "center", outline: "none"
      }}>
        {checking ? t("waitingProgress") : t("doneBtn")}
      </button>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// RESULTS SCREEN
// ═══════════════════════════════════════════════════════════
function ResultsScreen({ onHome, onGoLottery }) {
  const { t } = useUser();
  const [rewardsInfo, setRewardsInfo] = useState(null);

  useEffect(() => {
    const info = localStorage.getItem('pp_survey_completed_reward');
    if (info) {
      setRewardsInfo(JSON.parse(info));
      localStorage.removeItem('pp_survey_completed_reward');
    }
  }, []);

  const ptsEarned = rewardsInfo?.pointsReward || 0;
  const tierChanged = rewardsInfo?.tier && rewardsInfo?.oldTier && rewardsInfo.tier !== rewardsInfo.oldTier;

  return (
    <div className="fade-in" style={{ height: "100%", background: C.bg, display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "40px 20px 24px" }}>
      <div />

      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", padding: 20 }}>
        
        {/* Animated checkmark SVG */}
        <div style={{ width: 80, height: 80, borderRadius: "50%", background: C.accentDim, border: `2px solid ${C.accent}33`, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 24 }} className="scale-up">
          <svg width="36" height="36" fill="none" viewBox="0 0 24 24">
            <path className="checkmark-path" d="M4 12l6 6L20 6" stroke={C.accent} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>

        <h1 style={{ ...mono(26), color: C.white, marginBottom: 10 }}>{t("resultsTitle")}</h1>
        
        {ptsEarned > 0 && (
          <p style={{ fontSize: 14, color: C.accent, fontWeight: 700, marginBottom: 8 }}>
            {t("resultsPtsAdded", { amount: ptsEarned })}
          </p>
        )}
        
        {tierChanged && (
          <p style={{ fontSize: 13, color: C.gold, fontWeight: 600, marginTop: 4 }}>
            {t("resultsTierChanged", { tier: rewardsInfo.tier })}
          </p>
        )}
        
        <p style={{ fontSize: 12, color: C.dim, marginTop: 6, lineHeight: 1.5 }}>
          {t("resultsDesc")}
        </p>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        <button onClick={onHome} style={{
          background: C.accent, border: "none", borderRadius: 12, padding: 14,
          fontSize: 13, fontWeight: 700, color: "#0C0C0F", cursor: "pointer",
          width: "100%", textAlign: "center", outline: "none"
        }}>
          {t("resultsHomeBtn")}
        </button>
        <button onClick={onGoLottery} style={{
          background: "transparent", border: `1px solid ${C.border}`, borderRadius: 12, padding: 14,
          fontSize: 13, fontWeight: 700, color: C.dim, cursor: "pointer",
          width: "100%", textAlign: "center", outline: "none"
        }}>
          {t("resultsQuizBtn")}
        </button>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// PULSES (LOTTERY) SCREEN
// ═══════════════════════════════════════════════════════════
function LotteryScreen({ onNav }) {
  const { user, setUser, t, lang } = useUser();
  const [phase, setPhase] = useState("tickets"); // tickets | knowledge | result
  const [knowledgeAnswer, setKnowledgeAnswer] = useState(null);
  const [submitted, setSubmitted] = useState(false);
  const [countdown, setCountdown] = useState(getNextMondayCountdown());
  const [correct, setCorrect] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown(getNextMondayCountdown());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const primaryId = user?.interests?.[0] || "tech";
  const primaryMeta = INTERESTS.find(i => i.id === primaryId) || INTERESTS[5];
  const kq = KNOWLEDGE_QS[primaryId] || KNOWLEDGE_QS.tech;

  // Prize pool based on interests
  const displayPrizes = user?.interests?.length
    ? user.interests.flatMap(id => (PRIZE_CATALOGUE[id] || []).filter(p => p.pulse).slice(0, 2)).slice(0, 5)
    : PRIZE_CATALOGUE.tech.filter(p => p.pulse);

  const handleSubmit = () => {
    if (knowledgeAnswer === null) return;
    setSubmitted(true);
    const isAnsCorrect = knowledgeAnswer === kq.correct;
    setCorrect(isAnsCorrect);
    
    setTimeout(() => {
      setPhase("result");
      if (isAnsCorrect) {
        const cachedUser = JSON.parse(localStorage.getItem('pp_user'));
        if (cachedUser) {
          cachedUser.pulses_count = (cachedUser.pulses_count || 4) + 1;
          localStorage.setItem('pp_user', JSON.stringify(cachedUser));
          setUser(cachedUser);
        }
      }
    }, 1200);
  };

  const handleBackToTickets = () => {
    setPhase("tickets");
    setKnowledgeAnswer(null);
    setSubmitted(false);
  };

  if (phase === "knowledge") return (
    <div className="fade-in" style={{ height: "100%", background: C.bg, display: "flex", flexDirection: "column", padding: "40px 20px 24px" }}>
      <div onClick={() => setPhase("tickets")} style={{ fontSize: 13, color: C.dim, cursor: "pointer", marginBottom: 20 }}>← {t("back")}</div>

      <div style={{ flex: 1, overflowY: "auto" }}>
        {/* Legal notice */}
        <div style={{ background: C.elevated, border: `1px solid ${C.accent}33`, borderRadius: 14, padding: "14px 16px", marginBottom: 20 }}>
          <div style={{ fontSize: 9, color: C.accent, letterSpacing: "0.14em", textTransform: "uppercase", marginBottom: 6, fontWeight: 700 }}>{t("pulsesLegalTitle")}</div>
          <p style={{ margin: 0, fontSize: 11, color: C.dim, lineHeight: 1.7 }}>
            {t("pulsesLegalDesc")}
          </p>
        </div>

        <div style={{ marginBottom: 8 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
            <div style={{ width: 28, height: 28, borderRadius: 8, background: `${primaryMeta.color}22`, border: `1px solid ${primaryMeta.color}44`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14 }}>{primaryMeta.emoji}</div>
            <Tag color={primaryMeta.color}>{getInterestLabel(primaryId, t)}</Tag>
          </div>
          <h2 style={{ ...mono(18, 600), color: C.white, margin: "0 0 20px", lineHeight: 1.4 }}>{lang === 'en' && kq.qEn ? kq.qEn : kq.q}</h2>

          {(lang === 'en' && kq.optsEn ? kq.optsEn : kq.opts).map((o, i) => {
            const isSelected = knowledgeAnswer === i;
            let borderColor = isSelected ? C.accent : C.border;
            let bg = isSelected ? C.accentDim : C.surface;

            return (
              <div key={i} onClick={() => !submitted && setKnowledgeAnswer(i)} style={{
                display: "flex", alignItems: "center", gap: 14,
                border: `1px solid ${borderColor}`, borderRadius: 12,
                padding: "14px 16px", marginBottom: 8, cursor: submitted ? "default" : "pointer",
                background: bg, transition: "all 0.2s",
              }}>
                <div style={{ width: 18, height: 18, borderRadius: "50%", flexShrink: 0, border: `1.5px solid ${isSelected ? C.accent : C.muted}`, background: isSelected ? C.accent : "transparent", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  {isSelected && <div style={{ width: 7, height: 7, borderRadius: "50%", background: "#0C0C0F" }} />}
                </div>
                <span style={{ fontSize: 13, color: isSelected ? C.white : C.dim, fontWeight: isSelected ? 600 : 400, flex: 1 }}>{o}</span>
              </div>
            );
          })}
        </div>
      </div>

      <button onClick={handleSubmit} disabled={knowledgeAnswer === null || submitted} style={{
        background: knowledgeAnswer !== null && !submitted ? C.accent : C.elevated,
        border: `1px solid ${knowledgeAnswer !== null && !submitted ? "transparent" : C.border}`,
        borderRadius: 12, padding: 14, textAlign: "center",
        fontSize: 13, fontWeight: 700,
        color: knowledgeAnswer !== null && !submitted ? "#0C0C0F" : C.muted,
        cursor: knowledgeAnswer !== null && !submitted ? "pointer" : "default",
        transition: "all 0.2s", width: "100%", outline: "none"
      }}>
        {submitted ? t("pulsesCheckProgress") : t("pulsesSubmitBtn")}
      </button>
    </div>
  );

  if (phase === "result") {
    const correctAnsString = lang === 'en' && kq.optsEn ? kq.optsEn[kq.correct] : kq.opts[kq.correct];
    return (
      <div className="fade-in" style={{ height: "100%", background: C.bg, display: "flex", flexDirection: "column", justifyContent: "center", padding: 24 }}>
        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <div style={{ fontSize: 56, marginBottom: 16 }}>{correct ? "✓" : "✕"}</div>
          <h2 style={{ ...mono(26), color: correct ? C.accent : C.red, margin: "0 0 10px" }}>
            {correct ? t("correct") : t("wrong")}
          </h2>
          <p style={{ margin: 0, fontSize: 13, color: C.dim, lineHeight: 1.7 }}>
            {correct
              ? t("pulsesCorrectDesc")
              : t("pulsesWrongDesc", { answer: correctAnsString })}
          </p>
        </div>

        {correct && (
          <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 14, padding: 16, marginBottom: 20 }}>
            <p style={{ margin: "0 0 12px", fontSize: 10, color: C.dim, letterSpacing: "0.1em", textTransform: "uppercase" }}>{t("pulsesCompeteFor")}</p>
            {displayPrizes.slice(0, 3).map((p, i) => (
              <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 0", borderTop: i > 0 ? `1px solid ${C.border}` : "none" }}>
                <span style={{ fontSize: 12, color: C.white }}>{p.name}</span>
                <Tag color={primaryMeta.color}>{getInterestLabel(primaryMeta.id, t)}</Tag>
              </div>
            ))}
          </div>
        )}

        <button onClick={handleBackToTickets} style={{ background: C.accent, border: "none", borderRadius: 12, padding: 14, textAlign: "center", fontSize: 13, fontWeight: 700, color: "#0C0C0F", cursor: "pointer", outline: "none", width: "100%" }}>
          {t("pulsesBackBtn")}
        </button>
      </div>
    );
  }

  return (
    <div className="fade-in" style={{ height: "100%", display: "flex", flexDirection: "column", background: C.bg }}>
      <div style={{ flex: 1, overflowY: "auto" }}>
        
        <div className="pc-lottery-grid" style={{ display: "flex", flexDirection: "column" }}>
          
          <div className="pc-lottery-left">
            {/* Title */}
            <div style={{ padding: "36px 20px 20px" }}>
              <p style={{ margin: "0 0 4px", fontSize: 10, color: C.dim, letterSpacing: "0.12em", textTransform: "uppercase", fontWeight: 500 }}>{t("pulsesHeader")}</p>
              <h1 style={{ margin: "0 0 18px", ...mono(24), color: C.white }}>{t("myPulsesBtn")}</h1>

              {/* Countdown block */}
              <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 14, padding: "16px 18px", marginBottom: 8 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div>
                    <p style={{ margin: "0 0 3px", fontSize: 10, color: C.dim, letterSpacing: "0.1em", textTransform: "uppercase" }}>{t("pulsesNextDraw")}</p>
                    <p style={{ margin: 0, ...mono(16), color: C.white }}>{getStockholmDateLabel(lang)}</p>
                  </div>
                  <div style={{ display: "flex", gap: 6 }}>
                    {[[countdown.d, t("pulsesD")], [countdown.h, t("pulsesH")], [countdown.m, t("pulsesM")], [countdown.s, t("pulsesS")]].map(([v, l]) => (
                      <div key={l} style={{ background: C.elevated, border: `1px solid ${C.border}`, borderRadius: 8, padding: "6px 8px", textAlign: "center", minWidth: 34 }}>
                        <div style={{ ...mono(15), color: C.gold }}>{v}</div>
                        <div style={{ fontSize: 8, color: C.dim }}>{l}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Knowledge CTA banner */}
              <div style={{ background: C.elevated, border: `1px solid ${C.accent}44`, borderRadius: 14, padding: "14px 16px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10 }}>
                  <div style={{ flex: 1 }}>
                    <p style={{ margin: "0 0 4px", fontSize: 12, fontWeight: 700, color: C.white }}>{t("pulsesCtaTitle")}</p>
                    <p style={{ margin: 0, fontSize: 11, color: C.dim, lineHeight: 1.5 }}>
                      {t("pulsesCtaDesc", { interest: getInterestLabel(primaryId, t) })}
                    </p>
                  </div>
                  <div onClick={() => setPhase("knowledge")} style={{ background: C.accent, borderRadius: 10, padding: "8px 14px", fontSize: 11, fontWeight: 700, color: "#0C0C0F", cursor: "pointer", whiteSpace: "nowrap" }}>
                    {t("pulsesCtaBtn")}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="pc-lottery-right">
            <Divider className="pc-divider" />

            {/* Prize Pool details */}
            <div style={{ padding: "16px 20px 8px" }}>
              <p style={{ margin: "0 0 4px", fontSize: 10, color: C.dim, letterSpacing: "0.12em", textTransform: "uppercase", fontWeight: 500 }}>
                {t("pulsesPoolTitle")}
              </p>
              <p style={{ margin: "0 0 14px", fontSize: 11, color: C.dim }}>
                {t("pulsesPoolDesc")}
              </p>
              
              {displayPrizes.map((p, i) => {
                const interestId = user?.interests?.find(id => (PRIZE_CATALOGUE[id] || []).some(x => x.name === p.name));
                const meta = INTERESTS.find(x => x.id === interestId) || primaryMeta;
                return (
                  <div key={p.name + i}>
                    <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "13px 0" }}>
                      <div style={{ width: 34, height: 34, borderRadius: 9, background: `${meta.color}22`, border: `1px solid ${meta.color}33`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, flexShrink: 0 }}>
                        {meta.emoji}
                      </div>
                      <div style={{ flex: 1 }}>
                        <p style={{ margin: "0 0 4px", fontSize: 13, fontWeight: 600, color: C.white }}>{p.name}</p>
                        <Tag color={meta.color}>{getInterestLabel(meta.id, t)}</Tag>
                      </div>
                    </div>
                    {i < displayPrizes.length - 1 && <Divider className="pc-divider" />}
                  </div>
                );
              })}
            </div>

            <div style={{ padding: "12px 20px 20px" }}>
              <div onClick={() => onNav("surveys")} style={{ border: `1px solid ${C.border}`, borderRadius: 12, padding: 14, textAlign: "center", fontSize: 12, color: C.dim, cursor: "pointer", fontWeight: 600 }}>
                {t("pulsesPoolMoreBtn")}
              </div>
            </div>
          </div>

        </div>

      </div>
      <BottomNav active="lottery" onNav={onNav} />
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// REWARDS SCREEN
// ═══════════════════════════════════════════════════════════
function RewardsScreen({ onNav }) {
  const { user, refreshPoints, t, lang } = useUser();
  const [activeTab, setActiveTab] = useState('catalogue'); // 'catalogue' | 'redeem' | 'history'
  
  // Redeem Cash States
  const [pointsToRedeem, setPointsToRedeem] = useState(500);
  const [payoutMethod, setPayoutMethod] = useState('swish'); // 'gift_card' | 'swish' | 'bank_transfer'
  const [swishNumber, setSwishNumber] = useState('');
  const [bankName, setBankName] = useState('');
  const [clearingNumber, setClearingNumber] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [giftCardBrand, setGiftCardBrand] = useState('amazon');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState('');

  // History States
  const [history, setHistory] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [historyError, setHistoryError] = useState('');

  // Prize Catalogue States
  const [confirmRedeem, setConfirmRedeem] = useState(null); // { name, pts }
  const [actionLoading, setActionLoading] = useState(false);
  const [redeemSuccess, setRedeemSuccess] = useState('');

  const fetchHistory = async () => {
    setLoadingHistory(true);
    setHistoryError('');
    const { data, error } = await api.redemptions();
    setLoadingHistory(false);
    if (error) {
      setHistoryError(error);
    } else {
      setHistory(data || []);
    }
  };

  useEffect(() => {
    if (activeTab === 'history') {
      fetchHistory();
    }
  }, [activeTab]);

  const handleSubmitRedemption = async (e) => {
    e.preventDefault();
    setFormError('');
    setFormSuccess('');

    const pointsNum = parseInt(pointsToRedeem, 10);
    if (isNaN(pointsNum) || pointsNum < 500) {
      setFormError(lang === 'en' ? 'Minimum redemption is 500 points' : 'Minst 500 poäng krävs');
      return;
    }
    if (pointsNum > (user?.total_points ?? 0)) {
      setFormError(lang === 'en' ? 'Insufficient points' : 'Otillräckligt poängsaldo');
      return;
    }

    let details = '';
    if (payoutMethod === 'swish') {
      if (!swishNumber.trim()) {
        setFormError(lang === 'en' ? 'Please enter your Swish number' : 'Vänligen ange ditt Swish-nummer');
        return;
      }
      details = `Swish: ${swishNumber}`;
    } else if (payoutMethod === 'bank_transfer') {
      if (!bankName.trim() || !clearingNumber.trim() || !accountNumber.trim()) {
        setFormError(lang === 'en' ? 'Please fill in all bank details' : 'Vänligen fyll i alla bankuppgifter');
        return;
      }
      details = `${bankName} (Clearing: ${clearingNumber}, Account: ${accountNumber})`;
    } else if (payoutMethod === 'gift_card') {
      details = `Gift card: ${giftCardBrand}`;
    }

    setSubmitting(true);
    const { data, error } = await api.requestRedemption({
      points: pointsNum,
      method: payoutMethod,
      note: details
    });
    setSubmitting(false);

    if (error) {
      setFormError(error);
    } else {
      setFormSuccess(lang === 'en' ? 'Redemption requested successfully!' : 'Utbetalning har begärts!');
      await refreshPoints();
      setPointsToRedeem(500);
      setSwishNumber('');
      setBankName('');
      setClearingNumber('');
      setAccountNumber('');
      setTimeout(() => {
        setActiveTab('history');
        setFormSuccess('');
      }, 1500);
    }
  };

  const handleRedeemCatalogPrize = async () => {
    if (!confirmRedeem) return;
    setActionLoading(true);
    const { name, pts } = confirmRedeem;
    const { error } = await api.redeemPrizeMock(name, pts);
    setActionLoading(false);
    
    if (error) {
      alert(error);
      setConfirmRedeem(null);
    } else {
      setRedeemSuccess(t("rewardsRedeemSuccess", { prize: name }));
      setConfirmRedeem(null);
      await refreshPoints();
      setTimeout(() => {
        setRedeemSuccess('');
      }, 4000);
    }
  };

  const getMethodLabel = (method) => {
    const map = {
      swish: 'Swish',
      gift_card: lang === 'en' ? 'Gift Card' : 'Presentkort',
      bank_transfer: lang === 'en' ? 'Bank Transfer' : 'Banköverföring'
    };
    return map[method] || method;
  };

  const getStatusDetails = (status) => {
    const map = {
      pending: {
        text: lang === 'en' ? 'Pending' : 'Väntar',
        color: '#F59E0B',
        bg: '#F59E0B15',
        border: '1px solid #F59E0B33'
      },
      approved: {
        text: lang === 'en' ? 'Approved' : 'Godkänd',
        color: '#5B8EFF',
        bg: '#5B8EFF15',
        border: '1px solid #5B8EFF33'
      },
      paid: {
        text: lang === 'en' ? 'Paid' : 'Utbetald',
        color: '#C8F04A',
        bg: '#C8F04A15',
        border: '1px solid #C8F04A33'
      },
      rejected: {
        text: lang === 'en' ? 'Rejected' : 'Avvisad',
        color: '#FF5A5A',
        bg: '#FF5A5A15',
        border: '1px solid #FF5A5A33'
      }
    };
    return map[status] || { text: status, color: C.dim, bg: `${C.border}55`, border: `1px solid ${C.border}` };
  };

  const userInterests = user?.interests || [];
  const sortedInterests = [...INTERESTS].sort((a, b) => {
    const aVal = userInterests.includes(a.id) ? 1 : 0;
    const bVal = userInterests.includes(b.id) ? 1 : 0;
    return bVal - aVal;
  });

  const renderCatalogue = () => {
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 16, padding: "0 20px 20px" }}>
        {redeemSuccess && (
          <div style={{ background: `${C.accent}15`, border: `1px solid ${C.accent}44`, borderRadius: 12, padding: "12px 14px", color: C.accent, fontSize: 12, display: "flex", alignItems: "center", gap: 8 }}>
            <span>✓</span>
            <span>{redeemSuccess}</span>
          </div>
        )}
        
        {sortedInterests.map(interest => {
          const prizes = PRIZE_CATALOGUE[interest.id] || [];
          if (prizes.length === 0) return null;
          const isUserInterest = userInterests.includes(interest.id);

          return (
            <div key={interest.id} style={{ background: C.surface, border: `1px solid ${isUserInterest ? C.accent + '22' : C.border}`, borderRadius: 16, padding: 16 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
                <span style={{ fontSize: 20 }}>{interest.emoji}</span>
                <span style={{ fontSize: 13, fontWeight: 700, color: C.white }}>{interest.label}</span>
                {isUserInterest && (
                  <span style={{ fontSize: 8, fontWeight: 700, color: C.accent, background: `${C.accent}12`, border: `1px solid ${C.accent}33`, padding: "2px 6px", borderRadius: 4, textTransform: "uppercase" }}>
                    {lang === 'en' ? 'My Interest' : 'Mitt Intresse'}
                  </span>
                )}
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {prizes.map((p, idx) => {
                  const canAfford = (user?.total_points ?? 0) >= p.pts;
                  return (
                    <div key={p.name + idx} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "10px 0", borderTop: idx > 0 ? `1px solid ${C.border}` : "none" }}>
                      <div style={{ flex: 1, minWidth: 0, paddingRight: 10 }}>
                        <span style={{ fontSize: 12, color: C.white, display: "block", fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{p.name}</span>
                        <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 4 }}>
                          <span style={{ fontSize: 10, color: C.accent, fontWeight: 700 }}>{p.pts} pts</span>
                          {p.pulse && (
                            <span style={{ fontSize: 8, color: C.gold, background: `${C.gold}12`, border: `1px solid ${C.gold}33`, padding: "1px 4px", borderRadius: 3, textTransform: "uppercase" }}>
                              {t("rewardsPulseLabel") || 'Pulse Draw'}
                            </span>
                          )}
                        </div>
                      </div>
                      <button 
                        type="button"
                        onClick={() => setConfirmRedeem({ name: p.name, pts: p.pts })}
                        disabled={!canAfford}
                        style={{
                          background: canAfford ? C.accent : C.muted,
                          color: canAfford ? "#0C0C0F" : C.dim,
                          border: "none",
                          borderRadius: 8,
                          padding: "6px 12px",
                          fontSize: 11,
                          fontWeight: 700,
                          cursor: canAfford ? "pointer" : "default",
                          transition: "all 0.2s"
                        }}
                      >
                        {canAfford ? (t("rewardsRedeemBtn") || 'Lös in') : `${p.pts - (user?.total_points ?? 0)} pts till`}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  const renderRedeemCash = () => {
    const hasEnoughPoints = (user?.total_points ?? 0) >= 500;

    if (!hasEnoughPoints) {
      return (
        <div style={{ padding: "0 20px 20px" }}>
          <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 14, padding: "16px 18px", marginBottom: 20 }}>
            <p style={{ margin: "0 0 4px", fontSize: 10, color: C.dim, letterSpacing: "0.1em", textTransform: "uppercase" }}>
              {lang === 'en' ? 'Available Balance' : 'Tillgängligt saldo'}
            </p>
            <div style={{ display: "flex", alignItems: "baseline", gap: 5 }}>
              <span style={{ ...mono(28), color: C.white }}>{(user?.total_points ?? 0).toLocaleString()}</span>
              <span style={{ fontSize: 12, color: C.dim }}>{t("pts").toUpperCase()}</span>
            </div>
          </div>
          <div style={{ background: `${C.red}12`, border: `1px solid ${C.red}33`, borderRadius: 14, padding: "20px 18px", textAlign: "center" }}>
            <span style={{ fontSize: 28, display: "block", marginBottom: 10 }}>🔒</span>
            <p style={{ margin: "0 0 6px", fontSize: 13, fontWeight: 700, color: C.white }}>
              {lang === 'en' ? 'At least 500 points required' : 'Minst 500 poäng krävs'}
            </p>
            <p style={{ margin: 0, fontSize: 12, color: C.dim, lineHeight: 1.6 }}>
              {lang === 'en' 
                ? 'You need at least 500 points to redeem. Keep going!' 
                : 'Du behöver minst 500 poäng för att ta ut kontanter. Fortsätt svara!'}
            </p>
          </div>
        </div>
      );
    }

    return (
      <form onSubmit={handleSubmitRedemption} style={{ display: "flex", flexDirection: "column", gap: 14, padding: "0 20px 20px" }}>
        {formSuccess && (
          <div style={{ background: `${C.accent}15`, border: `1px solid ${C.accent}44`, borderRadius: 12, padding: "12px 14px", color: C.accent, fontSize: 12, display: "flex", alignItems: "center", gap: 8 }}>
            <span>✓</span>
            <span>{formSuccess}</span>
          </div>
        )}
        
        {formError && (
          <div style={{ background: `${C.red}18`, border: `1px solid ${C.red}44`, borderRadius: 12, padding: "12px 14px", color: C.red, fontSize: 12 }}>
            {formError}
          </div>
        )}

        <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 14, padding: "16px 18px" }}>
          <p style={{ margin: "0 0 4px", fontSize: 10, color: C.dim, letterSpacing: "0.1em", textTransform: "uppercase" }}>
            {lang === 'en' ? 'Available Balance' : 'Tillgängligt saldo'}
          </p>
          <div style={{ display: "flex", alignItems: "baseline", gap: 5 }}>
            <span style={{ ...mono(28), color: C.white }}>{(user?.total_points ?? 0).toLocaleString()}</span>
            <span style={{ fontSize: 12, color: C.dim }}>{t("pts").toUpperCase()}</span>
          </div>
        </div>

        <div>
          <label style={{ fontSize: 10, color: C.dim, textTransform: "uppercase", fontWeight: 600, letterSpacing: "0.05em", display: "block", marginBottom: 6 }}>
            {lang === 'en' ? 'How many points?' : 'Hur många poäng?'}
          </label>
          <input 
            type="number" 
            min={500} 
            max={user?.total_points} 
            value={pointsToRedeem} 
            onChange={(e) => {
              const val = parseInt(e.target.value, 10);
              setPointsToRedeem(isNaN(val) ? '' : val);
            }}
            style={{ width: "100%", background: C.surface, border: `1px solid ${C.border}`, borderRadius: 10, padding: 12, fontSize: 14, color: C.white, outline: "none" }} 
          />
          <div style={{ marginTop: 6, fontSize: 11, color: C.accent, fontWeight: 700, display: "flex", justifyContent: "space-between" }}>
            <span>= ~{typeof pointsToRedeem === 'number' ? (pointsToRedeem * 0.01).toFixed(2) : '0.00'} SEK</span>
            <span style={{ color: C.dim, fontWeight: 400 }}>
              {lang === 'en' ? '1000 pts ≈ 10 SEK' : '1000 poäng ≈ 10 SEK'}
            </span>
          </div>
        </div>

        <div>
          <label style={{ fontSize: 10, color: C.dim, textTransform: "uppercase", fontWeight: 600, letterSpacing: "0.05em", display: "block", marginBottom: 6 }}>
            {lang === 'en' ? 'Payout Method' : 'Utbetalningsmetod'}
          </label>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8 }}>
            {[
              { id: 'swish', label: 'Swish', emoji: '📱' },
              { id: 'gift_card', label: lang === 'en' ? 'Gift Card' : 'Presentkort', emoji: '🎟️' },
              { id: 'bank_transfer', label: lang === 'en' ? 'Bank Transfer' : 'Överföring', emoji: '🏦' }
            ].map(method => {
              const selected = payoutMethod === method.id;
              return (
                <div key={method.id} onClick={() => setPayoutMethod(method.id)} style={{
                  background: C.surface,
                  border: `1px solid ${selected ? C.accent : C.border}`,
                  borderRadius: 12, padding: "12px 8px",
                  textAlign: "center", cursor: "pointer", transition: "all 0.15s"
                }}>
                  <div style={{ fontSize: 18, marginBottom: 4 }}>{method.emoji}</div>
                  <div style={{ fontSize: 11, fontWeight: 700, color: selected ? C.accent : C.white }}>{method.label}</div>
                </div>
              );
            })}
          </div>
        </div>

        {payoutMethod === 'swish' && (
          <div>
            <label style={{ fontSize: 10, color: C.dim, textTransform: "uppercase", fontWeight: 600, letterSpacing: "0.05em", display: "block", marginBottom: 6 }}>
              {lang === 'en' ? 'Swish Number' : 'Swish-nummer'}
            </label>
            <input 
              type="text" 
              placeholder="e.g. 0701234567" 
              value={swishNumber} 
              onChange={(e) => setSwishNumber(e.target.value)} 
              style={{ width: "100%", background: C.surface, border: `1px solid ${C.border}`, borderRadius: 10, padding: 12, fontSize: 13, color: C.white, outline: "none" }} 
            />
          </div>
        )}

        {payoutMethod === 'bank_transfer' && (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <div>
              <label style={{ fontSize: 10, color: C.dim, textTransform: "uppercase", fontWeight: 600, letterSpacing: "0.05em", display: "block", marginBottom: 4 }}>
                {lang === 'en' ? 'Bank Name' : 'Bankens namn'}
              </label>
              <input 
                type="text" 
                placeholder="e.g. Swedbank" 
                value={bankName} 
                onChange={(e) => setBankName(e.target.value)} 
                style={{ width: "100%", background: C.surface, border: `1px solid ${C.border}`, borderRadius: 10, padding: 12, fontSize: 13, color: C.white, outline: "none" }} 
              />
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <div style={{ flex: 1 }}>
                <label style={{ fontSize: 10, color: C.dim, textTransform: "uppercase", fontWeight: 600, letterSpacing: "0.05em", display: "block", marginBottom: 4 }}>
                  {lang === 'en' ? 'Clearing No.' : 'Clearingnr'}
                </label>
                <input 
                  type="text" 
                  placeholder="8327" 
                  value={clearingNumber} 
                  onChange={(e) => setClearingNumber(e.target.value)} 
                  style={{ width: "100%", background: C.surface, border: `1px solid ${C.border}`, borderRadius: 10, padding: 12, fontSize: 13, color: C.white, outline: "none" }} 
                />
              </div>
              <div style={{ flex: 2 }}>
                <label style={{ fontSize: 10, color: C.dim, textTransform: "uppercase", fontWeight: 600, letterSpacing: "0.05em", display: "block", marginBottom: 4 }}>
                  {lang === 'en' ? 'Account No.' : 'Kontonr'}
                </label>
                <input 
                  type="text" 
                  placeholder="912 345 678-9" 
                  value={accountNumber} 
                  onChange={(e) => setAccountNumber(e.target.value)} 
                  style={{ width: "100%", background: C.surface, border: `1px solid ${C.border}`, borderRadius: 10, padding: 12, fontSize: 13, color: C.white, outline: "none" }} 
                />
              </div>
            </div>
          </div>
        )}

        {payoutMethod === 'gift_card' && (
          <div>
            <label style={{ fontSize: 10, color: C.dim, textTransform: "uppercase", fontWeight: 600, letterSpacing: "0.05em", display: "block", marginBottom: 6 }}>
              {lang === 'en' ? 'Select Gift Card' : 'Välj presentkort'}
            </label>
            <select 
              value={giftCardBrand} 
              onChange={(e) => setGiftCardBrand(e.target.value)}
              style={{ width: "100%", background: C.surface, border: `1px solid ${C.border}`, borderRadius: 10, padding: 12, fontSize: 13, color: C.white, outline: "none" }}
            >
              <option value="amazon">Amazon SE</option>
              <option value="spotify">Spotify SE</option>
              <option value="steam">Steam</option>
              <option value="hm">H&M Sweden</option>
            </select>
          </div>
        )}

        <button type="submit" disabled={submitting} style={{
          background: C.accent, border: "none", borderRadius: 12, padding: 14,
          fontSize: 13, fontWeight: 700, color: "#0C0C0F", cursor: "pointer",
          marginTop: 10, width: "100%", textAlign: "center", outline: "none",
        }}>
          {submitting ? t("loading") : (lang === 'en' ? 'Request Payout' : 'Begär utbetalning')}
        </button>
      </form>
    );
  };

  const renderHistory = () => {
    if (loadingHistory) {
      return (
        <div style={{ textAlign: "center", padding: "40px 20px", color: C.dim, fontSize: 13 }}>
          {t("loading")}
        </div>
      );
    }

    if (historyError) {
      return (
        <div style={{ background: `${C.red}18`, border: `1px solid ${C.red}44`, borderRadius: 12, padding: "12px 14px", margin: "0 20px 20px", color: C.red, fontSize: 12 }}>
          {historyError}
        </div>
      );
    }

    if (history.length === 0) {
      return (
        <div style={{ textAlign: "center", padding: "60px 20px", color: C.dim, fontSize: 13 }}>
          {lang === 'en' ? 'No payout requests yet.' : 'Inga utbetalningar än.'}
        </div>
      );
    }

    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 12, padding: "0 20px 20px" }}>
        {history.map((entry) => {
          const status = getStatusDetails(entry.status);
          const dateStr = new Date(entry.created_at).toLocaleDateString(lang === 'en' ? 'en-US' : 'sv-SE', {
            year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
          });

          return (
            <div key={entry.id} style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 14, padding: 14 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 8 }}>
                <div>
                  <span style={{ fontSize: 13, fontWeight: 700, color: C.white, display: "block" }}>
                    {getMethodLabel(entry.method)}
                  </span>
                  <span style={{ fontSize: 10, color: C.dim }}>{dateStr}</span>
                </div>
                <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 4 }}>
                  <span style={{ ...mono(13), color: C.white }}>
                    -{entry.points_requested.toLocaleString()} pts
                  </span>
                  <span style={{ fontSize: 10, color: C.accent, fontWeight: 600 }}>
                    ≈ {(entry.points_requested * 0.01).toFixed(2)} SEK
                  </span>
                </div>
              </div>

              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 8, borderTop: `1px solid ${C.border}`, paddingTop: 8 }}>
                <span style={{ fontSize: 10, color: C.dim, fontStyle: "italic", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", maxWidth: "60%" }}>
                  {entry.note}
                </span>
                <span style={{ 
                  fontSize: 9, fontWeight: 700, color: status.color, 
                  background: status.bg, border: status.border, 
                  padding: "2px 8px", borderRadius: 6, textTransform: "uppercase" 
                }}>
                  {status.text}
                </span>
              </div>

              {entry.status === 'rejected' && entry.note && (
                <div style={{ background: `${C.red}10`, border: `1px solid ${C.red}22`, borderRadius: 8, padding: 8, marginTop: 8, color: C.red, fontSize: 11 }}>
                  <strong>{lang === 'en' ? 'Reason: ' : 'Orsak: '}</strong>
                  {entry.note.includes('Rejection reason:') ? entry.note.split('Rejection reason:')[1].trim() : entry.note}
                </div>
              )}
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <div className="fade-in" style={{ height: "100%", display: "flex", flexDirection: "column", background: C.bg }}>
      <div style={{ flex: 1, overflowY: "auto", display: "flex", flexDirection: "column" }}>
        
        {/* Header */}
        <div style={{ padding: "36px 20px 20px" }}>
          <p style={{ margin: "0 0 4px", fontSize: 10, color: C.dim, letterSpacing: "0.12em", textTransform: "uppercase", fontWeight: 500 }}>
            {t("rewardsHeader")}
          </p>
          <h1 style={{ margin: "0 0 18px", ...mono(24), color: C.white }}>
            {t("rewardsSub")}
          </h1>
        </div>

        {/* Segmented Sub Tabs */}
        <div style={{ display: "flex", background: C.surface, border: `1px solid ${C.border}`, borderRadius: 12, padding: 4, margin: "0 20px 20px", flexShrink: 0 }}>
          {[
            { id: 'catalogue', label: lang === 'en' ? 'Catalogue' : 'Katalog' },
            { id: 'redeem', label: lang === 'en' ? 'Redeem Cash' : 'Ta ut pengar' },
            { id: 'history', label: lang === 'en' ? 'History' : 'Historik' }
          ].map(tab => {
            const active = activeTab === tab.id;
            return (
              <div key={tab.id} onClick={() => setActiveTab(tab.id)} style={{
                flex: 1, padding: "8px 12px", borderRadius: 8, textAlign: "center", fontSize: 12, fontWeight: active ? 700 : 500,
                color: active ? C.white : C.dim, background: active ? C.elevated : "transparent", cursor: "pointer", transition: "all 0.2s"
              }}>
                {tab.label}
              </div>
            );
          })}
        </div>

        {/* Tab Contents */}
        <div style={{ flex: 1 }}>
          {activeTab === 'catalogue' && renderCatalogue()}
          {activeTab === 'redeem' && renderRedeemCash()}
          {activeTab === 'history' && renderHistory()}
        </div>

      </div>

      {/* Confirm Redeem Modal */}
      {confirmRedeem && (
        <div style={{
          position: "absolute", top: 0, left: 0, right: 0, bottom: 0,
          background: "rgba(12, 12, 15, 0.9)", zIndex: 10000,
          display: "flex", alignItems: "center", justifyContent: "center", padding: 24
        }}>
          <div style={{
            background: C.surface, border: `1px solid ${C.border}`,
            borderRadius: 18, padding: 20, width: "100%", maxWidth: 320,
            boxShadow: "0 12px 36px rgba(0,0,0,0.6)"
          }}>
            <h3 style={{ ...mono(16), color: C.white, margin: "0 0 8px" }}>
              {lang === 'en' ? 'Confirm Payout' : 'Bekräfta uttag'}
            </h3>
            <p style={{ margin: "0 0 20px", fontSize: 12, color: C.dim, lineHeight: 1.5 }}>
              {lang === 'en' 
                ? `Are you sure you want to redeem "${confirmRedeem.name}" for ${confirmRedeem.pts} points?` 
                : `Är du säker på att du vill lösa in "${confirmRedeem.name}" för ${confirmRedeem.pts} poäng?`}
            </p>
            <div style={{ display: "flex", gap: 10 }}>
              <button 
                type="button"
                disabled={actionLoading}
                onClick={() => setConfirmRedeem(null)} 
                style={{ flex: 1, background: "transparent", border: `1px solid ${C.border}`, borderRadius: 10, padding: 12, fontSize: 12, fontWeight: 700, color: C.white, cursor: "pointer" }}
              >
                {t("cancel")}
              </button>
              <button 
                type="button"
                disabled={actionLoading}
                onClick={handleRedeemCatalogPrize} 
                style={{ flex: 1, background: C.accent, border: "none", borderRadius: 10, padding: 12, fontSize: 12, fontWeight: 700, color: "#0C0C0F", cursor: "pointer" }}
              >
                {actionLoading ? t("loading") : (lang === 'en' ? 'Redeem' : 'Lös in')}
              </button>
            </div>
          </div>
        </div>
      )}

      <BottomNav active="rewards" onNav={onNav} />
    </div>
  );
}
// PROFILE SCREEN (multi tab, interests editor)
// ═══════════════════════════════════════════════════════════
function ProfileScreen({ onNav }) {
  const { user, refreshUser, t, lang } = useUser();
  const [tab, setTab] = useState("historik");
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [tempInterests, setTempInterests] = useState([]);
  
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteSent, setInviteSent] = useState(false);

  const handleOpenEditModal = () => {
    setTempInterests(user?.interests || []);
    setEditModalOpen(true);
  };

  const handleToggleModalInterest = (id) => {
    setTempInterests(s => s.includes(id) ? s.filter(x => x !== id) : s.length < 4 ? [...s, id] : s);
  };

  const handleSaveInterests = async () => {
    await api.updateInterestsMock(tempInterests);
    await refreshUser();
    setEditModalOpen(false);
  };

  const handleSendInvite = (e) => {
    e.preventDefault();
    if (!inviteEmail) return;
    setInviteSent(true);
    setInviteEmail('');
  };

  // Mock static / semi-dynamic data
  const leaderboard = [
    { name: "Maja L.",    streak: 8, pts: 3400, you: false, friend: true  },
    { name: "Erik S.",    streak: 6, pts: 2800, you: false, friend: true  },
    { name: user?.full_name ? `${user.full_name.split(' ')[0]} ${user.full_name.split(' ')[1]?.[0] || ''}.` : "Du", streak: 3, pts: user?.total_points || 0, you: true,  friend: false },
    { name: "Sofia K.",   streak: 3, pts: 1100, you: false, friend: false },
    { name: "Omar A.",    streak: 2, pts: 900,  you: false, friend: false },
    { name: "Lin J.",     streak: 1, pts: 600,  you: false, friend: false },
  ].sort((a, b) => b.pts - a.pts);

  const friends = [
    { name: "Maja Lindqvist", pts: 3400, streak: 8, status: "active",  initials: "ML", color: "#7C6EFF" },
    { name: "Erik Svensson",  pts: 2800, streak: 6, status: "active",  initials: "ES", color: "#06D6A0" },
    { name: "Sara Björk",     pts: 0,    streak: 0, status: "pending", initials: "SB", color: C.muted  },
  ];

  const completedCount = user?.recent_transactions?.filter(tData => tData.amount > 0 && !tData.description.includes("Bjud in")).length || 0;
  const partner = PARTNERS.find(p => p.id === user?.partner_id);

  if (editModalOpen) {
    return (
      <div className="fade-in" style={{ height: "100%", background: C.bg, display: "flex", flexDirection: "column", padding: "40px 20px 24px" }}>
        <div onClick={() => setEditModalOpen(false)} style={{ fontSize: 13, color: C.dim, cursor: "pointer", marginBottom: 24 }}>← {t("cancel")}</div>
        <h2 style={{ ...mono(20), color: C.white, margin: "0 0 6px" }}>{t("profileEditTitle")}</h2>
        <p style={{ margin: "0 0 20px", fontSize: 12, color: C.dim }}>{t("profileEditDesc")}</p>
        
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8, flex: 1, alignContent: "start" }}>
          {INTERESTS.map(({ id, emoji, color }) => {
            const active = tempInterests.includes(id);
            return (
              <div key={id} onClick={() => handleToggleModalInterest(id)} style={{ background: active ? `${color}22` : C.elevated, border: `1px solid ${active ? color + "88" : C.border}`, borderRadius: 12, padding: "10px 6px", textAlign: "center", cursor: "pointer", transition: "all 0.15s" }}>
                <div style={{ fontSize: 20, marginBottom: 4 }}>{emoji}</div>
                <div style={{ fontSize: 9, fontWeight: 700, color: active ? color : C.dim, lineHeight: 1.2 }}>{getInterestLabel(id, t)}</div>
                {active && <div style={{ marginTop: 4, display: "flex", justifyContent: "center" }}><CheckIcon color={color} /></div>}
              </div>
            );
          })}
        </div>
        
        <button onClick={handleSaveInterests} style={{ background: C.accent, border: "none", borderRadius: 12, padding: 14, textAlign: "center", fontSize: 13, fontWeight: 700, color: "#0C0C0F", cursor: "pointer", width: "100%", outline: "none" }}>
          {t("save")}
        </button>
      </div>
    );
  }

  return (
    <div className="fade-in" style={{ height: "100%", display: "flex", flexDirection: "column", background: C.bg }}>
      <div style={{ flex: 1, overflowY: "auto" }}>
        
        <div className="pc-profile-grid" style={{ display: "flex", flexDirection: "column" }}>
          
          <div className="pc-profile-left">
            {/* Header */}
            <div style={{ padding: "36px 20px 18px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                <div>
                  <p style={{ margin: "0 0 4px", fontSize: 10, color: C.dim, letterSpacing: "0.12em", textTransform: "uppercase", fontWeight: 500 }}>{t("profileHeader")}</p>
                  <h1 style={{ margin: 0, ...mono(22), color: C.white }}>{user?.full_name}</h1>
                  <p style={{ margin: "3px 0 0", fontSize: 11, color: C.dim }}>{user?.email}</p>
                </div>
                <Tag color={C.gold}>{user?.tier}</Tag>
              </div>
            </div>

            {/* Stats Grid */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr", gap: 6, margin: "0 16px 8px" }}>
              {[
                [user?.total_points?.toLocaleString(lang === 'en' ? "en-US" : "sv-SE") || "0", t("points"), C.accent],
                [String(8 + completedCount), t("surveys"), C.white],
                [String(user?.pulses_count || 4), t("pulses"), C.gold],
                ["3v", t("streak"), C.blue]
              ].map(([v, l, col]) => (
                <div key={l} style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 12, padding: "12px 6px", textAlign: "center" }}>
                  <div style={{ ...mono(15), color: col }}>{v}</div>
                  <div style={{ fontSize: 8, color: C.dim, marginTop: 3, letterSpacing: "0.06em", textTransform: "uppercase" }}>{l}</div>
                </div>
              ))}
            </div>

            {/* Interests Selection Box */}
            <div style={{ margin: "0 16px 14px", background: C.surface, border: `1px solid ${C.border}`, borderRadius: 14, padding: "14px 16px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                <p style={{ margin: 0, fontSize: 12, fontWeight: 700, color: C.white }}>{t("profileMyInterests")}</p>
                <span onClick={handleOpenEditModal} style={{ fontSize: 11, color: C.accent, fontWeight: 600, cursor: "pointer" }}>{t("profileEditTitle")}</span>
              </div>
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                {user?.interests?.length > 0 ? user.interests.map(id => {
                  const meta = INTERESTS.find(i => i.id === id);
                  return meta ? (
                    <div key={id} style={{ display: "flex", alignItems: "center", gap: 5, padding: "5px 9px", background: `${meta.color}18`, border: `1px solid ${meta.color}44`, borderRadius: 8 }}>
                      <span style={{ fontSize: 12 }}>{meta.emoji}</span>
                      <span style={{ fontSize: 10, color: meta.color, fontWeight: 600 }}>{getInterestLabel(meta.id, t)}</span>
                    </div>
                  ) : null;
                }) : <p style={{ margin: 0, fontSize: 12, color: C.dim }}>{t("profileNoInterests")}</p>}
              </div>
            </div>

            {/* Supporting Partner Badge Info */}
            {partner && (
              <div style={{ margin: "0 16px 14px", background: C.surface, border: `1px solid ${C.border}`, borderRadius: 14, padding: "12px 14px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <span style={{ fontSize: 20 }}>{partner.emoji}</span>
                  <div>
                    <p style={{ margin: 0, fontSize: 12, color: C.white, fontWeight: 600 }}>{t("profilePartnerSupports", { partner: partner.name })}</p>
                    <p style={{ margin: "2px 0 0", fontSize: 10, color: C.dim }}>{t("profilePartnerDesc", { partner: partner.name })}</p>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="pc-profile-right">
            {/* Tab switch bar */}
            <div style={{ display: "flex", margin: "0 16px 12px", background: C.elevated, borderRadius: 10, padding: 3 }}>
              {[["historik", t("profileHistoryTab")], ["vänner", t("profileFriendsTab")], ["leaderboard", t("profileLeaderboardTab")]].map(([id, label]) => (
                <div key={id} onClick={() => setTab(id)} style={{ flex: 1, textAlign: "center", padding: "8px 4px", borderRadius: 8, background: tab === id ? C.surface : "transparent", fontSize: 10, fontWeight: 700, color: tab === id ? C.white : C.dim, cursor: "pointer", transition: "all 0.2s" }}>
                  {label}
                </div>
              ))}
            </div>

            {/* ── TAB: HISTORIK ── */}
            {tab === "historik" && (
              <div style={{ marginTop: 4 }}>
                <Divider className="pc-divider" />
                {!user?.recent_transactions?.length ? (
                  <p style={{ textAlign: "center", padding: "24px", color: C.dim, fontSize: 12 }}>{t("profileHistoryEmpty")}</p>
                ) : (
                  user.recent_transactions.map((h, i) => {
                    const isPositive = h.amount > 0;
                    
                    let dateStr = h.date;
                    try {
                      const txDate = new Date(h.date);
                      if (!isNaN(txDate.getTime())) {
                        const now = new Date();
                        if (txDate.toDateString() === now.toDateString()) {
                          dateStr = lang === 'en' ? "Today" : "Idag";
                        } else if (txDate.toDateString() === new Date(now - 86400000).toDateString()) {
                          dateStr = lang === 'en' ? "Yesterday" : "Igår";
                        } else {
                          const options = { day: 'numeric', month: 'short' };
                          dateStr = txDate.toLocaleDateString(lang === 'en' ? "en-US" : "sv-SE", options);
                        }
                      }
                    } catch(e) {}

                    // Translate system history transaction descriptions if they match defaults
                    let desc = h.description;
                    if (lang === 'en') {
                      if (desc.includes("Välkomstbonus")) desc = "Welcome bonus";
                      else if (desc.includes("Slutförd enkät")) desc = desc.replace("Slutförd enkät", "Completed survey");
                      else if (desc.includes("Inlöst")) desc = desc.replace("Inlöst", "Redeemed");
                      else if (desc.includes("Bjud in en vän")) desc = "Refer-a-friend bonus";
                    }

                    return (
                      <div key={h.id || i}>
                        <div style={{ display: "flex", alignItems: "center", padding: "13px 20px", gap: 14 }}>
                          <div style={{ flex: 1 }}>
                            <p style={{ margin: "0 0 3px", fontSize: 13, fontWeight: 500, color: C.white }}>{desc}</p>
                            <p style={{ margin: 0, fontSize: 10, color: C.dim }}>{dateStr}</p>
                          </div>
                          <span style={{ ...mono(14), color: isPositive ? C.accent : C.red }}>
                            {isPositive ? `+${h.amount}` : h.amount}
                          </span>
                        </div>
                        {i < user.recent_transactions.length - 1 && <Divider className="pc-divider" />}
                      </div>
                    );
                  })
                )}
              </div>
            )}

            {/* ── TAB: VÄNNER ── */}
            {tab === "vänner" && (
              <div style={{ marginTop: 4 }}>
                <Divider className="pc-divider" />

                {/* Invite friends banner */}
                <div style={{ margin: "14px 16px", background: C.elevated, border: `1px solid ${C.accent}33`, borderRadius: 14, padding: "14px 16px" }}>
                  <p style={{ margin: "0 0 4px", fontSize: 12, fontWeight: 700, color: C.white }}>{t("profileInviteTitle")}</p>
                  <p style={{ margin: "0 0 12px", fontSize: 11, color: C.dim, lineHeight: 1.6 }}>
                    {t("profileInviteDesc")}
                  </p>
                  <form onSubmit={handleSendInvite} style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                    <div style={{ display: "flex", gap: 8 }}>
                      <input type="email" placeholder={t("profileInvitePlaceholder")} value={inviteEmail} onChange={e => setInviteEmail(e.target.value)} style={{ flex: 1, background: C.surface, border: `1px solid ${C.border}`, borderRadius: 9, padding: "10px 12px", fontSize: 12, color: C.white, outline: "none" }} />
                      <button type="submit" style={{ background: inviteSent ? C.elevated : C.accent, border: `1px solid ${inviteSent ? C.border : "transparent"}`, borderRadius: 9, padding: "10px 14px", fontSize: 11, fontWeight: 700, color: inviteSent ? C.accent : "#0C0C0F", cursor: "pointer", whiteSpace: "nowrap", outline: "none" }}>
                        {inviteSent ? t("profileInviteSent") : t("profileInviteSend")}
                      </button>
                    </div>
                  </form>
                </div>

                {/* Invite statistics */}
                <div style={{ margin: "0 16px 14px", display: "flex", gap: 8 }}>
                  {[[inviteSent ? "3" : "2", t("profileInviteStatsInvitations")], [inviteSent ? "1" : "1", t("profileInviteStatsAccepted")], ["+200", t("profileInviteStatsBonus")]].map(([v, l]) => (
                    <div key={l} style={{ flex: 1, background: C.surface, border: `1px solid ${C.border}`, borderRadius: 12, padding: "10px 8px", textAlign: "center" }}>
                      <div style={{ ...mono(16), color: C.accent }}>{v}</div>
                      <div style={{ fontSize: 8, color: C.dim, marginTop: 3, lineHeight: 1.3 }}>{l}</div>
                    </div>
                  ))}
                </div>

                <Divider className="pc-divider" />
                <div style={{ padding: "12px 20px 6px" }}>
                  <p style={{ margin: 0, fontSize: 10, color: C.dim, letterSpacing: "0.12em", textTransform: "uppercase", fontWeight: 500 }}>{t("profileFriendsTab")}</p>
                </div>

                {friends.map((f, i) => (
                  <div key={f.name}>
                    <div style={{ display: "flex", alignItems: "center", padding: "13px 20px", gap: 12 }}>
                      <div style={{ width: 38, height: 38, borderRadius: "50%", background: `${f.color}22`, border: `1px solid ${f.color}44`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                        <span style={{ ...mono(11), color: f.color }}>{f.initials}</span>
                      </div>
                      <div style={{ flex: 1 }}>
                        <p style={{ margin: "0 0 3px", fontSize: 13, fontWeight: 600, color: f.status === "pending" ? C.dim : C.white }}>{f.name}</p>
                        {f.status === "pending"
                          ? <span style={{ fontSize: 10, color: C.muted }}>{t("profileInviteStatusPending")}</span>
                          : <span style={{ fontSize: 10, color: C.dim }}>{t("profileInviteStatusActive", { streak: f.streak, pts: f.pts.toLocaleString(lang === 'en' ? "en-US" : "sv-SE") })}</span>
                        }
                      </div>
                      {f.status === "active" && (
                        <div style={{ textAlign: "right" }}>
                          <div style={{ ...mono(13), color: f.pts > (user?.total_points || 0) ? C.red : C.accent }}>
                            {f.pts > (user?.total_points || 0) ? `−${(f.pts - user.total_points).toLocaleString(lang === 'en' ? "en-US" : "sv-SE")}` : `+${(user.total_points - f.pts).toLocaleString(lang === 'en' ? "en-US" : "sv-SE")}`}
                          </div>
                          <div style={{ fontSize: 9, color: C.dim }}>
                            {f.pts > (user?.total_points || 0) ? t("profileInviteDiffBelow") : t("profileInviteDiffAbove")}
                          </div>
                        </div>
                      )}
                      {f.status === "pending" && <Tag color={C.muted}>{t("profileInvitePendingTag")}</Tag>}
                    </div>
                    {i < friends.length - 1 && <Divider className="pc-divider" />}
                  </div>
                ))}
              </div>
            )}

            {/* ── TAB: LEADERBOARD ── */}
            {tab === "leaderboard" && (
              <div style={{ marginTop: 4 }}>
                <Divider className="pc-divider" />
                <div style={{ padding: "12px 20px 10px" }}>
                  <p style={{ margin: 0, fontSize: 10, color: C.dim, lineHeight: 1.6 }}>{t("profileLeaderboardDesc")}</p>
                </div>

                {/* Podium details */}
                <div style={{ margin: "0 16px 14px", display: "flex", alignItems: "flex-end", gap: 8 }}>
                  {[leaderboard[1], leaderboard[0], leaderboard[2]].filter(Boolean).map((u, podiumIdx) => {
                    const rank = podiumIdx === 0 ? 2 : podiumIdx === 1 ? 1 : 3;
                    const heights = [80, 100, 64];
                    const medals = ["🥈", "🥇", "🥉"];
                    const colMap = { 1: C.gold, 2: "#CBD5E1", 3: "#CD7F32" };
                    return (
                      <div key={u.name} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 5 }}>
                        <div style={{ fontSize: 18 }}>{medals[podiumIdx]}</div>
                        <div style={{ fontSize: 9, fontWeight: 700, color: u.you ? C.accent : C.dim, textAlign: "center" }}>{u.name}</div>
                        <div style={{ fontSize: 9, color: C.dim }}>{u.pts.toLocaleString(lang === 'en' ? "en-US" : "sv-SE")} pts</div>
                        <div style={{ width: "100%", height: heights[podiumIdx], background: u.you ? C.accentDim : C.elevated, border: `1px solid ${u.you ? C.accent + "55" : C.border}`, borderRadius: "8px 8px 0 0", display: "flex", alignItems: "center", justifyContent: "center" }}>
                          <span style={{ ...mono(16), color: colMap[rank] }}>#{rank}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <Divider className="pc-divider" />

                {/* Complete Leaderboard list */}
                {leaderboard.map((u, i) => (
                  <div key={u.name + i}>
                    <div style={{ display: "flex", alignItems: "center", padding: "12px 20px", gap: 12, background: u.you ? C.accentDim : "transparent" }}>
                      <span style={{ ...mono(13), color: u.you ? C.accent : C.muted, minWidth: 22 }}>#{i + 1}</span>
                      <div style={{ width: 32, height: 32, borderRadius: "50%", background: u.friend ? `${C.blue}22` : C.elevated, border: `1px solid ${u.friend ? C.blue + "55" : C.border}`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                        <span style={{ fontSize: 9, fontWeight: 700, color: u.friend ? C.blue : C.muted }}>
                          {u.name.split(" ").map(n => n[0]).join("")}
                        </span>
                      </div>
                      <div style={{ flex: 1 }}>
                        <p style={{ margin: "0 0 2px", fontSize: 12, fontWeight: u.you ? 700 : 500, color: u.you ? C.white : C.dim }}>
                          {u.name}{u.friend && <span style={{ fontSize: 9, color: C.blue }}> · {lang === 'en' ? 'friend' : 'vän'}</span>}
                        </p>
                        <p style={{ margin: 0, fontSize: 9, color: C.dim }}>{u.streak}v streak</p>
                      </div>
                      <span style={{ ...mono(13), color: u.you ? C.accent : u.friend ? C.blue : C.dim }}>{u.pts.toLocaleString(lang === 'en' ? "en-US" : "sv-SE")} pts</span>
                    </div>
                    {i < leaderboard.length - 1 && <Divider className="pc-divider" />}
                  </div>
                ))}

                <div style={{ padding: "14px 20px 20px" }}>
                  <div onClick={() => setTab("vänner")} style={{ border: `1px solid ${C.border}`, borderRadius: 12, padding: 13, textAlign: "center", fontSize: 11, color: C.dim, cursor: "pointer", fontWeight: 600 }}>
                    {t("profileLeaderboardMoreBtn")}
                  </div>
                </div>
              </div>
            )}
          </div>

        </div>

      </div>
      <BottomNav active="profile" onNav={onNav} />
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// MAIN CONTAINER APP Component
// ═══════════════════════════════════════════════════════════
function MainApp() {
  const { user, setUser, refreshUser, refreshPoints, loading, lang, setLang, t } = useUser();
  const [screen, setScreen] = useState('loading');
  const [userInterests, setUserInterests] = useState([]);
  const [selectedSurvey, setSelectedSurvey] = useState(null);
  const [completedSurveyIds, setCompletedSurveyIds] = useState([]);
  const [toast, setToast] = useState(null);
  const didInitRef = useRef(false);
  const lastPointsRef = useRef(user?.total_points);

  // Initial screen routing — fires once after auth loading completes.
  // Kept out of the user dependency so that refreshUser() calls never
  // re-trigger navigation while the user is mid-flow.
  useEffect(() => {
    if (loading) return;

    if (!didInitRef.current) {
      const token = localStorage.getItem('pp_respondent_token');
      const onboarded = localStorage.getItem('pp_onboarded');

      if (token && user) {
        didInitRef.current = true;
        setScreen('home');
      } else if (!token) {
        didInitRef.current = true;
        setScreen(onboarded === '1' ? 'login' : 'onboarding');
      } else {
        // Token exists but user failed to load (e.g. invalid, expired, or mock token on backend reboot)
        // Clear credentials to prevent getting stuck on the loading page and redirect
        localStorage.removeItem('pp_respondent_token');
        localStorage.removeItem('pp_user');
        didInitRef.current = true;
        setScreen(onboarded === '1' ? 'login' : 'onboarding');
      }
      return;
    }

    // Post-init: only redirect when both token AND user are gone (real logout / expiry)
    if (!user) {
      const token = localStorage.getItem('pp_respondent_token');
      if (!token) {
        const onboarded = localStorage.getItem('pp_onboarded');
        setScreen(onboarded === '1' ? 'login' : 'onboarding');
      }
    }
  }, [loading, user]);

  useEffect(() => {
    if (user?.total_points !== undefined) {
      lastPointsRef.current = user.total_points;
    }
  }, [user?.total_points]);

  useEffect(() => {
    if (user?.recent_transactions) {
      const ids = [];
      user.recent_transactions.forEach(tx => {
        if (tx.amount > 0) {
          const desc = tx.description.toLowerCase();
          if (desc.includes("streaming") || desc.includes("musik")) {
            ids.push("s1");
          }
          if (desc.includes("spel") || desc.includes("platform")) {
            ids.push("s2");
          }
          if (desc.includes("hållbar") || desc.includes("sustainability")) {
            ids.push("s3");
          }
          if (desc.includes("resor") || desc.includes("travel")) {
            ids.push("s4");
          }
          if (desc.includes("träning") || desc.includes("hälsa") || desc.includes("health")) {
            ids.push("s5");
          }
        }
      });
      setCompletedSurveyIds(ids);
    }
  }, [user?.recent_transactions]);

  useEffect(() => {
    const onFocus = async () => {
      const token = localStorage.getItem('pp_respondent_token');
      if (!token) return;

      const oldPoints = lastPointsRef.current;

      const meRes = await refreshUser();
      const ptsRes = await refreshPoints();

      const newPoints = ptsRes?.data?.total_points ?? meRes?.data?.total_points;

      if (newPoints !== undefined && oldPoints !== undefined && newPoints > oldPoints) {
        const diff = newPoints - oldPoints;
        setToast(`+${diff} PTS`);
        setTimeout(() => {
          setToast(null);
        }, 3000);
      }
    };

    window.addEventListener('focus', onFocus);
    return () => window.removeEventListener('focus', onFocus);
  }, [refreshUser, refreshPoints]);

  const handleAuthSuccess = (userData) => {
    setUser(userData);
    setScreen('home');
  };

  const handleSelectSurvey = (survey) => {
    setSelectedSurvey(survey);
    setScreen('survey_detail');
  };

  const handleStartSurveySuccess = () => {
    setScreen('waiting');
  };

  const handleSurveyCompleted = () => {
    setScreen('results');
  };

  const renderScreen = () => {
    switch (screen) {
      case 'loading':
        return (
          <div style={{ height: "100%", display: "flex", flexDirection: "column", gap: 20, alignItems: "center", justifyContent: "center", background: C.bg }}>
            <img src={logoImg} className="pulse-circle" alt="PulsePlay Logo" style={{ height: 72, objectFit: "contain" }} />
            <span style={{ fontSize: 11, color: C.dim, letterSpacing: "0.08em", textTransform: "uppercase", fontWeight: 600 }}>{t("loading")}</span>
          </div>
        );
      case 'onboarding':
        return (
          <OnboardingScreen 
            onDone={() => setScreen('register')} 
            userInterests={userInterests} 
            setUserInterests={setUserInterests} 
          />
        );
      case 'register':
        return (
          <RegisterScreen 
            onNavigate={setScreen} 
            userInterests={userInterests}
            onAuthSuccess={handleAuthSuccess} 
          />
        );
      case 'login':
        return (
          <LoginScreen 
            onNavigate={setScreen} 
            onAuthSuccess={handleAuthSuccess} 
          />
        );
      case 'home':
        return (
          <HomeScreen 
            onNav={setScreen} 
            onSelectSurvey={handleSelectSurvey} 
            completedSurveyIds={completedSurveyIds}
          />
        );
      case 'surveys':
        return (
          <SurveyListScreen 
            onNav={setScreen} 
            onSelectSurvey={handleSelectSurvey} 
            completedSurveyIds={completedSurveyIds}
          />
        );
      case 'survey_detail':
        return (
          <SurveyDetailScreen 
            survey={selectedSurvey} 
            onBack={() => setScreen('surveys')} 
            onStartSuccess={handleStartSurveySuccess}
            completedSurveyIds={completedSurveyIds}
            onMarkCompleted={(id) => setCompletedSurveyIds(prev => [...prev, id])}
          />
        );
      case 'waiting':
        return (
          <WaitingScreen 
            onCompleted={handleSurveyCompleted} 
          />
        );
      case 'results':
        return (
          <ResultsScreen 
            onHome={() => setScreen('home')} 
            onGoLottery={() => setScreen('lottery')} 
          />
        );
      case 'lottery':
        return (
          <LotteryScreen 
            onNav={setScreen} 
          />
        );
      case 'rewards':
        return (
          <RewardsScreen 
            onNav={setScreen} 
          />
        );
      case 'profile':
        return (
          <ProfileScreen 
            onNav={setScreen} 
          />
        );
      default:
        return (
          <div style={{ height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: C.bg }}>
            <span style={{ fontSize: 13, color: C.dim }}>{t("pageNotFound")}</span>
          </div>
        );
    }
  };

  const isAuthScreen = ['home', 'surveys', 'survey_detail', 'lottery', 'rewards', 'profile'].includes(screen);

  return (
    <div className="phone-container">
      
      {/* 390px Mobile viewport frame */}
      <div className="phone-viewport">
        {toast && (
          <div className="fade-in" style={{
            position: "absolute",
            top: 70,
            left: "50%",
            transform: "translateX(-50%)",
            background: "linear-gradient(135deg, #C8F04A 0%, #a2d600 100%)",
            color: "#0C0C0F",
            fontWeight: 900,
            fontSize: 13,
            padding: "8px 18px",
            borderRadius: 20,
            boxShadow: "0 8px 24px rgba(200, 240, 74, 0.4)",
            zIndex: 9999,
            display: "flex",
            alignItems: "center",
            gap: 6
          }}>
            <span>⚡</span>
            {toast}
          </div>
        )}
        {isAuthScreen && <SidebarNav active={screen === 'survey_detail' ? 'surveys' : screen} onNav={setScreen} />}
        
        <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden", height: "100%" }}>
          {/* Clean Header Bar with Swedish/English Selector Toggle */}
          <div className="mobile-header-bar" style={{ 
            display: "flex", 
            justifyContent: isAuthScreen ? "space-between" : "flex-end", 
            alignItems: "center", 
            padding: isAuthScreen ? "12px 20px" : "10px 20px 4px", 
            background: isAuthScreen ? C.surface : C.bg, 
            borderBottom: isAuthScreen ? `1px solid ${C.border}` : "none",
            zIndex: 10,
            flexShrink: 0
          }}>
            {isAuthScreen && (
              <div style={{ display: "flex", alignItems: "center" }}>
                <img src={logoImg} alt="PulsePlay Logo" style={{ height: 36, objectFit: "contain" }} />
              </div>
            )}
            <div style={{ display: "flex", gap: 8, alignItems: "center", background: `${C.border}aa`, borderRadius: 6, padding: "3px 8px" }}>
              <span onClick={() => setLang('sv')} style={{ fontSize: 10, fontWeight: 800, color: lang === 'sv' ? C.accent : C.dim, cursor: "pointer" }}>SV</span>
              <span style={{ fontSize: 10, color: C.muted }}>|</span>
              <span onClick={() => setLang('en')} style={{ fontSize: 10, fontWeight: 800, color: lang === 'en' ? C.accent : C.dim, cursor: "pointer" }}>EN</span>
            </div>
          </div>

          {/* Screen content area */}
          <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
            {renderScreen()}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <UserProvider>
      <MainApp />
    </UserProvider>
  );
}
