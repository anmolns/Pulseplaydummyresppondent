const BASE_URL = import.meta.env.VITE_API_BASE_URL

// Interests list matching mockup exactly
export const INTERESTS = [
  { id: "gaming",     label: "Gaming",        emoji: "🎮", color: "#7C6EFF" },
  { id: "music",      label: "Musik",          emoji: "🎵", color: "#FF6B9D" },
  { id: "travel",     label: "Resor",          emoji: "✈️", color: "#4ECDC4" },
  { id: "health",     label: "Hälsa & träning",emoji: "💪", color: "#06D6A0" },
  { id: "food",       label: "Mat & dryck",    emoji: "☕", color: "#F59E0B" },
  { id: "tech",       label: "Tech",           emoji: "💻", color: "#5B8EFF" },
  { id: "film",       label: "Film & serier",  emoji: "🎬", color: "#EF4444" },
  { id: "fashion",    label: "Mode",           emoji: "👟", color: "#EC4899" },
  { id: "sustainability", label: "Hållbarhet", emoji: "🌱", color: "#22C55E" },
];

const VALID_INTEREST_IDS = new Set(INTERESTS.map(i => i.id));

const LEGACY_INTEREST_MAP = {
  resor: "travel",
  halsa: "health",
  mat: "food",
  mode: "fashion",
  skonhet: "fashion",
  sport: "health",
  finans: "tech",
};

