// Главная логика приложения «Уютная библиотека Мишки»
(function () {
  const PAGE_SIZE = 12;

  const UI_ICONS = {
    library: `<svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/><path d="M8 7h8M8 11h6" opacity="0.65"/></svg>`,
    shelf: `<svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>`,
    lounge: `<svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>`,
    corner: `<svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M17 8h1a4 4 0 1 1 0 8h-1"/><path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z"/><path d="M6 2v3M10 2v3M14 2v3" opacity="0.65"/></svg>`,
    settings: `<svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.09a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.09a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>`,
    search: `<svg class="ui-icon search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>`
  };

  const LOUNGE_SPEECHES = [
    'Я сегодня при параде — в бархатном пиджаке, с бабочкой и театральным биноклем! Куда отправимся: в театр, в музей или на концерт?',
    'Добро пожаловать в нашу культурную гостиную! Здесь можно побывать на знаменитых спектаклях и прогуляться по залам Эрмитажа, не выходя из любимого кресла.',
    'Поправил бабочку и приготовил программку! Выбирай спектакль, концерт филармонии или интересную лекцию — сегодня у нас праздничный вечер.',
    'Как приятно иногда устроить себе маленький выход в свет прямо дома: заварить чай, включить красивый концерт и полюбоваться картинами великих мастеров.',
    'Бинокль наготове, свет в зале мягко гаснет… Нажми «Куда заглянуть сегодня?», и я с радостью подскажу чудесное место для души.',
    'Театр, музыка и живопись всегда согревают сердце. Любая площадка откроется в новой вкладке, а наша библиотека будет бережно ждать рядом.'
  ];

  const state = {
    activeTab: 'library', // 'library' | 'shelf' | 'lounge' | 'corner'
    librarySubTab: 'art', // 'art' | 'fiction' | 'contemporary' | 'wishlist'
    genreFilter: 'all',
    loungeFilter: 'all', // 'all' | 'theater' | 'museums' | 'world-galleries' | 'lectures' | 'favorites'
    featuredLoungeItem: null,
    loungeSpeech: '',
    moodFilter: 'all',
    searchQuery: '',
    catalogPage: 0,
    featuredItem: null,
    bearSpeech: '',
    cornerSpeech: '',
    cornerTopic: 'life-books',
    cornerTalk: null,
    shelfFilter: 'all', // 'all' | 'reading' | 'finished' | 'waiting' | 'bundled'
    shelfSearch: '',
    storedBooks: [],
    activeReaderBook: null,
    readerPages: [],
    cornerSubTab: 'crochet', // 'crochet' | 'rest'
    quoteIndex: 0,
    activeCraftModal: null,
    showSettingsModal: false,
    storageStats: null,
    highlightedBookId: null,
    attachingBookId: null,
    onlyBundled: false,
    prefs: window.LibraryStorage.getPrefs()
  };

  function getData() {
    return window.APP_DATA || {
      artBooks: [],
      fictionBooks: [],
      contemporaryBooks: [],
      customBooks: [],
      culturalLounge: [],
      craftPatterns: [],
      dailyArtQuotes: [],
      bearPhrases: {
        greetings: { morning: ['Доброе утро!'], afternoon: ['Добрый день!'], evening: ['Уютного вечера!'], night: ['Тихой ночи!'] },
        tapReactions: ['Я всегда рядом!'],
        libraryEncouragements: ['Хорошая книга согревает душу.'],
        restingPhrases: ['Давайте немного отдохнём за чашкой чая.']
      }
    };
  }

  function pickRandom(arr, exclude) {
    if (!arr || arr.length === 0) return '';
    if (arr.length === 1) return arr[0];
    let item = arr[Math.floor(Math.random() * arr.length)];
    let tries = 0;
    while (item === exclude && tries < 6) {
      item = arr[Math.floor(Math.random() * arr.length)];
      tries++;
    }
    return item;
  }

  function getTimeGreeting() {
    const h = new Date().getHours();
    const g = getData().bearPhrases.greetings;
    if (h >= 5 && h < 12) return pickRandom(g.morning);
    if (h >= 12 && h < 17) return pickRandom(g.afternoon);
    if (h >= 17 && h < 23) return pickRandom(g.evening);
    return pickRandom(g.night);
  }

  function showToast(msg) {
    const existing = document.getElementById('app-toast');
    if (existing) existing.remove();
    const el = document.createElement('div');
    el.id = 'app-toast';
    el.className = 'toast';
    el.textContent = msg;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 2600);
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function pluralizeRu(n, one, few, many) {
    const abs = Math.abs(n) % 100;
    const n1 = abs % 10;
    if (abs > 10 && abs < 20) return many;
    if (n1 > 1 && n1 < 5) return few;
    if (n1 === 1) return one;
    return many;
  }

  function getAllCatalogBooks(data) {
    return [
      ...(data.artBooks || []),
      ...(data.fictionBooks || []),
      ...(data.contemporaryBooks || []),
      ...(data.customBooks || [])
    ];
  }

  function getTabBaseCatalog(data) {
    if (state.librarySubTab === 'art') {
      return (data.artBooks || []).map((b) => ({ ...b, _kind: 'book' }));
    }
    if (state.librarySubTab === 'fiction') {
      return (data.fictionBooks || []).map((b) => ({ ...b, _kind: 'book' }));
    }
    if (state.librarySubTab === 'contemporary') {
      return [
        ...(data.customBooks || []),
        ...(data.contemporaryBooks || [])
      ].map((b) => ({ ...b, _kind: 'book' }));
    }
    if (state.librarySubTab === 'wishlist') {
      const allBooks = getAllCatalogBooks(data);
      return allBooks
        .filter((b) => state.prefs.wishlistBooks.includes(b.id))
        .map((b) => ({ ...b, _kind: 'book' }));
    }
    return [];
  }

  function getAvailableGenres(list) {
    const counts = new Map();
    for (const item of list) {
      const g = item.subgenre || 'Другое';
      counts.set(g, (counts.get(g) || 0) + 1);
    }
    return Array.from(counts.entries()).map(([name, count]) => ({ name, count }));
  }

  function getFilteredCatalog() {
    const data = getData();
    let list = getTabBaseCatalog(data);

    if (state.genreFilter !== 'all') {
      list = list.filter((item) => item.subgenre === state.genreFilter);
    }

    if (state.moodFilter !== 'all') {
      list = list.filter((item) => item.mood === state.moodFilter);
    }

    if (
      state.onlyBundled &&
      (state.librarySubTab === 'art' ||
        state.librarySubTab === 'fiction' ||
        state.librarySubTab === 'contemporary')
    ) {
      list = list.filter((item) => isBundledBook(item.id));
    }

    const q = state.searchQuery.trim().toLowerCase();
    if (q) {
      list = list.filter((item) => {
        const hay = [
          item.title,
          item.author,
          item.subgenre,
          item.description
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        return hay.includes(q);
      });
    }
    return list;
  }

  function getLoungeFavorites() {
    if (!Array.isArray(state.prefs.favoriteLounge)) {
      state.prefs.favoriteLounge = [];
    }
    return state.prefs.favoriteLounge;
  }

  function pickNewFeatured() {
    const list = getFilteredCatalog();
    if (list.length === 0) {
      state.featuredItem = null;
      return;
    }
    state.featuredItem = pickRandom(list, state.featuredItem);
  }

  function toggleWishlist(item) {
    const idx = state.prefs.wishlistBooks.indexOf(item.id);
    if (idx >= 0) {
      state.prefs.wishlistBooks.splice(idx, 1);
      showToast('Убрано из списка «Хочу прочитать»');
    } else {
      state.prefs.wishlistBooks.push(item.id);
      showToast('Добавлено в список «Хочу прочитать»');
    }
    window.LibraryStorage.savePrefs(state.prefs);
    render();
  }

  function toggleRead(bookId) {
    const idx = state.prefs.readBooks.indexOf(bookId);
    if (idx >= 0) {
      state.prefs.readBooks.splice(idx, 1);
      showToast('Отметка «Прочитано» снята');
    } else {
      state.prefs.readBooks.push(bookId);
      showToast('Отмечено как прочитанное');
    }
    window.LibraryStorage.savePrefs(state.prefs);
    render();
  }

  function isSaved(item) {
    return state.prefs.wishlistBooks.includes(item.id);
  }

  function formatBytesRu(bytes) {
    const b = Math.max(0, Number(bytes) || 0);
    if (b === 0) return '0 КБ';
    if (b < 1024 * 1024) {
      return `${Math.max(1, Math.round(b / 1024))} КБ`;
    }
    if (b < 1024 * 1024 * 1024) {
      return `${(b / (1024 * 1024)).toFixed(1).replace('.', ',')} МБ`;
    }
    return `${(b / (1024 * 1024 * 1024)).toFixed(1).replace('.', ',')} ГБ`;
  }

  // Читалка (текст подгружается из IndexedDB только при открытии книги)
  async function openReader(bookMeta) {
    const content = await window.LibraryStorage.getBookContent(bookMeta.id);
    state.activeReaderBook = { ...bookMeta, content: content || '' };
    recomputeReaderPages();
    render();
  }

  function recomputeReaderPages() {
    if (!state.activeReaderBook) return;
    const fontSize = state.prefs.reader.fontSize || 22;
    const charsPerPage = Math.max(700, Math.round(2200 * (20 / fontSize)));
    state.readerPages = window.BookParser.paginateText(state.activeReaderBook.content, charsPerPage);
    if (state.activeReaderBook.currentPage >= state.readerPages.length) {
      state.activeReaderBook.currentPage = Math.max(0, state.readerPages.length - 1);
    }
  }

  async function goReaderPage(delta) {
    if (!state.activeReaderBook) return;
    const next = state.activeReaderBook.currentPage + delta;
    if (next < 0 || next >= state.readerPages.length) return;
    state.activeReaderBook.currentPage = next;
    const isEnd = next === state.readerPages.length - 1;
    await window.LibraryStorage.updateBookProgress(
      state.activeReaderBook.id,
      next,
      isEnd ? 'finished' : 'reading'
    );
    state.storedBooks = await window.LibraryStorage.getAllBooks();
    render();
    const body = document.querySelector('.reader-body');
    if (body) body.scrollTop = 0;
  }

  function changeFontSize(delta) {
    const next = Math.min(34, Math.max(16, (state.prefs.reader.fontSize || 22) + delta));
    state.prefs.reader.fontSize = next;
    window.LibraryStorage.savePrefs(state.prefs);
    recomputeReaderPages();
    render();
  }

  function cycleReaderTheme() {
    const themes = ['cream', 'sepia', 'contrast', 'night'];
    const idx = themes.indexOf(state.prefs.reader.theme || 'cream');
    state.prefs.reader.theme = themes[(idx + 1) % themes.length];
    window.LibraryStorage.savePrefs(state.prefs);
    render();
  }

  function isBundledBook(catalogId) {
    const map = getData().bundledBooks;
    return Boolean(map && map[catalogId]);
  }

  function loadBundledBookText(catalogId) {
    if (window.__BUNDLED_BOOK_TEXTS && window.__BUNDLED_BOOK_TEXTS[catalogId]) {
      return Promise.resolve(window.__BUNDLED_BOOK_TEXTS[catalogId]);
    }
    const entry = (getData().bundledBooks || {})[catalogId];
    if (!entry || !entry.path) return Promise.resolve(null);
    return new Promise((resolve) => {
      const script = document.createElement('script');
      script.src = entry.path;
      script.onload = () => {
        resolve(
          (window.__BUNDLED_BOOK_TEXTS && window.__BUNDLED_BOOK_TEXTS[catalogId]) || null
        );
      };
      script.onerror = () => resolve(null);
      document.head.appendChild(script);
    });
  }

  function findShelfBookForCatalog(catalogId) {
    return (
      state.storedBooks.find((b) => b.catalogId === catalogId || b.id === 'cat-' + catalogId) ||
      null
    );
  }

  async function readCatalogBook(catalogId) {
    const data = getData();
    const book = getAllCatalogBooks(data).find((b) => b.id === catalogId);
    if (!book) return;

    const existing = findShelfBookForCatalog(book.id);
    if (existing && existing.hasFullText !== false) {
      state.activeTab = 'shelf';
      await openReader(existing);
      return;
    }

    if (isBundledBook(book.id)) {
      showToast(`Открываю «${book.title}»...`);
      const text = await loadBundledBookText(book.id);
      if (text) {
        const bundledEntry = {
          id: existing ? existing.id : 'cat-' + book.id,
          catalogId: book.id,
          title: book.title,
          author: book.author,
          year: book.year || '',
          subgenre: book.subgenre || '',
          description: book.description || '',
          bearNote: book.bearNote || '',
          format: 'txt',
          hasFullText: true,
          content: text,
          addedAt: Date.now(),
          status: 'reading',
          currentPage: 0,
          coverColor:
            (existing && existing.coverColor) || window.BookParser.pickCoverColor(book.title)
        };
        await window.LibraryStorage.saveBook(bundledEntry);
        state.storedBooks = await window.LibraryStorage.getAllBooks();
        const freshMeta = state.storedBooks.find((b) => b.id === bundledEntry.id) || bundledEntry;
        state.activeTab = 'shelf';
        state.shelfFilter = 'all';
        state.highlightedBookId = freshMeta.id;
        showToast(`«${book.title}» добавлена в «Мои книги»!`);
        await openReader(freshMeta);
        return;
      }
      showToast('Не удалось загрузить встроенный текст книги');
    }

    if (existing && existing.hasFullText === false) {
      state.activeTab = 'shelf';
      state.shelfFilter = state.shelfFilter === 'waiting' ? 'waiting' : 'all';
      state.shelfSearch = '';
      state.highlightedBookId = existing.id;
      window.scrollTo({ top: 0, behavior: 'smooth' });
      showToast('Книга уже в «Моих книгах» — прикрепите её файл для чтения');
      render();
      return;
    }

    const shelfEntry = {
      id: 'cat-' + book.id,
      catalogId: book.id,
      title: book.title,
      author: book.author,
      year: book.year || '',
      subgenre: book.subgenre || '',
      description: book.description || '',
      bearNote: book.bearNote || '',
      format: 'catalog',
      hasFullText: false,
      addedAt: Date.now(),
      status: 'reading',
      currentPage: 0,
      coverColor: window.BookParser.pickCoverColor(book.title),
      sizeBytes: 0
    };
    await window.LibraryStorage.saveBook(shelfEntry);
    state.storedBooks = await window.LibraryStorage.getAllBooks();
    state.activeTab = 'shelf';
    state.shelfFilter = state.shelfFilter === 'waiting' ? 'waiting' : 'all';
    state.shelfSearch = '';
    state.highlightedBookId = shelfEntry.id;
    window.scrollTo({ top: 0, behavior: 'smooth' });
    showToast(`«${book.title}» перенесена в «Мои книги»!`);
    render();
  }

  async function handleAttachFile(files) {
    if (!files || !files.length || !state.attachingBookId) return;
    const attachId = state.attachingBookId;
    state.attachingBookId = null;
    try {
      const parsed = await window.BookParser.parseFile(files[0]);
      const targetBook = state.storedBooks.find((b) => b.id === attachId);
      if (!targetBook) return;
      const updated = {
        ...targetBook,
        format: parsed.format,
        content: parsed.content,
        hasFullText: true,
        currentPage: 0,
        status: 'reading'
      };
      delete updated.sizeBytes;
      await window.LibraryStorage.saveBook(updated);
      state.storedBooks = await window.LibraryStorage.getAllBooks();
      const freshMeta = state.storedBooks.find((b) => b.id === updated.id) || updated;
      showToast('Файл прикреплён — открываю книгу!');
      await openReader(freshMeta);
    } catch (err) {
      showToast('Не удалось открыть файл: ' + (err.message || files[0].name));
    }
  }

  async function handleFileUpload(files) {
    if (!files || files.length === 0) return;
    let added = 0;
    for (const file of files) {
      try {
        const parsed = await window.BookParser.parseFile(file);
        const normTitle = (parsed.title || '').trim().toLowerCase();
        const match = normTitle
          ? state.storedBooks.find(
              (b) =>
                b.hasFullText === false &&
                (b.title || '').trim().toLowerCase() === normTitle
            )
          : null;
        if (match) {
          const merged = {
            ...match,
            format: parsed.format,
            content: parsed.content,
            hasFullText: true,
            currentPage: 0,
            status: 'reading'
          };
          delete merged.sizeBytes;
          await window.LibraryStorage.saveBook(merged);
        } else {
          await window.LibraryStorage.saveBook({ ...parsed, hasFullText: true });
        }
        added++;
      } catch (err) {
        showToast('Не удалось открыть файл: ' + (err.message || file.name));
      }
    }
    if (added > 0) {
      state.storedBooks = await window.LibraryStorage.getAllBooks();
      showToast(added === 1 ? 'Книга добавлена на вашу полку!' : `Добавлено книг: ${added}`);
      render();
    }
  }

  // Рендеринг разделов
  function renderLibraryTab() {
    const data = getData();
    const baseList = getTabBaseCatalog(data);
    const availableGenres = getAvailableGenres(baseList);
    if (
      state.genreFilter !== 'all' &&
      !availableGenres.some((g) => g.name === state.genreFilter)
    ) {
      state.genreFilter = 'all';
    }

    const filtered = getFilteredCatalog();
    if (!state.featuredItem || !filtered.some((i) => i.id === state.featuredItem.id)) {
      state.featuredItem = filtered.length > 0 ? filtered[0] : null;
    }

    const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
    if (state.catalogPage >= totalPages) state.catalogPage = 0;
    const pageItems = filtered.slice(
      state.catalogPage * PAGE_SIZE,
      (state.catalogPage + 1) * PAGE_SIZE
    );

    const wishCount = state.prefs.wishlistBooks.length;
    const genreScopedList =
      state.genreFilter === 'all'
        ? baseList
        : baseList.filter((b) => b.subgenre === state.genreFilter);
    const bundledCountInTab =
      state.librarySubTab === 'wishlist'
        ? 0
        : genreScopedList.filter((b) => isBundledBook(b.id)).length;

    const genreMeta =
      window.BookCovers && window.BookCovers.getGenreMeta
        ? window.BookCovers.getGenreMeta(state.genreFilter, state.librarySubTab)
        : null;

    const genreBannerHtml = genreMeta
      ? `
        <section class="genre-banner" aria-label="${escapeHtml(genreMeta.title)}">
          <img class="genre-banner-img" src="${escapeHtml(genreMeta.image)}" alt="${escapeHtml(genreMeta.title)}" loading="lazy" />
          <div class="genre-banner-overlay">
            <div class="genre-banner-text">
              <h2 class="genre-banner-title">${escapeHtml(genreMeta.title)}</h2>
              <p class="genre-banner-sub">${escapeHtml(genreMeta.subtitle)}</p>
            </div>
            <div class="genre-banner-stats">
              <span class="genre-stat-pill">📚 ${genreScopedList.length} ${pluralizeRu(genreScopedList.length, 'книга', 'книги', 'книг')}</span>
              ${
                bundledCountInTab > 0
                  ? `<span class="genre-stat-pill pill-bundled">✓ ${bundledCountInTab} с текстом сразу</span>`
                  : ''
              }
            </div>
          </div>
        </section>
      `
      : '';

    const genreRowHtml =
      availableGenres.length > 1
        ? `
        <div class="genre-row" role="group" aria-label="Категории жанров">
          <button class="genre-chip ${state.genreFilter === 'all' ? 'active' : ''}" data-action="genre-filter" data-genre="all">
            Все жанры <span class="genre-chip-count">${baseList.length}</span>
          </button>
          ${availableGenres
            .map(
              (g) => `
            <button class="genre-chip ${state.genreFilter === g.name ? 'active' : ''}" data-action="genre-filter" data-genre="${escapeHtml(g.name)}">
              ${escapeHtml(g.name)} <span class="genre-chip-count">${g.count}</span>
            </button>`
            )
            .join('')}
        </div>
      `
        : '';

    let featuredHtml = '';
    if (state.featuredItem && state.librarySubTab !== 'wishlist') {
      const f = state.featuredItem;
      const saved = isSaved(f);
      const read = state.prefs.readBooks.includes(f.id);
      const shelfBook = findShelfBookForCatalog(f.id);
      const bundled = isBundledBook(f.id);
      const coverHtml =
        window.BookCovers && window.BookCovers.renderCover
          ? window.BookCovers.renderCover(f, 'featured')
          : '';
      featuredHtml = `
        <section class="featured-card featured-with-cover">
          ${coverHtml ? `<div class="featured-cover-wrap">${coverHtml}</div>` : ''}
          <div class="featured-details">
            <div class="badge-row">
              <span class="badge">✨ ${escapeHtml(state.prefs.bearName)} советует</span>
              <span class="badge">${escapeHtml(f.subgenre)}</span>
              <span class="badge mood">${escapeHtml(f.mood)}</span>
              ${bundled ? `<span class="badge mood">✓ Полный текст встроен</span>` : ''}
              ${f.year ? `<span class="badge">${escapeHtml(f.year)}</span>` : ''}
            </div>
            <h2 class="featured-title">${escapeHtml(f.title)}</h2>
            <p class="featured-author">${escapeHtml(f.author)}</p>
            <p class="featured-desc">${escapeHtml(f.description)}</p>
            <div class="bear-note-box">🐻 «${escapeHtml(f.bearNote)}»</div>
            <div class="card-actions">
              <button class="btn-primary" data-action="read-catalog-book" data-id="${escapeHtml(f.id)}">
                ${shelfBook && shelfBook.hasFullText === false && !bundled ? '📖 На полке' : '📖 Читать'}
              </button>
              <button class="btn-secondary" data-action="toggle-wish" data-id="${escapeHtml(f.id)}" data-kind="book">
                ${saved ? '★ В списке «Хочу»' : '☆ Хочу прочитать'}
              </button>
              <button class="btn-secondary" data-action="toggle-read" data-id="${escapeHtml(f.id)}">
                ${read ? '✓ Уже читала' : 'Отметить прочитанной'}
              </button>
              <button class="btn-sage" data-action="another-featured">🎲 Покажи другой совет</button>
            </div>
          </div>
        </section>
      `;
    }

    return `
      <section class="bear-hero">
        <div class="bear-avatar-wrap" data-action="tap-bear">
          <img class="bear-avatar" src="./images/bear-librarian.jpg" alt="Мишка-библиотекарь" />
          <span class="bear-tap-hint">Нажми на меня 🐾</span>
        </div>
        <div class="speech-bubble">
          <span class="bear-name-tag">${escapeHtml(state.prefs.bearName)}-библиотекарь</span>
          <p class="speech-text">${escapeHtml(state.bearSpeech)}</p>
          <div class="speech-actions">
            <button class="btn-primary" data-action="bear-cheer">💛 Сказать доброе слово</button>
            <button class="btn-secondary" data-action="another-featured">📖 Посоветуй книгу</button>
          </div>
        </div>
      </section>

      <div class="segment-row lib-tabs-bar">
        <button class="segment-btn ${state.librarySubTab === 'art' ? 'active' : ''}" data-action="lib-subtab" data-tab="art">
          🎨 Искусство <span class="tab-count">${data.artBooks.length}</span>
        </button>
        <button class="segment-btn ${state.librarySubTab === 'fiction' ? 'active' : ''}" data-action="lib-subtab" data-tab="fiction">
          📚 Художественная <span class="tab-count">${data.fictionBooks.length}</span>
        </button>
        <button class="segment-btn ${state.librarySubTab === 'contemporary' ? 'active' : ''}" data-action="lib-subtab" data-tab="contemporary">
          ☕ Современная проза <span class="tab-count">${(data.customBooks || []).length + (data.contemporaryBooks || []).length}</span>
        </button>
        <button class="segment-btn ${state.librarySubTab === 'wishlist' ? 'active' : ''}" data-action="lib-subtab" data-tab="wishlist">
          ★ Мой список <span class="tab-count">${wishCount}</span>
        </button>
      </div>

      ${genreBannerHtml}

      <div class="filter-toolbar">
        ${genreRowHtml}
        <div class="mood-row">
          ${['all', 'светлое', 'вдохновляющее', 'увлекательное', 'спокойное']
            .map(
              (m) => `
            <button class="mood-chip ${state.moodFilter === m ? 'active' : ''}" data-action="mood-filter" data-mood="${m}">
              ${m === 'all' ? 'Все настроения' : m[0].toUpperCase() + m.slice(1)}
            </button>`
            )
            .join('')}
          ${
            bundledCountInTab > 0
              ? `<button class="mood-chip chip-bundled ${state.onlyBundled ? 'active' : ''}" data-action="toggle-only-bundled">✓ Сразу с текстом (${bundledCountInTab})</button>`
              : ''
          }
        </div>

        <div class="search-row">
          <div class="search-wrap">
            ${UI_ICONS.search}
            <input
              id="catalog-search"
              class="search-input"
              type="search"
              placeholder="Найти по названию, автору или теме..."
              value="${escapeHtml(state.searchQuery)}"
            />
          </div>
          ${state.searchQuery ? `<button class="btn-secondary" data-action="clear-search">Очистить</button>` : ''}
        </div>
      </div>

      ${featuredHtml}

      ${
        pageItems.length === 0
          ? `<div class="item-card"><p>Пока здесь пусто. Попробуйте выбрать другой жанр, настроение или добавить книги в список «Хочу».</p></div>`
          : `
        <div class="cards-grid">
          ${pageItems
            .map((item) => {
              const saved = isSaved(item);
              const read = state.prefs.readBooks.includes(item.id);
              const shelfBook = findShelfBookForCatalog(item.id);
              const bundled = isBundledBook(item.id);
              const coverHtml =
                window.BookCovers && window.BookCovers.renderCover
                  ? window.BookCovers.renderCover(item, 'card')
                  : '';
              return `
                <article class="item-card">
                  <div class="book-card-main">
                    <div class="book-card-head">
                      ${coverHtml ? `<div class="book-card-cover-wrap">${coverHtml}</div>` : ''}
                      <div class="book-card-info">
                        <div class="badge-row">
                          <span class="badge">${escapeHtml(item.subgenre)}</span>
                          <span class="badge mood">${escapeHtml(item.mood)}</span>
                          ${bundled ? `<span class="badge mood">✓ Встроена</span>` : ''}
                        </div>
                        <h3>${escapeHtml(item.title)}</h3>
                        <p class="meta">${escapeHtml(item.author)}${item.year ? ' · ' + escapeHtml(item.year) : ''}</p>
                      </div>
                    </div>
                    <p class="book-card-desc">${escapeHtml(item.description)}</p>
                  </div>
                  <div class="card-actions">
                    <button class="btn-primary" style="flex:1" data-action="read-catalog-book" data-id="${escapeHtml(item.id)}">${shelfBook && shelfBook.hasFullText === false && !bundled ? '📖 На полке' : '📖 Читать'}</button>
                    <button class="btn-secondary" data-action="toggle-wish" data-id="${escapeHtml(item.id)}" data-kind="book">
                      ${saved ? '★ В списке' : '☆ Хочу'}
                    </button>
                    <button class="btn-secondary" data-action="toggle-read" data-id="${escapeHtml(item.id)}">${read ? '✓ Читала' : 'Прочитано'}</button>
                  </div>
                </article>
              `;
            })
            .join('')}
        </div>
        ${
          totalPages > 1
            ? `
          <div class="pagination-row">
            <button class="btn-secondary" data-action="cat-page" data-delta="-1" ${state.catalogPage === 0 ? 'disabled' : ''}>← Назад</button>
            <span>Страница ${state.catalogPage + 1} из ${totalPages} (всего: ${filtered.length})</span>
            <button class="btn-secondary" data-action="cat-page" data-delta="1" ${state.catalogPage >= totalPages - 1 ? 'disabled' : ''}>Вперёд →</button>
          </div>`
            : ''
        }
      `
      }
    `;
  }

  function renderShelfTab() {
    const data = getData();
    const bundledCatalogBooks = getAllCatalogBooks(data).filter((b) =>
      isBundledBook(b.id)
    );
    const readyReadingCount = state.storedBooks.filter(
      (b) => b.hasFullText !== false && b.status !== 'finished'
    ).length;
    const finishedCount = state.storedBooks.filter(
      (b) => b.hasFullText !== false && b.status === 'finished'
    ).length;
    const waitingCount = state.storedBooks.filter((b) => b.hasFullText === false).length;
    const totalShelfBytes = state.storedBooks.reduce((s, b) => s + (b.sizeBytes || 0), 0);

    const q = state.shelfSearch.trim().toLowerCase();
    const showSearch = state.shelfFilter === 'bundled' || state.storedBooks.length >= 4;

    let gridHtml = '';
    if (state.shelfFilter === 'bundled') {
      const filteredBundled = q
        ? bundledCatalogBooks.filter((c) =>
            [c.title, c.author, c.subgenre, c.description]
              .filter(Boolean)
              .join(' ')
              .toLowerCase()
              .includes(q)
          )
        : bundledCatalogBooks;

      gridHtml =
        filteredBundled.length === 0
          ? `<div class="item-card"><p>По запросу «${escapeHtml(state.shelfSearch)}» ничего не найдено среди встроенной классики.</p></div>`
          : `
        <div class="shelf-grid">
          ${filteredBundled
            .map((c) => {
              const existing = findShelfBookForCatalog(c.id);
              const entry = (data.bundledBooks || {})[c.id] || {};
              const statusLabel =
                existing && existing.hasFullText !== false
                  ? existing.status === 'finished'
                    ? '✓ Прочитано'
                    : '📖 Страница ' + ((existing.currentPage || 0) + 1)
                  : escapeHtml(c.subgenre || 'Классика');
              return `
            <article class="book-shelf-card">
              <div class="book-cover" style="background: linear-gradient(145deg, ${escapeHtml(window.BookParser.pickCoverColor(c.title))}, #4A3020)">
                <h3>${escapeHtml(c.title)}</h3>
                <span>${escapeHtml(c.author)}</span>
              </div>
              <div class="book-shelf-body">
                <div class="badge-row">
                  <span class="badge mood">✓ Встроена</span>
                  <span class="badge">${statusLabel}</span>
                  ${entry.sizeBytes ? `<span class="badge">${formatBytesRu(entry.sizeBytes)}</span>` : ''}
                </div>
                ${c.description ? `<p class="shelf-desc-clamp">${escapeHtml(c.description)}</p>` : ''}
                <div class="card-actions" style="margin-top:auto">
                  <button class="btn-primary" style="flex:1" data-action="read-catalog-book" data-id="${escapeHtml(c.id)}">📖 Читать</button>
                </div>
              </div>
            </article>
          `;
            })
            .join('')}
        </div>`;
    } else {
      let books = [...state.storedBooks];
      if (state.shelfFilter === 'reading') {
        books = books.filter((b) => b.hasFullText !== false && b.status !== 'finished');
      } else if (state.shelfFilter === 'finished') {
        books = books.filter((b) => b.hasFullText !== false && b.status === 'finished');
      } else if (state.shelfFilter === 'waiting') {
        books = books.filter((b) => b.hasFullText === false);
      } else if (state.highlightedBookId) {
        books.sort((a, b) => {
          if (a.id === state.highlightedBookId) return -1;
          if (b.id === state.highlightedBookId) return 1;
          return 0;
        });
      }

      if (q) {
        books = books.filter((b) =>
          [b.title, b.author, b.subgenre, b.description]
            .filter(Boolean)
            .join(' ')
            .toLowerCase()
            .includes(q)
        );
      }

      gridHtml =
        books.length === 0
          ? `<div class="item-card"><p>${
              q
                ? `По запросу «${escapeHtml(state.shelfSearch)}» ничего не найдено.`
                : state.shelfFilter === 'finished'
                ? 'Здесь пока нет прочитанных книг. Нажмите «✓» на карточке книги, когда дочитаете её.'
                : state.shelfFilter === 'waiting'
                ? 'Все книги на вашей полке уже с файлами и готовы к чтению.'
                : 'На этой полке пока пусто. Откройте «✨ Классика сразу» или добавьте свою книгу с планшета.'
            }</p></div>`
          : `
        <div class="shelf-grid">
          ${books
            .map((b) => {
              const hasText = b.hasFullText !== false;
              const isHighlighted = state.highlightedBookId === b.id;
              return `
            <article class="book-shelf-card" ${isHighlighted ? 'style="border-color: var(--terracotta); box-shadow: 0 0 0 3px rgba(194,109,71,0.22)"' : ''}>
              <div class="book-cover" style="background: linear-gradient(145deg, ${escapeHtml(b.coverColor || '#8B5A2B')}, #4A3020)">
                <h3>${escapeHtml(b.title)}</h3>
                <span>${escapeHtml(b.author)}</span>
              </div>
              <div class="book-shelf-body">
                ${
                  hasText
                    ? `
                <div class="badge-row">
                  <span class="badge">${escapeHtml((b.format || 'txt').toUpperCase())}</span>
                  ${b.sizeBytes > 0 ? `<span class="badge">${formatBytesRu(b.sizeBytes)}</span>` : ''}
                  <span class="badge mood">${b.status === 'finished' ? '✓ Прочитано' : '📖 Страница ' + ((b.currentPage || 0) + 1)}</span>
                </div>
                <div class="card-actions" style="margin-top:auto">
                  <button class="btn-primary" style="flex:1" data-action="open-book" data-id="${escapeHtml(b.id)}">📖 Читать</button>
                  <button class="btn-secondary" data-action="toggle-shelf-status" data-id="${escapeHtml(b.id)}" title="${b.status === 'finished' ? 'Вернуть в чтение' : 'Отметить прочитанной'}">${b.status === 'finished' ? '↩' : '✓'}</button>
                  <button class="btn-secondary" data-action="delete-book" data-id="${escapeHtml(b.id)}" title="Убрать с полки">🗑</button>
                </div>`
                    : `
                <div class="badge-row">
                  <span class="badge">Из библиотеки</span>
                  <span class="badge" style="background:#FCECD9; color:#8B4513">📥 Нужен файл книги</span>
                </div>
                ${b.description ? `<p class="shelf-desc-clamp">${escapeHtml(b.description)}</p>` : ''}
                <div class="card-actions" style="margin-top:auto">
                  <button class="btn-primary" style="flex:1" data-action="attach-book-file" data-id="${escapeHtml(b.id)}">📥 Прикрепить файл</button>
                  <a class="btn-secondary" style="text-decoration:none" target="_blank" rel="noopener noreferrer" href="https://www.google.com/search?q=${encodeURIComponent(b.title + ' ' + b.author + ' скачать fb2 epub')}">🔍 Найти файл</a>
                  <button class="btn-secondary" data-action="delete-book" data-id="${escapeHtml(b.id)}" title="Убрать с полки">🗑</button>
                </div>`
                }
              </div>
            </article>
          `;
            })
            .join('')}
        </div>`;
    }

    return `
      <section class="shelf-hero-box">
        <input id="book-file-input" type="file" accept=".fb2,.epub,.txt,.html,.htm" multiple style="display:none" />
        <input id="attach-book-file-input" type="file" accept=".fb2,.epub,.txt,.html,.htm" style="display:none" />
        <div class="shelf-hero-top">
          <div style="flex:1; min-width:260px">
            <h2>📚 Мои книги</h2>
            <p class="shelf-stats-line">На полке: ${state.storedBooks.length} · Занято: ${formatBytesRu(totalShelfBytes)} · Всё работает офлайн</p>
            <p class="shelf-hero-sub">Читайте встроенную классику сразу, переносите книги из «Библиотеки» или добавляйте свои файлы <strong>FB2, EPUB, TXT и HTML</strong>.</p>
          </div>
        </div>
        <div class="shelf-hero-actions">
          <button class="btn-primary" data-action="trigger-upload">➕ Добавить книгу с планшета</button>
          <button class="btn-sage" data-action="shelf-filter" data-filter="bundled">✨ Встроенная классика (${bundledCatalogBooks.length})</button>
        </div>
      </section>

      <div class="segment-row">
        <button class="segment-btn ${state.shelfFilter === 'all' ? 'active' : ''}" data-action="shelf-filter" data-filter="all">На полке (${state.storedBooks.length})</button>
        <button class="segment-btn ${state.shelfFilter === 'reading' ? 'active' : ''}" data-action="shelf-filter" data-filter="reading">Читаю сейчас (${readyReadingCount})</button>
        <button class="segment-btn ${state.shelfFilter === 'finished' ? 'active' : ''}" data-action="shelf-filter" data-filter="finished">Прочитано (${finishedCount})</button>
        ${
          waitingCount > 0 || state.shelfFilter === 'waiting'
            ? `<button class="segment-btn ${state.shelfFilter === 'waiting' ? 'active' : ''}" data-action="shelf-filter" data-filter="waiting">Ожидают файл (${waitingCount})</button>`
            : ''
        }
        <button class="segment-btn ${state.shelfFilter === 'bundled' ? 'active' : ''}" data-action="shelf-filter" data-filter="bundled">✨ Классика сразу (${bundledCatalogBooks.length})</button>
      </div>

      ${
        showSearch
          ? `
        <div class="search-row">
          <input
            id="shelf-search"
            class="search-input"
            type="search"
            placeholder="Найти книгу на полке по названию или автору..."
            value="${escapeHtml(state.shelfSearch)}"
          />
          ${state.shelfSearch ? `<button class="btn-secondary" data-action="clear-shelf-search">Очистить</button>` : ''}
        </div>`
          : ''
      }

      ${gridHtml}
    `;
  }

  function getFilteredLounge() {
    const list = getData().culturalLounge || [];
    const favs = getLoungeFavorites();
    if (state.loungeFilter === 'all') return list;
    if (state.loungeFilter === 'favorites') return list.filter((x) => favs.includes(x.id));
    return list.filter((x) => x.category === state.loungeFilter);
  }

  function renderLoungeTab() {
    const all = getData().culturalLounge || [];
    const favs = getLoungeFavorites();
    const filtered = getFilteredLounge();
    const countCat = (cat) => all.filter((x) => x.category === cat).length;

    if (!state.featuredLoungeItem && all.length > 0) {
      state.featuredLoungeItem = filtered.length > 0 ? filtered[0] : all[0];
    } else if (
      state.featuredLoungeItem &&
      filtered.length > 0 &&
      !filtered.some((x) => x.id === state.featuredLoungeItem.id)
    ) {
      state.featuredLoungeItem = filtered[0];
    }

    const f = state.featuredLoungeItem;
    const fFav = f && favs.includes(f.id);

    const featuredHtml =
      f && state.loungeFilter !== 'favorites'
        ? `
      <section class="featured-card">
        <div class="badge-row">
          <span class="badge">✨ ${escapeHtml(state.prefs.bearName)} советует сегодня</span>
          <span class="badge">${escapeHtml(f.categoryLabel)}</span>
          <span class="badge mood">${escapeHtml(f.badge)}</span>
        </div>
        <h2 class="featured-title">${escapeHtml(f.title)}</h2>
        <p class="featured-desc">${escapeHtml(f.description)}</p>
        <div class="bear-note-box">🐻 «${escapeHtml(f.bearNote)}»</div>
        <div class="card-actions">
          <a class="btn-primary btn-link" href="${escapeHtml(f.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(f.actionLabel)}</a>
          <button class="btn-secondary" data-action="toggle-fav-lounge" data-id="${escapeHtml(f.id)}">
            ${fFav ? '★ В любимых' : '☆ В любимые'}
          </button>
          <button class="btn-sage" data-action="another-lounge">🎲 Другое место</button>
        </div>
      </section>`
        : '';

    return `
      <section class="bear-hero">
        <div class="bear-avatar-wrap" data-action="tap-bear-lounge">
          <img class="bear-avatar" src="./images/bear-lounge.jpg" alt="Нарядный мишка в культурной гостиной" />
          <span class="bear-tap-hint">Нажми на меня 🎭</span>
        </div>
        <div class="speech-bubble">
          <span class="bear-name-tag">🎭 Культурная гостиная ${escapeHtml(state.prefs.bearName === 'Мишка' ? 'Мишки' : state.prefs.bearName)}</span>
          <p class="speech-text">${escapeHtml(state.loungeSpeech || LOUNGE_SPEECHES[0])}</p>
          <p class="shelf-stats-line" style="margin:0 0 12px">Проверенные бесплатные площадки: ${all.length} · Открываются в новой вкладке, библиотека остаётся рядом</p>
          <div class="speech-actions">
            <button class="btn-primary" data-action="another-lounge">🎲 Куда заглянуть сегодня?</button>
            <button class="btn-secondary" data-action="tap-bear-lounge">✨ Ещё слово от мишки</button>
          </div>
        </div>
      </section>

      <div class="segment-row lib-tabs-bar lounge-tabs-bar">
        <button class="segment-btn ${state.loungeFilter === 'all' ? 'active' : ''}" data-action="lounge-filter" data-filter="all">
          ✨ Всё <span class="tab-count">${all.length}</span>
        </button>
        <button class="segment-btn ${state.loungeFilter === 'museums' ? 'active' : ''}" data-action="lounge-filter" data-filter="museums">
          🖼 Русские галереи <span class="tab-count">${countCat('museums')}</span>
        </button>
        <button class="segment-btn ${state.loungeFilter === 'world-galleries' ? 'active' : ''}" data-action="lounge-filter" data-filter="world-galleries">
          🌍 Зарубежные галереи <span class="tab-count">${countCat('world-galleries')}</span>
        </button>
        <button class="segment-btn ${state.loungeFilter === 'theater' ? 'active' : ''}" data-action="lounge-filter" data-filter="theater">
          🎭 Театр и концерты <span class="tab-count">${countCat('theater')}</span>
        </button>
        <button class="segment-btn ${state.loungeFilter === 'lectures' ? 'active' : ''}" data-action="lounge-filter" data-filter="lectures">
          📖 Лекции и кино <span class="tab-count">${countCat('lectures')}</span>
        </button>
        ${
          favs.length > 0 || state.loungeFilter === 'favorites'
            ? `<button class="segment-btn ${state.loungeFilter === 'favorites' ? 'active' : ''}" data-action="lounge-filter" data-filter="favorites">★ Любимые <span class="tab-count">${favs.length}</span></button>`
            : ''
        }
      </div>

      ${featuredHtml}

      ${
        filtered.length === 0
          ? `<div class="item-card"><p>В любимых пока пусто. Нажмите «☆» на карточке театра, музея или лекции, чтобы сохранить его здесь.</p></div>`
          : `
        <div class="cards-grid">
          ${filtered
            .map((item) => {
              const isFav = favs.includes(item.id);
              return `
                <article class="item-card">
                  <div>
                    <div class="badge-row">
                      <span class="badge">${escapeHtml(item.categoryLabel)}</span>
                      <span class="badge mood">${escapeHtml(item.badge)}</span>
                    </div>
                    <h3>${escapeHtml(item.title)}</h3>
                    <p>${escapeHtml(item.description)}</p>
                    <p class="lounge-bear-note">🐻 «${escapeHtml(item.bearNote)}»</p>
                  </div>
                  <div class="card-actions">
                    <a class="btn-primary btn-link" style="flex:1" href="${escapeHtml(item.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(item.actionLabel)}</a>
                    <button class="btn-secondary" data-action="toggle-fav-lounge" data-id="${escapeHtml(item.id)}" aria-label="В любимые">
                      ${isFav ? '★' : '☆'}
                    </button>
                  </div>
                </article>
              `;
            })
            .join('')}
        </div>
      `
      }
    `;
  }

  function renderCornerTab() {
    const data = getData();
    const topics = data.bearTopics || [];
    const talksMap = data.bearTalks || {};
    const currentTalks = talksMap[state.cornerTopic] || [];
    if (!state.cornerTalk && currentTalks.length > 0) {
      state.cornerTalk = currentTalks[0];
    }
    const talk = state.cornerTalk || {
      text: state.cornerSpeech || 'Присаживайся рядышком. Я всегда рад поговорить с тобой.',
      source: state.prefs.bearName
    };
    const activeTopicObj = topics.find((t) => t.id === state.cornerTopic);
    const quotes = data.dailyArtQuotes || [];
    const quote = quotes[state.quoteIndex % Math.max(1, quotes.length)];
    const patterns = (data.craftPatterns || []).filter((c) => c.type === state.cornerSubTab);

    return `
      <section class="corner-stage">
        <div class="corner-visual-pane" data-action="next-corner-talk">
          <img
            class="corner-stage-img"
            src="./images/bear-resting.jpg"
            alt="Мишка отдыхает в кресле с чашкой чая"
          />
          <span class="corner-visual-badge">🐾 Нажми на мишку, чтобы поговорить</span>
        </div>

        <div class="corner-dialogue-panel">
          <div class="corner-dialogue-header">
            <span class="bear-name-tag">🐻 ${escapeHtml(state.prefs.bearName)} в уголке отдыха</span>
            <button class="pill-btn" style="min-height:40px; padding:6px 14px; font-size:15px" data-action="scroll-to-crafts">🧶 К схемам ↓</button>
          </div>

          <div class="corner-speech-box">
            <p class="corner-speech-text">${escapeHtml(talk.text)}</p>
            ${talk.source ? `<p class="corner-speech-source">— ${escapeHtml(talk.source)}</p>` : ''}
          </div>

          <div class="topic-chips" aria-label="Темы для беседы с мишкой">
            ${topics
              .map(
                (t) => `
              <button
                class="topic-chip ${state.cornerTopic === t.id ? 'active' : ''}"
                data-action="select-corner-topic"
                data-topic="${escapeHtml(t.id)}"
              >${escapeHtml(t.label)}</button>
            `
              )
              .join('')}
          </div>

          <div class="corner-dialogue-actions">
            <button class="btn-primary" data-action="next-corner-talk">💬 Сказать ещё</button>
            <button class="btn-sage" data-action="random-craft-suggestion">🧶 Занятие для души</button>
          </div>
        </div>
      </section>

      <div id="corner-crafts-anchor"></div>

      ${
        quote
          ? `
        <section class="quote-banner">
          <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:14px; flex-wrap:wrap">
            <div style="flex:1; min-width:240px">
              <span class="badge" style="margin-bottom:8px; display:inline-block">🖼 Мысль дня о красоте</span>
              <blockquote>«${escapeHtml(quote.quote)}»</blockquote>
              <cite>— ${escapeHtml(quote.author)}${quote.artwork ? ' · ' + escapeHtml(quote.artwork) : ''}</cite>
            </div>
            <button class="btn-secondary" data-action="next-quote">Другая мысль</button>
          </div>
        </section>
      `
          : ''
      }

      <div class="segment-row">
        <button class="segment-btn ${state.cornerSubTab === 'crochet' ? 'active' : ''}" data-action="corner-subtab" data-tab="crochet">
          🧶 Схемы вязания салфеток
        </button>
        <button class="segment-btn ${state.cornerSubTab === 'rest' ? 'active' : ''}" data-action="corner-subtab" data-tab="rest">
          ☕ Уютный отдых
        </button>
      </div>

      <div class="cards-grid">
        ${patterns
          .map(
            (p) => `
          <article class="item-card">
            <div class="craft-card-top">
              <div class="craft-svg-box">${window.CraftSvgs.render(p.svgMotif)}</div>
              <div>
                <div class="badge-row">
                  <span class="badge">${escapeHtml(p.difficulty)}</span>
                  <span class="badge mood">${escapeHtml(p.timeEstimate)}</span>
                </div>
                <h3>${escapeHtml(p.title)}</h3>
              </div>
            </div>
            <p>${escapeHtml(p.description)}</p>
            <button class="btn-primary" data-action="open-craft" data-id="${escapeHtml(p.id)}">
              ${p.type === 'rest' ? 'Открыть совет' : 'Открыть схему и шаги'}
            </button>
          </article>
        `
          )
          .join('')}
      </div>
    `;
  }

  function renderReaderModal() {
    const book = state.activeReaderBook;
    if (!book) return '';
    const pageIdx = book.currentPage || 0;
    const total = state.readerPages.length || 1;
    const paragraphs = state.readerPages[pageIdx] || [];
    const theme = state.prefs.reader.theme || 'cream';
    const fontSize = state.prefs.reader.fontSize || 22;
    const themeLabels = { cream: 'Крем', sepia: 'Сепия', contrast: 'Белый', night: 'Ночь' };

    return `
      <div class="reader-overlay reader-${theme}">
        <header class="reader-header">
          <button class="btn-secondary" data-action="close-reader">← К полке</button>
          <h2 class="reader-title">${escapeHtml(book.title)}</h2>
          <div class="reader-controls">
            <button class="pill-btn" data-action="font-dec">А−</button>
            <button class="pill-btn" data-action="font-inc">А+</button>
            <button class="pill-btn" data-action="cycle-theme">🎨 ${themeLabels[theme]}</button>
          </div>
        </header>
        <main class="reader-body" style="font-size:${fontSize}px; line-height:${state.prefs.reader.lineHeight}">
          ${paragraphs.map((p) => `<p>${escapeHtml(p)}</p>`).join('')}
        </main>
        <div class="reader-progress-track">
          <div class="reader-progress-fill" style="width:${Math.round(((pageIdx + 1) / total) * 100)}%"></div>
        </div>
        <footer class="reader-footer">
          <button class="btn-secondary" data-action="reader-prev" ${pageIdx <= 0 ? 'disabled' : ''}>← Предыдущая</button>
          <strong>Страница ${pageIdx + 1} из ${total}</strong>
          <button class="btn-primary" data-action="reader-next" ${pageIdx >= total - 1 ? 'disabled' : ''}>Следующая →</button>
        </footer>
      </div>
    `;
  }

  function renderCraftModal() {
    const p = state.activeCraftModal;
    if (!p) return '';
    return `
      <div class="modal-backdrop" data-action="close-craft-backdrop">
        <div class="modal-card">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:12px">
            <h2 style="margin:0; font-size:26px; color:var(--wood-dark)">${escapeHtml(p.title)}</h2>
            <button class="btn-secondary" data-action="close-craft">Закрыть ✕</button>
          </div>
          <div class="modal-svg-large">${window.CraftSvgs.render(p.svgMotif)}</div>
          <div class="badge-row" style="justify-content:center; margin-bottom:16px">
            <span class="badge">${escapeHtml(p.difficulty)}</span>
            <span class="badge mood">${escapeHtml(p.timeEstimate)}</span>
          </div>
          <p style="font-size:19px">${escapeHtml(p.description)}</p>
          ${
            p.materials && p.materials.length
              ? `
            <h3 style="margin:18px 0 8px">Что понадобится:</h3>
            <div class="badge-row">${p.materials.map((m) => `<span class="badge">• ${escapeHtml(m)}</span>`).join('')}</div>
          `
              : ''
          }
          <h3 style="margin:18px 0 8px">Пошаговое описание:</h3>
          <ol class="steps-list">
            ${p.steps.map((s) => `<li>${escapeHtml(s)}</li>`).join('')}
          </ol>
          <div class="bear-note-box">🐻 Совет ${escapeHtml(state.prefs.bearName === 'Мишка' ? 'Мишки' : state.prefs.bearName)}: «${escapeHtml(p.bearTip)}»</div>
          <button class="btn-primary" style="width:100%" data-action="close-craft">Понятно, спасибо!</button>
        </div>
      </div>
    `;
  }

  function renderSettingsModal() {
    if (!state.showSettingsModal) return '';
    const stats = state.storageStats;
    let storageHtml = '';
    if (stats) {
      const freeBytes =
        stats.quotaBytes != null ? Math.max(0, stats.quotaBytes - (stats.usageBytes || 0)) : null;
      storageHtml = `
          <div class="bear-note-box" style="margin-top:18px">
            <strong>Память на планшете:</strong><br/>
            • Книг на полке: <strong>${stats.bookCount}</strong><br/>
            • Занято книгами: <strong>${formatBytesRu(stats.booksBytes)}</strong> (+ ~3 МБ само приложение)${
        freeBytes != null
          ? `<br/>• Свободного запаса для библиотеки: примерно <strong>${formatBytesRu(freeBytes)}</strong>`
          : ''
      }
          </div>`;
    }
    return `
      <div class="modal-backdrop" data-action="close-settings-backdrop">
        <div class="modal-card">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:12px; margin-bottom:16px">
            <h2 style="margin:0">Настройки библиотеки</h2>
            <button class="btn-secondary" data-action="close-settings">Закрыть ✕</button>
          </div>
          <label style="display:block; font-weight:700; margin-bottom:8px">Как зовут нашего мишку?</label>
          <div class="search-row">
            <input id="bear-name-input" class="search-input" type="text" value="${escapeHtml(state.prefs.bearName)}" placeholder="Например, Мишка или Потапыч" />
            <button class="btn-primary" data-action="save-bear-name">Сохранить</button>
          </div>
          ${storageHtml}
          <div class="bear-note-box" style="margin-top:18px">
            <strong>Как установить на планшет как приложение:</strong><br/>
            • На <strong>Android (Chrome)</strong>: нажмите три точки в углу → «Добавить на главный экран».<br/>
            • На <strong>iPad (Safari)</strong>: нажмите кнопку «Поделиться» (квадрат со стрелкой) → «На экран „Домой“».
          </div>
        </div>
      </div>
    `;
  }

  function render() {
    const root = document.getElementById('app');
    if (!root) return;

    let bodyHtml = '';
    if (state.activeTab === 'library') bodyHtml = renderLibraryTab();
    else if (state.activeTab === 'shelf') bodyHtml = renderShelfTab();
    else if (state.activeTab === 'lounge') bodyHtml = renderLoungeTab();
    else bodyHtml = renderCornerTab();

    root.innerHTML = `
      <div class="app-shell ${state.activeTab === 'corner' ? 'theme-corner' : ''}">
        <header class="top-bar">
          <div class="brand">
            <img class="brand-icon" src="./images/bear-librarian.jpg" alt="" />
            <h1 class="brand-title">Библиотека Мишки</h1>
          </div>
          <div class="top-actions">
            <button class="pill-btn" data-action="open-settings">${UI_ICONS.settings}<span>Настройки</span></button>
          </div>
        </header>

        <main class="main-content">${bodyHtml}</main>

        <nav class="bottom-nav" aria-label="Основные разделы">
          <button class="nav-btn ${state.activeTab === 'library' ? 'active' : ''}" data-action="nav" data-tab="library">
            ${UI_ICONS.library}
            <span>Библиотека</span>
          </button>
          <button class="nav-btn ${state.activeTab === 'shelf' ? 'active' : ''}" data-action="nav" data-tab="shelf">
            ${UI_ICONS.shelf}
            <span>Мои книги</span>
          </button>
          <button class="nav-btn ${state.activeTab === 'lounge' ? 'active' : ''}" data-action="nav" data-tab="lounge">
            ${UI_ICONS.lounge}
            <span>Гостиная</span>
          </button>
          <button class="nav-btn ${state.activeTab === 'corner' ? 'active' : ''}" data-action="nav" data-tab="corner">
            ${UI_ICONS.corner}
            <span>Уголок отдыха</span>
          </button>
        </nav>
      </div>
      ${renderReaderModal()}
      ${renderCraftModal()}
      ${renderSettingsModal()}
    `;

    // Восстановление фокуса на поиске, если пользователь печатал
    const searchEl = document.getElementById('catalog-search');
    if (searchEl) {
      searchEl.addEventListener('input', (e) => {
        state.searchQuery = e.target.value;
        state.catalogPage = 0;
        render();
        const el = document.getElementById('catalog-search');
        if (el) {
          el.focus();
          el.setSelectionRange(el.value.length, el.value.length);
        }
      });
    }

    const shelfSearchEl = document.getElementById('shelf-search');
    if (shelfSearchEl) {
      shelfSearchEl.addEventListener('input', (e) => {
        state.shelfSearch = e.target.value;
        render();
        const el = document.getElementById('shelf-search');
        if (el) {
          el.focus();
          el.setSelectionRange(el.value.length, el.value.length);
        }
      });
    }

    const fileInput = document.getElementById('book-file-input');
    if (fileInput) {
      fileInput.addEventListener('change', (e) => handleFileUpload(e.target.files));
    }

    const attachInput = document.getElementById('attach-book-file-input');
    if (attachInput) {
      attachInput.addEventListener('change', (e) => handleAttachFile(e.target.files));
    }
  }

  // Делегирование всех кликов
  document.addEventListener('click', async (e) => {
    const target = e.target.closest('[data-action]');
    if (!target) return;
    const action = target.dataset.action;
    const data = getData();

    switch (action) {
      case 'nav':
        state.activeTab = target.dataset.tab;
        window.scrollTo({ top: 0, behavior: 'smooth' });
        render();
        break;
      case 'tap-bear':
      case 'bear-cheer':
        state.bearSpeech = pickRandom(
          [...data.bearPhrases.tapReactions, ...data.bearPhrases.libraryEncouragements],
          state.bearSpeech
        );
        render();
        break;
      case 'tap-bear-corner':
      case 'next-corner-talk': {
        const list = (data.bearTalks && data.bearTalks[state.cornerTopic]) || [];
        if (list.length > 0) {
          state.cornerTalk = pickRandom(list, state.cornerTalk);
        } else {
          state.cornerSpeech = pickRandom(data.bearPhrases.restingPhrases, state.cornerSpeech);
        }
        render();
        break;
      }
      case 'select-corner-topic': {
        state.cornerTopic = target.dataset.topic;
        const list = (data.bearTalks && data.bearTalks[state.cornerTopic]) || [];
        state.cornerTalk = list.length > 0 ? pickRandom(list, state.cornerTalk) : null;
        render();
        break;
      }
      case 'random-craft-suggestion': {
        const allCrafts = (data.craftPatterns || []).filter((c) => c.type !== 'embroidery');
        if (allCrafts.length > 0) {
          state.activeCraftModal = pickRandom(allCrafts, state.activeCraftModal);
          render();
        }
        break;
      }
      case 'scroll-to-crafts': {
        document.getElementById('corner-crafts-anchor')?.scrollIntoView({ behavior: 'smooth' });
        break;
      }
      case 'lib-subtab':
        state.librarySubTab = target.dataset.tab;
        state.genreFilter = 'all';
        state.onlyBundled = false;
        state.catalogPage = 0;
        pickNewFeatured();
        render();
        break;
      case 'genre-filter':
        state.genreFilter = target.dataset.genre;
        state.catalogPage = 0;
        pickNewFeatured();
        render();
        break;
      case 'toggle-only-bundled':
        state.onlyBundled = !state.onlyBundled;
        state.catalogPage = 0;
        pickNewFeatured();
        render();
        break;
      case 'mood-filter':
        state.moodFilter = target.dataset.mood;
        state.catalogPage = 0;
        pickNewFeatured();
        render();
        break;
      case 'clear-search':
        state.searchQuery = '';
        state.catalogPage = 0;
        render();
        break;
      case 'another-featured':
        pickNewFeatured();
        state.bearSpeech = pickRandom(data.bearPhrases.libraryEncouragements, state.bearSpeech);
        render();
        break;
      case 'toggle-wish': {
        const id = target.dataset.id;
        const kind = target.dataset.kind;
        toggleWishlist({ id, _kind: kind });
        break;
      }
      case 'read-catalog-book':
        await readCatalogBook(target.dataset.id);
        break;
      case 'attach-book-file':
        state.attachingBookId = target.dataset.id;
        document.getElementById('attach-book-file-input')?.click();
        break;
      case 'toggle-read':
        toggleRead(target.dataset.id);
        break;
      case 'cat-page':
        state.catalogPage += Number(target.dataset.delta);
        window.scrollTo({ top: 260, behavior: 'smooth' });
        render();
        break;
      case 'trigger-upload':
        document.getElementById('book-file-input')?.click();
        break;
      case 'shelf-filter':
        state.shelfFilter = target.dataset.filter;
        render();
        break;
      case 'clear-shelf-search':
        state.shelfSearch = '';
        render();
        break;
      case 'toggle-shelf-status': {
        const book = state.storedBooks.find((b) => b.id === target.dataset.id);
        if (book && book.hasFullText !== false) {
          const nextStatus = book.status === 'finished' ? 'reading' : 'finished';
          await window.LibraryStorage.updateBookProgress(book.id, book.currentPage || 0, nextStatus);
          state.storedBooks = await window.LibraryStorage.getAllBooks();
          showToast(
            nextStatus === 'finished'
              ? `«${book.title}» отмечена как прочитанная`
              : `«${book.title}» возвращена в чтение`
          );
          render();
        }
        break;
      }
      case 'open-book': {
        const book = state.storedBooks.find((b) => b.id === target.dataset.id);
        if (book) await openReader(book);
        break;
      }
      case 'delete-book': {
        const book = state.storedBooks.find((b) => b.id === target.dataset.id);
        if (book && confirm(`Убрать книгу «${book.title}» с полки?`)) {
          await window.LibraryStorage.deleteBook(book.id);
          state.storedBooks = await window.LibraryStorage.getAllBooks();
          showToast('Книга убрана с полки');
          render();
        }
        break;
      }
      case 'close-reader':
        state.activeReaderBook = null;
        state.readerPages = [];
        render();
        break;
      case 'reader-prev':
        goReaderPage(-1);
        break;
      case 'reader-next':
        goReaderPage(1);
        break;
      case 'font-inc':
        changeFontSize(2);
        break;
      case 'font-dec':
        changeFontSize(-2);
        break;
      case 'cycle-theme':
        cycleReaderTheme();
        break;
      case 'corner-subtab':
        state.cornerSubTab = target.dataset.tab;
        render();
        break;
      case 'tap-bear-lounge':
        state.loungeSpeech = pickRandom(LOUNGE_SPEECHES, state.loungeSpeech);
        render();
        break;
      case 'lounge-filter': {
        state.loungeFilter = target.dataset.filter;
        const pool = getFilteredLounge();
        state.featuredLoungeItem = pool.length > 0 ? pool[0] : null;
        render();
        break;
      }
      case 'another-lounge': {
        const all = data.culturalLounge || [];
        const pool = getFilteredLounge();
        const src = pool.length > 0 ? pool : all;
        if (src.length > 0) {
          state.featuredLoungeItem = pickRandom(src, state.featuredLoungeItem);
          window.scrollTo({ top: 180, behavior: 'smooth' });
        }
        render();
        break;
      }
      case 'toggle-fav-lounge': {
        const favs = getLoungeFavorites();
        const id = target.dataset.id;
        const idx = favs.indexOf(id);
        if (idx >= 0) {
          favs.splice(idx, 1);
          showToast('Убрано из любимых площадок');
        } else {
          favs.push(id);
          showToast('Добавлено в любимые площадки ★');
        }
        window.LibraryStorage.savePrefs(state.prefs);
        render();
        break;
      }
      case 'next-quote':
        state.quoteIndex++;
        render();
        break;
      case 'open-craft':
        state.activeCraftModal = (data.craftPatterns || []).find((c) => c.id === target.dataset.id) || null;
        render();
        break;
      case 'close-craft':
        state.activeCraftModal = null;
        render();
        break;
      case 'close-craft-backdrop':
        if (e.target === target) {
          state.activeCraftModal = null;
          render();
        }
        break;
      case 'open-settings':
        state.storageStats = await window.LibraryStorage.getStorageStats();
        state.showSettingsModal = true;
        render();
        break;
      case 'close-settings':
        state.showSettingsModal = false;
        render();
        break;
      case 'close-settings-backdrop':
        if (e.target === target) {
          state.showSettingsModal = false;
          render();
        }
        break;
      case 'save-bear-name': {
        const val = document.getElementById('bear-name-input')?.value?.trim();
        if (val) {
          state.prefs.bearName = val;
          window.LibraryStorage.savePrefs(state.prefs);
          showToast(`Теперь мишку зовут ${val}!`);
        }
        state.showSettingsModal = false;
        render();
        break;
      }
    }
  });

  // Инициализация
  async function init() {
    state.bearSpeech = getTimeGreeting();
    state.cornerSpeech = pickRandom(getData().bearPhrases.restingPhrases);
    state.loungeSpeech = pickRandom(LOUNGE_SPEECHES);
    state.storedBooks = await window.LibraryStorage.getAllBooks();
    pickNewFeatured();
    render();

    if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    }
  }

  window.addEventListener('DOMContentLoaded', init);
})();
