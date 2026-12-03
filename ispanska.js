// Іспанська мова для НМТ. Рівень B1.
//
// Той самий підхід, що й у німецькій: списки — для того, що треба знати
// напам'ять, генератори — для граматики. Відволікачі до дієслів і слів
// складаємо від того самого кореня, щоб не можна було вгадати.
//
//   DATA_ISP      — дієслова, рід, прийменники, вирази, хибні друзі
//   ISP_GRAMATYKA — речення з пропуском, щоразу нові

(function () {
  "use strict";

  /* ---------- НЕПРАВИЛЬНІ ДІЄСЛОВА ----------
     Дві форми, на яких сиплються найчастіше: pretérito indefinido
     (3 особа однини) і participio. Шостий елемент — власні відволікачі
     там, де автоматичні виходять нісенітницею.                       */

  var VERBS = [
    ["ser", "fue", "sido", "бути (постійна ознака)",
      ["era — sido", "fue — estado", "fue — seído"]],
    ["ir", "fue", "ido", "йти, їхати",
      ["iba — ido", "fue — yendo", "fue — ído"]],
    ["ver", "vio", "visto", "бачити",
      ["veía — visto", "vio — veído", "vió — visto"]],
    ["dar", "dio", "dado", "давати",
      ["daba — dado", "dio — dido", "dió — dado"]],
    ["oír", "oyó", "oído", "чути",
      ["oía — oído", "oyó — oyido", "oió — oído"]],
    ["estar", "estuvo", "estado", "бути (стан, місце)"],
    ["haber", "hubo", "habido", "бути в наявності"],
    ["tener", "tuvo", "tenido", "мати"],
    ["hacer", "hizo", "hecho", "робити"],
    ["decir", "dijo", "dicho", "казати"],
    ["poder", "pudo", "podido", "могти"],
    ["poner", "puso", "puesto", "класти"],
    ["saber", "supo", "sabido", "знати"],
    ["querer", "quiso", "querido", "хотіти, любити"],
    ["venir", "vino", "venido", "приходити"],
    ["volver", "volvió", "vuelto", "повертатися"],
    ["devolver", "devolvió", "devuelto", "повертати річ"],
    ["abrir", "abrió", "abierto", "відчиняти"],
    ["cubrir", "cubrió", "cubierto", "накривати"],
    ["descubrir", "descubrió", "descubierto", "відкривати, виявляти"],
    ["escribir", "escribió", "escrito", "писати"],
    ["describir", "describió", "descrito", "описувати"],
    ["romper", "rompió", "roto", "ламати"],
    ["morir", "murió", "muerto", "помирати"],
    ["resolver", "resolvió", "resuelto", "розв'язувати"],
    ["leer", "leyó", "leído", "читати"],
    ["creer", "creyó", "creído", "вірити"],
    ["caer", "cayó", "caído", "падати"],
    ["traer", "trajo", "traído", "приносити"],
    ["conducir", "condujo", "conducido", "вести авто"],
    ["traducir", "tradujo", "traducido", "перекладати"],
    ["producir", "produjo", "producido", "виробляти"],
    ["andar", "anduvo", "andado", "ходити"],
    ["caber", "cupo", "cabido", "вміщатися"],
    ["pedir", "pidió", "pedido", "просити"],
    ["servir", "sirvió", "servido", "слугувати"],
    ["seguir", "siguió", "seguido", "продовжувати, йти слідом"],
    ["repetir", "repitió", "repetido", "повторювати"],
    ["dormir", "durmió", "dormido", "спати"],
    ["sentir", "sintió", "sentido", "відчувати"],
    ["preferir", "prefirió", "preferido", "надавати перевагу"],
    ["elegir", "eligió", "elegido", "обирати"],
    ["vestir", "vistió", "vestido", "одягати"],
    ["construir", "construyó", "construido", "будувати"],
    ["destruir", "destruyó", "destruido", "руйнувати"],
    ["huir", "huyó", "huido", "тікати"],
    ["incluir", "incluyó", "incluido", "включати"],
    ["satisfacer", "satisfizo", "satisfecho", "задовольняти"],
    ["conseguir", "consiguió", "conseguido", "досягати"],
    ["mentir", "mintió", "mentido", "брехати"]
  ];

  /* ---------- РІД ІМЕННИКІВ ----------
     Беремо саме ті слова, де закінчення обманює: el problema, la mano.
     Відволікачі підбираються з таким самим закінченням, тож правило
     «-o чоловічий, -a жіночий» тут не рятує.                          */

  var NOUNS = [
    // чоловічий рід на -a
    ["problema", "m", "a", "проблема"],
    ["tema", "m", "a", "тема"],
    ["sistema", "m", "a", "система"],
    ["idioma", "m", "a", "мова"],
    ["programa", "m", "a", "програма"],
    ["mapa", "m", "a", "мапа"],
    ["clima", "m", "a", "клімат"],
    ["planeta", "m", "a", "планета"],
    ["poema", "m", "a", "вірш"],
    ["día", "m", "a", "день"],
    ["sofá", "m", "a", "диван"],
    // жіночий рід на -a (щоб було з чим плутати)
    ["casa", "f", "a", "дім"],
    ["mesa", "f", "a", "стіл"],
    ["vida", "f", "a", "життя"],
    ["hora", "f", "a", "година"],
    ["semana", "f", "a", "тиждень"],
    ["playa", "f", "a", "пляж"],
    // жіночий рід на -o
    ["mano", "f", "o", "рука"],
    ["foto", "f", "o", "світлина"],
    ["moto", "f", "o", "мотоцикл"],
    ["radio", "f", "o", "радіо"],
    // чоловічий рід на -o
    ["libro", "m", "o", "книжка"],
    ["dinero", "m", "o", "гроші"],
    ["trabajo", "m", "o", "робота"],
    ["tiempo", "m", "o", "час, погода"],
    ["cuerpo", "m", "o", "тіло"],
    // на -e
    ["coche", "m", "e", "автомобіль"],
    ["hombre", "m", "e", "чоловік"],
    ["viaje", "m", "e", "подорож"],
    ["parque", "m", "e", "парк"],
    ["nombre", "m", "e", "ім'я"],
    ["clase", "f", "e", "урок, клас"],
    ["noche", "f", "e", "ніч"],
    ["gente", "f", "e", "люди"],
    ["llave", "f", "e", "ключ"],
    ["calle", "f", "e", "вулиця"],
    ["tarde", "f", "e", "вечір, пізно"],
    ["carne", "f", "e", "м'ясо"],
    ["leche", "f", "e", "молоко"],
    // на приголосний
    ["color", "m", "c", "колір"],
    ["árbol", "m", "c", "дерево"],
    ["país", "m", "c", "країна"],
    ["reloj", "m", "c", "годинник"],
    ["papel", "m", "c", "папір"],
    ["lápiz", "m", "c", "олівець"],
    ["examen", "m", "c", "іспит"],
    ["flor", "f", "c", "квітка"],
    ["sal", "f", "c", "сіль"],
    ["ciudad", "f", "c", "місто"],
    ["libertad", "f", "c", "свобода"],
    ["canción", "f", "c", "пісня"],
    ["razón", "f", "c", "причина, рація"],
    ["imagen", "f", "c", "зображення"]
  ];

  var ROD = { m: "чоловічий рід", f: "жіночий рід" };
  var ART = { m: "el", f: "la" };

  /* ---------- ДІЄСЛОВО + ПРИЙМЕННИК ---------- */

  var PREPS = [
    ["soñar ___ algo", "con", "мріяти про щось"],
    ["contar ___ alguien", "con", "розраховувати на когось"],
    ["casarse ___ alguien", "con", "одружитися з кимось"],
    ["enamorarse ___ alguien", "de", "закохатися в когось"],
    ["acordarse ___ algo", "de", "пам'ятати про щось"],
    ["olvidarse ___ algo", "de", "забути про щось"],
    ["depender ___ algo", "de", "залежати від чогось"],
    ["tratar ___ hacer algo", "de", "намагатися щось зробити"],
    ["dejar ___ fumar", "de", "кинути курити"],
    ["alegrarse ___ algo", "de", "радіти чомусь"],
    ["quejarse ___ algo", "de", "скаржитися на щось"],
    ["burlarse ___ alguien", "de", "насміхатися з когось"],
    ["darse cuenta ___ algo", "de", "усвідомити щось"],
    ["pensar ___ algo", "en", "думати про щось"],
    ["confiar ___ alguien", "en", "довіряти комусь"],
    ["insistir ___ algo", "en", "наполягати на чомусь"],
    ["tardar ___ llegar", "en", "забаритися з приходом"],
    ["quedar ___ algo", "en", "домовитися про щось"],
    ["consistir ___ algo", "en", "полягати в чомусь"],
    ["empezar ___ trabajar", "a", "почати працювати"],
    ["aprender ___ nadar", "a", "навчитися плавати"],
    ["ayudar ___ alguien", "a", "допомогти комусь"],
    ["volver ___ hacerlo", "a", "зробити це знову"],
    ["asistir ___ clase", "a", "відвідувати заняття"],
    ["atreverse ___ hacerlo", "a", "наважитися це зробити"],
    ["negarse ___ hacerlo", "a", "відмовитися це робити"],
    ["parecerse ___ alguien", "a", "бути схожим на когось"],
    ["preocuparse ___ algo", "por", "хвилюватися за щось"],
    ["luchar ___ algo", "por", "боротися за щось"],
    ["interesarse ___ algo", "por", "цікавитися чимось"],
    ["servir ___ algo", "para", "слугувати для чогось"],
    ["estar listo ___ salir", "para", "бути готовим вийти"]
  ];

  /* ---------- СТАЛІ ВИРАЗИ ---------- */

  var PHRASES = [
    ["tener ganas de", "хотіти чогось"],
    ["tener prisa", "поспішати"],
    ["tener razón", "мати рацію"],
    ["tener miedo de", "боятися чогось"],
    ["tener hambre", "бути голодним"],
    ["tener sed", "хотіти пити"],
    ["tener sueño", "хотіти спати"],
    ["tener suerte", "щастити"],
    ["tener cuidado", "бути обережним"],
    ["tener lugar", "відбуватися"],
    ["hacer caso", "слухатися, зважати"],
    ["hacer falta", "бути потрібним"],
    ["hacer cola", "стояти в черзі"],
    ["hacer las maletas", "пакувати валізи"],
    ["hacer un viaje", "вирушити в подорож"],
    ["dar un paseo", "прогулятися"],
    ["dar las gracias", "подякувати"],
    ["dar miedo", "лякати"],
    ["echar de menos", "сумувати за кимось"],
    ["echar una mano", "допомогти"],
    ["ponerse de acuerdo", "домовитися"],
    ["estar de acuerdo", "погоджуватися"],
    ["estar a punto de", "ось-ось щось зробити"],
    ["llevarse bien con", "ладнати з кимось"],
    ["valer la pena", "бути вартим зусиль"],
    ["a menudo", "часто"],
    ["de repente", "раптом"],
    ["en seguida", "негайно"],
    ["sobre todo", "насамперед"],
    ["por supuesto", "звісно"],
    ["a lo mejor", "можливо"],
    ["de vez en cuando", "час від часу"],
    ["ya no", "більше не"],
    ["por lo menos", "принаймні"]
  ];

  /* ---------- ХИБНІ ДРУЗІ ----------
     Найкорисніший блок: відволікачем тут є саме та пастка, на яку
     слово схоже. Тому відволікачі прописані руками.                 */

  var FALSOS = [
    ["embarazada", "вагітна", ["збентежена", "заборонена", "зайнята"]],
    ["éxito", "успіх", ["вихід", "випадок", "досвід"]],
    ["largo", "довгий", ["великий", "широкий", "важкий"]],
    ["sensible", "чутливий", ["розсудливий", "помітний", "розумний"]],
    ["actual", "теперішній", ["фактичний", "справжній", "дієвий"]],
    ["realizar", "здійснювати", ["усвідомлювати", "уявляти", "перевіряти"]],
    ["asistir", "бути присутнім", ["допомагати", "наполягати", "сидіти"]],
    ["constipado", "застуджений", ["стурбований", "упертий", "спокійний"]],
    ["carpeta", "тека, папка", ["килим", "тесля", "ковдра"]],
    ["ropa", "одяг", ["мотузка", "крапля", "дах"]],
    ["sopa", "суп", ["мило", "сода", "пара"]],
    ["pan", "хліб", ["каструля", "сковорода", "частина"]],
    ["fábrica", "завод", ["тканина", "вигадка", "будівля"]],
    ["librería", "книгарня", ["бібліотека", "свобода", "полиця"]],
    ["campo", "поле, село", ["табір", "дзвін", "чемпіон"]],
    ["contestar", "відповідати", ["змагатися", "заперечувати", "рахувати"]],
    ["pretender", "намагатися", ["удавати", "захищати", "розтягувати"]],
    ["molestar", "заважати", ["чіплятися", "молоти", "псувати"]],
    ["remover", "перемішувати", ["прибирати", "знімати", "рухати назад"]],
    ["suceso", "подія", ["успіх", "наступник", "спадщина"]],
    ["simpático", "приємний", ["співчутливий", "симетричний", "простий"]],
    ["compromiso", "зобов'язання", ["компроміс", "поступка", "обіцянка миру"]],
    ["delito", "злочин", ["насолода", "делікатес", "борг"]],
    ["vaso", "склянка", ["ваза", "посудина для квітів", "таз"]],
    ["firma", "підпис", ["фірма", "ферма", "форма"]],
    ["salir", "виходити", ["продавати", "солити", "рятувати"]],
    ["once", "одинадцять", ["одного разу", "тільки", "раніше"]],
    ["red", "мережа", ["червоний", "читати", "готовий"]],
    ["éxodo", "вихід, масовий від'їзд", ["успіх", "епізод", "метод"]],
    ["lectura", "читання", ["лекція", "лікування", "літера"]]
  ];

  /* ====================== ДОПОМІЖНЕ ====================== */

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
    var inf = v[0], ind = v[1], par = v[2], tr = v[3], own = v[4];
    var right = ind + " — " + par;

    var ar = /ar$/.test(inf);
    var st = inf.replace(/[aei]r$/, "");

    // «Правильні» форми того самого дієслова — саме їх і пишуть помилково.
    var regInd = st + (ar ? "ó" : "ió");
    var regPar = st + (ar ? "ado" : "ido");
    var imp = st + (ar ? "aba" : "ía");
    var badPar = st + (ar ? "ido" : "ado");

    var cand = [
      regInd + " — " + regPar,
      ind + " — " + regPar,
      regInd + " — " + par,
      imp + " — " + par,
      ind + " — " + badPar,
      imp + " — " + regPar
    ];

    ITEMS.push({
      b: "verb", n: inf, f: right, t: tr,
      d: uniqWrong(right, own ? own.concat(cand) : cand, 3)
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

  FALSOS.forEach(function (x) {
    ITEMS.push({ b: "dru", n: x[0], f: x[1], d: x[2] });
  });

  window.DATA_ISP = ITEMS;

  window.DATA_ISP_BLOKY = [
    { id: "verb", title: "Неправильні дієслова", icon: "📙", sub: "Indefinido і participio" },
    { id: "rod",  title: "Рід іменників",        icon: "🔤", sub: "el чи la — коли закінчення обманює" },
    { id: "pry",  title: "Дієслово + прийменник", icon: "🧭", sub: "a, de, en, con, por, para" },
    { id: "vyr",  title: "Сталі вирази",          icon: "💬", sub: "tener, hacer, dar, echar" },
    { id: "dru",  title: "Хибні друзі",           icon: "🎭", sub: "Слова, схожі не на те" }
  ];

  // rod — родів усього два, тож пряме питання дало б лише два варіанти.
  // Зате «яке з цих слів жіночого роду» працює чудово: варіантами стають
  // самі слова, ще й з таким самим закінченням.
  // verb — зворотне питання надто просте: корінь видно одразу.
  window.DATA_ISP_ONLY = { rod: "fn", verb: "nf", dru: "nf" };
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

  /* --- ser чи estar --- */

  function gSerEstar() {
    var c = pick([
      { s: "Mi hermano ___ médico.", r: "es", why: "професія — постійна ознака, ser" },
      { s: "La sopa ___ fría.", r: "está", why: "тимчасовий стан — estar" },
      { s: "Madrid ___ en España.", r: "está", why: "місце розташування — estar" },
      { s: "Hoy ___ lunes.", r: "es", why: "день тижня — ser" },
      { s: "Nosotros ___ cansados.", r: "estamos", why: "стан — estar" },
      { s: "Ellos ___ de Ucrania.", r: "son", why: "походження — ser" },
      { s: "La puerta ___ abierta.", r: "está", why: "результат дії — estar" },
      { s: "El examen ___ difícil.", r: "es", why: "властивість — ser" },
      { s: "¿Dónde ___ tú ahora?", r: "estás", why: "де зараз — estar" },
      { s: "La fiesta ___ en mi casa.", r: "es", why: "де відбувається подія — ser" }
    ]);
    var all = ["es", "está", "son", "están", "estamos", "somos", "estás", "eres"];
    return make("ser чи estar", c.s, c.r,
      shuffle(all.filter(function (f) { return f !== c.r; })), c.why + ".");
  }

  /* --- por чи para --- */

  function gPorPara() {
    var c = pick([
      { s: "Este regalo es ___ ti.", r: "para", why: "кому призначено — para" },
      { s: "Gracias ___ tu ayuda.", r: "por", why: "подяка за щось — por" },
      { s: "Estudio ___ ser médico.", r: "para", why: "мета — para" },
      { s: "Pasamos ___ el parque.", r: "por", why: "рух крізь місце — por" },
      { s: "Lo hice ___ amor.", r: "por", why: "причина — por" },
      { s: "El trabajo es ___ el viernes.", r: "para", why: "термін — para" },
      { s: "Te llamo ___ teléfono.", r: "por", why: "засіб — por" },
      { s: "Salimos ___ Madrid mañana.", r: "para", why: "напрямок — para" },
      { s: "Pagué diez euros ___ el libro.", r: "por", why: "обмін, ціна — por" },
      { s: "___ mí, es una buena idea.", r: "Para", why: "«на мою думку» — para mí" }
    ]);
    return make("por чи para", c.s, c.r,
      shuffle(["por", "para", "Por", "Para", "de"].filter(function (f) { return f !== c.r; })),
      c.why + ".");
  }

  /* --- indefinido чи imperfecto --- */

  function gPasado() {
    var c = pick([
      { s: "Ayer ___ a la playa.", r: "fui", bad: ["iba", "iré", "voy"],
        why: "конкретний завершений факт — indefinido" },
      { s: "Cuando era niño, ___ mucho.", r: "jugaba", bad: ["jugué", "juego", "jugaré"],
        why: "звичка в минулому — imperfecto" },
      { s: "Mientras ___, sonó el teléfono.", r: "comía", bad: ["comí", "como", "comeré"],
        why: "тло дії — imperfecto" },
      { s: "El año pasado ___ a España.", r: "viajé", bad: ["viajaba", "viajo", "viajaré"],
        why: "точний час у минулому — indefinido" },
      { s: "La casa ___ grande y vieja.", r: "era", bad: ["fue", "es", "será"],
        why: "опис у минулому — imperfecto" },
      { s: "De repente, alguien ___ a la puerta.", r: "llamó", bad: ["llamaba", "llama", "llamará"],
        why: "раптова дія — indefinido" },
      { s: "Todos los días ___ café por la mañana.", r: "tomaba", bad: ["tomé", "tomo", "tomaré"],
        why: "повторювана дія — imperfecto" }
    ]);
    return make("Indefinido чи Imperfecto", c.s, c.r, c.bad, c.why + ".");
  }

  /* --- subjuntivo --- */

  function gSubjuntivo() {
    var c = pick([
      { s: "Quiero que ___ conmigo.", r: "vengas", bad: ["vienes", "vendrás", "veniste"],
        why: "querer que вимагає subjuntivo" },
      { s: "Es necesario que ___ más.", r: "estudies", bad: ["estudias", "estudiarás", "estudiaste"],
        why: "es necesario que вимагає subjuntivo" },
      { s: "Ojalá ___ buen tiempo mañana.", r: "haga", bad: ["hace", "hará", "hizo"],
        why: "ojalá вимагає subjuntivo" },
      { s: "No creo que ___ razón.", r: "tenga", bad: ["tiene", "tendrá", "tuvo"],
        why: "no creer que вимагає subjuntivo" },
      { s: "Te lo digo para que lo ___.", r: "sepas", bad: ["sabes", "sabrás", "supiste"],
        why: "para que вимагає subjuntivo" },
      { s: "Cuando ___ a casa, llámame.", r: "llegues", bad: ["llegas", "llegarás", "llegaste"],
        why: "cuando про майбутнє — subjuntivo" },
      { s: "Espero que todo ___ bien.", r: "salga", bad: ["sale", "saldrá", "salió"],
        why: "esperar que вимагає subjuntivo" }
    ]);
    return make("Subjuntivo", c.s, c.r, c.bad, c.why + ".");
  }

  /* --- gustar і подібні --- */

  function gGustar() {
    var c = pick([
      { s: "A mí ___ los libros.", r: "me gustan", bad: ["me gusta", "me gustó", "yo gusto"],
        why: "підмет тут los libros — множина" },
      { s: "A ella ___ el chocolate.", r: "le gusta", bad: ["le gustan", "la gusta", "se gusta"],
        why: "підмет el chocolate — однина, і займенник le" },
      { s: "A nosotros ___ viajar.", r: "nos gusta", bad: ["nos gustan", "nos gustamos", "os gusta"],
        why: "перед інфінітивом завжди однина" },
      { s: "A ti ___ mucho el cine.", r: "te gusta", bad: ["te gustas", "te gustan", "le gusta"],
        why: "ti → te, підмет el cine" },
      { s: "A mis padres ___ esta casa.", r: "les encanta", bad: ["les encantan", "le encanta", "se encanta"],
        why: "множина людей → les, підмет esta casa — однина" },
      { s: "A mí ___ la cabeza.", r: "me duele", bad: ["me duelen", "me dolió mucho", "yo duelo"],
        why: "doler працює як gustar: la cabeza — однина" }
    ]);
    return make("Дієслова типу gustar", c.s, c.r, c.bad, c.why + ".");
  }

  /* --- займенники-додатки --- */

  function gPronombres() {
    var c = pick([
      { s: "¿El libro? ___ compré ayer.", r: "Lo", bad: ["La", "Le", "Los"],
        why: "el libro — чоловічий рід однини, прямий додаток → lo" },
      { s: "¿Las llaves? No ___ encuentro.", r: "las", bad: ["los", "les", "la"],
        why: "las llaves — жіночий рід множини → las" },
      { s: "A María ___ di un regalo.", r: "le", bad: ["la", "lo", "les"],
        why: "кому? — непрямий додаток → le" },
      { s: "¿Me puedes ayudar? Sí, ___ ayudo.", r: "te", bad: ["me", "le", "se"],
        why: "я допомагаю тобі → te" },
      { s: "El libro, ___ lo di a Juan.", r: "se", bad: ["le", "lo", "les"],
        why: "le + lo перетворюється на se lo" },
      { s: "¿A vosotros? ___ llamo mañana.", r: "Os", bad: ["Nos", "Les", "Se"],
        why: "vosotros → os" }
    ]);
    return make("Займенники-додатки", c.s, c.r, c.bad, c.why + ".");
  }

  /* --- артиклі й узгодження --- */

  function gArticulo() {
    var c = pick([
      { s: "___ agua está fría.", r: "El", bad: ["La", "Los", "Un"],
        why: "agua жіночого роду, але перед наголошеним a- ставлять el" },
      { s: "___ problema es grave.", r: "El", bad: ["La", "Un a", "Las"],
        why: "problema — чоловічого роду, попри -a" },
      { s: "___ mano derecha.", r: "La", bad: ["El", "Los", "Un"],
        why: "mano — жіночого роду, попри -o" },
      { s: "Tengo ___ problemas.", r: "muchos", bad: ["muchas", "mucho", "muy"],
        why: "problemas — чоловічий рід множини" },
      { s: "Ella es ___ simpática.", r: "muy", bad: ["mucho", "mucha", "muchas"],
        why: "перед прикметником — muy, не mucho" },
      { s: "Hay ___ gente en la calle.", r: "mucha", bad: ["muchos", "mucho", "muy"],
        why: "gente — жіночий рід однини" },
      { s: "___ un libro en la mesa.", r: "Hay", bad: ["Está", "Es", "Tiene"],
        why: "з невизначеним артиклем — hay, а не está" },
      { s: "El libro ___ en la mesa.", r: "está", bad: ["hay", "es", "tiene"],
        why: "з визначеним артиклем — está" }
    ]);
    return make("Артиклі й узгодження", c.s, c.r, c.bad, c.why + ".");
  }

  /* --- зміна кореня в Presente --- */

  function gPresente() {
    var c = pick([
      { s: "Yo ___ a las ocho. (empezar)", r: "empiezo", bad: ["empezo", "empiezó", "empezaba"] },
      { s: "Ella ___ dormir. (querer)", r: "quiere", bad: ["quere", "quiero", "quiso"] },
      { s: "Nosotros ___ a las diez. (volver)", r: "volvemos", bad: ["vuelvemos", "volvimos", "volvamos"] },
      { s: "Tú ___ muy bien. (jugar)", r: "juegas", bad: ["jugas", "juegues", "jugaste"] },
      { s: "Él ___ un café. (pedir)", r: "pide", bad: ["pede", "pidió", "pida"] },
      { s: "Yo ___ la verdad. (decir)", r: "digo", bad: ["dico", "dije", "diga"] },
      { s: "Yo ___ mi cuarto. (tener)", r: "tengo", bad: ["teno", "tuve", "tenga"] },
      { s: "Vosotros ___ temprano. (dormir)", r: "dormís", bad: ["duermís", "dormimos", "durmáis"] }
    ]);
    return make("Presente: зміна кореня", c.s, c.r, c.bad,
      "Корінь змінюється в усіх особах, крім nosotros і vosotros.");
  }

  /* --- наказовий спосіб --- */

  function gImperativo() {
    var c = pick([
      { s: "¡___ la puerta, por favor! (abrir, tú)", r: "Abre", bad: ["Abres", "Abra", "Abrir"] },
      { s: "¡No ___ tarde! (llegar, tú)", r: "llegues", bad: ["llegas", "llega", "llegaste"] },
      { s: "¡___ aquí! (venir, tú)", r: "Ven", bad: ["Viene", "Vene", "Vienes"] },
      { s: "¡___ me la verdad! (decir, tú)", r: "Di", bad: ["Dice", "Dices", "Dime la"] },
      { s: "¡___ cuidado! (tener, tú)", r: "Ten", bad: ["Tiene", "Tienes", "Tene"] },
      { s: "¡No ___ eso! (hacer, tú)", r: "hagas", bad: ["haces", "haz", "hiciste"] }
    ]);
    return make("Наказовий спосіб", c.s, c.r, c.bad,
      "У заперечному наказі завжди subjuntivo: no hagas, no llegues.");
  }

  /* --- порівняння --- */

  function gComparativo() {
    var c = pick([
      { s: "Pedro es ___ alto que Juan.", r: "más", bad: ["mejor", "tan", "muy"],
        why: "más … que — вищий ступінь" },
      { s: "Ana es tan alta ___ María.", r: "como", bad: ["que", "de", "cuanto"],
        why: "tan … como — однаковість" },
      { s: "Este libro es ___ que el otro.", r: "mejor", bad: ["más bueno", "tan bueno", "muy bueno"],
        why: "bueno → mejor, не «más bueno»" },
      { s: "Es el ___ día de mi vida.", r: "peor", bad: ["más malo", "tan malo", "muy malo"],
        why: "malo → peor" },
      { s: "Tengo ___ de veinte libros.", r: "más", bad: ["mas", "tan", "tanto"],
        why: "перед числом — más de, а не más que" }
    ]);
    return make("Ступені порівняння", c.s, c.r, c.bad, c.why + ".");
  }

  var TOPICS = [
    { id: "serest", title: "ser чи estar",        icon: "⚖️", gens: [gSerEstar] },
    { id: "porpara", title: "por чи para",        icon: "🔀", gens: [gPorPara] },
    { id: "pasado", title: "Минулі часи",         icon: "⏪", gens: [gPasado] },
    { id: "subj",   title: "Subjuntivo",          icon: "🌟", gens: [gSubjuntivo] },
    { id: "gustar", title: "Дієслова типу gustar", icon: "❤️", gens: [gGustar] },
    { id: "pron",   title: "Займенники-додатки",  icon: "👤", gens: [gPronombres] },
    { id: "art",    title: "Артиклі й узгодження", icon: "🔤", gens: [gArticulo, gComparativo] },
    { id: "pres",   title: "Presente і наказ",    icon: "📜", gens: [gPresente, gImperativo] }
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

  window.ISP_GRAMATYKA = { topics: TOPICS, makeFrom: makeFrom, all: ALL };
})();
