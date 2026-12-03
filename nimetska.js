// Німецька мова для НМТ. Рівень B1.
//
// Побудовано за тим самим зразком, що й англійська: те, що треба знати
// напам'ять, лежить списками, а граматика складається генераторами.
//
// Головне правило відволікачів: усі чотири варіанти мають бути від того
// самого слова. Якщо в питанні про Buch три варіанти з інших слів, то
// правильний видно одразу, навіть не знаючи множини. Тому і форми дієслів,
// і форми множини ми складаємо самі — з того самого кореня.
//
//   DATA_NIM      — дієслова, рід, множина, прийменники, вирази
//   NIM_GRAMATYKA — речення з пропуском, щоразу нові

(function () {
  "use strict";

  /* ---------- СИЛЬНІ ДІЄСЛОВА ----------
     Відповідь — Präteritum і Partizip II разом із допоміжним дієсловом.
     Саме так їх і треба пам'ятати: «ist gefahren», а не «gefahren».    */

  var VERBS = [
    // П'ятий елемент — власні відволікачі, якщо складені автоматично
    // виходять нісенітницею (як «seite» від sein).
    ["sein", "war", "ist gewesen", "бути",
      ["war — hat gewesen", "wurde — ist gewesen", "war — ist geworden"]],
    ["haben", "hatte", "hat gehabt", "мати"],
    ["werden", "wurde", "ist geworden", "ставати"],
    ["gehen", "ging", "ist gegangen", "йти"],
    ["kommen", "kam", "ist gekommen", "приходити"],
    ["fahren", "fuhr", "ist gefahren", "їхати"],
    ["laufen", "lief", "ist gelaufen", "бігти"],
    ["fliegen", "flog", "ist geflogen", "летіти"],
    ["bleiben", "blieb", "ist geblieben", "залишатися"],
    ["steigen", "stieg", "ist gestiegen", "підніматися"],
    ["fallen", "fiel", "ist gefallen", "падати"],
    ["wachsen", "wuchs", "ist gewachsen", "рости"],
    ["schwimmen", "schwamm", "ist geschwommen", "плавати"],
    ["springen", "sprang", "ist gesprungen", "стрибати"],
    ["reiten", "ritt", "ist geritten", "їздити верхи"],
    ["sehen", "sah", "hat gesehen", "бачити"],
    ["lesen", "las", "hat gelesen", "читати"],
    ["sprechen", "sprach", "hat gesprochen", "говорити"],
    ["essen", "aß", "hat gegessen", "їсти"],
    ["trinken", "trank", "hat getrunken", "пити"],
    ["nehmen", "nahm", "hat genommen", "брати"],
    ["geben", "gab", "hat gegeben", "давати"],
    ["finden", "fand", "hat gefunden", "знаходити"],
    ["schreiben", "schrieb", "hat geschrieben", "писати"],
    ["schlafen", "schlief", "hat geschlafen", "спати"],
    ["helfen", "half", "hat geholfen", "допомагати"],
    ["treffen", "traf", "hat getroffen", "зустрічати"],
    ["sitzen", "saß", "hat gesessen", "сидіти"],
    ["stehen", "stand", "hat gestanden", "стояти"],
    ["liegen", "lag", "hat gelegen", "лежати"],
    ["bringen", "brachte", "hat gebracht", "приносити"],
    ["denken", "dachte", "hat gedacht", "думати"],
    ["wissen", "wusste", "hat gewusst", "знати"],
    ["kennen", "kannte", "hat gekannt", "бути знайомим"],
    ["tun", "tat", "hat getan", "робити"],
    ["rufen", "rief", "hat gerufen", "кликати"],
    ["singen", "sang", "hat gesungen", "співати"],
    ["beginnen", "begann", "hat begonnen", "починати"],
    ["gewinnen", "gewann", "hat gewonnen", "вигравати"],
    ["verlieren", "verlor", "hat verloren", "програвати"],
    ["ziehen", "zog", "hat gezogen", "тягнути"],
    ["schließen", "schloss", "hat geschlossen", "зачиняти"],
    ["heißen", "hieß", "hat geheißen", "називатися"],
    ["halten", "hielt", "hat gehalten", "тримати"],
    ["tragen", "trug", "hat getragen", "нести, носити"],
    ["waschen", "wusch", "hat gewaschen", "мити"],
    ["bitten", "bat", "hat gebeten", "просити"],
    ["vergessen", "vergaß", "hat vergessen", "забувати"],
    ["verstehen", "verstand", "hat verstanden", "розуміти"],
    ["bekommen", "bekam", "hat bekommen", "отримувати"],
    ["gefallen", "gefiel", "hat gefallen", "подобатися"],
    ["scheinen", "schien", "hat geschienen", "світити, здаватися"],
    ["schneiden", "schnitt", "hat geschnitten", "різати"],
    ["riechen", "roch", "hat gerochen", "пахнути"],
    ["anfangen", "fing an", "hat angefangen", "починати"],
    ["aufstehen", "stand auf", "ist aufgestanden", "вставати"],
    ["ankommen", "kam an", "ist angekommen", "прибувати"],
    ["einladen", "lud ein", "hat eingeladen", "запрошувати"],
    ["mitnehmen", "nahm mit", "hat mitgenommen", "брати з собою"],
    ["fernsehen", "sah fern", "hat ferngesehen", "дивитися телевізор"]
  ];

  // Відокремлюваний префікс: у таких дієслів слабка форма виглядає інакше
  // («fangte an», «hat angefangt»), тому префікс треба знати окремо.
  var SEP = {
    anfangen: "an", aufstehen: "auf", ankommen: "an",
    einladen: "ein", mitnehmen: "mit", fernsehen: "fern"
  };

  // Невідокремлюваний префікс: Partizip II не бере ge-.
  // vergessen → vergesst, а не gevergesst. Перелічуємо руками, бо «ge»
  // на початку gehen чи geben — це не префікс, а сам корінь.
  var INSEP = {
    beginnen: 1, gewinnen: 1, verlieren: 1, vergessen: 1,
    verstehen: 1, bekommen: 1, gefallen: 1
  };

  /* ---------- РІД ІМЕННИКІВ ----------
     Артикля в питанні немає — інакше відповідь була б у самому питанні. */

  var NOUNS = [
    ["Mann", "der", "чоловік"],
    ["Tisch", "der", "стіл"],
    ["Stuhl", "der", "стілець"],
    ["Baum", "der", "дерево"],
    ["Tag", "der", "день"],
    ["Monat", "der", "місяць"],
    ["Bruder", "der", "брат"],
    ["Lehrer", "der", "учитель"],
    ["Schlüssel", "der", "ключ"],
    ["Garten", "der", "сад"],
    ["Beruf", "der", "професія"],
    ["Zug", "der", "потяг"],
    ["Brief", "der", "лист"],
    ["Himmel", "der", "небо"],
    ["Frau", "die", "жінка"],
    ["Stadt", "die", "місто"],
    ["Schule", "die", "школа"],
    ["Zeit", "die", "час"],
    ["Arbeit", "die", "робота"],
    ["Sprache", "die", "мова"],
    ["Wohnung", "die", "квартира"],
    ["Freundin", "die", "подруга"],
    ["Zeitung", "die", "газета"],
    ["Blume", "die", "квітка"],
    ["Reise", "die", "подорож"],
    ["Küche", "die", "кухня"],
    ["Gesundheit", "die", "здоров'я"],
    ["Übung", "die", "вправа"],
    ["Haus", "das", "дім"],
    ["Buch", "das", "книжка"],
    ["Kind", "das", "дитина"],
    ["Jahr", "das", "рік"],
    ["Fenster", "das", "вікно"],
    ["Wasser", "das", "вода"],
    ["Mädchen", "das", "дівчинка"],
    ["Zimmer", "das", "кімната"],
    ["Auto", "das", "автомобіль"],
    ["Brot", "das", "хліб"],
    ["Wetter", "das", "погода"],
    ["Geld", "das", "гроші"],
    ["Leben", "das", "життя"],
    ["Problem", "das", "проблема"]
  ];

  var ROD_NAZVA = {
    der: "чоловічий рід",
    die: "жіночий рід",
    das: "середній рід"
  };

  /* ---------- МНОЖИНА ---------- */

  var PLURALS = [
    ["das Buch", "Bücher", "книжки"],
    ["das Haus", "Häuser", "будинки"],
    ["das Kind", "Kinder", "діти"],
    ["der Mann", "Männer", "чоловіки"],
    ["die Frau", "Frauen", "жінки"],
    ["das Jahr", "Jahre", "роки"],
    ["der Tag", "Tage", "дні"],
    ["die Stadt", "Städte", "міста"],
    ["der Baum", "Bäume", "дерева"],
    ["das Zimmer", "Zimmer", "кімнати"],
    ["das Fenster", "Fenster", "вікна"],
    ["der Lehrer", "Lehrer", "учителі"],
    ["die Schule", "Schulen", "школи"],
    ["die Blume", "Blumen", "квіти"],
    ["das Auto", "Autos", "автомобілі"],
    ["die Mutter", "Mütter", "матері"],
    ["der Vater", "Väter", "батьки"],
    ["die Tochter", "Töchter", "доньки"],
    ["der Sohn", "Söhne", "сини"],
    ["die Hand", "Hände", "руки"],
    ["der Fuß", "Füße", "ноги"],
    ["das Land", "Länder", "країни"],
    ["das Wort", "Wörter", "слова"],
    ["der Freund", "Freunde", "друзі"],
    ["die Sprache", "Sprachen", "мови"],
    ["das Bild", "Bilder", "картини"],
    ["der Stuhl", "Stühle", "стільці"],
    ["die Nacht", "Nächte", "ночі"],
    ["der Arzt", "Ärzte", "лікарі"],
    ["das Ei", "Eier", "яйця"]
  ];

  /* ---------- ПРИЙМЕННИКИ ---------- */

  var PREPS = [
    ["durch", "Akkusativ", "крізь, через"],
    ["für", "Akkusativ", "для"],
    ["gegen", "Akkusativ", "проти"],
    ["ohne", "Akkusativ", "без"],
    ["um", "Akkusativ", "навколо, о (годині)"],
    ["bis", "Akkusativ", "до"],
    ["aus", "Dativ", "з (зсередини)"],
    ["bei", "Dativ", "у, при"],
    ["mit", "Dativ", "з (разом)"],
    ["nach", "Dativ", "після, до (міста)"],
    ["seit", "Dativ", "з (певного часу)"],
    ["von", "Dativ", "від"],
    ["zu", "Dativ", "до (когось)"],
    ["gegenüber", "Dativ", "навпроти"],
    ["wegen", "Genitiv", "через (причина)"],
    ["während", "Genitiv", "під час"],
    ["trotz", "Genitiv", "попри"],
    ["statt", "Genitiv", "замість"],
    ["an", "Akkusativ або Dativ", "на (вертикально), біля"],
    ["auf", "Akkusativ або Dativ", "на (горизонтально)"],
    ["in", "Akkusativ або Dativ", "у"],
    ["über", "Akkusativ або Dativ", "над"],
    ["unter", "Akkusativ або Dativ", "під"],
    ["vor", "Akkusativ або Dativ", "перед"],
    ["hinter", "Akkusativ або Dativ", "позаду"],
    ["neben", "Akkusativ або Dativ", "поруч"],
    ["zwischen", "Akkusativ або Dativ", "між"]
  ];

  /* ---------- СТАЛІ ВИРАЗИ ---------- */

  var PHRASES = [
    ["sich freuen auf + Akk.", "радіти тому, що буде"],
    ["sich freuen über + Akk.", "радіти тому, що вже сталося"],
    ["sich interessieren für + Akk.", "цікавитися чимось"],
    ["Angst haben vor + Dat.", "боятися чогось"],
    ["teilnehmen an + Dat.", "брати участь у чомусь"],
    ["denken an + Akk.", "думати про щось"],
    ["warten auf + Akk.", "чекати на когось"],
    ["sich erinnern an + Akk.", "згадувати, пам'ятати"],
    ["sich treffen mit + Dat.", "зустрічатися з кимось"],
    ["sich vorbereiten auf + Akk.", "готуватися до чогось"],
    ["sich bewerben um + Akk.", "подавати заявку на щось"],
    ["bitten um + Akk.", "просити про щось"],
    ["sich beschäftigen mit + Dat.", "займатися чимось"],
    ["abhängen von + Dat.", "залежати від чогось"],
    ["Spaß machen", "приносити задоволення"],
    ["recht haben", "мати рацію"],
    ["zu Hause", "удома"],
    ["nach Hause", "додому"],
    ["zu Fuß gehen", "йти пішки"],
    ["Rad fahren", "їздити на велосипеді"],
    ["Sport treiben", "займатися спортом"],
    ["eine Frage stellen", "поставити запитання"],
    ["eine Entscheidung treffen", "ухвалити рішення"],
    ["Bescheid sagen", "повідомити"],
    ["es geht um + Akk.", "ідеться про"],
    ["Wert legen auf + Akk.", "надавати значення чомусь"],
    ["in Ordnung", "гаразд, у порядку"],
    ["auf jeden Fall", "у будь-якому разі"],
    ["vor allem", "насамперед"],
    ["zum Beispiel", "наприклад"],
    ["immer noch", "усе ще"],
    ["nicht mehr", "більше не"],
    ["deshalb", "тому, через це"],
    ["trotzdem", "попри це, все одно"]
  ];

  /* ====================== ДОПОМІЖНЕ ====================== */

  // Умлаут на останню кореневу голосну: Vater → Väter, Haus → Häus,
  // Arzt → Ärzt. Велика літера теж враховується — слова починаються з неї.
  var UML = { a: "ä", o: "ö", u: "ü", au: "äu", A: "Ä", O: "Ö", U: "Ü", Au: "Äu" };

  function umlaut(w) {
    var re = /Au|au|a|o|u|A|O|U/g, m = null, x;
    while ((x = re.exec(w))) m = x;
    if (!m) return w;
    return w.slice(0, m.index) + UML[m[0]] + w.slice(m.index + m[0].length);
  }

  // Приклеюємо закінчення, не подвоюючи «e»: Blume + en → Blumen.
  function glue(base, end) {
    if (end && end.charAt(0) === "e" && base.charAt(base.length - 1) === "e") {
      return base + end.slice(1);
    }
    return base + end;
  }

  function uniqWrong(right, cand, want) {
    var seen = {}, out = [];
    seen[right] = 1;
    for (var i = 0; i < cand.length && out.length < want; i++) {
      var c = cand[i];
      if (!c || seen[c]) continue;
      seen[c] = 1;
      out.push(c);
    }
    return out;
  }

  /* ====================== ЗБИРАЄМО БЛОКИ ====================== */

  var ITEMS = [];

  VERBS.forEach(function (v) {
    var inf = v[0], pret = v[1], part = v[2], tr = v[3];
    var aux = part.indexOf("ist ") === 0 ? "ist" : "hat";
    var other = aux === "ist" ? "hat" : "ist";

    var pref = SEP[inf] || "";
    var base = pref ? inf.slice(pref.length) : inf;
    var st = base.replace(/e?n$/, "");

    var insep = !!INSEP[inf];
    var pp = pref ? pref + "ge" + st + "t"
                  : (insep ? st + "t" : "ge" + st + "t");

    var weakPret = pref ? st + "te " + pref : st + "te";
    var weakPart = aux + " " + pp;
    var right = pret + " — " + part;

    // Усі відволікачі — від того самого дієслова. Так помиляються насправді:
    // або відмінюють сильне дієслово як слабке, або плутають haben і sein.
    var cand = [
      weakPret + " — " + weakPart,
      pret + " — " + weakPart,
      pret + " — " + other + part.slice(aux.length),
      pret + " — " + aux + " " + (pref ? pref + "ge" : insep ? "" : "ge") + st + "en",
      weakPret + " — " + part
    ];

    ITEMS.push({
      b: "verb", n: inf, f: right, t: tr,
      d: uniqWrong(right, v[4] ? v[4].concat(cand) : cand, 3)
    });
  });

  NOUNS.forEach(function (x) {
    ITEMS.push({
      b: "rod", n: x[0], f: ROD_NAZVA[x[1]],
      t: x[1] + " " + x[0] + " — " + x[2]
    });
  });

  PLURALS.forEach(function (x) {
    var sing = x[0], plu = x[1], tr = x[2];
    var base = sing.replace(/^(der|die|das) /, "");
    var u = umlaut(base);
    // Чергуємо форми з умлаутом і без: інакше умлаут сам підказував би
    // відповідь — у Bücher він є, у Frauen немає.
    var cand = [
      glue(base, "e"),
      u,
      glue(base, "en"),
      glue(u, "e"),
      base + "s",
      glue(u, "er"),
      glue(base, "er"),
      glue(u, "en"),
      base + "n"
    ].map(function (c) { return "die " + c; });

    ITEMS.push({
      b: "mno", n: sing, f: "die " + plu, t: tr,
      d: uniqWrong("die " + plu, cand, 3)
    });
  });

  PREPS.forEach(function (x) {
    ITEMS.push({ b: "pry", n: x[0], f: x[1], t: x[2] });
  });

  PHRASES.forEach(function (x) {
    ITEMS.push({ b: "vyr", n: x[0], f: x[1] });
  });

  window.DATA_NIM = ITEMS;

  window.DATA_NIM_BLOKY = [
    { id: "verb", title: "Сильні дієслова", icon: "📙", sub: "Три форми відразу" },
    { id: "rod",  title: "Рід іменників",   icon: "🔤", sub: "der, die чи das" },
    { id: "mno",  title: "Множина",         icon: "👥", sub: "Як утворюється" },
    { id: "pry",  title: "Прийменники",     icon: "🧭", sub: "З яким відмінком" },
    { id: "vyr",  title: "Сталі вирази",    icon: "💬", sub: "Дієслова з прийменниками" }
  ];

  // Деякі блоки питаємо лише в один бік.
  //   rod — артиклів усього три, тож «який рід у Haus» дало б три варіанти
  //         замість чотирьох. Зате «яке з цих слів жіночого роду» працює.
  //   verb, mno — зворотне питання («від якого слова ця множина») надто
  //         просте: корінь видно одразу.
  window.DATA_NIM_ONLY = { rod: "fn", verb: "nf", mno: "nf" };
})();

