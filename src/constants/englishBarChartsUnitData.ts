import type { InteractiveWorksheetContent, TestItem } from '../types';

export const BAR_CHARTS_PDF_URL =
  '/assets/aistudio/Bar_Charts_-_Describing_and_analysing_statistics_9d47faaa.pdf';

export const BAR_CHARTS_WORKSHEET_DATA: InteractiveWorksheetContent = {
  worksheetCode: 'Arbeitsblatt · Englisch',
  pdfUrl: BAR_CHARTS_PDF_URL,
  heroImageUrl: '/assets/worksheets/bar-charts/page-1.png',
  heroImageAlt: 'Bar Charts – Describing and analysing statistics (Seite 1)',
  sourceCredit: '© 2021 Carl Ed. Schünemann KG · Alle Rechte vorbehalten (Original-PDF 1:1)',
  pages: [
    {
      pageNumber: 1,
      printPageNumber: 4,
      title: 'BAR CHARTS · Fact File & Guidelines',
      subtitle: 'Aufbau, Vokabeln & Leitfragen für Balken-/Säulendiagramme',
      sectionTag: 'Grundlagen (S. 4)',
      imageUrl: '/assets/worksheets/bar-charts/page-1.png',
      aspectRatio: 1488 / 2105,
      hasExercises: false,
    },
    {
      pageNumber: 2,
      printPageNumber: 5,
      title: 'BAR CHART 1 (Guided) · Fourth of July Foods',
      subtitle: "America's Favourite Fourth of July Foods (US / Culture / Food / Business)",
      sectionTag: 'Bar Chart 1 · Grafik (S. 5)',
      imageUrl: '/assets/worksheets/bar-charts/page-2.png',
      aspectRatio: 1488 / 2105,
      hasExercises: false,
    },
    {
      pageNumber: 3,
      printPageNumber: 6,
      title: 'Bar Chart 1 · Step 1: Basic information',
      subtitle: 'Exercise 1 (a–f) & Exercise 2 (Keywords + complete sentences)',
      sectionTag: 'Bar Chart 1 · Step 1 (S. 6)',
      imageUrl: '/assets/worksheets/bar-charts/page-3.png',
      aspectRatio: 1488 / 2105,
      hasExercises: true,
    },
    {
      pageNumber: 4,
      printPageNumber: 7,
      title: 'Bar Chart 1 · Step 2 & Step 3: Description & Opinion',
      subtitle: 'Exercises 3, 4, 5 & Step 3 Evaluation: Your opinion',
      sectionTag: 'Bar Chart 1 · Step 2–3 (S. 7)',
      imageUrl: '/assets/worksheets/bar-charts/page-4.png',
      aspectRatio: 1488 / 2105,
      hasExercises: true,
    },
    {
      pageNumber: 5,
      printPageNumber: 8,
      title: "BAR CHART 2 (Semi-guided) · Housework Gender Roles",
      subtitle: "The UK's Housework Gender Roles (UK / Gender roles · YouGov)",
      sectionTag: 'Bar Chart 2 · Grafik (S. 8)',
      imageUrl: '/assets/worksheets/bar-charts/page-5.png',
      aspectRatio: 1488 / 2105,
      hasExercises: false,
    },
    {
      pageNumber: 6,
      printPageNumber: 9,
      title: 'Bar Chart 2 · Step 1: Basic information',
      subtitle: 'Exercises 1, 2 (axes sentences) & 3 (put parts in order)',
      sectionTag: 'Bar Chart 2 · Step 1 (S. 9)',
      imageUrl: '/assets/worksheets/bar-charts/page-6.png',
      aspectRatio: 1488 / 2105,
      hasExercises: true,
    },
    {
      pageNumber: 7,
      printPageNumber: 10,
      title: 'Bar Chart 2 · Step 2 & Step 3: Description & Opinion',
      subtitle: 'Exercise 4 (table 1–7) & Step 3 Evaluation: Your opinion',
      sectionTag: 'Bar Chart 2 · Step 2–3 (S. 10)',
      imageUrl: '/assets/worksheets/bar-charts/page-7.png',
      aspectRatio: 1488 / 2105,
      hasExercises: true,
    },
    {
      pageNumber: 8,
      printPageNumber: 11,
      title: 'BAR CHART 3 (Your turn) · American Teens & TikTok',
      subtitle: '7 in 10 American Teens Use TikTok · Describe and analyse on a separate sheet',
      sectionTag: 'Bar Chart 3 · Your turn (S. 11)',
      imageUrl: '/assets/worksheets/bar-charts/page-8.png',
      aspectRatio: 1488 / 2105,
      hasExercises: true,
    },
  ],
  separateSheetPrompt:
    'Describe and analyse the chart ("7 in 10 American Teens Use TikTok"). Use a separate sheet of paper.',
  separateSheetTip:
    'For your evaluation, think about how this chart compares with your own use of social media.',
  separateSheetSampleAnswer: `Step 1 – Basic information:
The title of this bar chart is "7 in 10 American Teens Use TikTok" (% of U.S. teens who use the following social media platforms at least once a month). The source is Piper Sandler, based on a survey of 9,800 U.S. teens with an average age of 15.8 years conducted in Q3 2020. It is a simple horizontal bar chart. The vertical axis (Y-axis) shows seven different social media platforms, and the horizontal axis (X-axis) shows the percentage of U.S. teens. Each bar shows the percentage of surveyed U.S. teens who use that platform at least once a month.

Step 2 – Description and analysis:
Instagram has the highest percentage with 84%, closely followed by Snapchat with 80% and TikTok in third place with 69% (around 7 in 10 teens). There is a clear gap to Twitter (39%), Pinterest (32%) and Facebook (28%), while LinkedIn has by far the lowest figure at just 3%. The percentages add up to more than 100% because teens can use several platforms per month. Visual/short-video platforms (Instagram, Snapchat, TikTok) clearly dominate among U.S. teenagers, whereas traditional networks like Facebook or career networks like LinkedIn are much less popular in this age group.

Step 3 – Evaluation (Your opinion):
Compared with my own social media use, the high numbers for Instagram, Snapchat and TikTok are not surprising because most students my age use them every day to watch short clips or message friends. However, I was slightly surprised that Facebook is still at 28%, since hardly anyone in my class uses it actively, whereas LinkedIn at 3% makes sense for 15- to 16-year-olds.`,
};

