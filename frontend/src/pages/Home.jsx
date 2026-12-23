import { ArrowRight } from "lucide-react";
import { VillageScene } from "../components/Pictures.jsx";
import { useText } from "../components/ui.jsx";
import Planner from "../components/Planner.jsx";

export default function Home() {
  const t = useText();
  return (
    <>
      <section className="mx-auto grid max-w-6xl items-center gap-8 px-4 py-8 lg:grid-cols-[2fr_3fr] lg:py-14">
        <div>
          <h1 className="text-4xl sm:text-5xl">{t.homeTitle}</h1>
          <p className="mt-4 text-xl font-medium">{t.homeText}</p>
          <a href="#/check" className="press mt-6 inline-flex items-center gap-3 bg-orange px-8 py-4 text-2xl font-bold">{t.start}<ArrowRight className="size-7" aria-hidden="true" /></a>
        </div>
        <VillageScene />
      </section>
      <section className="border-y-3 border-charcoal bg-yellow px-4 py-10">
        <h2 className="mb-6 text-center text-3xl">{t.proof}</h2>
        <Planner />
      </section>
    </>
  );
}
