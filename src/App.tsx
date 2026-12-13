import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  Calendar,
  Check,
  CheckCircle2,
  Copy,
  Download,
  FileText,
  Globe,
  Image as ImageIcon,
  MessageCircle,
  Share2,
  Ticket,
} from 'lucide-react';
import type {
  CampaignStatus,
  EnglishLevel,
  RegisterResponse,
  RegistrationRecord,
} from './types';
import {
  LOGO_PATH,
  buildWhatsAppActivationMessage,
  buildWhatsAppActivationUrl,
  dataUrlToPngBlob,
  downloadInvitationImage,
  downloadInvitationPdf,
  renderInvitationCard,
} from './utils/invitationCard';

type Language = 'en' | 'ar';

const ENGLISH_LEVELS: EnglishLevel[] = [
  'Beginner',
  'Intermediate',
  'Upper-Intermediate',
  'Advanced',
];

const STORAGE_KEY = 'fasla_invitation_record_v1';
const LANG_STORAGE_KEY = 'fasla_lang_v1';

const COPY = {
  en: {
    kicker: ['ELITE EXCELLENCE PROGRAM', '6 MONTHS TO FLUENCY', 'BY INVITATION ONLY'],
    heroTitle: 'Fluent English in Just 6 Months — By Exclusive Invitation',
    heroDescription:
      'Built for ambitious learners ready to master spoken and written English in 6 focused months. Admission is strictly limited to 650 seats and granted exclusively through a personalized invitation card.',
    remainingLabel: 'Remaining Invitations',
    ofTotalLeft: (total: number) => `of ${total} left`,
    courseStartLabel: 'Course Start',
    courseDateDisplay: 'December 25',
    claimedText: (claimed: number) => `${claimed} invitations already claimed`,
    filledText: (pct: number) => `${pct}% filled`,
    startsNote: 'Starts December 25',
    cardEntryNote: 'Invitation card required for entry',
    formTitle: 'Elite Program Invitation Registration',
    formSubtitle: (remaining: number) =>
      `Only ${remaining} exclusive invitations remain for the December 25 cohort.`,
    fullNameLabel: 'Full Name',
    fullNamePlaceholder: 'Enter your full name as it will appear on your invitation card',
    emailLabel: 'Email Address',
    emailPlaceholder: 'you@example.com',
    phoneLabel: 'WhatsApp / Phone Number',
    phonePlaceholder: '01XXXXXXXXX',
    levelLabel: 'Current English Level',
    levels: {
      Beginner: 'Beginner',
      Intermediate: 'Intermediate',
      'Upper-Intermediate': 'Upper-Intermediate',
      Advanced: 'Advanced',
    } as Record<EnglishLevel, string>,
    submitIdle: 'Claim My Seat & Generate Invitation Card',
    submitLoading: 'Generating Your Invitation Card...',
    submitSoldOut: 'All 650 Invitations Claimed',
    formFooterNote:
      '6-Month Mastery Track starts December 25 · Invitation-only admission with instant WhatsApp activation.',
    validationName:
      'Please enter your full name so it can be printed on your invitation card.',
    validationEmail: 'Please enter a valid email address.',
    validationPhone: 'Please enter a valid phone or WhatsApp number.',
    networkError: 'Network error while reserving your invitation. Please try again.',
    registerFailed: 'Registration failed. Please check your details and try again.',
    congrats: (name: string) => `Congratulations, ${name}!`,
    passReadyTitle: 'Your Exclusive Invitation Card Is Ready',
    passReadySubtitle:
      'Your unique code has been reserved exclusively for the December 25 6-month mastery intake.',
    uniqueCodeLabel: 'Unique Code',
    copyCodeAria: 'Copy unique invitation code',
    renderingCard: 'Rendering invitation card...',
    downloadPdf: 'Download Invitation (PDF)',
    downloadPng: 'Download Image (PNG)',
    finalStepTitle: 'Final Step: Activate Your Invitation on WhatsApp',
    finalStepDesc:
      'Your seat is reserved and ready for activation. Click below to open WhatsApp with your pre-filled details and attach your invitation card image to complete enrollment.',
    activateWhatsApp: 'Activate Invitation on WhatsApp',
    shareCard: 'Share Card',
    hintCopied:
      'Your invitation image has been copied and saved—paste or attach it in the WhatsApp chat to activate your seat.',
    hintDownloaded:
      'Your invitation image has been downloaded—attach it inside the WhatsApp chat to activate your seat.',
  },
  ar: {
    kicker: ['برنامج المتميزين', 'إتقان الإنجليزية في 6 شهور', 'ببطاقة دعوة حصرية فقط'],
    heroTitle: 'تحدث الإنجليزية بطلاقة خلال 6 شهور فقط — ببطاقة دعوة حصرية',
    heroDescription:
      'برنامج مكثف للمتميزين يهدف إلى تخريج متحدثين واثقين باللغة الإنجليزية خلال 6 شهور فقط. القبول محدود بـ 650 مقعداً ويتم حصرياً من خلال بطاقة دعوة شخصية بكود فريد.',
    remainingLabel: 'الدعوات المتبقية',
    ofTotalLeft: (total: number) => `من أصل ${total} دعوة`,
    courseStartLabel: 'موعد بداية الكورس',
    courseDateDisplay: '25 ديسمبر',
    claimedText: (claimed: number) => `تم حجز ${claimed} دعوة بالفعل`,
    filledText: (pct: number) => `تم إشغال ${pct}%`,
    startsNote: 'يبدأ 25 ديسمبر',
    cardEntryNote: 'الدخول ببطاقة الدعوة المخصصة فقط',
    formTitle: 'تسجيل دعوة برنامج المتميزين',
    formSubtitle: (remaining: number) =>
      `متبقي ${remaining} دعوة حصرية فقط لدفعة 25 ديسمبر.`,
    fullNameLabel: 'الاسم الكامل',
    fullNamePlaceholder: 'اكتب اسمك الكامل كما سيظهر على بطاقة الدعوة',
    emailLabel: 'البريد الإلكتروني',
    emailPlaceholder: 'you@example.com',
    phoneLabel: 'رقم الهاتف / الواتساب',
    phonePlaceholder: '01XXXXXXXXX',
    levelLabel: 'مستواك الحالي في اللغة الإنجليزية',
    levels: {
      Beginner: 'مبتدئ',
      Intermediate: 'متوسط',
      'Upper-Intermediate': 'فوق المتوسط',
      Advanced: 'متقدم',
    } as Record<EnglishLevel, string>,
    submitIdle: 'احجز مقعدك واستلم بطاقة الدعوة',
    submitLoading: 'جاري إصدار بطاقة الدعوة الخاصة بك...',
    submitSoldOut: 'تم حجز جميع الـ 650 دعوة',
    formFooterNote:
      'برنامج الـ 6 شهور يبدأ 25 ديسمبر · القبول ببطاقة دعوة فقط مع تفعيل فوري عبر واتساب.',
    validationName: 'يرجى كتابة اسمك الكامل ليتم طباعته على بطاقة الدعوة.',
    validationEmail: 'يرجى إدخال بريد إلكتروني صحيح.',
    validationPhone: 'يرجى إدخال رقم هاتف أو واتساب صحيح.',
    networkError: 'حدث خطأ في الاتصال أثناء حجز الدعوة. يرجى المحاولة مرة أخرى.',
    registerFailed: 'تعذر إتمام التسجيل. يرجى مراجعة البيانات والمحاولة مجدداً.',
    congrats: (name: string) => `مبروك يا ${name}!`,
    passReadyTitle: 'بطاقة دعوتك الحصرية جاهزة الآن',
    passReadySubtitle:
      'تم حجز كود الدعوة الفريد الخاص بك حصرياً لدفعة 25 ديسمبر لبرنامج الـ 6 شهور.',
    uniqueCodeLabel: 'كود الدعوة الخاص بك',
    copyCodeAria: 'نسخ كود الدعوة',
    renderingCard: 'جاري تجهيز صورة بطاقة الدعوة...',
    downloadPdf: 'تحميل الدعوة (PDF)',
    downloadPng: 'تحميل الصورة (PNG)',
    finalStepTitle: 'الخطوة الأخيرة: تفعيل الدعوة عبر واتساب',
    finalStepDesc:
      'تم حجز مقعدك مبدئياً. اضغط على الزر بالأسفل للتحويل مباشرة إلى واتساب مع رسالتك الجاهزة، وأرفق صورة بطاقة الدعوة لتفعيل مقعدك رسمياً.',
    activateWhatsApp: 'تفعيل الدعوة عبر واتساب',
    shareCard: 'مشاركة البطاقة',
    hintCopied:
      'تم نسخ وحفظ صورة بطاقة الدعوة — قم بلصقها أو إرفاقها داخل محادثة واتساب لتفعيل مقعدك.',
    hintDownloaded:
      'تم تحميل صورة بطاقة الدعوة — قم بإرفاقها داخل محادثة واتساب لتفعيل مقعدك.',
  },
} as const;

