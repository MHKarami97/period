import { CyclePhase } from "../valueObjects/CyclePhase";
import { FlowLevel } from "../valueObjects/FlowLevel";
import { Mood } from "../valueObjects/Mood";
import type { DateOnly } from "../valueObjects/DateOnly";
import { DailyRotation } from "./DailyRotation";

export type CareAudience = "self" | "partner";
export type CareCategory = "relief" | "nutrition" | "movement" | "rest" | "mind" | "support" | "safety";

export interface CareItem {
  readonly id: string;
  readonly category: CareCategory;
  readonly categoryLabel: string;
  readonly icon: string;
  readonly text: string;
}

export interface CareContext {
  readonly phase: CyclePhase;
  readonly audience: CareAudience;
  readonly today: DateOnly;
  /** Negative when the period is late; null when unknown. */
  readonly daysUntilPeriod: number | null;
  readonly painLevel: number | null;
  readonly mood: Mood | null;
  readonly flow: FlowLevel | null;
}

const CATEGORY_META: Readonly<Record<CareCategory, { label: string; icon: string }>> = {
  relief: { label: "تسکین", icon: "flame" },
  nutrition: { label: "تغذیه", icon: "salad" },
  movement: { label: "حرکت", icon: "walk" },
  rest: { label: "استراحت", icon: "moon" },
  mind: { label: "آرامش ذهن", icon: "meditation" },
  support: { label: "حمایت", icon: "handshake" },
  safety: { label: "مراقب باش", icon: "warning" },
};

type RawItem = readonly [CareCategory, string];

/**
 * General wellness wording based on public guidance (NHS "Period pain" and "PMS" pages, Mayo Clinic PMS page).
 * It is not medical advice; the UI always shows the disclaimer next to it.
 */
