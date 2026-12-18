import type { GameQuestion } from './gameTypes';

export interface CuratedGameQuestionSeed {
  id: string;
  prompt: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
}

export const GAME_UNIT_LABELS: Record<string, string> = {
  'anatomie-knochen-1': 'Anatomie · Knochen',
  'anatomie-bindegewebe-2': 'Anatomie · Bindegewebe',
  'anatomie-gefaesssystem-3': 'Anatomie · Gefäßsystem',
  'anatomie-herz-4': 'Anatomie · Bau des Herzens',
  'physik-schwingungen-1': 'Physik · Schwingungen',
  'mathe-trigonometrie-1': 'Mathe · Trigonometrie',
};

/**
 * Umfangreiche, fachlich geprüfte Fragenbank für den Endlos-Modus von Bio-Flug.
 * Jede Frage steht eigenständig ohne Folien- oder Abbildungsverweise und nutzt
 * vier fachlich plausible Antwortmöglichkeiten derselben Kategorie.
 */
export const BIO_FLY_QUESTION_BANK: Record<string, readonly CuratedGameQuestionSeed[]> = {
  'anatomie-knochen-1': [
    {
      id: 'bf-bone-01',
      prompt: 'Welchen Teil des menschlichen Bewegungsapparats bilden Knochen, Gelenke und Bänder?',
      options: [
        'Den passiven Bewegungsapparat',
        'Den aktiven Bewegungsapparat',
        'Das somatische Nervensystem',
        'Das extrapyramidale System',
      ],
      correctIndex: 0,
      explanation:
        'Knochen, Gelenke und Bänder werden über Sehnen bewegt und bilden den passiven Bewegungsapparat; die Skelettmuskulatur ist der aktive Teil.',
    },
    {
      id: 'bf-bone-02',
      prompt: 'Welche beiden Mineralstoffe werden in Form von Hydroxylapatit vorrangig im Knochen gespeichert?',
      options: [
        'Calcium (Ca²⁺) und Phosphat',
        'Natrium (Na⁺) und Chlorid',
        'Kalium (K⁺) und Magnesium',
        'Eisen (Fe²⁺) und Jodid',
      ],
      correctIndex: 0,
      explanation:
        'Knochen dienen als zentraler Speicher für Calcium und Phosphat, die dem Knochen Härte verleihen und bei Bedarf ins Blut abgegeben werden.',
    },
    {
      id: 'bf-bone-03',
      prompt: 'Welche Organe schützt der knöcherne Brustkorb (Thorax) aus Brustbein, Rippen und Brustwirbelsäule in erster Linie?',
      options: [
        'Herz und Lunge',
        'Leber und Bauchspeicheldrüse',
        'Nieren und Nebennieren',
        'Gehirn und Hypophyse',
      ],
      correctIndex: 0,
      explanation:
        'Der Thorax umgibt die Brusthöhle wie ein elastischer Schutzkäfig und schützt vor allem Herz und Lunge vor mechanischen Einwirkungen.',
    },
    {
      id: 'bf-bone-04',
      prompt: 'Welche Funktion übernimmt das rote Knochenmark im Inneren der Spongiosa?',
      options: [
        'Bildung neuer Blutzellen (Hämatopoese)',
        'Speicherung von Reservefett als Energiedepot',
        'Produktion von Gelenkschmiere (Synovia)',
        'Synthese von Schilddrüsenhormonen',
      ],
      correctIndex: 0,
      explanation:
        'Im roten Knochenmark reifen rote Blutkörperchen (Erythrozyten), weiße Blutkörperchen (Leukozyten) und Blutplättchen (Thrombozyten) heran.',
    },
    {
      id: 'bf-bone-05',
      prompt: 'Welche Knochenzellen sind für den aktiven Aufbau neuer organischer Knochenmatrix verantwortlich?',
      options: ['Osteoblasten', 'Osteoklasten', 'Chondrozyten', 'Fibrozyten'],
      correctIndex: 0,
      explanation:
        'Osteoblasten synthetisieren neue Knochenmatrix (Osteoid) und leiten deren Mineralisierung ein; Osteoklasten bauen dagegen Knochen ab.',
    },
    {
      id: 'bf-bone-06',
      prompt: 'Welche Aufgabe erfüllen die mehrkernigen Osteoklasten beim Knochenumbau?',
      options: [
        'Gezielter Abbau und Resorption von Knochensubstanz',
        'Bildung von neuem hyalinem Gelenkknorpel',
        'Aufbau neuer Kollagenbündel in der Knochenhaut',
        'Weiterleitung elektrischer Reize entlang der Diaphyse',
      ],
      correctIndex: 0,
      explanation:
        'Osteoklasten lösen Mineralien und Matrix auf (Knochenresorption) und ermöglichen zusammen mit Osteoblasten die ständige Anpassung des Skeletts.',
    },
    {
      id: 'bf-bone-07',
      prompt: 'Welcher Bestandteil verleiht dem Knochen seine hohe Zugfestigkeit und eine gewisse Bruchzähigkeit?',
      options: [
        'Kollagenfasern (organischer Anteil)',
        'Calciumphosphat-Kristalle (anorganischer Anteil)',
        'Gelbes Fettmark in der Markhöhle',
        'Flüssige Synovia im Markraum',
      ],
      correctIndex: 0,
      explanation:
        'Kollagenfasern machen den Knochen zugfest und leicht elastisch, während eingelagerte Mineralsalze für die Druckfestigkeit und Härte sorgen.',
    },
    {
      id: 'bf-bone-08',
      prompt: 'Wie nennt man den langen, röhrenförmigen Mittelteil (Schaft) eines Röhrenknochens?',
      options: ['Diaphyse', 'Epiphyse', 'Metaphyse', 'Apophyse'],
      correctIndex: 0,
      explanation:
        'Der Schaft eines Röhrenknochens heißt Diaphyse; die beiden verdickten Enden heißen Epiphysen und die Übergangszonen Metaphysen.',
    },
    {
      id: 'bf-bone-09',
      prompt: 'Welcher Abschnitt eines Röhrenknochens liegt direkt zwischen Epiphyse und Diaphyse?',
      options: ['Metaphyse', 'Kompakta', 'Markhöhle', 'Periost'],
      correctIndex: 0,
      explanation:
        'Die Metaphyse bildet die Übergangszone zwischen dem breiten Knochenende (Epiphyse) und dem länglichen Schaft (Diaphyse).',
    },
    {
      id: 'bf-bone-10',
      prompt: 'Was beschreibt der anatomische Begriff „proximale Epiphyse“ beim Oberschenkelknochen (Femur)?',
      options: [
        'Das hüftnahe (körpernahe) Ende des Knochens',
        'Das knienahe (körperferne) Ende des Knochens',
        'Die zentrale Markhöhle im Schaft',
        'Die äußere Knochenhaut rund um den Schaft',
      ],
      correctIndex: 0,
      explanation:
        'Proximal bedeutet rumpf- bzw. körpernah (beim Femur das Hüftende); distal bezeichnet dagegen das körperferne Ende am Kniegelenk.',
    },
    {
      id: 'bf-bone-11',
      prompt: 'Welche Gewebeschicht überzieht die Gelenkflächen an den Epiphysen eines Röhrenknochens?',
      options: [
        'Hyaliner Gelenkknorpel',
        'Straffes Periost (Knochenhaut)',
        'Faserknorpel mit Elastinnetz',
        'Verknöchertes Endost',
      ],
      correctIndex: 0,
      explanation:
        'An den Gelenkflächen sitzt glatter hyaliner Knorpel ohne Knochenhaut darüber; er dämpft Stöße ab und sorgt für reibungsarmes Gleiten.',
    },
    {
      id: 'bf-bone-12',
      prompt: 'Worin unterscheiden sich Periost und Endost hinsichtlich ihrer Lage am Röhrenknochen?',
      options: [
        'Das Periost umhüllt den Knochen außen, das Endost kleidet die Markhöhle innen aus',
        'Das Periost liegt in der Spongiosa, das Endost überzieht den Gelenkknorpel',
        'Das Periost bildet Fettmark, das Endost bildet rotes Knochenmark',
        'Das Periost umgibt nur kurze Knochen, das Endost nur platte Knochen',
      ],
      correctIndex: 0,
      explanation:
        'Periost (peri = um herum) ist die äußere Knochenhaut, während das dünne Endost (endo = innen) die innere Markhöhle und Spongiosa auskleidet.',
    },
    {
      id: 'bf-bone-13',
      prompt: 'Warum ist eine Prellung am Schienbein wegen des Periosts besonders schmerzhaft?',
      options: [
        'Weil die äußere Knochenhaut sehr dicht von sensiblen Nervenfasern durchzogen ist',
        'Weil im Periost dicke Skelettmuskelfasern direkt zerreißen',
        'Weil der Gelenkknorpel am Schaftende stark schmerzempfindlich ist',
        'Weil das Endost direkt unter der Hautoberfläche verläuft',
      ],
      correctIndex: 0,
      explanation:
        'Das Periost ist reich mit Schmerzrezeptoren und Blutgefäßen versorgt; es spielt auch eine Hauptrolle bei Frakturheilung und Dickenwachstum.',
    },
    {
      id: 'bf-bone-14',
      prompt: 'Welches Knochenmark füllt beim Erwachsenen überwiegend die Markhöhle in der Diaphyse?',
      options: [
        'Gelbes Knochenmark (Fettmark)',
        'Rotes Knochenmark (blutbildend)',
        'Hyalines Knorpelmark',
        'Retikuläres Lymphmark',
      ],
      correctIndex: 0,
      explanation:
        'Die zentrale Markhöhle (Cavitas medullaris) im Schaft enthält beim Erwachsenen vorwiegend fettreiches gelbes Knochenmark.',
    },
    {
      id: 'bf-bone-15',
      prompt: 'Wo befindet sich beim erwachsenen Menschen das blutbildende rote Knochenmark vor allem?',
      options: [
        'In der Spongiosa platter Knochen sowie der proximalen Epiphysen von Femur und Humerus',
        'Ausschließlich in der hohlen Markhöhle des Unterarms',
        'Zwischen Periost und Kompakta im mittleren Schaft',
        'Im Inneren der Kniescheibe (Patella) und der Sehnenscheiden',
      ],
      correctIndex: 0,
      explanation:
        'Mit zunehmendem Alter zieht sich das rote Mark auf die Spongiosa von Wirbeln, Brustbein, Rippen, Becken sowie den körpernahen Enden von Femur und Humerus zurück.',
    },
    {
      id: 'bf-bone-16',
      prompt: 'Warum ist der Schaft eines Röhrenknochens wie eine hohle Röhre mit dicker Kompakta gebaut?',
      options: [
        'Nach dem Leichtbauprinzip bietet eine Röhre maximale Biegefestigkeit bei geringerem Gewicht',
        'Damit Luftströme den Knochen bei Bewegung aktiv kühlen können',
        'Damit Sehnen und Muskeln durch das Innere des Schaftes ziehen können',
        'Weil Spongiosa im Schaft spröder wäre als die innere Markhöhle',
      ],
      correctIndex: 0,
      explanation:
        'Die größten Biege- und Zugspannungen treten am äußeren Umfang auf; eine hohle Röhre spart viel Eigengewicht ohne relevanten Stabilitätsverlust.',
    },
    {
      id: 'bf-bone-17',
      prompt: 'Wie heißen die feinen Knochenbälkchen im Inneren der Spongiosa, die sich nach Belastungslinien ausrichten?',
      options: ['Trabekel', 'Osteone', 'Lakunen', 'Perizyten'],
      correctIndex: 0,
      explanation:
        'Die schwammartige Spongiosa besteht aus vernetzten Knochenbälkchen (Trabekeln), die entlang der Hauptdruck- und Zuglinien (Trajektorien) verlaufen.',
    },
    {
      id: 'bf-bone-18',
      prompt: 'Welche Struktur versorgt das Innere der Diaphyse und das Knochenmark direkt mit sauerstoffreichem Blut?',
      options: [
        'Die ernährende Arterie (Arteria nutricia)',
        'Der hyaline Gelenkknorpel der Epiphyse',
        'Die Gelenkkapsel des Kniegelenks',
        'Das gelbe Fettmark der Markhöhle',
      ],
      correctIndex: 0,
      explanation:
        'Über das Foramen nutricium tritt eine ernährende Arterie durch die Kompakta in den Schaft ein und verzweigt sich im Knochenmark.',
    },
    {
      id: 'bf-bone-19',
      prompt: 'Wodurch unterscheidet sich ein Querschnitt durch die Epiphyse von einem Querschnitt durch die Diaphyse?',
      options: [
        'Die Epiphyse besteht überwiegend aus Spongiosa mit dünner Rinde, die Diaphyse hat eine dicke Kompakta um die Markhöhle',
        'Die Epiphyse besitzt eine breite Markhöhle, während die Diaphyse komplett mit Spongiosa gefüllt ist',
        'Die Diaphyse ist von Gelenkknorpel überzogen, während die Epiphyse eine kräftige Knochenhaut trägt',
        'Beide Abschnitte zeigen im Querschnitt das identische Verhältnis aus Kompakta und Markraum',
      ],
      correctIndex: 0,
      explanation:
        'An den breiten Gelenkenden fängt viel Spongiosa Kräfte flächig auf; im schmalen Schaft bildet die dicke Kompakta ein stabiles Rohr um die Markhöhle.',
    },
    {
      id: 'bf-bone-20',
      prompt: 'Wo liegt während des Wachstums die Epiphysenfuge (Wachstumsfuge)?',
      options: [
        'Zwischen Epiphyse und Metaphyse',
        'Zwischen Periost und Kompakta',
        'Mitten in der Diaphyse zwischen Markhöhle und Arterie',
        'Direkt auf der Gelenkfläche über dem Knorpel',
      ],
      correctIndex: 0,
      explanation:
        'Die knorpelige Epiphysenfuge trennt die Epiphyse von der Metaphyse und ermöglicht das Längenwachstum bis ins Jugend- bzw. junge Erwachsenenalter.',
    },
    {
      id: 'bf-bone-21',
      prompt: 'Woran erkennt man auf einem Röntgenbild eine noch offene Epiphysenfuge?',
      options: [
        'An einem dunklen (strahlendurchlässigen) Knorpelspalt zwischen Epiphyse und Schaft',
        'An einer besonders dicken weißen Verkalkungsnarbe quer durch das Gelenk',
        'An einer kompletten Auflösung der Kompakta im mittleren Schaftbereich',
        'An luftgefüllten Hohlräumen außerhalb der Knochenhaut',
      ],
      correctIndex: 0,
      explanation:
        'Knorpel lässt Röntgenstrahlen leichter durch als verknöchertes Gewebe; daher erscheint eine offene Fuge dunkel und zeigt laufendes Längenwachstum an.',
    },
    {
      id: 'bf-bone-22',
      prompt: 'Was bedeutet eine im Röntgenbild erkennbare geschlossene Epiphysennarbe („epiphyseal scar“)?',
      options: [
        'Die Wachstumsfuge ist verknöchert und das Längenwachstum abgeschlossen',
        'Der Knochen steht kurz vor einem erneuten Wachstumsschub',
        'Die Durchblutung des Knochens über das Periost ist unterbrochen',
        'Im Knochenmark hat sich eine Entzündung der Kompakta gebildet',
      ],
      correctIndex: 0,
      explanation:
        'Nach Abschluss der Pubertät verknöchert der Fugenknorpel vollständig zu einer feinen weißen Linie („epiphyseal scar“); der Knochen wächst nicht weiter in die Länge.',
    },
    {
      id: 'bf-bone-23',
      prompt: 'Über welche Struktur erfolgt beim Röhrenknochen vor allem das Dickenwachstum (im Gegensatz zum Längenwachstum)?',
      options: [
        'Über knochenbildende Zellen des Periosts (äußere Knochenhaut)',
        'Ausschließlich über den hyalinen Gelenkknorpel',
        'Über das gelbe Fettmark in der zentralen Markhöhle',
        'Über die Verknöcherung der umliegenden Bänder',
      ],
      correctIndex: 0,
      explanation:
        'Während die Epiphysenfuge für das Längenwachstum sorgt, lagert das innere Stratum osteogenicum des Periosts außen neue Knochenlamellen für das Dickenwachstum an.',
    },
    {
      id: 'bf-bone-24',
      prompt: 'Was verbindet ein anatomisches Band (Ligamentum) gemäß der Merkformel B–K–B?',
      options: [
        'Knochen mit Knochen zur Gelenkstabilisierung',
        'Muskel mit Knochen zur Kraftübertragung',
        'Knorpel mit Muskel zur Dämpfung',
        'Periost mit Knochenmark zur Versorgung',
      ],
      correctIndex: 0,
      explanation:
        'Bänder (Ligamenta) verbinden Knochen mit Knochen (Knochen–Band–Knochen) und führen bzw. sichern Gelenke.',
    },
    {
      id: 'bf-bone-25',
      prompt: 'Welche Strukturkette beschreibt die Merkformel K–S–M–S–K?',
      options: [
        'Knochen – Sehne – Muskel – Sehne – Knochen',
        'Knorpel – Spongiosa – Markhöhle – Schaft – Kompakta',
        'Kapsel – Synovia – Meniskus – Scheide – Knochen',
        'Karpale – Sternum – Metaphyse – Scapula – Klavikula',
      ],
      correctIndex: 0,
      explanation:
        'Ein Muskel ist an beiden Enden jeweils über eine Sehne am Knochen verankert: Knochen – Sehne – Muskel – Sehne – Knochen.',
    },
    {
      id: 'bf-bone-26',
      prompt: 'Was ist die unmittelbare mechanische Aufgabe von Sehnen (Tendines)?',
      options: [
        'Übertragung der Muskelzugkraft auf den Knochen',
        'Verhinderung von seitlichem Verrutschen zweier Knochen ohne Muskelzug',
        'Bildung von Gelenkschmiere im Gelenkspalt',
        'Speicherung von Calcium in den Gelenkenden',
      ],
      correctIndex: 0,
      explanation:
        'Sehnen bestehen aus straffem parallelfaserigem Bindegewebe und leiten die Kontraktionskraft eines Muskels präzise auf den Knochen weiter.',
    },
    {
      id: 'bf-bone-27',
      prompt: 'Welches Beispiel gehört eindeutig zu den Bändern und nicht zu den Sehnen?',
      options: [
        'Das vordere Kreuzband im Kniegelenk',
        'Die Achillessehne am Fersenbein',
        'Die Bizepssehne am Unterarm',
        'Die Quadrizepssehne oberhalb der Kniescheibe',
      ],
      correctIndex: 0,
      explanation:
        'Das vordere Kreuzband verbindet direkt Oberschenkel- und Schienbeinknochen (Knochen–Band–Knochen); die anderen drei verbinden Muskeln mit Knochen.',
    },
    {
      id: 'bf-bone-28',
      prompt: 'Welcher Knochentyp besitzt zwei verdickte Epiphysen und eine längliche Diaphyse mit Markhöhle?',
      options: [
        'Röhrenknochen (Os longum)',
        'Kurzer Knochen (Os breve)',
        'Platter Knochen (Os planum)',
        'Sesambein (Os sesamoideum)',
      ],
      correctIndex: 0,
      explanation:
        'Nur Röhrenknochen der Gliedmaßen zeigen die klassische Gliederung in zwei Epiphysen, Metaphysen und eine markhöhlenhaltige Diaphyse.',
    },
    {
      id: 'bf-bone-29',
      prompt: 'Welcher Knochen des Arms gehört zu den Röhrenknochen und bildet den Oberarm?',
      options: ['Humerus', 'Scapula', 'Klavikula', 'Sternum'],
      correctIndex: 0,
      explanation:
        'Der Humerus ist der Oberarmknochen (Röhrenknochen); die Scapula (Schulterblatt) und das Sternum (Brustbein) zählen zu den platten Knochen.',
    },
    {
      id: 'bf-bone-30',
      prompt: 'Welche beiden Knochen bilden gemeinsam das knöcherne Gerüst des Unterarms?',
      options: [
        'Ulna (Elle) und Radius (Speiche)',
        'Tibia (Schienbein) und Fibula (Wadenbein)',
        'Humerus (Oberarm) und Scapula (Schulterblatt)',
        'Femur (Oberschenkel) und Patella (Kniescheibe)',
      ],
      correctIndex: 0,
      explanation:
        'Den Unterarm bilden die kleinfingerseitige Elle (Ulna) und die daumenseitige Speiche (Radius); beide sind Röhrenknochen.',
    },
    {
      id: 'bf-bone-31',
      prompt: 'Welcher Unterarmknochen liegt in anatomischer Normalstellung auf der Daumenseite (lateral)?',
      options: ['Radius (Speiche)', 'Ulna (Elle)', 'Humerus (Oberarmknochen)', 'Karpalknochen'],
      correctIndex: 0,
      explanation:
        'Bei nach vorn gerichteter Handfläche liegt die Speiche (Radius) auf der Daumenseite (lateral), während die Elle (Ulna) kleinfingerseitig (medial) liegt.',
    },
    {
      id: 'bf-bone-32',
      prompt: 'Wie heißen die beiden parallel verlaufenden Röhrenknochen des Unterschenkels?',
      options: [
        'Tibia (Schienbein) und Fibula (Wadenbein)',
        'Ulna (Elle) und Radius (Speiche)',
        'Femur (Oberschenkel) und Os ilium (Darmbein)',
        'Tarsalknochen und Patella (Kniescheibe)',
      ],
      correctIndex: 0,
      explanation:
        'Im Unterschenkel trägt das kräftige Schienbein (Tibia) innen das Hauptgewicht; außen begleitet das schlankere Wadenbein (Fibula).',
    },
    {
      id: 'bf-bone-33',
      prompt: 'Welcher Knochen ist der längste und kräftigste Röhrenknochen des menschlichen Körpers?',
      options: [
        'Femur (Oberschenkelknochen)',
        'Tibia (Schienbein)',
        'Humerus (Oberarmknochen)',
        'Fibula (Wadenbein)',
      ],
      correctIndex: 0,
      explanation:
        'Der Oberschenkelknochen (Femur) ist der größte und stabilste Röhrenknochen des Menschen.',
    },
    {
      id: 'bf-bone-34',
      prompt: 'Welche Form und Innenstruktur kennzeichnen typische kurze Knochen (Ossa brevia)?',
      options: [
        'Würfel- bis quaderförmig, dünne Außenschicht, Spongiosa ohne scharfe Grenze',
        'Flach und gebogen, dicke äußere Kompakta-Platten, schmale Innenschicht',
        'Langgestreckt, zwei Gelenkköpfe, zentrale Röhre mit gelbem Fettmark',
        'Rundlich-oval, direkt in eine kräftige Muskelsehne eingelagert',
      ],
      correctIndex: 0,
      explanation:
        'Kurze Knochen sind kompakt-würfelförmig ohne langen Schaft und verteilen Druckkräfte in Hand- und Fußwurzel gleichmäßig.',
    },
    {
      id: 'bf-bone-35',
      prompt: 'Was verbirgt sich hinter dem anatomischen Fachbegriff „Karpalknochen“?',
      options: [
        'Die Handwurzelknochen (kurze Knochen)',
        'Die Fußwurzelknochen (kurze Knochen)',
        'Die Fingerendglieder (Röhrenknochen)',
        'Die Rippenbögen (platte Knochen)',
      ],
      correctIndex: 0,
      explanation:
        'Karpalknochen (Ossa carpi) bilden die aus acht kurzen Knochen bestehende Handwurzel; Fußwurzelknochen heißen Tarsalknochen.',
    },
    {
      id: 'bf-bone-36',
      prompt: 'Wo befinden sich die Tarsalknochen im menschlichen Skelett?',
      options: [
        'In der Fußwurzel',
        'In der Handwurzel',
        'Im Schultergürtel',
        'In der Halswirbelsäule',
      ],
      correctIndex: 0,
      explanation:
        'Die sieben Tarsalknochen (Ossa tarsi, z. B. Sprung- und Fersenbein) bilden die Fußwurzel und zählen zu den kurzen Knochen.',
    },
    {
      id: 'bf-bone-37',
      prompt: 'Welche Strukturmerkmale treffen auf platte Knochen (Ossa plana) zu?',
      options: [
        'Flach und kompakt mit zwei festen Außenschichten und schmaler Spongiosa innen',
        'Würfelförmig mit einer zentralen Markhöhle und zwei Epiphysen',
        'Stark verzweigt ohne jede feste Rindenschicht',
        'Klein und vollständig von Muskelgewebe umschlossen',
      ],
      correctIndex: 0,
      explanation:
        'Platte Knochen bestehen aus zwei festen Kompakta-Tafeln mit dazwischenliegender dünner Spongiosa und bieten viel Fläche für Schutz und Muskelansätze.',
    },
    {
      id: 'bf-bone-38',
      prompt: 'Welches Knochenpaar zählt vollständig zu den platten Knochen des menschlichen Skeletts?',
      options: [
        'Sternum (Brustbein) und Scapula (Schulterblatt)',
        'Femur (Oberschenkel) und Fibula (Wadenbein)',
        'Radius (Speiche) und Patella (Kniescheibe)',
        'Karpalknochen und Lendenwirbel',
      ],
      correctIndex: 0,
      explanation:
        'Brustbein (Sternum), Schulterblatt (Scapula), Rippen (Costae) und Darmbein (Os ilium) sind klassische platte Knochen.',
    },
    {
      id: 'bf-bone-39',
      prompt: 'Was bezeichnet der lateinische Name „Costae“ innerhalb der platten Knochen?',
      options: ['Die Rippen', 'Das Brustbein', 'Die Schulterblätter', 'Die Darmbeinschaufeln'],
      correctIndex: 0,
      explanation:
        'Costae = Rippen, Sternum = Brustbein, Scapula = Schulterblatt, Os ilium = Darmbein (Teil des Hüftbeins).',
    },
    {
      id: 'bf-bone-40',
      prompt: 'Welcher platte Knochen bildet den oberen, schaufelförmigen Anteil des Beckenknochens?',
      options: ['Os ilium (Darmbein)', 'Sternum (Brustbein)', 'Scapula (Schulterblatt)', 'Patella (Kniescheibe)'],
      correctIndex: 0,
      explanation:
        'Die große, flächige Darmbeinschaufel (Os ilium) gehört zu den platten Knochen und dient wichtigen Gesäß- und Bauchmuskeln als Ansatz.',
    },
    {
      id: 'bf-bone-41',
      prompt: 'Warum ordnet man unsere Wirbel (Vertebrae) den irregulären Knochen zu?',
      options: [
        'Weil sie eine komplexe, unregelmäßige Form haben und in kein geometrisches Standardschema passen',
        'Weil sie in Muskelsehnen eingebettet sind und als Umlenkrolle wirken',
        'Weil sie aus einer langen Diaphyse ohne Epiphysen bestehen',
        'Weil sie ausschließlich bei Jugendlichen noch knorpelig angelegt sind',
      ],
      correctIndex: 0,
      explanation:
        'Wirbel besitzen Wirbelkörper, Bögen und diverse Fortsätze — sie lassen sich weder den Röhren-, kurzen noch platten Knochen zuordnen.',
    },
    {
      id: 'bf-bone-42',
      prompt: 'Wo befinden sich Sesambeine (Ossa sesamoidea) anatomisch und welche Funktion erfüllen sie?',
      options: [
        'Eingebettet in Muskelsehnen nahe Gelenken; sie verbessern Hebelwirkung und Gleitführung',
        'Im Brustkorb zwischen den Rippenknorpeln; sie schützen das Herz',
        'Im Schädeldach zwischen den Nähten; sie polstern das Gehirn ab',
        'In der Fußsohle unter der Haut; sie speichern Reservefett',
      ],
      correctIndex: 0,
      explanation:
        'Sesambeine liegen in Sehnen eingebettet (z. B. die Kniescheibe in der Oberschenkelstrecker-Sehne), vergrößern den Abstand zum Gelenkdrehpunkt und schützen die Sehne.',
    },
    {
      id: 'bf-bone-43',
      prompt: 'Welches ist das größte und bei jedem Menschen regulär vorhandene Sesambein?',
      options: [
        'Die Kniescheibe (Patella)',
        'Das Fersenbein (Calcaneus)',
        'Das Brustbein (Sternum)',
        'Das Schlüsselbein (Clavicula)',
      ],
      correctIndex: 0,
      explanation:
        'Während die Anzahl kleinerer Sesambeine an Händen und Füßen individuell variiert, sind die beiden Kniescheiben (Patellae) bei jedem Menschen vorhanden.',
    },
    {
      id: 'bf-bone-44',
      prompt: 'Bei welcher Erkrankung überwiegt der Knochenabbau durch Osteoklasten den Knochenaufbau, sodass besonders die Spongiosa ausdünnt?',
      options: ['Osteoporose', 'Arthrose', 'Skoliose', 'Varikosis'],
      correctIndex: 0,
      explanation:
        'Bei Osteoporose nimmt die Knochenmasse ab und das Trabekelwerk der Spongiosa wird brüchiger; Arthrose betrifft primär den Gelenkknorpel.',
    },
    {
      id: 'bf-bone-45',
      prompt: 'Welche Zuordnung zwischen Knochen und Knochentyp ist anatomisch vollständig richtig?',
      options: [
        'Fibula = Röhrenknochen · Os ilium = platter Knochen · Patella = Sesambein',
        'Ulna = kurzer Knochen · Costae = irreguläre Knochen · Patella = platter Knochen',
        'Tarsalknochen = Röhrenknochen · Scapula = kurzer Knochen · Wirbel = Sesambein',
        'Humerus = platter Knochen · Karpalknochen = Sesambeine · Sternum = Röhrenknochen',
      ],
      correctIndex: 0,
      explanation:
        'Das Wadenbein (Fibula) zählt zu den Röhrenknochen, das Darmbein (Os ilium) zu den platten Knochen und die Kniescheibe (Patella) zu den Sesambeinen.',
    },
  ],

  'anatomie-bindegewebe-2': [
    {
      id: 'bf-ct-01',
      prompt: 'Womit befasst sich die Histologie als Teilgebiet der Anatomie?',
      options: [
        'Mit dem mikroskopischen Aufbau biologischer Gewebe',
        'Mit der makroskopischen Lage der großen Körperarterien',
        'Mit den chemischen Stoffwechselwegen in der Leber',
        'Mit der elektrischen Erregungsleitung einzelner Ionenkanäle',
      ],
      correctIndex: 0,
      explanation:
        'Die Histologie („Gewebelehre“) untersucht Zellverbände und ihre Interzellularsubstanz unter dem Mikroskop.',
    },
    {
      id: 'bf-ct-02',
      prompt: 'Welche vier Grundgewebe bilden gemeinsam alle Organe des menschlichen Körpers?',
      options: [
        'Epithelgewebe, Binde- und Stützgewebe, Muskelgewebe und Nervengewebe',
        'Fettgewebe, Knorpelgewebe, Knochengewebe und Bindegewebe',
        'Drüsengewebe, Gefäßgewebe, Hautgewebe und Sehnengewebe',
        'Blutgewebe, Lymphgewebe, Muskelgewebe und Skelettgewebe',
      ],
      correctIndex: 0,
      explanation:
        'Alle Organe lassen sich auf genau diese 4 Grundgewebearten zurückführen; Fett-, Knorpel-, Knochen- und Bindegewebe sind Unterformen des Binde- und Stützgewebes.',
    },
    {
      id: 'bf-ct-03',
      prompt: 'Welche drei Hauptäste werden innerhalb des Binde- und Stützgewebes unterschieden?',
      options: [
        'Fettgewebe, Stützgewebe und eigentliches Bindegewebe',
        'Epithelgewebe, Muskelgewebe und Nervengewebe',
        'Hyalines Gewebe, kollagenes Gewebe und elastisches Gewebe',
        'Arterielles, venöses und kapilläres Gewebe',
      ],
      correctIndex: 0,
      explanation:
        'Das Binde- und Stützgewebe gliedert sich in Fettgewebe (polsternd/speichernd), Stützgewebe (Knorpel & Knochen) und eigentliches Bindegewebe.',
    },
    {
      id: 'bf-ct-04',
      prompt: 'Welches Bauprinzip unterscheidet Binde- und Stützgewebe am deutlichsten vom Epithelgewebe?',
      options: [
        'Relativ wenige Zellen eingebettet in sehr viel Interzellularsubstanz (Extrazellulärmatrix)',
        'Dicht aneinanderliegende Zellverbände fast ohne Zwischenraum',
        'Fähigkeit zur raschen aktiven Verkürzung durch Aktin und Myosin',
        'Ausschließliche Lage an freien inneren und äußeren Körperoberflächen',
      ],
      correctIndex: 0,
      explanation:
        'Während Epithelien zellreich mit kaum Matrix aufgebaut sind, bestimmen beim Binde- und Stützgewebe vor allem Menge und Aufbau der Matrix die Eigenschaften.',
    },
    {
      id: 'bf-ct-05',
      prompt: 'Wie heißen die spezialisierten Bindegewebszellen, die Kollagen-, elastische oder retikuläre Fasern sowie Grundsubstanz bilden?',
      options: [
        'Fibroblasten (bzw. ruhend als Fibrozyten)',
        'Chondrozyten (Knorpelzellen)',
        'Adipozyten (Fettzellen)',
        'Erythrozyten (rote Blutkörperchen)',
      ],
      correctIndex: 0,
      explanation:
        'Aktive Fibroblasten synthetisieren die Matrix des eigentlichen Bindegewebes; im ruhenden Stadium heißen sie Fibrozyten (im Unterricht teils auch „Fibrinozyten“ genannt).',
    },
    {
      id: 'bf-ct-06',
      prompt: 'Welche Zuordnung von Zelltyp zu seinem Gewebe stimmt anatomisch?',
      options: [
        'Adipozyten → Fettgewebe · Chondrozyten → Knorpel · Osteozyten → Knochen',
        'Chondrozyten → Fettgewebe · Fibrozyten → Knochen · Adipozyten → Knorpel',
        'Osteozyten → Bindegewebe · Adipozyten → Knochen · Fibrozyten → Fettgewebe',
        'Chondrozyten → Sehnen · Osteozyten → Lymphknoten · Fibrozyten → Gelenkspalt',
      ],
      correctIndex: 0,
      explanation:
        'Adipozyten speichern Fett, Chondrozyten liegen im Knorpel, Osteozyten sitzen im Knochen und Fibrozyten gehören zum eigentlichen Bindegewebe.',
    },
    {
      id: 'bf-ct-07',
      prompt: 'Welche Zellen im Bindegewebe zählen zu den mobilen Abwehrzellen statt zu den ortsständigen Matrixbildnern?',
      options: [
        'Makrophagen (Fresszellen) und Mastzellen',
        'Fibrozyten und Fibroblasten',
        'Unirektionale Adipozyten (Fettzellen)',
        'Reife Chondrozyten in Knorpellakunen',
      ],
      correctIndex: 0,
      explanation:
        'Abwehrzellen wie Makrophagen und Lymphozyten wandern aus dem Blut ins lockere Bindegewebe ein, um Krankheitserreger abzufangen.',
    },
    {
      id: 'bf-ct-08',
      prompt: 'Aus welchen zwei Hauptbestandteilen setzt sich die Interzellularsubstanz (Extrazellulärmatrix) zusammen?',
      options: [
        'Aus der Grundsubstanz und eingelagerten Fasern',
        'Aus Fettvakuolen und Calciumphosphat-Kristallen',
        'Aus Zellkernen und freien Mitochondrien',
        'Aus Aktinfilamenten und Myosinköpfen',
      ],
      correctIndex: 0,
      explanation:
        'Die Interzellularsubstanz besteht immer aus der gallertartigen Grundsubstanz (Wasser, Proteoglykane, Glykoproteine) plus den strukturgebenden Fasern.',
    },
    {
      id: 'bf-ct-09',
      prompt: 'Welche drei Stoffgruppen bilden die amorphe Grundsubstanz des Bindegewebes?',
      options: [
        'Wasser, Proteoglykane und Glykoproteine',
        'Kollagen, Elastin und Retikulin',
        'Triglyceride, Cholesterin und Phospholipide',
        'Calcium, Phosphat und Eisen',
      ],
      correctIndex: 0,
      explanation:
        'Stark wasserbindende Proteoglykane, strukturverknüpfende Glykoproteine und viel Wasser bilden die Grundsubstanz für Diffusion und Druckelastizität.',
    },
    {
      id: 'bf-ct-10',
      prompt: 'Warum wirkt die Grundsubstanz durch ihre Proteoglykane ähnlich wie ein druckfester Schwamm bzw. „Beton“?',
      options: [
        'Weil Proteoglykane große Mengen Wasser binden und dadurch eine gelartige, druckstabile Diffusionsstrecke bilden',
        'Weil Proteoglykane sich wie starre Stahlstangen in einer Zugrichtung ausrichten',
        'Weil Proteoglykane reine Fetttröpfchen zwischen den Zellen speichern',
        'Weil Proteoglykane die Matrix komplett wasserundurchlässig versiegeln',
      ],
      correctIndex: 0,
      explanation:
        'Negativ geladene Zuckerketten der Proteoglykane ziehen Wasser an; so entsteht ein prall-elastisches Gel, durch das Nährstoffe zu den Zellen diffundieren.',
    },
    {
      id: 'bf-ct-11',
      prompt: 'Welche Funktion übernehmen Glykoproteine innerhalb der Grundsubstanz?',
      options: [
        'Sie verknüpfen als Haftmoleküle Zellen, Fasern und Grundsubstanz miteinander',
        'Sie liefern direkte Wärmeenergie statt ATP in Fettzellen',
        'Sie bilden rote Blutkörperchen im lockeren Bindegewebe',
        'Sie spalten elastische Fasern bei Muskelkontraktion',
      ],
      correctIndex: 0,
      explanation:
        'Adhäsive Glykoproteine (wie Fibronektin) verankern Zellen mechanisch an der umgebenden Fasermatrix.',
    },
    {
      id: 'bf-ct-12',
      prompt: 'Welche drei Faserarten kommen in der Interzellularsubstanz von Binde- und Stützgeweben vor?',
      options: [
        'Kollagenfasern, elastische Fasern und retikuläre Fasern',
        'Myofibrillen, Neurofibrillen und Gliafasern',
        'Hyaline Fasern, braune Fasern und weiße Fasern',
        'Epithelfasern, Sehnenfasern und Endothelfasern',
      ],
      correctIndex: 0,
      explanation:
        'Kollagen-, elastische und retikuläre Fasern bestimmen die mechanische Festigkeit, Dehnbarkeit und Netzbildung des Gewebes.',
    },
    {
      id: 'bf-ct-13',
      prompt: 'Welche mechanische Eigenschaft ist typisch für Kollagenfasern (entsprechend der „Stahlarmierung“ im Stahlbeton)?',
      options: [
        'Extrem hohe Zugfestigkeit bei kaum vorhandener Dehnbarkeit',
        'Reversible Gummiband-Dehnbarkeit auf mehr als die doppelte Länge',
        'Elektrische Leitfähigkeit für Aktionspotenziale',
        'Flüssige Verschiebbarkeit ohne jede Zugstabilität',
      ],
      correctIndex: 0,
      explanation:
        'Kollagenfasern sind reißfest wie Stahlseile und halten in Sehnen, Bändern und Kapseln gewaltigen Zugkräften stand.',
    },
    {
      id: 'bf-ct-14',
      prompt: 'Wo spielt die reversible Dehnbarkeit elastischer Fasern eine besonders wichtige Rolle?',
      options: [
        'In herznahen Arterien (Aorta), Lunge und elastischem Knorpel',
        'In der harten Kompakta von Röhrenknochen',
        'In den unnachgiebigen Sehnen des Unterarms',
        'In der kristallinen Rinde der Bandscheiben',
      ],
      correctIndex: 0,
      explanation:
        'Elastische Fasern dehnen sich bei Druck (z. B. Pulswelle in der Aorta oder Einatmung der Lunge) und ziehen sich passiv wieder zusammen.',
    },
    {
      id: 'bf-ct-15',
      prompt: 'Welche Struktur bilden retikuläre Fasern (Kollagen Typ III) im Körper?',
      options: [
        'Feine dreidimensionale Netze (Gitterfasergerüste), z. B. in Lymphorganen',
        'Dicke parallel verlaufende Seilbündel für hohe Muskelzüge',
        'Massiv mineralisierte Knochenbälkchen im Oberschenkel',
        'Undurchlässige Abdichtungsschichten auf Gelenkflächen',
      ],
      correctIndex: 0,
      explanation:
        'Retikuläre Fasern bilden zarte, verzweigte Maschenwerke (Retikulum), die Lymphknoten, Milz, Knochenmark und Fettzellen umspinnen.',
    },
    {
      id: 'bf-ct-16',
      prompt: 'Wie sieht eine typische Zelle des weißen Fettgewebes unter dem Mikroskop aus („Siegelringform“)?',
      options: [
        'Eine einzige riesige Fettvakuole füllt fast die Zelle und drückt den Zellkern flach an den Rand',
        'Zahlreiche winzige Fetttröpfchen liegen gleichmäßig rund um einen zentralen, kugeligen Zellkern',
        'Lange dünne Zellfortsätze verzweigen sich mit Nachbarzellen zu einem Fasernetz',
        'Die Zelle liegt einzeln in einer knorpeligen Höhle (Lakune) ohne Kontakt zu Lipiden',
      ],
      correctIndex: 0,
      explanation:
        'Weißes Fettgewebe ist univakuolär: eine große Fetttropfen-Vakuole verdrängt Kern und Zytoplasma an den Zellrand.',
    },
    {
      id: 'bf-ct-17',
      prompt: 'Welche beiden funktionellen Formen unterscheidet man beim weißen Fettgewebe?',
      options: [
        'Speicherfett (Depotfett) und Baufett',
        'Braunes Fett und gelbes Knochenmark',
        'Subkutanes Fett und retikuläres Fett',
        'Straffes Fett und lockeres Fett',
      ],
      correctIndex: 0,
      explanation:
        'Weißes Fett wirkt je nach Lage als Speicherfett (Energiereserve & Wärmeisolation) oder als mechanisch schützendes Baufett.',
    },
    {
      id: 'bf-ct-18',
      prompt: 'Welche Aufgabe erfüllt das Baufett — beispielsweise als Fettkapsel um die Nieren oder in der Augenhöhle?',
      options: [
        'Mechanische Polsterung und Lagesicherung empfindlicher Organe gegen Stöße',
        'Kurzfristiger Treibstoff bei schon leichtem Kalorienmangel',
        'Direkte Erzeugung von Zitterwärme über Mitochondrien bei Säuglingen',
        'Bildung zugfester Verbindungen zwischen Skelettmuskel und Knochen',
      ],
      correctIndex: 0,
      explanation:
        'Baufett schützt Niere (verhindert Gefäßabknickung), Augapfel und Fußsohle mechanisch und wird erst bei schwerster Auszehrung abgebaut.',
    },
    {
      id: 'bf-ct-19',
      prompt: 'Welche beiden Hauptaufgaben übernimmt das Speicherfett (Depotfett)?',
      options: [
        'Thermische Isolation des Körpers und langfristiger Energiespeicher',
        'Abpufferung der Gelenkflächen und Produktion von Gelenkschmiere',
        'Übertragung von Zugkräften und Schutz vor Knochenbrüchen',
        'Filterung von Krankheitserregern in den Lymphknoten',
      ],
      correctIndex: 0,
      explanation:
        'Speicherfett (z. B. in der Unterhaut) isoliert gegen Kälte und dient als energiereichste Reserve des Stoffwechsels.',
    },
    {
      id: 'bf-ct-20',
      prompt: 'Wodurch unterscheidet sich braunes Fettgewebe histologisch vom weißen Fettgewebe?',
      options: [
        'Es ist plurivakuolär (viele kleine Fetttröpfchen) und extrem reich an Mitochondrien',
        'Es enthält eine einzelne riesige Fettvakuole und fast keine Zellorganellen',
        'Es besteht überwiegend aus parallelen Kollagenfaserbündeln ohne Lipide',
        'Es liegt in geschlossenen Knorpelhöhlen (Lakunen) ohne Blutgefäße',
      ],
      correctIndex: 0,
      explanation:
        'Braunes Fett besitzt viele kleine Tröpfchen (plurivakuolär) und zahllose eisenreiche Mitochondrien, die ihm die bräunliche Färbung verleihen.',
    },
    {
      id: 'bf-ct-21',
      prompt: 'Welche besondere Funktion erfüllt braunes Fettgewebe vor allem bei Neugeborenen und Säuglingen?',
      options: [
        'Direkte Wärmebildung (Thermogenese) ohne Muskelzittern über das Protein UCP1',
        'Mechanische Abpolsterung von Knie- und Hüftgelenk bei den ersten Schritten',
        'Speicherung von Calcium und Phosphat für das Knochenwachstum',
        'Produktion von Insulin zur Regulation des Blutzuckerspiegels',
      ],
      correctIndex: 0,
      explanation:
        'Im braunen Fett entkoppelt UCP1 (Thermogenin) die Zellatmung von der ATP-Bildung, sodass Nährstoffenergie direkt als Wärme frei wird.',
    },
    {
      id: 'bf-ct-22',
      prompt: 'Warum betrachtet die moderne Medizin das Fettgewebe nicht nur als Passivspeicher, sondern als aktives endokrines Organ?',
      options: [
        'Weil Adipozyten Hormone und Botenstoffe wie Leptin, Östrogene und Zytokine ausschütten',
        'Weil Fettzellen selbstständig rote und weiße Blutkörperchen produzieren',
        'Weil Fettgewebe elektrische Aktionspotenziale wie Nervengewebe erzeugt',
        'Weil Fettgewebe Magensäure und Verdauungsenzyme in den Darm abgibt',
      ],
      correctIndex: 0,
      explanation:
        'Fettzellen produzieren u. a. das Sättigungshormon Leptin, wandeln Hormone in Östrogene um und setzen (besonders viszeral) entzündungsfördernde Zytokine frei.',
    },
    {
      id: 'bf-ct-23',
      prompt: 'Welche Wirkung vermittelt das vom Fettgewebe gebildete Hormon Leptin im Gehirn?',
      options: [
        'Es signalisiert Sättigung und meldet gefüllte Energiereserven an den Hypothalamus',
        'Es löst sofortigen Heißhunger bei sinkendem Blutzuckerspiegel aus',
        'Es aktiviert Osteoklasten zum schnellen Knochenabbau',
        'Es stimuliert direkt die Kontraktion glatter Gefäßmuskelzellen',
      ],
      correctIndex: 0,
      explanation:
        'Leptin hemmt im Normalfall den Appetit; bei starkem Übergewicht kann jedoch trotz hoher Leptinspiegel eine Leptinresistenz auftreten.',
    },
    {
      id: 'bf-ct-24',
      prompt: 'Wo liegen reife Knorpelzellen (Chondrozyten) innerhalb der Knorpelmatrix?',
      options: [
        'Einzeln oder in kleinen Gruppen in geschützten Matrixhöhlen (Lakunen)',
        'Frei schwimmend direkt innerhalb weiter Blutkapillaren',
        'Als flacher geschlossener Zellteppich außen auf der Knochenhaut',
        'Eingemauert zwischen parallel verlaufenden Sehnenbündeln ohne Matrix',
      ],
      correctIndex: 0,
      explanation:
        'Chondrozyten sitzen einzeln oder als isogene Gruppen in kleinen Hohlräumen (Lakunen) inmitten der wasserreichen Knorpelmatrix.',
    },
    {
      id: 'bf-ct-25',
      prompt: 'Warum zeigt verletztes Knorpelgewebe beim Erwachsenen eine ausgesprochen schlechte Regeneration?',
      options: [
        'Weil Knorpel keine Blutgefäße besitzt und reife Knorpelzellen sich kaum mehr teilen',
        'Weil Knorpel zu über 80 % aus schnell vergänglichen Fettvakuolen besteht',
        'Weil jede Bewegung die Knorpelzellen mechanisch sofort zerstört',
        'Weil die Synovia Nährstoffe vollständig vom Knorpel fernhält',
      ],
      correctIndex: 0,
      explanation:
        'Knorpel ist avaskulär (gefäßfrei) und nur per langsamer Diffusion versorgt; Schäden heilen daher kaum oder nur durch minderwertigen Ersatzknorpel.',
    },
    {
      id: 'bf-ct-26',
      prompt: 'Wie wird der Gelenkknorpel ohne eigene Blutgefäße mit Sauerstoff und Nährstoffen versorgt?',
      options: [
        'Durch Diffusion aus der Gelenkflüssigkeit (Synovia) nach dem Schwamm-Prinzip bei Belastungswechsel',
        'Über feine eigene Kapillarschleifen, die durch jede Knorpellakune ziehen',
        'Durch direkten aktiven Transport aus den Skelettmuskeln',
        'Ausschließlich über eine dicke Knorpelhaut direkt auf der Gleitfläche',
      ],
      correctIndex: 0,
      explanation:
        'Bei Druck wird verbrauchte Flüssigkeit aus dem Knorpel gepresst, bei Entlastung saugt er wie ein Schwamm nährstoffreiche Synovia ein.',
    },
    {
      id: 'bf-ct-27',
      prompt: 'Welche drei Knorpelarten werden im menschlichen Körper unterschieden?',
      options: [
        'Hyaliner Knorpel, elastischer Knorpel und Faserknorpel',
        'Straffer Knorpel, lockerer Knorpel und retikulärer Knorpel',
        'Weißer Knorpel, brauner Knorpel und gelber Knorpel',
        'Kompakter Knorpel, spongiöser Knorpel und irregulärer Knorpel',
      ],
      correctIndex: 0,
      explanation:
        'Je nach Faseranteil und Faserart unterscheidet man hyalinen Knorpel, elastischen Knorpel und Faserknorpel.',
    },
    {
      id: 'bf-ct-28',
      prompt: 'Welche Besonderheit zeigen die Kollagenfasern (Typ II) im hyalinen Knorpel unter dem normalen Lichtmikroskop?',
      options: [
        'Sie sind maskiert und erscheinen aufgrund derselben Lichtbrechung wie eine glasig-glatte, faserarme Grundsubstanz',
        'Sie bilden dicke, leuchtend blaue Bündel wie im Faserknorpel',
        'Sie verlaufen als dichtes schwarzes Gitterwerk außen um jede Fettvakuole',
        'Im hyalinen Knorpel kommen überhaupt keine Kollagenmoleküle vor',
      ],
      correctIndex: 0,
      explanation:
        'Die feinen Typ-II-Kollagenfibrillen haben nahezu denselben Brechungsindex wie die Grundsubstanz („maskiert“) — daher wirkt hyaliner Knorpel glasig („hyalos“).',
    },
    {
      id: 'bf-ct-29',
      prompt: 'Welche anatomischen Strukturen bestehen typischerweise aus hyalinem Knorpel?',
      options: [
        'Gelenkflächen, Rippenknorpel, Luftröhrenspangen und Nasenscheidewand',
        'Ohrmuschel, äußerer Gehörgang und Kehldeckel (Epiglottis)',
        'Knie-Menisken, Bandscheiben und Schambeinfuge (Symphyse)',
        'Herzklappen, harte Hirnhaut (Dura mater) und Lederhaut (Dermis)',
      ],
      correctIndex: 0,
      explanation:
        'Hyaliner Knorpel ist der häufigste Knorpeltyp und überzieht Gelenkflächen, bildet Rippenknorpel, Nasenscheidewand sowie die Knorpelspangen der Luftröhre.',
    },
    {
      id: 'bf-ct-30',
      prompt: 'Aus welchem Knorpeltyp bestehen Innen- und Außenmeniskus im Knie sowie der Faserring der Bandscheiben?',
      options: [
        'Faserknorpel',
        'Hyaliner Knorpel',
        'Elastischer Knorpel',
        'Verkalkter Knorpel',
      ],
      correctIndex: 0,
      explanation:
        'Faserknorpel enthält dichte Bündel straffer Kollagenfasern (Typ I) und hält extremen Druck-, Scher- und Zugkräften in Menisken, Bandscheiben und Symphyse stand.',
    },
    {
      id: 'bf-ct-31',
      prompt: 'Welcher Knorpeltyp ermöglicht es der Ohrmuschel und dem Kehldeckel (Epiglottis), nach Verbiegung sofort zurückzufedern?',
      options: [
        'Elastischer Knorpel',
        'Faserknorpel',
        'Hyaliner Knorpel',
        'Retikulärer Knorpel',
      ],
      correctIndex: 0,
      explanation:
        'Elastischer Knorpel ist von einem dichten Netz elastischer Fasern durchzogen und verleiht Ohrmuschel, Gehörgang und Kehldeckel hohe Biegeelastizität.',
    },
    {
      id: 'bf-ct-32',
      prompt: 'Welche Struktur besitzt KEIN Perichondrium (Knorpelhaut) auf ihrer belasteten Oberfläche?',
      options: [
        'Überknorpelte Gelenkflächen in echten Gelenken',
        'Die Knorpelspangen der Luftröhre (Trachea)',
        'Der Rippenknorpel am Übergang zum Brustbein',
        'Der elastische Knorpel der Ohrmuschel',
      ],
      correctIndex: 0,
      explanation:
        'Auf freien Gelenkflächen fehlt das Perichondrium für maximale Gleitfähigkeit; der Gelenkknorpel wird stattdessen über die Synovia ernährt.',
    },
    {
      id: 'bf-ct-33',
      prompt: 'Warum überträgt die Schambeinfuge (Symphyse) im vorderen Becken die dortigen Zug- und Scherkräfte mithilfe von Faserknorpel?',
      options: [
        'Weil dichte Kollagenfaserbündel gleichzeitig starke Druck- und Zugbelastungen abfangen',
        'Weil Faserknorpel durch viele elastische Fasern völlig frei beweglich ist',
        'Weil Faserknorpel ohne jede Faserstruktur glasig-glatt gleitet',
        'Weil im Faserknorpel gelbes Fettmark die Beckenknochen abpolstert',
      ],
      correctIndex: 0,
      explanation:
        'Faserknorpel kombiniert die Druckpufferung einer Knorpelmatrix mit der Zugfestigkeit dichter Kollagenfasern — ideal für Symphyse, Menisken und Bandscheiben.',
    },
    {
      id: 'bf-ct-34',
      prompt: 'Welche Unterformen unterscheidet man beim straffen kollagenen Bindegewebe anhand der Faseranordnung?',
      options: [
        'Straffes parallelfaseriges und straffes geflechtartiges Bindegewebe',
        'Straffes retikuläres und straffes elastisches Bindegewebe',
        'Weißes straffes und braunes straffes Bindegewebe',
        'Hyalines straffes und faseriges straffes Bindegewebe',
      ],
      correctIndex: 0,
      explanation:
        'Je nach Belastungsrichtung liegen die dicken Kollagenbündel streng parallel (z. B. Sehnen) oder verflochten-gekreuzt (z. B. Kapseln).',
    },
    {
      id: 'bf-ct-35',
      prompt: 'Wo ist straffes parallelfaseriges Bindegewebe aufgrund seiner einachsigen Zugfestigkeit typisch?',
      options: [
        'In Sehnen und Bändern',
        'In der Lederhaut (Dermis) und in Gelenkkapseln',
        'In Lymphknoten und in der Milz',
        'In der Unterhaut als lockeres Fettpolster',
      ],
      correctIndex: 0,
      explanation:
        'In Sehnen und Bändern wirkt der Zug fast immer entlang einer Hauptachse; exakt entlang dieser Achse sind die Kollagenfasern streng parallel ausgerichtet.',
    },
    {
      id: 'bf-ct-36',
      prompt: 'Welche anatomischen Strukturen bestehen aus straffem geflechtartigem Bindegewebe?',
      options: [
        'Lederhaut (Dermis), Organkapseln, Gelenkkapseln, Dura mater und Herzklappen',
        'Achillessehne, Patellarsehne und vorderes Kreuzband',
        'Lymphknoten, Mandeln (Tonsillen) und rotes Knochenmark',
        'Gelenkknorpel, Rippenknorpel und Nasenscheidewand',
      ],
      correctIndex: 0,
      explanation:
        'Überall dort, wo Zug- und Dehnungsbelastung aus vielen verschiedenen Richtungen einwirkt (Haut, Kapseln, Sklera, harte Hirnhaut), kreuzen sich die Faserbündel.',
    },
    {
      id: 'bf-ct-37',
      prompt: 'Welche Bindegewebsart kommt im menschlichen Körper mengenmäßig am häufigsten vor?',
      options: [
        'Lockeres kollagenes Bindegewebe',
        'Straffes parallelfaseriges Bindegewebe',
        'Retikuläres Bindegewebe',
        'Elastischer Knorpel',
      ],
      correctIndex: 0,
      explanation:
        'Lockeres Bindegewebe ist die häufigste Form: Es füllt Zwischenräume, bildet das Organgerüst (Stroma) und leitet Gefäße sowie Nerven.',
    },
    {
      id: 'bf-ct-38',
      prompt: 'Wodurch zeichnet sich lockeres kollagenes Bindegewebe histologisch gegenüber straffem Bindegewebe aus?',
      options: [
        'Durch deutlich weniger dicht gepackte Fasern, viel wasserbindende Grundsubstanz und viele Zellen',
        'Durch parallel gebündelte dicke Kollagenstränge ohne freie Grundsubstanz',
        'Durch vollständiges Fehlen von Blutgefäßen und Immunzellen',
        'Durch große univakuoläre Siegelringzellen statt Fibrozyten',
      ],
      correctIndex: 0,
      explanation:
        'Lockeres Bindegewebe bietet viel Raum für Flüssigkeitsaustausch, Gefäßverzweigungen und wandernde Abwehrzellen.',
    },
    {
      id: 'bf-ct-39',
      prompt: 'Welche Funktion übernimmt das lockere Bindegewebe direkt unterhalb von Epithelien (z. B. unter der Haut oder Schleimhaut)?',
      options: [
        'Es trägt versorgende Blutgefäße und Nerven und dient als elastische Verschiebeschicht',
        'Es verhindert durch vollständige Verknöcherung jede Verschiebung der Haut',
        'Es überträgt maximale Muskelkräfte auf die Gelenke des Armes',
        'Es produziert dort die gesamte Wärmemenge für Neugeborene',
      ],
      correctIndex: 0,
      explanation:
        'Da Epithelien selbst gefäßfrei sind, liefert das direkt darunter liegende lockere Bindegewebe Blutkapillaren, Nerven und Raum zur Verschiebung.',
    },
    {
      id: 'bf-ct-40',
      prompt: 'Welches Bindegewebe bildet das feine dreidimensionale Stützgerüst von Lymphknoten, Milz und Mandeln?',
      options: [
        'Retikuläres Bindegewebe',
        'Straffes parallelfaseriges Bindegewebe',
        'Straffes geflechtartiges Bindegewebe',
        'Braunes Fettgewebe',
      ],
      correctIndex: 0,
      explanation:
        'Retikuläres Bindegewebe bildet aus Retikulumzellen und Gitterfasern offene Maschenräume, in denen Immunzellen und Blutzellen reifen bzw. filtriert werden.',
    },
    {
      id: 'bf-ct-41',
      prompt: 'Worin liegt der mechanische Unterschied zwischen einem Gelenkband und der äußeren Gelenkkapsel?',
      options: [
        'Bänder sind parallelfaserig für Zug in eine Richtung; die Kapsel ist geflechtartig für allseitigen Schutz',
        'Bänder bestehen aus Faserknorpel; die Gelenkkapsel besteht aus hyalinem Knorpel',
        'Bänder sind aus lockerem Bindegewebe; die Gelenkkapsel besteht aus retikulärem Bindegewebe',
        'Beide bestehen ausschließlich aus braunem und weißem Baufett',
      ],
      correctIndex: 0,
      explanation:
        'Das straffe parallelfaserige Band fängt gerichtete Zugkräfte ab, während die geflechtartige Gelenkkapsel Zug in wechselnde Bewegungsrichtungen aufnimmt.',
    },
    {
      id: 'bf-ct-42',
      prompt: 'Welches Gewebe umhüllt die Nieren als schützende Kapsel und verhindert ein Abknicken der Nierengefäße?',
      options: [
        'Weißes Baufett (Capsula adiposa)',
        'Elastischer Knorpel',
        'Retikuläres Bindegewebe',
        'Straffes parallelfaseriges Bindegewebe',
      ],
      correctIndex: 0,
      explanation:
        'Die Nierenfettkapsel (Baufett) lagert die Nieren federnd in der hinteren Bauchwand und schützt vor Stößen sowie Lageverschiebungen.',
    },
    {
      id: 'bf-ct-43',
      prompt: 'Warum knickt die Luftröhre (Trachea) beim Einatmen trotz Unterdruck nicht zusammen?',
      options: [
        'Hufeisenförmige Spangen aus hyalinem Knorpel halten das Lumen offen',
        'Ringe aus braunem Fettgewebe stützen die Trachealwand von außen',
        'Ein dichtes Netz aus parallelen Sehnen hält die Luftröhre unter Zug',
        'Verknöcherte kurze Knochen bilden eine geschlossene Röhre um den Kehlkopf',
      ],
      correctIndex: 0,
      explanation:
        'Etwa 16–20 hufeisenförmige hyaline Knorpelspangen verleihen der Luftröhre Formstabilität bei gleichzeitiger Beweglichkeit.',
    },
    {
      id: 'bf-ct-44',
      prompt: 'Was beschreibt das Prinzip des „Stahlbetons“ beim Aufbau der Interzellularsubstanz am treffendsten?',
      options: [
        'Grundsubstanz trägt wie Beton die Druckkräfte, Kollagenfasern fangen wie Stahl die Zugkräfte auf',
        'Adipozyten bilden den Beton, retikuläre Zellen leiten als Stahl Signale weiter',
        'Calcium bildet den Beton, elastische Fasern ersetzen den Knochen komplett',
        'Grundsubstanz verhindert jeden Wasserzutritt, Fasern lösen den Verbund auf',
      ],
      correctIndex: 0,
      explanation:
        'Erst die Kombination aus wasserreicher, druckfester Grundsubstanz und reißfesten Kollagenfasern macht Binde- und Stützgewebe alltagstauglich belastbar.',
    },
    {
      id: 'bf-ct-45',
      prompt: 'Welche Struktur-Ort-Kombination ist histologisch durchweg korrekt?',
      options: [
        'Meniskus → Faserknorpel · Ohrmuschel → Elastischer Knorpel · Milz → Retikuläres Bindegewebe',
        'Bandscheibe → Hyaliner Knorpel · Sehne → Geflechtartiges Bindegewebe · Nase → Faserknorpel',
        'Gelenkfläche → Elastischer Knorpel · Dermis → Parallelfaseriges Bindegewebe · Lymphknoten → Lockeres Fett',
        'Epiglottis → Hyaliner Knorpel · Symphyse → Elastischer Knorpel · Niere → Braunfett',
      ],
      correctIndex: 0,
      explanation:
        'Meniskus/Bandscheiben bestehen aus Faserknorpel, die Ohrmuschel aus elastischem Knorpel und das Gerüst der Milz aus retikulärem Bindegewebe.',
    },
  ],

  'anatomie-gefaesssystem-3': [
    {
      id: 'bf-vas-01',
      prompt: 'Wie unterscheidet man in der Anatomie grundsätzlich eine Arterie von einer Vene?',
      options: [
        'Arterien führen Blut vom Herzen weg, Venen führen Blut zum Herzen hin',
        'Arterien führen immer O₂-reiches Blut, Venen immer O₂-armes Blut',
        'Arterien verlaufen immer tief im Knochen, Venen ausschließlich direkt unter der Haut',
        'Arterien besitzen Venenklappen, Venen haben niemals eine Tunica media',
      ],
      correctIndex: 0,
      explanation:
        'Die Richtung zum Herzen ist entscheidend: Die Lungenarterie führt z. B. O₂-armes Blut vom Herzen weg zur Lunge, die Lungenvene O₂-reiches Blut zum Herzen zurück.',
    },
    {
      id: 'bf-vas-02',
      prompt: 'Welches Gefäß leitet sauerstoffarmes Blut aus der rechten Herzkammer in den Lungenkreislauf?',
      options: [
        'Die Lungenarterie (Arteria / Truncus pulmonalis)',
        'Die Lungenvene (Vena pulmonalis)',
        'Die Hauptschlagader (Aorta)',
        'Die obere Hohlvene (Vena cava superior)',
      ],
      correctIndex: 0,
      explanation:
        'Im kleinen Kreislauf pumpt der rechte Ventrikel O₂-armes Blut über den Truncus pulmonalis und die Lungenarterien in die Lunge.',
    },
    {
      id: 'bf-vas-03',
      prompt: 'In welchen Herzraum münden die Lungenvenen (Venae pulmonales) mit dem frisch mit Sauerstoff angereicherten Blut?',
      options: [
        'In den linken Vorhof (Atrium sinistrum)',
        'In den rechten Vorhof (Atrium dextrum)',
        'Direkt in die linke Herzkammer',
        'Direkt in die rechte Herzkammer',
      ],
      correctIndex: 0,
      explanation:
        'Vier Lungenvenen bringen sauerstoffreiches Blut aus der Lunge in den linken Vorhof; von dort gelangt es in die linke Kammer und die Aorta.',
    },
    {
      id: 'bf-vas-04',
      prompt: 'Welcher Herzabschnitt wirft das Blut über die Aorta in den großen Körperkreislauf aus?',
      options: [
        'Die linke Herzkammer (Ventriculus sinister)',
        'Die rechte Herzkammer (Ventriculus dexter)',
        'Der rechte Vorhof (Atrium dextrum)',
        'Der linke Vorhof (Atrium sinistrum)',
      ],
      correctIndex: 0,
      explanation:
        'Der muskelstarke linke Ventrikel baut den hohen Druck für den großen Körperkreislauf auf und treibt das Blut durch die Aortenklappe in die Aorta.',
    },
    {
      id: 'bf-vas-05',
      prompt: 'Wohin führen obere und untere Hohlvene (Vena cava superior und inferior) das sauerstoffarme Körperblut zurück?',
      options: [
        'In den rechten Vorhof (Atrium dextrum)',
        'In den linken Vorhof (Atrium sinistrum)',
        'In die linke Herzkammer',
        'Direkt in die Lungenarterie',
      ],
      correctIndex: 0,
      explanation:
        'Beide Hohlvenen münden in den rechten Vorhof, der das Blut über die Trikuspidalklappe in die rechte Kammer weiterleitet.',
    },
    {
      id: 'bf-vas-06',
      prompt: 'Welche der folgenden Gefäßgruppen führen beim gesunden Erwachsenen ausnahmslos sauerstoffreiches Blut?',
      options: [
        'Aorta und Lungenvenen (Venae pulmonales)',
        'Aorta und Lungenarterien (Arteriae pulmonales)',
        'Obere Hohlvene und Lungenvenen',
        'Untere Hohlvene und Truncus pulmonalis',
      ],
      correctIndex: 0,
      explanation:
        'Die Lungenvenen bringen sauerstoffreiches Blut von der Lunge zum linken Herzen; die Aorta verteilt es anschließend in den Körper.',
    },
    {
      id: 'bf-vas-07',
      prompt: 'Warum besitzt die linke Herzkammer eine deutlich dickere Muskelschicht als die rechte Herzkammer?',
      options: [
        'Weil der Widerstand im langen Körperkreislauf viel höher ist als im kurzen Lungenkreislauf',
        'Weil die linke Kammer pro Herzschlag doppelt so viel Blutvolumen auswirft wie die rechte',
        'Weil die linke Kammer keinen Vorhof über sich besitzt',
        'Weil in der linken Kammer venöse Klappen den Rückfluss erschweren',
      ],
      correctIndex: 0,
      explanation:
        'Beide Kammern fördern pro Schlag exakt dasselbe Volumen, doch der große Körperkreislauf erfordert rund 5–6× höheren Druck als der Lungenkreislauf.',
    },
    {
      id: 'bf-vas-08',
      prompt: 'Wie verläuft das generelle Schaltungsprinzip des Blutgefäßsystems in den meisten Organen?',
      options: [
        'Arterie → Arteriole → ein Kapillargebiet → Venole → Vene',
        'Arterie → Vene → zwei Kapillargebiete → Arteriole → Herz',
        'Vene → Arteriole → Aorta → Lymphknoten → Arterie',
        'Arteriole → Venenklappe → Aorta → Sinusoid → Kapillare',
      ],
      correctIndex: 0,
      explanation:
        'Im Regelfall durchströmt das Blut zwischen arteriellem Zufluss und venösem Abfluss genau ein Kapillarbett zum Stoffaustausch.',
    },
    {
      id: 'bf-vas-09',
      prompt: 'Was kennzeichnet ein Pfortadersystem im Blutgefäßsystem?',
      options: [
        'Zwei Kapillargebiete sind hintereinandergeschaltet und über eine Pfortader verbunden',
        'Eine direkte Kurzschlussverbindung zwischen Arterie und Vene ohne Kapillaren',
        'Ein besonders dickes Kapillarnetz mit eigener Muskelschicht und Venenklappen',
        'Eine Verzweigung der Aorta direkt in den rechten Vorhof',
      ],
      correctIndex: 0,
      explanation:
        'Beim Pfortadersystem (z. B. Darmkapillaren → Pfortader → Lebersinusoide) passiert das Blut nacheinander zwei Kapillarbetten.',
    },
    {
      id: 'bf-vas-10',
      prompt: 'Welchen physiologischen Vorteil bietet das Pfortadersystem zwischen Darm und Leber?',
      options: [
        'Nährstoffe und mögliche Giftstoffe aus dem Darm gelangen zuerst direkt zur Kontrolle und Verarbeitung in die Leber',
        'Das Blut umgeht die Leber vollständig, damit Fette schneller das Gehirn erreichen',
        'Der Blutdruck wird vor der Leber auf systolische Aortenwerte verdoppelt',
        'Sauerstoffarmes Darmblut wird in der Pfortader bereits mit Luft aus dem Magen beladen',
      ],
      correctIndex: 0,
      explanation:
        'Alles venöse Blut aus Magen, Darm und Milz fließt über die Vena portae in die Lebersinusoide zur Entgiftung und Stoffwechselregulation.',
    },
    {
      id: 'bf-vas-11',
      prompt: 'Welche Funktion erfüllen arterielle und venöse Anastomosen im Körper?',
      options: [
        'Sie bilden Querverbindungen zwischen parallelen Gefäßen und schaffen Umgehungswege (Kollateralen)',
        'Sie schließen bei niedrigem Blutdruck alle Kapillaren vollständig vom Kreislauf ab',
        'Sie sorgen für die direkte Entgiftung von Stoffwechselprodukten in der Leber',
        'Sie verankern große Arterien am Periost der angrenzenden Knochen',
      ],
      correctIndex: 0,
      explanation:
        'Wenn ein Ast verengt oder abgedrückt wird, sichern Anastomosen als Kollateral-Umgehungskreislauf die Durchblutung des Gewebes.',
    },
    {
      id: 'bf-vas-12',
      prompt: 'Was bewirkt eine arteriovenöse Anastomose (AV-Anastomose), z. B. in den Fingern oder Ohren?',
      options: [
        'Sie leitet Blut direkt von einer Arteriole in eine Venole am Kapillarnetz vorbei (wichtig für Wärmeregulation)',
        'Sie speichert in der Systole Druckenergie für den Windkesseleffekt',
        'Sie verhindert den Blutrückfluss aus den Beinen mithilfe doppelter Klappen',
        'Sie versorgt die Tunica media sehr dicker Venenwände von innen',
      ],
      correctIndex: 0,
      explanation:
        'Über geöffnete AV-Anastomosen strömt rasch warmes Blut zur Hautoberfläche (Wärmeabgabe) oder drosselt bei Kälte die periphere Auskühlung.',
    },
    {
      id: 'bf-vas-13',
      prompt: 'Wie heißen die drei klassischen Wandschichten großer und mittlerer Blutgefäße von innen nach außen?',
      options: [
        'Tunica interna (Intima), Tunica media (Media), Tunica externa (Adventitia)',
        'Tunica externa, Lamina elastica interna, Perizyten-Schicht',
        'Periost, Kompakta, Endost',
        'Endothel, Synovia, Basalmembran',
      ],
      correctIndex: 0,
      explanation:
        'Von innen (am Lumen) nach außen folgen immer Intima (Tunica interna), Muskelschicht (Tunica media) und äußere Bindegewebsschicht (Tunica externa/Adventitia).',
    },
    {
      id: 'bf-vas-14',
      prompt: 'Welche Bestandteile gehören zur innersten Gefäßwandschicht, der Tunica interna (Intima)?',
      options: [
        'Endothel, subendotheliales lockeres Bindegewebe und Lamina elastica interna',
        'Glatte Ringmuskulatur, Fettzellen und Vasa vasorum',
        'Knorpelspangen, Perichondrium und Kollagenfaserbündel',
        'Adventitia-Fibrozyten, Perizyten und Nervengeflechte',
      ],
      correctIndex: 0,
      explanation:
        'Die Intima besteht am Lumen aus dem einschichtigen Endothel, darunter lockerem Bindegewebe und zur Media hin der Lamina elastica interna.',
    },
    {
      id: 'bf-vas-15',
      prompt: 'Welche Aufgabe hat das Endothel an der Innenseite jedes Blutgefäßes?',
      options: [
        'Es bildet eine glatte, gerinnungshemmende Gleitfläche und steuert Stoffaustausch sowie Gefäßweite mit',
        'Es zieht sich aktiv rhythmisch zusammen wie ein zweites Herz',
        'Es verankert das Gefäß von außen fest an den Nachbarorganen',
        'Es verhindert jeden Wasseraustausch zwischen Blut und Gewebe',
      ],
      correctIndex: 0,
      explanation:
        'Ein intaktes Endothel verhindert Blutgerinnsel (Thrombosen) und schüttet Botenstoffe wie NO zur Gefäßerweiterung aus.',
    },
    {
      id: 'bf-vas-16',
      prompt: 'Aus welchem Gewebe besteht vorrangig die mittlere Wandschicht (Tunica media) von Arterien und Venen?',
      options: [
        'Aus zirkulär verlaufenden glatten Muskelzellen und elastischen Fasern',
        'Aus quergestreiften Skelettmuskelfasern und hyalinem Knorpel',
        'Aus univakuolärem weißem Baufett und Retikulumzellen',
        'Aus mehrschichtigem Plattenepithel und Nervenzellen',
      ],
      correctIndex: 0,
      explanation:
        'Die Tunica media reguliert über Kontraktion oder Entspannung ihrer glatten Muskulatur den Gefäßdurchmesser und fängt Druckkräfte auf.',
    },
    {
      id: 'bf-vas-17',
      prompt: 'Welche Funktion übernimmt die Tunica externa (Adventitia) als äußerste Gefäßwandschicht?',
      options: [
        'Bindegewebige Verankerung im umliegenden Gewebe sowie Führung von Gefäßnerven und Vasa vasorum',
        'Bildung halbmondförmiger Venenklappen direkt am Blutstrom',
        'Erzeugung der glatten Innenfläche zur Verhinderung von Blutgerinnung',
        'Steuerung des unmittelbaren Stoffaustauschs in den echten Kapillaren',
      ],
      correctIndex: 0,
      explanation:
        'Die Adventitia verbindet das Blutgefäß flexibel mit der Umgebung und beherbergt die kleinen versorgenden Wandgefäße sowie sympathische Nerven.',
    },
    {
      id: 'bf-vas-18',
      prompt: 'Woran unterscheidet man im Querschnitt typischerweise eine muskuläre Arterie von einer gleich großen Begleitvene?',
      options: [
        'Die Arterie hat eine deutlich dickere Tunica media und ein engeres rundes Lumen; die Vene ist dünnwandiger mit weiterem Lumen',
        'Die Vene besitzt eine massiv dickere Tunica media und niemals elastische Fasern',
        'Die Arterie besitzt zahlreiche Venenklappen in der Intima, während die Vene klappenlos ist',
        'Die Vene enthält keinen Dreischichten-Aufbau und besteht nur aus Endothel',
      ],
      correctIndex: 0,
      explanation:
        'Wegen des hohen Blutdrucks ist die Muskelwand (Media) der Arterie viel kräftiger ausgebildet und hält ihr Lumen auch im histologischen Schnitt rund.',
    },
    {
      id: 'bf-vas-19',
      prompt: 'Aus welcher Wandschicht gehen Venenklappen strukturell hervor?',
      options: [
        'Aus segel- bzw. taschenförmigen Einfaltungen der Tunica interna (Intima)',
        'Aus ringförmigen Abschnürungen der Tunica media',
        'Aus knorpeligen Spangen innerhalb der Tunica externa',
        'Aus verzweigten Perizyten an der Außenseite der Vene',
      ],
      correctIndex: 0,
      explanation:
        'Venenklappen sind mit Endothel überzogene Bindegewebsfalten der Tunica interna, die wie Rückschlagventile nur Blutfluss Richtung Herz zulassen.',
    },
    {
      id: 'bf-vas-20',
      prompt: 'Warum brauchen die Beinvenen Venenklappen, die Arterien jedoch nicht?',
      options: [
        'Weil der Blutdruck in Venen niedrig ist und das Blut gegen die Schwerkraft herzwärts zurückkehren muss',
        'Weil in Arterien das Blut langsamer fließt als in den tiefen Beinvenen',
        'Weil Venen keine Tunica externa besitzen und sonst zusammenfallen würden',
        'Weil Arterien auf ihrer gesamten Länge aktiv wie Skelettmuskeln zucken',
      ],
      correctIndex: 0,
      explanation:
        'In den Venen herrscht ein Niederdrucksystem; ohne Klappen würde das Blut im Stehen sofort der Schwerkraft folgend in die Beine zurücksacken.',
    },
    {
      id: 'bf-vas-21',
      prompt: 'Welcher Gefäßabschnitt speichert im Ruhezustand als „Kapazitätssystem“ rund 60–70 % des gesamten Blutvolumens?',
      options: [
        'Das Venensystem',
        'Die elastischen Arterien nahe dem Herzen',
        'Die muskulären Arteriolen vor den Kapillaren',
        'Die feinen Kapillarnetze der Körperorgane',
      ],
      correctIndex: 0,
      explanation:
        'Dank ihrer dünneren, dehnbaren Wand dienen die Venen als großes Blutreservoir (Kapazitätsgefäße).',
    },
    {
      id: 'bf-vas-22',
      prompt: 'Welche Arterien übernehmen die sogenannte Windkesselfunktion?',
      options: [
        'Herznahe Arterien vom elastischen Typ (vor allem die Aorta)',
        'Kleine muskuläre Arteriolen direkt vor den Kapillarbetten',
        'Tiefe Beinvenen zwischen den Wadenmuskeln',
        'Feine Vasa vasorum in der Adventitia',
      ],
      correctIndex: 0,
      explanation:
        'Die Aorta und große herznahe Arterien enthalten besonders viele elastische Fasern in ihrer Media, um den stoßweisen Auswurf abzupuffern.',
    },
    {
      id: 'bf-vas-23',
      prompt: 'Was geschieht bei der Windkesselfunktion der Aorta während der Systole (Auswurfphase des Herzens)?',
      options: [
        'Die elastische Aortenwand dehnt sich durch das ausgeworfene Blut und speichert potenzielle Druckenergie',
        'Die Aortenklappe schließt sich und die Aorta verengt sich aktiv durch Muskelkontraktion',
        'Das Blut strömt aus der Aorta über Venenklappen in das linke Herz zurück',
        'Die elastischen Fasern der Aorta erschlaffen und unterbrechen den Blutfluss bis zur Diastole',
      ],
      correctIndex: 0,
      explanation:
        'In der Systole wird ein Teil des Schlagvolumens elastisch in der gedehnten Aortenwand zwischengespeichert.',
    },
    {
      id: 'bf-vas-24',
      prompt: 'Welche Herzklappe schließt zu Beginn der Diastole, sodass die elastische Rückstellung der Aorta das Blut in den Körper weiterdrückt?',
      options: [
        'Die Aortenklappe (Taschenklappe)',
        'Die Mitralklappe (Zweizipfelklappe)',
        'Die obere Venenklappe',
        'Die Trikuspidalklappe (Dreizipfelklappe)',
      ],
      correctIndex: 0,
      explanation:
        'Sobald die Diastole beginnt, schließt die Aortenklappe das Herz ab; die elastische Wand der Aorta zieht sich zusammen und hält den Blutfluss kontinuierlich aufrecht.',
    },
    {
      id: 'bf-vas-25',
      prompt: 'Welchen Gesamtnutzen hat der Windkesseleffekt für den Kreislauf?',
      options: [
        'Er glättet den stoßweisen Herz-Auswurf zu einem gleichmäßigen Blutfluss und dämpft extreme Druckspitzen',
        'Er sorgt dafür, dass der Blutdruck in den Kapillaren zwischen den Herzschlägen auf null fällt',
        'Er trennt sauerstoffreiches und sauerstoffarmes Blut innerhalb der Lungenkapillaren',
        'Er verdoppelt die Herzfrequenz während der körperlichen Ruhephase',
      ],
      correctIndex: 0,
      explanation:
        'Ohne Windkesseleffekt würde das Blut nur ruckartig in der Systole fließen und in der Diastole zum Stillstand kommen.',
    },
    {
      id: 'bf-vas-26',
      prompt: 'Wie verändert sich der Blutdruck, wenn im Alter oder bei Arteriosklerose die Elastizität der Aorta abnimmt?',
      options: [
        'Der systolische Druck steigt stärker an, während der diastolische Druck absinkt (größere Blutdruckamplitude)',
        'Systolischer und diastolischer Blutdruck nähern sich immer weiter auf exakt denselben Wert an',
        'Beide Blutdruckwerte fallen dauerhaft unter den venösen Druck',
        'Nur der venöse Druck in den Lungenvenen steigt deutlich an',
      ],
      correctIndex: 0,
      explanation:
        'Eine steife Aorta kann in der Systole weniger Volumen abfedern (höherer Maximaldruck) und in der Diastole weniger Druck nachliefern (niedrigerer Minimaldruck).',
    },
    {
      id: 'bf-vas-27',
      prompt: 'Was geschieht mit den Klappen eines Beinvenensegments, wenn sich der umliegende Skelettmuskel bei der Muskelpumpe anspannt?',
      options: [
        'Die obere Klappe öffnet sich herzwärts, die untere schließt und verhindert den Rückstau',
        'Beide Klappen öffnen sich gleichzeitig, sodass Blut nach oben und unten ausweicht',
        'Die obere Klappe schließt dicht ab und die untere öffnet sich Richtung Fuß',
        'Beide Klappen bleiben durch den Druck fest verschlossen',
      ],
      correctIndex: 0,
      explanation:
        'Der steigende Druck durch den angespannten Muskel presst das Blut in Richtung des geringeren Widerstands — nach oben durch die sich öffnende proximale Klappe.',
    },
    {
      id: 'bf-vas-28',
      prompt: 'Was passiert in der anschließenden Entspannungsphase der Muskelpumpe?',
      options: [
        'Die obere Klappe schließt (kein Rückfluss), während die untere Klappe öffnet und neues Blut nachströmen lässt',
        'Die obere Klappe bleibt geöffnet und Blut fällt aus der Hohlvene zurück ins Bein',
        'Die untere Klappe schließt und verhindert jede erneute Füllung der Vene',
        'Die Vene verkürzt sich aktiv, um das Blut bis zum nächsten Muskelzug zu blockieren',
      ],
      correctIndex: 0,
      explanation:
        'Bei Muskelentspannung fällt der Druck im Venensegment ab: von oben drückt die Blutsäule die obere Klappe zu, von unten strömt Blut nach.',
    },
    {
      id: 'bf-vas-29',
      prompt: 'Welcher Faktor unterstützt neben den Venenklappen und der Muskelpumpe zusätzlich den venösen Rücktransport tiefer Beinvenen?',
      options: [
        'Die begleitende arterielle Pulswelle sowie der Unterdruck-Sog beim Einatmen (Atempumpe)',
        'Der elastische Rückstoß der kleinen Hautkapillaren im Fuß',
        'Eine aktive Muskelkontraktion der Vasa vasorum',
        'Der vollständige Verschluss der arteriovenösen Anastomosen',
      ],
      correctIndex: 0,
      explanation:
        'Tief verlaufende Venen liegen meist direkt neben pulsierenden Arterien in einer gemeinsamen Bindegewebsscheide (Pulsübertragung); auch der Brustkorb-Sog beim Einatmen hilft.',
    },
    {
      id: 'bf-vas-30',
      prompt: 'Wie entsteht bei nachlassender Venenwandspannung eine sogenannte Klappeninsuffizienz?',
      options: [
        'Die Vene weitet sich aus, sodass die Klappensegel sich in der Mitte nicht mehr berühren und Blut zurückfließt (Reflux)',
        'Die Venenklappen verknöchern komplett und verschließen das Gefäß vollständig',
        'Die Tunica media wird zu dick und verengt das Venenlumen auf ein Zehntel',
        'Sauerstoffreiches Blut tritt aus dem Arterienlumen direkt durch die Venenklappen',
      ],
      correctIndex: 0,
      explanation:
        'Durch verminderte Wandspannung weitet sich das Gefäßrohr; die Klappenränder schließen nicht mehr bündig, sodass Blut nach unten zurücksackt.',
    },
    {
      id: 'bf-vas-31',
      prompt: 'Welches Krankheitsbild entwickelt sich typischerweise aus einer chronischen Klappeninsuffizienz in den oberflächlichen Beinvenen?',
      options: [
        'Varikosis (Krampfadern) mit geschlängelten, ausgesackten Venen',
        'Osteoporose mit Rückgang der Trabekeldichte',
        'Windkessel-Hypertonie der herznahen Aorta',
        'Knorpelatrophie durch fehlende Synoviabildung',
      ],
      correctIndex: 0,
      explanation:
        'Der chronische Rückstau erhöht den Druck auf die Venenwand weiter und führt zur typischen Aussackung und Schlängelung (Varikosis).',
    },
    {
      id: 'bf-vas-32',
      prompt: 'Welche Gefäßabschnitte bilden gemeinsam die Mikrozirkulation (Endstrombahn) in einem Organ?',
      options: [
        'Arteriole, Kapillarnetz und Venole',
        'Aorta, Hohlvene und Lungenarterie',
        'Tunica interna, Tunica media und Tunica externa',
        'Vasa vasorum interna und Vena cava inferior',
      ],
      correctIndex: 0,
      explanation:
        'Zwischen Arteriolen (Zustromregulation), Kapillaren (Stoffaustausch) und Venolen (Abfluss) findet die eigentliche Versorgung der Körperzellen statt.',
    },
    {
      id: 'bf-vas-33',
      prompt: 'Welche Zellen rund um die Arteriole steuern maßgeblich, wie viel Blut in das nachgeschaltete Kapillarbett fließt?',
      options: [
        'Ringförmige glatte Gefäßmuskelzellen (als Widerstandsgefäß-Regulation)',
        'Mehrkernige Osteoklasten aus dem Nachbarknochen',
        'Einfaltungen von Venenklappen innerhalb der Arteriole',
        'Reife Adipozyten der Adventitia',
      ],
      correctIndex: 0,
      explanation:
        'Arteriolen gelten als die zentralen Widerstandsgefäße: Ihre glatten Muskelzellen verengen oder erweitern das Lumen gezielt nach aktuellem Bedarf.',
    },
    {
      id: 'bf-vas-34',
      prompt: 'Welche Aufgabe haben Perizyten außen auf den Kapillaren und postkapillären Venolen?',
      options: [
        'Sie stützen und stabilisieren das Mikrogefäß von außen, regulieren die Durchlässigkeit und helfen bei der Gefäßneubildung',
        'Sie bilden wie Venenklappen mechanische Rückschlagventile im Kapillarlumen',
        'Sie erzeugen im Endothel neue rote Blutkörperchen (Erythrozyten)',
        'Sie bilden eine dicke mehrlagige Tunica media aus Skelettmuskeln',
      ],
      correctIndex: 0,
      explanation:
        'Verzweigte Perizyten liegen direkt in der Basalmembran auf dem Kapillar-Endothel und sind essenziell für Stabilität und Schrankenfunktion (z. B. im Gehirn).',
    },
    {
      id: 'bf-vas-35',
      prompt: 'Warum besitzen echte Kapillaren im Gegensatz zu Arterien und Venen keine Tunica media und keine Tunica externa?',
      options: [
        'Weil eine möglichst dünne Wand (nur Endothel + Basalmembran) kurze Diffusionswege für Gase und Nährstoffe garantiert',
        'Weil in Kapillaren der Blutdruck höher ist als in der Aorta',
        'Weil Kapillaren gar kein Blut führen, sondern nur reine Fettzellen enthalten',
        'Weil die Kapillarwand bereits aus mehreren Schichten Faserknorpel besteht',
      ],
      correctIndex: 0,
      explanation:
        'Der Stoffaustausch gelingt nur durch die extrem dünne einschichtige Barriere aus Endothelzelle und Basalmembran.',
    },
    {
      id: 'bf-vas-36',
      prompt: 'Welche drei morphologischen Kapillartypen werden nach ihrer Durchlässigkeit unterschieden?',
      options: [
        'Kontinuierliche, fenestrierte und diskontinuierliche Kapillaren (Sinusoide)',
        'Elastische, muskuläre und retikuläre Kapillaren',
        'Arterielle, venöse und portale Kapillaren',
        'Hyaline, faserige und kollagene Kapillaren',
      ],
      correctIndex: 0,
      explanation:
        'Je nach Organbedarf nimmt die Durchlässigkeit von kontinuierlich (geschlossen) über fenestriert (Poren) bis diskontinuierlich (Lücken) zu.',
    },
    {
      id: 'bf-vas-37',
      prompt: 'Welches Merkmal ist kennzeichnend für eine kontinuierliche Kapillare?',
      options: [
        'Geschlossene Endothelzellen mit Tight & Adherens Junctions sowie eine durchgehende Basalmembran',
        'Zahlreiche echte Endothelporen (Fenestrae) bei ebenfalls lückenhafter Basalmembran',
        'Weite Zellspalten, durch die ganze rote Blutkörperchen ungehindert wandern',
        'Das völlige Fehlen eines Zellkerns und einer Basalmembran',
      ],
      correctIndex: 0,
      explanation:
        'Kontinuierliche Kapillaren dichten am stärksten ab (z. B. Skelettmuskel, Lunge und besonders streng in der Blut-Hirn-Schranke).',
    },
    {
      id: 'bf-vas-38',
      prompt: 'Wofür stehen die Begriffe „Tight Junctions“ und „Adherens Junctions“ im Endothel kontinuierlicher Kapillaren?',
      options: [
        'Für enge Zell-Zell-Kontakte, die benachbarte Endothelzellen fest miteinander verbinden und abdichten',
        'Für zwei hintereinanderliegende Venenklappen in den tiefen Beinvenen',
        'Für elastische Ringe rund um die Aortenwurzel',
        'Für Öffnungen in der Basalmembran von Lebersinusoiden',
      ],
      correctIndex: 0,
      explanation:
        'Tight Junctions versiegeln den Spalt zwischen den Endothelzellen, Adherens Junctions verankern sie mechanisch stabil aneinander.',
    },
    {
      id: 'bf-vas-39',
      prompt: 'Welcher Kapillartyp besitzt eine durchgehende Basalmembran, weist aber zahlreiche echte Poren (Fenestrae) durch die Endothelzellen auf?',
      options: [
        'Fenestrierter Kapillartyp',
        'Kontinuierlicher Kapillartyp',
        'Diskontinuierlicher Kapillartyp (Sinusoid)',
        'Arteriovenöser Kurzschluss-Typ',
      ],
      correctIndex: 0,
      explanation:
        'Fenestrierte Kapillaren lassen Wasser und kleine gelöste Stoffe rasch durch Endothelporen passieren, während größere Proteine an der Basalmembran zurückgehalten werden.',
    },
    {
      id: 'bf-vas-40',
      prompt: 'In welchen Organen ist der fenestrierte Kapillartyp für raschen Flüssigkeits- oder Hormonaustausch besonders typisch?',
      options: [
        'In den Nierenkörperchen (Glomeruli), endokrinen Drüsen und der Darmschleimhaut',
        'Im Gehirn zum Schutz der Blut-Hirn-Schranke',
        'In der festen Rindenschicht langer Röhrenknochen',
        'In der glatten Wand von Bandscheiben und Gelenkknorpeln',
      ],
      correctIndex: 0,
      explanation:
        'Nierenfilter, Hormondrüsen und Darmzotten benötigen schnellen Durchtritt für Flüssigkeit, Hormone oder Nährstoffe — exakt dafür sind Fenestrae ideal.',
    },
    {
      id: 'bf-vas-41',
      prompt: 'Welcher Kapillartyp besitzt als einziger sowohl große inter- und intrazelluläre Lücken als auch eine lückenhafte (diskontinuierliche) Basalmembran?',
      options: [
        'Diskontinuierlicher Kapillartyp (Sinusoide)',
        'Fenestrierter Kapillartyp',
        'Kontinuierlicher Kapillartyp',
        'Elastischer Windkesseltyp',
      ],
      correctIndex: 0,
      explanation:
        'Diskontinuierliche Kapillaren (Sinusoide) maximieren die Durchlässigkeit bis hin zum ungehinderten Übertritt großer Proteine und ganzer Zellen.',
    },
    {
      id: 'bf-vas-42',
      prompt: 'In welchen Organen kommen diskontinuierliche Kapillaren (Sinusoide) vor, weil ganze Blutzellen oder große Plasmaproteine passieren müssen?',
      options: [
        'Leber, Milz und rotes Knochenmark',
        'Gehirn und Rückenmark (Blut-Hirn-Schranke)',
        'Herzmuskel und Lungenalveolen',
        'Knie-Menisken und hyaliner Gelenkknorpel',
      ],
      correctIndex: 0,
      explanation:
        'Im roten Knochenmark gelangen neu gebildete Blutzellen durch Sinusoide ins Blut; in Leber und Milz passieren große Proteine und alte Blutzellen die Wand.',
    },
    {
      id: 'bf-vas-43',
      prompt: 'Wozu dienen die sogenannten „Vasa Vasorum“ bei großen Blutgefäßen wie Aorta oder Hohlvene?',
      options: [
        'Sie versorgen die dicken äußeren Wandschichten großer Gefäße mit Blut und Sauerstoff',
        'Sie bilden das zentrale Kapillarbett in Nieren und Leber',
        'Sie verbinden die beiden Herzkammern direkt vor der Geburt',
        'Sie verhindern das Verkleben der kleinen Blutkapillaren untereinander',
      ],
      correctIndex: 0,
      explanation:
        '„Vasa vasorum“ bedeutet „Gefäße der Gefäße“: Bei sehr dicken Gefäßwänden reicht die Diffusion aus dem Hauptlumen nicht mehr bis in Media und Adventitia.',
    },
    {
      id: 'bf-vas-44',
      prompt: 'Welche drei Teilgefäße werden bei der Gefäßwand-Versorgung (Vasa Vasorum) unterschieden?',
      options: [
        'Vasa Vasorum Interna (aus dem Lumen), Externa (von außen) und Venous Vasa Vasorum (Abfluss)',
        'Vasa Vasorum Aortica, Pulmonalis und Portae',
        'Vasa Vasorum Fibrosa, Hyalina und Elastica',
        'Kontinuierliche, fenestrierte und diskontinuierliche Vasa Vasorum',
      ],
      correctIndex: 0,
      explanation:
        'VVI zweigen direkt vom Arterienlumen ab, VVE treten von außen über die Adventitia ein, und VVV leiten das verbrauchte Blut in eine Begleitvene ab.',
    },
    {
      id: 'bf-vas-45',
      prompt: 'Warum besitzen Kapillaren selbst keine eigenen Vasa Vasorum?',
      options: [
        'Weil ihre extrem dünne einschichtige Wand vollständig durch direkte Diffusion aus dem eigenen Lumen versorgt wird',
        'Weil Kapillaren nur abgestorbene Zellen ohne eigenen Sauerstoffbedarf enthalten',
        'Weil die Perizyten in Kapillaren Sauerstoff direkt aus der Luft aufnehmen',
        'Weil Vasa Vasorum ausschließlich in Venenklappen vorkommen',
      ],
      correctIndex: 0,
      explanation:
        'Nur dickwandige große Arterien und Venen überschreiten die maximale Diffusionsstrecke; einschichtige Kapillaren benötigen keine eigene Wanddurchblutung.',
    },
  ],
  'anatomie-herz-4': [
    {
      id: 'bf-herz-01',
      prompt: 'Wo liegt das menschliche Herz anatomisch im Brustkorb?',
      options: [
        'Im Mediastinum zwischen beiden Lungenflügeln, etwa zu zwei Dritteln links der Körpermitte',
        'Direkt hinter dem Magen links unterhalb des Zwerchfells',
        'Vollständig rechts des Brustbeins oberhalb des Schlüsselbeins',
        'Symmetrisch mittig unmittelbar vor der Lendenwirbelsäule',
      ],
      correctIndex: 0,
      explanation:
        'Das Herz liegt geschützt im Mittelfellraum (Mediastinum) zwischen den Lungenflügeln; die Herzspitze zeigt schräg nach vorne unten links.',
    },
    {
      id: 'bf-herz-02',
      prompt: 'Wie heißen die vier Schutz- und Wandschichten des Herzens von innen nach außen?',
      options: [
        'Endokard → Myokard → Epikard → Perikard',
        'Perikard → Epikard → Myokard → Endokard',
        'Endothel → Media → Intima → Adventitia',
        'Myokard → Endokard → Perikard → Septum',
      ],
      correctIndex: 0,
      explanation:
        'Innen kleidet das Endokard die Höhlen aus, darüber liegt der kräftige Herzmuskel (Myokard), außen das Epikard und herum der Herzbeutel (Perikard).',
    },
    {
      id: 'bf-herz-03',
      prompt: 'Welche Herzwandschicht kleidet die Herzhöhlen glatt aus und bildet zugleich die Herzklappen?',
      options: ['Endokard', 'Myokard', 'Epikard', 'Perikard'],
      correctIndex: 0,
      explanation:
        'Das Endokard ist eine spiegelglatte Innenhaut und verhindert Blutgerinnsel; seine Einfaltungen bilden alle vier Herzklappen.',
    },
    {
      id: 'bf-herz-04',
      prompt: 'Warum ist das Myokard der linken Herzkammer rund dreimal dicker als das der rechten Herzkammer?',
      options: [
        'Weil die linke Kammer gegen den hohen Widerstand des großen Körperkreislaufs pumpt',
        'Weil durch die linke Kammer pro Minute dreimal mehr Blut fließt als durch die rechte',
        'Weil die linke Kammer ausschließlich venöses Blut ansaugen muss',
        'Weil das rechte Herz nur aus dünnem Vorhofgewebe besteht',
      ],
      correctIndex: 0,
      explanation:
        'Beide Kammern fördern dasselbe Schlagvolumen, doch der Körperkreislauf benötigt ca. 120–125 mmHg statt ~25–32 mmHg im Lungenkreislauf.',
    },
    {
      id: 'bf-herz-05',
      prompt: 'Welche lateinischen Fachbegriffe bezeichnen exakt rechten Vorhof und rechte Herzkammer?',
      options: [
        'Atrium dextrum und Ventriculus dexter',
        'Atrium sinistrum und Ventriculus sinister',
        'Atrium dextrum und Ventriculus sinister',
        'Septum dextrum und Apex cordis',
      ],
      correctIndex: 0,
      explanation:
        'Atrium = Vorhof, Ventriculus = Herzkammer; dexter/dextrum = rechts, sinister/sinistrum = links.',
    },
    {
      id: 'bf-herz-06',
      prompt: 'Worauf muss man beim Betrachten einer klassischen anatomischen Herzabbildung von vorn achten?',
      options: [
        'Aus Patientensicht liegt das rechte Herz auf der linken Bildseite und das linke Herz auf der rechten Bildseite',
        'Das rechte Herz liegt immer oben und das linke immer unten',
        'Aus Patientensicht liegt das rechte Herz rechts im Bild',
        'Vorhöfe und Kammern werden in Zeichnungen spiegelverkehrt übereinander dargestellt',
      ],
      correctIndex: 0,
      explanation:
        'Anatomische Darstellungen folgen der Patientensicht: Was im Bild links gezeichnet ist, gehört zur rechten Körperhälfte.',
    },
    {
      id: 'bf-herz-07',
      prompt: 'Welche Aufgabe hat die muskulöse Herzscheidewand (Septum)?',
      options: [
        'Sie trennt sauerstoffarmes Blut der rechten Hälfte dicht vom sauerstoffreichen Blut der linken Hälfte',
        'Sie leitet Blut direkt vom rechten Vorhof in den linken Vorhof weiter',
        'Sie verankert die Sehnenfäden der Aortenklappe in der Herzwand',
        'Sie sammelt das venöse Blut aus den Herzkranzgefäßen',
      ],
      correctIndex: 0,
      explanation:
        'Das Septum sorgt dafür, dass sich venöses O₂-armes Blut (rechts) und arterielles O₂-reiches Blut (links) beim erwachsenen Menschen nicht mischen.',
    },
    {
      id: 'bf-herz-08',
      prompt: 'Welche zwei großen Gefäße münden mit sauerstoffarmem Blut direkt in den rechten Vorhof (Atrium dextrum)?',
      options: [
        'Vena cava superior und Vena cava inferior (obere und untere Hohlvene)',
        'Rechte und linke Pulmonalvene',
        'Aorta und Aortenbogen',
        'Rechte und linke Pulmonalarterie',
      ],
      correctIndex: 0,
      explanation:
        'Obere und untere Hohlvene sammeln das verbrauchte Blut aus dem großen Körperkreislauf und leiten es in den rechten Vorhof (zusätzlich mündet dort der Sinus coronarius).',
    },
    {
      id: 'bf-herz-09',
      prompt: 'Welchen Sauerstoffgehalt führt das Blut in den Pulmonalarterien bzw. den Pulmonalvenen?',
      options: [
        'Pulmonalarterien führen O₂-armes Blut zur Lunge; Pulmonalvenen führen O₂-reiches Blut zurück zum Herzen',
        'Pulmonalarterien führen O₂-reiches Blut zur Lunge; Pulmonalvenen O₂-armes zurück',
        'Beide Gefäßgruppen führen ausschließlich sauerstoffreiches Blut',
        'Beide Gefäßgruppen führen ausschließlich sauerstoffarmes Blut',
      ],
      correctIndex: 0,
      explanation:
        'Arterien führen vom Herzen weg (zur Lunge = noch O₂-arm); Venen führen zum Herzen hin (aus der Lunge = frisch mit O₂ beladen).',
    },
    {
      id: 'bf-herz-10',
      prompt: 'Welche Gefäßgruppen zweigen oben aus dem Aortenbogen ab, bevor sich das Hauptgefäß als Bauchaorta fortsetzt?',
      options: [
        'Die Kopf-Halsarterien und die Arterien zur oberen Extremität (Arme)',
        'Die obere und untere Hohlvene',
        'Die vier Lungenvenen aus dem linken Lungenflügel',
        'Die große und die mittlere Herzvene',
      ],
      correctIndex: 0,
      explanation:
        'Direkt oben am Aortenbogen entspringen die Versorgungsäste für Kopf, Hals und Arme; danach steigt die Aorta nach unten als Brust- und Bauchaorta ab.',
    },
    {
      id: 'bf-herz-11',
      prompt: 'Welche Herzklappe befindet sich zwischen rechtem Vorhof und rechter Herzkammer?',
      options: [
        'Trikuspidalklappe (Segelklappe mit 3 Segeln)',
        'Mitralklappe / Bikuspidalklappe (2 Segel)',
        'Aortenklappe (Taschenklappe)',
        'Pulmonalklappe (Taschenklappe)',
      ],
      correctIndex: 0,
      explanation:
        'Rechts zwischen Atrium dextrum und Ventriculus dexter sitzt die dreizipflige Trikuspidalklappe.',
    },
    {
      id: 'bf-herz-12',
      prompt: 'Wie lautet der alternative anatomische Name der linken Segelklappe neben „Mitralklappe“?',
      options: [
        'Bikuspidalklappe (2 Segel)',
        'Trikuspidalklappe (3 Segel)',
        'Semilunarklappe (Taschenklappe)',
        'Sinusklappe',
      ],
      correctIndex: 0,
      explanation:
        'Die linke AV-Klappe hat genau zwei Segel („bi“ = zwei) und erinnert an eine Bischofsmütze (Mitra) — daher Mitral- bzw. Bikuspidalklappe.',
    },
    {
      id: 'bf-herz-13',
      prompt: 'Welche beiden Herzklappen gehören zur Gruppe der Taschenklappen?',
      options: [
        'Pulmonalklappe und Aortenklappe',
        'Trikuspidalklappe und Mitralklappe',
        'Trikuspidalklappe und Aortenklappe',
        'Mitralklappe und Pulmonalklappe',
      ],
      correctIndex: 0,
      explanation:
        'Die beiden Ausflussklappen der Kammern (Pulmonal- und Aortenklappe) besitzen je drei halbmondförmige Taschen ohne Sehnenfäden.',
    },
    {
      id: 'bf-herz-14',
      prompt: 'Welche Aufgabe erfüllen Sehnenfäden (Chordae tendineae) und Papillarmuskeln an den Segelklappen?',
      options: [
        'Sie spannen bei Kammersystole an und verhindern ein Umschlagen der Klappensegel in den Vorhof',
        'Sie drücken die Taschenklappen während der Entspannungsphase aktiv auf',
        'Sie erzeugen den elektrischen Takt des Sinusknotens',
        'Sie versorgen die Herzwand direkt mit Sauerstoff',
      ],
      correctIndex: 0,
      explanation:
        'Bei geschlossener Segelklappe halten straffe Sehnenfäden und kontrahierte Papillarmuskeln die Segel gegen den hohen Kammerdruck dicht verschlossen.',
    },
    {
      id: 'bf-herz-15',
      prompt: 'In welchem Zustand befinden sich die Sehnenfäden einer geöffneten Segelklappe während der Füllungsphase?',
      options: [
        'Erschlafft bzw. entspannt',
        'Maximal angespannt und gestrafft',
        'In die Lungenarterie eingeklappt',
        'Fest mit den Taschenklappen verhakt',
      ],
      correctIndex: 0,
      explanation:
        'Solange das Blut in die entspannte Kammer einströmt, hängen die Segel nach unten und Sehnenfäden sowie Papillarmuskel sind entspannt.',
    },
    {
      id: 'bf-herz-16',
      prompt: 'Welche Reihenfolge beschreibt den korrekten Blutfluss durch das rechte Herz in Richtung Lunge?',
      options: [
        'Hohlvenen → Rechter Vorhof → Trikuspidalklappe → Rechte Kammer → Pulmonalklappe → Pulmonalarterien',
        'Pulmonalvenen → Rechter Vorhof → Mitralklappe → Rechte Kammer → Aortenklappe → Aorta',
        'Hohlvenen → Rechte Kammer → Pulmonalklappe → Rechter Vorhof → Trikuspidalklappe → Lunge',
        'Aorta → Rechter Vorhof → Aortenklappe → Rechte Kammer → Trikuspidalklappe → Pulmonalvene',
      ],
      correctIndex: 0,
      explanation:
        'Das venöse Körperblut passiert zuerst Trikuspidalklappe, dann rechte Kammer und schließlich über die Pulmonalklappe die Lungenarterien.',
    },
    {
      id: 'bf-herz-17',
      prompt: 'Wie unterscheiden sich die Kreislaufsysteme von Gliederfüßern/Weichtieren und Fischen vom menschlichen Kreislauf?',
      options: [
        'Gliederfüßer haben einen offenen Kreislauf (Hämolymphe); Fische einen einfachen Kreislauf über Kiemen',
        'Gliederfüßer haben zwei völlig getrennte Herzkammern; Fische ein offenes Gefäßsystem',
        'Fische pumpen Blut getrennt in zwei unabhängigen Kreisläufen durch zwei Lungenflügel',
        'Reptilien, Fische und Säugetiere besitzen alle denselben einfachen Kreislauf',
      ],
      correctIndex: 0,
      explanation:
        'Gliederfüßer/Weichtiere nutzen Hämolymphe im offenen Kreislauf, Fische einen einfachen Kiemenkreislauf, Reptilien zwei Kreisläufe mit unvollständiger Trennung.',
    },
    {
      id: 'bf-herz-18',
      prompt: 'Welche beiden Teilphasen bilden zusammen die Systole des Herzzyklus?',
      options: [
        'Anspannungsphase und Austreibungsphase',
        'Entspannungsphase und Füllungsphase',
        'Vorhofpause und Erregungsrückbildung',
        'Füllungsphase und Anspannungsphase',
      ],
      correctIndex: 0,
      explanation:
        'In der Systole spannt sich das Myokard an (alle Klappen noch zu), bis die Taschenklappen öffnen und das Blut ausgetrieben wird.',
    },
    {
      id: 'bf-herz-19',
      prompt: 'Welche Herzklappen sind während der Austreibungsphase geöffnet und welche geschlossen?',
      options: [
        'Pulmonal- und Aortenklappe sind geöffnet; Trikuspidal- und Mitralklappe sind geschlossen',
        'Trikuspidal- und Mitralklappe sind geöffnet; Pulmonal- und Aortenklappe sind geschlossen',
        'Alle vier Herzklappen stehen gleichzeitig weit offen',
        'Alle vier Herzklappen bleiben während des gesamten Auswurfs geschlossen',
      ],
      correctIndex: 0,
      explanation:
        'Während des Blutauswurfs öffnen nur die Taschenklappen in die großen Schlagadern, während geschlossene Segelklappen den Rückfluss in die Vorhöfe sperren.',
    },
    {
      id: 'bf-herz-20',
      prompt: 'Welche charakteristischen Druckwerte (in mmHg) herrschen während eines Herzzyklus in der Aorta vs. linken Kammer?',
      options: [
        'Aorta ~80–120 mmHg (Windkessel) · Linke Kammer ~2–125 mmHg',
        'Aorta ~0–12 mmHg · Linke Kammer ~80–200 mmHg',
        'Beide fallen in der Diastole stets gemeinsam auf exakt 0 mmHg',
        'Aorta ~25–32 mmHg · Linke Kammer dauerhaft konstant bei 10 mmHg',
      ],
      correctIndex: 0,
      explanation:
        'Durch geschlossene Aortenklappe und elastische Aortenwand bleibt der Aortendruck diastolisch bei ~80 mmHg, während der linke Ventrikel auf ~2–5 mmHg abfällt.',
    },
    {
      id: 'bf-herz-21',
      prompt: 'Welcher Abschnitt bildet den primären natürlichen Schrittmacher (Taktgeber) im gesunden Herzen?',
      options: [
        'Der Sinusknoten in der Wand des rechten Vorhofs',
        'Das His-Bündel im Kammerseptum',
        'Die Purkinje-Fasern an der Herzspitze',
        'Der Koronarvenensinus auf der Rückseite',
      ],
      correctIndex: 0,
      explanation:
        'Spezialisierte Zellen im Sinusknoten depolarisieren spontan am schnellsten und geben damit den regulären Herzschlag vor.',
    },
    {
      id: 'bf-herz-22',
      prompt: 'Wie verläuft die elektrische Erregungsleitung des Herzens in der richtigen Reihenfolge?',
      options: [
        'Sinusknoten → AV-Knoten → His-Bündel → rechter & linker Kammerschenkel → Purkinje-Fasern',
        'AV-Knoten → Sinusknoten → Purkinje-Fasern → His-Bündel → Kammerschenkel',
        'His-Bündel → Sinusknoten → linker Vorhof → Kammerschenkel → AV-Knoten',
        'Purkinje-Fasern → Kammerschenkel → AV-Knoten → His-Bündel → Sinusknoten',
      ],
      correctIndex: 0,
      explanation:
        'Vom Sinusknoten läuft der Impuls zum AV-Knoten (kurze Verzögerung), über das His-Bündel durch die Klappenebene in beide Kammerschenkel zu den Purkinje-Fasern.',
    },
    {
      id: 'bf-herz-23',
      prompt: 'Warum verzögert der AV-Knoten die Weiterleitung des elektrischen Signals kurzfristig?',
      options: [
        'Damit sich die Vorhöfe erst vollständig kontrahieren und die Kammern füllen, bevor die Kammersystole startet',
        'Damit die Aortenklappe vor der Mitralklappe schließen kann',
        'Um den Blutdruck in der Aorta künstlich auf 0 mmHg abzusenken',
        'Damit das Septum sich in der Systole komplett öffnen kann',
      ],
      correctIndex: 0,
      explanation:
        'Die kurze Verzögerung im AV-Knoten garantiert den zeitlichen Versatz zwischen Vorhofkontraktion und anschließender Kammerkontraktion.',
    },
    {
      id: 'bf-herz-24',
      prompt: 'Welche Gefäße versorgen das Herzmuskelgewebe selbst direkt mit sauerstoffreichem Blut?',
      options: [
        'Linke und rechte Herzkranzarterie (A. coronaria sinistra & dextra)',
        'Große und mittlere Herzvene (V. cardiaca magna & media)',
        'Vena cava superior und Pulmonalarterien',
        'Direkte Diffusion durch das dicke Myokard ohne eigene Gefäße',
      ],
      correctIndex: 0,
      explanation:
        'Direkt oberhalb der Aortenklappe entspringen beide Herzkranzarterien und ziehen bis zur Herzspitze hinab.',
    },
    {
      id: 'bf-herz-25',
      prompt: 'In welches Sammelgefäß fließen große, mittlere und kleine Herzvene, bevor das Blut wieder in den rechten Vorhof gelangt?',
      options: [
        'In den Koronarvenensinus (Sinus coronarius)',
        'In den Aortenbogen (Arcus aortae)',
        'In die linke Lungenarterie (A. pulmonalis sinistra)',
        'In das Kammerseptum (His-Bündel)',
      ],
      correctIndex: 0,
      explanation:
        'V. cardiaca magna, media und parva münden rückseitig in den breiten Koronarvenensinus (Sinus coronarius), der direkt im rechten Vorhof endet.',
    },
  ],
  'physik-schwingungen-1': [
    {
      id: 'bf-phys-01',
      prompt: 'Wodurch ist eine mechanische Schwingung physikalisch definiert?',
      options: [
        'Als periodische Hin- und Herbewegung eines Körpers um seine stabile Ruhelage',
        'Als gleichförmige Bewegung entlang einer offenen Geraden ohne Umkehr',
        'Als einmalige Beschleunigung ohne rückstellende Kraft',
        'Als reiner Materietransport ohne Energieänderung',
      ],
      correctIndex: 0,
      explanation:
        'Eine mechanische Schwingung wiederholt sich regelmäßig um eine stabile Gleichgewichtslage (Ruhelage).',
    },
    {
      id: 'bf-phys-02',
      prompt: 'Welche Aussage gilt exakt am Umkehrpunkt einer ungedämpften harmonischen Schwingung (s = ±ŝ)?',
      options: [
        'Geschwindigkeit v = 0 und Betrag der Beschleunigung |a| maximal',
        'Geschwindigkeit |v| maximal und Beschleunigung a = 0',
        'Sowohl Geschwindigkeit v als auch Rückstellkraft F_R sind null',
        'Kinetische Energie ist maximal und Spannenergie ist null',
      ],
      correctIndex: 0,
      explanation:
        'Im Umkehrpunkt bleibt der Körper kurz stehen (v = 0), während die Rückstellkraft zur Ruhelage am größten ist.',
    },
    {
      id: 'bf-phys-03',
      prompt: 'Welche Werte haben Geschwindigkeit und Beschleunigung beim Durchgang durch die Ruhelage (s = 0)?',
      options: [
        'Betrag der Geschwindigkeit |v| maximal und Beschleunigung a = 0',
        'Geschwindigkeit v = 0 und Beschleunigung a maximal',
        'Geschwindigkeit v = 0 und Rückstellkraft F_R maximal',
        'Auslenkung s = ŝ und Beschleunigung a = 0',
      ],
      correctIndex: 0,
      explanation:
        'Bei s = 0 wirkt keine Rückstellkraft (F_R = 0 ⇒ a = 0) und die gesamte Energie liegt als Bewegungsenergie vor.',
    },
    {
      id: 'bf-phys-04',
      prompt: 'Ein Kolibri schlägt mit seinen Flügeln 40-mal pro Sekunde. Wie groß ist die Periodendauer T eines Flügelschlags?',
      options: ['T = 0,025 s (25 ms)', 'T = 0,25 s', 'T = 40 s', 'T = 0,40 s'],
      correctIndex: 0,
      explanation:
        'Aus T = 1 / f folgt T = 1 / 40 Hz = 0,025 s = 25 ms.',
    },
    {
      id: 'bf-phys-05',
      prompt: 'Welche Frequenz f gehört zu einer Periodendauer von T = 0,20 s?',
      options: ['f = 5,0 Hz', 'f = 0,20 Hz', 'f = 2,0 Hz', 'f = 50 Hz'],
      correctIndex: 0,
      explanation:
        'Die Frequenz ist der Kehrwert der Periodendauer: f = 1 / 0,20 s = 5,0 Hz.',
    },
    {
      id: 'bf-phys-06',
      prompt: 'Welche Gleichung verknüpft Kreisfrequenz ω und Frequenz f korrekt?',
      options: ['ω = 2π · f = 2π / T', 'ω = f / (2π)', 'ω = 2π · T', 'ω = f² · π'],
      correctIndex: 0,
      explanation:
        'Eine volle Schwingung entspricht 2π rad, daher beträgt die Winkelgeschwindigkeit im Zeigermodell ω = 2π · f.',
    },
    {
      id: 'bf-phys-07',
      prompt: 'Wann droht bei einer erzwungenen Schwingung das Phänomen der Resonanz?',
      options: [
        'Wenn die Erregerfrequenz mit der Eigenfrequenz des Systems übereinstimmt (f_Erreger ≈ f_0)',
        'Wenn gar keine periodische Anregung von außen wirkt',
        'Wenn die Dämpfung unendlich groß gemacht wird',
        'Wenn die Amplitude einer freien Schwingung auf null abgeklungen ist',
      ],
      correctIndex: 0,
      explanation:
        'Bei f_Erreger ≈ f_0 wird in jedem Takt Energie phasengleich zugeführt, sodass die Amplitude stark anwächst.',
    },
    {
      id: 'bf-phys-08',
      prompt: 'Welche Kraft sorgt beim Federpendel für die harmonische Rückstellung?',
      options: [
        'Die lineare Federkraft nach Hooke: F_R = −D · s',
        'Die konstante Luftreibungskraft F_L = const.',
        'Ausschließlich die Auftriebskraft der Luft',
        'Die Zentrifugalkraft entlang einer Geraden',
      ],
      correctIndex: 0,
      explanation:
        'Beim Hookeschen Gesetz ist die Rückstellkraft proportional zur Auslenkung s und ihr stets entgegengerichtet.',
    },
    {
      id: 'bf-phys-09',
      prompt: 'Eine Masse von m = 0,50 kg hängt an einer Feder mit D = 50 N/m. Wie groß ist die Periodendauer T?',
      options: ['T ≈ 0,63 s (0,2π s)', 'T ≈ 6,28 s', 'T ≈ 0,10 s', 'T ≈ 1,98 s'],
      correctIndex: 0,
      explanation:
        'T = 2π · √(m / D) = 2π · √(0,50 / 50) = 2π · √(0,01) = 2π · 0,1 ≈ 0,63 s.',
    },
    {
      id: 'bf-phys-10',
      prompt: 'Wie verändert sich die Periodendauer T eines Federpendels, wenn man die Masse m vervierfacht (4·m)?',
      options: [
        'Sie verdoppelt sich (2·T)',
        'Sie vervierfacht sich (4·T)',
        'Sie halbiert sich (T/2)',
        'Sie bleibt völlig unverändert',
      ],
      correctIndex: 0,
      explanation:
        'Weil m unter der Wurzel steht (T ∝ √m), führt eine Vervierfachung der Masse zum Faktor √4 = 2.',
    },
    {
      id: 'bf-phys-11',
      prompt: 'Warum kürzt sich die Pendelmasse m aus der Periodenformel des Fadenpendels T = 2π·√(l/g) heraus?',
      options: [
        'Weil schwere Masse und träge Masse gleich groß sind (m·a = −m·g·sin θ)',
        'Weil ein Fadenpendel im Vakuum keine Gravitation erfährt',
        'Weil der Faden das Gewicht vollständig aufhebt',
        'Weil die Fallbeschleunigung g direkt proportional zu m ist',
      ],
      correctIndex: 0,
      explanation:
        'Sowohl Rückstellkraft als auch Trägheitswiderstand wachsen proportional zu m, sodass m auf beiden Seiten wegfällt.',
    },
    {
      id: 'bf-phys-12',
      prompt: 'Wie lang muss ein Sekundenpendel (Halbschwingung 1 s ⇒ Periodendauer T = 2,0 s) auf der Erde (g = 9,81 m/s²) ungefähr sein?',
      options: ['l ≈ 0,99 m (rund 1 m)', 'l ≈ 0,25 m', 'l ≈ 3,97 m', 'l ≈ 9,81 m'],
      correctIndex: 0,
      explanation:
        'Aus l = g · (T / 2π)² = 9,81 · (2,0 / 6,283)² ≈ 0,994 m ≈ 1 m.',
    },
    {
      id: 'bf-phys-13',
      prompt: 'Was passiert mit der Periodendauer T eines Fadenpendels, wenn man es auf den Mond (g ≈ 1,62 m/s²) bringt?',
      options: [
        'Sie wird deutlich größer (das Pendel schwingt langsamer)',
        'Sie wird deutlich kleiner (das Pendel schwingt schneller)',
        'Sie bleibt exakt so groß wie auf der Erde',
        'Das Pendel schwingt wegen fehlender Luft gar nicht',
      ],
      correctIndex: 0,
      explanation:
        'In T = 2π·√(l/g) steht g im Nenner: Kleineres g bedeutet schwächere Rückstellung und somit eine längere Periodendauer.',
    },
    {
      id: 'bf-phys-14',
      prompt: 'Wie berechnet man die maximale Geschwindigkeit v_max einer harmonischen Schwingung?',
      options: ['v_max = ω · ŝ = 2π · f · ŝ', 'v_max = ω² · ŝ', 'v_max = ŝ / T', 'v_max = m · g · ŝ'],
      correctIndex: 0,
      explanation:
        'Aus v(t) = ω · ŝ · cos(ωt) folgt für |cos(ωt)| = 1 der Maximalwert v_max = ω · ŝ.',
    },
    {
      id: 'bf-phys-15',
      prompt: 'Was breitet sich bei einer mechanischen Welle räumlich aus, und was bleibt lokal am Ort?',
      options: [
        'Energie und Schwingungszustand wandern weiter; die Materieteilchen schwingen nur lokal',
        'Die Materieteilchen wandern dauerhaft mit Wellengeschwindigkeit mit',
        'Weder Energie noch Schwingungszustand bewegen sich räumlich fort',
        'Nur statische Reibung wandert ohne Teilchenbewegung',
      ],
      correctIndex: 0,
      explanation:
        'Eine mechanische Welle transportiert Energie durch Kopplung benachbarter Oszillatoren ohne dauerhaften Materietransport.',
    },
    {
      id: 'bf-phys-16',
      prompt: 'Eine Seilwelle hat die Frequenz f = 4,0 Hz und die Wellenlänge λ = 1,5 m. Wie schnell läuft sie?',
      options: ['c = 6,0 m/s', 'c = 2,67 m/s', 'c = 0,38 m/s', 'c = 12,0 m/s'],
      correctIndex: 0,
      explanation:
        'Die Wellengleichung lautet c = λ · f = 1,5 m · 4,0 Hz = 6,0 m/s.',
    },
    {
      id: 'bf-phys-17',
      prompt: 'Wodurch unterscheiden sich Transversal- und Longitudinalwelle?',
      options: [
        'Transversal: Schwingung quer zur Ausbreitung; Longitudinal: Schwingung parallel zur Ausbreitung',
        'Transversalwellen transportieren Materie; Longitudinalwellen nicht',
        'Longitudinalwellen entstehen nur im Vakuum; Transversalwellen nur in Luft',
        'Transversalwellen haben keine Wellenlänge λ',
      ],
      correctIndex: 0,
      explanation:
        'Querwellen (z. B. Seilwelle) schwingen senkrecht zur Laufrichtung; Längswellen (z. B. Schall in Luft) schwingen in Ausbreitungsrichtung.',
    },
    {
      id: 'bf-phys-18',
      prompt: 'Welches reale Phänomen beweist die Gefahr ungedämpfter Resonanz bei Bauwerken?',
      options: [
        'Das Aufschaukeln der Tacoma-Narrows-Brücke oder Gleichschritt von Marschkolonnen auf Brücken',
        'Das langsame Auslaufen eines Pendels durch Luftreibung',
        'Die Längenausdehnung einer Feder durch Erwärmung',
        'Das Abprallen eines Balls am Boden',
      ],
      correctIndex: 0,
      explanation:
        'Stimmen äußere periodische Kräfte (Windwirbel oder Marschtakt) mit einer Eigenfrequenz der Brücke überein, droht Resonanzkatastrophe.',
    },
  ],
  'mathe-trigonometrie-1': [
    {
      id: 'bf-trig-01',
      prompt: 'Welche Koordinaten besitzt ein Punkt P auf dem Einheitskreis (r = 1) zum Drehwinkel α?',
      options: [
        'P(cos(α) | sin(α))',
        'P(sin(α) | cos(α))',
        'P(tan(α) | 1)',
        'P(cos²(α) | sin²(α))',
      ],
      correctIndex: 0,
      explanation:
        'Am Einheitskreis gibt die waagerechte x-Koordinate immer cos(α) und die senkrechte y-Koordinate immer sin(α) an.',
    },
    {
      id: 'bf-trig-02',
      prompt: 'Welcher Bogenmaß-Wert entspricht genau einem Winkel von 120°?',
      options: ['2π/3', 'π/3', '3π/4', '5π/6'],
      correctIndex: 0,
      explanation:
        'Die Umrechnung lautet 120° · π / 180° = (2/3)·π = 2π/3.',
    },
    {
      id: 'bf-trig-03',
      prompt: 'Wie groß ist der exakte Wert von cos(225°) im 3. Quadranten?',
      options: ['−√2 / 2', '+√2 / 2', '−1 / 2', '−√3 / 2'],
      correctIndex: 0,
      explanation:
        '225° = 5π/4 liegt im 3. Quadranten (x und y negativ); mit Referenzwinkel 45° ergibt sich cos(225°) = −√2/2.',
    },
    {
      id: 'bf-trig-04',
      prompt: 'Welche Periode und welchen Wertebereich besitzt die Funktion y = tan(x)?',
      options: [
        'Periode p = π und Wertebereich W_f = ℝ',
        'Periode p = 2π und Wertebereich W_f = [−1; 1]',
        'Periode p = π/2 und Wertebereich W_f = [0; ∞[',
        'Periode p = 2π und Wertebereich W_f = ℝ',
      ],
      correctIndex: 0,
      explanation:
        'Der Tangens wiederholt sich bereits nach p = π und nimmt nahe seiner Polstellen alle reellen Werte an (W_f = ℝ).',
    },
    {
      id: 'bf-trig-05',
      prompt: 'An welchen Stellen hat y = tan(x) Definitionslücken (senkrechte Asymptoten)?',
      options: [
        'x = (2k + 1) · π/2 (alle ungeraden Vielfachen von π/2, wo cos(x) = 0)',
        'x = k · π (alle Vielfachen von π, wo sin(x) = 0)',
        'x = k · 2π (nur bei ganzen Kreisumdrehungen)',
        'Der Tangens besitzt keinerlei Definitionslücken',
      ],
      correctIndex: 0,
      explanation:
        'Da tan(x) = sin(x)/cos(x) gilt, sind genau die Nullstellen von cos(x) verboten: ±π/2, ±3π/2, ...',
    },
    {
      id: 'bf-trig-06',
      prompt: 'Wie lautet die Periode p der allgemeinen Sinusfunktion y = 3 · sin(4x − π) + 2?',
      options: ['p = π/2', 'p = 2π', 'p = 4π', 'p = π'],
      correctIndex: 0,
      explanation:
        'Mit b = 4 ergibt sich die Periodendauer aus p = 2π / b = 2π / 4 = π/2.',
    },
    {
      id: 'bf-trig-07',
      prompt: 'Wo liegt die Start-Nullstelle x₀ = −c/b von y = 2 · sin(3x − π/2)?',
      options: ['x₀ = +π/6', 'x₀ = −π/2', 'x₀ = +π/2', 'x₀ = −π/6'],
      correctIndex: 0,
      explanation:
        'Aus 3x − π/2 = 0 folgt x₀ = −(−π/2)/3 = +π/6 nach rechts verschoben.',
    },
    {
      id: 'bf-trig-08',
      prompt: 'Welcher exakte Wert gehört zu arcsin(−0,5) im Bogenmaß?',
      options: ['−π/6', '7π/6', '−π/3', '2π/3'],
      correctIndex: 0,
      explanation:
        'Der Wertebereich von arcsin(x) ist [−π/2; π/2], daher gilt arcsin(−0,5) = −π/6 (−30°).',
    },
    {
      id: 'bf-trig-09',
      prompt: 'Welchen Wertebereich hat die Arcuskosinus-Funktion y = arccos(x)?',
      options: ['W_f = [0; π]', 'W_f = [−π/2; π/2]', 'W_f = ]−π/2; π/2[', 'W_f = [−1; 1]'],
      correctIndex: 0,
      explanation:
        'Der Kosinus fällt auf [0; π] streng monoton von +1 auf −1, daher ist W_arccos = [0; π].',
    },
    {
      id: 'bf-trig-10',
      prompt: 'Wie lautet der exakte Wert von arccos(−0,5)?',
      options: ['2π/3 (120°)', '−π/3 (−60°)', 'π/3 (60°)', '5π/6 (150°)'],
      correctIndex: 0,
      explanation:
        'Da arccos Werte in [0; π] liefert, liegt cos(α) = −0,5 im 2. Quadranten bei 120° = 2π/3.',
    },
    {
      id: 'bf-trig-11',
      prompt: 'Im 1. Quadranten gilt sin(α) = 0,6. Wie groß ist dann cos(α)?',
      options: ['cos(α) = 0,8', 'cos(α) = 0,4', 'cos(α) = 0,64', 'cos(α) = 0,6'],
      correctIndex: 0,
      explanation:
        'Aus sin²(α) + cos²(α) = 1 folgt cos(α) = √(1 − 0,36) = √0,64 = 0,8.',
    },
    {
      id: 'bf-trig-12',
      prompt: 'Wie lautet der 1. Summensatz für cos(α + β) richtig?',
      options: [
        'cos(α)·cos(β) − sin(α)·sin(β)',
        'cos(α)·cos(β) + sin(α)·sin(β)',
        'sin(α)·cos(β) + cos(α)·sin(β)',
        'cos(α) + cos(β)',
      ],
      correctIndex: 0,
      explanation:
        'Eselsbrücke „Co-Co-Si-Si, Vorzeichen kippt!“: Aus + zwischen den Winkeln wird − zwischen den Termen.',
    },
    {
      id: 'bf-trig-13',
      prompt: 'Wozu lässt sich der Ausdruck (sin(α) + cos(α))² exakt vereinfachen?',
      options: ['1 + sin(2α)', '1 + cos(2α)', '1', '2 · sin(α) · cos(α)'],
      correctIndex: 0,
      explanation:
        'Ausmultiplizieren gibt sin²(α) + cos²(α) + 2·sin(α)·cos(α) = 1 + sin(2α).',
    },
    {
      id: 'bf-trig-14',
      prompt: 'Wie viele Lösungen hat die Gleichung sin(2x) = 0,3 im Intervall [0; 360°[?',
      options: ['4 Lösungen', '2 Lösungen', '1 Lösung', '0 Lösungen'],
      correctIndex: 0,
      explanation:
        'In [0; 360°[ hat sin(u) = 0,3 zwei Lösungen pro Periode; durch den Faktor 2 verdoppelt sich die Anzahl auf 4 Lösungen.',
    },
    {
      id: 'bf-trig-15',
      prompt: 'Welche Lösungsmenge hat die Gleichung sin(2x) = 3?',
      options: ['Leere Menge L = {}', 'L = {0; π}', 'L = {π/2}', 'Unendlich viele Lösungen'],
      correctIndex: 0,
      explanation:
        'Die Sinusfunktion liegt stets zwischen −1 und +1 und kann niemals den Wert 3 annehmen.',
    },
    {
      id: 'bf-trig-16',
      prompt: 'Beim Riesenrad „High Roller“ gilt h(t) = 260·sin((π/900)·t − π/2) + 290 (t in s, h in ft). Wie lange dauert eine volle Umdrehung?',
      options: ['1800 s (30 Minuten)', '900 s (15 Minuten)', '260 s', '580 s'],
      correctIndex: 0,
      explanation:
        'Mit b = π/900 folgt die Periodendauer T = 2π / (π/900) = 1800 s = 30 Minuten.',
    },
  ],
};

