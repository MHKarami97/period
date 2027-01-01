import { createRouter, createWebHistory } from "vue-router";
import { useAccessStore } from "@application/stores/accessStore";
import { useAppModeStore } from "@application/stores/appModeStore";
import { GAME_CATALOG } from "@presentation/games/gameCatalog";
import { GameVisibilityPolicy } from "@domain/games/GameVisibilityPolicy";

const SITE_ORIGIN = "https://period.mhkarami97.ir";
const DEFAULT_TITLE = "ماهک | ردیاب عادت‌ماهیانه، تقویم شمسی قاعدگی و همراه سلامت";
const DEFAULT_DESC =
  "ماهک؛ اپلیکیشن آفلاین ردیاب عادت‌ماهیانه با تقویم شمسی، پیش‌بینی هوشمند پریود و تخمک‌گذاری، ثبت علائم، حالت همراهی شریک، گزارش PDF و راهنمای مراحل زندگی.";
const DEFAULT_ROBOTS = "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1";

function setMetaAttr(selector: string, attr: string, value: string): void {
  const el = document.querySelector(selector);
  if (el && value) el.setAttribute(attr, value);
}

const router = createRouter({
  history: createWebHistory(),
  scrollBehavior(to, _from, savedPosition) {
    if (savedPosition) {
      return savedPosition;
    }
    if (to.hash) {
      return { el: to.hash, behavior: "smooth" };
    }
    return { top: 0, left: 0 };
  },
  routes: [
    {
      path: "/",
      name: "onboarding",
      component: () => import("@presentation/components/onboarding/RoleSelector.vue"),
      meta: { title: DEFAULT_TITLE, description: DEFAULT_DESC },
    },
    {
      path: "/app",
      component: () => import("@presentation/components/layout/AppShell.vue"),
      children: [
        { path: "", redirect: { name: "home" } },
        { path: "home", name: "home", component: () => import("@presentation/views/HomeView.vue"), meta: { title: "خانه | ماهک", description: "خلاصه وضعیت چرخه قاعدگی، یادآورهای روز و پیشنهادهای مراقبتی در ماهک." } },
        { path: "companion", name: "companion", component: () => import("@presentation/views/CompanionView.vue"), meta: { title: "همراه و تقویم چرخه | ماهک", description: "تقویم شمسی قاعدگی، پیش‌بینی تخمک‌گذاری، ثبت علائم و نمودارهای چرخه." } },
        // Legacy URLs and route names keep working; they now open the matching tab of "Hamrah".
        { path: "dashboard", name: "dashboard", redirect: { name: "companion" } },
        { path: "calendar", name: "calendar", redirect: { name: "companion", query: { tab: "calendar" } } },
        { path: "symptoms", name: "symptoms", redirect: { name: "companion", query: { tab: "symptoms" } } },
        { path: "hamgam", name: "hamgam", component: () => import("@presentation/views/HamgamView.vue"), meta: { title: "همگام | ماهک", description: "همگام؛ همراه بارداری: رشد هفتگی جنین، مراقبت‌ها و آزمایش‌های بارداری، شمارش معکوس، ثبت حال و خلق و راهنمای روزانه مادر و همراه." } },
        { path: "hamaghosh", name: "hamaghosh", component: () => import("@presentation/views/HamaghoshView.vue"), meta: { title: "هم آغوش | ماهک", description: "هم آغوش؛ همراه نوزاد و کودک: نمودار رشد بر پایه استانداردهای WHO، نقاط عطف و بازی‌های هر مرحله سنی و جدول واکسن‌ها." } },
        { path: "hamyar", name: "hamyar", component: () => import("@presentation/views/HamyarView.vue"), meta: { title: "همیار مراحل زندگی | ماهک", description: "راهنماهای کاربردی مراحل زندگی و مهارت‌های ارتباط زوجین در ماهک." } },
        { path: "hamyar/:guideId", name: "hamyar-guide", component: () => import("@presentation/views/HamyarGuideView.vue"), meta: { title: "راهنمای همیار | ماهک", description: "مطالعه و پیگیری چک‌لیست راهنمای مرحله زندگی در ماهک." } },
        { path: "games", name: "games", component: () => import("@presentation/views/GamesView.vue"), meta: { title: "هم‌راز | ماهک", robots: "noindex, nofollow" } },
        ...GAME_CATALOG.map((game) => ({
          path: `games/${game.id}`,
          name: game.routeName,
          component: game.loadView,
          meta: { requiresGameAccess: !GameVisibilityPolicy.isOpen(game.id), title: `${game.title} | ماهک`, robots: "noindex, nofollow" },
        })),
        { path: "hamdel", name: "hamdel", component: () => import("@presentation/views/HamdelView.vue"), meta: { title: "همدل | ماهک", description: "دفترچه یادداشت، مناسبت‌ها و ایده‌های مراقبتی در ماهک." } },
        { path: "hamdel/challenges", name: "hamdel-challenges", component: () => import("@presentation/views/HamdelChallengesView.vue"), meta: { title: "چالش‌های همدل | ماهک" } },
        { path: "hamdel/diary", name: "hamdel-diary", component: () => import("@presentation/views/HamdelDiaryView.vue"), meta: { title: "دفترچه خاطرات همدل | ماهک" } },
        { path: "hamdel/dates", name: "hamdel-dates", component: () => import("@presentation/views/HamdelDatesView.vue"), meta: { title: "تاریخ‌های مهم | ماهک" } },
        { path: "hamdel/brief", name: "hamdel-brief", component: () => import("@presentation/views/HamdelBriefView.vue"), meta: { title: "خلاصه مناسبت‌ها | ماهک" } },
        { path: "hamdel/occasionNotes", redirect: { name: "hamdel-brief" } },
        { path: "hamdel/weekly-plan", name: "hamdel-weekly-plan", component: () => import("@presentation/views/HamdelWeeklyPlanView.vue"), meta: { title: "برنامه هفتگی | ماهک" } },
        { path: "hamdel/gift-finder", name: "hamdel-gift-finder", component: () => import("@presentation/views/HamdelGiftFinderView.vue"), meta: { title: "ایده‌یاب هدیه | ماهک" } },
        { path: "hamdel/stats", name: "hamdel-stats", component: () => import("@presentation/views/HamdelStatsView.vue"), meta: { title: "آمار همدل | ماهک" } },
        { path: "hamdel/:section", name: "hamdel-section", component: () => import("@presentation/views/HamdelSectionView.vue"), meta: { title: "بخش همدل | ماهک" } },
        // Positions now live in the games catalog (games/positions); keep the old URL working.
        { path: "positions", redirect: { name: "positions" } },
        { path: "guide", name: "guide", component: () => import("@presentation/views/GuideView.vue"), meta: { title: "راهنمای جامع | ماهک", description: "راهنمای کامل کار با امکانات ماهک و آشنایی با سلامت قاعدگی." } },
        { path: "settings", name: "settings", component: () => import("@presentation/views/SettingsView.vue"), meta: { title: "تنظیمات | ماهک", robots: "noindex, follow" } },
      ],
    },
  ],
});

