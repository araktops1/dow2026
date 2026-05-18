import { useState, useRef, useCallback } from "react";
import BrandIcon from "./components/BrandIcon";
import { detectPlatform, isValidUrl, PLATFORM_INFO, Platform } from "./utils/platformDetector";
import { analyzeUrl, executeDownload, AnalyzedVideo, DownloadOption } from "./utils/downloader";

// ─── PLATFORM GRID DATA ────────────────────────────────────────────────────────
const PLATFORM_LIST: { id: Platform; name: string }[] = [
  { id: "youtube", name: "يوتيوب" },
  { id: "instagram", name: "إنستقرام" },
  { id: "facebook", name: "فيسبوك" },
  { id: "tiktok", name: "تيك توك" },
  { id: "twitter", name: "X" },
  { id: "snapchat", name: "سناب" },
  { id: "reddit", name: "ريديت" },
  { id: "vimeo", name: "فيميو" },
  { id: "twitch", name: "تويتش" },
  { id: "linkedin", name: "لينكدإن" },
  { id: "pinterest", name: "بنترست" },
  { id: "dailymotion", name: "ديلي موشن" },
  { id: "soundcloud", name: "ساوند كلاود" },
  { id: "tumblr", name: "تامبلر" },
  { id: "mixcloud", name: "ميكسكلاود" },
  { id: "bilibili", name: "بيلي بيلي" },
  { id: "spotify", name: "سبوتيفاي" },
  { id: "telegram", name: "تيليجرام" },
];

const FEATURES = [
  {
    icon: "⚡",
    title: "تنزيل فائق السرعة",
    desc: "خوارزميات متطورة تضمن أعلى سرعة تنزيل ممكنة مع أقل ضغط على الخادم",
    gradient: "from-yellow-400 to-orange-500",
    bg: "from-yellow-500/10 to-orange-500/10",
    border: "border-yellow-500/20",
  },
  {
    icon: "🔒",
    title: "آمن وخصوصيتك محفوظة",
    desc: "لا نخزن أي بيانات خاصة بك. روابطك وملفاتك خاصة بك وحدك تماماً",
    gradient: "from-green-400 to-emerald-500",
    bg: "from-green-500/10 to-emerald-500/10",
    border: "border-green-500/20",
  },
  {
    icon: "✨",
    title: "جودة استثنائية",
    desc: "نتيح تنزيل الفيديو بأعلى جودة متاحة تصل إلى 4K Ultra HD بدون فقدان",
    gradient: "from-blue-400 to-violet-500",
    bg: "from-blue-500/10 to-violet-500/10",
    border: "border-blue-500/20",
  },
];

const STEPS = [
  { icon: "📋", num: "1", title: "انسخ الرابط", desc: "انسخ رابط أي فيديو من أي منصة" },
  { icon: "📌", num: "2", title: "الصق الرابط", desc: "الصق الرابط في مربع البحث" },
  { icon: "⚙️", num: "3", title: "اختر الجودة", desc: "حدد جودة الفيديو أو الصوت" },
  { icon: "✅", num: "4", title: "نزّل الآن", desc: "اضغط تنزيل وسيبدأ فوراً!" },
];

const FAQ = [
  {
    q: "ما هي المنصات التي تدعمها؟",
    a: "تدعم منصة الغربي أكثر من 50 منصة تشمل يوتيوب، إنستقرام، فيسبوك، تيك توك، تويتر، سناب شات، ريديت، فيميو، تويتش، لينكد إن، بينتيريست، وكثير غيرها.",
  },
  {
    q: "هل يمكنني تنزيل الصوت فقط؟",
    a: 'نعم! عند تحليل الرابط ستجد تبويب "صوت" يتيح لك تنزيل الصوت فقط بجودات متعددة تصل إلى 320 كيلوبت في الثانية.',
  },
  {
    q: "هل الخدمة مجانية تماماً؟",
    a: "نعم، منصة الغربي مجانية تماماً بدون أي رسوم أو اشتراكات. استمتع بتنزيل غير محدود بدون قيود.",
  },
  {
    q: "هل بياناتي محفوظة؟",
    a: "نحن لا نخزن أي بيانات خاصة بك. الروابط التي تدخلها لا تُحفظ على خوادمنا وخصوصيتك هي أولويتنا.",
  },
];