export function getGameUnitLabel(unitId: string, fallbackTitle: string): string {
  return GAME_UNIT_LABELS[unitId] ?? fallbackTitle;
}

export function getCuratedGameQuestionCount(unitId: string): number {
  return BIO_FLY_QUESTION_BANK[unitId]?.length ?? 0;
}

export function getAllCuratedGameQuestions(
  unitId: string
): readonly CuratedGameQuestionSeed[] {
  if (unitId === 'all') {
    return Object.values(BIO_FLY_QUESTION_BANK).flat();
  }
  return BIO_FLY_QUESTION_BANK[unitId] ?? [];
}

/**
 * Mischt die 4 Antwortoptionen einer Frage mittels Fisher-Yates und berechnet
 * den passenden neuen correctIndex, damit Positionen nicht auswendig gelernt werden.
 */
export function buildShuffledGameQuestion(
  seed: CuratedGameQuestionSeed,
  unitId: string,
  unitLabel: string,
  rng: () => number = Math.random
): GameQuestion {
  const indexed = seed.options.map((text, idx) => ({
    text,
    isCorrect: idx === seed.correctIndex,
  }));

  for (let i = indexed.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [indexed[i], indexed[j]] = [indexed[j], indexed[i]];
  }

  return {
    id: seed.id,
    unitId,
    unitLabel,
    prompt: seed.prompt,
    options: indexed.map((item) => item.text),
    correctIndex: Math.max(0, indexed.findIndex((item) => item.isCorrect)),
    explanation: seed.explanation,
  };
}
