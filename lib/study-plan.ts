export type TestResult = { topic: string; score: number; total: number; date: string };
export type StudyStep = { title: string; description: string };
export type StudyTopic = {
  topic: string;
  label: string;
  percent: number;
  attempts: number;
  state: "focus" | "practice" | "strong";
  steps: StudyStep[];
};

export type CareerDirection = { title: string; reason: string; project: string };

export function suggestCareerDirection(results: TestResult[]): CareerDirection {
  const averages = new Map<string, number>();
  for (const topic of ["html", "css", "javascript", "java", "python", "sql"]) {
    const attempts = results.filter((result) => result.topic.toLowerCase() === topic && result.total > 0);
    if (attempts.length) {
      const score = attempts.reduce((sum, result) => sum + Math.max(0, Math.min(result.score, result.total)), 0);
      const total = attempts.reduce((sum, result) => sum + result.total, 0);
      averages.set(topic, Math.round((score / total) * 100));
    }
  }
  const mean = (topics: string[]) => {
    const values = topics.map((topic) => averages.get(topic)).filter((value): value is number => value !== undefined);
    return values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : -1;
  };
  const frontend = mean(["html", "css", "javascript"]);
  const backend = mean(["java", "python", "sql"]);
  if (frontend < 0 && backend < 0) return {
    title: "Бағытыңызды байқап көріңіз|Попробуйте разные направления|Explore a few paths",
    reason: "Бағыт ұсыну үшін HTML, CSS немесе JavaScript, Python, Java, SQL тесттерінің бірін тапсырыңыз.|Пройдите тест по HTML, CSS или JavaScript, Python, Java либо SQL, чтобы подобрать направление.|Take an HTML, CSS, or JavaScript, Python, Java, or SQL test to get a direction suggestion.",
    project: "Алдымен HTML/CSS бойынша шағын бет жасап көріңіз, кейін Python немесе JavaScript тестін тапсырыңыз.|Сначала создайте небольшую страницу на HTML/CSS, затем пройдите тест по Python или JavaScript.|Build a small HTML/CSS page, then try a Python or JavaScript test.",
  };
  if (frontend >= backend) return {
    title: "Frontend әзірлеу|Frontend-разработка|Frontend development",
    reason: "HTML, CSS және JavaScript нәтижелеріңіз бұл бағытқа бастапқы қызығушылықты көрсетеді. Бұл — ұсыныс, мамандықты түпкілікті таңдау емес.|Результаты по HTML, CSS и JavaScript показывают начальный интерес к этому направлению. Это подсказка, а не окончательный выбор профессии.|Your HTML, CSS, and JavaScript results suggest an initial fit. Treat this as a lead to explore, not a final career decision.",
    project: "Портфолиоға бір адаптивті жеке парақша жасап, телефон мен компьютерде тексеріңіз.|Сделайте адаптивную страницу-портфолио и проверьте её на телефоне и компьютере.|Build one responsive portfolio page and check it on phone and desktop.",
  };
  return {
    title: "Backend және деректер|Backend и работа с данными|Backend and data",
    reason: "Python, Java немесе SQL нәтижелеріңіз серверлік логика мен деректер бағытын байқап көруге негіз береді. Бұл — бастапқы бағдар.|Результаты по Python, Java или SQL — повод попробовать серверную логику и работу с данными. Это начальный ориентир.|Your Python, Java, or SQL results make backend or data work worth exploring. This is an initial guide.",
    project: "Қарапайым тапсырмалар тізімі жасап, деректерін SQL кестесіне сақтап көріңіз.|Создайте простой список задач и попробуйте сохранять его в таблицу SQL.|Build a simple task list and try storing its data in an SQL table.",
  };
}

