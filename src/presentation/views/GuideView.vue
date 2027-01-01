<script setup lang="ts">
import { ref } from "vue";
import AppIcon from "@presentation/components/common/AppIcon.vue";
import GuideSection from "@presentation/components/guide/GuideSection.vue";
import { RELEASES } from "@domain/releases/ReleaseNotes";

const activeCategory = ref<string>("all");
const searchQuery = ref<string>("");

const categories = [
  { id: "all", label: "همه موضوعات", icon: "document" },
  { id: "start", label: "شروع و خانه", icon: "home" },
  { id: "tracker", label: "همراه (ردیاب)", icon: "drop" },
  { id: "insights", label: "آمار و سلامت", icon: "chart" },
  { id: "hamyar", label: "همیار", icon: "sprout" },
  { id: "hamdel", label: "همدل", icon: "heart" },
  { id: "games", label: "هم‌راز", icon: "dice" },
  { id: "security", label: "قفل، داده و یادآور", icon: "shield" },
  { id: "settings", label: "تنظیمات و تازه‌ها", icon: "settings" },
  { id: "health", label: "دانشنامه سلامت", icon: "stethoscope" },
];

const normalRanges = [
  { label: "طول کل چرخه", value: "۲۱ تا ۳۸ روز (میانگین رایج ۲۸ روز)" },
  { label: "طول خونریزی پریود", value: "معمولاً ۲ تا ۷ روز" },
  { label: "نوسان طول چرخه بین ماه‌ها", value: "تا ۷ تا ۹ روز اختلاف طبیعی است" },
  { label: "فاصله بین دو پریود", value: "کمتر از ۲۱ روز یا بیشتر از ۳۵ روز غیرعادی تلقی می‌شود" },
];

const dangerSigns = [
  "خیس شدن کامل یک نوار بهداشتی یا تامپون در کمتر از یک ساعت، برای چند ساعت متوالی.",
  "دفع لخته‌های خون بزرگ‌تر از یک انگور.",
  "خونریزی‌ای که بیش از ۷ روز طول بکشد.",
  "پریودهایی که فاصله‌شان کمتر از ۲۱ روز یا بیشتر از ۳۵ روز باشد، یا کاملاً نامنظم و غیرقابل‌پیش‌بینی باشند.",
  "قطع کامل پریود برای ۳ ماه یا بیشتر (بدون بارداری).",
  "خونریزی یا لکه‌بینی بین دو پریود یا بعد از رابطه جنسی.",
  "درد شدیدی که با مسکن‌های معمولی کنترل نشود، یا همراه با تب باشد.",
  "علائم کم‌خونی: خستگی مفرط، ضعف، سرگیجه یا تنگی نفس.",
];

const emergencySigns = [
  "غش کردن، سرگیجه شدید هنگام ایستادن، یا پوست سرد و مرطوب.",
  "ضربان قلب سریع و ضعیف یا تنگی نفس همراه با خونریزی شدید.",
  "خونریزی شدید همراه با درد قفسه سینه یا سبکی سر.",
];

function isVisible(sectionCategory: string, textContent: string): boolean {
  if (activeCategory.value !== "all" && activeCategory.value !== sectionCategory) {
    return false;
  }
  if (!searchQuery.value.trim()) return true;
  return textContent.toLowerCase().includes(searchQuery.value.trim().toLowerCase());
}
</script>

