// Small building blocks used on several pages.
import { Armchair, CircleAlert, Footprints, HeartPulse, LoaderCircle, PersonStanding, Users, Volume2 } from "lucide-react";
import { createContext, useContext, useEffect, useState } from "react";
import { TEXT } from "../text.js";

// The chosen language, shared with every page
export const LanguageContext = createContext("en");
export const useText = () => TEXT[useContext(LanguageContext)];

export function Status({ failed }) {
  const t = useText();
  if (failed) {
    return <p role="alert" className="card mx-auto my-10 flex max-w-lg items-center gap-3 bg-pink text-lg font-bold"><CircleAlert className="shrink-0" aria-hidden="true" />{t.serverError}</p>;
  }
  return <p role="status" className="flex items-center justify-center gap-3 py-16 text-lg font-bold"><LoaderCircle className="animate-spin" aria-hidden="true" />{t.loading}</p>;
}

// Reads a sentence aloud. The button appears only if this device has a voice for the language.
export function Listen({ sentence }) {
  const language = useContext(LanguageContext);
  const t = useText();
  const [voices, setVoices] = useState([]);
  useEffect(() => {
    const speech = window.speechSynthesis;
    if (!speech) return undefined;
    const update = () => setVoices(speech.getVoices());
    update();
    speech.addEventListener("voiceschanged", update);
    return () => { speech.removeEventListener("voiceschanged", update); speech.cancel(); };
  }, []);

  const matching = voices.filter((v) => v.lang.toLowerCase().startsWith(language));
  const voice = matching.find((v) => v.lang.endsWith("IN")) ?? matching[0];
  if (!voice) return null;

  function speak() {
    const speech = new SpeechSynthesisUtterance(sentence);
    speech.voice = voice;
    speech.lang = voice.lang;
    speech.rate = 0.9;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(speech);
  }
  return <button type="button" onClick={speak} className="press inline-flex items-center gap-2 bg-paper px-4 py-2 font-bold"><Volume2 aria-hidden="true" />{t.listen}</button>;
}

const GROUP_PICTURES = {
  DiffWalk_high: { icon: Footprints, color: "bg-orange" },
  HighBP_high: { icon: HeartPulse, color: "bg-pink" },
  PhysActivity_low: { icon: Armchair, color: "bg-yellow" },
  HighBP_low: { icon: PersonStanding, color: "bg-teal" },
};

export function GroupPicture({ name, className = "size-20" }) {
  const { icon: Icon, color } = GROUP_PICTURES[name] ?? { icon: Users, color: "bg-cream" };
  return <span className={`grid shrink-0 place-items-center rounded-2xl border-3 border-charcoal ${color} ${className}`}><Icon className="size-3/5" aria-hidden="true" /></span>;
}