const guides: Record<string, { label: string; steps: StudyStep[] }> = {
  html: {
    label: "HTML|HTML|HTML",
    steps: [
      { title: "Семантикалық тегтер мен бет құрылымын қайталаңыз|Повторите семантические теги и структуру страницы|Review semantic tags and page structure", description: "header, nav, main, section және footer тегтерін қай кезде қолданатыныңызды қараңыз.|Разберите, когда использовать header, nav, main, section и footer.|Review when to use header, nav, main, section, and footer." },
      { title: "Форма мен қолжетімділікті үйреніңіз|Изучите формы и доступность|Study forms and accessibility", description: "label, input, alt және міндетті өрістерді дұрыс байланыстырып көріңіз.|Потренируйтесь связывать label, input, alt и обязательные поля.|Practice connecting labels, inputs, alt text, and required fields." },
      { title: "Шағын бет құрастырыңыз|Соберите небольшую страницу|Build a small page", description: "Мәтін, сурет, навигация және форма бар бір бет жасаңыз.|Сделайте страницу с текстом, изображением, навигацией и формой.|Create a page with text, an image, navigation, and a form." },
    ],
  },
  css: {
    label: "CSS|CSS|CSS",
    steps: [
      { title: "Box model мен селекторларды бекітіңіз|Закрепите box model и селекторы|Review the box model and selectors", description: "margin, padding, border және селектор басымдығын жаттықтырыңыз.|Потренируйте margin, padding, border и приоритет селекторов.|Practice margin, padding, border, and selector specificity." },
      { title: "Flexbox, Grid және responsive үлгілерін қайталаңыз|Повторите Flexbox, Grid и responsive-макеты|Review Flexbox, Grid, and responsive layouts", description: "Әр макетке қай тәсіл тиімді екенін бірнеше мысалда салыстырыңыз.|Сравните на примерах, где удобнее Flexbox, а где Grid.|Compare when Flexbox or Grid is the better fit." },
      { title: "Адаптивті карточкалар жасаңыз|Сверстайте адаптивные карточки|Build responsive cards", description: "Телефон мен компьютерде дұрыс көрінетін карточкалар торын құрастырыңыз.|Соберите сетку карточек, которая хорошо выглядит на телефоне и компьютере.|Build a card grid that works on phones and desktop." },
    ],
  },
  javascript: {
    label: "JavaScript|JavaScript|JavaScript",
    steps: [
      { title: "Типтер, шарттар және массивтерді қайталаңыз|Повторите типы, условия и массивы|Review types, conditions, and arrays", description: "Кішкентай есептерді map, filter және қарапайым циклдермен шығарыңыз.|Решите небольшие задачи с map, filter и обычными циклами.|Solve small exercises with map, filter, and basic loops." },
      { title: "Функциялар мен оқиғаларды жаттықтырыңыз|Потренируйте функции и события|Practice functions and events", description: "Форманы тексеретін және батырма басуын өңдейтін функция жазыңыз.|Напишите функцию проверки формы и обработчик нажатия кнопки.|Write a form validator and a button click handler." },
      { title: "Асинхронды кодқа кіріспе жасаңыз|Разберите асинхронный код|Practice asynchronous code", description: "Promise және async/await көмегімен дерек жүктеуді модельдеңіз.|Смоделируйте загрузку данных с Promise и async/await.|Model a data request with Promise and async/await." },
    ],
  },
  java: {
    label: "Java|Java|Java",
    steps: [
      { title: "Типтер, айнымалылар және шарттарды қайталаңыз|Повторите типы, переменные и условия|Review types, variables, and conditions", description: "Примитив типтер мен String айырмасын қолданып есептер шығарыңыз.|Решите задачи, используя примитивы и String.|Solve exercises using primitive types and String." },
      { title: "Класс пен объект құруды жаттықтырыңыз|Потренируйте классы и объекты|Practice classes and objects", description: "Өрістері, конструкторы және әдістері бар қарапайым класс жазыңыз.|Создайте простой класс с полями, конструктором и методами.|Write a simple class with fields, a constructor, and methods." },
      { title: "Коллекциялар мен қателерді өңдеңіз|Изучите коллекции и обработку ошибок|Practice collections and error handling", description: "List қолданып, дұрыс емес енгізуді try/catch арқылы өңдеңіз.|Используйте List и обработайте неверный ввод через try/catch.|Use List and handle invalid input with try/catch." },
    ],
  },
  python: {
    label: "Python|Python|Python",
    steps: [
      { title: "Айнымалы, тип және шартпен жұмыс істеңіз|Поработайте с переменными, типами и условиями|Practice variables, types, and conditions", description: "20 минут: сан мен мәтін қабылдайтын бағдарлама жазып, бос мән мен қате енгізуді өңдеңіз.|20 минут: напишите программу с вводом числа и текста, обработайте пустой и неверный ввод.|20 min: write a program that accepts a number and text, then handles empty and invalid input." },
      { title: "Цикл мен функцияны қолданыңыз|Используйте цикл и функцию|Use a loop and a function", description: "30 минут: тізімдегі бағалардың орташа мәнін есептейтін функция құрып, үш мысалмен тексеріңіз.|30 минут: создайте функцию среднего балла списка и проверьте её на трёх примерах.|30 min: write a function that averages a list of scores and check it with three examples." },
      { title: "Шағын консольдік жоба жасаңыз|Сделайте небольшой консольный проект|Build a small console project", description: "45 минут: шығындарды енгізіп, тізімдеп, жалпы сомасын көрсететін бағдарлама жасаңыз.|45 минут: сделайте программу для добавления расходов, просмотра списка и подсчёта суммы.|45 min: build a program to add expenses, list them, and show the total." },
    ],
  },
  sql: {
    label: "SQL|SQL|SQL",
    steps: [
      { title: "Кесте мен сұраныс құрылымын түсініңіз|Разберитесь в таблицах и запросах|Understand tables and queries", description: "20 минут: users және vacancies кестелерін бағандарымен қағазға сызып, әр жол нені білдіретінін жазыңыз.|20 минут: набросайте таблицы users и vacancies и подпишите, что означает каждая строка.|20 min: sketch users and vacancies tables and write what each row represents." },
      { title: "SELECT, WHERE және ORDER BY жазыңыз|Потренируйте SELECT, WHERE и ORDER BY|Practice SELECT, WHERE, and ORDER BY", description: "30 минут: ашық вакансияларды таңдап, қала бойынша сүзгілеп, күн бойынша сұрыптайтын үш сұраныс жазыңыз.|30 минут: напишите запросы для выбора открытых вакансий, фильтрации по городу и сортировки по дате.|30 min: write queries to select open jobs, filter by city, and sort by date." },
      { title: "Кестелерді байланыстырып көріңіз|Свяжите таблицы|Join related tables", description: "45 минут: JOIN қолданып, әр вакансиямен жұмыс берушінің атауын көрсетіңіз; нәтижені тексеріңіз.|45 минут: через JOIN выведите название работодателя для каждой вакансии и проверьте результат.|45 min: use JOIN to show each vacancy with its employer name and verify the result." },
    ],
  },
  git: {
    label: "Git|Git|Git",
    steps: [
      { title: "Өзгерістер тарихын оқыңыз|Изучите историю изменений|Read project history", description: "15 минут: git status және git log қолданып, жұмыс ағашы мен коммиттер тізімін түсіндіріңіз.|15 минут: выполните git status и git log и объясните состояние файлов и список коммитов.|15 min: run git status and git log, then explain the working tree and commit list." },
      { title: "Бөлек тармақта өзгеріс жасаңыз|Внесите изменение в отдельной ветке|Make a change on a branch", description: "20 минут: жаңа branch ашып, бір шағын түзету жасап, оны жеке коммитке сақтаңыз.|20 минут: создайте ветку, внесите небольшое изменение и сохраните отдельным коммитом.|20 min: create a branch, make a small change, and save it in its own commit." },
      { title: "Өзгерісті біріктіруге дайындаңыз|Подготовьте изменение к объединению|Prepare a change for review", description: "30 минут: тармақты remote-қа push жасап, өзгерістің не үшін керек екенін сипаттайтын pull request ашыңыз.|30 минут: отправьте ветку в remote и откройте pull request с описанием цели изменения.|30 min: push the branch and open a pull request explaining the change." },
    ],
  },
};