const CATALOG: Readonly<Record<CyclePhase, Readonly<Record<CareAudience, readonly RawItem[]>>>> = {
  [CyclePhase.Menstrual]: {
    self: [
      ["relief", "گرما روی شکم یا کمر (کیسه آب گرم یا پد گرمایی لای حوله) و حمام گرم، از روش‌های مؤثر و پیشنهادی NHS برای تسکین درد پریود است."],
      ["relief", "ماساژ ملایم و دایره‌ای پایین شکم و کمر می‌تواند گرفتگی عضلانی را آرام‌تر کند."],
      ["relief", "اگر مسکن مصرف می‌کنی، طبق برچسب یا توصیه‌ی پزشک و ترجیحاً هم‌زمان با شروع علائم مصرف کن تا اثر بهتری بگذارد."],
      ["movement", "حرکت سبک مثل پیاده‌روی آرام، یوگای ملایم یا کشش لگن معمولاً بهتر از بی‌حرکتی کامل است."],
      ["nutrition", "مایعات گرم بنوش و وعده‌های سبک بخور؛ عدس، اسفناج و گوشت کم‌چرب همراه با ویتامین C به جبران آهن کمک می‌کنند."],
      ["nutrition", "نوشیدن آب کافی و دمنوش‌های ملایم مثل بابونه یا زنجبیل می‌تواند نفخ و حس سنگینی را کم کند."],
      ["nutrition", "اگر معده‌ات در این روزها حساس می‌شود، وعده‌های گرم و سبک بخور و از غذاهای خیلی چرب یا پرنمک فاصله بگیر."],
      ["rest", "در روزهای خونریزی انتظارت از خودت را کمی سبک‌تر کن و امشب زودتر بخواب."],
      ["mind", "فشار کارهای غیرضروری امروز را کم کن و با خودت مهربان‌تر باش."],
      ["safety", "اگر درد مانع کارهای روزمره می‌شود، بدتر شده یا خونریزی خیلی زیاد است (خیس شدن پد زیر ۱ تا ۲ ساعت)، با پزشک مشورت کن."],
    ],
    partner: [
      ["support", "کیسه آب گرم، آب و مسکنی که خودش استفاده می‌کند را در دسترسش بگذار."],
      ["support", "کارهای سنگین و روزمره‌ی خانه را بیشتر بر عهده بگیر تا در روزهای خونریزی کمتر خسته شود."],
      ["rest", "در روزهای خونریزی و درد، فضای خانه را آرام نگه دار: پتو، فیلم دلخواه او و فرصت استراحت بی‌دغدغه."],
      ["nutrition", "غذای گرم، مقوی و مورد علاقه‌اش را درست کن یا سفارش بده."],
      ["nutrition", "یک لیوان دمنوش گرم یا میوه‌ی شسته‌شده کنار دستش بگذار؛ همین توجه کوچک دلگرم‌کننده است."],
      ["mind", "به‌جای راه‌حل دادن فوری بپرس: «امروز چه کمکی از دستم برمی‌آید؟»"],
      ["mind", "بدون قضاوت گوش بده؛ در روزهای درد یا خستگی، همراهی صبورانه کافی است."],
      ["movement", "اگر حالش خوب بود، پیاده‌روی کوتاه یا کشش ملایم را پیشنهاد بده، اما برای بیرون رفتن اصرار نکن."],
      ["support", "حواست به موجودی لوازم بهداشتی در خانه باشد تا در این روزها کم نیاید."],
      ["safety", "اگر درد شدید است، ضعف و سرگیجه دارد یا هر ماه بدتر می‌شود، آرام تشویقش کن به پزشک مراجعه کند."],
    ],
  },
  [CyclePhase.Follicular]: {
    self: [
      ["movement", "با پایان خونریزی انرژی معمولاً رو به افزایش است؛ زمان خوبی برای ورزش منظم، تمرین قدرتی یا شروع یک عادت جدید."],
      ["mind", "تمرکز ذهنی و انگیزه در این دوره اغلب بالاتر است؛ زمان خوبی برای برنامه‌ریزی و تصمیم‌های مهم."],
      ["nutrition", "تغذیه‌ی متعادل با پروتئین کافی (تخم‌مرغ، مرغ، ماهی، حبوبات) و سبزیجات تازه از بازسازی بدن حمایت می‌کند."],
      ["nutrition", "غذاهای پرفیبر و تخمیری مثل ماست یا کفیر به گوارش روان و پایداری انرژی کمک می‌کنند."],
      ["rest", "ساعت خواب و بیداری‌ات را ثابت نگه دار تا کیفیت خواب برای فازهای بعدی چرخه پایدار بماند."],
      ["movement", "امتحان کردن یک مسیر پیاده‌روی تازه، دوچرخه‌سواری یا کلاس ورزشی جدید در این روزها لذت‌بخش‌تر است."],
      ["mind", "برای دیدار با دوستان، یادگیری مهارت تازه یا کارهای خلاقانه از حال خوب این فاز استفاده کن."],
      ["nutrition", "هم‌زمان با تحرک بیشتر در این دوره، نوشیدن آب کافی را فراموش نکن."],
      ["relief", "کارهای چکاپ یا آزمایش‌های دوره‌ای را در روزهای عادی و بدون خونریزی راحت‌تر می‌توانی پیگیری کنی."],
      ["mind", "اهداف این ماهت را مرور کن و چند قدم کوچک و عملی برایشان بردار."],
    ],
    partner: [
      ["support", "از انرژی و انگیزه‌ی این روزهایش حمایت کن؛ یک فعالیت مشترک پرنشاط پیشنهاد بده."],
      ["mind", "زمان خوبی برای هم‌فکری درباره‌ی سفر، پروژه‌های جدید یا برنامه‌های آینده با هم است."],
      ["support", "به کارها و هدف‌های شخصی‌اش علاقه نشان بده و تشویقش کن."],
      ["nutrition", "یک صبحانه‌ی تازه یا پیک‌نیک سبک بیرون از خانه ترتیب بده."],
      ["movement", "ورزش یا تحرک دونفره مثل بدمینتون، دوچرخه‌سواری یا پیاده‌روی تند در این روزها خیلی می‌چسبد."],
      ["mind", "یک تجربه‌ی تازه مثل پختن غذای جدید یا دیدن نمایشگاه را با هم امتحان کنید."],
      ["support", "کارهای روزمره را مثل یک تیم سریع پیش ببرید تا وقت بیشتری برای تفریح بماند."],
      ["mind", "تحسین صادقانه‌ی انرژی و حال خوبش، شادی این روزها را دوچندان می‌کند."],
      ["nutrition", "میوه و میان‌وعده‌های تازه برای روزهای پرکارش آماده نگه دار."],
      ["support", "به برنامه‌های اجتماعی و دیدارهای دوستانه‌اش با روی خوش همراهی نشان بده."],
    ],
  },
  [CyclePhase.Ovulation]: {
    self: [
      ["movement", "معمولاً اوج انرژی فیزیکی و اجتماعی همین دوره است؛ ورزش یا برنامه‌ی جمعی خوب جواب می‌دهد."],
      ["nutrition", "هیدراته بمان و از سبزیجات تازه، میوه‌ها و چربی‌های سالم (مغزها و روغن زیتون) در وعده‌هایت استفاده کن."],
      ["rest", "با وجود انرژی بالا، خواب ۷ تا ۸ ساعته را حفظ کن تا تعادل هورمونی به‌هم نخورد."],
      ["mind", "اگر حس ارتباط و اعتمادبه‌نفس بالاتری داری، برای گفت‌وگوهای مهم یا برنامه‌های اجتماعی از آن استفاده کن."],
      ["relief", "درد خفیف و گذرای یک‌طرفه‌ی شکمی (درد تخمک‌گذاری) ممکن است رخ بدهد؛ اگر شدید یا همراه با تب بود به پزشک مراجعه کن."],
      ["mind", "نشانه‌های طبیعی مثل تغییر ترشحات شفاف در این بازه رایج‌اند و نشان‌دهنده‌ی روند طبیعی چرخه‌اند."],
      ["nutrition", "وعده‌های سرشار از فیبر و آنتی‌اکسیدان (توت‌ها، سبزیجات برگ‌دار، غلات کامل) انتخاب‌های عالی این روزها هستند."],
      ["movement", "در تمرین‌های ورزشی پرانرژی، گرم‌کردن و سردکردن اصولی را رعایت کن تا از کشیدگی عضله پیشگیری شود."],
      ["mind", "وسط روزهای شلوغ و پرانرژی، چند دقیقه مکث آرام و نوشیدن آب را فراموش نکن."],
      ["safety", "پیش‌بینی بازه‌ی باروری تخمینی است و روش پیشگیری یا بارداری قطعی نیست؛ برای تصمیم‌های مهم با پزشک مشورت کن."],
    ],
    partner: [
      ["support", "برنامه‌های اجتماعی، شام بیرون یا یک قرار پرنشاط دونفره پیشنهاد بسیار خوبی است."],
      ["mind", "درباره‌ی برنامه‌تان برای بارداری یا پیشگیری، آرام، شفاف و بدون فشار صحبت کنید."],
      ["support", "اگر به درد خفیف و کوتاه یک‌طرفه‌ی شکمی اشاره کرد، توجه کن و در صورت نیاز همراهی‌اش کن."],
      ["movement", "طبیعت‌گردی سبک یا فعالیت بیرون از خانه در این روزها معمولاً با استقبال روبه‌رو می‌شود."],
      ["mind", "توجه کلامی و تحسین جذابیت و حضورش در این روزها پیوند عاطفی را عمیق‌تر می‌کند."],
      ["nutrition", "یک نوشیدنی خنک طبیعی یا غذای تازه و سبک با سبزیجات و پروتئین آماده کن."],
      ["support", "فضایی شاد و صمیمی برای وقت‌گذرانی باکیفیت کنار هم بساز."],
      ["mind", "درباره‌ی ایده‌ها و قرارهای ماه پیش رو با ذوق و انرژی صحبت کنید."],
      ["support", "همراهی در کارهای روزانه فرصت بیشتری برای تفریح دونفره در این روزها باز می‌کند."],
      ["safety", "بازه‌ی باروری در برنامه تخمینی است؛ اگر قصد پیشگیری دارید، از روش مطمئن استفاده کنید."],
    ],
  },
  [CyclePhase.Luteal]: {
    self: [
      ["nutrition", "وعده‌های کوچک‌تر و منظم با کربوهیدرات پیچیده (جو دوسر، نان سبوس‌دار) به ثبات قند خون و انرژی کمک می‌کند."],
      ["nutrition", "اگر نزدیک روزهای آخر فاز احساس نفخ یا حساسیت سینه داشتی، کم کردن نمک، کافئین و قند ساده (توصیه‌ی NHS و Mayo) مؤثر است."],
      ["nutrition", "خوراکی‌های حاوی منیزیم و ویتامین B6 مثل بادام، موز، شکلات تلخ و اسفناج به کنترل هوس شیرینی کمک می‌کنند."],
      ["movement", "حدود ۳۰ دقیقه فعالیت هوازی ملایم اغلب روزها مثل پیاده‌روی، شنا یا یوگا علائم PMS را کم می‌کند."],
      ["rest", "در فاز لوتئال دمای بدن کمی بالاتر می‌رود؛ خنک نگه داشتن اتاق و خواب ۷ تا ۹ ساعته کیفیت خواب را بهتر می‌کند."],
      ["mind", "اگر در روزهای پایانی فاز احساس تنش یا خستگی داشتی، چند دقیقه تنفس عمیق یا نوشتن افکار آرامش‌بخش است."],
      ["relief", "ثبت علائم در دو چرخه‌ی پیاپی کمک می‌کند الگوی بدنت را بشناسی و در صورت نیاز به پزشک نشان بدهی."],
      ["movement", "در روزهای پرانرژی‌تر اوایل لوتئال تمرین عادی‌ات را برو و نزدیک روزهای پایانی شدت را ملایم‌تر کن."],
      ["nutrition", "نوشیدن آب کافی به کاهش احتباس مایعات و حس سنگینی اواخر چرخه کمک می‌کند."],
      ["mind", "در روزهای عادی این فاز کارهای روزمره را با ریتم متعادل پیش ببر و بی‌دلیل نگران شروع پریود نباش."],
      ["safety", "اگر تغییرات خلقی شدید پیش از پریود زندگی روزمره‌ات را مختل می‌کند، با پزشک صحبت کن."],
    ],
    partner: [
      ["support", "در اوایل لوتئال حال عمومی معمولاً عادی است و نزدیک پریود ممکن است خستگی یا حساسیت بیشتر شود؛ متناسب با حالِ واقعی همان روز همراهی کن."],
      ["mind", "اگر تغییرات خلقی دیدی، صبورتر باش و درباره‌اش کنایه یا شوخی نزن."],
      ["nutrition", "یک غذای سبک و سالم یا میان‌وعده‌ی دلخواهش مثل میوه و آجیل را آماده کن."],
      ["movement", "یک پیاده‌روی دونفره‌ی کوتاه عصرگاهی می‌تواند حال و انرژی هر دو را بهتر کند."],
      ["mind", "از زحمات کوچک روزانه‌اش قدردانی کن و با روی خوش بپرس روزش چطور گذشت."],
      ["support", "تقسیم منصفانه‌ی کارهای خانه در طول هفته از انباشته شدن خستگی جلوگیری می‌کند."],
      ["mind", "اگر کم‌حوصله به نظر رسید، بدون حدس زدن بپرس دوست دارد کمی تنها استراحت کند یا با هم صحبت کنید."],
      ["nutrition", "اگر هوس خوراکی خاصی کرد، با روی خوش همراهی کن یا گزینه‌ی خانگی سالم‌تری درست کن."],
      ["support", "یک فعالیت سبک و سرگرم‌کننده مثل فیلم یا بازی دونفره برای عصر پیشنهاد بده."],
      ["mind", "یادآوری یک خاطره‌ی خوش یا برنامه‌ریزی یک قرار ساده برای آخر هفته حال‌وهوا را تازه می‌کند."],
    ],
  },
};

