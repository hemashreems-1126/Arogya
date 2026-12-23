import { useResults } from "../api.js";
import { PeopleGrid } from "../components/Pictures.jsx";
import Planner from "../components/Planner.jsx";
import { GroupPicture, Status, useText } from "../components/ui.jsx";
import { fill, groupName } from "../text.js";

export default function Community() {
  const t = useText();
  const { data, failed } = useResults();
  if (!data) return <Status failed={failed} />;
  const groups = [...data.groups.profiles].sort((a, b) => b.diabetes_percent - a.diabetes_percent);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:py-12">
      <h1 className="mb-8 text-center text-3xl sm:text-4xl">{t.communityTitle}</h1>
      <Planner />
      <h2 className="mt-14 mb-6 text-center text-3xl">{t.groupsTitle}</h2>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {groups.map((group, i) => {
          const sentence = fill(t.groupRate, { n: Math.round(group.diabetes_percent) });
          return (
            <div key={group.name} className="card flex flex-col">
              <div className="flex items-start justify-between gap-2">
                <GroupPicture name={group.name} />
                {i === 0 && <span className="rounded-lg border-2 border-charcoal bg-yellow px-2 py-1 text-sm font-bold">{t.meetFirst}</span>}
              </div>
              <h3 className="mt-4 text-2xl">{groupName(t, group.name)}</h3>
              <div className="my-4"><PeopleGrid filled={Math.round(group.diabetes_percent)} label={sentence} /></div>
              <p className="mt-auto font-bold">{sentence}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
