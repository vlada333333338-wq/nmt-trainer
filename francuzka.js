// Французька мова для НМТ. Рівень B1.
//
// Той самий підхід, що в німецькій та іспанській: списки — для того, що
// треба знати напам'ять, генератори — для граматики. Відволікачі завжди
// від того самого слова, інакше правильний варіант видно без знань.
//
//   DATA_FRA      — дієслова, рід, прийменники, вирази, хибні друзі
//   FRA_GRAMATYKA — речення з пропуском, щоразу нові

(function () {
  "use strict";

  /* ---------- PASSÉ COMPOSÉ ----------
     Дві пастки в одній відповіді: яке допоміжне дієслово (avoir чи être)
     і яка форма participe passé. Четвертий елемент — неправильна форма
     participe, саме та, яку пишуть помилково.                         */

  var VERBS = [
    ["être", "a été", "бути", "étais"],
    ["avoir", "a eu", "мати", "avu"],
    ["aller", "est allé", "іти, їхати", "allu"],
    ["faire", "a fait", "робити", "faisé"],
    ["dire", "a dit", "казати", "disé"],
    ["prendre", "a pris", "брати", "prendu"],
    ["comprendre", "a compris", "розуміти", "comprendu"],
    ["apprendre", "a appris", "вчити", "apprendu"],
    ["mettre", "a mis", "класти", "mettu"],
    ["promettre", "a promis", "обіцяти", "promettu"],
    ["voir", "a vu", "бачити", "voyé"],
    ["savoir", "a su", "знати", "savu"],
    ["pouvoir", "a pu", "могти", "pouvu"],
    ["vouloir", "a voulu", "хотіти", "voulé"],
    ["devoir", "a dû", "бути зобов'язаним", "devu"],
    ["recevoir", "a reçu", "отримувати", "recevu"],
    ["boire", "a bu", "пити", "boivu"],
    ["croire", "a cru", "вірити", "croyé"],
    ["lire", "a lu", "читати", "lisé"],
    ["écrire", "a écrit", "писати", "écrivu"],
    ["vivre", "a vécu", "жити", "vivu"],
    ["suivre", "a suivi", "іти слідом", "suivu"],
    ["connaître", "a connu", "бути знайомим", "connaîtu"],
    ["naître", "est né", "народитися", "naîtu"],
    ["mourir", "est mort", "померти", "mouru"],
    ["venir", "est venu", "приходити", "veni"],
    ["revenir", "est revenu", "повертатися", "reveni"],
    ["devenir", "est devenu", "ставати", "deveni"],
    ["partir", "est parti", "виїжджати", "partu"],
    ["sortir", "est sorti", "виходити", "sortu"],
    ["dormir", "a dormi", "спати", "dormu"],
    ["servir", "a servi", "подавати", "servu"],
    ["ouvrir", "a ouvert", "відчиняти", "ouvri"],
    ["offrir", "a offert", "дарувати", "offri"],
    ["souffrir", "a souffert", "страждати", "souffri"],
    ["courir", "a couru", "бігти", "couri"],
    ["tenir", "a tenu", "тримати", "teni"],
    ["obtenir", "a obtenu", "отримувати", "obteni"],
    ["rire", "a ri", "сміятися", "ridu"],
    ["conduire", "a conduit", "вести авто", "conduisu"],
    ["construire", "a construit", "будувати", "construisu"],
    ["traduire", "a traduit", "перекладати", "traduisu"],
    ["peindre", "a peint", "малювати", "peindu"],
    ["craindre", "a craint", "боятися", "craindu"],
    ["atteindre", "a atteint", "досягати", "atteindu"],
    ["plaire", "a plu", "подобатися", "plairé"],
    ["descendre", "est descendu", "спускатися", "descendi"],
    ["entrer", "est entré", "входити", "entru"],
    ["rester", "est resté", "залишатися", "restu"],
    ["arriver", "est arrivé", "прибувати", "arrivu"],
    ["tomber", "est tombé", "падати", "tombu"],
    ["monter", "est monté", "підніматися", "montu"],
    ["rentrer", "est rentré", "повертатися додому", "rentru"],
    ["battre", "a battu", "бити", "batté"],
    ["perdre", "a perdu", "втрачати", "perdi"],
    ["répondre", "a répondu", "відповідати", "répondi"],
    ["attendre", "a attendu", "чекати", "attendi"],
    ["vendre", "a vendu", "продавати", "vendi"],
    ["choisir", "a choisi", "обирати", "choisu"],
    ["finir", "a fini", "закінчувати", "finu"],
    ["réussir", "a réussi", "досягти успіху", "réussu"]
  ];

  /* ---------- РІД ІМЕННИКІВ ----------
     Слова згруповані за закінченням, і відволікачі беруться з тієї самої
     групи. Тож «-age чоловічий» не спрацює: поруч стоятимуть la page
     і le village.                                                      */

  var NOUNS = [
    // -age
    ["village", "m", "age", "село"],
    ["voyage", "m", "age", "подорож"],
    ["fromage", "m", "age", "сир"],
    ["garage", "m", "age", "гараж"],
    ["message", "m", "age", "повідомлення"],
    ["paysage", "m", "age", "краєвид"],
    ["page", "f", "age", "сторінка"],
    ["plage", "f", "age", "пляж"],
    ["image", "f", "age", "зображення"],
    ["cage", "f", "age", "клітка"],
    // -eur
    ["bonheur", "m", "eur", "щастя"],
    ["malheur", "m", "eur", "нещастя"],
    ["ordinateur", "m", "eur", "комп'ютер"],
    ["professeur", "m", "eur", "викладач"],
    ["auteur", "m", "eur", "автор"],
    ["fleur", "f", "eur", "квітка"],
    ["couleur", "f", "eur", "колір"],
    ["peur", "f", "eur", "страх"],
    ["chaleur", "f", "eur", "спека"],
    ["erreur", "f", "eur", "помилка"],
    ["douleur", "f", "eur", "біль"],
    // -e
    ["problème", "m", "e", "проблема"],
    ["système", "m", "e", "система"],
    ["programme", "m", "e", "програма"],
    ["musée", "m", "e", "музей"],
    ["lycée", "m", "e", "ліцей"],
    ["groupe", "m", "e", "група"],
    ["livre", "m", "e", "книжка"],
    ["verre", "m", "e", "склянка"],
    ["silence", "m", "e", "тиша"],
    ["exemple", "m", "e", "приклад"],
    ["espace", "m", "e", "простір"],
    ["rôle", "m", "e", "роль"],
    ["nombre", "m", "e", "число"],
    ["centre", "m", "e", "центр"],
    ["théâtre", "m", "e", "театр"],
    ["table", "f", "e", "стіл"],
    ["chaise", "f", "e", "стілець"],
    ["voiture", "f", "e", "автомобіль"],
    ["porte", "f", "e", "двері"],
    ["fenêtre", "f", "e", "вікно"],
    ["année", "f", "e", "рік"],
    ["école", "f", "e", "школа"],
    ["famille", "f", "e", "сім'я"],
    ["langue", "f", "e", "мова"],
    ["semaine", "f", "e", "тиждень"],
    ["heure", "f", "e", "година"],
    ["route", "f", "e", "дорога"],
    // на приголосний
    ["pays", "m", "c", "країна"],
    ["travail", "m", "c", "робота"],
    ["temps", "m", "c", "час, погода"],
    ["jour", "m", "c", "день"],
    ["mois", "m", "c", "місяць"],
    ["prix", "m", "c", "ціна"],
    ["pain", "m", "c", "хліб"],
    ["vin", "m", "c", "вино"],
    ["train", "m", "c", "потяг"],
    ["argent", "m", "c", "гроші"],
    ["moment", "m", "c", "мить"],
    ["nuit", "f", "c", "ніч"],
    ["mer", "f", "c", "море"],
    ["forêt", "f", "c", "ліс"],
    ["main", "f", "c", "рука"],
    ["fin", "f", "c", "кінець"],
    ["dent", "f", "c", "зуб"],
    ["part", "f", "c", "частка"],
    ["mort", "f", "c", "смерть"],
    ["faim", "f", "c", "голод"]
  ];

  var ROD = { m: "чоловічий рід", f: "жіночий рід" };
  var ART = { m: "le", f: "la" };

  /* ---------- ДІЄСЛОВО + ПРИЙМЕННИК ---------- */

  var PREPS = [
    ["penser ___ quelqu'un", "à", "думати про когось"],
    ["parler ___ quelqu'un", "à", "говорити з кимось"],
    ["téléphoner ___ quelqu'un", "à", "телефонувати комусь"],
    ["commencer ___ travailler", "à", "почати працювати"],
    ["apprendre ___ nager", "à", "вчитися плавати"],
    ["aider quelqu'un ___ faire", "à", "допомогти щось зробити"],
    ["réussir ___ un examen", "à", "скласти іспит"],
    ["jouer ___ la guitare", "de", "грати на гітарі"],
    ["avoir besoin ___ quelque chose", "de", "потребувати чогось"],
    ["essayer ___ comprendre", "de", "намагатися зрозуміти"],
    ["décider ___ partir", "de", "вирішити поїхати"],
    ["oublier ___ fermer", "de", "забути зачинити"],
    ["se souvenir ___ quelque chose", "de", "пам'ятати щось"],
    ["s'occuper ___ quelqu'un", "de", "піклуватися про когось"],
    ["parler ___ quelque chose", "de", "говорити про щось"],
    ["arrêter ___ fumer", "de", "кинути курити"],
    ["rêver ___ quelque chose", "de", "мріяти про щось"],
    ["s'intéresser ___ la musique", "à", "цікавитися музикою"],
    ["compter ___ quelqu'un", "sur", "розраховувати на когось"],
    ["travailler ___ un projet", "sur", "працювати над проєктом"],
    ["se préparer ___ l'examen", "pour", "готуватися до іспиту"],
    ["remercier ___ son aide", "pour", "дякувати за допомогу"],
    ["lutter ___ la pollution", "contre", "боротися із забрудненням"],
    ["se fâcher ___ quelqu'un", "contre", "сердитися на когось"],
    ["être d'accord ___ quelqu'un", "avec", "погоджуватися з кимось"],
    ["se marier ___ quelqu'un", "avec", "одружитися з кимось"],
    ["aller ___ le médecin", "chez", "іти до лікаря"],
    ["habiter ___ ses parents", "chez", "жити в батьків"]
  ];

  /* ---------- СТАЛІ ВИРАЗИ ---------- */

  var PHRASES = [
    ["avoir besoin de", "потребувати"],
    ["avoir envie de", "хотіти чогось"],
    ["avoir raison", "мати рацію"],
    ["avoir tort", "помилятися"],
    ["avoir l'air", "виглядати, здаватися"],
    ["avoir lieu", "відбуватися"],
    ["avoir du mal à", "насилу щось робити"],
    ["avoir faim", "бути голодним"],
    ["avoir peur de", "боятися чогось"],
    ["faire attention", "бути уважним"],
    ["faire la queue", "стояти в черзі"],
    ["faire les courses", "ходити по закупи"],
    ["faire semblant de", "удавати"],
    ["faire partie de", "належати до"],
    ["être en train de", "саме зараз щось робити"],
    ["être sur le point de", "ось-ось щось зробити"],
    ["il y a", "є, знаходиться"],
    ["il faut", "треба, потрібно"],
    ["il s'agit de", "ідеться про"],
    ["prendre une décision", "ухвалити рішення"],
    ["poser une question", "поставити запитання"],
    ["rendre visite à", "відвідати когось"],
    ["se rendre compte de", "усвідомити"],
    ["tenir compte de", "враховувати"],
    ["valoir la peine", "бути вартим зусиль"],
    ["tout de suite", "негайно"],
    ["tout à coup", "раптом"],
    ["de temps en temps", "час від часу"],
    ["bien sûr", "звісно"],
    ["d'abord", "спочатку"],
    ["en effet", "справді"],
    ["quand même", "усе одно, попри це"],
    ["à peu près", "приблизно"],
    ["de plus en plus", "дедалі більше"],
    ["n'importe quoi", "будь-що, дурниці"]
  ];

  /* ---------- ХИБНІ ДРУЗІ ----------
     Відволікачем тут є саме та пастка, на яку слово схоже.           */

  var FAUX = [
    ["actuellement", "зараз, нині", ["фактично", "активно", "насправді"]],
    ["librairie", "книгарня", ["бібліотека", "свобода", "полиця"]],
    ["journée", "день", ["подорож", "журнал", "щоденник"]],
    ["assister à", "бути присутнім на", ["допомагати", "наполягати", "сидіти поруч"]],
    ["attendre", "чекати", ["відвідувати", "звертати увагу", "супроводжувати"]],
    ["rester", "залишатися", ["відпочивати", "ресторан", "повертатися"]],
    ["figure", "обличчя", ["фігура, постать", "цифра", "статуя"]],
    ["car", "бо, оскільки", ["автомобіль", "карта", "турбота"]],
    ["formidable", "чудовий", ["страшний", "величезний", "незручний"]],
    ["sensible", "чутливий", ["розсудливий", "помітний", "розумний"]],
    ["large", "широкий", ["великий", "довгий", "щедрий"]],
    ["blesser", "ранити", ["благословляти", "роздувати", "хвалити"]],
    ["achever", "завершити", ["досягти", "придбати", "почати"]],
    ["prétendre", "стверджувати", ["удавати", "претендувати на посаду", "вимагати"]],
    ["demander", "питати", ["вимагати", "наказувати", "скаржитися"]],
    ["ignorer", "не знати", ["ігнорувати", "запалювати", "соромитися"]],
    ["déception", "розчарування", ["обман", "сприйняття", "виняток"]],
    ["éventuellement", "можливо, за потреби", ["зрештою", "нарешті", "рівномірно"]],
    ["location", "оренда", ["місцезнаходження", "локація", "розташування"]],
    ["monnaie", "дрібні гроші, решта", ["гроші взагалі", "монета колекційна", "обмін"]],
    ["magasin", "крамниця", ["журнал", "склад зброї", "обойма"]],
    ["raisin", "виноград", ["родзинки", "причина", "смородина"]],
    ["pain", "хліб", ["біль", "страждання", "сковорода"]],
    ["coin", "куток", ["монета", "кут зору", "вугілля"]],
    ["veste", "піджак", ["жилет", "сорочка", "вішак"]],
    ["crayon", "олівець", ["крейда", "фарба", "ручка"]],
    ["collège", "середня школа", ["коледж", "колега", "університет"]],
    ["passer un examen", "складати іспит", ["скласти іспит успішно", "пропустити іспит", "готуватися до іспиту"]],
    ["rude", "суворий, грубий", ["червоний", "рудий", "простий"]],
    ["chance", "удача", ["випадок", "шанс на провал", "зміна"]]
  ];

  /* ====================== ЗБИРАЄМО БЛОКИ ====================== */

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

  var ITEMS = [];

  VERBS.forEach(function (v) {
    var inf = v[0], pc = v[1], tr = v[2], badPart = v[3];

    var sp = pc.indexOf(" ");
    var aux = pc.slice(0, sp);
    var part = pc.slice(sp + 1);
    var other = aux === "est" ? "a" : "est";

    // Усі відволікачі — від того самого дієслова: не те допоміжне,
    // «правильна» форма participe і інфінітив замість нього (allé/aller
    // звучать однаково, і саме так найчастіше й помиляються).
    var cand = [
      other + " " + part,
      aux + " " + badPart,
      aux + " " + inf,
      other + " " + badPart
    ];

    ITEMS.push({
      b: "verb", n: inf, f: pc, t: tr,
      d: uniqWrong(pc, cand, 3)
    });
  });

  NOUNS.forEach(function (x) {
    ITEMS.push({
      b: "rod", n: x[0], f: ROD[x[1]], g: x[2],
      t: ART[x[1]] + " " + x[0] + " — " + x[3]
    });
  });

  PREPS.forEach(function (x) {
    ITEMS.push({
      b: "pry", n: x[0], f: x[1],
      t: x[0].replace("___", x[1]) + " — " + x[2]
    });
  });

  PHRASES.forEach(function (x) {
    ITEMS.push({ b: "vyr", n: x[0], f: x[1] });
  });

  FAUX.forEach(function (x) {
    ITEMS.push({ b: "dru", n: x[0], f: x[1], d: x[2] });
  });

  window.DATA_FRA = ITEMS;

  window.DATA_FRA_BLOKY = [
    { id: "verb", title: "Passé composé",         icon: "📙", sub: "avoir чи être + participe" },
    { id: "rod",  title: "Рід іменників",         icon: "🔤", sub: "le чи la — коли закінчення обманює" },
    { id: "pry",  title: "Дієслово + прийменник", icon: "🧭", sub: "à, de, sur, pour, avec, chez" },
    { id: "vyr",  title: "Сталі вирази",          icon: "💬", sub: "avoir, faire, être, il y a" },
    { id: "dru",  title: "Хибні друзі",           icon: "🎭", sub: "Слова, схожі не на те" }
  ];

  // rod — родів усього два, тож пряме питання дало б лише два варіанти.
  // verb і dru — зворотне питання надто просте: корінь видно одразу.
  window.DATA_FRA_ONLY = { rod: "fn", verb: "nf", dru: "nf" };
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

  /* --- avoir чи être в passé composé --- */

  function gAuxiliaire() {
    var c = pick([
      { s: "Hier, je ___ allé au cinéma.", r: "suis", why: "aller — дієслово руху, être" },
      { s: "Elle ___ mangé une pomme.", r: "a", why: "manger — avoir" },
      { s: "Nous ___ partis à huit heures.", r: "sommes", why: "partir — être" },
      { s: "Ils ___ fini leurs devoirs.", r: "ont", why: "finir — avoir" },
      { s: "Marie ___ née en 2008.", r: "est", why: "naître — être" },
      { s: "Tu ___ vu ce film?", r: "as", why: "voir — avoir" },
      { s: "Vous ___ restés longtemps.", r: "êtes", why: "rester — être" },
      { s: "Je ___ lu tout le livre.", r: "ai", why: "lire — avoir" },
      { s: "Elles ___ descendues vite.", r: "sont", why: "descendre у значенні руху — être" },
      { s: "On ___ pris le train.", r: "a", why: "prendre — avoir" }
    ]);
    var all = ["suis", "es", "est", "sommes", "êtes", "sont", "ai", "as", "a", "ont", "avons"];
    return make("avoir чи être", c.s, c.r,
      shuffle(all.filter(function (f) { return f !== c.r; })), c.why + ".");
  }

  /* --- узгодження participe passé --- */

  function gAccord() {
    var c = pick([
      { s: "Elle est ___ à Paris. (aller)", r: "allée", bad: ["allé", "allés", "allées"],
        why: "з être participe узгоджується: вона — жіночий рід однини" },
      { s: "Ils sont ___ tard. (arriver)", r: "arrivés", bad: ["arrivé", "arrivée", "arrivées"],
        why: "з être: вони — чоловічий рід множини" },
      { s: "Elles sont ___ hier. (partir)", r: "parties", bad: ["parti", "partis", "partie"],
        why: "з être: вони (жін.) — множина жіночого роду" },
      { s: "Elle a ___ une lettre. (écrire)", r: "écrit", bad: ["écrite", "écrits", "écrites"],
        why: "з avoir participe не узгоджується, якщо додаток стоїть після" },
      { s: "Marie est ___ en 2009. (naître)", r: "née", bad: ["né", "nés", "nées"],
        why: "naître з être, жіночий рід однини" },
      { s: "Les filles sont ___ . (rester)", r: "restées", bad: ["resté", "restée", "restés"],
        why: "з être: множина жіночого роду" }
    ]);
    return make("Узгодження participe", c.s, c.r, c.bad, c.why + ".");
  }

  /* --- артиклі, зокрема partitif --- */

  function gArticle() {
    var c = pick([
      { s: "Je bois ___ eau.", r: "de l'", bad: ["de la", "du", "des"],
        why: "eau жіночого роду, але починається з голосної" },
      { s: "Il mange ___ pain.", r: "du", bad: ["de la", "de l'", "des"],
        why: "pain — чоловічий рід, partitif du" },
      { s: "Elle prend ___ viande.", r: "de la", bad: ["du", "de l'", "des"],
        why: "viande — жіночий рід, partitif de la" },
      { s: "Je n'ai pas ___ argent.", r: "d'", bad: ["de l'", "du", "des"],
        why: "після заперечення артикль стає de, а перед голосною d'" },
      { s: "Nous n'avons pas ___ temps.", r: "de", bad: ["du", "de la", "des"],
        why: "після заперечення — просто de" },
      { s: "Il achète ___ fruits.", r: "des", bad: ["de la", "du", "de l'"],
        why: "множина — des" },
      { s: "Je vais ___ cinéma.", r: "au", bad: ["à la", "à l'", "aux"],
        why: "à + le = au" },
      { s: "Elle revient ___ États-Unis.", r: "des", bad: ["de la", "du", "de l'"],
        why: "de + les = des" }
    ]);
    return make("Артиклі", c.s, c.r, c.bad, c.why + ".");
  }

  /* --- прикметники --- */

  function gAdjectif() {
    var c = pick([
      { s: "une ___ maison (grand)", r: "grande", bad: ["grand", "grands", "grandes"],
        why: "maison — жіночий рід однини" },
      { s: "un livre ___ (intéressant)", r: "intéressant", bad: ["intéressante", "intéressants", "intéressantes"],
        why: "livre — чоловічий рід однини" },
      { s: "des fleurs ___ (blanc)", r: "blanches", bad: ["blancs", "blanche", "blanc"],
        why: "blanc → blanche, множина blanches" },
      { s: "une ___ voiture (beau)", r: "belle", bad: ["beau", "bel", "beaux"],
        why: "beau → belle перед іменником жіночого роду" },
      { s: "un ___ homme (vieux)", r: "vieil", bad: ["vieux", "vieille", "vieilles"],
        why: "перед голосною vieux стає vieil" },
      { s: "une robe ___ (nouveau)", r: "nouvelle", bad: ["nouveau", "nouvel", "nouveaux"],
        why: "nouveau → nouvelle" }
    ]);
    return make("Прикметники", c.s, c.r, c.bad, c.why + ".");
  }

  /* --- займенники --- */

  function gPronom() {
    var c = pick([
      { s: "Le livre? Je ___ lis.", r: "le", bad: ["la", "lui", "y"],
        why: "прямий додаток чоловічого роду — le" },
      { s: "À Marie? Je ___ téléphone.", r: "lui", bad: ["la", "le", "y"],
        why: "téléphoner à — непрямий додаток, lui" },
      { s: "À Paris? J'___ vais demain.", r: "y", bad: ["en", "le", "la"],
        why: "місце з à — займенник y" },
      { s: "Du café? J'___ bois beaucoup.", r: "en", bad: ["y", "le", "la"],
        why: "кількість і de — займенник en" },
      { s: "Les clés? Je ___ cherche.", r: "les", bad: ["leur", "la", "en"],
        why: "прямий додаток у множині — les" },
      { s: "À mes parents? Je ___ écris souvent.", r: "leur", bad: ["les", "lui", "y"],
        why: "écrire à людям у множині — leur" }
    ]);
    return make("Займенники", c.s, c.r, c.bad, c.why + ".");
  }

  /* --- imparfait чи passé composé --- */

  function gPasse() {
    var c = pick([
      { s: "Quand j'___ petit, je jouais au foot.", r: "étais", bad: ["ai été", "serai", "suis"],
        why: "опис у минулому — imparfait" },
      { s: "Hier, il ___ au magasin.", r: "est allé", bad: ["allait", "ira", "va"],
        why: "один завершений факт — passé composé" },
      { s: "Il pleuvait quand nous ___ .", r: "sommes sortis", bad: ["sortions", "sortirons", "sortons"],
        why: "подія на тлі — passé composé" },
      { s: "Tous les étés, nous ___ à la mer.", r: "allions", bad: ["sommes allés", "irons", "allons"],
        why: "повторювана дія — imparfait" },
      { s: "Soudain, le téléphone ___ .", r: "a sonné", bad: ["sonnait", "sonnera", "sonne"],
        why: "раптова дія — passé composé" },
      { s: "La maison ___ grande et vieille.", r: "était", bad: ["a été", "sera", "est"],
        why: "опис — imparfait" }
    ]);
    return make("Imparfait чи passé composé", c.s, c.r, c.bad, c.why + ".");
  }

  /* --- futur і conditionnel --- */

  function gFutur() {
    var c = pick([
      { s: "Demain, je ___ à Lviv. (aller)", r: "irai", bad: ["allerai", "irais", "allais"],
        why: "aller має неправильну основу ir-" },
      { s: "Nous ___ le travail demain. (finir)", r: "finirons", bad: ["finirions", "finissons", "finirez"],
        why: "futur simple: інфінітив + ons" },
      { s: "Si j'avais le temps, je ___ . (venir)", r: "viendrais", bad: ["viendrai", "venais", "viens"],
        why: "після si + imparfait — conditionnel" },
      { s: "Si tu travailles, tu ___ . (réussir)", r: "réussiras", bad: ["réussirais", "réussis", "réussissais"],
        why: "si + présent — futur simple" },
      { s: "Je ___ un café, s'il vous plaît. (vouloir)", r: "voudrais", bad: ["voudrai", "veux bien sûr", "voulais"],
        why: "ввічливе прохання — conditionnel" },
      { s: "Vous ___ venir demain? (pouvoir)", r: "pourriez", bad: ["pourrez", "pouviez", "pouvez-vous"],
        why: "ввічливе прохання — conditionnel" }
    ]);
    return make("Futur і conditionnel", c.s, c.r, c.bad, c.why + ".");
  }

  /* --- subjonctif --- */

  function gSubjonctif() {
    var c = pick([
      { s: "Il faut que tu ___ . (venir)", r: "viennes", bad: ["viens", "viendras", "venais"],
        why: "il faut que вимагає subjonctif" },
      { s: "Je veux que vous ___ . (être)", r: "soyez", bad: ["êtes", "serez", "étiez"],
        why: "vouloir que вимагає subjonctif" },
      { s: "Bien qu'il ___ fatigué, il travaille.", r: "soit", bad: ["est", "sera", "était"],
        why: "bien que вимагає subjonctif" },
      { s: "Je doute qu'elle ___ raison.", r: "ait", bad: ["a", "aura", "avait"],
        why: "douter que вимагає subjonctif" },
      { s: "Pour que tu ___ comprendre…", r: "puisses", bad: ["peux", "pourras", "pouvais"],
        why: "pour que вимагає subjonctif" },
      { s: "Je suis content que tu ___ là.", r: "sois", bad: ["es", "seras", "étais"],
        why: "почуття + que — subjonctif" }
    ]);
    return make("Subjonctif", c.s, c.r, c.bad, c.why + ".");
  }

  /* --- заперечення й питання --- */

  function gNegation() {
    var c = pick([
      { s: "Je ___ comprends ___ .", r: "ne … pas", bad: ["ne … rien", "ne … jamais", "ne … plus"],
        why: "звичайне заперечення — ne … pas" },
      { s: "Il ___ fume ___ : il a arrêté.", r: "ne … plus", bad: ["ne … pas", "ne … jamais", "ne … rien"],
        why: "«більше не» — ne … plus" },
      { s: "Elle ___ dit ___ .", r: "ne … rien", bad: ["ne … personne", "ne … pas encore", "ne … plus"],
        why: "«нічого» — ne … rien" },
      { s: "Je ___ vois ___ dans la rue.", r: "ne … personne", bad: ["ne … rien", "ne … jamais", "ne … plus"],
        why: "«нікого» — ne … personne" },
      { s: "Nous ___ sommes ___ allés en France.", r: "ne … jamais", bad: ["ne … pas encore", "ne … rien", "ne … personne"],
        why: "«ніколи» — ne … jamais" }
    ]);
    return make("Заперечення", c.s, c.r, c.bad, c.why + ".");
  }

  /* --- відносні займенники --- */

  function gRelatif() {
    var c = pick([
      { s: "C'est le livre ___ j'ai lu.", r: "que", bad: ["qui", "dont", "où"],
        why: "після нього стоїть підмет j' — отже que" },
      { s: "Voilà la fille ___ habite ici.", r: "qui", bad: ["que", "dont", "où"],
        why: "після нього одразу дієслово — отже qui" },
      { s: "C'est le film ___ je t'ai parlé.", r: "dont", bad: ["que", "qui", "où"],
        why: "parler de → dont" },
      { s: "La ville ___ je suis né est petite.", r: "où", bad: ["que", "qui", "dont"],
        why: "місце — où" },
      { s: "L'ami ___ j'ai besoin est loin.", r: "dont", bad: ["que", "qui", "où"],
        why: "avoir besoin de → dont" }
    ]);
    return make("Відносні займенники", c.s, c.r, c.bad, c.why + ".");
  }

  var TOPICS = [
    { id: "aux",  title: "avoir чи être",      icon: "⚖️", gens: [gAuxiliaire, gAccord] },
    { id: "art",  title: "Артиклі",            icon: "🔤", gens: [gArticle] },
    { id: "adj",  title: "Прикметники",        icon: "🎨", gens: [gAdjectif] },
    { id: "pron", title: "Займенники",         icon: "👤", gens: [gPronom] },
    { id: "passe", title: "Минулі часи",       icon: "⏪", gens: [gPasse] },
    { id: "futur", title: "Futur і conditionnel", icon: "🔮", gens: [gFutur] },
    { id: "subj", title: "Subjonctif",         icon: "🌟", gens: [gSubjonctif] },
    { id: "neg",  title: "Заперечення й qui/que", icon: "❌", gens: [gNegation, gRelatif] }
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

  window.FRA_GRAMATYKA = { topics: TOPICS, makeFrom: makeFrom, all: ALL };
})();