export interface Bc1Ex1Item {
  id: string;
  letter: string;
  question: string;
  prefix?: string;
  accepted: string[];
  sample: string;
}

export const BC1_EX1_ITEMS: Bc1Ex1Item[] = [
  {
    id: 'bc1-ex1-a',
    letter: 'a)',
    question: 'What is the title of the bar chart?',
    accepted: ["America's Favorite Fourth Of July Foods", "America's Favourite Fourth Of July Foods"],
    sample: "America's Favorite Fourth Of July Foods (Food sales in the two weeks around Independence Day)",
  },
  {
    id: 'bc1-ex1-b',
    letter: 'b)',
    question: 'What is the source of the information in the bar chart?',
    accepted: ['Nielsen', 'Statista'],
    sample: 'Nielsen (published by Statista)',
  },
  {
    id: 'bc1-ex1-c',
    letter: 'c)',
    question: 'What type of bar chart is it?',
    accepted: ['simple', 'horizontal'],
    sample: 'a simple (horizontal) bar chart',
  },
  {
    id: 'bc1-ex1-d',
    letter: 'd)',
    question: 'What does the vertical axis show?',
    prefix: 'Ten different',
    accepted: ['foods', 'types of food', 'food items'],
    sample: 'Ten different foods (beef, chicken, pork, berries, etc.)',
  },
  {
    id: 'bc1-ex1-e',
    letter: 'e)',
    question: 'What does the horizontal axis show? (Include the units.)',
    prefix: 'Millions of',
    accepted: ['dollars', 'US dollars', '$'],
    sample: 'Millions of (US) dollars ($)',
  },
  {
    id: 'bc1-ex1-f',
    letter: 'f)',
    question: 'What does each bar show?',
    accepted: ['July 9', '2016', 'food', 'million'],
    sample: 'Food sales in million dollars for the two weeks ending July 9, 2016.',
  },
];

