import type {
  LearningUnitContent,
  MindmapNode,
  OpenQuestion,
  PracticeTestVariant,
  SummarySection,
} from '../types';
import { createRandomizedVariantFromPool } from '../utils/practiceVariantGenerator';

const HERO_IMAGE = '/assets/math_trigonometry_hero.svg';
const r = String.raw;

export const TRIGONOMETRY_SUMMARY_SECTIONS: SummarySection[] = [
  {
    id: 'einheitskreis-bogenmass',
    number: '01',
    title: 'Einheitskreis, Bogenmaß (Radiant) & sin, cos, tan am Kreis',
    lead: r`Am Einheitskreis (Radius $r = 1$) verlassen wir das starre rechtwinklige Dreieck: Ab jetzt gilt jeder beliebige Winkel — auch $0^\circ$, $120^\circ$, $225^\circ$ oder negative Winkel — und statt Grad nutzen wir in Funktionen fast immer das Bogenmaß (Radiant).`,
    images: [
      {
        url: HERO_IMAGE,
        alt: 'Einheitskreis mit Punkt P(cos α | sin α), Tangensstrecke und abgerollter Sinus- und Kosinuskurve',
        caption: r`Links: Punkt $P(\cos\alpha \mid \sin\alpha)$ auf dem Einheitskreis ($r = 1$) mit Sinus, Kosinus und Tangens. Rechts: Die abgerollten Kurven $\sin(x)$ und $\cos(x)$ von $0$ bis $2\pi$.`,
      },
    ],
    keyPoints: [
      {
        term: r`Punkt $P(\cos\alpha \mid \sin\alpha)$ am Einheitskreis`,
        detail: r`Dreht sich ein Zeiger der Länge $r = 1$ um den Winkel $\alpha$ gegen den Uhrzeigersinn ab der positiven $x$-Achse, hat sein Endpunkt $P$ exakt die Koordinaten $x_P = \cos(\alpha)$ und $y_P = \sin(\alpha)$. Für den Tangens gilt $\tan(\alpha) = \frac{\sin(\alpha)}{\cos(\alpha)}$ (für $\cos(\alpha) \neq 0$) — geometrisch der Abschnitt auf der Tangente bei $x = 1$.`,
      },
      {
        term: r`Bogenmaß (Radiant) & Umrechnung`,
        detail: r`Im Bogenmaß misst man die zugehörige Bogenlänge $b$ am Einheitskreis. Ein voller Kreis ($360^\circ$) hat den Umfang $U = 2\pi \cdot 1 = 2\pi$, daher entspricht $180^\circ \mathrel{\hat{=}} \pi\,\text{rad}$. Umrechnung: $$\alpha_{\text{rad}} = \alpha_{\text{deg}} \cdot \frac{\pi}{180^\circ} \qquad \text{und} \qquad \alpha_{\text{deg}} = \alpha_{\text{rad}} \cdot \frac{180^\circ}{\pi}$$`,
      },
      {
        term: r`Sonderwinkel-Übersicht (exakt als Brüche)`,
        detail: r`$0^\circ = 0$ · $30^\circ = \frac{\pi}{6}$ ($\sin = \frac{1}{2}$, $\cos = \frac{\sqrt{3}}{2}$) · $45^\circ = \frac{\pi}{4}$ ($\sin = \cos = \frac{\sqrt{2}}{2}$, $\tan = 1$) · $60^\circ = \frac{\pi}{3}$ ($\sin = \frac{\sqrt{3}}{2}$, $\cos = \frac{1}{2}$, $\tan = \sqrt{3}$) · $90^\circ = \frac{\pi}{2}$ ($\sin = 1$, $\cos = 0$).`,
      },
      {
        term: r`Vorzeichen in den 4 Quadranten`,
        detail: r`I. Quadrant ($0$ bis $\frac{\pi}{2}$): alle positiv. II. Quadrant ($\frac{\pi}{2}$ bis $\pi$): $\cos < 0$, $\sin > 0$. III. Quadrant ($\pi$ bis $\frac{3\pi}{2}$): $\sin < 0$, $\cos < 0$, daher $\tan = \frac{-}{-} > 0$. IV. Quadrant ($\frac{3\pi}{2}$ bis $2\pi$): $\cos > 0$, $\sin < 0$.`,
      },
    ],
    workedExamples: [
      {
        id: 'ex-einheitskreis-1',
        label: 'Beispielrechnung 01',
        title: r`Winkel ins Bogenmaß umrechnen & exakte Werte am Einheitskreis ablesen`,
        problemLatex: r`\text{a) } 120^\circ \text{ in rad} \quad\text{sowie}\quad \sin(120^\circ),\,\cos(120^\circ) \qquad\text{b) } 225^\circ \text{ in rad} \quad\text{sowie}\quad \tan(225^\circ)`,
        idea: r`Mit $\frac{\pi}{180^\circ}$ multiplizieren, sauber kürzen und das Vorzeichen über den passenden Quadranten bestimmen.`,
        steps: [
          {
            explanation: r`Für $120^\circ$ multiplizierst du mit $\frac{\pi}{180^\circ}$ und kürzt durch $60^\circ$:`,
            mathLatex: r`\begin{aligned} \alpha_{\text{rad}} &= 120^\circ \cdot \frac{\pi}{180^\circ} \\ &= \frac{2\pi}{3} \end{aligned}`,
            sideNote: r`\text{kürzen durch } 60^\circ`,
          },
          {
            explanation: r`$120^\circ$ liegt im 2. Quadranten ($60^\circ$ über der negativen $x$-Achse: $x_P < 0$, $y_P > 0$):`,
            mathLatex: r`\begin{aligned} \sin(120^\circ) &= +\sin(60^\circ) = \frac{\sqrt{3}}{2} \\ \cos(120^\circ) &= -\cos(60^\circ) = -\frac{1}{2} \end{aligned}`,
            sideNote: r`\text{2. Quadrant: } (- \mid +)`,
          },
          {
            explanation: r`Für $225^\circ$ durch $45^\circ$ kürzen; der Winkel liegt im 3. Quadranten ($180^\circ + 45^\circ$):`,
            mathLatex: r`\begin{aligned} \beta_{\text{rad}} &= 225^\circ \cdot \frac{\pi}{180^\circ} = \frac{5\pi}{4} \\ \tan(225^\circ) &= \frac{\sin(225^\circ)}{\cos(225^\circ)} = \frac{-\frac{\sqrt{2}}{2}}{-\frac{\sqrt{2}}{2}} = 1 \end{aligned}`,
            sideNote: r`\text{3. Quadrant: } (- \mid -)`,
          },
        ],
        finalAnswerLatex: r`120^\circ = \frac{2\pi}{3}, \quad \sin(120^\circ) = \frac{\sqrt{3}}{2}, \quad \cos(120^\circ) = -\frac{1}{2}; \qquad 225^\circ = \frac{5\pi}{4}, \quad \tan(225^\circ) = 1`,
      },
    ],
    visualWidget: 'trig_unit_circle_lab',
    examTip: r`Merke dir die Vorzeichen wie ein Koordinatensystem: $\cos(\alpha)$ ist immer die $x$-Koordinate (links negativ, rechts positiv), $\sin(\alpha)$ immer die $y$-Koordinate (oben positiv, unten negativ).`,
  },
  {
    id: 'winkelfunktionen-graphen',
    number: '02',
    title: 'Graphen, Definitionsbereiche & Eigenschaften von sin(x), cos(x) und tan(x)',
    lead: r`Rollt man die $y$-Werte (Sinus), die $x$-Werte (Kosinus) und die Steigungen (Tangens) vom Einheitskreis auf einer waagerechten Bogenmaß-Achse ab, entstehen die drei klassischen Winkelfunktionen mit ihren Perioden, Symmetrien und Definitionslücken.`,
    keyPoints: [
      {
        term: r`$y = \sin(x)$ – ungerade Welle ab $(0 \mid 0)$`,
        detail: r`$D_f = \mathbb{R}$, $W_f = [-1;\, 1]$, Periode $p = 2\pi$. Ungerade Funktion (punktsymmetrisch zum Ursprung): $\sin(-x) = -\sin(x)$. Nullstellen bei $x = k \cdot \pi$ ($k \in \mathbb{Z}$).`,
      },
      {
        term: r`$y = \cos(x)$ – um $\frac{\pi}{2}$ verschobener Sinus (gerade)`,
        detail: r`$D_f = \mathbb{R}$, $W_f = [-1;\, 1]$, Periode $p = 2\pi$. Es gilt $\cos(x) = \sin\left(x + \frac{\pi}{2}\right)$, Start beim Hochpunkt $(0 \mid 1)$. Gerade Funktion: $\cos(-x) = \cos(x)$. Nullstellen bei $x = \frac{(2k + 1)\cdot\pi}{2}$.`,
      },
      {
        term: r`$y = \tan(x)$ – Periode $\pi$ & Polstellen`,
        detail: r`Da $\tan(x) = \frac{\sin(x)}{\cos(x)}$ ist, darf der Nenner nie $0$ sein: $$D_f = \mathbb{R} \setminus \left\{ \frac{(2k + 1)\cdot\pi}{2} \;\middle|\; k \in \mathbb{Z} \right\}, \qquad W_f = \mathbb{R}$$ Kürzere Periode $p = \pi$, ungerade ($\tan(-x) = -\tan(x)$), Nullstellen bei $k\cdot\pi$.`,
      },
      {
        term: r`Spiegel- & Periodenregeln im Kopf anwenden`,
        detail: r`Mit $\sin(-x) = -\sin(x)$, $\cos(-x) = \cos(x)$ und den Perioden $+2\pi$ (für $\sin, \cos$) bzw. $+\pi$ (für $\tan$) lassen sich Werte außerhalb von $[0;\, 2\pi[$ sofort auf Grundwinkel zurückführen.`,
      },
    ],
    workedExamples: [
      {
        id: 'ex-graphen-symmetrie',
        label: 'Beispielrechnung 02',
        title: r`Funktionswerte mithilfe von Symmetrie und Periode ohne Taschenrechner bestimmen`,
        problemLatex: r`\text{a) } \sin\left(-\frac{\pi}{6}\right) \qquad \text{b) } \tan\left(\frac{5\pi}{4}\right) \qquad \text{c) } \cos\left(\frac{5\pi}{2}\right)`,
        idea: r`Negative Vorzeichen über ungerade/gerade Symmetrie herausziehen bzw. ganze Perioden ($2\pi$ bei $\sin/\cos$, $\pi$ bei $\tan$) abspalten.`,
        steps: [
          {
            explanation: r`$\sin(x)$ ist ungerade ($\sin(-x) = -\sin(x)$):`,
            mathLatex: r`\begin{aligned} \sin\left(-\frac{\pi}{6}\right) &= -\sin\left(\frac{\pi}{6}\right) \\ &= -\frac{1}{2} \end{aligned}`,
            sideNote: r`\text{ungerade Funktion}`,
          },
          {
            explanation: r`Beim Tangens reicht eine Periode $p = \pi$ zum Abspalten:`,
            mathLatex: r`\begin{aligned} \tan\left(\frac{5\pi}{4}\right) &= \tan\left(\frac{\pi}{4} + \pi\right) \\ &= \tan\left(\frac{\pi}{4}\right) = 1 \end{aligned}`,
            sideNote: r`\text{Periode } p = \pi`,
          },
          {
            explanation: r`Beim Kosinus eine volle Periode $p = 2\pi$ abziehen:`,
            mathLatex: r`\begin{aligned} \cos\left(\frac{5\pi}{2}\right) &= \cos\left(\frac{\pi}{2} + 2\pi\right) \\ &= \cos\left(\frac{\pi}{2}\right) = 0 \end{aligned}`,
            sideNote: r`\text{Periode } p = 2\pi`,
          },
        ],
      },
    ],
    visualWidget: 'trig_graphs_lab',
    examTip: r`Achte bei Periode und Polstellen auf den Unterschied: $\sin$ und $\cos$ haben Periode $2\pi$ und keine Lücken, $\tan$ hat nur Periode $\pi$ und senkrechte Asymptoten bei $\frac{\pi}{2}, \frac{3\pi}{2}, \dots$`,
  },
  {
    id: 'allgemeine-sinusfunktion',
    number: '03',
    title: 'Allgemeine Sinusfunktion y = a·sin(b·x + c) + d & „The High Roller“',
    lead: r`In Natur und Technik bleibt kaum eine Schwingung bei Amplitude $1$ und Periode $2\pi$. Mit den Parametern $a, b, c, d$ streckst, stauchst und verschiebst du jede Sinuskurve — genau wie bei der Gondelhöhe des Riesenrads „The High Roller“.`,
    keyPoints: [
      {
        term: r`Die 4 Parameter in $y = a \cdot \sin(b \cdot x + c) + d$`,
        detail: r`$|a|$ ist die Amplitude ($a < 0$ spiegelt an der Mittellinie). $b$ bestimmt die Periode: $$p = \frac{2\pi}{|b|}$$ $c$ verschiebt seitlich: Aus $b\cdot x + c = 0$ folgt die Startnullstelle $x_0 = -\frac{c}{b}$. $d$ verschiebt vertikal, sodass $W_f = [d - |a|;\, d + |a|]$ gilt.`,
      },
      {
        term: r`Physik-Schreibweise $y(t) = A \cdot \sin(\omega t + \varphi)$`,
        detail: r`In der Physik entspricht $a$ der Amplitude $A$, $b$ der Kreisfrequenz $\omega = 2\pi f = \frac{2\pi}{T}$ (mit Periodendauer $T$) und $c$ dem Nullphasenwinkel $\varphi$.`,
      },
      {
        term: r`Gleichung aus einem Graphen ablesen (wie Buch 5.102)`,
        detail: r`Aus Maximum $y_{\max}$ und Minimum $y_{\min}$ berechnest du sofort: $$d = \frac{y_{\max} + y_{\min}}{2}, \qquad a = \frac{y_{\max} - y_{\min}}{2}, \qquad b = \frac{2\pi}{p}$$ Startet der Graph bei $x = 0$ am Hochpunkt, wähle direkt $y = a\cdot\cos(bx) + d$.`,
      },
    ],
    workedExamples: [
      {
        id: 'ex-high-roller',
        label: 'Buch-Beispiel 5.101',
        title: r`„The High Roller“ (Riesenrad in Las Vegas) vollständig durchgerechnet`,
        problemLatex: r`h(t) = 260 \cdot \sin\left(\frac{\pi}{900} t - \frac{\pi}{2}\right) + 290 \qquad (t \text{ in s},\; h \text{ in ft})`,
        idea: r`Parameter $a = 260$, $b = \frac{\pi}{900}$, $c = -\frac{\pi}{2}$, $d = 290$ ablesen und für Teil 4 im RAD-Modus die entstehende trigonometrische Gleichung lösen.`,
        steps: [
          {
            explanation: r`1) Raddurchmesser: Die Amplitude $a = 260\,\text{ft}$ entspricht dem Radius des Riesenrads.`,
            mathLatex: r`\begin{aligned} r &= 260\,\text{ft} \\ d_{\text{Rad}} &= 2 \cdot 260\,\text{ft} = 520\,\text{ft} \approx 158{,}5\,\text{m} \end{aligned}`,
            sideNote: r`1\,\text{ft} = 0{,}3048\,\text{m}`,
          },
          {
            explanation: r`2) Umlaufdauer $T$: Mit $b = \frac{\pi}{900}$ den Doppelbruch auflösen:`,
            mathLatex: r`\begin{aligned} T &= \frac{2\pi}{b} = \frac{2\pi}{\frac{\pi}{900}} \\ &= 2\pi \cdot \frac{900}{\pi} = 1800\,\text{s} = 30\,\text{min} \end{aligned}`,
            sideNote: r`\pi \text{ kürzt sich weg}`,
          },
          {
            explanation: r`3) Zweiter Fotozeitpunkt nach $t_1 = 10\,\text{min}$ auf dem Rückweg (Symmetrie zur Scheitelzeit $\frac{T}{2} = 15\,\text{min}$):`,
            mathLatex: r`\begin{aligned} t_2 &= T - t_1 \\ &= 30\,\text{min} - 10\,\text{min} = 20\,\text{min} \; (= 1200\,\text{s}) \end{aligned}`,
          },
          {
            explanation: r`4) Zeitdauer in mindestens $130\,\text{m}$ Höhe ($130\,\text{m} \mathrel{\hat{=}} \frac{130}{0{,}3048} \approx 426{,}51\,\text{ft}$):`,
            mathLatex: r`\begin{aligned} 260 \cdot \sin\left(\frac{\pi}{900}t - \frac{\pi}{2}\right) + 290 &= 426{,}51 &&\mid - 290 \\ 260 \cdot \sin\left(\frac{\pi}{900}t - \frac{\pi}{2}\right) &= 136{,}51 &&\mid : 260 \\ \sin\left(\frac{\pi}{900}t - \frac{\pi}{2}\right) &\approx 0{,}5250 &&\mid \arcsin \text{ (RAD)} \\ \frac{\pi}{900}t_1 - \frac{\pi}{2} &\approx 0{,}5528 &&\mid + \frac{\pi}{2} \\ \frac{\pi}{900}t_1 &\approx 2{,}1236 &&\mid \cdot \frac{900}{\pi} \\ t_1 &\approx 608{,}3\,\text{s} \end{aligned}`,
          },
          {
            explanation: r`Wegen Symmetrie zu $T = 1800\,\text{s}$ verlässt die Gondel diese Höhe wieder bei $t_2 = 1800 - t_1$:`,
            mathLatex: r`\begin{aligned} t_2 &\approx 1800\,\text{s} - 608{,}3\,\text{s} = 1191{,}7\,\text{s} \\ \Delta t &= t_2 - t_1 \approx 1191{,}7\,\text{s} - 608{,}3\,\text{s} = 583{,}4\,\text{s} \approx 9{,}7\,\text{min} \end{aligned}`,
          },
        ],
        finalAnswerLatex: r`d_{\text{Rad}} = 520\,\text{ft}, \quad T = 30\,\text{min}, \quad t_2 = 20\,\text{min}, \quad \Delta t_{\ge 130\,\text{m}} \approx 9{,}7\,\text{min}`,
      },
    ],
    visualWidget: 'trig_wave_params_lab',
    examTip: r`Häufige Falle bei $c$: In $y = \sin\left(2x - \frac{\pi}{2}\right)$ verschiebt sich der Graph NICHT um $\frac{\pi}{2}$, sondern wegen $2x - \frac{\pi}{2} = 0$ um $x_0 = \frac{\pi}{4}$ nach rechts. Immer noch durch $b$ teilen!`,
  },
  {
    id: 'arcusfunktionen',
    number: '04',
    title: 'Arcusfunktionen (arcsin, arccos, arctan) – Winkel eindeutig zurückrechnen',
    lead: r`Willst du zu einem gegebenen Funktionswert (z. B. $\sin(x) = -0{,}5$) den Winkel $x$ berechnen, brauchst du die Umkehrfunktionen $\arcsin$, $\arccos$ und $\arctan$. Da $\sin, \cos, \tan$ periodisch sind, muss man ihre Bereiche vorher einschränken.`,
    keyPoints: [
      {
        term: r`Warum Einschränken nötig ist`,
        detail: r`Eine Funktion besitzt nur auf einem streng monotonen Intervall eine eindeutige Umkehrfunktion. Grafisch entsteht der Graph der Arcusfunktion durch Spiegelung dieses eingeschränkten Astes an der 1. Mediane ($y = x$).`,
      },
      {
        term: r`Exakte Definitions- & Wertebereiche`,
        detail: r`$\arcsin(x)$: $D_f = [-1;\, 1]$, $W_f = \left[-\frac{\pi}{2};\, \frac{\pi}{2}\right]$. $\arccos(x)$: $D_f = [-1;\, 1]$, $W_f = [0;\, \pi]$. $\arctan(x)$: $D_f = \mathbb{R}$, $W_f = \left]-\frac{\pi}{2};\, \frac{\pi}{2}\right[$ (offen wegen Asymptoten!).`,
      },
      {
        term: r`Wichtige Werte ohne Taschenrechner`,
        detail: r`$\arcsin\left(-\frac{1}{2}\right) = -\frac{\pi}{6}$, $\arccos\left(-\frac{1}{2}\right) = \frac{2\pi}{3}$ (2. Quadrant!), $\arccos(-1) = \pi$, $\arctan(\sqrt{3}) = \frac{\pi}{3}$.`,
      },
      {
        term: r`Hauptwert reicht für Gleichungen NICHT aus!`,
        detail: r`Der Taschenrechner liefert immer nur EINEN Hauptwert in $W_f$. Für alle Lösungen einer Gleichung im Intervall $G$ musst du den zweiten Symmetrie-Ast und die Periode ergänzen.`,
      },
    ],
    workedExamples: [
      {
        id: 'ex-arcus-intervall',
        label: 'Beispielrechnung 04',
        title: r`Vom negativen Taschenrechner-Hauptwert zu allen Lösungen in $G = [0;\, 2\pi[$`,
        problemLatex: r`\sin(x) = -0{,}5 \qquad \text{für } G = [0;\, 2\pi[`,
        idea: r`$\arcsin(-0{,}5) = -\frac{\pi}{6}$ liegt außerhalb von $[0;\, 2\pi[$. Über den Symmetriewinkel $x_2 = \pi - x_1$ und das Verschieben um $+2\pi$ erhalten wir beide richtigen Lösungen im Intervall.`,
        steps: [
          {
            explanation: r`Hauptwert mit $\arcsin$ im RAD-Modus bestimmen:`,
            mathLatex: r`x_1 = \arcsin(-0{,}5) = -\frac{\pi}{6} \notin [0;\, 2\pi[`,
            sideNote: r`\text{liegt links von } 0`,
          },
          {
            explanation: r`Zweiten Basiswinkel über die Sinus-Symmetrie $\pi - x_1$ bilden:`,
            mathLatex: r`\begin{aligned} x_2 &= \pi - \left(-\frac{\pi}{6}\right) \\ &= \pi + \frac{\pi}{6} = \frac{7\pi}{6} \in [0;\, 2\pi[ \end{aligned}`,
            sideNote: r`\text{3. Quadrant}`,
          },
          {
            explanation: r`Zu $x_1$ eine volle Periode $2\pi$ addieren, um ins Intervall $G$ zu gelangen:`,
            mathLatex: r`\begin{aligned} x_3 &= -\frac{\pi}{6} + 2\pi \\ &= -\frac{\pi}{6} + \frac{12\pi}{6} = \frac{11\pi}{6} \in [0;\, 2\pi[ \end{aligned}`,
            sideNote: r`\text{4. Quadrant}`,
          },
        ],
        finalAnswerLatex: r`\mathbb{L} = \left\{\frac{7\pi}{6};\; \frac{11\pi}{6}\right\}`,
      },
    ],
    visualWidget: 'trig_arcus_lab',
    examTip: r`Merke bei negativen Werten: $\arcsin(-0{,}5) = -\frac{\pi}{6}$ ist negativ, $\arccos(-0{,}5) = +\frac{2\pi}{3}$ dagegen positiv im 2. Quadranten — weil $W_{\arccos} = [0;\, \pi]$ gilt!`,
  },
  {
    id: 'summensaetze-beziehungen',
    number: '05',
    title: 'Goniometrische Beziehungen & Summensätze (Formeln für Umformungen)',
    lead: r`Achtung: $\sin(\alpha + \beta)$ ist NICHT $\sin(\alpha) + \sin(\beta)$! Mit dem trigonometrischen Pythagoras, den Doppelwinkelformeln und den beiden Summensätzen formst du Ausdrücke um — und machst damit auch gemischte goniometrische Gleichungen lösbar.`,
    keyPoints: [
      {
        term: r`1. Basis-Beziehungen (Pythagoras & Tangens)`,
        detail: r`Aus dem Einheitskreis folgen die beiden wichtigsten Identitäten überhaupt: $$\sin^2(\alpha) + \cos^2(\alpha) = 1 \qquad \text{und} \qquad \tan(\alpha) = \frac{\sin(\alpha)}{\cos(\alpha)}$$ Daraus entstehen sofort $\sin^2(\alpha) = 1 - \cos^2(\alpha)$ und $\cos^2(\alpha) = 1 - \sin^2(\alpha)$ — ideal, um in Gleichungen alles auf EINE Funktion umzuschreiben!`,
      },
      {
        term: r`2. Erster Summensatz (Additionstheoreme)`,
        detail: r`$$\sin(\alpha \pm \beta) = \sin(\alpha)\cos(\beta) \pm \cos(\alpha)\sin(\beta)$$ $$\cos(\alpha \pm \beta) = \cos(\alpha)\cos(\beta) \mp \sin(\alpha)\sin(\beta)$$ $$\tan(\alpha \pm \beta) = \frac{\tan(\alpha) \pm \tan(\beta)}{1 \mp \tan(\alpha)\tan(\beta)}$$`,
      },
      {
        term: r`3. Doppelwinkelformeln (für Gleichungen extrem wichtig!)`,
        detail: r`Setzt man $\beta = \alpha$, erhält man: $$\sin(2\alpha) = 2\sin(\alpha)\cos(\alpha)$$ $$\cos(2\alpha) = \cos^2(\alpha) - \sin^2(\alpha) = 1 - 2\sin^2(\alpha) = 2\cos^2(\alpha) - 1$$`,
      },
      {
        term: r`4. Zweiter Summensatz (Summen in Produkte umwandeln)`,
        detail: r`$$\sin(\alpha) + \sin(\beta) = 2\sin\left(\frac{\alpha+\beta}{2}\right)\cos\left(\frac{\alpha-\beta}{2}\right)$$ $$\cos(\alpha) + \cos(\beta) = 2\cos\left(\frac{\alpha+\beta}{2}\right)\cos\left(\frac{\alpha-\beta}{2}\right)$$ (Analog für $\sin\alpha - \sin\beta$ und $\cos\alpha - \cos\beta = -2\sin\left(\frac{\alpha+\beta}{2}\right)\sin\left(\frac{\alpha-\beta}{2}\right)$.)`,
      },
    ],
    workedExamples: [
      {
        id: 'ex-sin75-summensatz',
        label: 'Beispielrechnung 05a · Buch 5.40',
        title: r`Exakten Wert von $\sin(75^\circ)$ mit dem 1. Summensatz berechnen`,
        problemLatex: r`\sin(75^\circ) \quad \text{exakt ohne Dezimalrundung berechnen}`,
        idea: r`$75^\circ$ in bekannte Sonderwinkel zerlegen: $75^\circ = 45^\circ + 30^\circ$, dann den 1. Summensatz anwenden.`,
        steps: [
          {
            explanation: r`$75^\circ = 45^\circ + 30^\circ$ einsetzen und Summensatz ausschreiben:`,
            mathLatex: r`\begin{aligned} \sin(75^\circ) &= \sin(45^\circ + 30^\circ) \\ &= \sin(45^\circ)\cdot\cos(30^\circ) + \cos(45^\circ)\cdot\sin(30^\circ) \end{aligned}`,
          },
          {
            explanation: r`Exakte Sonderwerte einsetzen und auf einen gemeinsamen Bruchstrich bringen:`,
            mathLatex: r`\begin{aligned} \sin(75^\circ) &= \frac{\sqrt{2}}{2}\cdot\frac{\sqrt{3}}{2} + \frac{\sqrt{2}}{2}\cdot\frac{1}{2} \\ &= \frac{\sqrt{6}}{4} + \frac{\sqrt{2}}{4} \\ &= \frac{\sqrt{6} + \sqrt{2}}{4} \end{aligned}`,
          },
        ],
        finalAnswerLatex: r`\sin(75^\circ) = \frac{\sqrt{6} + \sqrt{2}}{4} \approx 0{,}966`,
      },
      {
        id: 'ex-binom-doppelwinkel',
        label: 'Beispielrechnung 05b · Buch 5.46b & 5.47',
        title: r`Terme mit Binom, Doppelwinkel und 2. Summensatz sauber vereinfachen`,
        problemLatex: r`\text{a) } \left(\sin(\alpha) + \cos(\alpha)\right)^2 \qquad\qquad \text{b) } \frac{\sin(\alpha) + \sin(\beta)}{\cos(\alpha) + \cos(\beta)}`,
        idea: r`Bei a) Klammer mit $(a+b)^2 = a^2 + 2ab + b^2$ ausmultiplizieren, bei b) Zähler und Nenner durch den 2. Summensatz in ein Produkt verwandeln, um zu kürzen.`,
        steps: [
          {
            explanation: r`Zu a) Binomische Formel anwenden, dann $\sin^2 + \cos^2 = 1$ und $2\sin\alpha\cos\alpha = \sin(2\alpha)$ nutzen:`,
            mathLatex: r`\begin{aligned} \left(\sin(\alpha) + \cos(\alpha)\right)^2 &= \sin^2(\alpha) + 2\sin(\alpha)\cos(\alpha) + \cos^2(\alpha) \\ &= \underbrace{\sin^2(\alpha) + \cos^2(\alpha)}_{= 1} + \underbrace{2\sin(\alpha)\cos(\alpha)}_{= \sin(2\alpha)} \\ &= 1 + \sin(2\alpha) \end{aligned}`,
          },
          {
            explanation: r`Zu b) 2. Summensatz im Zähler und Nenner einsetzen und gemeinsame Faktoren kürzen:`,
            mathLatex: r`\begin{aligned} \frac{\sin(\alpha) + \sin(\beta)}{\cos(\alpha) + \cos(\beta)} &= \frac{2\cdot\sin\left(\frac{\alpha+\beta}{2}\right)\cdot\cos\left(\frac{\alpha-\beta}{2}\right)}{2\cdot\cos\left(\frac{\alpha+\beta}{2}\right)\cdot\cos\left(\frac{\alpha-\beta}{2}\right)} \\ &= \frac{\sin\left(\frac{\alpha+\beta}{2}\right)}{\cos\left(\frac{\alpha+\beta}{2}\right)} \\ &= \tan\left(\frac{\alpha+\beta}{2}\right) \end{aligned}`,
            sideNote: r`2\cos\left(\frac{\alpha-\beta}{2}\right) \text{ kürzen}`,
          },
        ],
        finalAnswerLatex: r`\left(\sin(\alpha) + \cos(\alpha)\right)^2 = 1 + \sin(2\alpha) \qquad\text{und}\qquad \frac{\sin(\alpha) + \sin(\beta)}{\cos(\alpha) + \cos(\beta)} = \tan\left(\frac{\alpha+\beta}{2}\right)`,
      },
    ],
    visualWidget: 'trig_identity_explorer',
    examTip: r`Drei-Schritte-Regel für Beweise & Vereinfachungen (Buch 5.41–5.47): (1) $\tan(x) = \frac{\sin(x)}{\cos(x)}$ ersetzen, (2) $\sin^2(x) + \cos^2(x) = 1$ suchen, (3) 1. oder 2. Summensatz anwenden.`,
  },
  {
    id: 'goniometrische-gleichungen',
    number: '06',
    title: 'Goniometrische Gleichungen lösen — auch mit goniometrischen Beziehungen!',
    lead: r`In Schularbeiten stehen selten nur einfache Gleichungen wie $\sin(x) = 0{,}5$. Meist kommen gemischte Terme wie $2\sin^2(x) = 3\cos(x) + 3$ oder $\cos^2(x) - \sin^2(x) = 0{,}5$ vor. Hier lernst du Schritt für Schritt, wie du jede Gleichung erst über eine goniometrische Beziehung vereinheitlichst und dann Zeile für Zeile löst.`,
    keyPoints: [
      {
        term: r`Strategie A: Gemischtes Quadrat $\to$ Pythagoras $\sin^2(x) + \cos^2(x) = 1$`,
        detail: r`Kommen z. B. $\sin^2(x)$ und $\cos(x)$ vor, ersetzt du das Quadrat mit $\sin^2(x) = 1 - \cos^2(x)$ (umgekehrt $\cos^2(x) = 1 - \sin^2(x)$). Dann hast du nur noch eine Winkelfunktion und löst per Substitution $z = \cos(x)$ quadratisch!`,
      },
      {
        term: r`Strategie B: Doppelwinkel erkennen ($\cos(2x)$ & $\sin(2x)$)`,
        detail: r`Siehst du $\cos^2(x) - \sin^2(x)$, fasst du es sofort zu $\cos(2x)$ zusammen. Steht dagegen $\cos(2x)$ neben $\cos(x)$ (wie $\cos(2x) - \cos(x) = 0$), wähle gezielt $\cos(2x) = 2\cos^2(x) - 1$, um alles in $\cos(x)$ auszudrücken!`,
      },
      {
        term: r`Strategie C: Auf Tangens bringen vs. Ausklammern`,
        detail: r`Bei $a\cdot\sin(kx) = b\cdot\cos(kx)$ darfst du durch $\cos(kx)$ teilen (sofern $\cos(kx)=0$ keine Lösung ist) und erhältst $\tan(kx) = \frac{a}{b}$. Kommt dagegen $\sin$ oder $\cos$ auf beiden Seiten als gemeinsamer Faktor vor (z. B. $\sin(x) = \tan(x)$), NIE wegkürzen, sondern „$= 0$“ setzen und ausklammern!`,
      },
      {
        term: r`Strategie D: Faktor & Verschiebung im Argument (5-Schritte-Rezept)`,
        detail: r`1) DEG/RAD laut Grundmenge $G$ wählen. 2) Wertebereich prüfen ($|\sin|,|\cos| \le 1$). 3) Basiswinkel $u_1$ & Symmetrie ($u_2 = \pi - u_1$ bei $\sin$, $u_2 = 2\pi - u_1$ bei $\cos$, bei $\tan$ nur $u_1$). 4) Periode $+k\cdot 2\pi$ bzw. $+k\cdot\pi$ anhängen. 5) Nach $x$ umstellen und alle passenden $k \in \mathbb{Z}$ durchtesten.`,
      },
    ],
    workedExamples: [
      {
        id: 'ex-eq-pythagoras-sub',
        label: 'Beispielrechnung 06a · Buch 5.99c',
        title: r`Gleichung mit goniometrischer Beziehung (Pythagoras + Substitution)`,
        problemLatex: r`2\sin^2(x) = 3\cos(x) + 3 \qquad \text{in } G = [0;\, 2\pi[`,
        idea: r`Weil $\cos(x)$ linear vorkommt, ersetzen wir $\sin^2(x)$ durch $1 - \cos^2(x)$. Dadurch enthält die Gleichung nur noch $\cos(x)$ und lässt sich mit $z = \cos(x)$ quadratisch lösen.`,
        steps: [
          {
            explanation: r`$\sin^2(x) = 1 - \cos^2(x)$ einsetzen und auf $= 0$ bringen:`,
            mathLatex: r`\begin{aligned} 2\left(1 - \cos^2(x)\right) &= 3\cos(x) + 3 \\ 2 - 2\cos^2(x) &= 3\cos(x) + 3 \\ 0 &= 2\cos^2(x) + 3\cos(x) + 1 \end{aligned}`,
            sideNote: r`\mid + 2\cos^2(x) - 2`,
          },
          {
            explanation: r`Substitution $z = \cos(x)$ und Lösen mit der Lösungsformel:`,
            mathLatex: r`\begin{aligned} 2z^2 + 3z + 1 &= 0 \\ z_{1,2} &= \frac{-3 \pm \sqrt{3^2 - 4 \cdot 2 \cdot 1}}{2 \cdot 2} \\ &= \frac{-3 \pm \sqrt{1}}{4} \\ z_1 &= \frac{-3 + 1}{4} = -\frac{1}{2} \\ z_2 &= \frac{-3 - 1}{4} = -1 \end{aligned}`,
            sideNote: r`z = \cos(x)`,
          },
          {
            explanation: r`Rücksubstitution $\cos(x) = z_1$ und $\cos(x) = z_2$ im Intervall $G = [0;\, 2\pi[$:`,
            mathLatex: r`\begin{aligned} \text{Fall 1:}\quad \cos(x) &= -\frac{1}{2} \\ x_1 &= \arccos\left(-\frac{1}{2}\right) \\ &= \frac{2\pi}{3} \\ x_2 &= 2\pi - \frac{2\pi}{3} = \frac{4\pi}{3} \\[6pt] \text{Fall 2:}\quad \cos(x) &= -1 \\ x_3 &= \arccos(-1) = \pi \end{aligned}`,
          },
        ],
        finalAnswerLatex: r`\mathbb{L} = \left\{\frac{2\pi}{3};\; \pi;\; \frac{4\pi}{3}\right\}`,
      },
      {
        id: 'ex-eq-doppelwinkel',
        label: 'Beispielrechnung 06b · Buch 5.99a',
        title: r`Gleichung über Doppelwinkelformel & Periode lösen`,
        problemLatex: r`\cos^2(x) - \sin^2(x) = 0{,}5 \qquad \text{in } G = [0;\, 2\pi[`,
        idea: r`Erkenne sofort die linke Seite aus der Formelsammlung: $\cos^2(x) - \sin^2(x) = \cos(2x)$. Danach die doppelte Winkelgeschwindigkeit $2x$ samt Periode $+k\cdot 2\pi$ sauber durch $2$ teilen.`,
        steps: [
          {
            explanation: r`Doppelwinkelformel $\cos^2(x) - \sin^2(x) = \cos(2x)$ anwenden:`,
            mathLatex: r`\begin{aligned} \cos(2x) &= \frac{1}{2} \end{aligned}`,
          },
          {
            explanation: r`Beide Basisäste des Kosinus (Hauptwert $\frac{\pi}{3}$ und Symmetrie $2\pi - \frac{\pi}{3} = \frac{5\pi}{3}$) samt Periode aufstellen und durch $2$ teilen:`,
            mathLatex: r`\begin{aligned} 2x_1 &= \frac{\pi}{3} + k \cdot 2\pi \\ x_1(k) &= \frac{\pi}{6} + k \cdot \pi \\[6pt] 2x_2 &= \frac{5\pi}{3} + k \cdot 2\pi \\ x_2(k) &= \frac{5\pi}{6} + k \cdot \pi \end{aligned}`,
            sideNote: r`\mid : 2`,
          },
          {
            explanation: r`Alle $k \in \mathbb{Z}$ einsetzen, solange die Ergebnisse in $[0;\, 2\pi[$ liegen:`,
            mathLatex: r`\begin{aligned} k = 0:\quad x &= \frac{\pi}{6},\quad x = \frac{5\pi}{6} \\ k = 1:\quad x &= \frac{7\pi}{6},\quad x = \frac{11\pi}{6} \end{aligned}`,
            sideNote: r`k = 2 \text{ liegt über } 2\pi`,
          },
        ],
        finalAnswerLatex: r`\mathbb{L} = \left\{\frac{\pi}{6};\; \frac{5\pi}{6};\; \frac{7\pi}{6};\; \frac{11\pi}{6}\right\}`,
      },
      {
        id: 'ex-eq-tan-shift',
        label: 'Beispielrechnung 06c · Buch 5.96b',
        title: r`Tangens-Gleichung mit Argumentverschiebung im RAD-Modus`,
        problemLatex: r`\tan\left(x - \frac{\pi}{3}\right) = 2{,}5 \qquad \text{in } G = [0;\, 2\pi[`,
        idea: r`Beim Tangens gibt es pro Periode $\pi$ genau eine Lösung. Erst die allgemeine Lösungsformel mit $+k\cdot\pi$ hinschreiben, dann $+\frac{\pi}{3}$ addieren.`,
        steps: [
          {
            explanation: r`Hauptwert mit $\arctan(2{,}5)$ (RAD-Modus!) bestimmen und Periode $+k\cdot\pi$ ergänzen:`,
            mathLatex: r`\begin{aligned} x - \frac{\pi}{3} &= \arctan(2{,}5) + k\cdot\pi \\ x - \frac{\pi}{3} &\approx 1{,}1903 + k\cdot\pi &&\mid + \frac{\pi}{3} \\ x &\approx 1{,}1903 + 1{,}0472 + k\cdot\pi \\ x &\approx 2{,}2375 + k\cdot\pi \end{aligned}`,
          },
          {
            explanation: r`Passende $k$ für $G = [0;\, 2\pi[ \approx [0;\, 6{,}28[$ einsetzen:`,
            mathLatex: r`\begin{aligned} k = 0:\quad x_1 &\approx 2{,}24 \\ k = 1:\quad x_2 &\approx 2{,}2375 + 3{,}1416 \approx 5{,}38 \end{aligned}`,
          },
        ],
        finalAnswerLatex: r`\mathbb{L} \approx \{2{,}24;\; 5{,}38\}`,
      },
    ],
    visualWidget: 'trig_equation_solver_lab',
    examTip: r`Vergiss bei $\sin(kx)$ oder $\cos(kx)$ niemals: Erst $+k\cdot 2\pi$ (bzw. $+k\cdot 360^\circ$) anhängen und DANN durch $k$ teilen — nur so halbiert bzw. drittelt sich die Periode korrekt mit!`,
  },
  {
    id: 'pruefungsfallen-schnittpunkte',
    number: '07',
    title: 'Typische Prüfungsfallen, Ausklammern & Graphenschnittpunkte',
    lead: r`Die meisten Punkte gehen bei Schularbeiten nicht am Rechnen verloren, sondern an drei typischen Fallen: unzulässiges Kürzen durch $\sin(x)$, die falsche Wahl der $\cos(2x)$-Formel und falscher Taschenrechner-Modus.`,
    images: [
      {
        url: HERO_IMAGE,
        alt: 'Übersicht Einheitskreis mit Sinus, Kosinus und Tangens sowie abgerollten Graphen',
        caption: r`Schnellkontrolle am Graphen: Wo $\sin(x) = 0$ ist, hat $\tan(x)$ Nullstellen; wo $\cos(x) = 0$ ist, hat $\tan(x)$ Polstellen.`,
      },
    ],
    keyPoints: [
      {
        term: r`Falle 1: Niemals leichtfertig durch $\sin(x)$ oder $\cos(x)$ kürzen!`,
        detail: r`Steht $\sin(x)$ als Faktor in beiden Gliedern, darfst du nicht dadurch dividieren — sonst verlierst du alle Lösungen mit $\sin(x) = 0$! Immer alles auf eine Seite („$= 0$“) bringen, $\sin(x)$ ausklammern und den Satz vom Nullprodukt anwenden.`,
      },
      {
        term: r`Falle 2: Doppelter Winkel $\neq$ doppelter Funktionswert (Buch 5.37–5.38)`,
        detail: r`$\sin(60^\circ) = 2\sin(30^\circ)$ ist FALSCH ($\frac{\sqrt{3}}{2} \approx 0{,}866 \neq 1$). Auch bei Höhenwinkeln ($15^\circ$ vs. $30^\circ$, Buch 5.37) gilt $\frac{\tan(30^\circ)}{\tan(15^\circ)} \approx 2{,}15 > 2$.`,
      },
      {
        term: r`Falle 3: Schnittpunkte zweier Graphen ($y_1(x) = y_2(x)$, Buch 5.102)`,
        detail: r`Gleichsetzen $y_1(x) = y_2(x)$ führt oft auf eine Doppelwinkel-Gleichung (wie $3\cos(2x) = 2\sin(x)$). Wichtig: Zuletzt jeden gefundenen $x$-Wert auch noch in $y_2(x)$ einsetzen, damit vollständige Punkte $(x_S \mid y_S)$ entstehen!`,
      },
      {
        term: r`Falle 4: Checkliste RAD vs. DEG vor dem Eintippen`,
        detail: r`Steht in $G$ oder in der Gleichung ein Gradzeichen (z. B. $[0;\, 360^\circ[$ oder $\cos(x + 20^\circ)$)? Dann DEG. Steht dort $[0;\, 2\pi[$, $[0;\, 4\pi[$, ein reines Zahlenintervall oder eine Zeit $t$ (High Roller)? Dann RAD!`,
      },
    ],
    workedExamples: [
      {
        id: 'ex-ausklammern-tan',
        label: 'Beispielrechnung 07a · Buch 5.97b',
        title: r`Ausklammern statt Kürzen + Definitionslücken beachten`,
        problemLatex: r`\sin(x) = \tan(x) \qquad \text{in } G = [0;\, 2\pi[`,
        idea: r`Ersetze $\tan(x) = \frac{\sin(x)}{\cos(x)}$ (Definitionsbereich: $\cos(x) \neq 0$, also $x \neq \frac{\pi}{2}, \frac{3\pi}{2}$). Bringe alles auf eine Seite und klammere $\sin(x)$ aus!`,
        steps: [
          {
            explanation: r`Tangens ersetzen, alles nach links holen und $\sin(x)$ ausklammern:`,
            mathLatex: r`\begin{aligned} \sin(x) &= \frac{\sin(x)}{\cos(x)} &&\mid - \frac{\sin(x)}{\cos(x)} \\ \sin(x) - \frac{\sin(x)}{\cos(x)} &= 0 \\ \sin(x) \cdot \left(1 - \frac{1}{\cos(x)}\right) &= 0 \end{aligned}`,
          },
          {
            explanation: r`Satz vom Nullprodukt: Ein Produkt ist genau dann $0$, wenn mindestens ein Faktor $0$ ist.`,
            mathLatex: r`\begin{aligned} \text{Fall 1:}\quad \sin(x) &= 0 \implies x_1 = 0,\quad x_2 = \pi \\[6pt] \text{Fall 2:}\quad 1 - \frac{1}{\cos(x)} &= 0 \iff \cos(x) = 1 \implies x = 0 \end{aligned}`,
          },
          {
            explanation: r`Definitionsbereich prüfen: Bei $x = 0$ und $x = \pi$ ist $\cos(x) = \pm 1 \neq 0$ (gültig).`,
            mathLatex: r`\cos(0) = 1 \neq 0, \qquad \cos(\pi) = -1 \neq 0`,
          },
        ],
        finalAnswerLatex: r`\mathbb{L} = \{0;\; \pi\}`,
      },
      {
        id: 'ex-cos2x-cosx',
        label: 'Beispielrechnung 07b · Buch 5.100e',
        title: r`Die passende Doppelwinkel-Formel für $\cos(2x)$ gezielt auswählen`,
        problemLatex: r`\cos(2x) - \cos(x) = 0 \qquad \text{in } G = [0;\, 2\pi[`,
        idea: r`Da daneben $-\cos(x)$ steht, wählen wir aus den drei Formen von $\cos(2x)$ genau die reine Kosinus-Form: $\cos(2x) = 2\cos^2(x) - 1$.`,
        steps: [
          {
            explanation: r`$\cos(2x) = 2\cos^2(x) - 1$ einsetzen und quadratisch ordnen:`,
            mathLatex: r`\begin{aligned} \left(2\cos^2(x) - 1\right) - \cos(x) &= 0 \\ 2\cos^2(x) - \cos(x) - 1 &= 0 \end{aligned}`,
          },
          {
            explanation: r`Substitution $z = \cos(x)$ und Lösungsformel:`,
            mathLatex: r`\begin{aligned} 2z^2 - z - 1 &= 0 \\ z_{1,2} &= \frac{1 \pm \sqrt{1 - 4\cdot 2\cdot (-1)}}{4} = \frac{1 \pm 3}{4} \\ z_1 &= 1, \qquad z_2 = -\frac{1}{2} \end{aligned}`,
          },
          {
            explanation: r`Rücksubstitution in $G = [0;\, 2\pi[$ ($2\pi$ gehört wegen der offenen Klammer nicht mehr dazu):`,
            mathLatex: r`\begin{aligned} \cos(x) &= 1 \implies x_1 = 0 \\ \cos(x) &= -\frac{1}{2} \implies x_2 = \frac{2\pi}{3},\quad x_3 = \frac{4\pi}{3} \end{aligned}`,
          },
        ],
        finalAnswerLatex: r`\mathbb{L} = \left\{0;\; \frac{2\pi}{3};\; \frac{4\pi}{3}\right\}`,
      },
    ],
    examTip: r`Merksatz fürs Gleichungslösen: Eine Funktion mit $\cdot \sin(x)$ oder $\cdot \cos(x)$ darfst du NIE einfach wegdividieren — bringe alles auf „$= 0$“ und klammere aus!`,
  },
  {
    id: 'formelsammlung-selbsttest',
    number: '08',
    title: 'Kompakte Formelsammlung Trigonometrie & 3-Fragen-Selbsttest',
    lead: r`Alle Kernformeln der Lerneinheit „Trigonometrie – Teil 1“ kompakt auf einen Blick — inklusive direktem 3-Fragen-Selbsttest vor den großen Rechen-Probetests.`,
    keyPoints: [
      {
        term: r`Grundformeln & Umformungs-Werkzeuge`,
        detail: r`$\alpha_{\text{rad}} = \alpha_{\text{deg}} \cdot \frac{\pi}{180^\circ}$ · $\sin^2(\alpha) + \cos^2(\alpha) = 1$ · $\tan(\alpha) = \frac{\sin(\alpha)}{\cos(\alpha)}$ · $\cos(2\alpha) = \cos^2(\alpha)-\sin^2(\alpha) = 2\cos^2(\alpha)-1 = 1 - 2\sin^2(\alpha)$.`,
      },
      {
        term: r`Die drei Symmetrie-Schlüssel für Gleichungen`,
        detail: r`Sinus: $x_2 = \pi - x_1$ (Periode $+2k\pi$) · Kosinus: $x_2 = 2\pi - x_1$ (Periode $+2k\pi$) · Tangens: nur $x_1$ (Periode $+k\pi$).`,
      },
    ],
    visualWidget: 'trig_formulas_and_quiz',
    examTip: r`Öffne direkt nach dem Selbsttest die „Probetests“: Dort findest du echte Schularbeits- und Buchaufgaben zu goniometrischen Gleichungen mit ausführlichen Schul-Rechenwegen und eigener Formel-Tastatur!`,
  },
];

