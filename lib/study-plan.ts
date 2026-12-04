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
      return {
        topic,
        label: guide?.label ?? topic,
        percent,
        attempts: value.attempts,
        state: percent < 50 ? "focus" : percent < 75 ? "practice" : "strong",
        steps: guide?.steps ?? fallbackSteps,
      };
    })
    .sort((a, b) => a.percent - b.percent || a.topic.localeCompare(b.topic));
}