export const BC1_EX2_KEYWORD_POOL = [
  'axis',
  'bar',
  'horizontal',
  'source',
  'title',
  'bar chart',
] as const;

export interface Bc1Ex2Item {
  id: string;
  letter: string;
  beforeKeyword: string;
  correctKeyword: string;
  betweenText: string;
  afterSentenceSample: string;
  acceptedRest: string[];
}

export const BC1_EX2_ITEMS: Bc1Ex2Item[] = [
  {
    id: 'bc1-ex2-a',
    letter: 'a)',
    beforeKeyword: 'The',
    correctKeyword: 'title',
    betweenText: 'of this bar chart is',
    afterSentenceSample: '"America\'s Favorite Fourth Of July Foods".',
    acceptedRest: ["America's Favorite Fourth Of July Foods", "America's Favourite Fourth Of July Foods"],
  },
  {
    id: 'bc1-ex2-b',
    letter: 'b)',
    beforeKeyword: 'The',
    correctKeyword: 'source',
    betweenText: 'of the information in the bar chart is',
    afterSentenceSample: 'Nielsen / Statista.',
    acceptedRest: ['Nielsen', 'Statista'],
  },
  {
    id: 'bc1-ex2-c',
    letter: 'c)',
    beforeKeyword: 'It is a',
    correctKeyword: 'bar chart',
    betweenText: '(simple horizontal) type of',
    afterSentenceSample: 'simple horizontal bar chart.',
    acceptedRest: ['simple', 'horizontal', 'bar chart'],
  },
  {
    id: 'bc1-ex2-d',
    letter: 'd)',
    beforeKeyword: 'The vertical',
    correctKeyword: 'axis',
    betweenText: 'shows',
    afterSentenceSample: 'ten different foods.',
    acceptedRest: ['ten different foods', 'foods'],
  },
  {
    id: 'bc1-ex2-e',
    letter: 'e)',
    beforeKeyword: 'The',
    correctKeyword: 'horizontal',
    betweenText: 'axis shows',
    afterSentenceSample: 'millions of (US) dollars in food sales.',
    acceptedRest: ['millions of dollars', 'dollars', 'sales'],
  },
  {
    id: 'bc1-ex2-f',
    letter: 'f)',
    beforeKeyword: 'Each',
    correctKeyword: 'bar',
    betweenText: 'shows',
    afterSentenceSample: 'food sales in million dollars for the two weeks ending July 9, 2016.',
    acceptedRest: ['sales', '2016', 'July 9'],
  },
];

export const BC1_EX4_OPTIONS = [
  'Beef tastes better than tomatoes.',
  'Americans spend more money on meat than on fruits and vegetables.',
  'Americans eat more meat than fruits and vegetables.',
  'Vegetarians do not celebrate the Fourth of July.',
] as const;

export const BC1_EX4_CORRECT_INDEX = 1;

export interface Bc2Ex4Row {
  number: number;
  options: [string, string, string];
  correct: string;
}

export const BC2_EX4_TABLE: Bc2Ex4Row[] = [
  { number: 1, options: ['greater', 'better', 'tinier'], correct: 'greater' },
  { number: 2, options: ['about', 'more than', 'between'], correct: 'between' },
  { number: 3, options: ['percentage', 'amount', 'number'], correct: 'percentage' },
  { number: 4, options: ['at least', 'just', 'around'], correct: 'just' },
  { number: 5, options: ['While', 'Whether', 'Either'], correct: 'While' },
  { number: 6, options: ['survey', 'day', 'house'], correct: 'house' },
  { number: 7, options: ['gardening', 'oven cleaning', 'washing up'], correct: 'gardening' },
];