router.beforeEach((to) => {
  const appModeStore = useAppModeStore();

  if (to.name === "onboarding" && appModeStore.hasSelectedRole) {
    return { name: "home" };
  }
  if (to.name !== "onboarding" && !appModeStore.hasSelectedRole) {
    return { name: "onboarding" };
  }
  if (to.meta.requiresGameAccess && !useAccessStore().isUnlocked) {
    return { name: "games" };
  }
  return true;
});

router.afterEach((to, from) => {
  if (typeof document !== "undefined") {
    const title = to.meta.title ?? DEFAULT_TITLE;
    const desc = to.meta.description ?? DEFAULT_DESC;
    const robots = to.meta.robots ?? DEFAULT_ROBOTS;
    const canonicalUrl = `${SITE_ORIGIN}${to.path === "/" ? "/" : to.path}`;
    document.title = title;
    setMetaAttr('meta[name="description"]', "content", desc);
    setMetaAttr('meta[name="robots"]', "content", robots);
    setMetaAttr('link[rel="canonical"]', "href", canonicalUrl);
    setMetaAttr('meta[property="og:title"]', "content", title);
    setMetaAttr('meta[property="og:description"]', "content", desc);
    setMetaAttr('meta[property="og:url"]', "content", canonicalUrl);
    setMetaAttr('meta[name="twitter:title"]', "content", title);
    setMetaAttr('meta[name="twitter:description"]', "content", desc);
  }

  if (to.path !== from.path) {
    window.scrollTo({ top: 0, left: 0 });
    if (typeof document !== "undefined") {
      if (document.documentElement) document.documentElement.scrollTop = 0;
      if (document.body) document.body.scrollTop = 0;
    }
  }
});

export default router;
