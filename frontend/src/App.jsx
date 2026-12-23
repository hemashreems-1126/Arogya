// The page frame: top bar, language buttons and the current page.
import { ClipboardCheck, House, Scale, ShieldCheck, Users } from "lucide-react";
import { useEffect, useState } from "react";
import { LanguageContext } from "./components/ui.jsx";
import Check from "./pages/Check.jsx";
import Community from "./pages/Community.jsx";
import Home from "./pages/Home.jsx";
import Judges from "./pages/Judges.jsx";
import SafeUse from "./pages/SafeUse.jsx";
import { LANGUAGES, TEXT } from "./text.js";

const PAGES = {
  home: { icon: House, component: Home },
  check: { icon: ClipboardCheck, component: Check },
  community: { icon: Users, component: Community },
  safe: { icon: ShieldCheck, component: SafeUse },
  judges: { icon: Scale, component: Judges },
};

// The page name is kept in the address, for example  /#/check
function readPage() {
  const name = window.location.hash.replace(/^#\/?/, "");
  return PAGES[name] ? name : "home";
}

export default function App() {
  const [page, setPage] = useState(readPage);
  const [language, setLanguage] = useState("en");
  const t = TEXT[language];
  const CurrentPage = PAGES[page].component;

  useEffect(() => {
    const update = () => { setPage(readPage()); window.scrollTo(0, 0); };
    window.addEventListener("hashchange", update);
    return () => window.removeEventListener("hashchange", update);
  }, []);

  useEffect(() => {
    document.documentElement.lang = language;
    document.title = `${t[page]} | ArogyaAI`;
  }, [language, page, t]);

  return (
    <LanguageContext value={language}>
      <div className="flex min-h-screen flex-col pb-20 lg:pb-0">
        <header className="sticky top-0 z-20 bg-charcoal text-cream">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-2 gap-y-2 px-3 py-3 sm:px-4">
            <a href="#/home" className="flex items-center gap-2 font-display text-lg sm:text-2xl"><img src="/icon.svg" alt="" className="size-9" />ArogyaAI</a>
            {/* On phones this menu sits at the bottom, close to the thumb */}
            <nav aria-label={t.menu} className="fixed inset-x-0 bottom-0 z-20 flex justify-around bg-charcoal px-1 py-1.5 lg:static lg:gap-1 lg:p-0">
              {Object.entries(PAGES).map(([name, { icon: Icon }]) => (
                <a key={name} href={`#/${name}`} aria-current={name === page ? "page" : undefined} className="flex min-w-0 flex-1 flex-col items-center gap-0.5 rounded-xl px-1 py-1.5 text-center text-[11px] leading-tight font-bold aria-[current=page]:bg-orange aria-[current=page]:text-charcoal lg:flex-none lg:flex-row lg:gap-2 lg:px-3 lg:py-2 lg:text-base lg:whitespace-nowrap">
                  <Icon className="size-6 shrink-0 lg:size-5" aria-hidden="true" />{t[name]}
                </a>
              ))}
            </nav>
            <div role="group" aria-label={t.language} className="flex gap-1">
              {LANGUAGES.map(({ code, name }) => (
                <button key={code} type="button" lang={code} aria-pressed={code === language} onClick={() => setLanguage(code)} className="rounded-lg border-2 border-cream px-1.5 py-1 text-[13px] font-bold aria-pressed:bg-cream aria-pressed:text-charcoal sm:px-2 sm:text-sm">{name}</button>
              ))}
            </div>
          </div>
        </header>
        <main className="flex-1"><CurrentPage /></main>
        <footer className="px-4 py-5 text-center text-sm font-medium">{t.notDoctor} {t.survey}</footer>
      </div>
    </LanguageContext>
  );
}
