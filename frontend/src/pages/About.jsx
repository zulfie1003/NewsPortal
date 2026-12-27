import { useLanguage } from "../language.jsx";
import useGet from "../useGet.js";
import { mediaUrl } from "../mediaUrl.js";
import { useSeo } from '../seo.js';

function Profile({ person, fallback, label, defaultBio }) {
  if (!person?.name && !person?.image && !person?.bio) return null;
  return (
    <article className="overflow-hidden rounded-lg border bg-white shadow-sm">
      <div className="aspect-[4/3] bg-gray-100">
        {person.image ? (
          <img
            src={mediaUrl(person.image)}
            alt={person.name || label}
            className="h-full w-full object-cover object-top"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-5xl font-extrabold text-navy">
            {fallback}
          </div>
        )}
      </div>
      <div className="p-6">
        <p className="text-sm font-bold uppercase tracking-wide text-brand">
          {person.role || label}
        </p>
        <h3 className="mt-1 text-2xl font-extrabold text-navy">
          {person.name || label}
        </h3>
        <p className="mt-3 leading-relaxed text-gray-700">
          {person.bio || defaultBio}
        </p>
      </div>
    </article>
  );
}

export default function About() {
  useSeo({ title: 'About CT News', description: 'Learn about CT News, our editorial mission, vision, and leadership.' });
  const { language } = useLanguage();
  const { data: settings } = useGet("/api/site");
  const hi = language === "hi";
  const copy = hi
    ? {
        title: "CT News के बारे में",
        intro:
          "CT News एक स्वतंत्र डिजिटल समाचार मंच है, जो भारत और दुनिया की महत्वपूर्ण खबरों को स्पष्ट, तथ्यपरक और जिम्मेदार तरीके से प्रस्तुत करता है।",
        missionTitle: "हमारा मिशन",
        mission:
          "समय पर, सटीक और उपयोगी समाचार देकर नागरिकों को बेहतर जानकारी वाले निर्णय लेने में सक्षम बनाना।",
        visionTitle: "हमारी दृष्टि",
        vision:
          "विश्वसनीय, निष्पक्ष और सुलभ पत्रकारिता के माध्यम से हर समुदाय तक सार्थक खबर पहुँचाना।",
        team: "हमारा नेतृत्व",
        founder: "संस्थापक",
        coFounder: "सह-संस्थापक",
        founderBio:
          "CT News के संस्थापक संगठन की संपादकीय दिशा, गुणवत्ता और दीर्घकालिक विकास का नेतृत्व करते हैं।",
        coFounderBio:
          "CT News के सह-संस्थापक रणनीति, संचालन और पाठक-केंद्रित पत्रकारिता को आगे बढ़ाने में सहयोग करते हैं।",
      }
    : {
        title: "About CT News",
        intro:
          "CT News is an independent digital news platform delivering clear, factual, and responsible coverage from India and around the world.",
        missionTitle: "Our mission",
        mission:
          "To empower people with timely, accurate, and useful news that supports informed decisions.",
        visionTitle: "Our vision",
        vision:
          "To make meaningful journalism accessible to every community through trusted, fair, and independent reporting.",
        team: "Our leadership",
        founder: "Founder",
        coFounder: "Co-founder",
        founderBio:
          "The Founder leads CT News editorial direction, quality standards, and long-term growth.",
        coFounderBio:
          "The Co-founder supports strategy, operations, and reader-focused journalism at CT News.",
      };
  return (
    <section className="mx-auto max-w-5xl pb-6">
      <div className="border-b-4 border-brand pb-4">
        <p className="text-sm font-bold uppercase tracking-widest text-brand">
          Independent digital journalism
        </p>
        <h1 className="mt-2 text-3xl font-extrabold text-navy sm:text-4xl">
          {copy.title}
        </h1>
        <p className="mt-5 max-w-3xl text-lg leading-relaxed text-gray-700">
          {copy.intro}
        </p>
      </div>
      <div className="mt-8 grid gap-6 md:grid-cols-2">
        <article className="rounded-lg border-l-4 border-brand bg-white p-6 shadow-sm">
          <h2 className="text-2xl font-extrabold text-navy">
            {copy.missionTitle}
          </h2>
          <p className="mt-3 leading-relaxed text-gray-700">
            {settings?.mission || copy.mission}
          </p>
        </article>
        <article className="rounded-lg border-l-4 border-navy bg-white p-6 shadow-sm">
          <h2 className="text-2xl font-extrabold text-navy">
            {copy.visionTitle}
          </h2>
          <p className="mt-3 leading-relaxed text-gray-700">
            {settings?.vision || copy.vision}
          </p>
        </article>
      </div>
      {(settings?.founder?.name ||
        settings?.founder?.image ||
        settings?.founder?.bio ||
        settings?.coFounder?.name ||
        settings?.coFounder?.image ||
        settings?.coFounder?.bio) && (
        <>
          <h2 className="mt-12 border-b-4 border-brand pb-2 text-2xl font-extrabold text-navy">
            {copy.team}
          </h2>
          <div className="mt-6 grid gap-6 md:grid-cols-2">
            <Profile
              person={settings.founder}
              fallback="F"
              label={copy.founder}
              defaultBio={copy.founderBio}
            />
            <Profile
              person={settings.coFounder}
              fallback="C"
              label={copy.coFounder}
              defaultBio={copy.coFounderBio}
            />
          </div>
        </>
      )}
    </section>
  );
}