export const BC2_EX3_CHIPS: { id: string; text: string }[] = [
  { id: 'bc2-ord-5', text: 'are orange.' },
  { id: 'bc2-ord-7', text: 'the percentage of women/men' },
  { id: 'bc2-ord-4', text: 'the bars for men' },
  { id: 'bc2-ord-2', text: 'are yellow' },
  { id: 'bc2-ord-6', text: 'Each bar shows' },
  { id: 'bc2-ord-3', text: 'and' },
  { id: 'bc2-ord-8', text: 'who do that task solely.' },
  { id: 'bc2-ord-1', text: '(1) The bars for women' },
];

export interface WorksheetPageSolutionOverlay {
  x: number;
  y: number;
  maxW?: number;
  variant?: 'line' | 'circle' | 'block';
  text: string;
}

export interface WorksheetPageSolution {
  pageNumber: number;
  summaryTitle: string;
  overlays: WorksheetPageSolutionOverlay[];
  summaryLines: string[];
}

export const WORKSHEET_PAGE_SOLUTIONS: Record<number, WorksheetPageSolution> = {
  3: {
    pageNumber: 3,
    summaryTitle: 'Ausführliche Musterlösung · Seite 3 (Bar Chart 1 · Step 1: Basic information)',
    overlays: [
      // Exercise 1 (a-f) anchored directly on top of the exact dotted baselines
      { x: 0.422, y: 0.224, maxW: 0.42, text: "America's Favorite Fourth Of July Foods" },
      { x: 0.546, y: 0.249, maxW: 0.30, text: 'Nielsen (published by Statista)' },
      { x: 0.390, y: 0.273, maxW: 0.45, text: 'a simple horizontal bar chart' },
      { x: 0.530, y: 0.296, maxW: 0.31, text: 'foods (from beef to tomatoes)' },
      { x: 0.302, y: 0.345, maxW: 0.17, text: '(US) dollars ($)' },
      { x: 0.392, y: 0.367, maxW: 0.13, text: 'food' },
      { x: 0.592, y: 0.367, maxW: 0.13, text: 'million' },
      { x: 0.354, y: 0.393, maxW: 0.28, text: 'July 9, 2016' },
      // Exercise 2 (a-f): grey keyword boxes + exact dotted sentence completions
      { x: 0.258, y: 0.506, maxW: 0.072, text: 'title' },
      { x: 0.444, y: 0.507, maxW: 0.40, text: '"America\'s Favorite Fourth Of July Foods"' },
      { x: 0.212, y: 0.536, maxW: 0.62, text: '(Food sales in the two weeks around Independence Day).' },
      { x: 0.260, y: 0.578, maxW: 0.074, text: 'source' },
      { x: 0.552, y: 0.579, maxW: 0.29, text: 'Nielsen / Statista.' },
      { x: 0.270, y: 0.620, maxW: 0.25, text: 'simple horizontal' },
      { x: 0.576, y: 0.620, maxW: 0.095, text: 'bar chart' },
      { x: 0.304, y: 0.665, maxW: 0.075, text: 'axis' },
      { x: 0.438, y: 0.665, maxW: 0.41, text: 'ten different foods (beef, chicken, pork, ...).' },
      { x: 0.256, y: 0.736, maxW: 0.095, text: 'horizontal' },
      { x: 0.415, y: 0.736, maxW: 0.43, text: 'food sales in millions of US dollars ($).' },
      { x: 0.265, y: 0.780, maxW: 0.076, text: 'bar' },
      { x: 0.392, y: 0.780, maxW: 0.45, text: 'food sales in million dollars for the' },
      { x: 0.212, y: 0.808, maxW: 0.22, text: 'two weeks ending July 9, 2016.' },
    ],
    summaryLines: [
      '1a) Title: "America\'s Favorite Fourth Of July Foods" (Untertitel: "Food sales in the two weeks around Independence Day"). Hinweis: US-Schreibweise "Favorite" wird im britischen Englisch zu "Favourite".',
      '1b) Source: Nielsen (veröffentlicht über Statista, "@StatistaCharts").',
      '1c) Type of bar chart: It is a simple horizontal bar chart (einzelne waagerechte Balken pro Kategorie).',
      '1d) Vertical axis (Y-axis): Ten different foods / types of food (Beef, Chicken, Pork, Berries, Processed Lunch Meat, Bacon, Cherries, Dinner Sausages, Franks, Tomatoes).',
      '1e) Horizontal axis (X-axis): Millions of (US) dollars ($m) — zeigt die Verkaufszahlen in Millionen US-Dollar.',
      '1f) Each bar shows: Food sales in million dollars for the two weeks ending July 9, 2016.',
      '2a) The [title] of this bar chart is "America\'s Favorite Fourth Of July Foods" (Food sales in the two weeks around Independence Day).',
      '2b) The [source] of the information in the bar chart is Nielsen (published by Statista).',
      '2c) It is a simple horizontal type of [bar chart].',
      '2d) The vertical [axis] shows ten different foods (from beef to tomatoes).',
      '2e) The [horizontal] axis shows food sales in millions of US dollars.',
      '2f) Each [bar] shows food sales in million dollars for the two weeks ending July 9, 2016.',
    ],
  },
  4: {
    pageNumber: 4,
    summaryTitle: 'Ausführliche Musterlösung · Seite 4 (Bar Chart 1 · Step 2 & Step 3)',
    overlays: [
      // Exercise 3 exact gaps
      { x: 0.436, y: 0.205, maxW: 0.068, text: '803.9' },
      { x: 0.556, y: 0.231, maxW: 0.068, text: '114.7' },
      { x: 0.358, y: 0.254, maxW: 0.06, text: '10' },
      { x: 0.505, y: 0.254, maxW: 0.11, text: '7 (seven)' },
      // Exercise 4 circle #2
      { x: 0.175, y: 0.328, variant: 'circle', text: '✓' },
      // Exercise 5 (starting cleanly right after the given cursive first letters)
      { x: 0.436, y: 0.427, maxW: 0.16, text: 'ourth of July' },
      { x: 0.274, y: 0.450, maxW: 0.15, text: 'ruit' },
      { x: 0.478, y: 0.450, maxW: 0.15, text: 'egetables' },
      { x: 0.398, y: 0.474, maxW: 0.11, text: 'eat' },
      { x: 0.587, y: 0.474, maxW: 0.14, text: 'ensive' },
      // Step 3 blank area below question (y=0.618..0.86, zero text underneath)
      {
        x: 0.174,
        y: 0.618,
        maxW: 0.68,
        variant: 'block',
        text: `Step 3 – Evaluation (Beispielantwort):\nIt is especially surprising that beef alone generated $803.9 million in sales — more than twice as much as chicken ($371.0m) and almost seven times as much as tomatoes ($114.7m). Moreover, seven out of the ten top-selling foods are types of meat (beef, chicken, pork, processed lunch meat, bacon, dinner sausages, and franks), while only three items are fruit or vegetables (berries, cherries, and tomatoes). However, this does not automatically prove that Americans eat more meat by weight, because meat is much more expensive per pound than tomatoes or fruit.`,
      },
    ],
    summaryLines: [
      '3) Complete text: The data shows that beef had the highest ($803.9m) amount in sales. It sold more than twice as much as chicken ($371.0m), which is the next food on the list. Americans paid less ($114.7m) for tomatoes than any other food on the list. Of the 10 foods, 7 are types of meat (beef, chicken, pork, processed lunch meat, bacon, dinner sausages, franks).',
      '4) Richtige Antwort: "Americans spend more money on meat than on fruits and vegetables." — Begründung: Die Balken zeigen Umsätze in Dollar ($m), nicht die gegessene Menge in Kilogramm. Über Geschmack ("tastes better") oder Vegetarier sagt das Diagramm nichts aus.',
      '5) Complete text: Americans obviously eat a lot of meat on the Fourth of July. However, meat is usually more expensive than fruit and vegetables. It is possible that Americans just spend more money on expensive meat than on inexpensive fruit and vegetables.',
      'Step 3 (Evaluation – ausführlich): First, it is striking how dominant meat is in Independence Day food sales: 7 of the 10 listed items are meat products, and beef ($803.9m) alone accounts for more than chicken ($371.0m) and pork ($217.5m) combined. Second, comparing money spent vs. actual food quantity is essential — since steak or sausages cost far more per kilo than tomatoes ($114.7m), the chart mainly reflects spending habits around traditional Fourth of July barbecues rather than exact nutritional intake.',
    ],
  },
  6: {
    pageNumber: 6,
    summaryTitle: 'Ausführliche Musterlösung · Seite 6 (Bar Chart 2 · Step 1)',
    overlays: [
      // Exercise 1 exact dotted lines
      { x: 0.374, y: 0.206, maxW: 0.43, text: '"The UK\'s housework gender roles"' },
      {
        x: 0.178,
        y: 0.228,
        maxW: 0.62,
        text: '(Housework tasks most often solely done by men or by women in UK households).',
      },
      { x: 0.245, y: 0.276, maxW: 0.15, text: 'simple' },
      { x: 0.652, y: 0.276, maxW: 0.15, text: 'Statista' },
      { x: 0.180, y: 0.299, maxW: 0.165, text: 'YouGov' },
      { x: 0.455, y: 0.299, maxW: 0.34, text: '1,314 UK adults living with a partner' },
      { x: 0.180, y: 0.322, maxW: 0.145, text: '14–15 Nov 2019' },
      { x: 0.352, y: 0.322, maxW: 0.45, text: 'housework tasks solely done by women or men.' },
      // Exercise 2 exact dotted lines
      { x: 0.178, y: 0.415, maxW: 0.62, text: 'The vertical axis of each chart shows five different housework tasks' },
      { x: 0.178, y: 0.439, maxW: 0.62, text: '(separate top-5 tasks for women and for men in UK households).' },
      { x: 0.178, y: 0.498, maxW: 0.62, text: 'The horizontal axis of each chart shows the percentage of men and women' },
      { x: 0.178, y: 0.521, maxW: 0.62, text: 'who solely do each housework task.' },
      // Exercise 3 circle numbers (centered inside circles at x=0.185)
      { x: 0.176, y: 0.577, variant: 'circle', text: '5' },
      { x: 0.176, y: 0.597, variant: 'circle', text: '7' },
      { x: 0.176, y: 0.616, variant: 'circle', text: '4' },
      { x: 0.176, y: 0.635, variant: 'circle', text: '2' },
      { x: 0.176, y: 0.655, variant: 'circle', text: '6' },
      { x: 0.176, y: 0.674, variant: 'circle', text: '3' },
      { x: 0.176, y: 0.694, variant: 'circle', text: '8' },
      // Exercise 3 written sentences on dotted lines below
      { x: 0.178, y: 0.750, maxW: 0.62, text: 'The bars for women are yellow and the bars for men are orange.' },
      { x: 0.178, y: 0.774, maxW: 0.62, text: 'Each bar shows the percentage of women/men who do that task solely.' },
    ],
    summaryLines: [
      '1) Complete sentences: The title of these two bar charts is "The UK\'s housework gender roles" (Housework tasks most often solely done by men or by women in UK households). They are simple bar charts. The source is Statista / YouGov, which surveyed 1,314 UK adults currently living with a partner on 14–15 November 2019 on housework tasks.',
      '2a) Vertical axis (Y-axis): "The vertical axis of each chart shows five different housework tasks." (Grammatik-Tipp: axis = Singular → shows; task → tasks im Plural nach five!).',
      '2b) Horizontal axis (X-axis): "The horizontal axis of each chart shows the percentage of men/women." (Beachte: Prozentangaben bis ca. 54 % zeigen den Anteil der allein erledigten Hausarbeit).',
      '3) Richtige Reihenfolge der Satzteile: (1) The bars for women → (2) are yellow → (3) and → (4) the bars for men → (5) are orange. → (6) Each bar shows → (7) the percentage of women/men → (8) who do that task solely.',
      '3) Ausgeschrieben: "The bars for women are yellow and the bars for men are orange. Each bar shows the percentage of women/men who do that task solely."',
    ],
  },
  7: {
    pageNumber: 7,
    summaryTitle: 'Ausführliche Musterlösung · Seite 7 (Bar Chart 2 · Step 2 & Step 3)',
    overlays: [
      // Exercise 4 gaps (1)-(7)
      { x: 0.505, y: 0.210, maxW: 0.12, text: 'greater' },
      { x: 0.405, y: 0.234, maxW: 0.12, text: 'between' },
      { x: 0.385, y: 0.283, maxW: 0.14, text: 'percentage' },
      { x: 0.415, y: 0.308, maxW: 0.09, text: 'just' },
      { x: 0.265, y: 0.332, maxW: 0.09, text: 'While' },
      { x: 0.710, y: 0.332, maxW: 0.11, text: 'house' },
      { x: 0.295, y: 0.380, maxW: 0.15, text: 'gardening' },
      // Step 3 Evaluation placed cleanly onto the 8 dotted lines (y=0.715..0.861)
      {
        x: 0.198,
        y: 0.715,
        maxW: 0.64,
        text: 'Yes, the data is somewhat surprising because it still shows strong traditional gender roles in the UK.',
      },
      {
        x: 0.198,
        y: 0.739,
        maxW: 0.64,
        text: 'Around half of all surveyed women do indoor tasks like cleaning the bathroom (54%), laundry (54%),',
      },
      {
        x: 0.198,
        y: 0.764,
        maxW: 0.64,
        text: 'dusting (52%) and polishing (50%) completely on their own, whereas men mostly handle outdoor or',
      },
      {
        x: 0.198,
        y: 0.788,
        maxW: 0.64,
        text: 'less frequent chores such as putting out the bins (46%) or gardening (42%). Even for washing up (11%)',
      },
      {
        x: 0.198,
        y: 0.813,
        maxW: 0.64,
        text: 'or food shopping (12%), men\'s share is small. Overall, true equality in daily housework is not yet',
      },
      {
        x: 0.198,
        y: 0.837,
        maxW: 0.64,
        text: 'reached, even though modern couples may assume tasks are shared more evenly.',
      },
    ],
    summaryLines: [
      '4) Vollständiger Lückentext mit Erklärungen:',
      '• (1) greater ("a greater percentage" — nur Komparativ passt zu "than men"; "better" ist qualitativ, "tinier" ist gegenteilig).',
      '• (2) between ("between 54% ... and 47%" — Bereichsangabe von Höchst- bis Tiefstwert in der Frauen-Spalte).',
      '• (3) percentage ("The greatest percentage" — es handelt sich um %-Werte, nicht um absolute Anzahl "number" oder unzählbare Menge "amount").',
      '• (4) just ("just 11%" — betont den niedrigen Wert; "at least" wäre mindestens).',
      '• (5) While ("While all of the tasks ..." — drückt den Kontrast zwischen Frauen- und Männeraufgaben aus).',
      '• (6) house ("in the house" — Gegenstück zu "outside the house" in der nächsten Zeile!).',
      '• (7) gardening ("putting the bins out, gardening, and food shopping" — die drei Tätigkeiten außerhalb des Hauses bei den Männern).',
      'Step 3 (Evaluation – vollständige Beispielantwort zu beiden Leitfragen): Yes, these figures are quite surprising for a modern country like the UK because they reveal persistent traditional gender roles. Roughly half of women solely manage routine indoor chores such as cleaning the bathroom (54%), laundry (54%), dusting (52%), polishing (50%), and oven cleaning (47%). By contrast, men mainly take over outdoor or occasional tasks like putting the bins out (46%) and gardening (42%), while only 11% do the washing up alone. Note also that the chart only measures tasks done "solely" — shared chores are not shown, yet the gap still suggests that unpaid daily housework is far from equally divided.',
    ],
  },
  8: {
    pageNumber: 8,
    summaryTitle: 'Ausführliche Musterlösung · Seite 8 (Bar Chart 3: Your turn · Komplettaufsatz)',
    overlays: [],
    summaryLines: [
      'Step 1 – Basic information: The title of this simple horizontal bar chart is "7 in 10 American Teens Use TikTok" (subtitle: "% of U.S. teens who use the following social media platforms at least once a month"). The source is Piper Sandler, based on a Q3 2020 survey of 9,800 U.S. teens (average age 15.8 years), published via Statista. The vertical axis (Y-axis) shows seven different social media platforms, and the horizontal axis (X-axis) shows the percentage of U.S. teens. Each bar shows what percentage of surveyed American teens use that platform at least once a month.',
      'Step 2 – Description and analysis: Instagram has the highest usage rate at 84%, closely followed by Snapchat at 80% and TikTok in third place at 69% (roughly 7 in 10 teens). There is a huge drop between these top three platforms and Twitter (39%), Pinterest (32%) and Facebook (28%). LinkedIn has by far the lowest share at only 3%. Note that the percentages add up to far more than 100% because teens use multiple apps simultaneously. Clearly, fast visual and short-video networks (Instagram, Snapchat, TikTok) dominate youth culture, whereas older text/photo networks (Facebook) and career platforms (LinkedIn) play a minor role for 15- to 16-year-olds.',
      'Step 3 – Evaluation (Comparison with personal use): Compared with my own social media habits and those of my classmates, the strong lead of Instagram (84%), Snapchat (80%) and TikTok (69%) matches reality very closely, since short videos and direct messaging are what we use daily. However, I am surprised that Facebook is still at 28% and Twitter at 39%, as almost nobody in my age group here posts on Facebook anymore (though U.S. data is from 2020 and TikTok may be even higher today). LinkedIn at 3% makes total sense because teenagers rarely look for professional career networking yet.',
    ],
  },
};

export const ENGLISH_BAR_CHARTS_TEST: TestItem = {
  id: 'englisch-bar-charts-1',
  title: 'Bar Charts – Describing and analysing statistics',
  subject: 'englisch',
  date: 'Arbeitsblatt · 8 Seiten (1:1)',
  desc: 'Komplettes 8-seitiges Englisch-Arbeitsblatt 1:1 zum Durchscrollen mit Stiften an der Seite, Vollbild-Modus, einblendbaren Musterlösungen und Handy-Eingabe.',
  summary:
    'Fact File, Guidelines & Vocabulary zu Bar Charts (S. 4), Bar Chart 1: Fourth of July Foods (S. 5–7), Bar Chart 2: UK Housework Gender Roles (S. 8–10) und Bar Chart 3: American Teens & TikTok (S. 11).',
  tasks:
    'Alle 8 Seiten 1:1 direkt am Tablet mit dem Stift oder am Handy per Tastatur & interaktiven Lückentexten ausfüllen.',
  mindmap: 'Guidelines: Type of bar chart · Axes & Units · Bars & Colours · Description & Analysis · Evaluation.',
  visibility: 'class',
  authorUid: 'curated',
  worksheet: BAR_CHARTS_WORKSHEET_DATA,
};