export const TRIGONOMETRY_MINDMAP: MindmapNode = {
  id: 'trig-root',
  title: 'Trigonometrie – Teil 1',
  summary:
    'Von der Geometrie am Einheitskreis über Graphen, Arcusfunktionen und Summensätze bis zum sicheren Lösen goniometrischer Gleichungen mit goniometrischen Beziehungen.',
  children: [
    {
      id: 'tm-circle',
      title: 'Einheitskreis & Bogenmaß',
      summary: r`$P(\cos\alpha \mid \sin\alpha)$ auf $r = 1$, $\tan(\alpha) = \frac{\sin(\alpha)}{\cos(\alpha)}$, Umrechnung Grad $\leftrightarrow$ Radiant ($360^\circ = 2\pi$) und Vorzeichen der 4 Quadranten.`,
      children: [
        {
          id: 'tm-c1',
          title: 'Sonderwinkel',
          summary: r`$0^\circ = 0$ · $30^\circ = \frac{\pi}{6}$ · $45^\circ = \frac{\pi}{4}$ · $60^\circ = \frac{\pi}{3}$ · $90^\circ = \frac{\pi}{2}$ · $180^\circ = \pi$.`,
        },
        {
          id: 'tm-c2',
          title: 'Pythagoras am Kreis',
          summary: r`$\sin^2(\alpha) + \cos^2(\alpha) = 1$ verbindet Sinus und Kosinus direkt und löst gemischte quadratische Gleichungen.`,
        },
      ],
    },
    {
      id: 'tm-graphs',
      title: 'Funktionen sin, cos & tan',
      summary:
        'Eigenschaften, Definitions- und Wertebereiche, Periodizität und Symmetrie auf der Bogenmaß-Achse.',
      children: [
        {
          id: 'tm-g1',
          title: 'Sinus & Kosinus',
          summary: r`$D_f = \mathbb{R}$, $W_f = [-1;\, 1]$, $p = 2\pi$. $\sin$ ungerade, $\cos$ gerade mit $\cos(x) = \sin\left(x + \frac{\pi}{2}\right)$.`,
        },
        {
          id: 'tm-g2',
          title: 'Tangens & Polstellen',
          summary: r`$D_f = \mathbb{R} \setminus \left\{\frac{(2k+1)\pi}{2}\right\}$, $W_f = \mathbb{R}$, Periode $p = \pi$, ungerade, Asymptoten bei $\cos(x) = 0$.`,
        },
      ],
    },
    {
      id: 'tm-wave',
      title: 'Allgemeine Sinusfunktion',
      summary: r`$y = a \cdot \sin(b\cdot x + c) + d$ (bzw. $y(t) = A \cdot \sin(\omega t + \varphi)$) mit Amplitude $|a|$, Periode $p = \frac{2\pi}{|b|}$ und Startphase $x_0 = -\frac{c}{b}$.`,
      children: [
        {
          id: 'tm-w1',
          title: 'Modell „High Roller“',
          summary: r`$h(t) = 260\cdot\sin\left(\frac{\pi}{900}t - \frac{\pi}{2}\right) + 290 \implies$ Durchmesser $520\,\text{ft}$, Umlaufdauer $1800\,\text{s} = 30\,\text{min}$.`,
        },
      ],
    },
    {
      id: 'tm-arc-sum',
      title: 'Arcusfunktionen & Summensätze',
      summary:
        'Umkehrung auf eingeschränkten Intervallen und exakte Zerlegung/Umformung mittels Additionstheoremen.',
      children: [
        {
          id: 'tm-a1',
          title: 'arcsin, arccos, arctan',
          summary: r`$\arcsin \to \left[-\frac{\pi}{2};\, \frac{\pi}{2}\right]$, $\arccos \to [0;\, \pi]$, $\arctan \to \left]-\frac{\pi}{2};\, \frac{\pi}{2}\right[$.`,
        },
        {
          id: 'tm-a2',
          title: 'Summen- & Doppelwinkelformeln',
          summary: r`$\sin(2\alpha) = 2\sin\alpha\cos\alpha$ und $\cos(2\alpha) = \cos^2\alpha - \sin^2\alpha = 2\cos^2\alpha - 1 = 1 - 2\sin^2\alpha$.`,
        },
      ],
    },
    {
      id: 'tm-eq',
      title: 'Goniometrische Gleichungen',
      summary:
        'Erst über goniometrische Beziehungen (Pythagoras, Doppelwinkel, Tangens) vereinheitlichen, dann mit Symmetrie, Periode oder Ausklammern lösen.',
      children: [
        {
          id: 'tm-e1',
          title: 'Umformungs-Tricks',
          summary: r`$\sin^2 = 1 - \cos^2$ + Substitution $z = \cos(x)$ | $\cos^2 - \sin^2 = \cos(2x)$ | $a\sin(kx) = b\cos(kx) \implies \tan(kx) = \frac{a}{b}$.`,
        },
        {
          id: 'tm-e2',
          title: 'Goldene Regel',
          summary: r`Nie durch $\sin(x)$ oder $\cos(x)$ kürzen (immer $= 0$ setzen & ausklammern!) und RAD vs. DEG gemäß $G$ prüfen.`,
        },
      ],
    },
  ],
};