const MAX_ITEMS = 5;
const NEGATIVE_MOODS: ReadonlySet<Mood> = new Set([Mood.Sad, Mood.Irritated, Mood.Anxious, Mood.Sensitive]);

function toItem(id: string, category: CareCategory, text: string): CareItem {
  const meta = CATEGORY_META[category];
  return { id, category, categoryLabel: meta.label, icon: meta.icon, text };
}

/** Domain Service producing the "what to do today" list from the phase and today's logged symptoms. */
export class PhaseCareAdvisor {
  public static advise(context: CareContext): CareItem[] {
    const contextual = PhaseCareAdvisor.contextual(context).slice(0, 2);
    const rotation = DailyRotation.forDay(context.today, `care-${context.audience}`);

    const catalog = CATALOG[context.phase][context.audience].map(([category, text], index) =>
      toItem(`${context.phase}-${context.audience}-${index}`, category, text),
    );
    const regular = rotation.rotate(catalog.filter((item) => item.category !== "safety"));
    const safety = catalog.find((item) => item.category === "safety");

    const seen = new Set<CareCategory>(contextual.map((item) => item.category));
    const diverse = regular.filter((item) => !seen.has(item.category) && (seen.add(item.category), true));
    const extra = regular.filter((item) => !diverse.includes(item));

    const room = MAX_ITEMS - contextual.length - (safety ? 1 : 0);
    const body = [...diverse, ...extra].slice(0, Math.max(room, 0));
    return [...contextual, ...body, ...(safety && !contextual.some((item) => item.category === "safety") ? [safety] : [])].slice(0, MAX_ITEMS);
  }