/* ====================== ГРАМАТИКА ====================== */

(function () {
  "use strict";

  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function make(label, text, right, wrong, reveal) {
    var seen = {}, out = [{ text: right, correct: true }];
    seen[right] = 1;
    wrong.forEach(function (w) {
      if (out.length >= 4 || !w || seen[w]) return;
      seen[w] = 1;
      out.push({ text: w, correct: false });
    });
    if (out.length !== 4) return null;
    return { key: label, label: label, text: text, options: shuffle(out), reveal: reveal || "" };
  }

  /* --- Perfekt: haben чи sein --- */

  function gPerfekt() {
    var c = pick([
      { s: "Ich ___ gestern nach Hause gegangen.", r: "bin", why: "рух із місця на місце — sein" },
      { s: "Wir ___ mit dem Zug gefahren.", r: "sind", why: "рух — sein" },
      { s: "Er ___ schnell eingeschlafen.", r: "ist", why: "зміна стану — sein" },
      { s: "Sie ___ den Film gesehen.", r: "hat", why: "є прямий додаток — haben" },
      { s: "Ich ___ einen Brief geschrieben.", r: "habe", why: "є прямий додаток — haben" },
      { s: "Wir ___ lange geschlafen.", r: "haben", why: "немає руху й зміни стану — haben" },
      { s: "Das Kind ___ zu Hause geblieben.", r: "ist", why: "bleiben завжди з sein" },
      { s: "Was ___ du gestern gemacht?", r: "hast", why: "machen — haben" },
      { s: "Die Gäste ___ um acht angekommen.", r: "sind", why: "ankommen — рух, sein" },
      { s: "Ich ___ das Buch schon gelesen.", r: "habe", why: "є прямий додаток — haben" }
    ]);
    var forms = ["bin", "bist", "ist", "sind", "habe", "hast", "hat", "haben"];
    return make("Perfekt: haben чи sein", c.s, c.r,
      shuffle(forms.filter(function (f) { return f !== c.r; })), c.why + ".");
  }

  /* --- модальні дієслова --- */

  function gModal() {
    var c = pick([
      { s: "Ich ___ gut Deutsch sprechen.", r: "kann", why: "kann — уміння" },
      { s: "Du ___ deine Hausaufgaben machen.", r: "musst", why: "musst — необхідність" },
      { s: "___ ich das Fenster öffnen?", r: "Darf", why: "darf — дозвіл" },
      { s: "Wir ___ ins Kino gehen.", r: "wollen", why: "wollen — бажання" },
      { s: "Er ___ heute zu Hause bleiben.", r: "soll", why: "soll — чужа вказівка" },
      { s: "___ du mir helfen?", r: "Kannst", why: "прохання через können" },
      { s: "Kinder ___ hier nicht spielen.", r: "dürfen", why: "заборона — dürfen nicht" },
      { s: "Ich ___ einen Kaffee, bitte.", r: "möchte", why: "ввічливе бажання — möchte" }
    ]);
    var forms = ["kann", "kannst", "musst", "muss", "Darf", "darf", "dürfen",
                 "wollen", "will", "soll", "Kannst", "möchte", "mögen"];
    return make("Модальні дієслова", c.s, c.r,
      shuffle(forms.filter(function (f) { return f !== c.r; })), c.why + ".");
  }

  /* --- артикль у Akkusativ і Dativ --- */

  function gKasus() {
    var c = pick([
      { s: "Ich sehe ___ Mann.", r: "den", why: "sehen вимагає Akkusativ, der → den" },
      { s: "Ich helfe ___ Mann.", r: "dem", why: "helfen вимагає Dativ, der → dem" },
      { s: "Er kauft ___ Buch.", r: "das", why: "das у Akkusativ не змінюється" },
      { s: "Sie gibt ___ Kind ein Buch.", r: "dem", why: "кому? — Dativ, das → dem" },
      { s: "Wir besuchen ___ Freundin.", r: "die", why: "die у Akkusativ не змінюється" },
      { s: "Ich spreche mit ___ Lehrerin.", r: "der", why: "mit завжди з Dativ, die → der" },
      { s: "Das Buch gehört ___ Schüler.", r: "dem", why: "gehören вимагає Dativ" },
      { s: "Ich warte auf ___ Bus.", r: "den", why: "warten auf — Akkusativ" },
      { s: "Er dankt ___ Lehrer.", r: "dem", why: "danken вимагає Dativ" },
      { s: "Ich kenne ___ Stadt gut.", r: "die", why: "kennen вимагає Akkusativ, die → die" }
    ]);
    return make("Відмінки й артиклі", c.s, c.r,
      shuffle(["den", "dem", "der", "die", "das"].filter(function (f) { return f !== c.r; })),
      c.why + ".");
  }

  /* --- присвійні займенники --- */

  function gPossessiv() {
    var c = pick([
      { s: "Das ist ___ Buch. (ich)", r: "mein" },
      { s: "Wo ist ___ Tasche? (du)", r: "deine" },
      { s: "___ Auto ist neu. (er)", r: "Sein" },
      { s: "___ Mutter kocht gut. (sie — вона)", r: "Ihre" },
      { s: "Das ist ___ Haus. (wir)", r: "unser" },
      { s: "Wie heißt ___ Lehrer? (ihr)", r: "euer" },
      { s: "Ich kenne ___ Schwester. (du)", r: "deine" }
    ]);
    var all = ["mein", "meine", "deine", "dein", "Sein", "Seine", "Ihre", "Ihr",
               "unser", "unsere", "euer", "eure"];
    return make("Присвійні займенники", c.s, c.r,
      shuffle(all.filter(function (f) { return f !== c.r; })),
      "Присвійний займенник узгоджується з тим словом, що стоїть після нього.");
  }

  /* --- ступені порівняння --- */

  function gKomparativ() {
    var c = pick([
      { a: "gut", k: "besser", s: "am besten" },
      { a: "viel", k: "mehr", s: "am meisten" },
      { a: "gern", k: "lieber", s: "am liebsten" },
      { a: "hoch", k: "höher", s: "am höchsten" },
      { a: "groß", k: "größer", s: "am größten" },
      { a: "alt", k: "älter", s: "am ältesten" },
      { a: "jung", k: "jünger", s: "am jüngsten" },
      { a: "kalt", k: "kälter", s: "am kältesten" },
      { a: "nah", k: "näher", s: "am nächsten" }
    ]);
    if (Math.random() < 0.5) {
      return make("Ступені порівняння",
        "Який вищий ступінь має «" + c.a + "»?",
        c.k, [c.a + "er", "mehr " + c.a, c.s],
        c.a + " — " + c.k + " — " + c.s + ".");
    }
    return make("Ступені порівняння",
      "Який найвищий ступінь має «" + c.a + "»?",
      c.s, ["am " + c.a + "sten", c.k, "der " + c.k],
      c.a + " — " + c.k + " — " + c.s + ".");
  }

  /* --- порядок слів у підрядному --- */

  function gNebensatz() {
    var c = pick([
      { s: "Ich bleibe zu Hause, weil ich krank ___.", r: "bin", bad: ["bin nicht", "ist", "sein"] },
      { s: "Er sagt, dass er morgen ___.", r: "kommt", bad: ["kommt morgen", "kommen", "komme"] },
      { s: "Wenn es regnet, ___ wir zu Hause.", r: "bleiben", bad: ["bleiben wir", "wir bleiben", "geblieben"] },
      { s: "Ich weiß nicht, ob sie Zeit ___.", r: "hat", bad: ["hat Zeit", "haben", "habt"] },
      { s: "Sie fragt, wann der Zug ___.", r: "ankommt", bad: ["kommt an", "an kommt", "ankommen"] },
      { s: "Ich hoffe, dass du mir ___.", r: "hilfst", bad: ["hilfst mir", "helfen", "hilfe"] }
    ]);
    return make("Підрядне речення", c.s, c.r, c.bad,
      "У підрядному реченні дієслово стоїть у кінці.");
  }

  /* --- відокремлювані префікси --- */

  function gTrennbar() {
    var c = pick([
      { s: "Ich ___ jeden Tag um sieben Uhr ___. (aufstehen)", r: "stehe … auf" },
      { s: "Der Zug ___ um acht Uhr ___. (ankommen)", r: "kommt … an" },
      { s: "Wir ___ dich zum Fest ___. (einladen)", r: "laden … ein" },
      { s: "Sie ___ abends ___. (fernsehen)", r: "sieht … fern" },
      { s: "Der Unterricht ___ um neun ___. (anfangen)", r: "fängt … an" }
    ]);
    var all = ["stehe … auf", "kommt … an", "laden … ein", "sieht … fern",
               "fängt … an", "aufstehe", "ankommt", "einladen", "anfängt"];
    return make("Відокремлюваний префікс", c.s, c.r,
      shuffle(all.filter(function (f) { return f !== c.r; })),
      "У простому реченні префікс відривається і йде в кінець.");
  }

  /* --- nicht чи kein --- */

  function gNegation() {
    var c = pick([
      { s: "Ich habe ___ Zeit.", r: "keine", why: "перед іменником без артикля — kein" },
      { s: "Das ist ___ Problem.", r: "kein", why: "перед іменником середнього роду — kein" },
      { s: "Ich kenne ihn ___.", r: "nicht", why: "заперечуємо дієслово — nicht" },
      { s: "Er ist ___ müde.", r: "nicht", why: "перед прикметником — nicht" },
      { s: "Wir haben ___ Geld.", r: "kein", why: "іменник без артикля — kein" },
      { s: "Das Buch ist ___ interessant.", r: "nicht", why: "перед прикметником — nicht" },
      { s: "Ich sehe ___ Auto.", r: "kein", why: "іменник без артикля — kein" },
      { s: "Sie kommt heute ___.", r: "nicht", why: "заперечуємо дієслово — nicht" }
    ]);
    return make("nicht чи kein", c.s, c.r,
      shuffle(["nicht", "kein", "keine", "keinen"].filter(function (f) { return f !== c.r; })),
      c.why + ".");
  }

  /* --- Wechselpräpositionen: куди чи де --- */

  function gWechsel() {
    var c = pick([
      { s: "Ich gehe in ___ Schule. (куди?)", r: "die", why: "рух — Akkusativ" },
      { s: "Ich bin in ___ Schule. (де?)", r: "der", why: "місце — Dativ" },
      { s: "Das Buch liegt auf ___ Tisch. (де?)", r: "dem", why: "місце — Dativ" },
      { s: "Ich lege das Buch auf ___ Tisch. (куди?)", r: "den", why: "рух — Akkusativ" },
      { s: "Das Bild hängt an ___ Wand. (де?)", r: "der", why: "місце — Dativ" },
      { s: "Er hängt das Bild an ___ Wand. (куди?)", r: "die", why: "рух — Akkusativ" },
      { s: "Die Katze springt auf ___ Stuhl. (куди?)", r: "den", why: "рух — Akkusativ" },
      { s: "Die Katze sitzt auf ___ Stuhl. (де?)", r: "dem", why: "місце — Dativ" }
    ]);
    return make("Куди чи де", c.s, c.r,
      shuffle(["die", "der", "dem", "den", "das"].filter(function (f) { return f !== c.r; })),
      c.why + ". Питання «wohin?» — Akkusativ, «wo?» — Dativ.");
  }

  /* --- Präteritum сильних дієслів --- */

  function gPrateritum() {
    var c = pick([
      { i: "gehen", r: "ging" }, { i: "kommen", r: "kam" }, { i: "sehen", r: "sah" },
      { i: "sprechen", r: "sprach" }, { i: "nehmen", r: "nahm" }, { i: "trinken", r: "trank" },
      { i: "schreiben", r: "schrieb" }, { i: "finden", r: "fand" }, { i: "bleiben", r: "blieb" },
      { i: "fahren", r: "fuhr" }, { i: "geben", r: "gab" }, { i: "lesen", r: "las" }
    ]);
    var st = c.i.replace(/e?n$/, "");
    return make("Präteritum",
      "Яка форма Präteritum у дієслова «" + c.i + "»?",
      c.r, [st + "te", "ge" + st + "t", st + "t"],
      c.i + " — " + c.r + ". Сильні дієслова змінюють голосну, а не додають -te.");
  }

  /* --- особові закінчення в Präsens --- */

  function gPrasens() {
    var c = pick([
      { s: "Er ___ jeden Morgen Zeitung. (lesen)", r: "liest", bad: ["lest", "lesst", "läse"] },
      { s: "Du ___ sehr schnell. (sprechen)", r: "sprichst", bad: ["sprechst", "sprachst", "sprichtst"] },
      { s: "Sie ___ nach Berlin. (fahren)", r: "fährt", bad: ["fahrt", "fahrst", "fuhrt"] },
      { s: "Du ___ mir immer. (helfen)", r: "hilfst", bad: ["helfst", "hilftst", "half"] },
      { s: "Er ___ gern Fisch. (essen)", r: "isst", bad: ["esst", "essts", "aßt"] },
      { s: "Du ___ ein Buch. (nehmen)", r: "nimmst", bad: ["nehmst", "nimmt", "nahmst"] }
    ]);
    return make("Präsens: зміна голосної", c.s, c.r, c.bad,
      "У 2-й і 3-й особі однини сильні дієслова змінюють кореневу голосну.");
  }

  var TOPICS = [
    { id: "perf",  title: "Perfekt",              icon: "⏪", gens: [gPerfekt] },
    { id: "modal", title: "Модальні дієслова",    icon: "🔑", gens: [gModal] },
    { id: "kasus", title: "Відмінки й артиклі",   icon: "📐", gens: [gKasus, gWechsel] },
    { id: "pron",  title: "Присвійні займенники", icon: "👤", gens: [gPossessiv] },
    { id: "adj",   title: "Ступені порівняння",   icon: "📊", gens: [gKomparativ] },
    { id: "satz",  title: "Порядок слів",         icon: "🧩", gens: [gNebensatz, gTrennbar] },
    { id: "neg",   title: "Заперечення",          icon: "❌", gens: [gNegation] },
    { id: "prat",  title: "Präteritum і Präsens", icon: "📜", gens: [gPrateritum, gPrasens] }
  ];

  var ALL = [];
  TOPICS.forEach(function (t) { ALL = ALL.concat(t.gens); });

  function makeFrom(gens) {
    for (var i = 0; i < 25; i++) {
      var q = gens[Math.floor(Math.random() * gens.length)]();
      if (q) return q;
    }
    return null;
  }

  window.NIM_GRAMATYKA = { topics: TOPICS, makeFrom: makeFrom, all: ALL };
})();