const VARIANT_A_OPEN: OpenQuestion[] = [
  // --- SEKTION 1: RECHNUNGEN (5 echte Prüfungsaufgaben) ---
  {
    id: 'mt-a-calc-1',
    section: 'rechnungen',
    prompt: r`Löse die goniometrische Gleichung $2\sin^2(x) = 3\cos(x) + 3$ in der Grundmenge $G = [0;\, 2\pi[$ mithilfe einer passenden goniometrischen Beziehung (alle Lösungen exakt als Brüche mit $\pi$ angeben).`,
    sampleAnswer: r`Wir ersetzen $\sin^2(x) = 1 - \cos^2(x)$, damit nur noch $\cos(x)$ vorkommt:
$$\begin{aligned}
2\sin^2(x) &= 3\cos(x) + 3 \\
2\left(1 - \cos^2(x)\right) &= 3\cos(x) + 3 \\
2 - 2\cos^2(x) &= 3\cos(x) + 3 \\
0 &= 2\cos^2(x) + 3\cos(x) + 1
\end{aligned}$$
Substitution $z = \cos(x)$:
$$\begin{aligned}
z_{1,2} &= \frac{-3 \pm \sqrt{9 - 8}}{4} = \frac{-3 \pm 1}{4} \\
z_1 &= -\frac{1}{2} \\
z_2 &= -1
\end{aligned}$$
Rücksubstitution in $G = [0;\, 2\pi[$:
$$\begin{aligned}
\cos(x) &= -\frac{1}{2} \implies x_1 = \frac{2\pi}{3},\quad x_2 = \frac{4\pi}{3} \\
\cos(x) &= -1 \implies x_3 = \pi \\[4pt]
\mathbb{L} &= \left\{\frac{2\pi}{3};\; \pi;\; \frac{4\pi}{3}\right\}
\end{aligned}$$`,
    keywords: [
      { label: r`Umformung mit $\sin^2(x) = 1 - \cos^2(x)$`, patterns: ['1 - cos', 'cos2', '2z2 + 3z + 1', 'z1 = -1'], points: 2 },
      { label: r`Lösungen $z_1 = -\frac{1}{2}$ und $z_2 = -1$`, patterns: ['-0,5', '-1/2', 'pi'], points: 1.5 },
      { label: r`Exakte Winkel $\frac{2\pi}{3}$, $\pi$ und $\frac{4\pi}{3}$`, patterns: ['2pi/3', '2pi 3', '4pi/3', '4pi 3'], points: 2.5 },
    ],
    maxPoints: 6,
  },
  {
    id: 'mt-a-calc-2',
    section: 'rechnungen',
    prompt: r`Löse die goniometrische Gleichung $\cos^2(x) - \sin^2(x) = 0{,}5$ für $G = [0;\, 2\pi[$ mithilfe einer Doppelwinkelformel exakt (als Brüche mit $\pi$).`,
    sampleAnswer: r`Mit der Doppelwinkelformel $\cos^2(x) - \sin^2(x) = \cos(2x)$ wird die Gleichung sofort lösbar:
$$\begin{aligned}
\cos^2(x) - \sin^2(x) &= 0{,}5 \\
\cos(2x) &= \frac{1}{2}
\end{aligned}$$
Basiswinkel + Periode aufstellen und durch $2$ dividieren:
$$\begin{aligned}
2x_1 &= \frac{\pi}{3} + k\cdot 2\pi \\
x_1(k) &= \frac{\pi}{6} + k\cdot \pi \\[4pt]
2x_2 &= \frac{5\pi}{3} + k\cdot 2\pi \\
x_2(k) &= \frac{5\pi}{6} + k\cdot \pi
\end{aligned}$$
Einsetzen von $k = 0$ und $k = 1$ liefert alle vier Lösungen in $[0;\, 2\pi[$:
$$\begin{aligned}
\mathbb{L} = \left\{\frac{\pi}{6};\; \frac{5\pi}{6};\; \frac{7\pi}{6};\; \frac{11\pi}{6}\right\}
\end{aligned}$$`,
    keywords: [
      { label: r`Doppelwinkel $\cos^2(x) - \sin^2(x) = \cos(2x)$`, patterns: ['cos 2x', 'cos(2x)', 'pi/3'], points: 2 },
      { label: r`Erstes Paar $\frac{\pi}{6}$ und $\frac{5\pi}{6}$`, patterns: ['pi/6', 'pi 6', '5pi/6', '5pi 6'], points: 2 },
      { label: r`Zweites Paar ($+\pi$): $\frac{7\pi}{6}$ und $\frac{11\pi}{6}$`, patterns: ['7pi/6', '7pi 6', '11pi/6', '11pi 6'], points: 2 },
    ],
    maxPoints: 6,
  },
  {
    id: 'mt-a-calc-3',
    section: 'rechnungen',
    prompt: r`Löse die Gleichung $2\sin(0{,}5x) = \cos(0{,}5x)$ für $G = [0;\, 2\pi[$ (RAD-Modus, auf zwei Nachkommastellen runden).`,
    sampleAnswer: r`Da $\cos(0{,}5x) = 0$ zu $2\cdot(\pm 1) = 0$ (Widerspruch) führen würde, darf durch $\cos(0{,}5x)$ dividiert werden:
$$\begin{aligned}
2\sin(0{,}5x) &= \cos(0{,}5x) &&\mid : \cos(0{,}5x) \text{ und } : 2 \\
\frac{\sin(0{,}5x)}{\cos(0{,}5x)} &= \frac{1}{2} \\
\tan(0{,}5x) &= 0{,}5
\end{aligned}$$
Mit $\arctan(0{,}5)$ im RAD-Modus und Periode $+k\cdot\pi$:
$$\begin{aligned}
0{,}5x &= \arctan(0{,}5) + k\cdot\pi \\
0{,}5x &\approx 0{,}4636 + k\cdot\pi &&\mid \cdot 2 \\
x &\approx 0{,}9273 + k\cdot 2\pi
\end{aligned}$$
In $G = [0;\, 2\pi[ \approx [0;\, 6{,}28[$ liegt nur $k = 0$:
$$\begin{aligned}
\mathbb{L} \approx \{0{,}93\}
\end{aligned}$$`,
    keywords: [
      { label: r`Umformen auf $\tan(0{,}5x) = \frac{1}{2}$`, patterns: ['tan', '0,5', '1/2'], points: 2 },
      { label: r`Zwischenwert $0{,}5x \approx 0{,}464$`, patterns: ['0,46', '0.46'], points: 1 },
      { label: r`Lösung $x \approx 0{,}93$`, patterns: ['0,93', '0.93', '0,927'], points: 2 },
    ],
    maxPoints: 5,
  },
  {
    id: 'mt-a-calc-4',
    section: 'rechnungen',
    prompt: r`Löse die goniometrische Gleichung $\sin(2x) = 0{,}3$ für die Grundmenge $G = [0;\, 360^\circ[$ (DEG-Modus, alle Lösungen auf zwei Nachkommastellen runden).`,
    sampleAnswer: r`Basiswinkel im DEG-Modus bestimmen und Periode $+k\cdot 360^\circ$ vor dem Teilen ergänzen:
$$\begin{aligned}
2x_1 &= \arcsin(0{,}3) + k\cdot 360^\circ \\
2x_1 &\approx 17{,}46^\circ + k\cdot 360^\circ \\
x_1(k) &\approx 8{,}73^\circ + k\cdot 180^\circ \\[4pt]
2x_2 &= \left(180^\circ - 17{,}46^\circ\right) + k\cdot 360^\circ \\
2x_2 &\approx 162{,}54^\circ + k\cdot 360^\circ \\
x_2(k) &\approx 81{,}27^\circ + k\cdot 180^\circ
\end{aligned}$$
Für $k = 0$ und $k = 1$ ergeben sich alle vier Lösungen in $[0;\, 360^\circ[$:
$$\begin{aligned}
\mathbb{L} \approx \{8{,}73^\circ;\; 81{,}27^\circ;\; 188{,}73^\circ;\; 261{,}27^\circ\}
\end{aligned}$$`,
    keywords: [
      { label: r`Basiswinkel $17{,}46^\circ$ und $162{,}54^\circ$`, patterns: ['17,46', '17.46', '162,54', '162.54'], points: 2 },
      { label: r`Erstes Paar $8{,}73^\circ$ & $81{,}27^\circ$`, patterns: ['8,73', '8.73', '81,27', '81.27'], points: 2 },
      { label: r`Zweites Paar ($+180^\circ$): $188{,}73^\circ$ & $261{,}27^\circ$`, patterns: ['188,73', '188.73', '261,27', '261.27'], points: 2 },
    ],
    maxPoints: 6,
  },
  {
    id: 'mt-a-calc-5',
    section: 'rechnungen',
    prompt: r`Berechne $\sin(75^\circ)$ exakt mithilfe des 1. Summensatzes (zerlege $75^\circ = 45^\circ + 30^\circ$, ohne Dezimalrundung im Rechenweg).`,
    sampleAnswer: r`Anwenden des 1. Summensatzes für $\sin(\alpha + \beta)$:
$$\begin{aligned}
\sin(75^\circ) &= \sin(45^\circ + 30^\circ) \\
&= \sin(45^\circ)\cdot\cos(30^\circ) + \cos(45^\circ)\cdot\sin(30^\circ) \\
&= \frac{\sqrt{2}}{2}\cdot\frac{\sqrt{3}}{2} + \frac{\sqrt{2}}{2}\cdot\frac{1}{2} \\
&= \frac{\sqrt{6}}{4} + \frac{\sqrt{2}}{4} \\
&= \frac{\sqrt{6} + \sqrt{2}}{4} \approx 0{,}966
\end{aligned}$$`,
    keywords: [
      { label: r`Zerlegung $45^\circ + 30^\circ$ & 1. Summensatz`, patterns: ['45', '30', 'sin 45', 'cos 30'], points: 2 },
      { label: r`Exaktes Ergebnis $\frac{\sqrt{6} + \sqrt{2}}{4}$`, patterns: ['wurzel 6', '0,966', '0.966'], points: 2.5 },
    ],
    maxPoints: 4.5,
  },
  // --- SEKTION 2: THEORIEFRAGEN (5 Aufgaben) ---
  {
    id: 'mt-a-theo-1',
    section: 'theorie',
    prompt: r`Wie geht man vor, wenn in einer goniometrischen Gleichung sowohl $\sin^2(x)$ als auch $\cos(x)$ vorkommen (z. B. $2\sin^2(x) = 3\cos(x) + 3$)? Erkläre das Prinzip der Umformung und Substitution.`,
    sampleAnswer: r`Man nutzt den trigonometrischen Pythagoras:
$$\sin^2(x) + \cos^2(x) = 1 \implies \sin^2(x) = 1 - \cos^2(x)$$
Damit ersetzt man $\sin^2(x)$, sodass die gesamte Gleichung nur noch $\cos(x)$ enthält. Anschließend substituiert man $z = \cos(x)$, löst die entstehende quadratische Gleichung nach $z_1, z_2$ und bestimmt bei der Rücksubstitution über $\arccos(z)$ und die Symmetrie $2\pi - x_1$ alle Lösungen im gesuchten Intervall.`,
    keywords: [
      { label: r`Pythagoras $\sin^2(x) = 1 - \cos^2(x)$ einsetzen`, patterns: ['1 - cos', 'pythagoras', 'ersetz'], points: 2 },
      { label: r`Substitution $z = \cos(x)$ & quadratisch lösen + Rücksubstitution`, patterns: ['substitu', 'quadratisch', 'ruecksubstitu'], points: 2.5 },
    ],
    maxPoints: 4.5,
  },
  {
    id: 'mt-a-theo-2',
    section: 'theorie',
    prompt: r`Warum darf man bei einer Gleichung wie $\sin(x) = \tan(x)$ NICHT einfach durch $\sin(x)$ dividieren? Wie löst man solche Gleichungen stattdessen richtig?`,
    sampleAnswer: r`Teilt man durch $\sin(x)$, würde man durch $0$ dividieren, sobald $\sin(x) = 0$ ist — dadurch verliert man genau diese echten Lösungen ($x = 0$ und $x = \pi$)! Stattdessen ersetzt man $\tan(x) = \frac{\sin(x)}{\cos(x)}$, bringt alles auf eine Seite und klammert $\sin(x)$ aus:
$$\sin(x)\cdot\left(1 - \frac{1}{\cos(x)}\right) = 0$$
Mit dem Satz vom Nullprodukt prüft man beide Faktoren einzeln (inklusive Check $\cos(x) \neq 0$).`,
    keywords: [
      { label: 'Division durch 0 / Verlust der Lösungen sin(x) = 0', patterns: ['null', 'verlier', 'durch 0'], points: 2 },
      { label: 'Auf eine Seite bringen & sin(x) ausklammern (Nullprodukt)', patterns: ['ausklammer', 'faktorisier', 'nullprodukt'], points: 2.5 },
    ],
    maxPoints: 4.5,
  },
  {
    id: 'mt-a-theo-3',
    section: 'theorie',
    prompt: r`Vergleiche $y = \sin(x)$, $y = \cos(x)$ und $y = \tan(x)$ hinsichtlich Definitionsbereich $D_f$, Wertebereich $W_f$, Periode $p$ und Symmetrie.`,
    sampleAnswer: r`$$\begin{aligned}
\sin(x):\quad & D_f = \mathbb{R}, \quad W_f = [-1;\, 1], \quad p = 2\pi, \quad \text{ungerade } (\sin(-x) = -\sin(x)) \\
\cos(x):\quad & D_f = \mathbb{R}, \quad W_f = [-1;\, 1], \quad p = 2\pi, \quad \text{gerade } (\cos(-x) = \cos(x)) \\
\tan(x):\quad & D_f = \mathbb{R} \setminus \left\{\frac{(2k+1)\cdot\pi}{2} \;\middle|\; k \in \mathbb{Z}\right\}, \quad W_f = \mathbb{R}, \quad p = \pi, \quad \text{ungerade}
\end{aligned}$$`,
    keywords: [
      { label: 'sin & cos: D=ℝ, W=[−1;1], p=2π (sin ungerade, cos gerade)', patterns: ['2pi', 'gerade', 'ungerade'], points: 2 },
      { label: 'tan: Polstellen bei cos(x)=0, W=ℝ, Periode p=π', patterns: ['polstelle', 'asymptote', 'p = pi', 'periode pi'], points: 3 },
    ],
    maxPoints: 5,
  },
  {
    id: 'mt-a-theo-4',
    section: 'theorie',
    prompt: r`Welche Bedeutung haben die vier Parameter $a, b, c$ und $d$ in der allgemeinen Sinusfunktion $y = a \cdot \sin(b\cdot x + c) + d$? Gib auch die Formeln für die Periode $p$ und die Nullstelle $x_0$ (für $d = 0$) an.`,
    sampleAnswer: r`$|a|$ ist die Amplitude (Auslenkung nach oben/unten, $a < 0$ spiegelt). $b$ streckt bzw. staucht in $x$-Richtung und legt die Periode fest:
$$p = \frac{2\pi}{|b|}$$
$c$ sorgt für die Phasenverschiebung entlang der $x$-Achse; aus $b\cdot x + c = 0$ folgt:
$$x_0 = -\frac{c}{b}$$
$d$ verschiebt die Mittellinie vertikal nach oben oder unten ($W_f = [d - |a|;\, d + |a|]$).`,
    keywords: [
      { label: 'Amplitude |a| & vertikale Verschiebung d', patterns: ['amplitude', 'mittellinie', 'ruhelage'], points: 2 },
      { label: r`Periode $p = \frac{2\pi}{b}$ & Nullstelle $x_0 = -\frac{c}{b}$`, patterns: ['2pi/b', '2pi b', '-c/b', '-c b'], points: 2 },
    ],
    maxPoints: 4,
  },
  {
    id: 'mt-a-theo-5',
    section: 'theorie',
    prompt: r`Warum muss man bei einer Gleichung wie $\sin(2x) = 0{,}3$ zuerst die Periode $+k\cdot 2\pi$ (bzw. $+k\cdot 360^\circ$) ergänzen und erst DANACH durch $2$ dividieren?`,
    sampleAnswer: r`Weil sich beim Teilen durch $2$ auch die Periodenlänge halbiert ($360^\circ : 2 = 180^\circ$ bzw. $2\pi : 2 = \pi$). Vergisst man das, übersieht man die zweite Hälfte aller Lösungen im Intervall $G$ (bei $\sin(2x) = 0{,}3$ in $[0;\, 360^\circ[$ gäbe es dann nur $2$ statt der tatsächlichen $4$ Lösungen)!`,
    keywords: [
      { label: 'Periode halbiert sich beim Teilen mit', patterns: ['halbiert', 'geteilt', 'periode'], points: 2 },
      { label: 'Ohne Periode übersieht man die weiteren Lösungen im Intervall', patterns: ['uebersieht', 'verliert', 'weitere loesung', '4 loesung'], points: 2 },
    ],
    maxPoints: 4,
  },
  // --- SEKTION 3: BEISPIELE (4 Aufgaben) ---
  {
    id: 'mt-a-ex-1',
    section: 'beispiele',
    prompt: r`Buch-Beispiel 5.100e (Gleichung mit Doppelwinkelformel): Löse $\cos(2x) - \cos(x) = 0$ in $G = [0;\, 2\pi[$ exakt mithilfe einer geeigneten Doppelwinkelformel für $\cos(2x)$.`,
    sampleAnswer: r`Wir ersetzen $\cos(2x)$ durch die reine Kosinus-Form $\cos(2x) = 2\cos^2(x) - 1$:
$$\begin{aligned}
\cos(2x) - \cos(x) &= 0 \\
2\cos^2(x) - \cos(x) - 1 &= 0
\end{aligned}$$
Mit Substitution $z = \cos(x)$:
$$\begin{aligned}
z_{1,2} &= \frac{1 \pm \sqrt{1 + 8}}{4} = \frac{1 \pm 3}{4} \\
z_1 &= 1, \qquad z_2 = -\frac{1}{2}
\end{aligned}$$
Rücksubstitution in $G = [0;\, 2\pi[$:
$$\begin{aligned}
\cos(x) &= 1 \implies x_1 = 0 \\
\cos(x) &= -\frac{1}{2} \implies x_2 = \frac{2\pi}{3}, \qquad x_3 = \frac{4\pi}{3} \\[4pt]
\mathbb{L} &= \left\{0;\; \frac{2\pi}{3};\; \frac{4\pi}{3}\right\}
\end{aligned}$$`,
    keywords: [
      { label: r`Doppelwinkel $\cos(2x) = 2\cos^2(x) - 1$`, patterns: ['2cos', '2 cos', '2z2 - z - 1'], points: 2 },
      { label: r`Lösungen $z_1 = 1$, $z_2 = -\frac{1}{2}$`, patterns: ['z = 1', 'z1 = 1', '-0,5', '-1/2'], points: 1.5 },
      { label: r`Lösungsmenge $\{0;\, \frac{2\pi}{3};\, \frac{4\pi}{3}\}$`, patterns: ['2pi/3', '2pi 3', '4pi/3', '4pi 3'], points: 2.5 },
    ],
    maxPoints: 6,
  },
  {
    id: 'mt-a-ex-2',
    section: 'beispiele',
    prompt: r`Buch-Beispiel 5.101 („The High Roller“ Riesenrad): Die Gondelhöhe folgt $h(t) = 260 \cdot \sin\left(\frac{\pi}{900}\cdot t - \frac{\pi}{2}\right) + 290$ ($t$ in $\text{s}$, $h$ in $\text{ft}$). Berechne 1) den Raddurchmesser, 2) die Umlaufdauer in Minuten und 3) wann ein Fahrgast nach dem 1. Foto bei $t_1 = 10\,\text{min}$ auf dem Weg nach unten erneut dieselbe Höhe erreicht.`,
    sampleAnswer: r`$$\begin{aligned}
\text{1)}\quad r &= 260\,\text{ft} \implies d_{\text{Rad}} = 2 \cdot 260\,\text{ft} = 520\,\text{ft} \approx 158{,}5\,\text{m} \\[4pt]
\text{2)}\quad T &= \frac{2\pi}{b} = \frac{2\pi}{\frac{\pi}{900}} = 1800\,\text{s} = 30\,\text{min} \\[4pt]
\text{3)}\quad t_2 &= T - t_1 = 30\,\text{min} - 10\,\text{min} = 20\,\text{min} \;(= 1200\,\text{s})
\end{aligned}$$`,
    keywords: [
      { label: 'Raddurchmesser 520 ft (2 · 260 ft)', patterns: ['520'], points: 2 },
      { label: 'Umlaufdauer T = 1800 s = 30 min', patterns: ['1800', '30 min'], points: 2 },
      { label: 'Zweiter Zeitpunkt t₂ = 20 min (1200 s)', patterns: ['20 min', '1200'], points: 2 },
    ],
    maxPoints: 6,
  },
  {
    id: 'mt-a-ex-3',
    section: 'beispiele',
    prompt: r`Umformungs-Beweise (Buch 5.46b & 5.47): Vereinfache bzw. beweise Schritt für Schritt: a) $\left(\sin(\alpha) + \cos(\alpha)\right)^2 = 1 + \sin(2\alpha)$ und b) $\frac{\sin(\alpha) + \sin(\beta)}{\cos(\alpha) + \cos(\beta)} = \tan\left(\frac{\alpha + \beta}{2}\right)$.`,
    sampleAnswer: r`$$\begin{aligned}
\text{a)}\quad \left(\sin(\alpha) + \cos(\alpha)\right)^2 &= \sin^2(\alpha) + 2\sin(\alpha)\cos(\alpha) + \cos^2(\alpha) \\
&= \left(\sin^2(\alpha) + \cos^2(\alpha)\right) + 2\sin(\alpha)\cos(\alpha) \\
&= 1 + \sin(2\alpha) \\[6pt]
\text{b)}\quad \frac{\sin(\alpha) + \sin(\beta)}{\cos(\alpha) + \cos(\beta)} &= \frac{2\cdot\sin\left(\frac{\alpha+\beta}{2}\right)\cdot\cos\left(\frac{\alpha-\beta}{2}\right)}{2\cdot\cos\left(\frac{\alpha+\beta}{2}\right)\cdot\cos\left(\frac{\alpha-\beta}{2}\right)} \\
&= \frac{\sin\left(\frac{\alpha+\beta}{2}\right)}{\cos\left(\frac{\alpha+\beta}{2}\right)} = \tan\left(\frac{\alpha+\beta}{2}\right)
\end{aligned}$$`,
    keywords: [
      { label: r`a) Binom + Pythagoras + $\sin(2\alpha)$`, patterns: ['1 + sin 2', '1 + sin(2', 'sin 2alpha'], points: 2.5 },
      { label: r`b) 2. Summensatz & Kürzen von $2\cos\left(\frac{\alpha-\beta}{2}\right)$`, patterns: ['kuerz', 'summensatz', 'tan'], points: 2.5 },
    ],
    maxPoints: 5,
  },
  {
    id: 'mt-a-ex-4',
    section: 'beispiele',
    prompt: r`Rechnen ohne Winkel (Buch 5.39): Für einen spitzen Winkel $\alpha$ im 1. Quadranten ist $\sin(\alpha) = 0{,}6$ gegeben. Berechne $\cos(\alpha)$ und $\tan(\alpha)$ exakt ohne Arcusfunktionen.`,
    sampleAnswer: r`Mithilfe des trigonometrischen Pythagoras ($\cos(\alpha) > 0$ im 1. Quadranten):
$$\begin{aligned}
\sin^2(\alpha) + \cos^2(\alpha) &= 1 \\
\cos^2(\alpha) &= 1 - 0{,}6^2 = 1 - 0{,}36 = 0{,}64 \\
\cos(\alpha) &= \sqrt{0{,}64} = 0{,}8 = \frac{4}{5} \\[4pt]
\tan(\alpha) &= \frac{\sin(\alpha)}{\cos(\alpha)} = \frac{0{,}6}{0{,}8} = \frac{3}{4} = 0{,}75
\end{aligned}$$`,
    keywords: [
      { label: r`$\cos(\alpha) = \sqrt{1 - 0{,}36} = 0{,}8$`, patterns: ['0,8', '0.8', '4/5'], points: 2 },
      { label: r`$\tan(\alpha) = \frac{0{,}6}{0{,}8} = 0{,}75$`, patterns: ['0,75', '0.75', '3/4'], points: 2 },
    ],
    maxPoints: 4,
  },
];