const fallbackSteps: StudyStep[] = [
  { title: "Қате кеткен сұрақтарды қайта қараңыз|Разберите вопросы с ошибками|Review the questions you missed", description: "Тесттегі әр қате жауапқа дұрыс шешімді тауып, себебін қысқаша жазыңыз.|Для каждого неверного ответа найдите решение и кратко запишите причину.|For each missed answer, find the right solution and note why." },
  { title: "Негізгі ұғымдарды қайталаңыз|Повторите основные понятия|Review the core concepts", description: "Тақырып бойынша қысқаша конспект жасап, мысалмен бекітіңіз.|Сделайте короткий конспект по теме и закрепите его примером.|Make a short topic summary and reinforce it with an example." },
  { title: "Шағын тәжірибелік тапсырма орындаңыз|Выполните небольшое практическое задание|Complete a small practical exercise", description: "Үйренгеніңізді қолданатын шағын тапсырма жасап, тестті қайта тапсырыңыз.|Сделайте небольшую задачу на применение знаний, затем пройдите тест снова.|Build something small with what you learned, then retake the test." },
];

export function buildStudyPlan(results: TestResult[]): StudyTopic[] {
  const totals = new Map<string, { score: number; total: number; attempts: number }>();
  for (const result of results) {
    if (!result.topic || !Number.isFinite(result.score) || !Number.isFinite(result.total) || result.total <= 0) continue;
    const current = totals.get(result.topic) ?? { score: 0, total: 0, attempts: 0 };
    current.score += Math.max(0, Math.min(result.score, result.total));
    current.total += result.total;
    current.attempts += 1;
    totals.set(result.topic, current);
  }

  return [...totals.entries()]
    .map(([topic, value]) => {
      const percent = Math.round((value.score / value.total) * 100);
      const guide = guides[topic.toLowerCase()];
      const state: StudyTopic["state"] = percent < 50 ? "focus" : percent < 75 ? "practice" : "strong";
      return {
        topic,
        label: guide?.label ?? topic,
        percent,
        attempts: value.attempts,
        state,
        steps: guide?.steps ?? fallbackSteps,
      };
    })
    .sort((a, b) => a.percent - b.percent || a.topic.localeCompare(b.topic));
}