<template>
  <div class="mx-auto flex w-full max-w-4xl flex-col gap-6">
    <!-- Header -->
    <div class="flex flex-col gap-2">
      <div class="flex items-center gap-3">
        <span class="flex h-11 w-11 items-center justify-center rounded-2xl bg-teal-500/10 text-2xl text-teal-600 dark:bg-teal-500/20 dark:text-teal-300">
          <AppIcon name="book" size="xl" />
        </span>
        <div>
          <h1 class="text-xl font-bold text-slate-900 dark:text-slate-100">
            راهنمای جامع اپلیکیشن ماهک
          </h1>
          <p class="text-xs text-slate-500 dark:text-slate-400">
            آموزش کار با خانه، همراه، آمار و سلامت، همیار، همدل، هم‌راز، قفل و پشتیبان‌گیری، به‌علاوه‌ی دانشنامه‌ی سلامت قاعدگی و نکات همراهی شریک
          </p>
        </div>
      </div>
    </div>

    <!-- Search & Category Filters -->
    <div class="flex flex-col gap-3 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800">
      <!-- Search Input -->
      <div class="relative w-full">
        <input
          v-model="searchQuery"
          type="search"
          placeholder="جستجو در بخش‌های مختلف راهنما…"
          class="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pe-9 ps-10 text-xs sm:text-sm text-slate-900 placeholder-slate-400 transition focus:border-teal-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/20 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-100 dark:placeholder-slate-500 dark:focus:border-teal-400"
        />
        <svg
          class="absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
          viewBox="0 0 20 20"
          fill="currentColor"
        >
          <path fill-rule="evenodd" d="M9 3.5a5.5 5.5 0 100 11 5.5 5.5 0 000-11zM2 9a7 7 0 1112.452 4.391l3.328 3.329a.75.75 0 11-1.06 1.06l-3.329-3.328A7 7 0 012 9z" clip-rule="evenodd" />
        </svg>
        <button
          v-if="searchQuery"
          type="button"
          class="absolute end-2.5 top-1/2 -translate-y-1/2 rounded-full p-1 text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700"
          @click="searchQuery = ''"
        >
          <svg class="h-3.5 w-3.5" viewBox="0 0 20 20" fill="currentColor">
            <path d="M6.28 5.22a.75.75 0 00-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 101.06 1.06L10 11.06l3.72 3.72a.75.75 0 101.06-1.06L11.06 10l3.72-3.72a.75.75 0 00-1.06-1.06L10 8.94 6.28 5.22z" />
          </svg>
        </button>
      </div>

      <!-- Categories Filter Chips -->
      <div class="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <button
          v-for="cat in categories"
          :key="cat.id"
          type="button"
          class="shrink-0 inline-flex items-center gap-1 rounded-xl px-3 py-1.5 font-medium transition"
          :class="activeCategory === cat.id
            ? 'bg-teal-600 text-white shadow-sm dark:bg-teal-500'
            : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'"
          @click="activeCategory = cat.id"
        >
          <AppIcon :name="cat.icon" size="xs" />
          <span>{{ cat.label }}</span>
        </button>
      </div>
    </div>

    <!-- SECTION 1 -->
    <GuideSection v-show="isVisible('start', 'شروع ناوبری منو نقش خود شریک نصب pwa آفلاین به‌روزرسانی راهنما تنظیمات')" title="۱. شروع سریع و ناوبری" icon="compass">
      <p>
        ماهک یک برنامه‌ی <strong>آفلاین و محلی (Local-first)</strong> است: داده‌ها در مرورگر همین دستگاه ذخیره می‌شوند و به‌جز دو قابلیت اختیاری (پشتیبان Google Drive و یادآور تلگرام) به هیچ سروری فرستاده نمی‌شوند. می‌توانید آن را روی صفحه‌ی اصلی گوشی نصب کنید و بدون اینترنت استفاده کنید.
      </p>
      <p class="pt-1"><strong>انتخاب نقش در ورود:</strong></p>
      <ul class="list-inside list-disc space-y-1 text-xs sm:text-sm">
        <li><strong>«ردیابی برای خود»:</strong> ثبت پریود، ویرایش تاریخ‌ها و ثبت علائم. اسم نمایشی‌تان (تنظیمات ← عمومی) در سلام صفحه‌ی خانه می‌آید.</li>
        <li><strong>«ردیابی شریک»:</strong> می‌توانید یک یا چند نفر (همسر، خواهر، مادر...) اضافه کنید و بین‌شان جابه‌جا شوید. داده‌ی هر نفر جداست، تب «علائم» پنهان است و پیشنهادها لحن حمایت‌گر دارند. در صفحه‌ی خانه نام فرد انتخاب‌شده در چیپ «در حال مراقبت از…» دیده می‌شود.</li>
      </ul>
      <p class="pt-2"><strong>منوی اصلی:</strong> در موبایل پنج دکمه‌ی پایین صفحه است و دکمه‌ی گرد وسط «خانه» است. از راست به چپ: <strong>همراه، هم‌راز، خانه، همدل، همیار</strong>. در دسکتاپ همین بخش‌ها در سایدبار هستند. «راهنما» و «تنظیمات» بالای صفحه (موبایل) یا پایین سایدبار (دسکتاپ) قرار دارند. اگر بخشی را نمی‌خواهید، از تنظیمات ← عمومی ← «نمایش بخش‌ها» مخفی‌اش کنید.</p>
      <p class="inline-flex items-center gap-1.5 text-xs text-slate-500"><AppIcon name="lightbulb" size="sm" class="shrink-0 text-amber-500 dark:text-amber-300" aria-hidden="true" /> اگر روی دکمه‌ی بخشی که در آن هستید بزنید، صفحه نرم به بالا اسکرول می‌شود.</p>
    </GuideSection>

    <!-- SECTION 2 -->
    <GuideSection v-show="isVisible('start', 'خانه صفحه اول وضعیت امروز یادآور دسترسی سریع کارت چالش همدل هم‌راز همیار پیشنهاد روز الگو')" title="۲. خانه: خلاصه‌ی همه‌چیز در یک نگاه" icon="home">
      <p>صفحه‌ی اول از بخش‌های مختلف خلاصه و پیشنهاد روز می‌سازد و هر کارت دکمه‌ی رفتن به بخش خودش را دارد. پیشنهادها هر روز عوض می‌شوند و در طول یک روز ثابت می‌مانند.</p>
      <ul class="list-inside list-disc space-y-1 text-xs sm:text-sm">
        <li><strong>کارت وضعیت:</strong> روز چندم پریود، چند روز تا پریود بعدی، بازه‌ی باروری یا تأخیر، نوار پیشرفت چرخه و «راهنمای امروز». رنگ کارت با وضعیت چرخه عوض می‌شود.</li>
        <li><strong>امروز یادتان نرود:</strong> پریود رسیده یا دیرشده، علائم ثبت‌نشده، چالش انجام‌نشده، تماس‌های امروز، مناسبت‌های نزدیک (تا ۳ روز)، قول‌های باز و قولی که مهلتش رسیده، و دوزهای دارویی که هنوز تیک نخورده‌اند.</li>
        <li><strong>دسترسی سریع:</strong> میان‌بر به ثبت علائم، تقویم، ثبت اشاره، تاریخ‌های مهم، چالش، بازی و راهنمای زوجین.</li>
        <li><strong>همراه:</strong> تاریخ پریود بعدی، تخمک‌گذاری برآوردی، بازه‌ی باروری، میانگین چرخه و پریود، راهنمای امروز، به‌علاوه‌ی الگوهای علائم و هشدار آمار.</li>
        <li><strong>چالش امروز:</strong> چالش و دکمه‌ی «انجامش دادیم»، وضعیت هفت روز، روزهای پیاپی و امتیاز، و پیشنهاد چالش مناسبتی.</li>
        <li><strong>همدل:</strong> آمار دفترچه، سه مناسبت بعدی، «امروز با این کار خوشحالش کن» و میان‌بر برنامه‌ی هفتگی و ایده‌ی هدیه.</li>
        <li><strong>هم‌راز:</strong> بازی، سؤال گفت‌وگو، یک کار کوچک دونفره، سلیقه‌ی پوشش یا غذای مورد علاقه و میان‌بر بازی‌ها.</li>
        <li><strong>همیار:</strong> درصد پیشرفت، پیشنهاد خواندن، نکته‌ی روز، نشانک‌ها و «مسیر من»؛ برای «ارتباط زوجین» کارت جدا.</li>
      </ul>
      <p class="inline-flex items-center gap-1.5 text-xs text-slate-500"><AppIcon name="lock" size="sm" class="shrink-0 text-slate-400" aria-hidden="true" /> بازی «پوزیشن‌ها» و کارت‌های دسته‌ی صمیمیت در صفحه‌ی اول نمایش داده نمی‌شوند.</p>
    </GuideSection>

    <!-- SECTION 3 -->
    <GuideSection v-show="isVisible('tracker', 'همراه داشبورد تقویم ثبت پریود الگوریتم پیش بینی علائم تب راهنمای امروز ویرایش تاریخ برچسب خواب دما')" title="۳. همراه: وضعیت، تقویم و علائم" icon="drop">
      <p>«همراه» شش تب دارد؛ تب «علائم» فقط در حالت «ردیابی برای خود» دیده می‌شود:</p>
      <ul class="list-inside list-disc space-y-1 text-xs sm:text-sm">
        <li><strong>وضعیت:</strong> نمودار دایره‌ای (روز چرخه، فاز، روزشمار)، دکمه‌ی ثبت شروع/پایان پریود و کارت راهنمای امروز. اگر پایان پریود را ظرف ۷ روز ثبت نکنید، روز هفتم به‌صورت خودکار پایان پریود ثبت می‌شود.</li>
        <li><strong>تقویم:</strong> ماه‌های شمسی با رنگ جدا برای پریود، پیش‌بینی دوره‌های بعد و بازه‌ی باروری.</li>
        <li><strong>علائم:</strong> برای هر روز خلق‌وخو، شدت درد (۰ تا ۴)، میزان خونریزی، یادداشت و این موارد: <strong>۱۲ برچسب علائم جسمی</strong> (گرفتگی، سردرد، نفخ، حساسیت سینه، کمردرد، جوش، تهوع، خستگی، هوس غذایی، بی‌خوابی، سرگیجه، دلتنگی)، <strong>ساعت خواب</strong>، <strong>دمای پایه‌ی بدن</strong> و <strong>رابطه</strong>.</li>
        <li><strong>آمار، سلامت و بارداری:</strong> در بخش‌های ۴ و ۵ توضیح داده شده‌اند.</li>
      </ul>
      <div class="space-y-2 mt-2">
        <p><strong>راهنمای امروز:</strong> فهرستی دسته‌بندی‌شده (تسکین، تغذیه، حرکت، استراحت، آرامش ذهن، حمایت، هشدار) بر اساس فاز چرخه و علائم همان روز. مثلاً درد زیاد، خونریزی سنگین، خلق حساس، نزدیک بودن پریود یا تأخیر آن، پیشنهاد مخصوص خودش را بالا می‌آورد. برای شریک همین موارد به‌صورت «چطور کمک کنم» نوشته شده است. متن‌ها بر پایه‌ی صفحه‌های عمومی NHS و Mayo Clinic‌اند و توصیه‌ی پزشکی نیستند.</p>
        <p><strong>الگوریتم پیش‌بینی:</strong> طول چرخه‌ی بعد با میانگین متحرک وزن‌دار سه چرخه‌ی اخیر (با وزن بیشتر برای آخری) تخمین زده می‌شود و تخمک‌گذاری با فرمول «۱۴ روز قبل از پریود بعدی». این‌ها تخمین‌اند و جایگزین روش پیشگیری یا آزمایش پزشکی نیستند، به‌ویژه در چرخه‌ی نامنظم.</p>
      </div>
    </GuideSection>

    <!-- SECTION 4 -->
    <GuideSection v-show="isVisible('insights', 'آمار تحلیل نمودار طول چرخه نظم نامنظم هشدار الگو علائم دمای پایه خواب pdf گزارش پزشک')" title="۴. آمار و تحلیل (تب «آمار»)" icon="chart">
      <ul class="list-inside list-disc space-y-1 text-xs sm:text-sm">
        <li><strong>آمار چرخه:</strong> میانگین، کوتاه‌ترین و بلندترین چرخه، میانگین پریود، انحراف معیار و نمودار ستونی چرخه‌های اخیر با نوار بازه‌ی رایج ۲۱ تا ۳۵ روز. حداقل دو پریود لازم است.</li>
        <li><strong>درجه‌ی نظم:</strong> «منظم» (اختلاف تا ۷ روز)، «نوسان طبیعی» (تا ۹ روز) و «نامنظم» (بیشتر از ۹ روز)، بر اساس ۶ چرخه‌ی اخیر و دست‌کم ۳ طول چرخه.</li>
        <li><strong>نکات قابل توجه:</strong> چرخه‌ی کمتر از ۲۱ یا بیشتر از ۳۵ روز در سه چرخه‌ی اخیر، نوسان بیش از ۹ روز، میانگین پریود بیشتر از ۷ روز و بیش از ۳ ماه بدون پریود. این‌ها غربالگری ساده‌ی داده‌های خودتان‌اند، نه تشخیص.</li>
        <li><strong>الگوهای علائم:</strong> اگر یک برچسب دست‌کم ۳ بار در ۲ چرخه ثبت شده باشد و بیشتر از ۶۰٪ آن‌ها در یک بازه بیفتد (۷ روز قبل از پریود، روزهای اول پریود یا نزدیک تخمک‌گذاری)، الگو نمایش داده می‌شود. درد شدید هم با روز معمول چرخه گزارش می‌شود. در خانه هم دو الگوی اول دیده می‌شود.</li>
        <li><strong>خواب و دمای پایه:</strong> میانگین خواب ۱۴ روز اخیر و نمودار دمای ۴۵ روز اخیر. دمای پایه به‌تنهایی برای پیشگیری یا برنامه‌ریزی بارداری قابل اتکا نیست.</li>
        <li><strong>گزارش PDF پزشک</strong> (تنظیمات ← داده و پشتیبان) آمار چرخه، علائم با برچسب، خواب و دما را هم دارد.</li>
      </ul>
    </GuideSection>

    <!-- SECTION 5 -->
    <GuideSection v-show="isVisible('insights', 'سلامت دفترچه سلامت وقت پزشک ویزیت آزمایش دارو مکمل یادآور اعلان بارداری هفته زایمان حرکات جنین')" title="۵. سلامت، دارو و بارداری" icon="pill">
      <p>تب «سلامت» و تب «بارداری» روی گروه «سلامت و درمان» همدل ساخته شده‌اند، پس رمزنگاری با قفل و پشتیبان‌گیری را مثل بقیه‌ی یادداشت‌ها دارند.</p>
      <ul class="list-inside list-disc space-y-1 text-xs sm:text-sm">
        <li><strong>وقت پزشک:</strong> عنوان، تاریخ، مکان و سؤال‌هایی که باید بپرسید؛ بعد از رفتن تیک بزنید. ویزیت‌های پیش‌رو در تب سلامت دیده می‌شوند.</li>
        <li><strong>آزمایش‌ها:</strong> نام، تاریخ، وضعیت نتیجه (در انتظار، طبیعی، نیاز به پیگیری) و توضیح پزشک. فقط برای یادآوری است؛ تفسیر نتیجه با پزشک است.</li>
        <li><strong>داروها و مکمل‌ها:</strong> نام، دوز و ساعت‌های مصرف (مثلاً <code>08:00, 20:00</code>؛ رقم فارسی هم قبول است). دوزهای امروز در تب سلامت با تیک دیده می‌شوند و تیک‌ها فقط برای امروز و روی همین دستگاه نگه داشته می‌شوند.</li>
        <li><strong>یادآور دارو:</strong> بعد از «فعال‌سازی اعلان» در تب سلامت، هنگام رسیدن ساعت (تا یک ساعت بعد از موعد) اعلان می‌آید. چون سرور اعلان ندارد، این اعلان فقط وقتی برنامه باز یا در پس‌زمینه‌ی دستگاه زنده است کار می‌کند؛ دوزهای فراموش‌شده در «امروز یادتان نرود» خانه هم دیده می‌شوند. یادآور تلگرام شامل دارو نیست.</li>
        <li><strong>بارداری:</strong> با ثبت «باردار هستم» و اولین روز آخرین پریود، تب بارداری هفته، سه‌ماهه، درصد پیشرفت و تاریخ تقریبی زایمان را نشان می‌دهد (قاعده‌ی نگله: ۲۸۰ روز بعد از اولین روز آخرین پریود؛ تقریبی است و سونوگرافی و پزشک مرجع‌اند). با «در حال برنامه‌ریزی» بازه‌ی باروری پیش‌بینی‌شده نمایش داده می‌شود.</li>
        <li><strong>شمارش حرکات جنین:</strong> تعداد حرکات و مدت هر نوبت. اگر الگو تغییر کرد با مراقب سلامت خود تماس بگیرید.</li>
      </ul>
      <p class="inline-flex items-center gap-1.5 text-xs text-slate-500"><AppIcon name="info" size="sm" class="shrink-0" aria-hidden="true" /> چون این بخش‌ها جزو همدل‌اند، در گزارش PDF همدل هم می‌آیند.</p>
    </GuideSection>

    <!-- SECTION 6 -->
    <GuideSection v-show="isVisible('hamyar', 'همیار مراحل زندگی ازدواج بارداری مادری پدری فرزند دوم لانه خالی ارتباط زوجین چک لیست کوییز جستجو پیشرفت نشانک خوانده مسیر من')" title="۶. همیار: راهنماهای علمی مراحل زندگی" icon="sprout">
      <p>همیار شامل <strong>۸ راهنما و ۷۳ مرحله</strong> است، آزاد و بدون رمز. صفحه‌ی همیار دو تب دارد: «مراحل زندگی» و «ارتباط زوجین».</p>
      <div class="grid grid-cols-1 gap-2 sm:grid-cols-2 text-xs mt-2">
        <div class="rounded-xl bg-slate-50 p-2.5 dark:bg-slate-800/60"><span class="inline-flex items-center gap-1 font-bold text-amber-700 dark:text-amber-300"><AppIcon name="ring" size="xs" aria-hidden="true" /> آشنایی پیش از ازدواج:</span> معیارها، شناخت عاطفی و خط قرمزها (۸ مرحله).</div>
        <div class="rounded-xl bg-slate-50 p-2.5 dark:bg-slate-800/60"><span class="inline-flex items-center gap-1 font-bold text-emerald-700 dark:text-emerald-300"><AppIcon name="home" size="xs" aria-hidden="true" /> اوایل ازدواج:</span> زندگی مشترک، مالی، تقسیم وظایف و حل تعارض (۹ مرحله).</div>
        <div class="rounded-xl bg-slate-50 p-2.5 dark:bg-slate-800/60"><span class="inline-flex items-center gap-1 font-bold text-rose-700 dark:text-rose-300"><AppIcon name="flower" size="xs" aria-hidden="true" /> مادر شدن:</span> از تصمیم تا ماه‌های اول (۱۰ مرحله).</div>
        <div class="rounded-xl bg-slate-50 p-2.5 dark:bg-slate-800/60"><span class="inline-flex items-center gap-1 font-bold text-teal-700 dark:text-teal-300"><AppIcon name="sprout" size="xs" aria-hidden="true" /> پدر شدن:</span> از تصمیم تا بزرگسالی فرزند (۱۱ مرحله).</div>
        <div class="rounded-xl bg-slate-50 p-2.5 dark:bg-slate-800/60"><span class="inline-flex items-center gap-1 font-bold text-sky-700 dark:text-sky-300"><AppIcon name="baby" size="xs" aria-hidden="true" /> فرزند دوم:</span> فاصله‌گذاری، سلامت مادر و آماده‌سازی فرزند اول (۶ مرحله).</div>
        <div class="rounded-xl bg-slate-50 p-2.5 dark:bg-slate-800/60"><span class="inline-flex items-center gap-1 font-bold text-purple-700 dark:text-purple-300"><AppIcon name="bird" size="xs" aria-hidden="true" /> لانه‌ی خالی (مادر و پدر):</span> بازتعریف هویت و رابطه بعد از رفتن فرزندان (هر کدام ۸ مرحله).</div>
        <div class="rounded-xl bg-slate-50 p-2.5 dark:bg-slate-800/60 sm:col-span-2"><span class="inline-flex items-center gap-1 font-bold text-pink-700 dark:text-pink-300"><AppIcon name="couple" size="xs" aria-hidden="true" /> ارتباط زوجین:</span> شناخت تفاوت‌ها، گفت‌وگوی مؤثر و تعامل عاطفی (۱۳ مرحله، در تب جدا).</div>
      </div>
      <ul class="list-inside list-disc space-y-1 text-xs sm:text-sm">
        <li><strong>جستجوی سراسری</strong> با فیلتر نوع محتوا (چک‌لیست، باور غلط، پرچم قرمز...).</li>
        <li><strong>چک‌لیست تعاملی:</strong> تیک‌ها روی دستگاه ذخیره می‌شوند و درصد پیشرفت روی کارت راهنما و در خانه دیده می‌شود.</li>
        <li><strong>خوانده شد و نشانک:</strong> بالای هر مرحله می‌توانید آن را «خوانده‌شده» یا «نشانک» کنید؛ نشانک‌ها در کارت همیار خانه نمایش داده می‌شوند.</li>
        <li><strong>مسیر من:</strong> در کارت همیار خانه (بخش «مسیر من») راهنماهایی را که دنبال می‌کنید تیک بزنید؛ «نکته‌ی روز» فقط از آن‌ها می‌آید.</li>
        <li><strong>نکته‌ی روز:</strong> هر روز یک مورد (کار کوچک چک‌لیست، باور غلط و واقعیت، سؤال گفت‌وگو یا نکته‌ی علمی) در خانه پیشنهاد می‌شود.</li>
        <li>باورهای غلط و واقعیت‌ها، علائم هشدار، سؤال برای پزشک/متخصص و کوییز در هر مرحله.</li>
      </ul>
    </GuideSection>

    <!-- SECTION 7 -->
    <GuideSection v-show="isVisible('hamdel', 'همدل دفترچه شناخت علایق تاریخ مهم مناسبت یادآور تماس هدیه اشاره قول مهلت برنامه هفتگی یابنده ایده هدیه بودجه چالش خاطرات عکس ملاقات آمار pdf جستجو')" title="۷. همدل: دفترچه‌ی شناخت و همراهی با شریک" icon="heart">
      <p>همدل دفترچه‌ی شخصی شماست تا چیزهایی را که درباره‌ی همسر یا شریکتان می‌دانید یادداشت کنید و در زمان درست به کار ببرید. داده‌ها برای هر فرد جداست و با قفل برنامه رمزنگاری می‌شوند. بخش‌ها در شش گروه‌اند:</p>
      <ul class="list-inside list-disc space-y-1 text-xs sm:text-sm">
        <li><strong>شناخت او:</strong> علایق، چیزهایی که دوست ندارد، نکات و اندازه‌ها، غذاها و رستوران‌ها، خانواده و دوستان.</li>
        <li><strong>احساسات و روحیه:</strong> ناراحتی‌ها، خوشحالی‌ها (با شدت)، محرک‌های استرس، راه‌های آرام‌کردن او.</li>
        <li><strong>گذشته و آینده:</strong> رویاها و اهداف، تاریخچه و خاطرات مهم.</li>
        <li><strong>تعامل‌ها و تعهدها:</strong> واکنش بعد از هدیه یا قرار، قول‌هایی که داده‌اید (با «مهلت انجام» اختیاری)، اشاره‌ها («کاش داشتم...»)، تقویم تاریخ‌های مهم، یادآور تماس یا پیام.</li>
        <li><strong>با هم:</strong> فهرست هدیه‌ها، لیست آرزوهای مشترک، ایده‌های پیام محبت‌آمیز، چالش‌های کوچک، نکات قبل از ملاقات، دفترچه‌ی خاطرات، <strong>برنامه‌ی هفتگی محبت</strong> و <strong>یابنده‌ی ایده‌ی هدیه</strong>.</li>
        <li><strong>سلامت و درمان:</strong> وقت پزشک، آزمایش‌ها، داروها، بارداری و حرکات جنین (بخش ۵).</li>
      </ul>
      <p class="pt-2"><strong>صفحه‌های اختصاصی:</strong></p>
      <ul class="list-inside list-disc space-y-1 text-xs sm:text-sm">
        <li><strong>تقویم تاریخ‌های مهم:</strong> تولد، سالگرد و روز آشنایی با شمارش معکوس، نمای ماهانه‌ی شمسی، تکرار سالانه یا یک‌باره و یادآور تلگرام.</li>
        <li><strong>یادآور تماس یا پیام</strong> برای روزهای مهم او، با تیک «انجام شد».</li>
        <li><strong>چالش‌های کوچک:</strong> چالش چندروزه با چک روزانه و نوار پیشرفت؛ چالش‌های آماده را از امروز شروع کنید.</li>
        <li><strong>دفترچه‌ی خاطرات:</strong> نوشتن خاطره با عکس و تایم‌لاین قابل فیلتر.</li>
        <li><strong>نکات قبل از ملاقات:</strong> برای مهمانی، سفر، قرار خاص یا دیدار خانوادگی، خلاصه‌ی خطوط قرمز، محرک‌های استرس، راه‌های آرام‌کردن، قول‌های باز و یادداشت‌های خودتان.</li>
        <li><strong>برنامه‌ی هفتگی محبت:</strong> برای هر روز از امروز تا ۷ روز آینده یک کار کوچک و مشخص (از یادداشت‌های خودتان) که با تیک پیگیری می‌شود.</li>
        <li><strong>یابنده‌ی ایده‌ی هدیه:</strong> از اشاره‌ها، لیست آرزوها، ایده‌های ثبت‌شده و علایق او ایده می‌دهد. بودجه فقط روی موردهای لیست آرزوها که قیمت دارند اثر می‌گذارد.</li>
        <li><strong>آمار و PDF:</strong> روحیه‌ی ۳۰ روز اخیر، روند خوشحالی و ناراحتی و گزارش PDF کامل (با یا بدون عکس).</li>
      </ul>
      <p class="pt-2"><strong>امکانات عمومی:</strong> جستجوی سراسری، فیلتر گروه، نمونه‌ی آماده (Preset) برای افزودن سریع و افزودن دسته‌ی دلخواه در فیلدهای انتخابی.</p>
    </GuideSection>

    <!-- SECTION 8 -->
    <GuideSection v-show="isVisible('games', 'هم‌راز بازی ها پوزیشن مار و پله تاس جرئت حقیقت دو سوالی کارت های گفت و گو خراشیدنی چالش روزانه هفتگی امتیاز مناسبتی رمز')" title="۸. هم‌راز: بازی‌ها و چالش‌های دونفره" icon="dice">
      <p>این بازی‌ها بدون رمز در دسترس‌اند:</p>
      <ul class="list-inside list-disc space-y-1 text-xs sm:text-sm">
        <li><strong>پیشنهاد و چالش‌های روزانه و هفتگی:</strong> برنامه‌ی هفتگی از شنبه با یک چالش برای هر روز؛ تعویض چالش، ثبت روز آف، ثبت نتیجه (انجام شد / رد شد / آف) با یادداشت، چالش دلخواه، فیلتر زمانی و مرور هفته‌های قبل. <strong>روزهای پیاپی و امتیاز</strong> (۱۰ امتیاز برای هر چالش انجام‌شده به‌علاوه‌ی امتیاز رکورد) در خانه دیده می‌شود؛ روز آف زنجیره را نمی‌شکند.</li>
        <li><strong>چالش مناسبتی:</strong> در کارت چالش خانه برای نوروز، روز عشق، یلدا و آغاز پاییز (و در بقیه‌ی روزها برای فصل جاری) یک چالش پیشنهاد می‌شود که با یک دکمه به فهرست چالش‌هایتان اضافه می‌شود.</li>
        <li><strong>کارت‌های گفت‌وگوی عمیق:</strong> سؤال در پنج دسته: فردی، زوج، خانواده، صمیمیت، گذشته و آینده.</li>
        <li><strong>تاس دوتایی:</strong> یک تاس عمل و یک تاس محل؛ وجه‌ها قابل ویرایش‌اند.</li>
        <li><strong>جرئت یا حقیقت:</strong> نوبتی، با سه سطح شدت (ملایم، متوسط، جسورانه) و کارت دلخواه.</li>
        <li><strong>بازی دو سؤالی:</strong> سؤال درباره‌ی نحوه و مدت لمس دلخواه، با تایمر و جابه‌جایی نقش‌ها.</li>
        <li><strong>کارت‌های خراشیدنی:</strong> ورقی از ایده‌های قرار و ماجراجویی؛ با انگشت بخراشید، انجام دهید و علامت بزنید.</li>
      </ul>
      <p class="pt-2"><strong>بخش‌های قفل‌دار:</strong> «مار و پله‌ی زناشویی» و «کاتالوگ پوزیشن‌ها» (رمزگذاری‌شده، با جستجو، فیلتر، انتخاب تصادفی و تایمر) فقط بعد از وارد کردن «رمز بخش هم‌راز» در تنظیمات ← امنیت و قفل نمایش داده می‌شوند. «پاک کردن رمز» دوباره مخفی‌شان می‌کند.</p>
      <p class="inline-flex items-center gap-1.5 text-xs text-slate-500"><AppIcon name="lightbulb" size="sm" class="shrink-0 text-amber-500 dark:text-amber-300" aria-hidden="true" /> رمز هم‌راز با «قفل برنامه» فرق دارد؛ اولی فقط نمایش بخش‌های قفل‌دار را کنترل می‌کند و دومی داده‌های همدل (و سلامت) را رمزنگاری می‌کند.</p>
    </GuideSection>

    <!-- SECTION 9 -->
    <GuideSection v-show="isVisible('security', 'قفل برنامه رمزنگاری aes رمز عبور قفل خودکار اثرانگشت passkey رمزنگاری مجدد حریم خصوصی')" title="۹. قفل و حریم خصوصی" icon="lock">
      <p>در تنظیمات ← «امنیت و قفل» می‌توانید قفل برنامه را با یک رمز فعال کنید. با فعال بودن قفل، یادداشت‌ها و عکس‌های همدل (از جمله دفترچه‌ی سلامت) با <strong>AES-256-GCM</strong> رمزنگاری می‌شوند و بدون رمز خوانده نمی‌شوند.</p>
      <ul class="list-inside list-disc space-y-1 text-xs sm:text-sm">
        <li><strong>قفل خودکار:</strong> هنگام خروج از برنامه، یا بعد از ۱، ۵، ۱۵ یا ۳۰ دقیقه دوری (پیش‌فرض ۵ دقیقه) و دکمه‌ی «همین حالا قفل کن».</li>
        <li><strong>ورود با اثرانگشت:</strong> اگر دستگاه پشتیبانی کند، حسگر (Passkey) برای باز کردن سریع قفل فعال می‌شود.</li>
        <li><strong>تغییر رمز، رمزنگاری مجدد و غیرفعال‌سازی قفل</strong> در همان بخش است. رمز قابل بازیابی نیست.</li>
        <li>وقتی برنامه قفل است، یادآور دارو و داده‌های رمزنگاری‌شده در دسترس نیستند.</li>
      </ul>
    </GuideSection>

    <!-- SECTION 10 -->
    <GuideSection v-show="isVisible('security', 'پشتیبان بکاپ خروجی json بازیابی pdf گزارش google drive گوگل درایو ابری همگام سازی رمزنگاری تضاد بازگردانی')" title="۱۰. داده‌ها و پشتیبان‌گیری" icon="cloud">
      <p>در تنظیمات ← «داده و پشتیبان» دو راه نگهداری از اطلاعات دارید:</p>
      <p class="pt-1"><strong>الف) مدیریت داده‌ها (دستی):</strong></p>
      <ul class="list-inside list-disc space-y-1 text-xs sm:text-sm">
        <li><strong>بکاپ رمزنگاری‌شده</strong> از کل داده‌ها (PBKDF2 + AES-256-GCM) — پیشنهادی.</li>
        <li><strong>خروجی JSON ساده</strong> بدون رمز؛ فقط در جای امن نگه دارید.</li>
        <li><strong>بازیابی</strong> از فایل ساده یا رمزنگاری‌شده؛ داده‌های فعلی را جایگزین می‌کند.</li>
        <li><strong>گزارش PDF پریود</strong> برای ۶ ماه اخیر، با آمار چرخه و علائم کامل برای پزشک.</li>
      </ul>
      <p class="pt-2"><strong>ب) پشتیبان‌گیری خودکار در Google Drive:</strong></p>
      <ul class="list-inside list-disc space-y-1 text-xs sm:text-sm">
        <li>نسخه در پوشه‌ی مخفی و اختصاصی همین برنامه در Drive شما ذخیره می‌شود و بعد از هر تغییر به‌روز می‌شود.</li>
        <li><strong>رمزنگاری سرتاسری (اختیاری)</strong> با گذرواژه‌ی شما؛ گذرواژه قابل بازیابی نیست.</li>
        <li>اگر نسخه‌ی ابری با دستگاه فرق داشته باشد، بین «ادغام» و «جایگزینی» انتخاب می‌کنید.</li>
        <li>پیش از هر بازیابی ابری یک نسخه‌ی محلی گرفته می‌شود و می‌توانید «بازگردانی» کنید.</li>
        <li>در صورت خطای همگام‌سازی (فقط وقتی آنلاین هستید) نوار هشدار پایین صفحه می‌آید که قابل خاموش کردن است.</li>
      </ul>
      <p class="inline-flex items-center gap-1.5 text-xs text-slate-500"><AppIcon name="lightbulb" size="sm" class="shrink-0 text-amber-500 dark:text-amber-300" aria-hidden="true" /> همه‌ی داده‌های جدید (برچسب علائم، خواب، دما و بخش‌های سلامت) در بکاپ‌ها هستند. فقط تیک دوزهای دارو و تنظیمات نمایش (منو و ویجت‌ها) روی همین دستگاه می‌مانند.</p>
    </GuideSection>

    <!-- SECTION 11 -->
    <GuideSection v-show="isVisible('security', 'یادآور تلگرام ربات بات ساعت ۶ صبح پریود تاریخ تماس')" title="۱۱. یادآور در تلگرام" icon="bell">
      <p>در تنظیمات ← «یادآور» می‌توانید یادآور تلگرام را فعال کنید. یادآورها <strong>ساعت ۶ صبح</strong> ارسال می‌شوند:</p>
      <ul class="list-inside list-disc space-y-1 text-xs sm:text-sm">
        <li>پریود: یک روز قبل از شروع، روز شروع و روز پایان.</li>
        <li>همدل: تاریخ‌های مهم (طبق گزینه‌ی یادآور هر مورد) و یادآورهای تماس یا پیام.</li>
      </ul>
      <p class="text-xs sm:text-sm leading-6">اتصال دو مرحله دارد: باز کردن بات و زدن Start، سپس «اتصال را بررسی کن». فقط نوع یادآور و تاریخ، و برای همدل عنوان کوتاهی که خودتان نوشته‌اید به سرور یادآور فرستاده می‌شود و این عنوان‌ها روی سرور رمزنگاری نمی‌شوند؛ پس در عنوان‌ها اطلاعات حساس ننویسید. با «قطع اتصال» همه‌ی یادآورها حذف می‌شوند. یادآور دارو و ویزیت از تلگرام نمی‌آید.</p>
    </GuideSection>

    <!-- SECTION 12 -->
    <GuideSection v-show="isVisible('settings', 'تنظیمات تب نام نمایشی تم تیره روشن نمایش بخش ها مخفی منو ویجت خروج پاک کردن کامل اطلاعات درباره')" title="۱۲. نقشه‌ی تنظیمات" icon="settings">
      <p>تنظیمات پنج تب دارد که از بالای صفحه انتخاب می‌شوند:</p>
      <ul class="list-inside list-disc space-y-1 text-xs sm:text-sm">
        <li><strong>عمومی:</strong> نام نمایشی (فقط برای پیام‌های داخلی)، تم روشن/تیره و <strong>نمایش بخش‌ها</strong>: همدل، همیار و هم‌راز را از منو، و هر ویجت صفحه‌ی خانه را (یادآورها، دسترسی سریع، همراه، چالش، همدل، هم‌راز، دو کارت همیار) مخفی کنید. داده‌ها پاک نمی‌شوند و «بازنشانی» همه را برمی‌گرداند.</li>
        <li><strong>یادآور:</strong> اتصال به تلگرام.</li>
        <li><strong>امنیت و قفل:</strong> قفل برنامه و رمز بخش هم‌راز.</li>
        <li><strong>داده و پشتیبان:</strong> Google Drive، بکاپ دستی، بازیابی و PDF.</li>
        <li><strong>حساب و درباره:</strong> «خروج» (فقط بازگشت به انتخاب نقش، بدون حذف داده)، «پاک‌کردن کامل اطلاعات» (حذف همه‌ی افراد و داده‌ها؛ با تأیید جداگانه) و «تازه‌های برنامه».</li>
      </ul>
    </GuideSection>

    <!-- SECTION 13 -->
    <GuideSection v-show="isVisible('settings', 'تازه ها به روزرسانی آپدیت نسخه جدید تغییرات چه چیزی جدید است whats new')" title="۱۳. به‌روزرسانی و تازه‌های برنامه" icon="sparkles">
      <p>
        وقتی نسخه‌ی جدیدی منتشر شود، پیامی پایین صفحه می‌آید: «نسخه جدید آماده است». با «رفتن به نسخه جدید» برنامه بارگذاری مجدد می‌شود (و با «بعداً» همان نسخه‌ی فعلی ادامه می‌دهد؛ برنامه هر ساعت خودش وجود نسخه‌ی جدید را بررسی می‌کند).
      </p>
      <p>
        بعد از ورود به نسخه‌ی جدید، پنجره‌ی <strong>«تازه‌های ماهک»</strong> فقط یک بار نشان داده می‌شود و می‌گوید چه چیزی اضافه یا عوض شده، با دکمه‌ی «امتحانش کن» برای هر مورد. برای کاربر تازه‌نصب نمایش داده نمی‌شود. هر وقت خواستید دوباره ببینید: تنظیمات ← حساب و درباره ← «تازه‌های برنامه».
      </p>
      <div class="mt-2 flex flex-col gap-3">
        <div v-for="release in RELEASES" :key="release.id" class="rounded-xl bg-slate-50 p-3 dark:bg-slate-800/60">
          <p class="mb-1.5 text-xs font-bold text-teal-700 dark:text-teal-300">{{ release.title }}</p>
          <ul class="space-y-1 text-xs sm:text-sm">
            <li v-for="item in release.highlights" :key="item.title"><AppIcon :name="item.icon" size="xs" class="-my-0.5 inline-block align-middle" aria-hidden="true" /> <strong>{{ item.title }}:</strong> {{ item.text }}</li>
          </ul>
        </div>
      </div>
    </GuideSection>

    <!-- SECTION 14: Health Encyclopedia -->
    <GuideSection
      v-show="isVisible('health', 'چرخه قاعدگی فازها لوتئال فولیکولار تخمک گذاری طبیعی')"
      title="۱۴. چرخه قاعدگی طبیعی چیست"
      icon="bird"
    >
      <p>چرخه قاعدگی از روز اول یک پریود تا روز اول پریود بعدی محاسبه می‌شود و شامل ۴ فاز است:</p>
      <ul class="list-inside list-disc space-y-1 text-xs sm:text-sm mt-2">
        <li><strong>قاعدگی (Menstrual):</strong> روزهای خونریزی، معمولاً ۲ تا ۷ روز. افت هورمون‌های پروژسترون و استروژن.</li>
        <li><strong>فولیکولار (Follicular):</strong> از پایان قاعدگی تا تخمک‌گذاری؛ سطح انرژی معمولاً رو به افزایش است و هورمون استروژن بالا می‌رود.</li>
        <li><strong>تخمک‌گذاری (Ovulation):</strong> حدود روز ۱۴ قبل از شروع پریود بعدی؛ بالاترین احتمال باروری و افزایش میل جنسی.</li>
        <li><strong>لوتئال (Luteal):</strong> از تخمک‌گذاری تا شروع پریود بعدی؛ پروژسترون غالب می‌شود و ممکن است علائم خلقی و جسمی پیش از قاعدگی (PMS) بروز کند.</li>
      </ul>

      <table class="mt-3 w-full border-collapse overflow-hidden rounded-lg text-right text-xs sm:text-sm">
        <thead>
          <tr class="bg-slate-100 dark:bg-slate-800">
            <th class="p-2.5 font-medium text-slate-700 dark:text-slate-200">پارامتر</th>
            <th class="p-2.5 font-medium text-slate-700 dark:text-slate-200">مقدار طبیعی</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="row in normalRanges" :key="row.label" class="border-t border-slate-100 dark:border-slate-800">
            <td class="p-2 text-slate-600 dark:text-slate-300">{{ row.label }}</td>
            <td class="p-2 font-medium text-slate-800 dark:text-slate-100">{{ row.value }}</td>
          </tr>
        </tbody>
      </table>
    </GuideSection>

    <!-- SECTION 15: Danger & Emergency Signs -->
    <GuideSection
      v-show="isVisible('health', 'هشدار پزشک اورژانس خونریزی شدید درد خطر لخته')"
      title="۱۵. چه زمانی باید نگران بود (برای خانم‌ها)"
      icon="warning"
    >
      <p>موارد زیر «غیرعادی» تلقی می‌شوند و بهتر است برای بررسی به پزشک زنان مراجعه کنید:</p>
      <ul class="list-inside list-disc space-y-1 text-xs sm:text-sm mt-2">
        <li v-for="sign in dangerSigns" :key="sign">{{ sign }}</li>
      </ul>

      <p class="mt-4 inline-flex items-center gap-1.5 font-bold text-rose-600 dark:text-rose-400"><AppIcon name="siren" size="sm" class="shrink-0" aria-hidden="true" /> این موارد نیاز به مراجعه فوری و اورژانسی دارند:</p>
      <ul class="list-inside list-disc space-y-1 text-xs sm:text-sm text-rose-600 dark:text-rose-300">
        <li v-for="sign in emergencySigns" :key="sign">{{ sign }}</li>
      </ul>
    </GuideSection>

    <!-- SECTION 16: Partner Guide -->
    <GuideSection
      v-show="isVisible('health', 'راهنما برای شریک مرد همراهی صبوری همسر pms')"
      title="۱۶. راهنما برای شریک (مرد)"
      icon="handshake"
    >
      <p>درک این نکته که نوسانات خلقی و جسمی در فازهای قاعدگی و لوتئال ریشه زیستی و هورمونی دارند، نه انتخاب شخصی، اولین قدم است.</p>
      <ul class="list-inside list-disc space-y-1 text-xs sm:text-sm mt-2">
        <li><strong>در روزهای قاعدگی:</strong> بدون اینکه از او خواسته شود، کارهای خانه را بیشتر بر عهده بگیرید و محیطی آرام برای استراحت فراهم کنید.</li>
        <li>کیسه آب گرم یا مسکن معمول او را از قبل آماده نگه دارید.</li>
        <li><strong>در فاز لوتئال (چند روز قبل از پریود):</strong> نسبت به حساسیت‌های روحی صبورتر باشید و از عبارت‌های طعنه‌آمیز مثل «حتماً وقتشه» یا شوخی درباره PMS خودداری کنید.</li>
        <li>پرسیدن صمیمانه «الان چه کمکی از دستم برمی‌آید؟» از حدس زدن بسیار موثرتر است.</li>
        <li>فضای آرام، کم‌استرس و بدون بحث‌های مالی یا خانوادگی حساس در این روزها بهترین هدیه است.</li>
      </ul>

      <p class="mt-3 font-semibold text-slate-800 dark:text-slate-100">چه زمانی باید او را به مراجعه به پزشک تشویق کنید:</p>
      <p class="text-xs sm:text-sm leading-6">
        اگر متوجه شدید خونریزی او بیش از حد سنگین است (خیس شدن پد در کمتر از یک ساعت)، بیش از ۷ روز طول کشیده، یا علائم هشداردهنده‌ای مثل سرگیجه، غش کردن، رنگ‌پریدگی شدید یا تنگی نفس دارد، او را با مهربانی به مراجعه فوری به پزشک یا اورژانس تشویق کرده و همراهی‌اش کنید.
      </p>
    </GuideSection>

    <!-- Footer disclaimer -->
    <p class="text-xs text-slate-400 dark:text-slate-500 text-center pb-6">
      مراجع علمی: کالج آمریکایی متخصصان زنان و زایمان (ACOG)، مایو کلینیک (Mayo Clinic)، دستورالعمل‌های MSD و CDC. اطلاعات این اپلیکیشن جنبه آموزشی دارد و جایگزین تشخیص یا توصیه پزشک نیست.
    </p>
  </div>
</template>