type AppState = "idle" | "analyzing" | "ready" | "error";

export default function App() {
  const [url, setUrl] = useState("");
  const [state, setState] = useState<AppState>("idle");
  const [video, setVideo] = useState<AnalyzedVideo | null>(null);
  const [errorMsg, setErrorMsg] = useState("");
  const [activeTab, setActiveTab] = useState<"video" | "audio">("video");
  const [downloading, setDownloading] = useState<string | null>(null);
  const [downloadError, setDownloadError] = useState<string | null>(null);
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [imgError, setImgError] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);

  const detectedPlatform = url ? detectPlatform(url) : "unknown";

  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        setUrl(text);
        setVideo(null);
        setState("idle");
        setErrorMsg("");
      }
    } catch {
      inputRef.current?.focus();
    }
  };

  const handleClear = () => {
    setUrl("");
    setVideo(null);
    setState("idle");
    setErrorMsg("");
    setDownloadError(null);
    inputRef.current?.focus();
  };

  const handleAnalyze = useCallback(async () => {
    const trimmed = url.trim();
    if (!trimmed) return;

    if (!isValidUrl(trimmed)) {
      setState("error");
      setErrorMsg("الرابط غير صالح. يرجى نسخ رابط صحيح من أحد المواقع المدعومة.");
      return;
    }

    setState("analyzing");
    setErrorMsg("");
    setDownloadError(null);
    setVideo(null);
    setImgError(false);

    try {
      const platform = detectPlatform(trimmed);
      const analyzed = await analyzeUrl(trimmed, platform);

      if (!analyzed.options.length) {
        setState("error");
        setErrorMsg("تعذّر استخراج خيارات التنزيل لهذا الرابط. تأكد أن الفيديو عام وحاول مجدداً.");
        return;
      }

      setVideo(analyzed);
      setState("ready");
      setActiveTab("video");
      setTimeout(() => {
        resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 100);
    } catch {
      setState("error");
      setErrorMsg("حدث خطأ أثناء تحليل الرابط. يرجى التأكد من صحة الرابط والمحاولة مرة أخرى.");
    }
  }, [url]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") handleAnalyze();
  };

  const triggerSave = async (fileUrl: string, filename: string) => {
    try {
      const res = await fetch(fileUrl, { mode: "cors" });
      if (!res.ok) throw new Error("blob fetch failed");
      const blob = await res.blob();
      const blobUrl = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = blobUrl;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(blobUrl), 60000);
      return;
    } catch {
      const a = document.createElement("a");
      a.href = fileUrl;
      a.download = filename;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    }
  };

  const handleDownload = async (option: DownloadOption) => {
    if (!url || !video) return;
    setDownloading(option.id);
    setDownloadError(null);

    try {
      const result = await executeDownload(url.trim(), option);
      if (result.status === "error") {
        setDownloadError(result.error?.message || "تعذّر التنزيل. أعد المحاولة بعد قليل.");
        return;
      }

      const baseName = option.filename || "video";
      if (result.pickerUrls && result.pickerUrls.length > 0) {
        for (let i = 0; i < result.pickerUrls.length; i++) {
          const ext = option.format === "jpg" ? "jpg" : option.format;
          await triggerSave(result.pickerUrls[i], `${baseName}-${i + 1}.${ext}`);
          if (i < result.pickerUrls.length - 1) await new Promise((r) => setTimeout(r, 350));
        }
        return;
      }

      if (result.url) {
        const filename = result.filename || `${baseName}.${option.format}`;
        await triggerSave(result.url, filename);
        return;
      }

      setDownloadError("لم يُرجِع الخادم رابط تنزيل صالحاً.\nالحل:\n• اختر جودة أخرى\n• تحقق من الرابط");
    } catch (err) {
      console.error("Download error:", err);
      setDownloadError("فشل الاتصال بخادم التنزيل.\nالحل:\n• تحقق من اتصالك بالإنترنت\n• أعد المحاولة بعد قليل");
    } finally {
      setDownloading(null);
    }
  };

  const filteredOptions = (video?.options || []).filter((o) => o.type === activeTab);

  return (
    <div
      className="min-h-screen bg-[#080810] text-white selection:bg-violet-500/30"
      style={{ fontFamily: "'Cairo', sans-serif" }}
      dir="rtl"
    >
      {/* Animated background */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute top-[-15%] right-[-10%] w-[600px] h-[600px] bg-violet-700/15 rounded-full blur-[150px]" />
        <div className="absolute bottom-[5%] left-[-10%] w-[500px] h-[500px] bg-blue-700/12 rounded-full blur-[120px]" />
        <div className="absolute top-[40%] left-[30%] w-[400px] h-[400px] bg-purple-700/8 rounded-full blur-[100px]" />
        {/* Grid overlay */}
        <div
          className="absolute inset-0 opacity-[0.02]"
          style={{
            backgroundImage: `linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)`,
            backgroundSize: "50px 50px",
          }}
        />
      </div>

      {/* ── HEADER ─────────────────────────────────────────────────────────── */}
      <header className="relative z-20 border-b border-white/5 bg-black/20 backdrop-blur-xl sticky top-0">
        <div className="max-w-6xl mx-auto px-4 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-blue-600 flex items-center justify-center shadow-lg shadow-violet-500/25">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="white" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>
              </svg>
            </div>
            <div>
              <h1 className="font-black text-base leading-none bg-gradient-to-r from-violet-300 to-blue-300 bg-clip-text text-transparent">
                منصة الغربي
              </h1>
              <p className="text-[10px] text-white/35 leading-none mt-0.5 font-medium">لتنزيل الفيديوهات</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-bold">
              🆓 مجاناً
            </span>
            <span className="hidden sm:flex px-3 py-1.5 rounded-full bg-violet-500/10 border border-violet-500/20 text-violet-300 text-xs font-bold items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-violet-400 animate-pulse" />
              +50 منصة
            </span>
          </div>
        </div>
      </header>

      {/* ── HERO ───────────────────────────────────────────────────────────── */}
      <section className="relative z-10 pt-16 pb-8 px-4">
        <div className="max-w-4xl mx-auto text-center">
          {/* Floating badges */}
          <div className="flex flex-wrap justify-center gap-2 mb-8">
            {[
              { label: "+50 منصة مدعومة", color: "violet", dot: true },
              { label: "🆓 مجاناً بدون اشتراك", color: "emerald" },
              { label: "⚡ تنزيل سريع", color: "yellow" },
              { label: "4K أعلى جودة", color: "blue" },
            ].map((b, i) => (
              <span
                key={i}
                className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-bold border
                  ${b.color === "violet" ? "bg-violet-500/10 border-violet-500/25 text-violet-300" : ""}
                  ${b.color === "emerald" ? "bg-emerald-500/10 border-emerald-500/25 text-emerald-300" : ""}
                  ${b.color === "yellow" ? "bg-yellow-500/10 border-yellow-500/25 text-yellow-300" : ""}
                  ${b.color === "blue" ? "bg-blue-500/10 border-blue-500/25 text-blue-300" : ""}
                `}
              >
                {b.dot && <span className="w-1.5 h-1.5 rounded-full bg-violet-400 animate-pulse" />}
                {b.label}
              </span>
            ))}
          </div>

          <h2 className="text-4xl sm:text-5xl md:text-6xl font-black leading-tight mb-5">
            <span className="text-white">نزّل أي فيديو من</span>
            <br />
            <span className="bg-gradient-to-r from-violet-400 via-blue-400 to-cyan-400 bg-clip-text text-transparent">
              أي منصة في ثوانٍ
            </span>
          </h2>
          <p className="text-white/45 text-base sm:text-lg max-w-xl mx-auto mb-10 leading-relaxed font-medium">
            الصق رابط الفيديو واحصل على أعلى جودة متاحة — بدون إعلانات، بدون تسجيل، مباشرة في جهازك
          </p>

          {/* ── SEARCH BOX ───────────────────────────────────────────────── */}
          <div className="max-w-2xl mx-auto">
            <div className="relative group">
              <div className="absolute inset-0 bg-gradient-to-r from-violet-500/25 to-blue-500/25 rounded-2xl blur-xl transition-all duration-500 opacity-70 group-focus-within:opacity-100 group-focus-within:blur-2xl" />
              <div className="relative flex items-center gap-2 bg-white/4 border border-white/10 rounded-2xl p-2 backdrop-blur-sm group-focus-within:border-violet-500/40 transition-all duration-300">
                {/* Platform indicator */}
                {url && detectedPlatform !== "unknown" && (
                  <div className="flex-shrink-0 pr-1 pl-2">
                    <BrandIcon platform={detectedPlatform} size={26} />
                  </div>
                )}
                {(!url || detectedPlatform === "unknown") && (
                  <div className="flex-shrink-0 pr-1 pl-2 text-white/20">
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
                    </svg>
                  </div>
                )}

                <input
                  ref={inputRef}
                  type="url"
                  value={url}
                  onChange={(e) => {
                    setUrl(e.target.value);
                    if (state !== "idle") {
                      setState("idle");
                      setVideo(null);
                      setErrorMsg("");
                      setDownloadError(null);
                    }
                  }}
                  onKeyDown={handleKeyDown}
                  placeholder="الصق رابط الفيديو هنا... (يوتيوب، إنستقرام، تيك توك...)"
                  className="flex-1 bg-transparent outline-none text-white placeholder-white/25 text-sm py-3 min-w-0 font-medium"
                  dir="rtl"
                  autoComplete="off"
                  spellCheck={false}
                />

                {url && (
                  <button
                    onClick={handleClear}
                    className="flex-shrink-0 w-7 h-7 rounded-lg bg-white/5 hover:bg-white/10 text-white/30 hover:text-white/60 flex items-center justify-center transition-all"
                    title="مسح"
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                      <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
                    </svg>
                  </button>
                )}

                <button
                  onClick={handlePaste}
                  className="flex-shrink-0 px-3.5 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/8 text-white/50 hover:text-white/80 text-xs font-bold transition-all whitespace-nowrap"
                >
                  لصق
                </button>

                <button
                  onClick={handleAnalyze}
                  disabled={!url.trim() || state === "analyzing"}
                  className="flex-shrink-0 px-5 py-2.5 rounded-xl bg-gradient-to-r from-violet-500 to-blue-500 hover:from-violet-400 hover:to-blue-400 disabled:opacity-40 disabled:cursor-not-allowed text-white font-black text-sm transition-all duration-200 shadow-lg shadow-violet-500/25 whitespace-nowrap flex items-center gap-2 active:scale-95"
                >
                  {state === "analyzing" ? (
                    <>
                      <svg className="animate-spin w-4 h-4 flex-shrink-0" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
                      </svg>
                      تحليل...
                    </>
                  ) : (
                    <>
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>
                      </svg>
                      تحليل
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Error state */}
            {state === "error" && (
              <div className="mt-4 p-4 rounded-xl bg-red-500/10 border border-red-500/20 flex items-start gap-3 text-right">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#EF4444" strokeWidth="2" className="flex-shrink-0 mt-0.5">
                  <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
                </svg>
                <p className="text-red-400 text-sm font-medium">{errorMsg}</p>
              </div>
            )}

            {/* Analyzing */}
            {state === "analyzing" && (
              <div className="mt-4 p-4 rounded-xl bg-violet-500/8 border border-violet-500/15 flex items-center gap-3">
                <div className="flex gap-1.5 flex-shrink-0">
                  {[0, 1, 2].map((i) => (
                    <div key={i} className="w-2 h-2 rounded-full bg-violet-400 animate-bounce" style={{ animationDelay: `${i * 0.15}s` }} />
                  ))}
                </div>
                <div>
                  <p className="text-violet-300 text-sm font-bold">جاري تحليل الرابط...</p>
                  {detectedPlatform !== "unknown" && (
                    <p className="text-violet-400/60 text-xs mt-0.5">تم اكتشاف: {PLATFORM_INFO[detectedPlatform].name}</p>
                  )}
                </div>
              </div>
            )}

            {/* ── RESULTS ────────────────────────────────────────────────── */}
            {state === "ready" && video && (
              <div ref={resultsRef} className="mt-5 rounded-2xl bg-white/3 border border-white/8 overflow-hidden shadow-2xl shadow-black/50">
                {/* Thumbnail */}
                <div className="relative">
                  {video.thumbnail && !imgError ? (
                    <div className="relative aspect-video bg-black/50 overflow-hidden">
                      <img
                        src={video.thumbnail}
                        alt={video.title}
                        className="w-full h-full object-cover"
                        onError={() => setImgError(true)}
                        loading="lazy"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                      <div className="absolute top-3 right-3 flex items-center gap-2 bg-black/60 backdrop-blur-sm px-3 py-1.5 rounded-full border border-white/10">
                        <BrandIcon platform={video.platform} size={18} />
                        <span className="text-xs text-white/80 font-bold">{PLATFORM_INFO[video.platform]?.name}</span>
                      </div>
                      {video.duration && (
                        <span className="absolute bottom-3 left-3 text-xs text-white bg-black/70 px-2 py-1 rounded-lg font-mono font-bold">
                          {video.duration}
                        </span>
                      )}
                    </div>
                  ) : (
                    <div className="relative h-40 bg-gradient-to-br from-violet-900/30 to-blue-900/30 flex flex-col items-center justify-center gap-3 border-b border-white/5">
                      <BrandIcon platform={video.platform} size={48} />
                      <div className="flex items-center gap-2 bg-black/40 backdrop-blur-sm px-3 py-1.5 rounded-full border border-white/10">
                        <span className="text-xs text-white/70 font-bold">{PLATFORM_INFO[video.platform]?.name}</span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Video info */}
                <div className="px-5 py-4 border-b border-white/5">
                  <h3 className="font-black text-white text-base leading-snug mb-1 line-clamp-2 text-right">
                    {video.title || "فيديو بدون عنوان"}
                  </h3>
                  {video.author && (
                    <p className="text-white/40 text-sm font-medium text-right">
                      بواسطة: {video.author}
                    </p>
                  )}
                  <div className="flex items-center gap-2 mt-2 flex-wrap">
                    <span className="flex items-center gap-1.5 text-xs text-emerald-400 font-bold bg-emerald-500/10 border border-emerald-500/15 px-2.5 py-1 rounded-full">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                      جاهز للتنزيل
                    </span>
                    <a
                      href={video.originalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs text-white/30 hover:text-white/50 truncate max-w-[200px] transition-colors"
                    >
                      {video.originalUrl.slice(0, 50)}{video.originalUrl.length > 50 ? "..." : ""}
                    </a>
                  </div>
                </div>

                {/* Tabs */}
                <div className="flex border-b border-white/5">
                  {(["video", "audio"] as const).map((tab) => (
                    <button
                      key={tab}
                      onClick={() => setActiveTab(tab)}
                      className={`flex-1 py-3 text-sm font-black transition-all duration-200 flex items-center justify-center gap-2 ${
                        activeTab === tab
                          ? "text-violet-300 border-b-2 border-violet-400 bg-violet-500/5"
                          : "text-white/35 hover:text-white/55"
                      }`}
                    >
                      {tab === "video" ? (
                        <>
                          <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
                            <polygon points="23 7 16 12 23 17 23 7"/><rect x="1" y="5" width="15" height="14" rx="2" ry="2"/>
                          </svg>
                          فيديو
                        </>
                      ) : (
                        <>
                          <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>
                          </svg>
                          صوت فقط
                        </>
                      )}
                    </button>
                  ))}
                </div>

                {/* Download options */}
                <div className="p-3 space-y-2">
                  {downloadError && (
                    <div className="px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm font-medium flex items-start gap-2">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="flex-shrink-0 mt-0.5">
                        <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
                      </svg>
                      <span className="whitespace-pre-line leading-relaxed">{downloadError}</span>
                    </div>
                  )}

                  {filteredOptions.length === 0 ? (
                    <div className="px-4 py-6 text-center text-white/30 text-sm">
                      لا توجد خيارات متاحة لهذا النوع
                    </div>
                  ) : (
                    filteredOptions.map((opt) => {
                      const isDownloading = downloading === opt.id;
                      const badge = opt.badge;
                      const badgeStyle =
                        badge === "4K" ? "text-cyan-300 bg-cyan-500/10 border-cyan-500/20" :
                        badge === "2K" ? "text-blue-300 bg-blue-500/10 border-blue-500/20" :
                        badge === "FHD" ? "text-violet-300 bg-violet-500/10 border-violet-500/20" :
                        badge === "HD" ? "text-green-300 bg-green-500/10 border-green-500/20" :
                        badge === "MP3" || badge === "M4A" || badge === "OPUS" ? "text-amber-300 bg-amber-500/10 border-amber-500/20" :
                        badge === "AUTO" ? "text-emerald-300 bg-emerald-500/10 border-emerald-500/20" :
                        "text-white/40 bg-white/5 border-white/10";
                      return (
                        <div
                          key={opt.id}
                          className="flex items-center gap-3 px-4 py-3 rounded-xl bg-white/3 hover:bg-white/5 border border-white/5 hover:border-violet-500/20 transition-all duration-200 group"
                        >
                          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500/15 to-blue-500/15 border border-violet-500/15 flex items-center justify-center flex-shrink-0">
                            {opt.type === "video" ? (
                              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-violet-400">
                                <polygon points="23 7 16 12 23 17 23 7"/><rect x="1" y="5" width="15" height="14" rx="2" ry="2"/>
                              </svg>
                            ) : (
                              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-blue-400">
                                <path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>
                              </svg>
                            )}
                          </div>

                          <div className="flex-1 text-right min-w-0">
                            <p className="text-sm font-black text-white/90 leading-none">{opt.label}</p>
                            <p className="text-xs text-white/35 mt-1 font-medium">
                              {opt.quality}
                              {opt.sizeBytes ? ` · ${(opt.sizeBytes / 1048576).toFixed(1)} ميجابايت` : ""}
                            </p>
                          </div>

                          {badge && (
                            <span className={`text-[10px] font-black px-2 py-0.5 rounded-md border flex-shrink-0 ${badgeStyle}`}>
                              {badge}
                            </span>
                          )}

                          <button
                            onClick={() => handleDownload(opt)}
                            disabled={isDownloading || !!downloading}
                            className="flex-shrink-0 flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-violet-500 to-blue-500 hover:from-violet-400 hover:to-blue-400 disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs font-black transition-all duration-200 shadow-md shadow-violet-500/20 active:scale-95 whitespace-nowrap"
                          >
                            {isDownloading ? (
                              <>
                                <svg className="animate-spin w-3.5 h-3.5" fill="none" viewBox="0 0 24 24">
                                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
                                </svg>
                                جاري التنزيل...
                              </>
                            ) : (
                              <>
                                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>
                                </svg>
                                تنزيل
                              </>
                            )}
                          </button>
                        </div>
                      );
                    })
                  )}
                </div>

                {/* Footer note */}
                <div className="px-5 py-3 border-t border-white/5 flex items-center justify-between">
                  <p className="text-[11px] text-white/20 font-medium">التنزيل مباشر إلى جهازك</p>
                  <div className="flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    <p className="text-[11px] text-emerald-400/70 font-bold">مشفّر وآمن</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ── PLATFORMS ──────────────────────────────────────────────────────── */}
      <section className="relative z-10 py-16 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-10">
            <p className="text-white/25 text-xs uppercase tracking-widest font-bold mb-2">المنصات المدعومة</p>
            <h3 className="text-2xl sm:text-3xl font-black text-white">
              أكثر من <span className="text-violet-400">50</span> موقع
            </h3>
          </div>
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-9 gap-3">
            {PLATFORM_LIST.map((p, i) => (
              <div
                key={i}
                className="flex flex-col items-center gap-2 p-3 rounded-2xl bg-white/3 border border-white/6 hover:bg-white/6 hover:border-white/12 transition-all duration-200 cursor-default group"
              >
                <div className="group-hover:scale-110 transition-transform duration-200">
                  <BrandIcon platform={p.id} size={32} />
                </div>
                <span className="text-[11px] text-white/50 group-hover:text-white/75 font-bold transition-colors text-center leading-tight">
                  {p.name}
                </span>
              </div>
            ))}
          </div>
          <p className="text-center text-white/25 text-sm mt-6 font-medium">
            + وأكثر من 32 منصة ومجتمع إبداعي آخر
          </p>
        </div>
      </section>

      {/* ── FEATURES ───────────────────────────────────────────────────────── */}
      <section className="relative z-10 py-16 px-4">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <p className="text-white/25 text-xs uppercase tracking-widest font-bold mb-2">لماذا الغربي؟</p>
            <h3 className="text-2xl sm:text-3xl font-black text-white">
              تنزيل سريع وآمن من{" "}
              <span className="bg-gradient-to-r from-violet-400 to-blue-400 bg-clip-text text-transparent">
                جميع المنصات
              </span>
            </h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {FEATURES.map((f, i) => (
              <div
                key={i}
                className={`relative p-6 rounded-2xl bg-gradient-to-br ${f.bg} border ${f.border} hover:scale-[1.02] transition-all duration-300 group overflow-hidden`}
              >
                <div className={`absolute -top-6 -right-6 w-28 h-28 bg-gradient-to-br ${f.gradient} opacity-5 rounded-full blur-2xl group-hover:opacity-10 transition-opacity`} />
                <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${f.gradient} flex items-center justify-center text-2xl mb-4 shadow-xl`}>
                  {f.icon}
                </div>
                <h4 className="font-black text-lg text-white mb-2 text-right">{f.title}</h4>
                <p className="text-white/45 text-sm leading-relaxed text-right font-medium">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── HOW TO ─────────────────────────────────────────────────────────── */}
      <section className="relative z-10 py-16 px-4">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <p className="text-white/25 text-xs uppercase tracking-widest font-bold mb-2">بسيط وسريع</p>
            <h3 className="text-2xl sm:text-3xl font-black text-white">كيف تستخدم المنصة؟</h3>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {STEPS.map((s, i) => (
              <div key={i} className="relative text-center group">
                <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-violet-500/15 to-blue-500/15 border border-violet-500/15 flex items-center justify-center text-2xl mb-3 group-hover:scale-110 group-hover:border-violet-400/30 transition-all duration-300">
                  {s.icon}
                </div>
                <div className="w-7 h-7 mx-auto rounded-full bg-gradient-to-r from-violet-500 to-blue-500 flex items-center justify-center text-xs font-black text-white mb-3 shadow-lg shadow-violet-500/25">
                  {s.num}
                </div>
                <h4 className="font-black text-sm text-white mb-1.5">{s.title}</h4>
                <p className="text-white/35 text-xs leading-relaxed font-medium">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FAQ ────────────────────────────────────────────────────────────── */}
      <section className="relative z-10 py-16 px-4">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-10">
            <p className="text-white/25 text-xs uppercase tracking-widest font-bold mb-2">استفساراتك</p>
            <h3 className="text-2xl sm:text-3xl font-black text-white">أسئلة شائعة</h3>
          </div>
          <div className="space-y-3">
            {FAQ.map((faq, i) => (
              <div
                key={i}
                className={`rounded-2xl border transition-all duration-300 overflow-hidden ${
                  openFaq === i
                    ? "border-violet-500/25 bg-violet-500/5"
                    : "border-white/6 bg-white/2 hover:border-white/12"
                }`}
              >
                <button
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  className="w-full flex items-center justify-between px-5 py-4 text-right gap-4"
                >
                  <span className="font-black text-white/85 text-sm">{faq.q}</span>
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    className={`flex-shrink-0 text-violet-400 transition-transform duration-300 ${openFaq === i ? "rotate-180" : ""}`}
                  >
                    <polyline points="6 9 12 15 18 9"/>
                  </svg>
                </button>
                {openFaq === i && (
                  <div className="px-5 pb-5 text-white/45 text-sm leading-relaxed border-t border-white/5 pt-4 font-medium text-right">
                    {faq.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ────────────────────────────────────────────────────────────── */}
      <section className="relative z-10 py-10 px-4">
        <div className="max-w-3xl mx-auto">
          <div className="relative rounded-3xl overflow-hidden border border-violet-500/15 p-8 sm:p-12 text-center">
            <div className="absolute inset-0 bg-gradient-to-br from-violet-600/10 via-blue-600/8 to-transparent" />
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-72 h-36 bg-violet-500/15 rounded-full blur-3xl" />
            <div className="relative z-10">
              <h3 className="text-2xl sm:text-3xl font-black text-white mb-3">جاهز للتنزيل؟</h3>
              <p className="text-white/40 text-sm sm:text-base mb-7 font-medium">
                ابدأ الآن مجاناً — لا تسجيل، لا إعلانات، لا قيود
              </p>
              <button
                onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
                className="inline-flex items-center gap-2 px-8 py-3.5 rounded-2xl bg-gradient-to-r from-violet-500 to-blue-500 hover:from-violet-400 hover:to-blue-400 text-white font-black text-base transition-all duration-200 shadow-xl shadow-violet-500/25 hover:scale-105 active:scale-95"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>
                </svg>
                ابدأ التنزيل الآن
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ── FOOTER ─────────────────────────────────────────────────────────── */}
      <footer className="relative z-10 border-t border-white/5 py-8 px-4 mt-6">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-5">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-500 to-blue-600 flex items-center justify-center shadow-lg shadow-violet-500/15">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="white">
                  <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>
                </svg>
              </div>
              <div className="text-right">
                <p className="font-black text-sm bg-gradient-to-r from-violet-400 to-blue-400 bg-clip-text text-transparent">
                  منصة الغربي
                </p>
                <p className="text-white/25 text-xs font-medium">
                  © 2025 منصة الغربي — جميع الحقوق محفوظة
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 flex-wrap justify-center">
              <span className="px-3 py-1.5 rounded-full bg-emerald-500/8 border border-emerald-500/15 text-emerald-400 text-xs font-bold">🔒 آمن 100%</span>
              <span className="px-3 py-1.5 rounded-full bg-yellow-500/8 border border-yellow-500/15 text-yellow-400 text-xs font-bold">⚡ سريع</span>
              <span className="px-3 py-1.5 rounded-full bg-blue-500/8 border border-blue-500/15 text-blue-400 text-xs font-bold">🆓 مجاني</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