  private static contextual(context: CareContext): CareItem[] {
    const self = context.audience === "self";
    const items: CareItem[] = [];

    if (context.painLevel !== null && context.painLevel >= 3) {
      items.push(
        self
          ? toItem("ctx-pain", "relief", "امروز درد زیاد ثبت کرده‌ای: گرما، حمام گرم و حرکت خیلی سبک را امتحان کن؛ اگر درد از حد معمول بیشتر است یا مسکن اثر نمی‌کند، سریع‌تر به پزشک مراجعه کن.")
          : toItem("ctx-pain", "support", "درد امروز زیاد ثبت شده؛ کیسه آب گرم، آب و استراحت برایش فراهم کن و کارها را از دوشش بردار."),
      );
    }
    if (context.flow === FlowLevel.Heavy) {
      items.push(
        self
          ? toItem("ctx-flow", "safety", "خونریزی زیاد ثبت شده؛ اگر نوار یا تامپون را خیلی سریع خیس می‌کند یا ضعف داری، با پزشک تماس بگیر.")
          : toItem("ctx-flow", "safety", "خونریزی زیاد ثبت شده؛ حواست به حالش باشد و اگر ضعف یا سرگیجه داشت، به پزشک مراجعه کند."),
      );
    }
    if (context.mood !== null && NEGATIVE_MOODS.has(context.mood)) {
      items.push(
        self
          ? toItem("ctx-mood", "mind", "امروز حالت را حساس یا ناآرام ثبت کرده‌ای؛ پنج دقیقه تنفس آرام یا یک پیاده‌روی کوتاه را امتحان کن.")
          : toItem("ctx-mood", "support", "حال امروزش حساس ثبت شده؛ بیشتر گوش بده، کمتر نصیحت کن و فضای آرام بساز."),
      );
    }
    if (context.daysUntilPeriod !== null && context.daysUntilPeriod < 0 && context.phase !== CyclePhase.Menstrual) {
      items.push(
        self
          ? toItem("ctx-late", "mind", "پریودت از زمان پیش‌بینی‌شده دیرتر شده؛ اگر شروع شده ثبتش کن و اگر تأخیرها تکرار می‌شود یا نگرانی داری، با پزشک مشورت کن.")
          : toItem("ctx-late", "mind", "پریود کمی دیرتر از پیش‌بینی است؛ با آرامش و بدون فشار بپرس حالش چطور است."),
      );
    } else if (context.daysUntilPeriod !== null && context.daysUntilPeriod >= 1 && context.daysUntilPeriod <= 3) {
      items.push(
        self
          ? toItem("ctx-soon", "relief", "پریود تا چند روز دیگر شروع می‌شود؛ لوازم بهداشتی و کیسه آب گرم را آماده کن.")
          : toItem("ctx-soon", "support", "پریود تا چند روز دیگر شروع می‌شود؛ لوازم بهداشتی، مسکن مورد تأیید خودش و کیسه آب گرم را در خانه آماده کن."),
      );
    }
    return items;
  }
}
