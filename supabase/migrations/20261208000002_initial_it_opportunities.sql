-- Publish a small starter set of verified IT opportunities.
-- The URL check makes this safe to re-run in environments that already have them.
insert into public.it_opportunities (
  kind, status,
  title_kk, title_ru, title_en,
  summary_kk, summary_ru, summary_en,
  organizer, city, format, starts_at, ends_at, registration_deadline,
  registration_url, source_url, tags, published_at
)
select
  seed.kind, 'PUBLISHED',
  seed.title_kk, seed.title_ru, seed.title_en,
  seed.summary_kk, seed.summary_ru, seed.summary_en,
  seed.organizer, seed.city, seed.format, seed.starts_at, seed.ends_at, seed.registration_deadline,
  seed.registration_url, seed.source_url, seed.tags, now()
from (values
  (
    'COURSE',
    'QazCoders — тегін IT және AI курсы',
    'QazCoders — бесплатный курс по IT и ИИ',
    'QazCoders — free IT and AI course',
    'Қазақстан тұрғындарына арналған онлайн бағдарлама. IT және жасанды интеллект негіздерін тегін үйренуге болады; қабылдау шарттары мен өтінім мерзімін ресми беттен тексеріңіз.',
    'Бесплатная онлайн-программа для жителей Казахстана: основы IT и искусственного интеллекта. Условия и сроки подачи заявки смотрите на официальной странице.',
    'A free online program for Kazakhstan residents covering IT and AI fundamentals. Check the official page for current eligibility and application details.',
    'Astana Hub', null, 'ONLINE', null::timestamptz, null::timestamptz, null::timestamptz,
    'https://astanahub.com/ru/l/qazcoders', 'https://astanahub.com/ru/l/qazcoders', array['тегін','IT','AI']::text[]
  ),
  (
    'HACKATHON',
    'Infomatrix Asia 2027 — халықаралық IT байқауы',
    'Infomatrix Asia 2027 — международный IT-конкурс',
    'Infomatrix Asia 2027 — international IT competition',
    'Астанада өтетін халықаралық IT жобалар байқауы. Финал 2027 жылғы 25–27 наурызға жоспарланған; Қазақстан командалары үшін тіркелу мерзімі — 31 қаңтар. Ережелер мен тіркелуді ресми сайттан қараңыз.',
    'Международный конкурс IT-проектов в Астане. Финал запланирован на 25–27 марта 2027 года; срок регистрации команд из Казахстана — 31 января. Проверьте правила и регистрацию на официальном сайте.',
    'An international IT project competition in Astana. The final is scheduled for March 25–27, 2027; the registration deadline for Kazakhstan teams is January 31. Check the official site for rules and registration.',
    'Infomatrix Asia', 'Астана', 'OFFLINE', '2027-03-25 00:00:00+05', '2027-03-27 23:59:00+05', '2027-01-31 23:59:00+05',
    'https://infomatrix.asia/', 'https://infomatrix.asia/', array['байқау','жоба','Астана']::text[]
  ),
  (
    'INTERNSHIP',
    'Andersen — IT тағылымдамасы',
    'Andersen — стажировка в IT',
    'Andersen — IT traineeship',
    'Қазақстаннан үміткерлерге арналған IT тағылымдамасы. Бағыттар арасында бағдарламалау, тестілеу, талдау, дизайн және DevOps бар. Ұзақтығы мен ашық орындарды ресми беттен тексеріңіз.',
    'IT-стажировка для кандидатов из Казахстана. Среди направлений — разработка, тестирование, аналитика, дизайн и DevOps. Длительность и доступные места уточняйте на официальной странице.',
    'An IT traineeship open to applicants in Kazakhstan, with tracks including software engineering, QA, analysis, design, and DevOps. Check the official page for duration and current openings.',
    'Andersen', 'Алматы', 'HYBRID', null::timestamptz, null::timestamptz, null::timestamptz,
    'https://people-andersenlab.com/en/trainee', 'https://people-andersenlab.com/en/trainee', array['тағылымдама','тәжірибе']::text[]
  )
) as seed(
  kind, title_kk, title_ru, title_en, summary_kk, summary_ru, summary_en,
  organizer, city, format, starts_at, ends_at, registration_deadline,
  registration_url, source_url, tags
)
where not exists (
  select 1 from public.it_opportunities existing
  where existing.registration_url = seed.registration_url
);

notify pgrst, 'reload schema';
