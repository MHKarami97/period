export type DailyGuideAudience = "mother" | "partner";

export interface DailyGuideItem {
  readonly id: string;
  readonly icon: string;
  readonly title: string;
  readonly text: string;
  readonly audience: DailyGuideAudience;
  readonly trimester: 1 | 2 | 3;
}

export const DAILY_GUIDES: readonly DailyGuideItem[] = [
  // Trimester 1
  { id: "m1-hydration", icon: "drop", title: "آب کافی بنوش", text: "در سه‌ماهه اول کم‌آبی تهوع و خستگی را بدتر می‌کند. یک بطری آب کنار خودت بگذار و جرعه‌جرعه بنوش.", audience: "mother", trimester: 1 },
  { id: "m1-folic", icon: "pill", title: "اسید فولیک را فراموش نکن", text: "اسید فولیک روزانه به رشد لوله عصبی جنین کمک می‌کند؛ آن را در ساعتی ثابت مصرف کن.", audience: "mother", trimester: 1 },
  { id: "m1-small-meals", icon: "salad", title: "وعده‌های کوچک و مکرر", text: "خوردن مقدار کم ولی مکرر، تهوع و افت قند را کم می‌کند. میان‌وعده‌های سبک مثل نان و پنیر یا میوه آماده داشته باش.", audience: "mother", trimester: 1 },
  { id: "m1-rest", icon: "moon", title: "خواب و استراحت کافی", text: "خستگی سه‌ماهه اول طبیعی است؛ چرت کوتاه روزانه و خواب شبانه منظم کمک می‌کند.", audience: "mother", trimester: 1 },
  { id: "m1-safety", icon: "shield", title: "داروها را چک کن", text: "قبل از مصرف هر دارو، مسکن یا مکمل جدید با پزشک یا ماما مشورت کن.", audience: "mother", trimester: 1 },
  { id: "p1-listen", icon: "heart", title: "گوش کن و همراه باش", text: "خستگی و نوسان خلق در این دوره طبیعی است. بدون نصیحت، فقط گوش دادن و همراهی کردن کمک بزرگی است.", audience: "partner", trimester: 1 },
  { id: "p1-help", icon: "handshake", title: "کارهای خانه را سبک کن", text: "بوی غذا و خستگی می‌تواند اذیت‌کننده باشد؛ آماده‌کردن وعده‌های ساده یا انجام کارهای خانه همکاری خوبی است.", audience: "partner", trimester: 1 },
  { id: "p1-appointment", icon: "calendar", title: "در ویزیت‌ها همراه باش", text: "همراهی در اولین ویزیت و آزمایش‌ها باعث می‌شود سوال‌ها را بهتر بپرسید و اطلاعات را کنار هم بگذارید.", audience: "partner", trimester: 1 },

  // Trimester 2
  { id: "m2-iron", icon: "salad", title: "غذاهای غنی از آهن", text: "حبوبات، سبزیجات برگ‌سبز، گوشت کم‌چرب و غلات کامل به همراه منابع ویتامین C (مرکبات) جذب آهن را بهتر می‌کنند.", audience: "mother", trimester: 2 },
  { id: "m2-walk", icon: "walk", title: "پیاده‌روی ملایم", text: "اگر پزشک محدودیتی تعیین نکرده، پیاده‌روی روزانه ۲۰ تا ۳۰ دقیقه‌ای به گردش خون، خواب و خلق کمک می‌کند.", audience: "mother", trimester: 2 },
  { id: "m2-sleep", icon: "bed", title: "خوابیدن به پهلو", text: "از اواسط بارداری خوابیدن به پهلو (به‌خصوص پهلوی چپ) با یک بالش بین زانوها راحت‌تر و توصیه‌شده‌تر است.", audience: "mother", trimester: 2 },
  { id: "m2-sun", icon: "sun", title: "ویتامین D و آفتاب", text: "مکمل ویتامین D طبق دستور پزشک مصرف کن و از آفتاب ملایم روزانه هم بهره ببر (از آفتاب‌سوختگی پرهیز کن).", audience: "mother", trimester: 2 },
  { id: "m2-checkups", icon: "stethoscope", title: "آزمایش‌ها را عقب نینداز", text: "سونوگرافی آنومالی و غربالگری دیابت بارداری پنجره زمانی مشخصی دارند؛ تاریخ‌ها را یادآوری کن.", audience: "mother", trimester: 2 },
  { id: "p2-movement", icon: "baby", title: "حرکات جنین را جشن بگیر", text: "وقتی حرکت جنین را حس کردید، با آرامش دست روی شکم بگذارید و با صدای آرام حرف بزنید؛ این لحظه‌ها برای هر دوی شما ارزشمند است.", audience: "partner", trimester: 2 },
  { id: "p2-scan", icon: "image", title: "در سونوگرافی همراه باش", text: "اگر امکان دارد در سونوگرافی آنومالی همراه باش و سوال‌هایتان را از قبل یادداشت کنید.", audience: "partner", trimester: 2 },
  { id: "p2-massage", icon: "heart", title: "ماساژ ملایم کمر", text: "کمردرد در سه‌ماهه دوم شایع است؛ ماساژ ملایم یا کمپرس گرم با رضایت او می‌تواند آرام‌بخش باشد.", audience: "partner", trimester: 2 },

  // Trimester 3
  { id: "m3-movements", icon: "baby", title: "پایش روزانه حرکات جنین", text: "به الگوی حرکات جنین خودت توجه کن. اگر حرکات کمتر یا متفاوت از معمول شد، در همان روز با پزشک یا زایشگاه تماس بگیر.", audience: "mother", trimester: 3 },
  { id: "m3-hydration", icon: "drop", title: "کم‌آبی و انقباض", text: "نوشیدن آب کافی و استراحت به کاهش انقباضات براکستون‌هیکس کمک می‌کند؛ انقباضات منظم و دردناک را جدی بگیر.", audience: "mother", trimester: 3 },
  { id: "m3-bag", icon: "luggage", title: "کیسه زایمان را آماده کن", text: "مدارک، لباس نوزاد، وسایل شخصی و داروها را یک هفته‌های آخر ببند و در دسترس بگذار.", audience: "mother", trimester: 3 },
  { id: "m3-breath", icon: "meditation", title: "تمرین تنفس آرام", text: "تنفس عمیق و آرام، خواب را بهتر می‌کند و در لحظات اضطراب و شروع زایمان به تو کمک می‌کند.", audience: "mother", trimester: 3 },
  { id: "m3-rest", icon: "bed", title: "استراحت با پاهای بالا", text: "برای کاهش ورم پا، چند بار در روز پاها را بالاتر از سطح بدن قرار بده و از ایستادن طولانی پرهیز کن.", audience: "mother", trimester: 3 },
  { id: "p3-signs", icon: "siren", title: "علائم زایمان را بشناس", text: "انقباضات منظم، پارگی مایع، خونریزی یا کاهش حرکت جنین یعنی تماس فوری با پزشک/زایشگاه. مسیر و وسیله رفت‌وآمد را از قبل مشخص کنید.", audience: "partner", trimester: 3 },
  { id: "p3-support", icon: "users", title: "نقش همراهی را تمرین کنید", text: "درباره روش زایمان، انتظارات و برنامه بیمارستان با هم صحبت کنید و در کلاس‌های آمادگی زایمان شرکت کنید.", audience: "partner", trimester: 3 },
  { id: "p3-practical", icon: "plan", title: "کارهای عملی را هماهنگ کن", text: "مرخصی، مراقبت از فرزندان دیگر، خریدهای نوزاد و تماس‌های ضروری را این هفته‌ها نهایی کنید.", audience: "partner", trimester: 3 },
];

export function dailyGuideFor(trimester: 1 | 2 | 3, audience: DailyGuideAudience, dayNumber: number): DailyGuideItem {
  const pool = DAILY_GUIDES.filter((item) => item.trimester === trimester && item.audience === audience);
  if (pool.length === 0) return DAILY_GUIDES[0];
  const safeDay = Number.isFinite(dayNumber) ? Math.floor(dayNumber) : 0;
  const index = ((Math.max(0, safeDay) % pool.length) + pool.length) % pool.length;
  return pool[index];
}

export const DAILY_GUIDE_SOURCE_NOTE =
  "راهنمای روزانه جنبه آموزشی دارد و جای مراقبت فردی پزشک یا ماما را نمی‌گیرد.";
