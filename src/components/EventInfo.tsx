import { OFFICIAL_SITE_URL, factsOf } from '../../shared/deltaData.js';
import type { FactStatus } from '../../shared/deltaData.js';
import type { Lang, Strings } from '../i18n.js';

interface Props {
  t: Strings;
  lang: Lang;
}

function Badge({ t, status }: { t: Strings; status: FactStatus }) {
  return (
    <span className={`badge badge-${status}`}>
      {status === 'confirmed' ? t.confirmed : t.unconfirmed}
    </span>
  );
}

// Arabic translations of the official FAQ (the official site is English-only;
// wording below translates it without adding facts). Statuses mirror the data.
const FAQ_AR: Array<{ q: string; a: string; status: FactStatus }> = [
  {
    q: 'مين يقدر يشارك؟',
    a: 'أي حد عنده مشروع أو فكرة تقنية مرحّب بيه، من الطلاب لحد أصحاب الخبرة.',
    status: 'confirmed',
  },
  {
    q: 'أقدر أشارك بمشروع موجود أصلًا؟',
    a: 'أيوه. المشاريع الموجودة والنماذج الأولية والأفكار الجديدة كلها مرحّب بيها.',
    status: 'confirmed',
  },
  {
    q: 'لازم أستخدم AWS من البداية؟',
    a: 'تقدر تستخدم أي تقنية في المراحل الأولى. الخمس فرق النهائية بس هي اللي بتصمّم معمارية AWS، من غير أي إلزام بإعادة بناء المشروع أو نشره على AWS.',
    status: 'confirmed',
  },
  {
    q: 'أقدر أشارك لوحدي؟',
    a: 'أيوه، فردي أو في فريق لحد 4 أفراد.',
    status: 'confirmed',
  },
  {
    q: 'إزاي بيتم اختيار الفرق النهائية؟',
    a: 'أعلى 10 مشاريع في عدد الأصوات الصحيحة بتتأهل، والخمس فرق النهائية بتتختار بـ 80% تقييم لجنة خبراء و20% تصويت مجتمع.',
    status: 'confirmed',
  },
  { q: 'التسجيل هيفتح إمتى؟', a: 'قريبًا.', status: 'unconfirmed' },
  {
    q: 'النهائي الكبير هيكون فين؟',
    a: 'الإسكندرية، مصر هي المكان المقترح، والمكان لسه قيد التأكيد.',
    status: 'unconfirmed',
  },
];

/** Verified event information with honest confirmed/unconfirmed badges. */
export function EventInfo({ t, lang }: Props) {
  const keyFacts: Array<{ label: string; value: string; status: FactStatus }> = [
    { label: t.factOrganizer, value: t.factOrganizerValue, status: 'confirmed' },
    { label: t.factParticipants, value: t.factParticipantsValue, status: 'confirmed' },
    { label: t.factShortlisted, value: '10', status: 'confirmed' },
    { label: t.factFinalists, value: '5', status: 'confirmed' },
    { label: t.factTeam, value: t.factTeamValue, status: 'confirmed' },
    { label: t.factDates, value: t.factDatesValue, status: 'unconfirmed' },
    { label: t.factVenue, value: t.factVenueValue, status: 'unconfirmed' },
    { label: t.factRegistration, value: t.factRegistrationValue, status: 'unconfirmed' },
  ];

  const faqEn = factsOf('faq').map((f) => {
    const match = /^Q: (.*?) A: (.*)$/.exec(f.fact);
    return { q: match?.[1] ?? f.fact, a: match?.[2] ?? '', status: f.status };
  });
  const faq = lang === 'ar' ? FAQ_AR : faqEn;

  return (
    <section className="card info" aria-label={t.infoTitle}>
      <h2>{t.infoTitle}</h2>
      <p className="info-intro">{t.infoIntro}</p>

      <h3>{t.keyFactsTitle}</h3>
      <dl className="key-facts">
        {keyFacts.map((row) => (
          <div key={row.label} className="key-fact">
            <dt>{row.label}</dt>
            <dd>
              <span>{row.value}</span> <Badge t={t} status={row.status} />
            </dd>
          </div>
        ))}
      </dl>

      <h3>{t.stagesTitle}</h3>
      <ol className="stages">
        {t.stageNames.map((name, i) => (
          <li key={name}>
            <strong>{name}</strong>
            <p>{t.stageDescriptions[i]}</p>
          </li>
        ))}
      </ol>

      <h3>{t.faqTitle}</h3>
      <div className="faq">
        {faq.map((item) => (
          <details key={item.q}>
            <summary>
              {item.q} <Badge t={t} status={item.status} />
            </summary>
            <p>{item.a}</p>
          </details>
        ))}
      </div>

      <p className="source-line">
        {t.source}:{' '}
        <a href={OFFICIAL_SITE_URL} target="_blank" rel="noreferrer">
          deltabuildcup.pages.dev
        </a>{' '}
        · {t.dataNote}
      </p>
    </section>
  );
}