export default function App() {
  const [lang, setLang] = useState<Language>(() => {
    try {
      const saved = localStorage.getItem(LANG_STORAGE_KEY);
      if (saved === 'ar' || saved === 'en') return saved;
    } catch {
      // Ignore storage read error
    }
    return 'en';
  });

  const [status, setStatus] = useState<CampaignStatus>({
    totalInvitations: 650,
    remainingInvitations: 54,
    courseDate: 'December 25',
  });
  const [statusLoaded, setStatusLoaded] = useState(false);

  // Form fields
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [englishLevel, setEnglishLevel] = useState<EnglishLevel>('Intermediate');

  // Submission & pass state
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [registration, setRegistration] = useState<RegistrationRecord | null>(null);
  const [cardImageUrl, setCardImageUrl] = useState<string | null>(null);
  const [isGeneratingCard, setIsGeneratingCard] = useState(false);

  // Action feedback states
  const [codeCopied, setCodeCopied] = useState(false);
  const [whatsAppHint, setWhatsAppHint] = useState<string | null>(null);
  const [hasSavedImage, setHasSavedImage] = useState(false);
  const [canShareFiles, setCanShareFiles] = useState(false);
  const [logoFailed, setLogoFailed] = useState(false);

  const t = COPY[lang];
  const isRtl = lang === 'ar';

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = isRtl ? 'rtl' : 'ltr';
    try {
      localStorage.setItem(LANG_STORAGE_KEY, lang);
    } catch {
      // Ignore storage write error
    }
  }, [lang, isRtl]);

  // Load live seat count and any saved personal pass
  useEffect(() => {
    let active = true;

    async function fetchStatus() {
      let loadedFromServer = false;
      try {
        const res = await fetch('/api/status');
        const contentType = res.headers.get('content-type') || '';
        if (res.ok && contentType.includes('application/json')) {
          const data = (await res.json()) as CampaignStatus;
          if (active && typeof data.remainingInvitations === 'number') {
            setStatus(data);
            loadedFromServer = true;
          }
        }
      } catch {
        // Fallback handled below
      }

      if (!loadedFromServer && active) {
        try {
          const savedRemaining = localStorage.getItem(FALLBACK_REMAINING_KEY);
          if (savedRemaining !== null) {
            const parsed = Number(savedRemaining);
            if (!Number.isNaN(parsed) && parsed >= 0) {
              setStatus((prev) => ({
                ...prev,
                remainingInvitations: Math.min(prev.remainingInvitations, parsed),
              }));
            }
          }
        } catch {
          // Ignore storage read errors
        }
      }

      if (active) setStatusLoaded(true);
    }

    fetchStatus();

    try {
      const savedRaw = localStorage.getItem(STORAGE_KEY);
      if (savedRaw) {
        const saved = JSON.parse(savedRaw) as RegistrationRecord;
        if (saved && saved.code && saved.fullName) {
          setRegistration(saved);
        }
      }
    } catch {
      // Ignore invalid local storage
    }

    return () => {
      active = false;
    };
  }, []);

  // Render high-resolution personalized invitation card whenever registration updates
  useEffect(() => {
    if (!registration) {
      setCardImageUrl(null);
      return;
    }

    let cancelled = false;
    setIsGeneratingCard(true);

    renderInvitationCard(registration)
      .then((dataUrl) => {
        if (!cancelled) {
          setCardImageUrl(dataUrl);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setCardImageUrl(null);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsGeneratingCard(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [registration]);

  // Detect Web Share API file support (mobile Safari/Chrome)
  useEffect(() => {
    if (typeof navigator !== 'undefined' && typeof navigator.canShare === 'function') {
      try {
        const testFile = new File([''], 'test.png', { type: 'image/png' });
        setCanShareFiles(navigator.canShare({ files: [testFile] }));
      } catch {
        setCanShareFiles(false);
      }
    }
  }, []);

  const claimedCount = Math.max(0, status.totalInvitations - status.remainingInvitations);
  const progressPercent = Math.min(
    100,
    Math.round((claimedCount / status.totalInvitations) * 100),
  );

  const whatsAppUrl = useMemo(() => {
    if (!registration) return '#';
    return buildWhatsAppActivationUrl(registration);
  }, [registration]);

  const preparedMessage = useMemo(() => {
    if (!registration) return '';
    return buildWhatsAppActivationMessage(registration);
  }, [registration]);

  function validateForm(): string | null {
    const trimmedName = fullName.trim();
    if (trimmedName.length < 2) {
      return t.validationName;
    }
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    if (!emailPattern.test(email.trim())) {
      return t.validationEmail;
    }
    const digits = phone.replace(/[^\d]/g, '');
    if (digits.length < 8 || digits.length > 15) {
      return t.validationPhone;
    }
    return null;
  }

const FALLBACK_CODES_KEY = 'fasla_issued_codes_v1';
const FALLBACK_REMAINING_KEY = 'fasla_remaining_seats_v1';

function generateClientUniqueCode(): string {
  const alphabet = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  let used = new Set<string>();
  try {
    const raw = localStorage.getItem(FALLBACK_CODES_KEY);
    if (raw) {
      used = new Set(JSON.parse(raw) as string[]);
    }
  } catch {
    // Ignore storage read errors
  }

  const pickSegment = (len: number) => {
    const bytes = new Uint8Array(len);
    crypto.getRandomValues(bytes);
    let result = '';
    for (let i = 0; i < len; i++) {
      result += alphabet[bytes[i] % alphabet.length];
    }
    return result;
  };

  let code = '';
  for (let i = 0; i < 100; i++) {
    const candidate = `FSL-${pickSegment(4)}-${pickSegment(3)}`;
    if (!used.has(candidate)) {
      code = candidate;
      break;
    }
  }
  if (!code) {
    code = `FSL-${pickSegment(4)}-${pickSegment(3)}`;
  }

  used.add(code);
  try {
    localStorage.setItem(FALLBACK_CODES_KEY, JSON.stringify(Array.from(used)));
  } catch {
    // Ignore storage write errors
  }

  return code;
}

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFormError(null);

    const validationError = validateForm();
    if (validationError) {
      setFormError(validationError);
      return;
    }

    const trimmedName = fullName.trim();
    const normalizedEmail = email.trim().toLowerCase();
    const trimmedPhone = phone.trim();

    setIsSubmitting(true);
    try {
      let payload: RegisterResponse | null = null;

      try {
        const res = await fetch('/api/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            fullName: trimmedName,
            email: normalizedEmail,
            phone: trimmedPhone,
            englishLevel,
          }),
        });

        const contentType = res.headers.get('content-type') || '';
        const isJson = contentType.includes('application/json');

        if (isJson) {
          const data = await res.json();
          if (!res.ok) {
            setFormError(data.error || t.registerFailed);
            return;
          }
          payload = data as RegisterResponse;
        } else if (res.status === 400 || res.status === 409) {
          setFormError(t.registerFailed);
          return;
        }
      } catch {
        // Network / static-hosting fallback handled below
      }

      if (!payload) {
        let currentRemaining = status.remainingInvitations;
        try {
          const savedRemaining = localStorage.getItem(FALLBACK_REMAINING_KEY);
          if (savedRemaining !== null) {
            const parsed = Number(savedRemaining);
            if (!Number.isNaN(parsed) && parsed >= 0) {
              currentRemaining = Math.min(currentRemaining, parsed);
            }
          }
        } catch {
          // Ignore storage read errors
        }

        if (currentRemaining <= 0) {
          setFormError(t.submitSoldOut);
          return;
        }

        const nextRemaining = Math.max(0, currentRemaining - 1);
        try {
          localStorage.setItem(FALLBACK_REMAINING_KEY, String(nextRemaining));
        } catch {
          // Ignore storage write errors
        }

        const localReg: RegistrationRecord = {
          id:
            typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
              ? crypto.randomUUID()
              : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`,
          code: generateClientUniqueCode(),
          fullName: trimmedName,
          email: normalizedEmail,
          phone: trimmedPhone,
          englishLevel,
          courseDate: status.courseDate,
          createdAt: new Date().toISOString(),
        };

        payload = {
          registration: localReg,
          totalInvitations: status.totalInvitations,
          remainingInvitations: nextRemaining,
          courseDate: status.courseDate,
        };
      }

      setStatus({
        totalInvitations: payload.totalInvitations,
        remainingInvitations: payload.remainingInvitations,
        courseDate: payload.courseDate,
      });
      setRegistration(payload.registration);
      setHasSavedImage(false);
      setWhatsAppHint(null);

      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(payload.registration));
      } catch {
        // Ignore storage write errors
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleCopyCode() {
    if (!registration) return;
    try {
      await navigator.clipboard.writeText(registration.code);
      setCodeCopied(true);
      window.setTimeout(() => setCodeCopied(false), 2000);
    } catch {
      // Clipboard fallback ignored
    }
  }

  function handleDownloadPdf() {
    if (!registration || !cardImageUrl) return;
    downloadInvitationPdf(registration, cardImageUrl);
  }

  function handleDownloadPng() {
    if (!registration || !cardImageUrl) return;
    downloadInvitationImage(registration, cardImageUrl);
    setHasSavedImage(true);
  }

  async function handleWhatsAppActivationClick() {
    if (!registration || !cardImageUrl) return;

    let copiedImage = false;
    try {
      if (
        typeof navigator !== 'undefined' &&
        navigator.clipboard &&
        typeof ClipboardItem !== 'undefined'
      ) {
        const blob = await dataUrlToPngBlob(cardImageUrl);
        await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
        copiedImage = true;
      }
    } catch {
      copiedImage = false;
    }

    if (!hasSavedImage) {
      downloadInvitationImage(registration, cardImageUrl);
      setHasSavedImage(true);
    }

    setWhatsAppHint(copiedImage ? t.hintCopied : t.hintDownloaded);
  }

  async function handleNativeShare() {
    if (!registration || !cardImageUrl || !navigator.share) return;
    try {
      const blob = await dataUrlToPngBlob(cardImageUrl);
      const file = new File([blob], `FASLa-Invitation-${registration.code}.png`, {
        type: 'image/png',
      });
      await navigator.share({
        title: `FASLa Elite English Course Invitation — ${registration.code}`,
        text: preparedMessage,
        files: [file],
      });
    } catch {
      // User dismissed native share sheet
    }
  }

  const isSoldOut = status.remainingInvitations <= 0;

  return (
    <main
      dir={isRtl ? 'rtl' : 'ltr'}
      className="min-h-screen w-full flex flex-col justify-between px-4 py-6 sm:px-8 lg:px-12"
      style={{
        fontFamily: isRtl
          ? '"Cairo", "Plus Jakarta Sans", sans-serif'
          : '"Plus Jakarta Sans", sans-serif',
        background:
          'radial-gradient(circle at 22% 24%, #0a2d69 0%, #082860 45%, #051b45 100%)',
      }}
    >
      {/* Clean Top Language Switcher Bar */}
      <div className="w-full max-w-6xl mx-auto flex items-center justify-end pb-4">
        <div
          className="inline-flex items-center gap-1 p-1 rounded-xl bg-white/[0.08] border border-white/15"
          role="group"
          aria-label="Language selector"
        >
          <Globe className="w-3.5 h-3.5 text-[#c7d6f4] mx-2 shrink-0" aria-hidden="true" />
          <button
            type="button"
            onClick={() => setLang('en')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              lang === 'en'
                ? 'bg-white text-[#08265c] shadow-sm'
                : 'text-[#c7d6f4] hover:text-white'
            }`}
          >
            English
          </button>
          <button
            type="button"
            onClick={() => setLang('ar')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              lang === 'ar'
                ? 'bg-white text-[#08265c] shadow-sm'
                : 'text-[#c7d6f4] hover:text-white'
            }`}
          >
            العربية
          </button>
        </div>
      </div>

      {/* Main Single-Section Registration & Pass Experience */}
      <section className="w-full max-w-6xl mx-auto my-auto py-4 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
        {/* Left/Start Column: Seamlessly Integrated FASLa Logo, Elite 6-Month Brief & Seat Counter */}
        <div className="lg:col-span-5 flex flex-col justify-center space-y-7">
          <div className="flex items-center">
            {!logoFailed ? (
              <div className={`w-56 sm:w-64 select-none ${isRtl ? '-mr-3' : '-ml-3'}`}>
                <img
                  src={LOGO_PATH}
                  alt="FASLa Elite English Course"
                  referrerPolicy="no-referrer"
                  onError={() => setLogoFailed(true)}
                  className="w-full h-auto block object-contain mix-blend-lighten"
                  style={{
                    WebkitMaskImage:
                      'radial-gradient(ellipse 76% 76% at 50% 50%, #000 60%, transparent 100%)',
                    maskImage:
                      'radial-gradient(ellipse 76% 76% at 50% 50%, #000 60%, transparent 100%)',
                  }}
                />
              </div>
            ) : (
              <span className="text-3xl font-extrabold tracking-tight text-white">
                FASLa
              </span>
            )}
          </div>

          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-semibold tracking-wide text-[#d9a75a]">
              <span>{t.kicker[0]}</span>
              <span aria-hidden="true" className="text-white/35">
                ·
              </span>
              <span>{t.kicker[1]}</span>
              <span aria-hidden="true" className="text-white/35">
                ·
              </span>
              <span>{t.kicker[2]}</span>
            </div>

            <h1
              className="text-3xl sm:text-4xl lg:text-[2.65rem] font-extrabold tracking-tight text-white leading-[1.16]"
              style={{ textWrap: 'balance' }}
            >
              {t.heroTitle}
            </h1>

            <p className="text-base text-[#c7d6f4] leading-relaxed max-w-md">
              {t.heroDescription}
            </p>
          </div>

          {/* Live Seat Availability Counter */}
          <div className="rounded-2xl bg-white/[0.06] border border-white/15 p-6 space-y-4">
            <div className="flex items-baseline justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-[#c7d6f4]">{t.remainingLabel}</p>
                <div className="mt-1 flex items-baseline gap-2">
                  <span className="text-4xl sm:text-5xl font-extrabold text-white tabular-nums tracking-tight">
                    {statusLoaded ? status.remainingInvitations : 54}
                  </span>
                  <span className="text-sm font-medium text-[#c7d6f4] tabular-nums">
                    {t.ofTotalLeft(status.totalInvitations)}
                  </span>
                </div>
              </div>

              <div className={isRtl ? 'text-left' : 'text-right'}>
                <p className="text-xs font-medium text-[#c7d6f4]">{t.courseStartLabel}</p>
                <p className="mt-1 text-lg font-bold text-[#d9a75a] whitespace-nowrap">
                  {t.courseDateDisplay}
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <div
                className="w-full h-2 rounded-full bg-white/10 overflow-hidden"
                role="progressbar"
                aria-valuenow={claimedCount}
                aria-valuemin={0}
                aria-valuemax={status.totalInvitations}
                aria-label={t.remainingLabel}
              >
                <div
                  className="h-full rounded-full bg-[#d9a75a] transition-all duration-300"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
              <div className="flex items-center justify-between text-xs text-[#c7d6f4]/80 tabular-nums">
                <span>{t.claimedText(claimedCount)}</span>
                <span>{t.filledText(progressPercent)}</span>
              </div>
            </div>

            <div className="pt-3 border-t border-white/10 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[#c7d6f4]">
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-[#d9a75a]" aria-hidden="true" />
                <span>{t.startsNote}</span>
              </span>
              <span aria-hidden="true" className="text-white/25">
                ·
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Ticket className="w-3.5 h-3.5 text-[#d9a75a]" aria-hidden="true" />
                <span>{t.cardEntryNote}</span>
              </span>
            </div>
          </div>
        </div>

        {/* Right/End Column: Registration Form OR Issued Invitation Pass */}
        <div className="lg:col-span-7">
          {!registration ? (
            <div className="bg-white text-slate-900 rounded-2xl shadow-2xl p-6 sm:p-9 border border-white/20">
              <div className="space-y-1.5 pb-6 border-b border-slate-200">
                <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[#08265c]">
                  {t.formTitle}
                </h2>
                <p className="text-sm text-slate-600 tabular-nums">
                  {t.formSubtitle(status.remainingInvitations)}
                </p>
              </div>

              <form onSubmit={handleSubmit} className="mt-6 space-y-5" noValidate>
                {formError && (
                  <div
                    role="alert"
                    className="flex items-start gap-3 rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-800"
                  >
                    <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{formError}</span>
                  </div>
                )}

                <div>
                  <label
                    htmlFor="fullName"
                    className="block text-sm font-semibold text-slate-800 mb-1.5"
                  >
                    {t.fullNameLabel}
                  </label>
                  <input
                    id="fullName"
                    name="fullName"
                    type="text"
                    required
                    maxLength={80}
                    autoComplete="name"
                    placeholder={t.fullNamePlaceholder}
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    disabled={isSubmitting || isSoldOut}
                    className="w-full min-h-[46px] rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#08265c] focus:border-[#08265c] disabled:bg-slate-100"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="email"
                      className="block text-sm font-semibold text-slate-800 mb-1.5"
                    >
                      {t.emailLabel}
                    </label>
                    <input
                      id="email"
                      name="email"
                      type="email"
                      dir="ltr"
                      required
                      maxLength={120}
                      autoComplete="email"
                      placeholder={t.emailPlaceholder}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      disabled={isSubmitting || isSoldOut}
                      className={`w-full min-h-[46px] rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#08265c] focus:border-[#08265c] disabled:bg-slate-100 ${
                        isRtl ? 'text-right' : 'text-left'
                      }`}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="phone"
                      className="block text-sm font-semibold text-slate-800 mb-1.5"
                    >
                      {t.phoneLabel}
                    </label>
                    <input
                      id="phone"
                      name="phone"
                      type="tel"
                      dir="ltr"
                      required
                      maxLength={25}
                      autoComplete="tel"
                      placeholder={t.phonePlaceholder}
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      disabled={isSubmitting || isSoldOut}
                      className={`w-full min-h-[46px] rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#08265c] focus:border-[#08265c] disabled:bg-slate-100 ${
                        isRtl ? 'text-right' : 'text-left'
                      }`}
                    />
                  </div>
                </div>

                <div>
                  <span className="block text-sm font-semibold text-slate-800 mb-2">
                    {t.levelLabel}
                  </span>
                  <div
                    className="grid grid-cols-2 sm:grid-cols-4 gap-2"
                    role="radiogroup"
                    aria-label={t.levelLabel}
                  >
                    {ENGLISH_LEVELS.map((level) => {
                      const active = englishLevel === level;
                      return (
                        <button
                          key={level}
                          type="button"
                          role="radio"
                          aria-checked={active}
                          disabled={isSubmitting || isSoldOut}
                          onClick={() => setEnglishLevel(level)}
                          className={`min-h-[44px] px-3 py-2 rounded-xl text-xs font-semibold border transition-colors whitespace-nowrap truncate focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#08265c] ${
                            active
                              ? 'bg-[#08265c] text-white border-[#08265c]'
                              : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-slate-300 hover:bg-slate-100'
                          }`}
                        >
                          {t.levels[level]}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="pt-2 space-y-3">
                  <button
                    type="submit"
                    disabled={isSubmitting || isSoldOut}
                    className="w-full min-h-[50px] rounded-xl bg-[#08265c] hover:bg-[#0c3378] active:bg-[#061c46] text-white font-semibold text-sm sm:text-base px-6 py-3 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#08265c] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                  >
                    {isSoldOut
                      ? t.submitSoldOut
                      : isSubmitting
                        ? t.submitLoading
                        : t.submitIdle}
                  </button>

                  <p className="text-xs text-slate-500 text-center">{t.formFooterNote}</p>
                </div>
              </form>
            </div>
          ) : (
            <div className="bg-white text-slate-900 rounded-2xl shadow-2xl p-6 sm:p-8 border border-white/20 space-y-6">
              {/* Congratulation Header & Unique Code */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-200">
                <div className="space-y-1">
                  <div className="inline-flex items-center gap-2 text-emerald-700 text-sm font-semibold">
                    <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{t.congrats(registration.fullName)}</span>
                  </div>
                  <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[#08265c]">
                    {t.passReadyTitle}
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-600">{t.passReadySubtitle}</p>
                </div>

                <div className="shrink-0 rounded-xl bg-slate-50 border border-slate-200 px-4 py-2.5">
                  <span className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    {t.uniqueCodeLabel}
                  </span>
                  <div className="mt-0.5 flex items-center gap-2" dir="ltr">
                    <span className="font-mono text-base sm:text-lg font-bold text-[#08265c] tabular-nums">
                      {registration.code}
                    </span>
                    <button
                      type="button"
                      onClick={handleCopyCode}
                      aria-label={t.copyCodeAria}
                      className="p-1.5 rounded-lg text-slate-600 hover:text-[#08265c] hover:bg-slate-200/70 transition-colors cursor-pointer"
                    >
                      {codeCopied ? (
                        <Check className="w-4 h-4 text-emerald-600" aria-hidden="true" />
                      ) : (
                        <Copy className="w-4 h-4" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                </div>
              </div>

              {/* Generated Personalized Invitation Card Image */}
              <div className="space-y-3">
                <div className="rounded-xl overflow-hidden border border-slate-200 bg-[#082860] aspect-[5/3] flex items-center justify-center">
                  {cardImageUrl ? (
                    <img
                      src={cardImageUrl}
                      alt={`Personal FASLa English Course Invitation for ${registration.fullName} with code ${registration.code}`}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover block"
                    />
                  ) : (
                    <div className="p-6 text-center text-white space-y-2" dir="ltr">
                      <p className="text-xs uppercase tracking-widest text-[#d9a75a] font-semibold">
                        FASLa Elite English Course · {registration.courseDate}
                      </p>
                      <p className="text-xl font-bold">{registration.fullName}</p>
                      <p className="font-mono text-lg text-[#d9a75a]">{registration.code}</p>
                      {isGeneratingCard && (
                        <p className="text-xs text-[#c7d6f4]">{t.renderingCard}</p>
                      )}
                    </div>
                  )}
                </div>

                {/* Download PDF & PNG Actions */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={handleDownloadPdf}
                    disabled={!cardImageUrl}
                    className="min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-[#08265c] font-semibold text-sm px-4 py-2.5 transition-colors disabled:opacity-50 cursor-pointer whitespace-nowrap"
                  >
                    <FileText className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{t.downloadPdf}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleDownloadPng}
                    disabled={!cardImageUrl}
                    className="min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-[#08265c] font-semibold text-sm px-4 py-2.5 transition-colors disabled:opacity-50 cursor-pointer whitespace-nowrap"
                  >
                    <ImageIcon className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{t.downloadPng}</span>
                  </button>
                </div>
              </div>

              {/* Mandatory WhatsApp Activation Block (No visible phone number, no visible message preview) */}
              <div className="rounded-xl bg-[#08265c]/[0.04] border border-[#08265c]/15 p-4 sm:p-5 space-y-3.5">
                <div className="space-y-1">
                  <p className="text-sm font-bold text-[#08265c]">{t.finalStepTitle}</p>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {t.finalStepDesc}
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row gap-2.5">
                  <a
                    href={whatsAppUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={handleWhatsAppActivationClick}
                    className="flex-1 min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#16803c] hover:bg-[#136d33] text-white font-semibold text-sm px-5 py-3 transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#16803c]"
                  >
                    <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{t.activateWhatsApp}</span>
                  </a>

                  {canShareFiles && cardImageUrl && (
                    <button
                      type="button"
                      onClick={handleNativeShare}
                      className="min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 font-semibold text-sm px-4 py-3 transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <Share2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>{t.shareCard}</span>
                    </button>
                  )}
                </div>

                {whatsAppHint && (
                  <p className="text-xs font-medium text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2 flex items-start gap-2">
                    <Download className="w-4 h-4 shrink-0 mt-0.5 text-emerald-700" aria-hidden="true" />
                    <span>{whatsAppHint}</span>
                  </p>
                )}
              </div>
            </div>
          )}
        </div>
      </section>

      <div className="h-2" aria-hidden="true" />
    </main>
  );
}