const VARIANT_B_OPEN: OpenQuestion[] = [
  // --- SEKTION 1: RECHNUNGEN (5 echte Prüfungsaufgaben) ---
  {
    id: 'mt-b-calc-1',
    section: 'rechnungen',
    prompt: r`Löse die Gleichung $\cos^2(x) = 1 - \sin(x)$ in $G = [0;\, 2\pi[$ exakt mithilfe einer goniometrischen Beziehung (alle Lösungen als Brüche mit $\pi$ angeben).`,
    sampleAnswer: r`Ersetze $\cos^2(x) = 1 - \sin^2(x)$ und klammere $\sin(x)$ aus:
$$\begin{aligned}
\cos^2(x) &= 1 - \sin(x) \\
1 - \sin^2(x) &= 1 - \sin(x) &&\mid - 1 + \sin^2(x) \\
0 &= \sin^2(x) - \sin(x) \\
0 &= \sin(x)\cdot\left(\sin(x) - 1\right)
\end{aligned}$$
Satz vom Nullprodukt in $G = [0;\, 2\pi[$:
$$\begin{aligned}
\text{Fall 1:}\quad \sin(x) &= 0 \implies x_1 = 0, \qquad x_2 = \pi \\
\text{Fall 2:}\quad \sin(x) &= 1 \implies x_3 = \frac{\pi}{2} \\[4pt]
\mathbb{L} &= \left\{0;\; \frac{\pi}{2};\; \pi\right\}
\end{aligned}$$`,
    keywords: [
      { label: r`Pythagoras $\cos^2(x) = 1 - \sin^2(x)$ & Ausklammern`, patterns: ['1 - sin', 'sin2', 'ausklammer'], points: 2 },
      { label: r`Lösungen $0$, $\frac{\pi}{2}$ und $\pi$`, patterns: ['pi/2', 'pi 2', 'pi', '0'], points: 3 },
    ],
    maxPoints: 5,
  },
  {
    id: 'mt-b-calc-2',
    section: 'rechnungen',
    prompt: r`Löse die goniometrische Gleichung $\sin(x) = \tan(x)$ in $G = [0;\, 2\pi[$ exakt (inklusive Definitionsbereich-Check für $\tan(x)$).`,
    sampleAnswer: r`Definitionsbereich: $\cos(x) \neq 0$, also $x \neq \frac{\pi}{2}$ und $x \neq \frac{3\pi}{2}$. Ersetze $\tan(x) = \frac{\sin(x)}{\cos(x)}$ und klammere aus (NICHT dividieren!):
$$\begin{aligned}
\sin(x) &= \frac{\sin(x)}{\cos(x)} &&\mid - \frac{\sin(x)}{\cos(x)} \\
\sin(x)\cdot\left(1 - \frac{1}{\cos(x)}\right) &= 0
\end{aligned}$$
Nullprodukt prüfen:
$$\begin{aligned}
\text{Fall 1:}\quad \sin(x) &= 0 \implies x_1 = 0, \qquad x_2 = \pi \\
\text{Fall 2:}\quad \cos(x) &= 1 \implies x = 0 \\[4pt]
\mathbb{L} &= \left\{0;\; \pi\right\}
\end{aligned}$$`,
    keywords: [
      { label: r`Faktorisieren $\sin(x)\cdot\left(1 - \frac{1}{\cos(x)}\right) = 0$`, patterns: ['ausklammer', '1/cos', '1 - 1'], points: 2.5 },
      { label: r`Lösungsmenge $\{0;\, \pi\}$ & Check $\cos(x) \neq 0$`, patterns: ['pi', 'nicht definiert', 'cos x'], points: 2.5 },
    ],
    maxPoints: 5,
  },
  {
    id: 'mt-b-calc-3',
    section: 'rechnungen',
    prompt: r`Löse die Gleichung $5\cdot\cos(3x) = 2\cdot\sin(3x)$ in $G = [0;\, 2\pi[$ mithilfe der Tangens-Beziehung (RAD-Modus, alle $6$ Lösungen auf zwei Nachkommastellen runden).`,
    sampleAnswer: r`Division durch $2\cos(3x)$ (da $\cos(3x) = 0$ keine Lösung ist):
$$\begin{aligned}
5\cdot\cos(3x) &= 2\cdot\sin(3x) &&\mid : \left(2\cos(3x)\right) \\
\frac{5}{2} &= \frac{\sin(3x)}{\cos(3x)} \\
\tan(3x) &= 2{,}5
\end{aligned}$$
Hauptwert im RAD-Modus und Periode $+k\cdot\pi$ durch $3$ teilen:
$$\begin{aligned}
3x &= \arctan(2{,}5) + k\cdot\pi \\
3x &\approx 1{,}1903 + k\cdot\pi &&\mid : 3 \\
x &\approx 0{,}3968 + k\cdot\frac{\pi}{3} \approx 0{,}3968 + k\cdot 1{,}0472
\end{aligned}$$
Für $k = 0, 1, 2, 3, 4, 5$ liegen $6$ Lösungen in $[0;\, 2\pi[$:
$$\begin{aligned}
\mathbb{L} \approx \{0{,}40;\; 1{,}44;\; 2{,}49;\; 3{,}54;\; 4{,}59;\; 5{,}63\}
\end{aligned}$$`,
    keywords: [
      { label: r`Umformen zu $\tan(3x) = 2{,}5$`, patterns: ['tan', '2,5', '5/2'], points: 2 },
      { label: r`Periode $\frac{\pi}{3}$ ($\approx 1{,}05$) korrekt geteilt`, patterns: ['1,19', '0,40', '0,39', 'pi/3'], points: 2 },
      { label: 'Alle weiteren Lösungen in [0; 2π[ (z. B. 1,44; 2,49; ...; 5,63)', patterns: ['1,44', '2,49', '3,54', '4,59', '5,63'], points: 2 },
    ],
    maxPoints: 6,
  },
  {
    id: 'mt-b-calc-4',
    section: 'rechnungen',
    prompt: r`Löse $\tan\left(x - \frac{\pi}{3}\right) = 2{,}5$ in $G = [0;\, 2\pi[$ (RAD-Modus, auf zwei Nachkommastellen runden).`,
    sampleAnswer: r`$$\begin{aligned}
\tan\left(x - \frac{\pi}{3}\right) &= 2{,}5 \\
x - \frac{\pi}{3} &= \arctan(2{,}5) + k\cdot\pi \\
x - \frac{\pi}{3} &\approx 1{,}1903 + k\cdot\pi &&\mid + \frac{\pi}{3} \\
x &\approx 1{,}1903 + 1{,}0472 + k\cdot\pi \\
x &\approx 2{,}2375 + k\cdot\pi
\end{aligned}$$
Für $k = 0$ und $k = 1$ in $G = [0;\, 2\pi[$:
$$\begin{aligned}
x_1 &\approx 2{,}24 \\
x_2 &\approx 2{,}2375 + 3{,}1416 \approx 5{,}38 \\[4pt]
\mathbb{L} &\approx \{2{,}24;\; 5{,}38\}
\end{aligned}$$`,
    keywords: [
      { label: r`$\arctan(2{,}5) \approx 1{,}19$ und $+\frac{\pi}{3}$`, patterns: ['1,19', '1.19', 'pi/3'], points: 2 },
      { label: r`Lösungen $2{,}24$ und $5{,}38$`, patterns: ['2,24', '2.24', '5,38', '5.38'], points: 3 },
    ],
    maxPoints: 5,
  },
  {
    id: 'mt-b-calc-5',
    section: 'rechnungen',
    prompt: r`Löse $\cos(x + 20^\circ) = 0{,}25$ in der Grundmenge $G = [0;\, 360^\circ[$ (DEG-Modus, auf zwei Nachkommastellen runden).`,
    sampleAnswer: r`Setze $u = x + 20^\circ$ und bilde beide Kosinus-Symmetrieäste:
$$\begin{aligned}
u_1 &= \arccos(0{,}25) \approx 75{,}52^\circ \\
x_1 + 20^\circ &\approx 75{,}52^\circ \\
x_1 &\approx 55{,}52^\circ \\[4pt]
u_2 &= 360^\circ - 75{,}52^\circ = 284{,}48^\circ \\
x_2 + 20^\circ &\approx 284{,}48^\circ \\
x_2 &\approx 264{,}48^\circ \\[4pt]
\mathbb{L} &\approx \{55{,}52^\circ;\; 264{,}48^\circ\}
\end{aligned}$$`,
    keywords: [
      { label: r`Basiswinkel $u_1 \approx 75{,}52^\circ$ und $u_2 \approx 284{,}48^\circ$`, patterns: ['75,52', '75.52', '284,48', '284.48'], points: 2 },
      { label: r`Lösungen $x_1 \approx 55{,}52^\circ$ und $x_2 \approx 264{,}48^\circ$`, patterns: ['55,52', '55.52', '264,48', '264.48'], points: 3 },
    ],
    maxPoints: 5,
  },
  // --- SEKTION 2: THEORIEFRAGEN (5 Aufgaben) ---
  {
    id: 'mt-b-theo-1',
    section: 'theorie',
    prompt: r`Erkläre die drei Formen der Doppelwinkelformel für $\cos(2x)$ und begründe anhand eines Beispiels, wann man welche Variante in Gleichungen nutzt.`,
    sampleAnswer: r`$$\cos(2x) = \cos^2(x) - \sin^2(x) = 2\cos^2(x) - 1 = 1 - 2\sin^2(x)$$
Bei $\cos^2(x) - \sin^2(x) = 0{,}5$ zieht man rückwärts zu $\cos(2x)$ zusammen. Bei $\cos(2x) - \cos(x) = 0$ wählt man $2\cos^2(x) - 1$, damit nur noch $\cos(x)$ vorkommt; stünde daneben $\sin(x)$, wählt man $1 - 2\sin^2(x)$.`,
    keywords: [
      { label: 'Alle drei Formen für cos(2x)', patterns: ['cos2', '2cos', '1 - 2sin'], points: 2.5 },
      { label: 'Ziel: auf eine einzige Winkelfunktion reduzieren', patterns: ['einzige', 'eine funktion', 'cos(x)', 'sin(x)'], points: 2 },
    ],
    maxPoints: 4.5,
  },
  {
    id: 'mt-b-theo-2',
    section: 'theorie',
    prompt: r`Erkläre den Zusammenhang $\cos(x) = \sin\left(x + \frac{\pi}{2}\right)$ am Graphen und begründe, an welchen $x$-Stellen der Tangens nicht definiert ist.`,
    sampleAnswer: r`Die Kosinuskurve entsteht durch Verschieben der Sinuskurve um $\frac{\pi}{2}$ ($90^\circ$) nach links — ihr Hochpunkt liegt deshalb bei $x = 0$. Weil $\tan(x) = \frac{\sin(x)}{\cos(x)}$ ist, liegen immer dann Polstellen vor, wenn $\cos(x) = 0$ wird:
$$x = \frac{(2k + 1)\cdot\pi}{2} \qquad (k \in \mathbb{Z})$$`,
    keywords: [
      { label: r`$\cos(x)$ um $\frac{\pi}{2}$ nach links verschobener Sinus`, patterns: ['verschoben', 'pi/2', 'links', 'hochpunkt'], points: 2 },
      { label: r`Polstellen bei $\cos(x) = 0 \to \frac{(2k+1)\pi}{2}$`, patterns: ['cos', 'nenner', 'null', 'polstelle', 'asymptote'], points: 2.5 },
    ],
    maxPoints: 4.5,
  },
  {
    id: 'mt-b-theo-3',
    section: 'theorie',
    prompt: r`Warum muss man $\sin(x)$, $\cos(x)$ und $\tan(x)$ einschränken, um $\arcsin$, $\arccos$ und $\arctan$ zu bilden, und warum liefert $\arccos(-0{,}5)$ einen positiven Winkel $> 90^\circ$?`,
    sampleAnswer: r`Periodische Funktionen nehmen jeden $y$-Wert unendlich oft an und sind nicht streng monoton. Man schränkt daher auf einen umkehrbaren Ast ein ($W_{\arcsin} = \left[-\frac{\pi}{2};\, \frac{\pi}{2}\right]$, $W_{\arccos} = [0;\, \pi]$, $W_{\arctan} = \left]-\frac{\pi}{2};\, \frac{\pi}{2}\right[$). Da $\cos$ auf $[0;\, \pi]$ von $+1$ auf $-1$ fällt, liegen negative Werte beim $\arccos$ im 2. Quadranten ($\arccos(-0{,}5) = \frac{2\pi}{3} = 120^\circ$).`,
    keywords: [
      { label: 'Strenge Monotonie / Eindeutigkeit', patterns: ['monoton', 'eindeutig', 'eingeschraenkt'], points: 2 },
      { label: 'Wertebereich [0; π] liefert 2. Quadrant (2π/3 = 120°)', patterns: ['0 pi', '2pi/3', '120', 'wertebereich'], points: 2.5 },
    ],
    maxPoints: 4.5,
  },
  {
    id: 'mt-b-theo-4',
    section: 'theorie',
    prompt: r`Überprüfe mithilfe des Einheitskreises, ob $\sin(60^\circ) = 2\cdot\sin(30^\circ)$ stimmt (Buch 5.38), und erkläre, warum $\sin(\alpha + \beta) \neq \sin(\alpha) + \sin(\beta)$ gilt.`,
    sampleAnswer: r`Falsch! Es ist:
$$2\cdot\sin(30^\circ) = 2\cdot\frac{1}{2} = 1 \qquad \text{aber} \qquad \sin(60^\circ) = \frac{\sqrt{3}}{2} \approx 0{,}866 \neq 1$$
Am Einheitskreis wächst die $y$-Koordinate nach oben hin immer flacher (nicht linear); zur exakten Berechnung braucht man den 1. Summensatz $\sin(\alpha+\beta) = \sin(\alpha)\cos(\beta) + \cos(\alpha)\sin(\beta)$.`,
    keywords: [
      { label: 'Falsch: 1 ≠ √3/2 (≈ 0,866)', patterns: ['falsch', '0,866', 'wurzel 3', 'ungleich 1'], points: 2 },
      { label: 'Nicht linear / 1. Summensatz nötig', patterns: ['nicht linear', 'summensatz', 'flach'], points: 2 },
    ],
    maxPoints: 4,
  },
  {
    id: 'mt-b-theo-5',
    section: 'theorie',
    prompt: r`Woran erkennst du bei einer Aufgabe sofort, ob der Taschenrechner auf DEG oder RAD eingestellt sein muss? Nenne konkrete Beispiele.`,
    sampleAnswer: r`Steht in der Grundmenge $G$ oder in der Gleichung ein Gradzeichen ($^\circ$), wie $G = [0;\, 360^\circ[$ oder $\cos(x + 20^\circ) = 0{,}25$, gehört DEG. Steht dort $\pi$ (z. B. $[0;\, 2\pi[$, $\tan\left(x - \frac{\pi}{3}\right)$), ein reines Zahlenintervall oder eine Zeit $t$ (z. B. High Roller $\frac{\pi}{900}t$), ist zwingend RAD nötig!`,
    keywords: [
      { label: 'Gradzeichen ° in G oder Gleichung → DEG', patterns: ['deg', 'grad', '360'], points: 2 },
      { label: 'π, reine Zahlen oder Zeit t → RAD', patterns: ['rad', 'pi', 'bogenmass'], points: 2 },
    ],
    maxPoints: 4,
  },
  // --- SEKTION 3: BEISPIELE (4 Aufgaben) ---
  {
    id: 'mt-b-ex-1',
    section: 'beispiele',
    prompt: r`Buch-Beispiel 5.98c (Gemischte Tangens-Gleichung mit Ausklammern): Löse $6\cdot\sin(2x) + \tan(2x) = 0$ in $G = [0;\, 2\pi[$ (exakte Werte mit $\pi$ bzw. auf zwei Nachkommastellen gerundet).`,
    sampleAnswer: r`Definitionsbereich: $\cos(2x) \neq 0$. Ersetze $\tan(2x) = \frac{\sin(2x)}{\cos(2x)}$ und klammere $\sin(2x)$ aus:
$$\begin{aligned}
6\sin(2x) + \frac{\sin(2x)}{\cos(2x)} &= 0 \\
\sin(2x)\cdot\left(6 + \frac{1}{\cos(2x)}\right) &= 0
\end{aligned}$$
Fall 1: $\sin(2x) = 0 \implies 2x = k\cdot\pi \implies x = k\cdot\frac{\pi}{2} \implies 0;\; \frac{\pi}{2};\; \pi;\; \frac{3\pi}{2}$.
Fall 2: $6 + \frac{1}{\cos(2x)} = 0 \iff \cos(2x) = -\frac{1}{6}$:
$$\begin{aligned}
2x_1 &= \arccos\left(-\frac{1}{6}\right) + k\cdot 2\pi \approx 1{,}7382 + k\cdot 2\pi &&\implies x_1(k) \approx 0{,}87 + k\cdot\pi \\
2x_2 &= \left(2\pi - 1{,}7382\right) + k\cdot 2\pi \approx 4{,}5450 + k\cdot 2\pi &&\implies x_2(k) \approx 2{,}27 + k\cdot\pi
\end{aligned}$$
Insgesamt $8$ gültige Lösungen in $[0;\, 2\pi[$:
$$\mathbb{L} \approx \left\{0;\; 0{,}87;\; \frac{\pi}{2};\; 2{,}27;\; \pi;\; 4{,}01;\; \frac{3\pi}{2};\; 5{,}41\right\}$$`,
    keywords: [
      { label: r`Ausklammern $\sin(2x)\cdot\left(6 + \frac{1}{\cos(2x)}\right) = 0$`, patterns: ['ausklammer', '1/cos', 'cos 2x'], points: 2 },
      { label: r`Nullstellen $0, \frac{\pi}{2}, \pi, \frac{3\pi}{2}$`, patterns: ['pi/2', '3pi/2', 'pi'], points: 2 },
      { label: r`Winkel aus $\cos(2x) = -\frac{1}{6}$ ($0{,}87;\; 2{,}27;\; 4{,}01;\; 5{,}41$)`, patterns: ['0,87', '2,27', '4,01', '5,41'], points: 2 },
    ],
    maxPoints: 6,
  },
  {
    id: 'mt-b-ex-2',
    section: 'beispiele',
    prompt: r`Buch-Beispiel 5.40 (1. Summensatz Kosinus): Berechne $\cos(165^\circ)$ exakt ohne Dezimalrundung im Rechenweg, indem du $165^\circ = 120^\circ + 45^\circ$ zerlegst.`,
    sampleAnswer: r`$$\begin{aligned}
\cos(165^\circ) &= \cos(120^\circ + 45^\circ) \\
&= \cos(120^\circ)\cdot\cos(45^\circ) - \sin(120^\circ)\cdot\sin(45^\circ) \\
&= \left(-\frac{1}{2}\right)\cdot\frac{\sqrt{2}}{2} - \frac{\sqrt{3}}{2}\cdot\frac{\sqrt{2}}{2} \\
&= -\frac{\sqrt{2}}{4} - \frac{\sqrt{6}}{4} \\
&= -\frac{\sqrt{2} + \sqrt{6}}{4} \approx -0{,}966
\end{aligned}$$`,
    keywords: [
      { label: '1. Summensatz Kosinus („Co-Co-Si-Si, Minus!“)', patterns: ['cos 120', 'cos 45', 'sin 120'], points: 2 },
      { label: r`Exaktes Ergebnis $-\frac{\sqrt{2} + \sqrt{6}}{4}$`, patterns: ['wurzel 6', '-0,966', '-0.966'], points: 2.5 },
    ],
    maxPoints: 4.5,
  },
  {
    id: 'mt-b-ex-3',
    section: 'beispiele',
    prompt: r`Graph-Analyse (wie Buch 5.102): Eine harmonische Kurve $y_1$ pendelt zwischen $y_{\min} = -3$ und $y_{\max} = +3$, geht bei $x = 0$ durch $(0 \mid 3)$ und hat die Periode $p = \pi$. Bestimme $y_1(x)$ und erkläre, wie man die Schnittpunkte mit $y_2(x) = 2\sin(x)$ berechnet.`,
    sampleAnswer: r`$$\begin{aligned}
d &= \frac{3 + (-3)}{2} = 0, \qquad a = \frac{3 - (-3)}{2} = 3, \qquad b = \frac{2\pi}{\pi} = 2 \\
y_1(x) &= 3\cdot\cos(2x) = 3\cdot\sin\left(2x + \frac{\pi}{2}\right)
\end{aligned}$$
Für Schnittpunkte setzt man $y_1(x) = y_2(x)$:
$$\begin{aligned}
3\cos(2x) &= 2\sin(x) \\
3\left(1 - 2\sin^2(x)\right) &= 2\sin(x) \\
6\sin^2(x) + 2\sin(x) - 3 &= 0
\end{aligned}$$
Nach Lösen für $z = \sin(x)$ setzt man alle gefundenen $x_S$ auch wieder in $y_2(x)$ ein, um $(x_S \mid y_S)$ anzugeben.`,
    keywords: [
      { label: r`$y_1(x) = 3\cos(2x)$ (bzw. $3\sin(2x + \frac{\pi}{2})$)`, patterns: ['3 cos 2x', '3 sin 2x', 'cos(2x)'], points: 2.5 },
      { label: r`Schnittpunkt-Ansatz über $\cos(2x) = 1 - 2\sin^2(x)$`, patterns: ['6sin', '1 - 2sin', 'gleichsetz'], points: 2.5 },
    ],
    maxPoints: 5,
  },
  {
    id: 'mt-b-ex-4',
    section: 'beispiele',
    prompt: r`Buch-Beispiel 5.101 Teil 4 („The High Roller“): $h(t) = 260 \cdot \sin\left(\frac{\pi}{900}\cdot t - \frac{\pi}{2}\right) + 290$ ($h$ in $\text{ft}$, $t$ in $\text{s}$). Berechne, wie viele Minuten sich eine Gondel pro Runde in mindestens $130\,\text{m}$ Höhe ($1\,\text{ft} = 0{,}3048\,\text{m} \implies 130\,\text{m} \approx 426{,}51\,\text{ft}$) befindet.`,
    sampleAnswer: r`$$\begin{aligned}
260\cdot\sin\left(\frac{\pi}{900}t - \frac{\pi}{2}\right) + 290 &= 426{,}51 &&\mid - 290 \\
260\cdot\sin\left(\frac{\pi}{900}t - \frac{\pi}{2}\right) &= 136{,}51 &&\mid : 260 \\
\sin\left(\frac{\pi}{900}t - \frac{\pi}{2}\right) &\approx 0{,}5250 &&\mid \arcsin \text{ (RAD)} \\
\frac{\pi}{900}t_1 - \frac{\pi}{2} &\approx 0{,}5528 &&\mid + \frac{\pi}{2} \\
t_1 &\approx 2{,}1236 \cdot \frac{900}{\pi} \approx 608{,}3\,\text{s}
\end{aligned}$$
Durch Symmetrie zu $T = 1800\,\text{s}$:
$$\begin{aligned}
t_2 &= 1800\,\text{s} - 608{,}3\,\text{s} = 1191{,}7\,\text{s} \\
\Delta t &= 1191{,}7\,\text{s} - 608{,}3\,\text{s} = 583{,}4\,\text{s} \approx 9{,}7\,\text{min}
\end{aligned}$$`,
    keywords: [
      { label: '426,5 ft & Ungleichung sin(...) ≥ 0,525', patterns: ['426', '0,525', '0.525'], points: 2 },
      { label: 't₁ ≈ 608 s, t₂ ≈ 1192 s → rund 583 s (≈ 9,7 min)', patterns: ['608', '1191', '583', '9,7'], points: 3 },
    ],
    maxPoints: 5,
  },
];

