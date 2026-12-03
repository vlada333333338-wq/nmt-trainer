/* Тренажер НМТ — Telegram Mini App
   Працює і як звичайна веб-сторінка (без Telegram), тож можна відкривати локально. */

(function () {
  "use strict";

  var tg = window.Telegram && window.Telegram.WebApp ? window.Telegram.WebApp : null;

  /* ---------- стара сторінка в кеші Telegram ----------

     Telegram тримає index.html у себе дуже довго. Через це новий app.js
     може опинитися на сторінці, де ще немає потрібних екранів, — і розділ
     просто не зʼявиться, хоч файли вже оновлені.

     Сам app.js завжди приходить свіжий, бо в його адресі стоїть ?v=N. Тому
     перевірку робить саме він: нова сторінка лишає по собі window.NMT_PAGE,
     і якщо цього немає — ми на старій, і треба перезавантажитись за адресою,
     якої в кеші немає.

     Так Cloudflare чіпати не доводиться взагалі.

     Хвостик після ґратки переносимо: там Telegram передає дані користувача,
     без них не працюватиме перевірка підписки. Випадкове число лишається в
     адресі, тому вдруге умова не спрацює — зациклитися неможливо. */
  if (typeof window.NMT_PAGE === "undefined" && location.search.indexOf("r=") < 0) {
    location.replace(location.pathname + "?r=" + Date.now() + location.hash);
    return;
  }

  /* ====================== ДАНІ ====================== */

  var NAGOLOSY = window.DATA_NAGOLOSY   || [];
  var FRAZEO   = window.DATA_FRAZEO     || [];
  var DATY_T   = window.DATA_DATY       || [];
  var PERSON   = window.DATA_PERSONALII || [];
  var PAMYATKY = window.DATA_PAMYATKY   || [];
  var FORMULY  = window.DATA_FORMULY    || [];
  var FML_T    = window.DATA_FORMULY_TEMY || [];
  var GRAPHS   = window.MATH_GRAPHS     || null;
  var PRACTICE = window.MATH_PRACTICE   || null;
  var DSL      = window.DATA_DIYESLOVA  || [];
  var DSL_G    = window.DATA_DIYESLOVA_GRUPY || [];
  var GRAM     = window.ENG_GRAMATYKA   || null;
  var PHR      = window.DATA_PHRASAL    || [];
  var IDI      = window.DATA_IDIOMS     || [];
  var BIO      = window.DATA_BIO        || [];
  var BIO_B    = window.DATA_BIO_BLOKY  || [];
  var GEO      = window.DATA_GEO        || [];
  var GEO_B    = window.DATA_GEO_BLOKY  || [];
  var GEO_Z    = window.GEO_ZADACHI     || null;
  var LIT      = window.DATA_LIT        || [];
  var LIT_B    = window.DATA_LIT_BLOKY  || [];
  var FIZ      = window.DATA_FIZ        || [];
  var FIZ_B    = window.DATA_FIZ_BLOKY  || [];
  var FIZ_F    = window.DATA_FIZ_FORMULY || [];
  var FIZ_FT   = window.DATA_FIZ_FORMULY_TEMY || [];
  var FIZ_Z    = window.FIZ_ZADACHI     || null;
  var HIM      = window.DATA_HIM        || [];
  var HIM_B    = window.DATA_HIM_BLOKY  || [];
  var HIM_Z    = window.HIM_ZADACHI     || null;
  var NIM      = window.DATA_NIM        || [];
  var NIM_B    = window.DATA_NIM_BLOKY  || [];
  var NIM_O    = window.DATA_NIM_ONLY   || {};
  var NIM_G    = window.NIM_GRAMATYKA   || null;
  var ISP      = window.DATA_ISP        || [];
  var ISP_B    = window.DATA_ISP_BLOKY  || [];
  var ISP_O    = window.DATA_ISP_ONLY   || {};
  var ISP_G    = window.ISP_GRAMATYKA   || null;
  var FRA      = window.DATA_FRA        || [];
  var FRA_B    = window.DATA_FRA_BLOKY  || [];
  var FRA_O    = window.DATA_FRA_ONLY   || {};
  var FRA_G    = window.FRA_GRAMATYKA   || null;
  var UKR      = window.DATA_UKR        || [];
  var UKR_B    = window.DATA_UKR_BLOKY  || [];
  var UKR_O    = window.DATA_UKR_ONLY   || {};
  var UKR_G    = window.UKR_GRAMATYKA   || null;
  var TX       = window.TeX || { render: function (s) { return esc(s); } };

  // Дати розкладаємо в один плоский список, щоб мати наскрізні номери
  var DATY = [];
  DATY_T.forEach(function (topic) {
    topic.items.forEach(function (it) {
      DATY.push({ d: it.d, e: it.e, topic: topic.id, topicTitle: topic.title });
    });
  });

  var VOWELS = "аеєиіїоуюя";

  /* ====================== СХОВИЩЕ ====================== */

  var DEFAULT_STATE = {
    theme: { bg: "", accent: "", radius: 16 },
    // Як показувати варіанти в наголосах:
    //   auto    — літери, а в словах з однаковими голосними ціле слово
    //   letters — завжди літери
    //   words   — завжди ціле слово з виділеною голосною
    opts: { nagMode: "auto" },
    mistakes: { nag: [], frz: [], dat: [], per: [], pam: [], fml: [], eng: [], phr: [], idi: [], bio: [], geo: [], lit: [], fiz: [], him: [], nim: [], isp: [], fra: [], ukr: [] },
    stats: { answered: 0, correct: 0, bestStreak: 0 }
  };

  // Хмара Telegram дозволяє максимум 4096 символів на один ключ, тому прогрес
  // розкладаємо по окремих ключах: налаштування + список помилок кожного розділу.
  var CLOUD_BUCKETS = ["nag", "frz", "dat", "per", "pam", "fml", "eng", "phr", "idi", "bio", "geo", "lit", "fiz", "him", "nim", "isp", "fra", "ukr"];
  var MAX_MISTAKES = 300;   // із запасом уміщається в 4096 символів

  var Store = {
    key: "nmt-trainer-v1",
    state: null,
    cloudTimer: null,

    load: function () {
      var raw = null;
      try { raw = localStorage.getItem(this.key); } catch (e) { /* приватний режим */ }
      this.state = raw ? merge(DEFAULT_STATE, JSON.parse(raw)) : merge(DEFAULT_STATE, {});
      if (!raw) this.pullFromCloud();
    },

    // Локально порожньо (перший запуск або новий пристрій) — беремо з хмари
    pullFromCloud: function () {
      var cs = tg && tg.CloudStorage;
      if (!cs || !cs.getItems) return;
      var self = this;
      var keys = ["nmt_meta"].concat(CLOUD_BUCKETS.map(function (b) { return "nmt_" + b; }));
      try {
        cs.getItems(keys, function (err, values) {
          if (err || !values) return;
          var changed = false;
          if (values.nmt_meta) {
            try {
              var meta = JSON.parse(values.nmt_meta);
              if (meta.theme) self.state.theme = merge(self.state.theme, meta.theme);
              if (meta.stats) self.state.stats = merge(self.state.stats, meta.stats);
              if (meta.opts) self.state.opts = merge(self.state.opts, meta.opts);
              changed = true;
            } catch (e) { /* пошкоджений запис — ігноруємо */ }
          }
          CLOUD_BUCKETS.forEach(function (b) {
            var v = values["nmt_" + b];
            if (!v) return;
            if (!self.state.mistakes[b]) self.state.mistakes[b] = [];
            self.state.mistakes[b] = v.split(",").map(Number).filter(function (n) {
              return !isNaN(n);
            });
            changed = true;
          });
          if (changed) {
            self.saveLocal();
            Theme.apply();
            renderHome();
          }
        });
      } catch (e) { /* стара версія Telegram */ }
    },

    saveLocal: function () {
      try { localStorage.setItem(this.key, JSON.stringify(this.state)); } catch (e) { /* ігноруємо */ }
    },

    save: function () {
      // обрізаємо надто довгі списки помилок, щоб гарантовано влізти в ліміт
      var self = this;
      CLOUD_BUCKETS.forEach(function (b) {
        var list = self.state.mistakes[b] || [];
        if (list.length > MAX_MISTAKES) self.state.mistakes[b] = list.slice(-MAX_MISTAKES);
      });
      this.saveLocal();
      this.pushToCloud();
    },

    // Хмару оновлюємо не частіше ніж раз на 3 секунди — щоб не смикати її на кожен клік
    pushToCloud: function () {
      var cs = tg && tg.CloudStorage;
      if (!cs || !cs.setItem) return;
      var self = this;
      clearTimeout(this.cloudTimer);
      this.cloudTimer = setTimeout(function () {
        try {
          cs.setItem("nmt_meta", JSON.stringify({
            theme: self.state.theme,
            stats: self.state.stats,
            opts: self.state.opts
          }));
          CLOUD_BUCKETS.forEach(function (b) {
            cs.setItem("nmt_" + b, (self.state.mistakes[b] || []).join(","));
          });
        } catch (e) { /* ігноруємо */ }
      }, 3000);
    }
  };

  function merge(base, extra) {
    var out = JSON.parse(JSON.stringify(base));
    Object.keys(extra || {}).forEach(function (k) {
      if (extra[k] && typeof extra[k] === "object" && !Array.isArray(extra[k])) {
        out[k] = merge(out[k] || {}, extra[k]);
      } else if (extra[k] !== undefined) {
        out[k] = extra[k];
      }
    });
    return out;
  }

  /* ====================== ТЕМА ====================== */

  var BG_PRESETS = ["#12131a", "#1b1d2b", "#0f1b14", "#241722", "#ffffff", "#f4f1ea", "#eef3ff", "#fdf0f0"];
  var ACCENT_PRESETS = ["#7c5cff", "#2f86ff", "#2fbf71", "#ff8a3d", "#e5484d", "#00b8a9", "#d946ef", "#f7b500"];

  var Theme = {
    apply: function () {
      var t = Store.state.theme;
      var bg = t.bg || defaultBg();
      var accent = t.accent || defaultAccent();
      var root = document.documentElement.style;

      var dark = luminance(bg) < 0.5;
      root.setProperty("--bg", bg);
      root.setProperty("--surface", shift(bg, dark ? 0.06 : -0.045));
      root.setProperty("--surface-2", shift(bg, dark ? 0.12 : -0.09));
      root.setProperty("--text", dark ? "#f2f3f7" : "#14161c");
      root.setProperty("--muted", dark ? "#9aa0b4" : "#6b7280");
      root.setProperty("--line", dark ? "rgba(255,255,255,.09)" : "rgba(0,0,0,.10)");
      root.setProperty("--accent", accent);
      root.setProperty("--accent-ink", luminance(accent) < 0.55 ? "#ffffff" : "#14161c");
      root.setProperty("--radius", (t.radius === undefined ? 16 : t.radius) + "px");

      // Колір шапки самого Telegram оновлюємо із затримкою: цей виклик іде через
      // місток у застосунок і при перетягуванні по колесу гальмує все підряд.
      if (tg && tg.setBackgroundColor) {
        clearTimeout(Theme.bridgeTimer);
        Theme.bridgeTimer = setTimeout(function () {
          try { tg.setBackgroundColor(bg); tg.setHeaderColor(bg); } catch (e) { /* ігноруємо */ }
        }, 250);
      }
    },
    bridgeTimer: null
  };

  function defaultBg() {
    if (tg && tg.themeParams && tg.themeParams.bg_color) return tg.themeParams.bg_color;
    return "#12131a";
  }
  function defaultAccent() {
    if (tg && tg.themeParams && tg.themeParams.button_color) return tg.themeParams.button_color;
    return "#7c5cff";
  }

  function hexToRgb(hex) {
    var h = String(hex).replace("#", "");
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    var n = parseInt(h, 16);
    if (isNaN(n)) return { r: 18, g: 19, b: 26 };
    return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
  }
  function luminance(hex) {
    var c = hexToRgb(hex);
    return (0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b) / 255;
  }
  function shift(hex, amount) {
    var c = hexToRgb(hex);
    function f(v) {
      var x = amount > 0 ? v + (255 - v) * amount : v * (1 + amount);
      return Math.max(0, Math.min(255, Math.round(x)));
    }
    return "#" + [f(c.r), f(c.g), f(c.b)].map(function (v) {
      return ("0" + v.toString(16)).slice(-2);
    }).join("");
  }

  /* ====================== НАВІГАЦІЯ ====================== */

  var stack = ["home"];

  function screenEl(name) {
    return document.querySelector('[data-screen="' + name + '"]');
  }

  function show(name) {
    document.querySelectorAll(".screen").forEach(function (s) {
      s.classList.toggle("is-active", s.dataset.screen === name);
    });
    window.scrollTo(0, 0);
    document.getElementById("topbar").hidden = (stack.length <= 1);
    fitTexIn(screenEl(name));
    syncBackButton();
  }

  function go(name) {
    if (stack[stack.length - 1] !== name) stack.push(name);
    show(name);
  }

  function back() {
    if (stack.length > 1) stack.pop();
    // з екрана результату повертаємось у меню розділу, а не в гру
    if (stack[stack.length - 1] === "quiz") stack.pop();
    var target = stack[stack.length - 1] || "home";
    if (target === "home") renderHome();
    show(target);
  }

  function goHome() {
    stack = ["home"];
    show("home");
    renderHome();
  }

  function syncBackButton() {
    if (!tg || !tg.BackButton) return;
    try {
      if (stack.length > 1) tg.BackButton.show();
      else tg.BackButton.hide();
    } catch (e) { /* ігноруємо */ }
  }

  /* ====================== ДРІБНИЦІ ====================== */

  function haptic(kind) {
    if (!tg || !tg.HapticFeedback) return;
    try {
      if (kind === "ok" || kind === "bad") tg.HapticFeedback.notificationOccurred(kind === "ok" ? "success" : "error");
      else tg.HapticFeedback.impactOccurred("light");
    } catch (e) { /* ігноруємо */ }
  }

  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function sample(arr, n) { return shuffle(arr).slice(0, n); }

  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }

  function plural(n, one, few, many) {
    var n10 = n % 10, n100 = n % 100;
    if (n10 === 1 && n100 !== 11) return one;
    if (n10 >= 2 && n10 <= 4 && (n100 < 10 || n100 >= 20)) return few;
    return many;
  }

  /* ====================== ПИТАННЯ ====================== */

  // НАГОЛОСИ: показуємо слово малими, варіанти — його голосні.
  //
  // Якщо та сама голосна в слові повторюється («агрономія» — дві «о»),
  // кнопки з однією літерою стають нерозрізненними: обидві виглядають
  // однаково, а правильна лише одна. У таких словах варіантами стає саме
  // слово з виділеною голосною — так, як це виглядає в самому НМТ.
  function makeNagolosyQuestion(idx) {
    var item = NAGOLOSY[idx];
    var word = item.w;
    var lower = word.toLowerCase();

    var correctIdx = [];
    for (var i = 0; i < word.length; i++) {
      if (word[i] !== lower[i]) correctIdx.push(i);
    }

    var spots = [], counts = {};
    for (var j = 0; j < lower.length; j++) {
      if (VOWELS.indexOf(lower[j]) >= 0) {
        spots.push(j);
        counts[lower[j]] = (counts[lower[j]] || 0) + 1;
      }
    }
    var mode = (Store.state.opts && Store.state.opts.nagMode) || "auto";
    var repeats = Object.keys(counts).some(function (c) { return counts[c] > 1; });
    var ambiguous = mode === "words" ? true : mode === "letters" ? false : repeats;

    var options = spots.map(function (pos) {
      var correct = correctIdx.indexOf(pos) >= 0;
      if (!ambiguous) return { text: lower[pos], correct: correct };
      return {
        text: markWord(lower, pos, false),
        html: markWord(lower, pos, true),
        correct: correct
      };
    });

    var marked = "";
    for (var k = 0; k < word.length; k++) {
      marked += (word[k] !== lower[k]) ? "<b>" + esc(word[k]) + "</b>" : esc(word[k]);
    }
    return {
      key: idx,
      label: ambiguous ? "Обери слово з правильним наголосом" : "Постав наголос",
      prompt: ambiguous ? "" : esc(lower),
      note: item.n || "",
      vowels: !ambiguous,
      options: options,
      answerHtml: marked
    };
  }

  // слово з однією виділеною голосною: «агронОмія»
  function markWord(lower, pos, html) {
    var up = lower.charAt(pos).toUpperCase();
    var left = lower.slice(0, pos), right = lower.slice(pos + 1);
    if (!html) return left + up + right;
    return esc(left) + "<b>" + esc(up) + "</b>" + esc(right);
  }

  // ФРАЗЕОЛОГІЗМИ: вираз → 4 значення
  function makeFrazeoQuestion(idx) {
    var item = FRAZEO[idx];
    var options = shuffle(
      [{ text: item.m, correct: true }].concat(
        pickDistractors(FRAZEO, item, "m", 3, frazeoLength).map(function (m) {
          return { text: m, correct: false };
        })
      )
    );
    return {
      key: idx,
      label: "Що означає вираз",
      prompt: esc(item.p),
      note: "",
      vowels: false,
      options: options,
      answerHtml: "<b>" + esc(item.m) + "</b>"
    };
  }

  // ДАТИ: подія → 4 дати (відволікачі з тієї ж теми)
  function makeDatyQuestion(idx) {
    var item = DATY[idx];
    // спершу шукаємо серед дат тієї ж теми, потім серед усіх —
    // але однаковий вигляд дати важливіший за тему
    var sameTopic = DATY.filter(function (x) { return x.topic === item.topic; });

    var options = shuffle(
      [{ text: item.d, correct: true }].concat(
        pickDistractors([sameTopic, DATY], item, "d", 3, dateShape).map(function (d) {
          return { text: d, correct: false };
        })
      )
    );
    return {
      key: idx,
      label: "Коли це сталося",
      prompt: esc(item.e),
      note: item.topicTitle,
      vowels: false,
      options: options,
      answerHtml: "<b>" + esc(item.d) + "</b>"
    };
  }

  /* ---------- підбір неправильних варіантів ----------
     Головне правило: варіанти мають бути однорідні з правильною відповіддю.
     Якщо на фото ікона, а серед варіантів «собор», «портрет» і «фортеця» —
     відповідь видно, не дивлячись на фото. Те саме з датами: коли правильна
     відповідь «1638–1648 рр.», а решта — окремі роки, вибір очевидний.
     Тому спершу шукаємо кандидатів тієї самої групи, і лише якщо їх забракло,
     поступово послаблюємо вимогу.                                            */

  // pools — списки кандидатів за спаданням бажаності (наприклад: спершу та сама
  // тема, потім усі дані). Усередині кожного спершу беремо ту саму групу.
  // poolFirst — що важливіше, коли ідеальних кандидатів бракує. Для дат
  // важливіший вигляд відповіді (рік поряд з роками), тож спершу перебираємо
  // всі дані того самого вигляду. А для назв формул важливіша тема: назва з
  // іншого розділу одразу впадає в око, тому там спершу вичерпуємо тему.
  function pickDistractors(pools, item, field, count, groupOf, poolFirst) {
    if (!Array.isArray(pools[0])) pools = [pools];
    var out = [], used = {};
    used[item[field]] = 1;

    var g = groupOf ? groupOf(item) : null;
    function sameGroup(pool) {
      return pool.filter(function (c) { return groupOf(c) === g; });
    }

    var tiers = [];
    if (poolFirst) {
      pools.forEach(function (pool) {
        if (groupOf) tiers.push(sameGroup(pool));
        tiers.push(pool);
      });
    } else {
      if (groupOf) pools.forEach(function (pool) { tiers.push(sameGroup(pool)); });
      pools.forEach(function (pool) { tiers.push(pool); });
    }

    for (var t = 0; t < tiers.length && out.length < count; t++) {
      shuffle(tiers[t]).forEach(function (c) {
        if (out.length < count && !used[c[field]]) {
          used[c[field]] = 1;
          out.push(c[field]);
        }
      });
    }
    return out;
  }

  // Вигляд дати: окремий рік, діапазон, місяць, точна дата, століття.
  // Варіанти підбираються лише такого самого вигляду.
  function dateShape(item) {
    var d = item.d;
    // «1 млн р. тому», «IV–III тис. до н.е.», «XII ст.» — усе це одна група.
    // Нарізно таких дат надто мало (4 і 5), і трьох відволікачів того самого
    // вигляду просто не набралося б.
    if (/млн|тис\.|ст\./.test(d)) return 'давнина';
    if (/^\d{1,2} [а-яіїє]+ \d{4}/.test(d) || /^\d{1,2} \(\d{1,2}\)/.test(d)) return 'точна';
    if (/^[а-яіїє]+[–-][а-яіїє]+ \d{4}/.test(d)) return 'місяці';
    if (/^[а-яіїє]+ \d{4}.*[–-].*\d{4}/.test(d)) return 'місяці';
    if (/^[а-яіїє]+ \d{4}/.test(d)) return 'місяць';
    if (/^\d{4}[–-]\d{4}/.test(d)) return 'діапазон';
    if (/^\d{4}/.test(d)) return 'рік';
    return 'інше';
  }

  // Епоха персоналії — щоб поряд із князем не стояв радянський дисидент
  function personEra(item) {
    var m = String(item.years).match(/\d{3,4}/);
    if (!m) return 'невідомо';
    var y = Number(m[0]);
    if (y < 1500) return 'середньовіччя';
    if (y < 1650) return 'xvi';
    if (y < 1750) return 'xvii';
    if (y < 1830) return 'xviii';
    if (y < 1880) return 'xix';
    return 'xx';
  }

  // Тип памʼятки: ікона, храм, фортеця, живопис тощо
  function pamType(item) { return item.t || 'інше'; }

  // Довжина тлумачення: щоб серед трьох коротких не бовванів один довгий
  function frazeoLength(item) {
    var n = item.m.length;
    return n < 30 ? 'коротке' : n < 60 ? 'середнє' : 'довге';
  }

  // ПЕРСОНАЛІЇ: портрет → 4 імені; опис зʼявляється лише після відповіді
  function makePersonQuestion(idx) {
    var it = PERSON[idx];
    var options = shuffle(
      [{ text: it.name, correct: true }].concat(
        pickDistractors(PERSON, it, "name", 3, personEra).map(function (n) {
          return { text: n, correct: false };
        })
      )
    );
    return {
      key: idx,
      label: "Хто зображений на портреті?",
      image: it.img,
      imageKind: "portrait",
      prompt: "",
      note: "",
      options: options,
      answerHtml: "<b>" + esc(it.name) + "</b>" + (it.years ? " (" + esc(it.years) + ")" : ""),
      reveal: esc(it.desc),
      revealAfter: 550
    };
  }

  // ПАМʼЯТКИ: фото → 4 назви
  function makePamyatkaQuestion(idx) {
    var it = PAMYATKY[idx];
    var options = shuffle(
      [{ text: it.name, correct: true }].concat(
        pickDistractors(PAMYATKY, it, "name", 3, pamType).map(function (n) {
          return { text: n, correct: false };
        })
      )
    );
    return {
      key: idx,
      label: "Що це за пам'ятка?",
      image: it.img,
      imageKind: "object",
      prompt: "",
      note: "",
      options: options,
      answerHtml: "<b>" + esc(it.name) + "</b>" + (it.note ? " — " + esc(it.note) : "")
    };
  }

  /* ---------- ФОРМУЛИ ---------- */

  // Ліва частина формули: S, V, P, y… Варіанти підбираємо передусім серед
  // формул із такою самою лівою частиною — щоб не можна було вгадати
  // відповідь просто тому, що решта варіантів «про інше».
  function fmlSide(item) {
    var lhs = String(item.f).split("=")[0].replace(/\\[a-zA-Z]+/g, "");
    var m = lhs.match(/[a-zA-Z]/);
    return m ? m[0] : "?";
  }

  // Математика й фізика показують формули однаково, тому питання для них
  // складає одна функція: різняться лише дані та перелік тем.
  function makeFmlSet(data, temy) { return { data: data, temy: temy }; }

  function fmlSetTitle(set, id) {
    for (var i = 0; i < set.temy.length; i++) {
      if (set.temy[i].id === id) return set.temy[i].title;
    }
    return "";
  }

  // Питання ставимо в обидва боки: то назва → формула, то формула → назва
  function makeFmlQuestion(set, idx) {
    var it = set.data[idx];
    var sameTopic = set.data.filter(function (x) { return x.t === it.t; });
    var toFormula = Math.random() < 0.55;
    var topic = fmlSetTitle(set, it.t);

    if (toFormula) {
      var opts = shuffle(
        [{ tex: it.f, correct: true }].concat(
          pickDistractors([sameTopic, set.data], it, "f", 3, fmlSide).map(function (f) {
            return { tex: f, correct: false };
          })
        )
      );
      return {
        key: idx,
        label: "Яка формула це описує?",
        text: it.q,
        note: topic,
        optionKind: "tex",
        options: opts,
        answerTex: it.f,
        reveal: it.n || ""
      };
    }

    var opts2 = shuffle(
      [{ text: it.q, correct: true }].concat(
        pickDistractors([sameTopic, set.data], it, "q", 3, fmlSide, true).map(function (q) {
          return { text: q, correct: false };
        })
      )
    );
    return {
      key: idx,
      label: "Що це за формула?",
      tex: it.f,
      note: topic,
      options: opts2,
      answerHtml: "<b>" + esc(it.q) + "</b>",
      reveal: it.n || ""
    };
  }

  var SET_FML_MAT = makeFmlSet(FORMULY, FML_T);

  function makeFormulaQuestion(idx) { return makeFmlQuestion(SET_FML_MAT, idx); }

  function fmlTopicTitle(id) { return fmlSetTitle(SET_FML_MAT, id); }


  /* ---------- НЕПРАВИЛЬНІ ДІЄСЛОВА ---------- */

  // Відволікачі з інших дієслів потрібні тільки там, де питання про
  // переклад або про те, від якого слова ця форма. Для питань «яка друга
  // форма» вони не годяться: чотири різні корені видно з першого погляду.
  function dslOthers(it, field, count) {
    var same = DSL.filter(function (x) { return x.g === it.g && x.v !== it.v; });
    return pickDistractors([same, DSL], it, field, count, function (x) { return x.g; });
  }

  // Де в даних записано «burnt / burned», правильні обидві форми. Жодну з
  // них не можна пропонувати як помилкову.
  function dslTokens(s) {
    return String(s || "").split("/").map(function (x) { return x.trim(); })
      .filter(function (x) { return x; });
  }

  function dslRight(it) {
    var out = {};
    [it.v, it.p, it.pp].forEach(function (s) {
      dslTokens(s).forEach(function (t) { out[t] = 1; });
    });
    return out;
  }

  function isVow(c) { return "aeiou".indexOf(c) >= 0; }

  // Подвоєння кінцевої приголосної в односкладових: sit → sitting, cut → cutted
  var DBL_LONG = { begin: 1, forget: 1, upset: 1, permit: 1, occur: 1, prefer: 1 };
  function dblStem(v) {
    var n = v.length;
    if (n < 3) return v;
    var a = v.charAt(n - 3), b = v.charAt(n - 2), c = v.charAt(n - 1);
    if (isVow(a) || !isVow(b) || isVow(c) || "wxy".indexOf(c) >= 0) return v;
    var vowels = v.replace(/[^aeiou]/g, "").length;
    if (vowels > 1 && !DBL_LONG[v]) return v;
    return v + c;
  }

  function dslIng(v) {
    if (/ie$/.test(v)) return v.slice(0, -2) + "ying";
    if (/e$/.test(v) && v.length > 2 && !isVow(v.charAt(v.length - 2))) return v.slice(0, -1) + "ing";
    return dblStem(v) + "ing";
  }

  // «Правильна» форма, якої насправді немає: singed, teached, goed. Саме її
  // пишуть ті, хто не вивчив дієслово, — тому вона й потрібна у варіантах.
  function dslEd(v) {
    if (v.length <= 2) return v + "ed";        // be → beed, go → goed
    if (/e$/.test(v)) return v + "d";
    if (/[^aeiou]y$/.test(v)) return v.slice(0, -1) + "ied";
    return dblStem(v) + "ed";
  }

  function dslS(v) {
    if (/(s|x|z|ch|sh|o)$/.test(v)) return v + "es";
    if (/[^aeiou]y$/.test(v)) return v.slice(0, -1) + "ies";
    return v + "s";
  }

  // Варіанти до питання про форму беремо з того самого дієслова: інша його
  // форма, вигадана правильна на -ed, -ing, -s. Виходить чотири форми одного
  // слова — так це й виглядає в тесті, і вгадати за виглядом неможливо.
  function dslSameStem(it, right, count) {
    var ok = dslRight(it), seen = {}, out = [];
    var rightT = {};
    dslTokens(right).forEach(function (t) { rightT[t] = 1; });

    function tryAdd(w, made) {
      if (out.length >= count || !w || seen[w] || w === right) return;
      var toks = dslTokens(w), i;
      for (i = 0; i < toks.length; i++) {
        if (rightT[toks[i]]) return;          // збігається з правильною відповіддю
        if (made && ok[toks[i]]) return;      // вигадана форма виявилась правильною
      }
      seen[w] = 1;
      out.push(w);
    }

    // Порядок важливий: спершу справжня інша форма цього ж дієслова, далі
    // вигадана правильна на -ed — саме ці два варіанти й плутають.
    tryAdd(it.p, false);
    tryAdd(it.pp, false);
    tryAdd(dslEd(it.v), true);
    tryAdd(dslIng(it.v), true);
    tryAdd(it.v, false);
    // Форма на -s корисна тільки там, де інших варіантів немає; у дієслів
    // із двома правильними формами краще добрати щось із тієї ж групи.
    if (!/ \/ /.test(it.p) && !/ \/ /.test(it.pp)) tryAdd(dslS(it.v), true);
    return out;
  }

  function dslFormWrong(it, right, field, count) {
    var out = dslSameStem(it, right, count);
    if (out.length < count) {
      // рідкість (burn, learn…): там -ed теж правильне, добираємо з групи
      dslOthers(it, field, count).forEach(function (w) {
        if (out.length < count && w && w !== right && out.indexOf(w) < 0) out.push(w);
      });
    }
    return out;
  }

  // Головне питання розділу: усі три форми одразу. Дієслово вчать рядком —
  // sing — sang — sung, — тому й перевіряти треба рядком, а не половинками.
  function dslTripleQuestion(it, idx, note, full) {
    // Там, де правильні обидві форми («burnt / burned»), рядок не годиться:
    // серед варіантів неминуче вийшло б дві правильні відповіді.
    if (/ \/ /.test(it.p) || / \/ /.test(it.pp)) return null;
    var ok = dslRight(it);
    var ed = dslEd(it.v);
    if (ok[ed]) ed = "";
    var ing = dslIng(it.v);
    var right = it.v + " — " + it.p + " — " + it.pp;
    var cand = [], seen = {};
    function add(a, b) {
      if (!a || !b) return;
      var s2 = it.v + " — " + a + " — " + b;
      if (s2 === right || seen[s2]) return;
      seen[s2] = 1;
      cand.push(s2);
    }
    add(it.pp, it.p);      // форми переставлені місцями
    add(it.p, it.p);
    add(it.pp, it.pp);
    add(ed, ed);           // «правильний» варіант, якого не існує
    add(it.p, ed);
    add(ed, it.pp);
    add(it.v, it.pp);
    add(it.p, it.v);
    add(ing, it.pp);
    add(it.p, ing);

    // Порядок не перемішуємо: сильні варіанти стоять першими, а рядки з
    // -ing беруться лише тоді, коли інших не лишилось.
    var o = buildOpts(right, cand);
    if (!o) return null;
    return {
      key: idx, label: "Усі три форми",
      prompt: esc(it.v), note: it.t,
      options: o,
      answerHtml: "<b>" + full + "</b>",
      reveal: note
    };
  }

  // Питання ставиться в один із шести боків — щоб дієслово вчилося з усіх
  // сторін, а не лише «інфінітив → друга форма».
  function makeDslQuestion(idx, depth, force) {
    var it = DSL[idx];
    var note = it.n ? esc(it.n) : "";
    var full = esc(it.v) + " — " + esc(it.p) + " — " + esc(it.pp);
    var d = depth || 0;

    // Основне питання — рядок із трьох форм. Окремо про другу чи третю
    // питаємо лише там, де рядок неможливий (burn, learn… — у них правильні
    // обидві форми).
    var r = Math.random();
    var kind = r < 0.6 ? 2 : r < 0.74 ? 3 : r < 0.87 ? 4 : 5;
    if (force === 0 || force === 1) kind = force;
    if (d > 6) kind = 3;   // захист від нескінченного перебору

    // 0: інфінітив → друга форма
    if (kind === 0) {
      var o0 = buildOpts(it.p, dslFormWrong(it, it.p, "p", 3));
      if (!o0) return makeDslQuestion(idx, d + 1, force);
      return {
        key: idx, label: "Друга форма (Past Simple)",
        prompt: esc(it.v), note: it.t, options: o0,
        answerHtml: "<b>" + full + "</b>",
        reveal: note
      };
    }

    // 1: інфінітив → третя форма
    if (kind === 1) {
      var o1 = buildOpts(it.pp, dslFormWrong(it, it.pp, "pp", 3));
      if (!o1) return makeDslQuestion(idx, d + 1, force);
      return {
        key: idx, label: "Третя форма (Past Participle)",
        prompt: esc(it.v), note: it.t, options: o1,
        answerHtml: "<b>" + full + "</b>",
        reveal: note
      };
    }

    // 2: усі три форми разом
    if (kind === 2) {
      var o2 = dslTripleQuestion(it, idx, note, full);
      if (o2) return o2;
      // дієслово з двома правильними формами — питаємо про одну з них
      return makeDslQuestion(idx, d + 1, Math.random() < 0.5 ? 0 : 1);
    }

    // 3: форма → інфінітив
    if (kind === 3) {
      var shown = Math.random() < 0.5 ? it.p : it.pp;
      var o3 = buildOpts(it.v, dslOthers(it, "v", 3));
      if (!o3) return makeDslQuestion(idx, d + 1);
      return {
        key: idx, label: "Від якого дієслова ця форма?",
        prompt: esc(shown), options: o3,
        answerHtml: "<b>" + full + "</b>",
        reveal: note
      };
    }

    // 4: слово → переклад
    if (kind === 4) {
      var o4 = buildOpts(it.t, pickDistractors(DSL, it, "t", 3));
      if (!o4) return makeDslQuestion(idx, d + 1);
      return {
        key: idx, label: "Як перекладається?",
        prompt: esc(it.v), options: o4,
        answerHtml: "<b>" + full + "</b> — " + esc(it.t),
        reveal: note
      };
    }

    // 5: переклад → слово
    var o5 = buildOpts(it.v, pickDistractors(DSL, it, "v", 3));
    if (!o5) return makeDslQuestion(idx, d + 1);
    return {
      key: idx, label: "Яке це дієслово?",
      prompt: esc(it.t), options: o5,
      answerHtml: "<b>" + full + "</b>",
      reveal: note
    };
  }

  // Складає набір варіантів; якщо чесних відволікачів забракло — повертає null
  function buildOpts(right, wrong) {
    var seen = {}, out = [{ text: right, correct: true }];
    seen[right] = 1;
    wrong.forEach(function (w) {
      if (out.length >= 4 || !w || seen[w]) return;
      seen[w] = 1;
      out.push({ text: w, correct: false });
    });
    return out.length === 4 ? shuffle(out) : null;
  }

  /* ---------- ФРАЗОВІ ДІЄСЛОВА ---------- */

  // Базове дієслово — ось де справжня плутанина. look after, look for,
  // look up відрізняються лише часткою, і саме їх ставлять поруч на іспиті.
  function phrBase(x) { return x.v; }

  function makePhrasalQuestion(idx) {
    var it = PHR[idx];
    var kind = Math.floor(Math.random() * 3);
    var full = esc(it.v + " " + it.p);

    // Частки, які в цьому ж реченні теж дають правильне речення, у варіанти
    // не потрапляють — інакше правильних відповідей було б дві.
    var banned = {};
    (it.x || []).forEach(function (q) { banned[q] = 1; });
    function allowed(list) {
      return list.filter(function (q) { return !banned[q.p]; });
    }
    var same = allowed(PHR.filter(function (x) { return x.v === it.v && x.p !== it.p; }));
    var rest = allowed(PHR);

    // 0: вираз → значення
    if (kind === 0) {
      var o0 = buildOpts(it.m, pickDistractors([same, rest], it, "m", 3, phrBase));
      if (!o0) return null;
      return {
        key: idx, label: "Що означає вираз?",
        prompt: full, options: o0,
        answerHtml: "<b>" + full + "</b> — " + esc(it.m),
        reveal: esc(it.s.replace("___", it.p))
      };
    }

    // 1: значення → вираз
    if (kind === 1) {
      var o1 = buildOpts(it.v + " " + it.p,
        pickDistractors([same, rest], it, "p", 3, phrBase).map(function (pp) {
          var found = same.filter(function (x) { return x.p === pp; })[0] ||
                      rest.filter(function (x) { return x.p === pp; })[0];
          return found ? found.v + " " + found.p : null;
        }));
      if (!o1) return null;
      return {
        key: idx, label: "Який вираз має таке значення?",
        text: it.m, options: o1,
        answerHtml: "<b>" + full + "</b>",
        reveal: esc(it.s.replace("___", it.p))
      };
    }

    // 2: пропуск у реченні — обери частку. Саме цей формат і на іспиті.
    var o2 = buildOpts(it.p, pickDistractors([same, rest], it, "p", 3, phrBase));
    if (!o2) return null;
    return {
      key: idx, label: "Яке слово пропущено?",
      text: it.s, options: o2,
      answerHtml: "<b>" + full + "</b> — " + esc(it.m),
      reveal: esc(it.s.replace("___", it.p))
    };
  }

  /* ---------- ІДІОМИ ТА СТАЛІ ВИРАЗИ ---------- */

  // Довжина тлумачення: щоб серед трьох коротких не бовванів один довгий
  function idiLength(x) {
    var n = x.m.length;
    return n < 15 ? "коротке" : n < 28 ? "середнє" : "довге";
  }

  function makeIdiomQuestion(idx) {
    var it = IDI[idx];
    if (Math.random() < 0.6) {
      var o0 = buildOpts(it.m, pickDistractors(IDI, it, "m", 3, idiLength));
      if (!o0) return null;
      return {
        key: idx, label: "Що означає вираз?",
        prompt: esc(it.e), options: o0,
        answerHtml: "<b>" + esc(it.e) + "</b> — " + esc(it.m)
      };
    }
    var o1 = buildOpts(it.e, pickDistractors(IDI, it, "e", 3));
    if (!o1) return null;
    return {
      key: idx, label: "Який вираз має таке значення?",
      text: it.m, options: o1,
      answerHtml: "<b>" + esc(it.e) + "</b>"
    };
  }

  /* ---------- БІОЛОГІЯ ---------- */

  function bioPool(b) {
    return BIO.filter(function (x) { return x.b === b; });
  }

  function bioBlockTitle(b) {
    for (var i = 0; i < BIO_B.length; i++) if (BIO_B[i].id === b) return BIO_B[i].title;
    return "Біологія";
  }

  // Варіанти беремо тільки з того самого блоку: функції порівнюються з
  // функціями, хвороби з хворобами. Інакше правильну відповідь видно за самим
  // виглядом рядка, навіть не знаючи предмета.
  function bioOthers(it, field, count, opts) {
    opts = opts || {};
    var pool = bioPool(it.b).filter(function (x) {
      if (x === it || !x[field]) return false;
      // якщо інший запис дає таку саму відповідь, він не відволікач, а друга
      // правильна відповідь — такого в питанні бути не може
      if (opts.notSame && x[opts.notSame] === it[opts.notSame]) return false;
      return true;
    });
    var wide = pickDistractors([pool], it, field, count + 6, opts.group);
    return bioBalance(it[field], wide, count);
  }

  function bioGroup(x) { return x.g || ""; }

  // Довжина варіанта не повинна підказувати нічого. Якщо просто брати
  // перші-ліпші відволікачі, у деяких питаннях правильна відповідь щоразу
  // виходить найдовшою — так було з вітамінами, де всі жиророзчинні
  // називаються коротко. Але й зворотне («ніколи не найдовша») — така сама
  // підказка. Тому місце правильної відповіді за довжиною тягнемо жеребом:
  // у чверті питань вона найдовша, у чверті найкоротша, у половині —
  // посередині. Рівно так воно й виглядало б, якби довжина не означала нічого.
  function bioBalance(right, cand, count) {
    var L = String(right).length, longer = [], shorter = [], same = [];
    cand.forEach(function (c) {
      var n = String(c).length;
      (n > L ? longer : n < L ? shorter : same).push(c);
    });

    var r = Math.random();
    var out = [], rest;

    if (r < 0.25) {            // правильна — найдовша: беремо коротші
      rest = shorter.concat(same, longer);
    } else if (r < 0.5) {      // правильна — найкоротша: беремо довші
      rest = longer.concat(same, shorter);
    } else {                   // посередині: хоча б один довший і один коротший
      if (longer.length) out.push(longer.shift());
      if (shorter.length) out.push(shorter.shift());
      rest = same.concat(longer, shorter);
    }
    while (out.length < count && rest.length) out.push(rest.shift());
    return out;
  }

  // Усі хвороби з блоку гормонів — для питань про надлишок і нестачу
  function bioHvoroby(except) {
    var out = [];
    bioPool("gor").forEach(function (x) {
      [x.nad, x.nes].forEach(function (dd) {
        if (dd && dd !== except && out.indexOf(dd) < 0) out.push(dd);
      });
    });
    return shuffle(out);
  }

  var BIO_MEM = {
    "дві": "має дві мембрани",
    "одна": "має одну мембрану",
    "немає": "не має мембрани"
  };

  var BIO_NF = {
    org: "Яка функція органели?",
    bil: "Що робить цей білок?",
    gor: "Яка дія гормону?",
    vit: "За що відповідає вітамін?",
    fer: "Що робить цей фермент?",
    sys: "Яка функція системи?",
    moz: "За що відповідає відділ?"
  };

  var BIO_FN = {
    org: "Яка органела це робить?",
    bil: "Який білок це робить?",
    gor: "Який це гормон?",
    vit: "Який це вітамін?",
    fer: "Який це фермент?",
    ske: "Про що йдеться?",
    sys: "Яка це система органів?",
    moz: "Який це відділ мозку?"
  };

  function makeBioQuestion(idx, depth) {
    var it = BIO[idx];
    var d = depth || 0;
    var note = it.t || "";
    var full = "<b>" + esc(it.n) + "</b> — " + esc(it.f);
    var again = function () { return makeBioQuestion(idx, d + 1); };

    var kinds = ["nf"];
    // Питання «що це за фермент» не ставимо там, де таку саму роботу виконує
    // ще один запис із блоку: інакше правильних відповідей було б дві, а
    // зарахувалась би одна.
    var sameF = bioPool(it.b).filter(function (x) { return x !== it && x.f === it.f; });
    if (!sameF.length) kinds.push("fn");
    if (it.m) kinds.push("mem");
    if (it.w) kinds.push("who");
    if (it.b === "bil" && it.g) kinds.push("gfun", "gname");
    if (it.z) kinds.push("zal");
    if (it.nad) kinds.push("nad");
    if (it.nes) kinds.push("nes", "nesname");
    if (it.h) kinds.push("hvor", "hname");
    if (it.r) kinds.push("roz");
    if (it.d) kinds.push("doch");
    if (it.o && it.o.length) kinds.push("organ");

    var kind = d > 6 ? "nf" : kinds[Math.floor(Math.random() * kinds.length)];

    // назва → головне поле
    if (kind === "nf") {
      var o = buildOpts(it.f, bioOthers(it, "f", 3, { group: bioGroup }));
      if (!o) return again();
      var lab = BIO_NF[it.b] || (it.g === "кількість" ? "Скільки?" : "Що саме?");
      return { key: idx, label: lab, prompt: esc(it.n), options: o,
               answerHtml: full, reveal: note };
    }

    // головне поле → назва
    if (kind === "fn") {
      var o2 = buildOpts(it.n, bioOthers(it, "n", 3, { notSame: "f", group: bioGroup }));
      if (!o2) return again();
      return { key: idx, label: BIO_FN[it.b] || "Що це?", text: it.f, options: o2,
               answerHtml: full, reveal: note };
    }

    // скільки мембран має органела
    if (kind === "mem") {
      var mp = bioPool("org").filter(function (x) { return x.m && x.m !== it.m; });
      var o3 = buildOpts(it.n, bioBalance(it.n, pickDistractors([mp], it, "n", 9), 3));
      if (!o3) return again();
      return { key: idx, label: "Будова органели",
               text: "Яка з цих органел " + BIO_MEM[it.m] + "?", options: o3,
               answerHtml: "<b>" + esc(it.n) + "</b> — " + BIO_MEM[it.m],
               reveal: note };
    }

    // у кого ця структура є
    if (kind === "who") {
      var o4 = buildOpts(it.w, bioOthers(it, "w", 3));
      if (!o4) return again();
      return { key: idx, label: "Де трапляється", prompt: esc(it.n),
               text: "У яких клітинах є ця структура?", options: o4,
               answerHtml: "<b>" + esc(it.n) + "</b> — " + esc(it.w),
               reveal: note };
    }

    // білок → тип функції
    if (kind === "gfun") {
      var o5 = buildOpts(it.g, bioOthers(it, "g", 3));
      if (!o5) return again();
      return { key: idx, label: "Тип функції", prompt: esc(it.n),
               text: "Яку функцію виконує цей білок?", options: o5,
               answerHtml: "<b>" + esc(it.n) + "</b> — " + esc(it.g) + " функція: " + esc(it.f),
               reveal: note };
    }

    // тип функції → білок
    if (kind === "gname") {
      var o6 = buildOpts(it.n, bioOthers(it, "n", 3, { notSame: "g" }));
      if (!o6) return again();
      return { key: idx, label: "Функції білків",
               text: "Який білок виконує " + it.g + " функцію?", options: o6,
               answerHtml: "<b>" + esc(it.n) + "</b> — " + esc(it.f), reveal: note };
    }

    // де виробляється
    if (kind === "zal") {
      var o7 = buildOpts(it.z, bioOthers(it, "z", 3));
      if (!o7) return again();
      return { key: idx, label: it.b === "gor" ? "Яка залоза?" : "Де виробляється?",
               prompt: esc(it.n),
               text: it.b === "gor" ? "Яка залоза виробляє цей гормон?"
                                    : "Де виробляється цей фермент?",
               options: o7,
               answerHtml: "<b>" + esc(it.n) + "</b> — " + esc(it.z), reveal: note };
    }

    // надлишок гормону
    if (kind === "nad") {
      var o8 = buildOpts(it.nad, bioBalance(it.nad, bioHvoroby(it.nad), 3));
      if (!o8) return again();
      return { key: idx, label: "Надлишок гормону", prompt: esc(it.n),
               text: "Що буває при надлишку цього гормону?", options: o8,
               answerHtml: "<b>" + esc(it.n) + "</b>: надлишок — " + esc(it.nad),
               reveal: note };
    }

    // нестача гормону
    if (kind === "nes") {
      var o9 = buildOpts(it.nes, bioBalance(it.nes, bioHvoroby(it.nes), 3));
      if (!o9) return again();
      return { key: idx, label: "Нестача гормону", prompt: esc(it.n),
               text: "Що буває при нестачі цього гормону?", options: o9,
               answerHtml: "<b>" + esc(it.n) + "</b>: нестача — " + esc(it.nes),
               reveal: note };
    }

    // хвороба → гормон
    if (kind === "nesname") {
      var o10 = buildOpts(it.n, bioOthers(it, "n", 3, { notSame: "nes" }));
      if (!o10) return again();
      return { key: idx, label: "Нестача якого гормону?", prompt: esc(it.nes),
               text: "Нестача якого гормону це спричиняє?", options: o10,
               answerHtml: "<b>" + esc(it.n) + "</b>: нестача — " + esc(it.nes),
               reveal: note };
    }

    // вітамін → хвороба
    if (kind === "hvor") {
      var o11 = buildOpts(it.h, bioOthers(it, "h", 3));
      if (!o11) return again();
      return { key: idx, label: "Нестача вітаміну", prompt: esc(it.n),
               text: "Що виникає при нестачі цього вітаміну?", options: o11,
               answerHtml: "<b>" + esc(it.n) + "</b>: нестача — " + esc(it.h),
               reveal: note };
    }

    // хвороба → вітамін
    if (kind === "hname") {
      var o12 = buildOpts(it.n, bioOthers(it, "n", 3, { notSame: "h" }));
      if (!o12) return again();
      return { key: idx, label: "Нестача якого вітаміну?", prompt: esc(it.h),
               text: "Нестача якого вітаміну це спричиняє?", options: o12,
               answerHtml: "<b>" + esc(it.n) + "</b>: нестача — " + esc(it.h),
               reveal: note };
    }

    // розчинність вітаміну
    if (kind === "roz") {
      var o13 = buildOpts(it.n, bioOthers(it, "n", 3, { notSame: "r" }));
      if (!o13) return again();
      return { key: idx, label: "Розчинність", text: "Який із цих вітамінів " + it.r + "?",
               options: o13,
               answerHtml: "<b>" + esc(it.n) + "</b> — " + esc(it.r),
               reveal: "Жиророзчинні тільки A, D, E, K. Решта водорозчинні." };
    }

    // до чого розщеплює
    if (kind === "doch") {
      var o14 = buildOpts(it.d, bioOthers(it, "d", 3));
      if (!o14) return again();
      return { key: idx, label: "До чого розщеплює?", prompt: esc(it.n),
               text: "До чого розщеплює цей фермент?", options: o14,
               answerHtml: "<b>" + esc(it.n) + "</b> — " + esc(it.f) + " " + esc(it.d),
               reveal: note };
    }

    // орган → система
    var org = it.o[Math.floor(Math.random() * it.o.length)];
    var o15 = buildOpts(it.n, bioOthers(it, "n", 3));
    if (!o15) return again();
    return { key: idx, label: "Системи органів", prompt: esc(org),
             text: "До якої системи органів це належить?", options: o15,
             answerHtml: "<b>" + esc(it.n) + "</b> — " + esc(it.f), reveal: note };
  }

  /* ---------- РОЗДІЛИ-ДОВІДНИКИ ---------- */

  /* Географія, література й усе, що буде далі такого самого вигляду,
     влаштовані однаково: кілька блоків, у кожному записи «назва — головне
     поле», і група, за якою добираються варіанти. Тому питання для них
     складає одна функція, а предмет описується чотирма рядками нижче.

     Поля запису:
       b  — блок
       n  — назва
       f  — головне поле (відповідь)
       g  — група: варіанти беруться з неї, щоб до вершини добиралися
            вершини, а до жанру — жанри
       t  — примітка, показується після відповіді
       d  — власні відволікачі, якщо добрати їх нізвідки                 */

  // only — для блоків, де питання має сенс лише в один бік. Наприклад рід
  // іменника: артиклів усього три, тож «який артикль у слова Haus» дало б
  // три варіанти замість чотирьох. Зате «яке з цих слів жіночого роду»
  // працює чудово — варіантами стають самі слова.
  function makeSet(data, bloky, nf, fn, only) {
    return { data: data, bloky: bloky, nf: nf, fn: fn, only: only || {} };
  }

  function setPool(set, b) {
    return set.data.filter(function (x) { return x.b === b; });
  }

  function setBlockTitle(set, b) {
    for (var i = 0; i < set.bloky.length; i++) {
      if (set.bloky[i].id === b) return set.bloky[i].title;
    }
    return "";
  }

  function setGroup(x) { return x.g || ""; }

  function setOthers(set, it, field, count, opts) {
    opts = opts || {};
    var pool = setPool(set, it.b).filter(function (x) {
      if (x === it || !x[field]) return false;
      if (opts.notSame && x[opts.notSame] === it[opts.notSame]) return false;
      return true;
    });
    var wide = pickDistractors([pool], it, field, count + 6, opts.group);
    return bioBalance(it[field], wide, count);
  }

  function makeSetQuestion(set, idx, depth) {
    var it = set.data[idx];
    var d = depth || 0;
    var note = it.t || "";
    var full = "<b>" + esc(it.n) + "</b> — " + esc(it.f);

    // Зворотне питання не ставимо там, де таку саму відповідь дає ще один
    // запис: інакше правильних відповідей було б дві. Саме тому в літературі
    // не питають «який твір написав Шевченко» — їх там п'ять.
    var sameF = setPool(set, it.b).filter(function (x) { return x !== it && x.f === it.f; });
    var forced = set.only[it.b];
    var toName = forced ? forced === "fn" : !sameF.length;

    if (toName && (forced || d < 6) && (forced || Math.random() < 0.45)) {
      var o2 = buildOpts(it.n, setOthers(set, it, "n", 3, { notSame: "f", group: setGroup }));
      if (!o2) return makeSetQuestion(set, idx, d + 1);
      return { key: idx, label: set.fn[it.b] || "Що це?", text: it.f, options: o2,
               answerHtml: full, reveal: note };
    }

    var wrong = it.d ? shuffle(it.d).slice(0, 3)
                     : setOthers(set, it, "f", 3, { group: setGroup });
    var o = buildOpts(it.f, wrong);
    if (!o) return makeSetQuestion(set, idx, d + 1);
    return { key: idx, label: set.nf[it.b] || "Що це?", prompt: esc(it.n),
             options: o, answerHtml: full, reveal: note };
  }

  function renderSetBlocks(set, boxId, mode, make) {
    var box = document.getElementById(boxId);
    if (!box) return;
    box.innerHTML = "";

    set.bloky.forEach(function (bl) {
      var keys = [];
      set.data.forEach(function (x, i) { if (x.b === bl.id) keys.push(i); });
      if (!keys.length) return;

      var b = document.createElement("button");
      b.className = "tile";
      b.type = "button";
      b.innerHTML =
        '<span class="tile-icon">' + bl.icon + '</span><span class="tile-text">' +
        '<span class="tile-title">' + esc(bl.title) + '</span>' +
        '<span class="tile-sub">' + esc(bl.sub) + " \u00b7 " + keys.length + '</span></span>';
      b.addEventListener("click", function () {
        haptic("tap");
        startQuiz({ mode: mode, make: make, pool: keys, endless: true });
      });
      box.appendChild(b);
    });
  }

  function renderSetList(set, boxId, filter) {
    var box = document.getElementById(boxId);
    if (!box) return;
    var f = (filter || "").trim().toLowerCase();
    box.innerHTML = "";

    set.bloky.forEach(function (bl) {
      var items = set.data.filter(function (x) {
        if (x.b !== bl.id) return false;
        if (!f) return true;
        return (x.n + " " + x.f).toLowerCase().indexOf(f) >= 0;
      });
      if (!items.length) return;

      var h = document.createElement("p");
      h.className = "list-head";
      h.textContent = bl.icon + " " + bl.title;
      box.appendChild(h);

      items.forEach(function (it) {
        var el = document.createElement("div");
        el.className = "list-item";
        el.innerHTML = "<b>" + esc(it.n) + "</b><span>" + esc(it.f) + "</span>" +
          (it.t ? '<span class="dsl-note">' + esc(it.t) + "</span>" : "");
        box.appendChild(el);
      });
    });

    if (!box.children.length) box.innerHTML = '<p class="page-sub">Нічого не знайшлося.</p>';
  }

  /* ---------- ГЕОГРАФІЯ ---------- */

  var SET_GEO = makeSet(GEO, GEO_B, {
    term: "Що означає термін?",
    rel:  "Чим відомий цей об'єкт?",
    vod:  "Чим відомий цей об'єкт?",
    zon:  "Чим характерна?",
    rek:  "Чим відоме?",
    kra:  "Яка столиця?",
    nas:  "Що означає термін?"
  }, {
    term: "Який це термін?",
    rel:  "Про що йдеться?",
    vod:  "Про що йдеться?",
    zon:  "Про що йдеться?",
    rek:  "Про що йдеться?",
    kra:  "Яка це країна?",
    nas:  "Який це термін?"
  });

  function makeGeoQuestion(idx, depth) { return makeSetQuestion(SET_GEO, idx, depth); }

  function geoZadGens(topicId) {
    if (!GEO_Z) return [];
    if (topicId === "all") return GEO_Z.all;
    for (var i = 0; i < GEO_Z.topics.length; i++) {
      if (GEO_Z.topics[i].id === topicId) return GEO_Z.topics[i].gens;
    }
    return GEO_Z.all;
  }

  function makeGeoZadQuestion(topicId) {
    var q = GEO_Z ? GEO_Z.makeFrom(geoZadGens(topicId)) : null;
    return q || { key: "gz", label: "Задача не склалася", text: "Спробуй ще раз.",
                  options: [{ text: "Далі", correct: true }, { text: "—", correct: false },
                            { text: "—", correct: false }, { text: "—", correct: false }] };
  }

  /* ---------- УКРАЇНСЬКА ЛІТЕРАТУРА ---------- */

  var SET_LIT = makeSet(LIT, LIT_B, {
    avt: "Хто автор твору?",
    zhn: "Який жанр твору?",
    ger: "Хто діє у творі?",
    npr: "Який напрям або течія?",
    teo: "Що означає термін?",
    psv: "Яке справжнє ім'я?",
    grp: "Що це означає?"
  }, {
    avt: "Який твір написала ця людина?",
    zhn: "Який твір має такий жанр?",
    ger: "З якого твору ці герої?",
    npr: "Який твір належить до цього напряму?",
    teo: "Який це термін?",
    psv: "Під яким псевдонімом писав?",
    grp: "Як це називається?"
  });

  function makeLitQuestion(idx, depth) { return makeSetQuestion(SET_LIT, idx, depth); }

  /* ---------- ФІЗИКА ---------- */

  var SET_FIZ = makeSet(FIZ, FIZ_B, {
    od:  "У чому вимірюється?",
    pry: "Що вимірює прилад?",
    stl: "Чому дорівнює?",
    zkn: "Про що цей закон?"
  }, {
    od:  "Яка величина так вимірюється?",
    pry: "Яким приладом це вимірюють?",
    stl: "Яка це стала?",
    zkn: "Як це називається?"
  });

  function makeFizQuestion(idx, depth) { return makeSetQuestion(SET_FIZ, idx, depth); }

  var SET_FML_FIZ = makeFmlSet(FIZ_F, FIZ_FT);

  function makeFizFmlQuestion(idx) { return makeFmlQuestion(SET_FML_FIZ, idx); }

  function fizZadGens(topicId) {
    if (!FIZ_Z) return [];
    if (topicId === "all") return FIZ_Z.all;
    for (var i = 0; i < FIZ_Z.topics.length; i++) {
      if (FIZ_Z.topics[i].id === topicId) return FIZ_Z.topics[i].gens;
    }
    return FIZ_Z.all;
  }

  /* ---------- ХІМІЯ ---------- */

  var SET_HIM = makeSet(HIM, HIM_B, {
    el:   "Який символ елемента?",
    rech: "Яка формула речовини?",
    klas: "До якого класу належить?",
    org:  "Яка загальна формула?",
    yak:  "Чим виявити і що побачиш?",
    tryv: "Що це насправді?",
    term: "Що означає термін?"
  }, {
    el:   "Який це елемент?",
    rech: "Що це за речовина?",
    klas: "Яка речовина цього класу?",
    org:  "Який це клас сполук?",
    yak:  "Що так виявляють?",
    tryv: "Як це зветься в житті?",
    term: "Який це термін?"
  });

  function makeHimQuestion(idx, depth) { return makeSetQuestion(SET_HIM, idx, depth); }

  function himZadGens(topicId) {
    if (!HIM_Z) return [];
    if (topicId === "all") return HIM_Z.all;
    for (var i = 0; i < HIM_Z.topics.length; i++) {
      if (HIM_Z.topics[i].id === topicId) return HIM_Z.topics[i].gens;
    }
    return HIM_Z.all;
  }

  /* ---------- НІМЕЦЬКА ---------- */

  var SET_NIM = makeSet(NIM, NIM_B, {
    verb: "Які дві інші форми?",
    rod:  "Якого роду це слово?",
    mno:  "Яка форма множини?",
    pry:  "З яким відмінком?",
    vyr:  "Що означає вираз?"
  }, {
    verb: "Яке це дієслово?",
    rod:  "Яке з цих слів такого роду?",
    mno:  "Від якого слова ця множина?",
    pry:  "Який прийменник вимагає цього відмінка?",
    vyr:  "Який це вираз?"
  }, NIM_O);

  function makeNimQuestion(idx, depth) { return makeSetQuestion(SET_NIM, idx, depth); }

  function nimGramGens(topicId) {
    if (!NIM_G) return [];
    if (topicId === "all") return NIM_G.all;
    for (var i = 0; i < NIM_G.topics.length; i++) {
      if (NIM_G.topics[i].id === topicId) return NIM_G.topics[i].gens;
    }
    return NIM_G.all;
  }

  function makeNimGramQuestion(topicId) {
    var q = NIM_G ? NIM_G.makeFrom(nimGramGens(topicId)) : null;
    return q || { key: "ng", label: "Питання не склалося", text: "Спробуй ще раз.",
                  options: [{ text: "Далі", correct: true }, { text: "—", correct: false },
                            { text: "—", correct: false }, { text: "—", correct: false }] };
  }

  /* ---------- ІСПАНСЬКА ---------- */

  var SET_ISP = makeSet(ISP, ISP_B, {
    verb: "Які дві форми минулого?",
    rod:  "Якого роду це слово?",
    pry:  "Який прийменник?",
    vyr:  "Що означає вираз?",
    dru:  "Що насправді означає слово?"
  }, {
    verb: "Яке це дієслово?",
    rod:  "Яке з цих слів такого роду?",
    pry:  "Де потрібен цей прийменник?",
    vyr:  "Який це вираз?",
    dru:  "Яке слово це означає?"
  }, ISP_O);

  function makeIspQuestion(idx, depth) { return makeSetQuestion(SET_ISP, idx, depth); }

  function ispGramGens(topicId) {
    if (!ISP_G) return [];
    if (topicId === "all") return ISP_G.all;
    for (var i = 0; i < ISP_G.topics.length; i++) {
      if (ISP_G.topics[i].id === topicId) return ISP_G.topics[i].gens;
    }
    return ISP_G.all;
  }

  function makeIspGramQuestion(topicId) {
    var q = ISP_G ? ISP_G.makeFrom(ispGramGens(topicId)) : null;
    return q || { key: "ig", label: "Питання не склалося", text: "Спробуй ще раз.",
                  options: [{ text: "Далі", correct: true }, { text: "—", correct: false },
                            { text: "—", correct: false }, { text: "—", correct: false }] };
  }

  /* ---------- ФРАНЦУЗЬКА ---------- */

  var SET_FRA = makeSet(FRA, FRA_B, {
    verb: "Який passé composé?",
    rod:  "Якого роду це слово?",
    pry:  "Який прийменник?",
    vyr:  "Що означає вираз?",
    dru:  "Що насправді означає слово?"
  }, {
    verb: "Яке це дієслово?",
    rod:  "Яке з цих слів такого роду?",
    pry:  "Де потрібен цей прийменник?",
    vyr:  "Який це вираз?",
    dru:  "Яке слово це означає?"
  }, FRA_O);

  function makeFraQuestion(idx, depth) { return makeSetQuestion(SET_FRA, idx, depth); }

  function fraGramGens(topicId) {
    if (!FRA_G) return [];
    if (topicId === "all") return FRA_G.all;
    for (var i = 0; i < FRA_G.topics.length; i++) {
      if (FRA_G.topics[i].id === topicId) return FRA_G.topics[i].gens;
    }
    return FRA_G.all;
  }

  function makeFraGramQuestion(topicId) {
    var q = FRA_G ? FRA_G.makeFrom(fraGramGens(topicId)) : null;
    return q || { key: "fg", label: "Питання не склалося", text: "Спробуй ще раз.",
                  options: [{ text: "Далі", correct: true }, { text: "—", correct: false },
                            { text: "—", correct: false }, { text: "—", correct: false }] };
  }

  /* ---------- УКРАЇНСЬКА: ЛЕКСИКА І ПРАВОПИС ---------- */

  var SET_UKR = makeSet(UKR, UKR_B, {
    pra: "Як пишеться це слово?",
    znc: "Що означає це слово?",
    par: "Що означає це слово?",
    kul: "Як сказати правильно?"
  }, {
    pra: "Яке слово так пишеться?",
    znc: "Яке слово це означає?",
    par: "Яке слово це означає?",
    kul: "Який вислів так виправляють?"
  }, UKR_O);

  function makeUkrQuestion(idx, depth) { return makeSetQuestion(SET_UKR, idx, depth); }

  function ukrGramGens(topicId) {
    if (!UKR_G) return [];
    if (topicId === "all") return UKR_G.all;
    for (var i = 0; i < UKR_G.topics.length; i++) {
      if (UKR_G.topics[i].id === topicId) return UKR_G.topics[i].gens;
    }
    return UKR_G.all;
  }

  function makeUkrGramQuestion(topicId) {
    var q = UKR_G ? UKR_G.makeFrom(ukrGramGens(topicId)) : null;
    return q || { key: "ug", label: "Питання не склалося", text: "Спробуй ще раз.",
                  options: [{ text: "Далі", correct: true }, { text: "—", correct: false },
                            { text: "—", correct: false }, { text: "—", correct: false }] };
  }

  function makeHimZadQuestion(topicId) {
    var q = HIM_Z ? HIM_Z.makeFrom(himZadGens(topicId)) : null;
    return q || { key: "hz", label: "Задача не склалася", text: "Спробуй ще раз.",
                  options: [{ text: "Далі", correct: true }, { text: "—", correct: false },
                            { text: "—", correct: false }, { text: "—", correct: false }] };
  }

  function makeFizZadQuestion(topicId) {
    var q = FIZ_Z ? FIZ_Z.makeFrom(fizZadGens(topicId)) : null;
    return q || { key: "fz", label: "Задача не склалася", text: "Спробуй ще раз.",
                  options: [{ text: "Далі", correct: true }, { text: "—", correct: false },
                            { text: "—", correct: false }, { text: "—", correct: false }] };
  }

  /* ---------- ГРАМАТИКА АНГЛІЙСЬКОЇ ---------- */

  function gramGens(topicId) {
    if (!GRAM) return [];
    if (topicId === "all") return GRAM.all;
    for (var i = 0; i < GRAM.topics.length; i++) {
      if (GRAM.topics[i].id === topicId) return GRAM.topics[i].gens;
    }
    return GRAM.all;
  }

  function makeGramQuestion(topicId) {
    var q = GRAM ? GRAM.makeFrom(gramGens(topicId)) : null;
    return q || { key: "g", label: "Питання не склалося", text: "Спробуй ще раз.",
                  options: [{ text: "Далі", correct: true }, { text: "—", correct: false },
                            { text: "—", correct: false }, { text: "—", correct: false }] };
  }

  /* ---------- ГРАФІКИ І ПРАКТИКА ---------- */

  function makeGraphQuestion(kind) {
    var q = GRAPHS && GRAPHS.makers[kind] ? GRAPHS.makers[kind]() : null;
    return q || { key: "g", label: "Питання не склалося", text: "Спробуй ще раз.",
                  options: [{ text: "Далі", correct: true }, { text: "—", correct: false },
                            { text: "—", correct: false }, { text: "—", correct: false }] };
  }

  function prcGens(topicId) {
    if (!PRACTICE) return [];
    if (topicId === "all") return PRACTICE.all;
    for (var i = 0; i < PRACTICE.topics.length; i++) {
      if (PRACTICE.topics[i].id === topicId) return PRACTICE.topics[i].gens;
    }
    return PRACTICE.all;
  }

  function makePracticeQuestion(topicId) {
    var q = PRACTICE ? PRACTICE.makeFrom(prcGens(topicId)) : null;
    return q || { key: "p", label: "Задача не склалася", text: "Спробуй ще раз.",
                  options: [{ text: "Далі", correct: true }, { text: "—", correct: false },
                            { text: "—", correct: false }, { text: "—", correct: false }] };
  }

  /* ====================== ГРА ====================== */

  var Quiz = {
    mode: null,        // "nag" | "frz" | "dat"
    make: null,
    queue: [],
    endless: false,
    pool: [],
    total: 0,
    index: 0,
    correct: 0,
    streak: 0,
    wrongItems: [],
    current: null,
    restart: null,
    bag: [],           // перемішана колода питань у режимі без кінця
    lastKey: null
  };

  function startQuiz(opts) {
    Quiz.mode = opts.mode;
    Quiz.make = opts.make;
    Quiz.pool = opts.pool;
    Quiz.endless = !!opts.endless;
    Quiz.bag = [];
    Quiz.lastKey = null;
    if (opts.endless) {
      Quiz.queue = [];
    } else if (opts.generated) {
      // задачі складаються на ходу, тому просто набираємо потрібну кількість
      Quiz.queue = [];
      for (var g = 0; g < (opts.limit || 10); g++) Quiz.queue.push(drawKey());
    } else {
      Quiz.queue = shuffle(opts.pool).slice(0, opts.limit || opts.pool.length);
    }
    Quiz.total = Quiz.endless ? 0 : Quiz.queue.length;
    Quiz.index = 0;
    Quiz.correct = 0;
    Quiz.streak = 0;
    Quiz.wrongItems = [];
    Quiz.restart = function () { startQuiz(opts); };

    if (!Quiz.endless && Quiz.queue.length === 0) {
      alert("Тут поки немає питань.");
      return;
    }
    go("quiz");
    nextQuestion();
  }

  // Питання тягнемо, як карти з колоди: беремо перемішаний список і здаємо
  // його до кінця, і лише потім перемішуємо наново. Доти, доки колода не
  // закінчилась, жодне питання не повториться.
  //
  // Раніше тут було просте випадкове число. Воно справедливе «в середньому»,
  // але в коротких сесіях половина питань не випадає взагалі, зате інші
  // лізуть по кілька разів — на пам'ятках культури це й помітили.
  function drawKey() {
    if (!Quiz.bag.length) {
      Quiz.bag = shuffle(Quiz.pool);
      // щоб на стику двох кіл те саме питання не випало двічі поспіль
      if (Quiz.bag.length > 1 && Quiz.bag[0] === Quiz.lastKey) {
        Quiz.bag.push(Quiz.bag.shift());
      }
    }
    Quiz.lastKey = Quiz.bag.shift();
    return Quiz.lastKey;
  }

  function nextQuestion() {
    var key;
    if (Quiz.endless) {
      key = drawKey();
    } else {
      if (Quiz.index >= Quiz.queue.length) { finishQuiz(); return; }
      key = Quiz.queue[Quiz.index];
    }
    Quiz.index++;
    Quiz.current = Quiz.make(key);
    renderQuestion();
  }

  function renderQuestion() {
    var q = Quiz.current;
    document.getElementById("quizLabel").textContent = q.label;

    var fig = document.getElementById("quizFigure");
    var img = document.getElementById("quizImage");
    if (q.image) {
      fig.hidden = false;
      fig.className = "quiz-figure is-" + (q.imageKind || "object");
      img.src = q.image;
      img.alt = q.label;
    } else {
      fig.hidden = true;
      img.removeAttribute("src");
    }

    // графік усередині питання
    var gBox = document.getElementById("quizGraph");
    gBox.innerHTML = q.svg || "";
    gBox.hidden = !q.svg;

    // формула великим шрифтом
    var texBox = document.getElementById("quizTex");
    texBox.innerHTML = q.tex ? TX.render(q.tex) : "";
    texBox.hidden = !q.tex;

    var promptEl = document.getElementById("quizPrompt");
    promptEl.innerHTML = q.prompt || "";
    promptEl.hidden = !q.prompt;
    promptEl.classList.toggle("is-long", (q.prompt || "").length > 34);

    // звичайний текст умови
    var textEl = document.getElementById("quizText");
    textEl.textContent = q.text || "";
    textEl.hidden = !q.text;

    var noteEl = document.getElementById("quizNote");
    noteEl.textContent = q.note || "";
    noteEl.style.display = q.note ? "" : "none";

    document.getElementById("quizCounter").textContent =
      Quiz.endless ? "Питання " + Quiz.index : Quiz.index + " / " + Quiz.total;
    document.getElementById("quizStreak").textContent = "🔥 " + Quiz.streak;
    document.getElementById("quizBar").style.width =
      Quiz.endless ? "100%" : Math.round((Quiz.index - 1) / Quiz.total * 100) + "%";

    document.getElementById("quizVerdict").innerHTML = "";
    document.getElementById("quizReveal").hidden = true;
    document.getElementById("quizReveal").innerHTML = "";
    document.getElementById("quizNext").hidden = true;
    preloadNext();

    var box = document.getElementById("quizOptions");
    box.className = "quiz-options" +
      (q.vowels ? " is-vowels" : "") +
      (q.optionKind === "graphs" ? " is-graphs" : "") +
      (q.optionKind === "tex" ? " is-tex" : "");
    box.innerHTML = "";
    q.options.forEach(function (opt) {
      var b = document.createElement("button");
      b.className = "opt";
      b.type = "button";
      if (opt.html) b.innerHTML = opt.html;              // готовий малюнок
      else if (opt.tex) {                                 // формула
        b.innerHTML = TX.render(opt.tex);
        b.setAttribute("data-tex-src", opt.tex);          // стане в пригоді для перевірок
      }
      else b.textContent = opt.text;
      b.addEventListener("click", function () { answer(opt, b); });
      box.appendChild(b);
    });
    fitTexIn(document.getElementById("quizBody") || screenEl("quiz"));
  }

  function answer(opt, btn) {
    var q = Quiz.current;
    var box = document.getElementById("quizOptions");
    var buttons = box.querySelectorAll(".opt");

    buttons.forEach(function (b, i) {
      b.disabled = true;
      if (q.options[i].correct) b.classList.add("is-ok");
    });
    if (!opt.correct) btn.classList.add("is-bad");

    Store.state.stats.answered++;
    if (opt.correct) {
      Quiz.correct++;
      Quiz.streak++;
      Store.state.stats.correct++;
      if (Quiz.streak > Store.state.stats.bestStreak) Store.state.stats.bestStreak = Quiz.streak;
      removeMistake(Quiz.mode, q.key);
      document.getElementById("quizVerdict").innerHTML = "<b>Правильно!</b> " + answerOf(q);
      haptic("ok");
    } else {
      Quiz.streak = 0;
      Quiz.wrongItems.push(q);
      addMistake(Quiz.mode, q.key);
      document.getElementById("quizVerdict").innerHTML = "<i>Правильна відповідь:</i> " + answerOf(q);
      haptic("bad");
    }
    document.getElementById("quizStreak").textContent = "🔥 " + Quiz.streak;
    fitTexIn(screenEl("quiz"));
    Store.save();

    var next = document.getElementById("quizNext");
    next.hidden = false;
    next.textContent = (!Quiz.endless && Quiz.index >= Quiz.total) ? "Результат" : "Далі";
    scrollToEnd();

    // Пояснення. Для персоналій воно зʼявляється з паузою — спершу імʼя,
    // і лише потім довідка про людину.
    if (q.reveal || q.revealTex) {
      var rbox = document.getElementById("quizReveal");
      var html = (q.revealTex ? '<div class="reveal-tex">' + TX.render(q.revealTex) + "</div>" : "") +
                 (q.reveal ? "<div>" + q.reveal + "</div>" : "");
      var delay = q.revealAfter || 0;
      if (delay) {
        setTimeout(function () {
          if (Quiz.current !== q) return;   // користувач уже перегорнув
          rbox.innerHTML = html;
          rbox.hidden = false;
          fitTexIn(screenEl("quiz"));
          scrollToEnd();
        }, delay);
      } else {
        rbox.innerHTML = html;
        rbox.hidden = false;
        fitTexIn(screenEl("quiz"));
      }
    }
  }

  /* Деякі формули (тригонометрія, сума косинусів) довші за ширину екрана.
     Замість бічної прокрутки просто трохи зменшуємо такий запис — так він
     лишається в один рядок і видно його весь. */
  var FIT_SELECTOR = ".quiz-tex, .quiz-options .opt, .list-tex, .reveal-tex, .verdict";

  function fitOne(host) {
    var tx = host.querySelector(".tx");
    if (!tx) return;
    tx.style.fontSize = "";
    var cs = getComputedStyle(host);
    var avail = host.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) - 2;
    var w = tx.getBoundingClientRect().width;
    if (!avail || !w || w <= avail) return;
    var cur = parseFloat(getComputedStyle(tx).fontSize);
    var size = Math.max(11, cur * (avail / w));
    tx.style.fontSize = size.toFixed(1) + "px";
  }

  function fitTexIn(root) {
    if (!root) return;
    root.querySelectorAll(FIT_SELECTOR).forEach(fitOne);
  }

  function answerOf(q) {
    if (q.answerHtml) return q.answerHtml;
    if (q.answerTex) return TX.render(q.answerTex);
    return "";
  }

  // Короткий заголовок питання — для списку помилок у кінці раунду
  function titleOf(q) {
    if (q.prompt) return q.prompt;
    if (q.tex) return TX.render(q.tex);
    if (q.text) return esc(q.text);
    return q.label ? esc(q.label) : "";
  }

  function scrollToEnd() {
    try {
      document.getElementById("quizNext").scrollIntoView({ behavior: "smooth", block: "end" });
    } catch (e) {
      window.scrollTo(0, document.body.scrollHeight);
    }
  }

  function preloadNext() {
    if (Quiz.mode !== "per" && Quiz.mode !== "pam") return;
    var key = Quiz.endless
      ? Quiz.pool[Math.floor(Math.random() * Quiz.pool.length)]
      : Quiz.queue[Quiz.index];
    if (key === undefined) return;
    var list = Quiz.mode === "per" ? PERSON : PAMYATKY;
    var dir = "";
    if (!list[key]) return;
    var im = new Image();
    im.src = dir + list[key].img;
  }

  function finishQuiz() {
    var pct = Quiz.total ? Math.round(Quiz.correct / Quiz.total * 100) : 0;
    document.getElementById("resEmoji").textContent = pct === 100 ? "🏆" : pct >= 70 ? "🎉" : pct >= 40 ? "💪" : "📚";
    document.getElementById("resScore").textContent = Quiz.correct + " / " + Quiz.total;
    document.getElementById("resText").textContent =
      pct === 100 ? "Бездоганно!" :
      pct >= 70 ? "Добре, але є що підтягнути." :
      pct >= 40 ? "Половина шляху пройдена." : "Ця тема ще потребує уваги.";

    var wrongBox = document.getElementById("resWrong");
    wrongBox.innerHTML = "";
    if (Quiz.wrongItems.length) {
      var h = document.createElement("p");
      h.className = "page-sub";
      h.textContent = "Помилки цього раунду:";
      wrongBox.appendChild(h);
      Quiz.wrongItems.forEach(function (q) {
        var d = document.createElement("div");
        d.className = "list-item" + (q.image ? " list-item-img" : "");
        var head = titleOf(q);
        var tail = answerOf(q).replace(/<\/?b>/g, "");
        var body = head
          ? "<b>" + head + "</b><span>" + tail + "</span>"
          : "<span>" + tail + "</span>";
        d.innerHTML = (q.image ? '<img src="' + q.image + '" alt="">' : "") +
                      "<div>" + body + "</div>";
        wrongBox.appendChild(d);
      });
    }
    go("result");
    fitTexIn(screenEl("result"));
  }

  /* ====================== ПОМИЛКИ ====================== */

  // У графіках і практиці задачі складаються на ходу, тому запамʼятовувати
  // «цю саму задачу» немає сенсу — списку помилок у цих режимах немає.
  function addMistake(mode, key) {
    var list = Store.state.mistakes[mode];
    if (!list || typeof key !== "number") return;
    if (list.indexOf(key) < 0) list.push(key);
  }
  function removeMistake(mode, key) {
    var list = Store.state.mistakes[mode];
    if (!list || typeof key !== "number") return;
    var i = list.indexOf(key);
    if (i >= 0) list.splice(i, 1);
  }

  /* ====================== РЕНДЕР ЕКРАНІВ ====================== */

  function renderHome() {
    var s = Store.state.stats;
    var pct = s.answered ? Math.round(s.correct / s.answered * 100) : 0;
    document.getElementById("homeStats").innerHTML =
      '<div class="stat"><span class="stat-num">' + s.answered + '</span><span class="stat-lbl">відповідей</span></div>' +
      '<div class="stat"><span class="stat-num">' + pct + '%</span><span class="stat-lbl">правильних</span></div>' +
      '<div class="stat"><span class="stat-num">' + s.bestStreak + '</span><span class="stat-lbl">рекорд 🔥</span></div>';

    setText("cntNagolosy", NAGOLOSY.length + " " + plural(NAGOLOSY.length, "слово", "слова", "слів"));
    setText("cntFrazeo", FRAZEO.length + " " + plural(FRAZEO.length, "вираз", "вирази", "виразів"));
    setText("cntDaty", DATY.length + " дат · " + DATY_T.length + " тем");

    setText("cntPer",
      PERSON.length + " " + plural(PERSON.length, "постать", "постаті", "постатей"));
    setText("cntPam",
      PAMYATKY.length + " " + plural(PAMYATKY.length, "пам'ятка", "пам'ятки", "пам'яток"));

    setText("cntFml",
      FORMULY.length + " " + plural(FORMULY.length, "формула", "формули", "формул") +
      " · " + FML_T.length + " " + plural(FML_T.length, "тема", "теми", "тем"));

    setText("cntDsl",
      DSL.length + " " + plural(DSL.length, "дієслово", "дієслова", "дієслів") +
      " · " + DSL_G.length + " " + plural(DSL_G.length, "група", "групи", "груп"));

    setText("cntPhr",
      PHR.length + " " + plural(PHR.length, "вираз", "вирази", "виразів"));
    setText("cntIdi",
      IDI.length + " " + plural(IDI.length, "вираз", "вирази", "виразів"));

    setText("cntBio",
      BIO.length + " " + plural(BIO.length, "термін", "терміни", "термінів") +
      " · " + BIO_B.length + " " + plural(BIO_B.length, "блок", "блоки", "блоків"));

    setText("cntGeo",
      GEO.length + " " + plural(GEO.length, "\u043f\u043e\u0437\u0438\u0446\u0456\u044f", "\u043f\u043e\u0437\u0438\u0446\u0456\u0457", "\u043f\u043e\u0437\u0438\u0446\u0456\u0439") +
      " \u00b7 " + GEO_B.length + " " + plural(GEO_B.length, "\u0431\u043b\u043e\u043a", "\u0431\u043b\u043e\u043a\u0438", "\u0431\u043b\u043e\u043a\u0456\u0432"));

    setText("cntLit",
      LIT.length + " " + plural(LIT.length, "позиція", "позиції", "позицій") +
      " · " + LIT_B.length + " " + plural(LIT_B.length, "блок", "блоки", "блоків"));

    setText("cntFiz",
      FIZ_F.length + " " + plural(FIZ_F.length, "формула", "формули", "формул") +
      " · " + FIZ.length + " " + plural(FIZ.length, "позиція", "позиції", "позицій"));

    setText("cntHim",
      HIM.length + " " + plural(HIM.length, "позиція", "позиції", "позицій") +
      " · " + HIM_B.length + " " + plural(HIM_B.length, "блок", "блоки", "блоків"));

    setText("cntNim",
      NIM.length + " " + plural(NIM.length, "позиція", "позиції", "позицій") +
      " · " + NIM_B.length + " " + plural(NIM_B.length, "блок", "блоки", "блоків"));

    setText("cntIsp",
      ISP.length + " " + plural(ISP.length, "позиція", "позиції", "позицій") +
      " · " + ISP_B.length + " " + plural(ISP_B.length, "блок", "блоки", "блоків"));

    setText("cntFra",
      FRA.length + " " + plural(FRA.length, "позиція", "позиції", "позицій") +
      " · " + FRA_B.length + " " + plural(FRA_B.length, "блок", "блоки", "блоків"));

    setText("cntUkr",
      UKR.length + " " + plural(UKR.length, "позиція", "позиції", "позицій") +
      " · " + UKR_B.length + " " + plural(UKR_B.length, "блок", "блоки", "блоків"));

    var M = Store.state.mistakes;
    setMistakeLabel("cntNagMistakes", M.nag.length, "слово", "слова", "слів");
    setMistakeLabel("cntFrzMistakes", M.frz.length, "вираз", "вирази", "виразів");
    setMistakeLabel("cntPerMistakes", M.per.length, "постать", "постаті", "постатей");
    setMistakeLabel("cntPamMistakes", M.pam.length, "пам'ятка", "пам'ятки", "пам'яток");
    setMistakeLabel("cntFmlMistakes", (M.fml || []).length, "формула", "формули", "формул");
    setMistakeLabel("cntDslMistakes", (M.eng || []).length, "дієслово", "дієслова", "дієслів");
    setMistakeLabel("cntPhrMistakes", (M.phr || []).length, "вираз", "вирази", "виразів");
    setMistakeLabel("cntIdiMistakes", (M.idi || []).length, "вираз", "вирази", "виразів");
    setMistakeLabel("cntBioMistakes", (M.bio || []).length, "термін", "терміни", "термінів");
    setMistakeLabel("cntGeoMistakes", (M.geo || []).length, "позиція", "позиції", "позицій");
    setMistakeLabel("cntLitMistakes", (M.lit || []).length, "позиція", "позиції", "позицій");
    setMistakeLabel("cntFizMistakes", (M.fiz || []).length, "питання", "питання", "питань");
    setMistakeLabel("cntHimMistakes", (M.him || []).length, "позиція", "позиції", "позицій");
    setMistakeLabel("cntNimMistakes", (M.nim || []).length, "позиція", "позиції", "позицій");
    setMistakeLabel("cntIspMistakes", (M.isp || []).length, "позиція", "позиції", "позицій");
    setMistakeLabel("cntFraMistakes", (M.fra || []).length, "позиція", "позиції", "позицій");
    setMistakeLabel("cntUkrMistakes", (M.ukr || []).length, "позиція", "позиції", "позицій");
  }

  // Telegram тримає index.html у кеші довго, тому новий app.js може
  // зустрітися зі старою сторінкою, де ще немає потрібного елемента.
  // Раніше це валило весь застосунок — білий екран замість тренажера.
  // Тепер відсутній елемент просто не заповнюється.
  function setText(id, value) {
    var el = document.getElementById(id);
    if (el) el.textContent = value;
  }

  function onInput(id, fn) {
    var el = document.getElementById(id);
    if (el) el.addEventListener("input", fn);
  }

  function setMistakeLabel(id, n, one, few, many) {
    var el = document.getElementById(id);
    if (!el) return;
    el.textContent = n ? n + " " + plural(n, one, few, many) + " чекає" : "Поки помилок немає";
  }

  function renderLetters() {
    var counts = {};
    NAGOLOSY.forEach(function (it, i) {
      var L = it.w.charAt(0).toUpperCase();
      (counts[L] = counts[L] || []).push(i);
    });
    var grid = document.getElementById("lettersGrid");
    grid.innerHTML = "";
    Object.keys(counts).sort(function (a, b) { return a.localeCompare(b, "uk"); }).forEach(function (L) {
      var b = document.createElement("button");
      b.className = "letter";
      b.type = "button";
      b.innerHTML = L + "<small>" + counts[L].length + "</small>";
      b.addEventListener("click", function () {
        startQuiz({ mode: "nag", make: makeNagolosyQuestion, pool: counts[L] });
      });
      grid.appendChild(b);
    });
  }

  function renderDatyTopics() {
    var box = document.getElementById("datyTopics");
    box.innerHTML = "";

    DATY_T.forEach(function (topic) {
      var keys = [];
      DATY.forEach(function (it, i) { if (it.topic === topic.id) keys.push(i); });
      var b = document.createElement("button");
      b.className = "tile";
      b.type = "button";
      b.innerHTML =
        '<span class="tile-icon">📜</span><span class="tile-text">' +
        '<span class="tile-title">' + esc(topic.title) + '</span>' +
        '<span class="tile-sub">' + keys.length + " " + plural(keys.length, "дата", "дати", "дат") + '</span></span>';
      b.addEventListener("click", function () {
        startQuiz({ mode: "dat", make: makeDatyQuestion, pool: keys });
      });
      box.appendChild(b);
    });

    var all = document.createElement("button");
    all.className = "tile";
    all.type = "button";
    all.innerHTML =
      '<span class="tile-icon">🎲</span><span class="tile-text">' +
      '<span class="tile-title">Усі підряд</span>' +
      '<span class="tile-sub">Випадкові дати з усіх тем</span></span>';
    all.addEventListener("click", function () {
      startQuiz({
        mode: "dat", make: makeDatyQuestion,
        pool: DATY.map(function (_, i) { return i; }), endless: true
      });
    });
    box.appendChild(all);

    var mistakes = document.createElement("button");
    mistakes.className = "tile";
    mistakes.type = "button";
    mistakes.innerHTML =
      '<span class="tile-icon">🔁</span><span class="tile-text">' +
      '<span class="tile-title">Робота над помилками</span>' +
      '<span class="tile-sub">' + (Store.state.mistakes.dat.length || "Поки помилок немає") + '</span></span>';
    mistakes.addEventListener("click", function () {
      if (!Store.state.mistakes.dat.length) { alert("Помилок поки немає — спершу пройди тему."); return; }
      startQuiz({ mode: "dat", make: makeDatyQuestion, pool: Store.state.mistakes.dat.slice() });
    });
    box.appendChild(mistakes);
  }

  function renderFrzList(filter) {
    var box = document.getElementById("frzList");
    var q = (filter || "").trim().toLowerCase();
    box.innerHTML = "";
    FRAZEO.filter(function (it) {
      return !q || it.p.toLowerCase().indexOf(q) >= 0 || it.m.toLowerCase().indexOf(q) >= 0;
    }).slice(0, 400).forEach(function (it) {
      var d = document.createElement("div");
      d.className = "list-item";
      d.innerHTML = "<b>" + esc(it.p) + "</b><span>" + esc(it.m) + "</span>";
      box.appendChild(d);
    });
  }

  function renderPerList(filter) {
    var box = document.getElementById("perList");
    var q = (filter || "").trim().toLowerCase();
    box.innerHTML = "";
    PERSON.filter(function (it) {
      return !q || it.name.toLowerCase().indexOf(q) >= 0 || it.desc.toLowerCase().indexOf(q) >= 0;
    }).forEach(function (it) {
      var d = document.createElement("div");
      d.className = "list-item list-item-img";
      d.innerHTML =
        '<img loading="lazy" src="' + it.img + '" alt="">' +
        "<div><b>" + esc(it.name) + "</b><span>" +
        (it.years ? esc(it.years) + " · " : "") + esc(it.desc) + "</span></div>";
      box.appendChild(d);
    });
  }

  function renderPamList(filter) {
    var box = document.getElementById("pamList");
    var q = (filter || "").trim().toLowerCase();
    box.innerHTML = "";
    PAMYATKY.filter(function (it) {
      return !q || it.name.toLowerCase().indexOf(q) >= 0;
    }).forEach(function (it) {
      var d = document.createElement("div");
      d.className = "list-item list-item-img";
      d.innerHTML =
        '<img loading="lazy" src="' + it.img + '" alt="">' +
        "<div><b>" + esc(it.name) + "</b>" +
        (it.note ? "<span>" + esc(it.note) + "</span>" : "") + "</div>";
      box.appendChild(d);
    });
  }

  function renderFmlTopics() {
    var box = document.getElementById("fmlTopics");
    box.innerHTML = "";
    FML_T.forEach(function (topic) {
      var keys = [];
      FORMULY.forEach(function (it, i) { if (it.t === topic.id) keys.push(i); });
      if (!keys.length) return;
      var b = document.createElement("button");
      b.className = "tile";
      b.type = "button";
      b.innerHTML =
        '<span class="tile-icon">' + topic.icon + '</span><span class="tile-text">' +
        '<span class="tile-title">' + esc(topic.title) + '</span>' +
        '<span class="tile-sub">' + keys.length + " " +
        plural(keys.length, "формула", "формули", "формул") + '</span></span>';
      b.addEventListener("click", function () {
        haptic("tap");
        startQuiz({ mode: "fml", make: makeFormulaQuestion, pool: keys, endless: true });
      });
      box.appendChild(b);
    });
  }

  function renderFmlList(filter) {
    var box = document.getElementById("fmlList");
    var f = (filter || "").trim().toLowerCase();
    box.innerHTML = "";
    FML_T.forEach(function (topic) {
      var items = FORMULY.filter(function (it) {
        return it.t === topic.id &&
          (!f || it.q.toLowerCase().indexOf(f) >= 0 || (it.n || "").toLowerCase().indexOf(f) >= 0);
      });
      if (!items.length) return;
      var h = document.createElement("p");
      h.className = "list-head";
      h.textContent = topic.icon + " " + topic.title;
      box.appendChild(h);
      items.forEach(function (it) {
        var d = document.createElement("div");
        d.className = "list-item";
        d.innerHTML = "<b>" + esc(it.q) + "</b>" +
          '<span class="list-tex">' + TX.render(it.f) + "</span>" +
          (it.n ? "<span>" + esc(it.n) + "</span>" : "");
        box.appendChild(d);
      });
    });
    if (!box.children.length) {
      box.innerHTML = '<p class="page-sub">Нічого не знайшлося.</p>';
    }
    fitTexIn(box);
  }

  function renderPrcTopics() {
    var box = document.getElementById("prcTopics");
    box.innerHTML = "";
    if (!PRACTICE) return;

    PRACTICE.topics.forEach(function (topic) {
      var b = document.createElement("button");
      b.className = "tile";
      b.type = "button";
      b.innerHTML =
        '<span class="tile-icon">' + topic.icon + '</span><span class="tile-text">' +
        '<span class="tile-title">' + esc(topic.title) + '</span>' +
        '<span class="tile-sub">Задачі без кінця</span></span>';
      b.addEventListener("click", function () {
        haptic("tap");
        startQuiz({ mode: "prc", make: makePracticeQuestion, pool: [topic.id], endless: true });
      });
      box.appendChild(b);
    });

    var ids = PRACTICE.topics.map(function (t) { return t.id; });

    var all = document.createElement("button");
    all.className = "tile";
    all.type = "button";
    all.innerHTML =
      '<span class="tile-icon">🎲</span><span class="tile-text">' +
      '<span class="tile-title">Усе підряд</span>' +
      '<span class="tile-sub">Задачі з усіх тем</span></span>';
    all.addEventListener("click", function () {
      haptic("tap");
      startQuiz({ mode: "prc", make: makePracticeQuestion, pool: ["all"], endless: true });
    });
    box.appendChild(all);

    var round = document.createElement("button");
    round.className = "tile";
    round.type = "button";
    round.innerHTML =
      '<span class="tile-icon">⏱️</span><span class="tile-text">' +
      '<span class="tile-title">Раунд на 10 задач</span>' +
      '<span class="tile-sub">Із результатом у кінці</span></span>';
    round.addEventListener("click", function () {
      haptic("tap");
      startQuiz({ mode: "prc", make: makePracticeQuestion, pool: ids, generated: true, limit: 10 });
    });
    box.appendChild(round);
  }

  function renderDslGroups() {
    var box = document.getElementById("dslGroups");
    box.innerHTML = "";
    DSL_G.forEach(function (g) {
      var keys = [];
      DSL.forEach(function (it, i) { if (it.g === g.id) keys.push(i); });
      if (!keys.length) return;
      var b = document.createElement("button");
      b.className = "tile";
      b.type = "button";
      b.innerHTML =
        '<span class="tile-icon">' + g.icon + '</span><span class="tile-text">' +
        '<span class="tile-title">' + esc(g.title) + '</span>' +
        '<span class="tile-sub">' + esc(g.id) + " · " + keys.length + " " +
        plural(keys.length, "дієслово", "дієслова", "дієслів") + '</span></span>';
      b.addEventListener("click", function () {
        haptic("tap");
        startQuiz({ mode: "eng", make: makeDslQuestion, pool: keys, endless: true });
      });
      box.appendChild(b);
    });
  }

  function renderBioBlocks() {
    var box = document.getElementById("bioBlocks");
    if (!box) return;
    box.innerHTML = "";

    BIO_B.forEach(function (bl) {
      var keys = [];
      BIO.forEach(function (x, i) { if (x.b === bl.id) keys.push(i); });
      if (!keys.length) return;

      var b = document.createElement("button");
      b.className = "tile";
      b.type = "button";
      b.innerHTML =
        '<span class="tile-icon">' + bl.icon + '</span><span class="tile-text">' +
        '<span class="tile-title">' + esc(bl.title) + '</span>' +
        '<span class="tile-sub">' + esc(bl.sub) + " · " + keys.length + '</span></span>';
      b.addEventListener("click", function () {
        haptic("tap");
        startQuiz({ mode: "bio", make: makeBioQuestion, pool: keys, endless: true });
      });
      box.appendChild(b);
    });
  }

  function renderBioList(filter) {
    var box = document.getElementById("bioList");
    if (!box) return;
    var f = (filter || "").trim().toLowerCase();
    box.innerHTML = "";

    BIO_B.forEach(function (bl) {
      var items = BIO.filter(function (x) {
        if (x.b !== bl.id) return false;
        if (!f) return true;
        return (x.n + " " + x.f).toLowerCase().indexOf(f) >= 0;
      });
      if (!items.length) return;

      var h = document.createElement("p");
      h.className = "list-head";
      h.textContent = bl.icon + " " + bl.title;
      box.appendChild(h);

      items.forEach(function (it) {
        var extra = [];
        if (it.z) extra.push(it.z);
        if (it.m) extra.push(BIO_MEM[it.m]);
        if (it.w) extra.push(it.w);
        if (it.g && it.b === "bil") extra.push(it.g + " функція");
        if (it.r) extra.push(it.r);
        if (it.d) extra.push(it.d);
        if (it.nad) extra.push("надлишок: " + it.nad);
        if (it.nes) extra.push("нестача: " + it.nes);
        if (it.h) extra.push("нестача: " + it.h);
        if (it.o) extra.push(it.o.join(", "));
        if (it.t) extra.push(it.t);

        var el = document.createElement("div");
        el.className = "list-item";
        el.innerHTML = "<b>" + esc(it.n) + "</b><span>" + esc(it.f) + "</span>" +
          (extra.length ? '<span class="dsl-note">' + esc(extra.join(" · ")) + "</span>" : "");
        box.appendChild(el);
      });
    });

    if (!box.children.length) box.innerHTML = '<p class="page-sub">Нічого не знайшлося.</p>';
  }

  function renderGeoBlocks() {
    renderSetBlocks(SET_GEO, "geoBlocks", "geo", makeGeoQuestion);
  }

  function renderGeoList(filter) { renderSetList(SET_GEO, "geoList", filter); }

  function renderLitBlocks() {
    renderSetBlocks(SET_LIT, "litBlocks", "lit", makeLitQuestion);
  }

  function renderLitList(filter) { renderSetList(SET_LIT, "litList", filter); }

  function renderFizBlocks() {
    renderSetBlocks(SET_FIZ, "fizBlocks", "fiz", makeFizQuestion);
  }

  function renderFizList(filter) { renderSetList(SET_FIZ, "fizList", filter); }

  function renderHimBlocks() {
    renderSetBlocks(SET_HIM, "himBlocks", "him", makeHimQuestion);
  }

  function renderHimList(filter) { renderSetList(SET_HIM, "himList", filter); }

  function renderNimBlocks() {
    renderSetBlocks(SET_NIM, "nimBlocks", "nim", makeNimQuestion);
  }

  function renderNimList(filter) { renderSetList(SET_NIM, "nimList", filter); }

  function renderIspBlocks() {
    renderSetBlocks(SET_ISP, "ispBlocks", "isp", makeIspQuestion);
  }

  function renderIspList(filter) { renderSetList(SET_ISP, "ispList", filter); }

  function renderFraBlocks() {
    renderSetBlocks(SET_FRA, "fraBlocks", "fra", makeFraQuestion);
  }

  function renderFraList(filter) { renderSetList(SET_FRA, "fraList", filter); }

  function renderUkrBlocks() {
    renderSetBlocks(SET_UKR, "ukrBlocks", "ukr", makeUkrQuestion);
  }

  function renderUkrList(filter) { renderSetList(SET_UKR, "ukrList", filter); }

  // Граматика німецької та іспанської влаштована однаково: теми, «усе
  // підряд» і раунд на 10 питань. Тому малює їх одна функція.
  function renderLangGram(gram, boxId, mode, make) {
    if (!gram) return;
    renderTopicTiles(boxId, gram.topics, null,
      function () { return "Завдання без кінця"; },
      function (t) {
        startQuiz({ mode: mode, make: make, pool: [t.id],
                    generated: true, endless: true });
      });
    var box = document.getElementById(boxId);
    if (!box) return;
    var ids = gram.topics.map(function (t) { return t.id; });

    var all = document.createElement("button");
    all.className = "tile";
    all.type = "button";
    all.innerHTML =
      '<span class="tile-icon">\uD83C\uDFB2</span><span class="tile-text">' +
      '<span class="tile-title">Усе підряд</span>' +
      '<span class="tile-sub">Завдання з усіх тем</span></span>';
    all.addEventListener("click", function () {
      haptic("tap");
      startQuiz({ mode: mode, make: make, pool: ["all"], generated: true, endless: true });
    });
    box.appendChild(all);

    var round = document.createElement("button");
    round.className = "tile";
    round.type = "button";
    round.innerHTML =
      '<span class="tile-icon">\u23F1\uFE0F</span><span class="tile-text">' +
      '<span class="tile-title">Раунд на 10 питань</span>' +
      '<span class="tile-sub">Із результатом у кінці</span></span>';
    round.addEventListener("click", function () {
      haptic("tap");
      startQuiz({ mode: mode, make: make, pool: ids, generated: true, limit: 10 });
    });
    box.appendChild(round);
  }

  function renderIspGramTopics() {
    renderLangGram(ISP_G, "ispGramTopics", "isp", makeIspGramQuestion);
  }

  function renderFraGramTopics() {
    renderLangGram(FRA_G, "fraGramTopics", "fra", makeFraGramQuestion);
  }

  function renderUkrGramTopics() {
    renderLangGram(UKR_G, "ukrGramTopics", "ukr", makeUkrGramQuestion);
  }

  function renderNimGramTopics() {
    renderLangGram(NIM_G, "nimGramTopics", "nim", makeNimGramQuestion);
  }


  function renderHimZadTopics() {
    if (!HIM_Z) return;
    renderTopicTiles("himZadTopics", HIM_Z.topics, null,
      function () { return "Задачі без кінця"; },
      function (t) {
        startQuiz({ mode: "him", make: makeHimZadQuestion, pool: [t.id],
                    generated: true, endless: true });
      });
    var box = document.getElementById("himZadTopics");
    if (!box) return;
    var all = document.createElement("button");
    all.className = "tile";
    all.type = "button";
    all.innerHTML =
      '<span class="tile-icon">\uD83C\uDFB2</span><span class="tile-text">' +
      '<span class="tile-title">Усе підряд</span>' +
      '<span class="tile-sub">Задачі з усіх тем</span></span>';
    all.addEventListener("click", function () {
      haptic("tap");
      startQuiz({ mode: "him", make: makeHimZadQuestion, pool: ["all"],
                  generated: true, endless: true });
    });
    box.appendChild(all);
  }

  // теми формул і теми задач малюються однаково для будь-якого предмета
  function renderTopicTiles(boxId, temy, countOf, subOf, onPick) {
    var box = document.getElementById(boxId);
    if (!box) return;
    box.innerHTML = "";
    temy.forEach(function (t) {
      var n = countOf ? countOf(t) : 0;
      if (countOf && !n) return;
      var b = document.createElement("button");
      b.className = "tile";
      b.type = "button";
      b.innerHTML =
        '<span class="tile-icon">' + t.icon + '</span><span class="tile-text">' +
        '<span class="tile-title">' + esc(t.title) + '</span>' +
        '<span class="tile-sub">' + esc(subOf(t, n)) + '</span></span>';
      b.addEventListener("click", function () { haptic("tap"); onPick(t); });
      box.appendChild(b);
    });
  }

  function renderFizFmlTopics() {
    renderTopicTiles("fizFmlTopics", FIZ_FT,
      function (t) {
        var n = 0;
        FIZ_F.forEach(function (it) { if (it.t === t.id) n++; });
        return n;
      },
      function (t, n) { return n + " " + plural(n, "формула", "формули", "формул"); },
      function (t) {
        var keys = [];
        FIZ_F.forEach(function (it, i) { if (it.t === t.id) keys.push(i); });
        startQuiz({ mode: "fiz", make: makeFizFmlQuestion, pool: keys, endless: true });
      });
  }

  function renderFizZadTopics() {
    if (!FIZ_Z) return;
    renderTopicTiles("fizZadTopics", FIZ_Z.topics, null,
      function () { return "Задачі без кінця"; },
      function (t) {
        startQuiz({ mode: "fiz", make: makeFizZadQuestion, pool: [t.id],
                    generated: true, endless: true });
      });
    var box = document.getElementById("fizZadTopics");
    if (!box) return;
    var all = document.createElement("button");
    all.className = "tile";
    all.type = "button";
    all.innerHTML =
      '<span class="tile-icon">\uD83C\uDFB2</span><span class="tile-text">' +
      '<span class="tile-title">Усе підряд</span>' +
      '<span class="tile-sub">Задачі з усіх тем</span></span>';
    all.addEventListener("click", function () {
      haptic("tap");
      startQuiz({ mode: "fiz", make: makeFizZadQuestion, pool: ["all"],
                  generated: true, endless: true });
    });
    box.appendChild(all);
  }

  function renderGeoZadTopics() {
    var box = document.getElementById("geoZadTopics");
    if (!box) return;
    box.innerHTML = "";
    if (!GEO_Z) return;

    GEO_Z.topics.forEach(function (t) {
      var b = document.createElement("button");
      b.className = "tile";
      b.type = "button";
      b.innerHTML =
        '<span class="tile-icon">' + t.icon + '</span><span class="tile-text">' +
        '<span class="tile-title">' + esc(t.title) + '</span>' +
        '<span class="tile-sub">Задачі без кінця</span></span>';
      b.addEventListener("click", function () {
        haptic("tap");
        startQuiz({ mode: "geo", make: makeGeoZadQuestion, pool: [t.id],
                    generated: true, endless: true });
      });
      box.appendChild(b);
    });

    var all = document.createElement("button");
    all.className = "tile";
    all.type = "button";
    all.innerHTML =
      '<span class="tile-icon">\uD83C\uDFB2</span><span class="tile-text">' +
      '<span class="tile-title">Усе підряд</span>' +
      '<span class="tile-sub">Задачі з усіх тем</span></span>';
    all.addEventListener("click", function () {
      haptic("tap");
      startQuiz({ mode: "geo", make: makeGeoZadQuestion, pool: ["all"],
                  generated: true, endless: true });
    });
    box.appendChild(all);
  }

  function renderDslList(filter) {
    var box = document.getElementById("dslList");
    var f = (filter || "").trim().toLowerCase();
    box.innerHTML = "";
    DSL_G.forEach(function (g) {
      var items = DSL.filter(function (it) {
        return it.g === g.id && (!f ||
          it.v.toLowerCase().indexOf(f) >= 0 ||
          it.p.toLowerCase().indexOf(f) >= 0 ||
          it.pp.toLowerCase().indexOf(f) >= 0 ||
          it.t.toLowerCase().indexOf(f) >= 0);
      });
      if (!items.length) return;
      var h = document.createElement("p");
      h.className = "list-head";
      h.textContent = g.icon + " " + g.title;
      box.appendChild(h);
      items.forEach(function (it) {
        var d = document.createElement("div");
        d.className = "list-item";
        d.innerHTML =
          '<b class="dsl-forms">' + esc(it.v) + " · " + esc(it.p) + " · " + esc(it.pp) + "</b>" +
          "<span>" + esc(it.t) + "</span>" +
          (it.n ? '<span class="dsl-note">' + esc(it.n) + "</span>" : "");
        box.appendChild(d);
      });
    });
    if (!box.children.length) {
      box.innerHTML = '<p class="page-sub">Нічого не знайшлося.</p>';
    }
  }

  function renderPhrList(filter) {
    var box = document.getElementById("phrList");
    var f = (filter || "").trim().toLowerCase();
    box.innerHTML = "";
    var byVerb = {}, order = [];
    PHR.forEach(function (it) {
      if (f && (it.v + " " + it.p).toLowerCase().indexOf(f) < 0 &&
          it.m.toLowerCase().indexOf(f) < 0) return;
      if (!byVerb[it.v]) { byVerb[it.v] = []; order.push(it.v); }
      byVerb[it.v].push(it);
    });
    order.forEach(function (v) {
      var h = document.createElement("p");
      h.className = "list-head";
      h.textContent = v;
      box.appendChild(h);
      byVerb[v].forEach(function (it) {
        var d = document.createElement("div");
        d.className = "list-item";
        d.innerHTML = "<b>" + esc(it.v + " " + it.p) + "</b><span>" + esc(it.m) + "</span>" +
          '<span class="dsl-note">' + esc(it.s.replace("___", it.p)) + "</span>";
        box.appendChild(d);
      });
    });
    if (!box.children.length) box.innerHTML = '<p class="page-sub">Нічого не знайшлося.</p>';
  }

  function renderIdiList(filter) {
    var box = document.getElementById("idiList");
    var f = (filter || "").trim().toLowerCase();
    box.innerHTML = "";
    IDI.filter(function (it) {
      return !f || it.e.toLowerCase().indexOf(f) >= 0 || it.m.toLowerCase().indexOf(f) >= 0;
    }).forEach(function (it) {
      var d = document.createElement("div");
      d.className = "list-item";
      d.innerHTML = "<b>" + esc(it.e) + "</b><span>" + esc(it.m) + "</span>";
      box.appendChild(d);
    });
    if (!box.children.length) box.innerHTML = '<p class="page-sub">Нічого не знайшлося.</p>';
  }

  function renderGramTopics() {
    var box = document.getElementById("gramTopics");
    box.innerHTML = "";
    if (!GRAM) return;

    GRAM.topics.forEach(function (t) {
      var b = document.createElement("button");
      b.className = "tile";
      b.type = "button";
      b.innerHTML =
        '<span class="tile-icon">' + t.icon + '</span><span class="tile-text">' +
        '<span class="tile-title">' + esc(t.title) + '</span>' +
        '<span class="tile-sub">Завдання без кінця</span></span>';
      b.addEventListener("click", function () {
        haptic("tap");
        startQuiz({ mode: "gram", make: makeGramQuestion, pool: [t.id], endless: true });
      });
      box.appendChild(b);
    });

    var ids = GRAM.topics.map(function (t) { return t.id; });

    var all = document.createElement("button");
    all.className = "tile";
    all.type = "button";
    all.innerHTML =
      '<span class="tile-icon">🎲</span><span class="tile-text">' +
      '<span class="tile-title">Усе підряд</span>' +
      '<span class="tile-sub">Завдання з усіх тем</span></span>';
    all.addEventListener("click", function () {
      haptic("tap");
      startQuiz({ mode: "gram", make: makeGramQuestion, pool: ["all"], endless: true });
    });
    box.appendChild(all);

    var round = document.createElement("button");
    round.className = "tile";
    round.type = "button";
    round.innerHTML =
      '<span class="tile-icon">⏱️</span><span class="tile-text">' +
      '<span class="tile-title">Раунд на 10 питань</span>' +
      '<span class="tile-sub">Із результатом у кінці</span></span>';
    round.addEventListener("click", function () {
      haptic("tap");
      startQuiz({ mode: "gram", make: makeGramQuestion, pool: ids, generated: true, limit: 10 });
    });
    box.appendChild(round);
  }

  /* ---------- власне колесо кольорів ---------- */
  // Системне вікно вибору кольору (input type=color) на різних телефонах
  // виглядає по-різному, а подекуди й зовсім не відкривається. Тому колесо
  // намальоване вручну — воно однакове скрізь.

  function hexToHsl(hex) {
    var c = hexToRgb(hex);
    var r = c.r / 255, g = c.g / 255, b = c.b / 255;
    var max = Math.max(r, g, b), min = Math.min(r, g, b);
    var l = (max + min) / 2, h = 0, s = 0;
    if (max !== min) {
      var d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
      else if (max === g) h = (b - r) / d + 2;
      else h = (r - g) / d + 4;
      h *= 60;
    }
    return { h: h, s: s, l: l };
  }

  function hslToHex(h, s, l) {
    h = ((h % 360) + 360) % 360;
    var c = (1 - Math.abs(2 * l - 1)) * s;
    var x = c * (1 - Math.abs(((h / 60) % 2) - 1));
    var m = l - c / 2;
    var rgb = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x]
            : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x];
    return "#" + rgb.map(function (v) {
      return ("0" + Math.round((v + m) * 255).toString(16)).slice(-2);
    }).join("");
  }

  function currentColor(target) {
    var t = Store.state.theme;
    return target === "bg" ? (t.bg || defaultBg()) : (t.accent || defaultAccent());
  }

  // Легке оновлення — тільки те, що має мінятися під пальцем.
  // Палітру заготовок при перетягуванні не чіпаємо: її перемальовування
  // на кожен рух і було причиною гальмування.
  function paintPicker(target) {
    var hex = currentColor(target);
    var hsl = hexToHsl(hex);

    var dot = document.getElementById(target === "bg" ? "bgDot" : "accentDot");
    if (dot) dot.style.background = hex;

    var wheel = document.querySelector('[data-wheel="' + target + '"]');
    if (wheel) {
      var theta = (hsl.h - 90) * Math.PI / 180;
      var marker = wheel.querySelector(".wheel-dot");
      marker.style.left = (50 + hsl.s * 50 * Math.cos(theta)) + "%";
      marker.style.top = (50 + hsl.s * 50 * Math.sin(theta)) + "%";
      marker.style.background = hex;

      // колесо тьмяніє або світлішає разом із повзунком яскравості
      var veil = hsl.l < 0.5
        ? "rgba(0,0,0," + ((0.5 - hsl.l) * 1.7).toFixed(2) + ")"
        : "rgba(255,255,255," + ((hsl.l - 0.5) * 1.7).toFixed(2) + ")";
      wheel.style.setProperty("--wheel-veil", veil);
    }
    return hsl;
  }

  // Повне оновлення — при відкритті панелі та після завершення вибору
  function syncPicker(target) {
    var hsl = paintPicker(target);

    var slider = document.querySelector('[data-light="' + target + '"]');
    if (slider && document.activeElement !== slider) {
      slider.value = Math.round(hsl.l * 100);
    }

    fillSwatches(target === "bg" ? "bgSwatches" : "accentSwatches",
      target === "bg" ? BG_PRESETS : ACCENT_PRESETS, currentColor(target), function (c) {
        setColor(target, c);
      });
  }

  function setColor(target, hex, light) {
    Store.state.theme[target] = hex;
    Theme.apply();
    if (light) paintPicker(target); else syncPicker(target);
    clearTimeout(setColor.timer);
    setColor.timer = setTimeout(function () { Store.save(); }, 500);
  }

  function bindWheels() {
    document.querySelectorAll("[data-wheel]").forEach(function (wheel) {
      var target = wheel.dataset.wheel;
      var active = false;
      var queued = null;
      var frame = null;

      // Події пальця приходять частіше, ніж екран устигає перемалюватися.
      // Тому запамʼятовуємо останню точку й обробляємо раз на кадр.
      function paint() {
        frame = null;
        if (!queued) return;
        var rect = wheel.getBoundingClientRect();
        var dx = queued.x - (rect.left + rect.width / 2);
        var dy = queued.y - (rect.top + rect.height / 2);
        queued = null;

        var hue = (Math.atan2(dy, dx) * 180 / Math.PI + 90 + 360) % 360;
        var sat = Math.min(1, Math.sqrt(dx * dx + dy * dy) / (rect.width / 2));

        var slider = document.querySelector('[data-light="' + target + '"]');
        var light = slider ? Number(slider.value) / 100 : hexToHsl(currentColor(target)).l;

        setColor(target, hslToHex(hue, sat, light), true);
      }

      function queue(e) {
        var p = e.touches ? e.touches[0] : e;
        queued = { x: p.clientX, y: p.clientY };
        if (!frame) frame = requestAnimationFrame(paint);
      }

      function start(e) { active = true; queue(e); e.preventDefault(); }
      function move(e) { if (active) { queue(e); e.preventDefault(); } }
      function stop() {
        if (!active) return;
        active = false;
        syncPicker(target);   // повна синхронізація вже після того, як палець відпущено
        Store.save();
      }

      wheel.addEventListener("pointerdown", start);
      wheel.addEventListener("pointermove", move);
      window.addEventListener("pointerup", stop);
      // запасний шлях для старих вебвʼю без pointer-подій
      wheel.addEventListener("touchstart", start, { passive: false });
      wheel.addEventListener("touchmove", move, { passive: false });
      window.addEventListener("touchend", stop);
    });

    document.querySelectorAll("[data-light]").forEach(function (slider) {
      var target = slider.dataset.light;
      slider.addEventListener("input", function () {
        var hsl = hexToHsl(currentColor(target));
        setColor(target, hslToHex(hsl.h, hsl.s, Number(slider.value) / 100), true);
      });
      slider.addEventListener("change", function () { syncPicker(target); Store.save(); });
    });

    document.querySelectorAll("[data-toggle]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        haptic("tap");
        var panel = document.getElementById(btn.dataset.toggle + "Panel");
        var willOpen = panel.hidden;
        document.querySelectorAll(".picker").forEach(function (p) { p.hidden = true; });
        panel.hidden = !willOpen;
        if (willOpen) syncPicker(btn.dataset.toggle);
      });
    });
  }

  function renderSettings() {
    var t = Store.state.theme;
    document.getElementById("radiusRange").value = t.radius === undefined ? 16 : t.radius;
    syncPicker("bg");
    syncPicker("accent");
    renderNagMode();
  }

  var NAG_HINTS = {
    auto: "Літери, а в словах із двома однаковими голосними («закінчити») — " +
          "ціле слово, бо однакові літери неможливо розрізнити.",
    letters: "Завжди окремі літери. У словах з однаковими голосними варіанти " +
             "будуть на вигляд однакові.",
    words: "Завжди ціле слово з виділеною голосною — так, як це виглядає в НМТ."
  };

  function renderNagMode() {
    var mode = (Store.state.opts && Store.state.opts.nagMode) || "auto";
    document.querySelectorAll("[data-nagmode]").forEach(function (b) {
      b.classList.toggle("is-on", b.dataset.nagmode === mode);
    });
    document.getElementById("nagModeHint").textContent = NAG_HINTS[mode] || "";
  }

  function fillSwatches(id, colors, current, onPick) {
    var box = document.getElementById(id);
    box.innerHTML = "";
    colors.forEach(function (c) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "swatch" + (current && current.toLowerCase() === c ? " is-on" : "");
      b.style.background = c;
      b.addEventListener("click", function () { onPick(c); });
      box.appendChild(b);
    });
  }

  /* ====================== ЗАПУСК ====================== */

  function bind() {
    document.querySelectorAll("[data-go]").forEach(function (el) {
      el.addEventListener("click", function () {
        var target = el.dataset.go;
        haptic("tap");
        if (target === "home") { goHome(); return; }
        if (target === "nag-alpha") renderLetters();
        if (target === "daty") renderDatyTopics();
        if (target === "frz-list") renderFrzList("");
        if (target === "per-list") renderPerList("");
        if (target === "pam-list") renderPamList("");
        if (target === "fml-temy") renderFmlTopics();
        if (target === "fml-list") renderFmlList("");
        if (target === "praktyka") renderPrcTopics();
        if (target === "dsl-grupy") renderDslGroups();
        if (target === "dsl-list") renderDslList("");
        if (target === "gramatyka") renderGramTopics();
        if (target === "phr-list") renderPhrList("");
        if (target === "idi-list") renderIdiList("");
      if (target === "biol") renderBioBlocks();
      if (target === "bio-list") renderBioList("");
      if (target === "geogr") renderGeoBlocks();
      if (target === "geo-zad") renderGeoZadTopics();
      if (target === "geo-list") renderGeoList("");
      if (target === "litera") renderLitBlocks();
      if (target === "lit-list") renderLitList("");
      if (target === "fizyka") renderFizBlocks();
      if (target === "fiz-fml") renderFizFmlTopics();
      if (target === "fiz-zad") renderFizZadTopics();
      if (target === "fiz-list") renderFizList("");
      if (target === "himiya") renderHimBlocks();
      if (target === "him-zad") renderHimZadTopics();
      if (target === "him-list") renderHimList("");
      if (target === "nimetska") renderNimBlocks();
      if (target === "nim-gram") renderNimGramTopics();
      if (target === "nim-list") renderNimList("");
      if (target === "ispanska") renderIspBlocks();
      if (target === "isp-gram") renderIspGramTopics();
      if (target === "isp-list") renderIspList("");
      if (target === "francuzka") renderFraBlocks();
      if (target === "fra-gram") renderFraGramTopics();
      if (target === "fra-list") renderFraList("");
      if (target === "ukr-lex") renderUkrBlocks();
      if (target === "ukr-gram") renderUkrGramTopics();
      if (target === "ukr-list") renderUkrList("");
        if (target === "settings") renderSettings();
        go(target);
      });
    });

    document.querySelectorAll("[data-quiz]").forEach(function (el) {
      el.addEventListener("click", function () {
        haptic("tap");
        var all = function (arr) { return arr.map(function (_, i) { return i; }); };
        switch (el.dataset.quiz) {
          case "nag-random":
            startQuiz({ mode: "nag", make: makeNagolosyQuestion, pool: all(NAGOLOSY), endless: true }); break;
          case "nag-round":
            startQuiz({ mode: "nag", make: makeNagolosyQuestion, pool: all(NAGOLOSY), limit: 10 }); break;
          case "nag-mistakes":
            if (!Store.state.mistakes.nag.length) { alert("Помилок поки немає — спершу потренуйся."); return; }
            startQuiz({ mode: "nag", make: makeNagolosyQuestion, pool: Store.state.mistakes.nag.slice() }); break;
          case "frz-random":
            startQuiz({ mode: "frz", make: makeFrazeoQuestion, pool: all(FRAZEO), endless: true }); break;
          case "frz-round":
            startQuiz({ mode: "frz", make: makeFrazeoQuestion, pool: all(FRAZEO), limit: 10 }); break;
          case "frz-mistakes":
            if (!Store.state.mistakes.frz.length) { alert("Помилок поки немає — спершу потренуйся."); return; }
            startQuiz({ mode: "frz", make: makeFrazeoQuestion, pool: Store.state.mistakes.frz.slice() }); break;
          case "per-random":
            startQuiz({ mode: "per", make: makePersonQuestion, pool: all(PERSON), endless: true }); break;
          case "per-round":
            startQuiz({ mode: "per", make: makePersonQuestion, pool: all(PERSON), limit: 10 }); break;
          case "per-mistakes":
            if (!Store.state.mistakes.per.length) { alert("Помилок поки немає — спершу потренуйся."); return; }
            startQuiz({ mode: "per", make: makePersonQuestion, pool: Store.state.mistakes.per.slice() }); break;
          case "pam-random":
            startQuiz({ mode: "pam", make: makePamyatkaQuestion, pool: all(PAMYATKY), endless: true }); break;
          case "pam-round":
            startQuiz({ mode: "pam", make: makePamyatkaQuestion, pool: all(PAMYATKY), limit: 10 }); break;
          case "pam-mistakes":
            if (!Store.state.mistakes.pam.length) { alert("Помилок поки немає — спершу потренуйся."); return; }
            startQuiz({ mode: "pam", make: makePamyatkaQuestion, pool: Store.state.mistakes.pam.slice() }); break;

          case "fml-random":
            startQuiz({ mode: "fml", make: makeFormulaQuestion, pool: all(FORMULY), endless: true }); break;
          case "fml-round":
            startQuiz({ mode: "fml", make: makeFormulaQuestion, pool: all(FORMULY), limit: 10 }); break;
          case "fml-mistakes":
            if (!Store.state.mistakes.fml.length) { alert("Помилок поки немає — спершу потренуйся."); return; }
            startQuiz({ mode: "fml", make: makeFormulaQuestion, pool: Store.state.mistakes.fml.slice() }); break;

          case "gph-find-graph":
            startQuiz({ mode: "gph", make: makeGraphQuestion, pool: ["find-graph"], endless: true }); break;
          case "gph-find-formula":
            startQuiz({ mode: "gph", make: makeGraphQuestion, pool: ["find-formula"], endless: true }); break;
          case "gph-move":
            startQuiz({ mode: "gph", make: makeGraphQuestion, pool: ["move"], endless: true }); break;
          case "gph-props":
            startQuiz({ mode: "gph", make: makeGraphQuestion, pool: ["props"], endless: true }); break;
          case "dsl-random":
            startQuiz({ mode: "eng", make: makeDslQuestion, pool: all(DSL), endless: true }); break;
          case "dsl-round":
            startQuiz({ mode: "eng", make: makeDslQuestion, pool: all(DSL), limit: 10 }); break;
          case "dsl-mistakes":
            if (!Store.state.mistakes.eng.length) { alert("Помилок поки немає — спершу потренуйся."); return; }
            startQuiz({ mode: "eng", make: makeDslQuestion, pool: Store.state.mistakes.eng.slice() }); break;

          case "phr-random":
            startQuiz({ mode: "phr", make: makePhrasalQuestion, pool: all(PHR), endless: true }); break;
          case "phr-round":
            startQuiz({ mode: "phr", make: makePhrasalQuestion, pool: all(PHR), limit: 10 }); break;
          case "phr-mistakes":
            if (!Store.state.mistakes.phr.length) { alert("Помилок поки немає — спершу потренуйся."); return; }
            startQuiz({ mode: "phr", make: makePhrasalQuestion, pool: Store.state.mistakes.phr.slice() }); break;
          case "idi-random":
            startQuiz({ mode: "idi", make: makeIdiomQuestion, pool: all(IDI), endless: true }); break;
          case "idi-round":
            startQuiz({ mode: "idi", make: makeIdiomQuestion, pool: all(IDI), limit: 10 }); break;
          case "idi-mistakes":
            if (!Store.state.mistakes.idi.length) { alert("Помилок поки немає — спершу потренуйся."); return; }
            startQuiz({ mode: "idi", make: makeIdiomQuestion, pool: Store.state.mistakes.idi.slice() }); break;

          case "bio-random":
            startQuiz({ mode: "bio", make: makeBioQuestion, pool: all(BIO), endless: true }); break;
          case "bio-round":
            startQuiz({ mode: "bio", make: makeBioQuestion, pool: all(BIO), limit: 10 }); break;
          case "bio-mistakes":
            if (!(Store.state.mistakes.bio || []).length) { alert("Помилок поки немає — спершу потренуйся."); return; }
            startQuiz({ mode: "bio", make: makeBioQuestion, pool: Store.state.mistakes.bio.slice() }); break;

          case "geo-random":
            startQuiz({ mode: "geo", make: makeGeoQuestion, pool: all(GEO), endless: true }); break;
          case "geo-round":
            startQuiz({ mode: "geo", make: makeGeoQuestion, pool: all(GEO), limit: 10 }); break;
          case "geo-mistakes":
            if (!(Store.state.mistakes.geo || []).length) { alert("Помилок поки немає — спершу потренуйся."); return; }
            startQuiz({ mode: "geo", make: makeGeoQuestion, pool: Store.state.mistakes.geo.slice() }); break;

          case "lit-random":
            startQuiz({ mode: "lit", make: makeLitQuestion, pool: all(LIT), endless: true }); break;
          case "lit-round":
            startQuiz({ mode: "lit", make: makeLitQuestion, pool: all(LIT), limit: 10 }); break;
          case "lit-mistakes":
            if (!(Store.state.mistakes.lit || []).length) { alert("Помилок поки немає — спершу потренуйся."); return; }
            startQuiz({ mode: "lit", make: makeLitQuestion, pool: Store.state.mistakes.lit.slice() }); break;

          case "fiz-random":
            startQuiz({ mode: "fiz", make: makeFizQuestion, pool: all(FIZ), endless: true }); break;
          case "fiz-fml-all":
            startQuiz({ mode: "fiz", make: makeFizFmlQuestion, pool: all(FIZ_F), endless: true }); break;
          case "fiz-round":
            startQuiz({ mode: "fiz", make: makeFizFmlQuestion, pool: all(FIZ_F), limit: 10 }); break;
          case "fiz-mistakes":
            if (!(Store.state.mistakes.fiz || []).length) { alert("Помилок поки немає — спершу потренуйся."); return; }
            startQuiz({ mode: "fiz", make: makeFizFmlQuestion, pool: Store.state.mistakes.fiz.slice() }); break;

          case "him-random":
            startQuiz({ mode: "him", make: makeHimQuestion, pool: all(HIM), endless: true }); break;
          case "him-round":
            startQuiz({ mode: "him", make: makeHimQuestion, pool: all(HIM), limit: 10 }); break;
          case "him-mistakes":
            if (!(Store.state.mistakes.him || []).length) { alert("Помилок поки немає — спершу потренуйся."); return; }
            startQuiz({ mode: "him", make: makeHimQuestion, pool: Store.state.mistakes.him.slice() }); break;

          case "nim-random":
            startQuiz({ mode: "nim", make: makeNimQuestion, pool: all(NIM), endless: true }); break;
          case "nim-round":
            startQuiz({ mode: "nim", make: makeNimQuestion, pool: all(NIM), limit: 10 }); break;
          case "nim-mistakes":
            if (!(Store.state.mistakes.nim || []).length) { alert("Помилок поки немає — спершу потренуйся."); return; }
            startQuiz({ mode: "nim", make: makeNimQuestion, pool: Store.state.mistakes.nim.slice() }); break;

          case "isp-random":
            startQuiz({ mode: "isp", make: makeIspQuestion, pool: all(ISP), endless: true }); break;
          case "isp-round":
            startQuiz({ mode: "isp", make: makeIspQuestion, pool: all(ISP), limit: 10 }); break;
          case "isp-mistakes":
            if (!(Store.state.mistakes.isp || []).length) { alert("Помилок поки немає — спершу потренуйся."); return; }
            startQuiz({ mode: "isp", make: makeIspQuestion, pool: Store.state.mistakes.isp.slice() }); break;

          case "fra-random":
            startQuiz({ mode: "fra", make: makeFraQuestion, pool: all(FRA), endless: true }); break;
          case "fra-round":
            startQuiz({ mode: "fra", make: makeFraQuestion, pool: all(FRA), limit: 10 }); break;
          case "fra-mistakes":
            if (!(Store.state.mistakes.fra || []).length) { alert("Помилок поки немає — спершу потренуйся."); return; }
            startQuiz({ mode: "fra", make: makeFraQuestion, pool: Store.state.mistakes.fra.slice() }); break;

          case "ukr-random":
            startQuiz({ mode: "ukr", make: makeUkrQuestion, pool: all(UKR), endless: true }); break;
          case "ukr-round":
            startQuiz({ mode: "ukr", make: makeUkrQuestion, pool: all(UKR), limit: 10 }); break;
          case "ukr-mistakes":
            if (!(Store.state.mistakes.ukr || []).length) { alert("Помилок поки немає — спершу потренуйся."); return; }
            startQuiz({ mode: "ukr", make: makeUkrQuestion, pool: Store.state.mistakes.ukr.slice() }); break;

          case "gph-round":
            startQuiz({
              mode: "gph", make: makeGraphQuestion,
              pool: ["find-graph", "find-formula", "move", "props"],
              generated: true, limit: 10
            }); break;
        }
      });
    });

    document.getElementById("gateJoin").addEventListener("click", function () {
      haptic("tap");
      Gate.open();
    });
    document.getElementById("gateCheck").addEventListener("click", function () {
      haptic("tap");
      Gate.check(true);
    });

    document.getElementById("backBtn").addEventListener("click", function () {
      haptic("tap");
      back();
    });

    document.getElementById("quizNext").addEventListener("click", function () {
      haptic("tap");
      nextQuestion();
    });

    document.getElementById("resAgain").addEventListener("click", function () {
      haptic("tap");
      if (Quiz.restart) Quiz.restart();
    });

    document.getElementById("frzSearch").addEventListener("input", function (e) {
      renderFrzList(e.target.value);
    });
    document.getElementById("perSearch").addEventListener("input", function (e) {
      renderPerList(e.target.value);
    });
    document.getElementById("pamSearch").addEventListener("input", function (e) {
      renderPamList(e.target.value);
    });
    document.getElementById("fmlSearch").addEventListener("input", function (e) {
      renderFmlList(e.target.value);
    });
    onInput("dslSearch", function (e) { renderDslList(e.target.value); });
    onInput("phrSearch", function (e) { renderPhrList(e.target.value); });
    onInput("idiSearch", function (e) { renderIdiList(e.target.value); });
    onInput("bioSearch", function (e) { renderBioList(e.target.value); });
    onInput("geoSearch", function (e) { renderGeoList(e.target.value); });
    onInput("litSearch", function (e) { renderLitList(e.target.value); });
    onInput("fizSearch", function (e) { renderFizList(e.target.value); });
    onInput("himSearch", function (e) { renderHimList(e.target.value); });
    onInput("nimSearch", function (e) { renderNimList(e.target.value); });
    onInput("ispSearch", function (e) { renderIspList(e.target.value); });
    onInput("fraSearch", function (e) { renderFraList(e.target.value); });
    onInput("ukrSearch", function (e) { renderUkrList(e.target.value); });

    bindWheels();

    document.getElementById("radiusRange").addEventListener("input", function (e) {
      Store.state.theme.radius = Number(e.target.value);
      Theme.apply();
    });
    document.getElementById("radiusRange").addEventListener("change", function () { Store.save(); });

    document.querySelectorAll("[data-nagmode]").forEach(function (b) {
      b.addEventListener("click", function () {
        haptic("tap");
        if (!Store.state.opts) Store.state.opts = { nagMode: "auto" };
        Store.state.opts.nagMode = b.dataset.nagmode;
        renderNagMode();
        Store.save();
      });
    });

    document.getElementById("resetTheme").addEventListener("click", function () {
      Store.state.theme = { bg: "", accent: "", radius: 16 };
      Theme.apply(); Store.save(); renderSettings();
    });

    if (tg && tg.BackButton) {
      try { tg.BackButton.onClick(function () { back(); }); } catch (e) { /* ігноруємо */ }
    }
  }

  /* ====================== ДОСТУП ЗА ПІДПИСКОЮ ====================== */

  // Тренажер сам нічого не вирішує: він лише питає воркер, а той звіряється
  // з Telegram. Підробити відповідь на боці телефона не вийде — підписані дані
  // Telegram перевіряються вже на сервері.

  /* Скільки годин пам'ятати, що перевірка вже пройдена.

     Навіщо: кожне відкриття застосунку зверталося до воркера, а той —
     до сховища Cloudflare. На безкоштовному тарифі таких звернень рахують
     тисячу на добу, і активні користувачі з'їдали їх за кілька годин.
     Тепер застосунок питає раз на добу, а решту часу пам'ятає відповідь.

     Чому це безпечно: перевірка й так м'яка. Сторінка лежить на GitHub
     відкрито, тож хто захоче — обійде її й без цього. Сенс перевірки в
     тому, щоб звичайний користувач підписався, а не в тому, щоб нікого
     не пустити. */
  var GATE_CACHE_HOURS = 24;
  var HIT_EVERY_DAYS = 7;

  function recall(key, hours) {
    try {
      var t = Number(localStorage.getItem(key) || 0);
      return !!t && Date.now() - t < hours * 3600000;
    } catch (e) { return false; }
  }

  function remember(key) {
    try { localStorage.setItem(key, String(Date.now())); } catch (e) { /* приватний режим */ }
  }

  var Gate = {
    cfg: function () { return window.ANALYTICS || {}; },

    // На своєму комп'ютері під час розробки перевірку не вмикаємо
    isLocal: function () {
      return location.protocol === "file:" ||
             /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
    },

    needed: function () {
      return !!this.cfg().gateUrl && !this.isLocal();
    },

    show: function (state) {
      var emoji = document.getElementById("gateEmoji");
      var title = document.getElementById("gateTitle");
      var text = document.getElementById("gateText");
      var join = document.getElementById("gateJoin");
      var check = document.getElementById("gateCheck");

      if (state === "checking") {
        emoji.textContent = "⏳";
        title.textContent = "Хвилинку…";
        text.textContent = "Перевіряю доступ";
        join.hidden = true;
        check.hidden = true;
      } else if (state === "no-telegram") {
        emoji.textContent = "📱";
        title.textContent = "Відкрий через Telegram";
        text.textContent = "Тренажер працює всередині Telegram — знайди бота й " +
                           "натисни кнопку меню.";
        join.hidden = true;
        check.hidden = true;
      } else {
        emoji.textContent = "🔒";
        title.textContent = "Залишився один крок";
        text.textContent = "Тренажер відкритий для підписників каналу. " +
                           "Підпишись — і одразу повертайся сюди.";
        join.hidden = false;
        check.hidden = false;
        check.textContent = "Я підписався — перевірити";
      }

      stack = ["gate"];
      show("gate");
    },

    open: function () {
      var ch = this.cfg().channel;
      if (!ch) return;
      var link = "https://t.me/" + ch;
      try {
        if (tg && tg.openTelegramLink) { tg.openTelegramLink(link); return; }
      } catch (e) { /* падаємо на звичайне відкриття */ }
      window.open(link, "_blank");
    },

    check: function (again) {
      var self = this;
      var cfg = this.cfg();

      if (!tg || !tg.initData) { this.show("no-telegram"); return; }

      // Нещодавно вже перевіряли — не турбуємо воркер удруге
      if (!again && recall("nmt-gate-ok", GATE_CACHE_HOURS)) { startApp(); return; }

      if (again) {
        var btn = document.getElementById("gateCheck");
        btn.disabled = true;
        btn.textContent = "Перевіряю…";
      }

      fetch(cfg.gateUrl, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ initData: tg.initData })
      })
        .then(function (r) { return r.json(); })
        .then(function (d) {
          if (d && d.ok) { remember("nmt-gate-ok"); startApp(); return; }
          self.show(d && d.reason === "no-telegram" ? "no-telegram" : "locked");
          if (again) haptic("bad");
        })
        .catch(function () {
          // Воркер не відповів — впускаємо. Зачинити тренажер для всіх через
          // тимчасову аварію було б гірше, ніж пустити зайвого гостя.
          startApp();
        });
    }
  };

  /* Повідомляємо воркеру, що застосунок відкрили. Єдине, для чого це тепер
     потрібно, — щоб номер чату нової людини потрапив до списку розсилки.
     Для цього досить раз на тиждень: запис у сховище однаково робиться
     тільки тоді, коли номера там ще немає. */
  function pingStats() {
    var cfg = window.ANALYTICS || {};
    if (!cfg.statsUrl || !tg || !tg.initData) return;
    if (recall("nmt-hit", HIT_EVERY_DAYS * 24)) return;
    remember("nmt-hit");
    try {
      var body = new Blob([JSON.stringify({ initData: tg.initData })], { type: 'text/plain' });
      if (navigator.sendBeacon) {
        navigator.sendBeacon(cfg.statsUrl, body);
      } else {
        fetch(cfg.statsUrl, { method: 'POST', body: body, keepalive: true });
      }
    } catch (e) { /* статистика ніколи не має заважати застосунку */ }
  }

  function startApp() {
    pingStats();
    stack = ["home"];
    renderHome();
    show("home");
  }

  function init() {
    if (tg) {
      try { tg.ready(); tg.expand(); } catch (e) { /* ігноруємо */ }
    }
    Store.load();
    Theme.apply();
    bind();

    if (Gate.needed()) {
      Gate.show("checking");
      Gate.check(false);
    } else {
      startApp();
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