const unwrapInterestId = (raw) => {
  if (raw == null) return null;
  if (typeof raw === "object" && !Array.isArray(raw)) {
    const keys = Object.keys(raw);
    return keys.length === 1 ? unwrapInterestId(keys[0]) : null;
  }

  let id = String(raw).trim();
  for (let i = 0; i < 5; i++) {
    if (VALID_INTEREST_IDS.has(id) || LEGACY_INTEREST_MAP[id]) break;

    let next = id;
    try {
      const parsed = JSON.parse(id);
      if (typeof parsed === "string") next = parsed.trim();
      else if (Array.isArray(parsed) && parsed.length === 1) next = String(parsed[0]).trim();
      else break;
    } catch {
      for (const validId of VALID_INTEREST_IDS) {
        if (id.includes(validId)) return validId;
      }
      for (const [legacy, mapped] of Object.entries(LEGACY_INTEREST_MAP)) {
        if (id.includes(legacy)) return mapped;
      }
      next = id.replace(/^["'{\\[\]]+|["'}\\[\]]+$/g, "").trim();
      if (next === id) break;
    }
    id = next;
  }

  if (LEGACY_INTEREST_MAP[id]) return LEGACY_INTEREST_MAP[id];
  if (VALID_INTEREST_IDS.has(id)) return id;

  for (const validId of VALID_INTEREST_IDS) {
    if (id.includes(validId)) return validId;
  }
  return null;
};

export const normalizeInterests = (raw) => {
  if (!raw) return [];
  let list = raw;
  if (typeof list === "string") {
    try {
      list = JSON.parse(list);
    } catch {
      list = [list];
    }
  }
  if (!Array.isArray(list)) list = [list];

  const result = [];
  for (const item of list) {
    const id = unwrapInterestId(item);
    if (id && !result.includes(id)) result.push(id);
  }
  return result;
};

export const normalizeUser = (user) => {
  if (!user) return user;
  return { ...user, interests: normalizeInterests(user.interests) };
};

export const getInterestLabel = (id, t) => {
  const key = "interest_" + id;
  const translated = t(key);
  if (translated !== key) return translated;
  return INTERESTS.find(i => i.id === id)?.label || id;
};

// Partners list matching mockup exactly
export const PARTNERS = [
  { id: "lollan",    name: "LöLLan Gaming",       emoji: "🎮", color: "#7C6EFF", members: 1240, category: "Gaming community" },
  { id: "ifk",       name: "IFK Göteborg Support", emoji: "⚽", color: "#4ECDC4", members: 3800, category: "Idrottsförening"    },
  { id: "veganistan",name: "Veganistan Sverige",   emoji: "🌱", color: "#22C55E", members: 890,  category: "Livsstilsklubb"    },
  { id: "techsweden", name: "Tech Sweden Hub",     emoji: "💻", color: "#5B8EFF", members: 2100, category: "Tech-community"    },
];

// Prizes matching mockup exactly
export const PRIZE_CATALOGUE = {
  gaming:  [
    { name: "Xbox Game Pass 3 mån",   pts: 900,  pulse: true  },
    { name: "Steam-presentkort 200 kr", pts: 600, pulse: true  },
    { name: "Razer-headset",           pts: 3200, pulse: true  },
    { name: "Discord Nitro 1 mån",     pts: 300,  pulse: false },
  ],
  music:   [
    { name: "Spotify Premium 3 mån",   pts: 800,  pulse: true  },
    { name: "Tidal HiFi 1 mån",        pts: 400,  pulse: true  },
    { name: "Konsertbiljetter ×2",      pts: 2500, pulse: true  },
    { name: "Bose QuietComfort Buds",   pts: 3000, pulse: true  },
  ],
  travel:  [
    { name: "SJ Resekort 500 kr",      pts: 1200, pulse: true  },
    { name: "Airbnb-kredit 500 kr",    pts: 1400, pulse: true  },
    { name: "Ryanair-voucher 300 kr",  pts: 900,  pulse: true  },
    { name: "Reseguide-prenumeration", pts: 300,  pulse: false },
  ],
  health:  [
    { name: "Gymkort 1 månad",         pts: 1000, pulse: true  },
    { name: "Yoga online 30 dagar",    pts: 400,  pulse: false },
    { name: "Whoop-armband",           pts: 3500, pulse: true  },
    { name: "Myprotein-paket",         pts: 600,  pulse: true  },
  ],
  food:    [
    { name: "Oatly-paket 12-pack",     pts: 300,  pulse: false },
    { name: "HelloFresh 2 veckor",     pts: 900,  pulse: true  },
    { name: "Systembolaget-presentkort 300 kr", pts: 800, pulse: true },
    { name: "Kaffeprenumeration 1 mån",pts: 500,  pulse: false },
  ],
  tech:    [
    { name: "AirPods Pro",             pts: 3500, pulse: true  },
    { name: "Anker-laddare kit",       pts: 500,  pulse: false },
    { name: "Raspberry Pi 5",          pts: 1200, pulse: true  },
    { name: "Apple TV+ 3 mån",         pts: 400,  pulse: false },
  ],
  film:    [
    { name: "Netflix 3 månader",       pts: 1200, pulse: true  },
    { name: "SF-biobiljetter ×2",      pts: 600,  pulse: true  },
    { name: "HBO Max 2 mån",           pts: 700,  pulse: true  },
    { name: "Blu-ray samlarbox",       pts: 800,  pulse: true  },
  ],
  fashion: [
    { name: "ASOS-kredit 300 kr",      pts: 700,  pulse: true  },
    { name: "Klarna-kredit 200 kr",    pts: 500,  pulse: false },
    { name: "Nike-presentkort 500 kr", pts: 1100, pulse: true  },
    { name: "Vinted Plus 3 mån",       pts: 300,  pulse: false },
  ],
  sustainability: [
    { name: "Oatly-paket 12-pack",     pts: 300,  pulse: false },
    { name: "Too Good To Go-kredit",   pts: 400,  pulse: false },
    { name: "Patagonia-presentkort 500 kr", pts: 1400, pulse: true },
    { name: "Plantbase månadslåda",    pts: 600,  pulse: true  },
  ],
};

// Knowledge questions matching mockup exactly
export const KNOWLEDGE_QS = {
  gaming:  { q: "Vilket yrkeslag lanserade det första Xbox-systemet?", opts: ["1999", "2001", "2003", "2005"], correct: 1 },
  music:   { q: "Hur många Hz är standardstämningsnoten A4 (konsertton)?", opts: ["420 Hz", "432 Hz", "440 Hz", "460 Hz"], correct: 2 },
  travel:  { q: "Vilket land har flest UNESCO-världsarv?", opts: ["Kina", "Frankrike", "Italien", "Spanien"], correct: 2 },
  health:  { q: "Hur många muskler finns det ungefär i den mänskliga kroppen?", opts: ["200", "400", "600", "800"], correct: 2 },
  food:    { q: "Vilket land uppfann ursprungligen sushikonceptet?", opts: ["Japan", "Kina", "Korea", "Thailand"], correct: 0 },
  tech:    { q: "Vilket år grundades Apple?", opts: ["1974", "1976", "1980", "1984"], correct: 1 },
  film:    { q: "Vilken film vann Oscar för bästa film år 2020?", opts: ["1917", "Joker", "Parasite", "Once Upon a Time"], correct: 2 },
  fashion: { q: "Vilket modevarumärke har en krokodil som logotyp?", opts: ["Lacoste", "Ralph Lauren", "Burberry", "Hugo Boss"], correct: 0 },
  sustainability: { q: "Vilket år antog FN Parisavtalet om klimat?", opts: ["2012", "2013", "2015", "2018"], correct: 2 },
};

// Available surveys list (static reference data, can be filtered)
const MOCK_SURVEYS = [
  { id: "s1", title: "Dina streamingvanor 2026", points_reward: 150, loi: 3, interest: "music", industry: "Musik", country_code: "SE", completes_count: 124, completes_goal: 200, spots_remaining: 76, ir: 95, language: "Svenska" },
  { id: "s2", title: "Spelplattformar & preferenser", points_reward: 200, loi: 4, interest: "gaming", industry: "Gaming", country_code: "SE", completes_count: 285, completes_goal: 300, spots_remaining: 15, ir: 80, language: "Svenska" },
  { id: "s3", title: "Hållbar konsumtion & val", points_reward: 100, loi: 3, interest: "sustainability", industry: "Hållbarhet", country_code: "SE", completes_count: 80, completes_goal: 100, spots_remaining: 20, ir: 90, language: "Svenska" },
  { id: "s4", title: "Framtidens resor & miljöval", points_reward: 250, loi: 5, interest: "travel", industry: "Resor", country_code: "SE", completes_count: 150, completes_goal: 250, spots_remaining: 100, ir: 85, language: "Svenska" },
  { id: "s5", title: "Träning & hälsa i vardagen", points_reward: 180, loi: 4, interest: "health", industry: "Hälsa & träning", country_code: "SE", completes_count: 97, completes_goal: 100, spots_remaining: 3, ir: 75, language: "Svenska" }
];

// Helper to get authorization headers
const getHeaders = () => {
  const token = localStorage.getItem('pp_respondent_token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { 'Authorization': `Bearer ${token}` } : {})
  };
};

// Dynamic tier calculation helper
export const calculateTier = (points) => {
  if (points < 500) return 'Bronze';
  if (points < 2000) return 'Silver';
  if (points < 5000) return 'Gold';
  return 'Platinum';
};

// Local storage Mock DB state handlers
const getMockDB = () => {
  let db = localStorage.getItem('pp_mock_db');
  if (!db) {
    // Seed default database state with Evelina Persson
    const initialDB = {
      users: [
        {
          email: "evelina.persson@gmail.com",
          password: "password",
          full_name: "Evelina Persson",
          country_code: "SE",
          interests: ["gaming", "music", "sustainability"],
          partner_id: "lollan",
          total_points: 1250,
          tier: "Gold", // Hardcoded from mockup representation
          recent_transactions: [
            { id: "t1", description: "Streamingvanor 2026", amount: 150, date: new Date().toISOString() },
            { id: "t2", description: "Hållbar konsumtion", amount: 100, date: new Date(Date.now() - 86400000).toISOString() },
            { id: "t3", description: "Spelplattformar", amount: 100, date: new Date(Date.now() - 2 * 86400000).toISOString() }
          ],
          redeemed_prizes: []
        }
      ]
    };
    localStorage.setItem('pp_mock_db', JSON.stringify(initialDB));
    db = JSON.stringify(initialDB);
  }
  const parsed = JSON.parse(db);
  if (!parsed.redemptions) {
    parsed.redemptions = [];
  }
  return parsed;
};

const saveMockDB = (db) => {
  localStorage.setItem('pp_mock_db', JSON.stringify(db));
};

const mapIndustryToInterestId = (ind) => {
  if (!ind) return "food";
  const normalized = ind.toLowerCase();
  if (normalized.includes("beverage") || normalized.includes("mat") || normalized.includes("dryck") || normalized.includes("food")) return "food";
  if (normalized.includes("game") || normalized.includes("gaming")) return "gaming";
  if (normalized.includes("music") || normalized.includes("musik")) return "music";
  if (normalized.includes("travel") || normalized.includes("resa") || normalized.includes("resor")) return "travel";
  if (normalized.includes("health") || normalized.includes("hälsa") || normalized.includes("träning")) return "health";
  if (normalized.includes("tech") || normalized.includes("teknik")) return "tech";
  if (normalized.includes("film") || normalized.includes("movie") || normalized.includes("serier")) return "film";
  if (normalized.includes("fashion") || normalized.includes("mode")) return "fashion";
  if (normalized.includes("sustain") || normalized.includes("miljö") || normalized.includes("hållbar")) return "sustainability";
  return "food";
};

const mapBackendSurvey = (s) => {
  if (!s) return s;
  return {
    ...s,
    title: s.title || s.name || s.short_code || "Undersökning",
    loi: s.loi || s.expected_loi_minutes || 5,
    ir: s.ir || s.expected_ir_pct || 80,
    interest: s.interest || mapIndustryToInterestId(s.industry),
    industry: s.industry || "Allmänt"
  };
};

// API exports
export const api = {
  // POST /panel/auth/register
  register: async (payload) => {
    try {
      const response = await fetch(`${BASE_URL}/panel/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        return { data: null, error: errData.error || `Registreringen misslyckades (${response.status})` };
      }
      const data = await response.json();
      const token = data.access_token || data.token;
      const user = normalizeUser(data.respondent || data.user);
      if (token) {
        localStorage.setItem('pp_respondent_token', token);
      }
      if (user) {
        localStorage.setItem('pp_user', JSON.stringify(user));
      }
      return { data: { token, user }, error: null };
    } catch (e) {
      console.warn("API server unreachable, using mock register fallback:", e);
      const db = getMockDB();
      // Check if user already exists
      if (db.users.some(u => u.email.toLowerCase() === payload.email.toLowerCase())) {
        return { data: null, error: "E-postadressen är redan registrerad" };
      }
      
      const newUser = {
        email: payload.email,
        password: payload.password, // stored plain for mock auth checks
        full_name: payload.full_name,
        country_code: payload.country_code || 'SE',
        interests: payload.interests || [],
        partner_id: payload.partner_id || '',
        total_points: 0,
        tier: 'Bronze',
        recent_transactions: [],
        redeemed_prizes: []
      };
      
      db.users.push(newUser);
      saveMockDB(db);
      
      const token = `mock-token-${Math.random().toString(36).substr(2)}`;
      localStorage.setItem('pp_respondent_token', token);
      localStorage.setItem('pp_user', JSON.stringify(newUser));
      
      return { data: { token, user: newUser }, error: null };
    }
  },

  // POST /panel/auth/login
  login: async (payload) => {
    try {
      const response = await fetch(`${BASE_URL}/panel/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        return { data: null, error: errData.error || `Inloggningen misslyckades (${response.status})` };
      }
      const data = await response.json();
      const token = data.access_token || data.token;
      const user = normalizeUser(data.respondent || data.user);
      if (token) {
        localStorage.setItem('pp_respondent_token', token);
      }
      if (user) {
        localStorage.setItem('pp_user', JSON.stringify(user));
      }
      return { data: { token, user }, error: null };
    } catch (e) {
      console.warn("API server unreachable, using mock login fallback:", e);
      const db = getMockDB();
      const user = db.users.find(u => u.email.toLowerCase() === payload.email.toLowerCase() && u.password === payload.password);
      if (!user) {
        return { data: null, error: "Felaktig e-postadress eller lösenord" };
      }
      
      const token = `mock-token-${Math.random().toString(36).substr(2)}`;
      localStorage.setItem('pp_respondent_token', token);
      localStorage.setItem('pp_user', JSON.stringify(user));
      
      return { data: { token, user }, error: null };
    }
  },

  // GET /panel/auth/me
  me: async () => {
    try {
      const token = localStorage.getItem('pp_respondent_token');
      if (token && token.startsWith('mock-token-')) {
        throw new Error("Mock token detected");
      }
      const response = await fetch(`${BASE_URL}/panel/auth/me`, {
        method: 'GET',
        headers: getHeaders()
      });
      if (!response.ok) {
        return { data: null, error: `Kunde inte hämta profil (${response.status})` };
      }
      const data = await response.json();
      return { data: normalizeUser(data), error: null };
    } catch (e) {
      console.warn("API server unreachable, using mock 'me' fallback:", e);
      const token = localStorage.getItem('pp_respondent_token');
      if (!token) return { data: null, error: "Ingen token hittades" };
      
      const sessionUser = JSON.parse(localStorage.getItem('pp_user'));
      if (!sessionUser) return { data: null, error: "Session saknas" };
      
      const db = getMockDB();
      const user = db.users.find(u => u.email.toLowerCase() === sessionUser.email.toLowerCase());
      
      if (!user) return { data: null, error: "Användaren hittades inte i databasen" };
      
      // Perform mock webhook sync here!
      // If there is an active survey session in storage, we automatically credit it now
      const surveySession = localStorage.getItem('pp_survey_session');
      if (surveySession) {
        try {
          const session = JSON.parse(surveySession);
          // Credit points to user in local DB
          user.total_points += session.pointsReward;
          user.tier = calculateTier(user.total_points);
          user.recent_transactions.unshift({
            id: `t-${Date.now()}`,
            description: session.surveyName || "Genomförd enkät",
            amount: session.pointsReward,
            date: new Date().toISOString()
          });
          
          saveMockDB(db);
          localStorage.setItem('pp_user', JSON.stringify(user));
          // Clear survey session so we don't credit it again
          localStorage.removeItem('pp_survey_session');
          
          // Store points increase details for results screen comparison
          localStorage.setItem('pp_survey_completed_reward', JSON.stringify({
            pointsReward: session.pointsReward,
            tier: user.tier,
            oldTier: session.oldTier
          }));
        } catch (err) {
          console.error("Error parsing survey session in me fallback:", err);
        }
      }
      
      return { data: normalizeUser(user), error: null };
    }
  },

  // GET /panel/points
  points: async () => {
    try {
      const token = localStorage.getItem('pp_respondent_token');
      if (token && token.startsWith('mock-token-')) {
        throw new Error("Mock token detected");
      }
      const response = await fetch(`${BASE_URL}/panel/points`, {
        method: 'GET',
        headers: getHeaders()
      });
      if (!response.ok) {
        return { data: null, error: `Kunde inte hämta poäng (${response.status})` };
      }
      const data = await response.json();
      return { data, error: null };
    } catch (e) {
      console.warn("API server unreachable, using mock points fallback:", e);
      const profileRes = await api.me();
      if (profileRes.error) return { data: null, error: profileRes.error };
      const user = profileRes.data;
      return {
        data: {
          total_points: user.total_points,
          tier: user.tier,
          recent_transactions: user.recent_transactions || []
        },
        error: null
      };
    }
  },

  // GET /panel/surveys
  surveys: async () => {
    try {
      const token = localStorage.getItem('pp_respondent_token');
      if (token && token.startsWith('mock-token-')) {
        throw new Error("Mock token detected");
      }
      const response = await fetch(`${BASE_URL}/panel/surveys`, {
        method: 'GET',
        headers: getHeaders() // surveys has no auth but send headers if available
      });
      if (!response.ok) {
        return { data: null, error: `Kunde inte hämta enkäter (${response.status})` };
      }
      const data = await response.json();
      const mappedData = Array.isArray(data) ? data.map(mapBackendSurvey) : [];
      return { data: mappedData, error: null };
    } catch (e) {
      console.warn("API server unreachable, using mock surveys fallback:", e);
      return { data: MOCK_SURVEYS.map(mapBackendSurvey), error: null };
    }
  },

  // POST /panel/surveys/{id}/start
  startSurvey: async (id) => {
    try {
      const token = localStorage.getItem('pp_respondent_token');
      if (token && token.startsWith('mock-token-')) {
        throw new Error("Mock token detected");
      }
      const response = await fetch(`${BASE_URL}/panel/surveys/${id}/start`, {
        method: 'POST',
        headers: getHeaders()
      });
      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        return { 
          data: null, 
          error: errData.detail || errData.error || `Kunde inte starta enkät (${response.status})`,
          status: response.status 
        };
      }
      const data = await response.json();
      if (data && !data.survey_url) {
        data.survey_url = `https://pulseplay.se/simulated-survey-gate?id=${id}&pts=${data.points_reward || 100}`;
      }
      return { data, error: null };
    } catch (e) {
      console.warn("API server unreachable, using mock startSurvey fallback:", e);
      const survey = MOCK_SURVEYS.find(s => s.id === id);
      if (!survey) return { data: null, error: "Enkäten hittades inte" };
      
      const sessionUser = JSON.parse(localStorage.getItem('pp_user'));
      if (sessionUser) {
        const db = getMockDB();
        const user = db.users.find(u => u.email.toLowerCase() === sessionUser.email.toLowerCase());
        if (user && user.recent_transactions.some(tx => 
          survey.title.toLowerCase().includes(tx.description.toLowerCase()) || 
          tx.description.toLowerCase().includes(survey.title.toLowerCase()) ||
          (survey.title.toLowerCase().includes("streaming") && tx.description.toLowerCase().includes("streaming")) ||
          (survey.title.toLowerCase().includes("hållbar") && tx.description.toLowerCase().includes("hållbar")) ||
          (survey.title.toLowerCase().includes("spel") && tx.description.toLowerCase().includes("spel"))
        )) {
          return { data: null, error: "You have already completed this survey", status: 409 };
        }
      }

      return {
        data: {
          session_token: `sess-${Math.random().toString(36).substr(2)}`,
          survey_url: `https://pulseplay.se/simulated-survey-gate?id=${id}&pts=${survey.points_reward}`,
          points_reward: survey.points_reward,
          survey_name: survey.title
        },
        error: null
      };
    }
  },

  // POST /panel/redemptions
  requestRedemption: async (payload) => {
    try {
      const token = localStorage.getItem('pp_respondent_token');
      if (token && token.startsWith('mock-token-')) {
        throw new Error("Mock token detected");
      }
      const response = await fetch(`${BASE_URL}/panel/redemptions`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(payload)
      });
      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        return { data: null, error: errData.detail || errData.error || `Kunde inte begära uttag (${response.status})` };
      }
      const data = await response.json();
      return { data, error: null };
    } catch (e) {
      console.warn("API server unreachable, using mock requestRedemption fallback:", e);
      return api.requestRedemptionMock(payload);
    }
  },

  // GET /panel/redemptions
  redemptions: async () => {
    try {
      const token = localStorage.getItem('pp_respondent_token');
      if (token && token.startsWith('mock-token-')) {
        throw new Error("Mock token detected");
      }
      const response = await fetch(`${BASE_URL}/panel/redemptions`, {
        method: 'GET',
        headers: getHeaders()
      });
      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        return { data: null, error: errData.detail || errData.error || `Kunde inte hämta historik (${response.status})` };
      }
      const data = await response.json();
      return { data, error: null };
    } catch (e) {
      console.warn("API server unreachable, using mock redemptions fallback:", e);
      return api.redemptionsMock();
    }
  },

  // Mock-specific operation: Request redemption in local storage DB
  requestRedemptionMock: async (payload) => {
    const sessionUser = JSON.parse(localStorage.getItem('pp_user'));
    if (!sessionUser) return { data: null, error: "Session saknas" };

    const db = getMockDB();
    const user = db.users.find(u => u.email.toLowerCase() === sessionUser.email.toLowerCase());
    if (!user) return { data: null, error: "Användare saknas" };

    if (user.total_points < payload.points) {
      return { data: null, error: "Insufficient points" };
    }
    if (payload.points < 500) {
      return { data: null, error: "Minimum redemption is 500 points" };
    }
    if (!["gift_card", "swish", "bank_transfer"].includes(payload.method)) {
      return { data: null, error: "Invalid method" };
    }

    // Deduct points
    user.total_points -= payload.points;
    user.tier = calculateTier(user.total_points);
    user.recent_transactions.unshift({
      id: `t-${Date.now()}`,
      description: `Redemption request via ${payload.method}`,
      amount: -payload.points,
      date: new Date().toISOString()
    });

    const newRedemption = {
      id: `red-${Math.random().toString(36).substr(2, 9)}`,
      points_requested: payload.points,
      method: payload.method,
      status: "pending",
      note: payload.note || null,
      created_at: new Date().toISOString(),
      resolved_at: null,
      respondent_id: user.email
    };

    if (!db.redemptions) db.redemptions = [];
    db.redemptions.push(newRedemption);

    saveMockDB(db);
    localStorage.setItem('pp_user', JSON.stringify(user));

    return { data: newRedemption, error: null };
  },

  // Mock-specific operation: Get redemptions in local storage DB
  redemptionsMock: async () => {
    const sessionUser = JSON.parse(localStorage.getItem('pp_user'));
    if (!sessionUser) return { data: [], error: "Session saknas" };

    const db = getMockDB();
    const list = (db.redemptions || []).filter(r => r.respondent_id === sessionUser.email);
    list.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    return { data: list, error: null };
  },

  // Mock-specific operation: Redeem a prize in local storage DB
  redeemPrizeMock: async (prizeName, ptsCost) => {
    const sessionUser = JSON.parse(localStorage.getItem('pp_user'));
    if (!sessionUser) return { data: null, error: "Session saknas" };
    
    const db = getMockDB();
    const user = db.users.find(u => u.email.toLowerCase() === sessionUser.email.toLowerCase());
    if (!user) return { data: null, error: "Användare saknas" };
    
    if (user.total_points < ptsCost) return { data: null, error: "Otillräckliga poäng" };
    
    user.total_points -= ptsCost;
    user.tier = calculateTier(user.total_points);
    if (!user.redeemed_prizes) user.redeemed_prizes = [];
    user.redeemed_prizes.push(prizeName);
    
    user.recent_transactions.unshift({
      id: `t-${Date.now()}`,
      description: `Inlöst: ${prizeName}`,
      amount: -ptsCost,
      date: new Date().toISOString()
    });
    
    saveMockDB(db);
    localStorage.setItem('pp_user', JSON.stringify(user));
    
    return { data: user, error: null };
  },

  // Mock-specific operation: Update user interests in local storage DB
  updateInterestsMock: async (newInterests) => {
    const sessionUser = JSON.parse(localStorage.getItem('pp_user'));
    if (!sessionUser) return { data: null, error: "Session saknas" };
    
    const db = getMockDB();
    const user = db.users.find(u => u.email.toLowerCase() === sessionUser.email.toLowerCase());
    if (!user) return { data: null, error: "Användare saknas" };
    
    user.interests = newInterests;
    saveMockDB(db);
    localStorage.setItem('pp_user', JSON.stringify(user));
    
    return { data: user, error: null };
  }
};
