// Локальное хранилище книг (IndexedDB v2 с разделением метаданных и текстов) и настроек (localStorage)
window.LibraryStorage = (function () {
  const DB_NAME = 'GrandmaCozyLibraryDB';
  const DB_VERSION = 2;
  const STORE_BOOKS = 'books';
  const STORE_CONTENTS = 'book_contents';

  const PREFS_KEY = 'grandma_library_prefs_v1';

  const DEFAULT_PREFS = {
    bearName: 'Мишка',
    wishlistBooks: [],
    readBooks: [],
    favoriteMovies: [],
    favoriteCrafts: [],
    favoriteLounge: [],
    reader: {
      fontSize: 22,
      lineHeight: 1.75,
      theme: 'cream' // 'cream' | 'sepia' | 'contrast' | 'night'
    }
  };

  function pluralizeRu(n, one, few, many) {
    const abs = Math.abs(n) % 100;
    const n1 = abs % 10;
    if (abs > 10 && abs < 20) return many;
    if (n1 > 1 && n1 < 5) return few;
    if (n1 === 1) return one;
    return many;
  }

  const appDataRef = window.APP_DATA || {};
  const artCount = (appDataRef.artBooks || []).length;
  const fictionCount = (appDataRef.fictionBooks || []).length;
  const contemporaryCount =
    (appDataRef.customBooks || []).length + (appDataRef.contemporaryBooks || []).length;
  const totalCatalogCount = artCount + fictionCount + contemporaryCount;
  const bundledCount = Object.keys(appDataRef.bundledBooks || {}).length;
  const loungeItems = appDataRef.culturalLounge || [];
  const ruGalleriesCount = loungeItems.filter((x) => x.category === 'museums').length;
  const worldGalleriesCount = loungeItems.filter((x) => x.category === 'world-galleries').length;
  const theaterCount = loungeItems.filter((x) => x.category === 'theater').length;
  const lecturesCount = loungeItems.filter((x) => x.category === 'lectures').length;
  const bundledPhrase = `${bundledCount} ${pluralizeRu(
    bundledCount,
    'встроенная классическая книга',
    'встроенные классические книги',
    'встроенных классических книг'
  )}`;
  const totalCatalogPhrase = `${totalCatalogCount} ${pluralizeRu(
    totalCatalogCount,
    'книга',
    'книги',
    'книг'
  )}`;

  const WELCOME_BOOK = {
    id: 'welcome-letter-from-bear',
    title: 'Тёплое письмо от Мишки-библиотекаря',
    author: 'Ваш Мишка',
    format: 'txt',
    addedAt: Date.now(),
    status: 'reading',
    currentPage: 0,
    coverColor: '#C26D47',
    content: [
      'Здравствуй, дорогая читательница!',
      'Добро пожаловать в нашу уютную «Библиотеку Мишки». Я — Мишка-библиотекарь, и я очень рад, что ты заглянула ко мне в гости. Здесь никогда не бывает суеты и спешки: на наших полках всегда тепло, пахнет бумагой, деревом и свежезаваренным чаем.',
      'Чтобы тебе было легко и спокойно ориентироваться, я написал маленькую памятку о том, что где находится и как всем пользоваться.',
      '— ГЛАВНЫЕ РАЗДЕЛЫ (КНОПКИ ВНИЗУ ЭКРАНА) —',
      'В самом низу экрана всегда видны четыре кнопки: «Библиотека», «Мои книги», «Гостиная» и «Уголок отдыха». Между ними можно переключаться в любой момент одним нажатием.',
      '1. РАЗДЕЛ «БИБЛИОТЕКА» — КАТАЛОГ КНИГ',
      `Здесь я собрал для тебя целое сокровище — ${totalCatalogPhrase}: ${artCount} об искусстве и художниках (вкладка «🎨 Искусство»), ${fictionCount} любимых произведений русской и мировой классики («📚 Художественная») и ${contemporaryCount} тёплых книг современной прозы («☕ Современная проза»). В каждой вкладке есть удобные категории по жанрам и красивые иллюстрации.`,
      'Как находить нужное в «Библиотеке»:',
      '• Категории жанров под красивым баннером помогут сразу выбрать то, чего просит душа — семейную сагу, уютный детектив, русскую классику, исцеляющую прозу или стихи.',
      '• Строка поиска сверху — просто напечатай название книги, фамилию автора или любую тему (например, «Пушкин», «Левитан» или «сад»), и я сразу покажу всё подходящее.',
      '• Кнопки настроения («Светлое», «Вдохновляющее», «Увлекательное», «Спокойное») помогут подобрать книгу под душевный настрой.',
      '• Кнопка «✓ Сразу с текстом» оставит только те книги, которые уже встроены в приложение — их можно открыть и читать мгновенно, без скачивания.',
      '• Кнопка «☆ Хочу» (звёздочка) складывает понравившиеся книги во вкладку «★ Мой список», чтобы ни одно хорошее название не потерялось.',
      '• Если не знаешь, что выбрать, нажми на меня или на кнопку «📖 Посоветуй книгу» — я с радостью подберу что-нибудь особенное.',
      '2. РАЗДЕЛ «МОИ КНИГИ» — ТВОЯ ПОЛКА И ЧИТАЛКА',
      'Это твоя личная домашняя полка. Все книги, которые здесь лежат, открываются даже без интернета.',
      `• Вкладка «✨ Классика сразу» — там тебя уже ждут ${bundledPhrase}. Их не нужно скачивать: просто нажми «📖 Читать», и книга сразу откроется.`,
      '• Сверху удобно переключаться между «На полке», «Читаю сейчас», «Прочитано» и «Ожидают файл», а когда книг станет много, под кнопками появится поиск по твоей полке.',
      '3. КАК СКАЧАТЬ И ДОБАВИТЬ ЛЮБУЮ КНИГУ НА ПОЛКУ',
      'Есть два простых способа — выбирай тот, который удобнее:',
      'Способ первый — через каталог «Библиотека»:',
      '1) Найди понравившуюся книгу и нажми на ней «📖 Читать». Если текст уже встроен, книга откроется сразу.',
      '2) Если текста ещё нет, книга сама перенесётся в раздел «Мои книги» с пометкой «📥 Нужен файл книги».',
      '3) Нажми на её карточке кнопку «🔍 Найти файл» — в соседней вкладке откроется поиск, где можно скачать книгу в формате FB2 или EPUB (на планшете скачанный файл обычно попадает в папку «Загрузки» или «Downloads»).',
      '4) Вернись в «Мои книги», нажми «📥 Прикрепить файл» и выбери скачанный файл — книга сразу откроется и сохранится на полке навсегда.',
      'Способ второй — добавить свои книги с планшета:',
      'В разделе «Мои книги» нажми кнопку «➕ Добавить книгу с планшета» и выбери любой файл формата FB2, EPUB, TXT или HTML (можно даже несколько сразу). Они аккуратно встанут на твою полку.',
      '4. КАК УДОБНО ЧИТАТЬ',
      'Прямо внутри открытой книги вверху есть кнопки «А+» и «А−» — ими можно сделать шрифт крупнее или меньше. Рядом находится кнопка выбора цвета страницы (кремовый, сепия, белый или спокойный ночной), а внизу над кнопками перелистывания видна тонкая полоска прогресса.',
      'Закладка сохраняется сама: можно закрыть книгу в любой момент, и в следующий раз она откроется ровно на той же странице. Когда дочитаешь книгу до конца, нажми на её карточке галочку «✓», чтобы перенести её в «Прочитано».',
      '5. РАЗДЕЛ «ГОСТИНАЯ» (КУЛЬТУРНАЯ ГОСТИНАЯ)',
      'Здесь я встречаю тебя в нарядном бархатном пиджаке и с театральным биноклем! В гостиной собраны проверенные бесплатные площадки для души:',
      `• «🖼 Русские галереи» (${ruGalleriesCount}) — виртуальные прогулки и онлайн-коллекции Эрмитажа, Третьяковской галереи, Русского музея, Пушкинского музея и Музея русского импрессионизма.`,
      `• «🌍 Зарубежные галереи» (${worldGalleriesCount}) — открытые собрания картин Лувра, Уффици, Национальной галереи в Лондоне, Рейксмузеума, Музея Ван Гога, WikiArt на русском и Google Arts & Culture.`,
      `• «🎭 Театр и концерты» (${theaterCount}) — бесплатные записи знаменитых спектаклей, опер, балетов и концертов Московской филармонии.`,
      `• «📖 Лекции и кино» (${lecturesCount}) — курсы об искусстве и литературе, журнальный зал и бесплатный кинозал Мосфильма и «Культуры.РФ».`,
      'Нажми «🎲 Куда заглянуть сегодня?», если хочется, чтобы я сам выбрал для тебя вечернюю программу. Понравившиеся площадки можно отметить звёздочкой «☆», и они появятся во вкладке «★ Любимые». Все сайты открываются в новой вкладке, а наша библиотека остаётся открытой рядышком.',
      '6. РАЗДЕЛ «УГОЛОК ОТДЫХА»',
      'Если глаза устали от чтения, заглядывай сюда — я буду ждать в уютном кресле с чашкой чая.',
      '• Нажми на меня или выбери одну из пяти тёплых тем (тёплое слово, мысли из книг о жизни, об искусстве и красоте, о покое и светлой памяти, о природе из любимых книг) — я с радостью поговорю с тобой и поделюсь светлыми строками из любимых произведений.',
      '• Чуть ниже (туда можно быстро перейти кнопкой «🧶 К схемам ↓») тебя ждут «Мысль дня о красоте», подробные пошаговые схемы вязания ажурных салфеток («🧶 Схемы вязания салфеток») и добрые советы для спокойного вечера («☕ Уютный отдых»).',
      '7. КНОПКА «⚙ НАСТРОЙКИ» (В ПРАВОМ ВЕРХНЕМ УГЛУ)',
      'Здесь можно дать мне любое имя (например, Мишка или Потапыч), посмотреть, сколько книг и мегабайт уже хранится на твоей полке, и прочитать короткую подсказку, как добавить нашу библиотеку на главный экран планшета.',
      'К этому письму всегда можно вернуться в разделе «Мои книги» — оно будет бережно храниться на твоей полке. Устраивайся поудобнее. Я всегда рядом.'
    ].join('\n\n')
  };

  function getByteSize(str) {
    try {
      return new Blob([str || '']).size;
    } catch {
      return (str || '').length * 2;
    }
  }

  function stripContent(book) {
    const { content, ...rest } = book;
    const sizeBytes =
      typeof book.sizeBytes === 'number' ? book.sizeBytes : getByteSize(content || '');
    return { ...rest, sizeBytes };
  }

  function getPrefs() {
    try {
      const raw = localStorage.getItem(PREFS_KEY);
      if (!raw) return JSON.parse(JSON.stringify(DEFAULT_PREFS));
      const parsed = JSON.parse(raw);
      return {
        ...DEFAULT_PREFS,
        ...parsed,
        reader: { ...DEFAULT_PREFS.reader, ...(parsed.reader || {}) }
      };
    } catch {
      return JSON.parse(JSON.stringify(DEFAULT_PREFS));
    }
  }

  function savePrefs(prefs) {
    try {
      localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
    } catch (e) {
      console.warn('Не удалось сохранить настройки:', e);
    }
  }

  function openDB() {
    return new Promise((resolve, reject) => {
      if (!window.indexedDB) {
        reject(new Error('IndexedDB недоступен'));
        return;
      }
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = (e) => {
        const db = e.target.result;
        const tx = e.target.transaction;

        if (!db.objectStoreNames.contains(STORE_BOOKS)) {
          db.createObjectStore(STORE_BOOKS, { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains(STORE_CONTENTS)) {
          db.createObjectStore(STORE_CONTENTS, { keyPath: 'id' });
        }

        // Миграция с v1: переносим тексты книг в отдельное хранилище
        if (e.oldVersion > 0 && e.oldVersion < 2) {
          const booksStore = tx.objectStore(STORE_BOOKS);
          const contentsStore = tx.objectStore(STORE_CONTENTS);
          const cursorReq = booksStore.openCursor();
          cursorReq.onsuccess = (ev) => {
            const cursor = ev.target.result;
            if (!cursor) return;
            const value = cursor.value;
            if (typeof value.content === 'string') {
              contentsStore.put({ id: value.id, content: value.content });
              value.sizeBytes = getByteSize(value.content);
              delete value.content;
              cursor.update(value);
            }
            cursor.continue();
          };
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  async function saveBook(book) {
    const db = await openDB();
    const hasContent = book.content !== undefined;
    const meta = stripContent(book);
    return new Promise((resolve, reject) => {
      const tx = db.transaction([STORE_BOOKS, STORE_CONTENTS], 'readwrite');
      tx.objectStore(STORE_BOOKS).put(meta);
      if (hasContent) {
        tx.objectStore(STORE_CONTENTS).put({ id: book.id, content: book.content });
      }
      tx.oncomplete = () => resolve(meta);
      tx.onerror = () => reject(tx.error);
    });
  }

  async function getAllBooks() {
    try {
      const db = await openDB();
      let books = await new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_BOOKS, 'readonly');
        const req = tx.objectStore(STORE_BOOKS).getAll();
        req.onsuccess = () => resolve(req.result || []);
        req.onerror = () => reject(req.error);
      });

      if (books.length === 0 && !localStorage.getItem('welcome_book_seeded')) {
        localStorage.setItem('welcome_book_seeded', '1');
        const welcomeMeta = await saveBook(WELCOME_BOOK);
        books = [welcomeMeta];
      } else {
        const welcomeIdx = books.findIndex((b) => b.id === WELCOME_BOOK.id);
        const expectedSize = getByteSize(WELCOME_BOOK.content);
        if (welcomeIdx >= 0 && books[welcomeIdx].sizeBytes !== expectedSize) {
          const refreshed = await saveBook({
            ...books[welcomeIdx],
            content: WELCOME_BOOK.content,
            sizeBytes: expectedSize
          });
          books[welcomeIdx] = refreshed;
        }
      }

      books.sort((a, b) => (b.addedAt || 0) - (a.addedAt || 0));
      return books;
    } catch (e) {
      console.warn('Fallback storage:', e);
      return [stripContent(WELCOME_BOOK)];
    }
  }

  async function getBookContent(id) {
    if (id === WELCOME_BOOK.id) {
      return WELCOME_BOOK.content;
    }
    try {
      const db = await openDB();
      const text = await new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_CONTENTS, 'readonly');
        const req = tx.objectStore(STORE_CONTENTS).get(id);
        req.onsuccess = () => resolve(req.result ? req.result.content : '');
        req.onerror = () => reject(req.error);
      });
      return text;
    } catch (e) {
      console.warn('Не удалось загрузить текст книги:', e);
      return '';
    }
  }

  async function deleteBook(id) {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction([STORE_BOOKS, STORE_CONTENTS], 'readwrite');
      tx.objectStore(STORE_BOOKS).delete(id);
      tx.objectStore(STORE_CONTENTS).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }

  async function updateBookProgress(id, currentPage, status) {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_BOOKS, 'readwrite');
      const store = tx.objectStore(STORE_BOOKS);
      const req = store.get(id);
      req.onsuccess = () => {
        const record = req.result;
        if (!record) return;
        record.currentPage = currentPage;
        if (status) record.status = status;
        store.put(record);
      };
      req.onerror = () => reject(req.error);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }

  async function getStorageStats() {
    const books = await getAllBooks();
    const booksBytes = books.reduce((sum, b) => sum + (b.sizeBytes || 0), 0);
    let est = null;
    try {
      if (navigator.storage && navigator.storage.estimate) {
        est = await navigator.storage.estimate();
      }
    } catch {
      est = null;
    }
    return {
      bookCount: books.length,
      booksBytes,
      quotaBytes: est && est.quota ? est.quota : null,
      usageBytes: est && est.usage ? est.usage : null
    };
  }

  return {
    getPrefs,
    savePrefs,
    getAllBooks,
    getBookContent,
    saveBook,
    deleteBook,
    updateBookProgress,
    getStorageStats
  };
})();