const BASE_VARIANTS: PracticeTestVariant[] = [
  {
    id: 'variante-a',
    mode: 'open_sections',
    title: 'Probetest A: Goniometrische Gleichungen & Summensätze',
    subtitle:
      'Schulnahe Rechen- & Theorieprüfung in 3 Sektionen: 5 Gleichungen/Rechnungen · 5 Theoriefragen · 4 Buch- & Praxisbeispiele',
    estimatedMinutes: 35,
    singleChoice: [],
    multipleAnswer: [],
    openQuestions: VARIANT_A_OPEN,
    diagramTasks: [],
  },
  {
    id: 'variante-b',
    mode: 'open_sections',
    title: 'Probetest B: Doppelwinkel, Ausklammern & „High Roller“',
    subtitle:
      'Vertiefende Schularbeits-Vorbereitung in 3 Sektionen: 5 Gleichungen/Rechnungen · 5 Theoriefragen · 4 Buch- & Praxisbeispiele',
    estimatedMinutes: 35,
    singleChoice: [],
    multipleAnswer: [],
    openQuestions: VARIANT_B_OPEN,
    diagramTasks: [],
  },
];

export const MATH_TRIGONOMETRY_LEARNING_UNIT: LearningUnitContent = {
  unitCode: 'Lerneinheit 01 · Mathematik',
  summaryKind: 'math_trigonometry',
  summaryTitle: 'Mathematik – Trigonometrie (Teil 1): Theorie, Beispiele & Rechnungen',
  summaryBadge: 'Ausführliches Rechen- & Theorie-Studio · 8 Kapitel & 7 Labore',
  heroImageUrl: HERO_IMAGE,
  heroImageAlt:
    'Mathematische Darstellung des Einheitskreises mit P(cos α | sin α), Tangens und den Wellenfunktionen sin(x) und cos(x)',
  quickTileSummarySubtitle: 'Einheitskreis, Summensätze, Gleichungen & Beispiele',
  hideMedia: true,
  hideFlashcards: true,
  audioUrl: '',
  audioTitle: '',
  audioDurationLabel: '',
  audioChapters: [],
  videoUrl: '',
  videoTitle: '',
  videoNote: '',
  slides: [],
  mindmapExternalUrl: '',
  mindmapExternalLabel: 'Mindmap öffnen',
  mindmapRoot: TRIGONOMETRY_MINDMAP,
  summaryIntro: r`Trigonometrie Schritt für Schritt wie im Schulheft erklärt: Von Grad- und Bogenmaß am Einheitskreis über Graphen, die allgemeine Sinusfunktion („The High Roller“), Arcusfunktionen und beide Summensätze bis hin zum Lösen goniometrischer Gleichungen mithilfe goniometrischer Beziehungen — mit echten Bruchstrichen, sauber Zeile für Zeile aufgebauten Beispielrechnungen und schulnahen Rechen-Probetests.`,
  summarySections: TRIGONOMETRY_SUMMARY_SECTIONS,
  flashcardDecks: [],
  practiceTests: [
    BASE_VARIANTS[0],
    BASE_VARIANTS[1],
    createRandomizedVariantFromPool(BASE_VARIANTS, 1),
  ],
  sourceNote:
    'Aufbereitet für 3BT1 Mathematik · Trigonometrie – Teil 1: Theorie, durchgerechnete Buchbeispiele (5.32–5.102), interaktive Labore & Rechen-Probetests.',
};
