// Винтажные иллюстрированные обложки книг (SVG) и иллюстрации жанров
window.BookCovers = (function () {
  const PALETTES = [
    { bg: '#7D3B32', bg2: '#5B2821', foil: '#F1D49A', ink: '#FFF6E6' }, // вишнёвый бархат
    { bg: '#2F4D47', bg2: '#1F3531', foil: '#E7CFA0', ink: '#F6F3EA' }, // изумрудное сукно
    { bg: '#3B4F6B', bg2: '#273549', foil: '#EED4A0', ink: '#F5F4EE' }, // глубокий сапфир
    { bg: '#6E4A2D', bg2: '#4D331E', foil: '#F2D399', ink: '#FFF7E8' }, // коньячная кожа
    { bg: '#5B4666', bg2: '#3F3047', foil: '#EED4AE', ink: '#FAF3FA' }, // сливовый шёлк
    { bg: '#4E6348', bg2: '#354531', foil: '#ECDAAB', ink: '#F6F8F1' }, // шалфейный переплёт
    { bg: '#925838', bg2: '#6B3D24', foil: '#F6DCAA', ink: '#FFF8EC' }, // терракота
    { bg: '#3F5864', bg2: '#2B3D46', foil: '#EBD3A2', ink: '#F3F6F7' }, // морская лазурь
    { bg: '#7B5C35', bg2: '#584022', foil: '#F5DDA8', ink: '#FFF9EC' }, // медовый лён
    { bg: '#6D3E4D', bg2: '#4C2A35', foil: '#F1D2A8', ink: '#FCF2F4' }, // старая роза
    { bg: '#4A5240', bg2: '#33382C', foil: '#E8D19F', ink: '#F5F5EE' }, // оливковый бархат
    { bg: '#5C4438', bg2: '#3F2E25', foil: '#EED09A', ink: '#FAF3EA' }, // какао и золото
    { bg: '#35505C', bg2: '#23363F', foil: '#EED6A5', ink: '#F2F6F7' }, // ночной фьорд
    { bg: '#844F3B', bg2: '#5E3628', foil: '#F5D9A5', ink: '#FFF6EA' }  // осенняя охра
  ];

  const GENRE_META = {
    // Художественная литература
    'Русская классика': {
      image: './images/genre-russian-classic.jpg',
      subtitle: 'Золотой век, душевная глубина и живое русское слово',
      emblem: 'quill'
    },
    'Зарубежная классика': {
      image: './images/genre-world-classic.jpg',
      subtitle: 'Любимые романы мира, проверенные временем и поколениями читателей',
      emblem: 'book'
    },
    'Душевный роман': {
      image: './images/genre-healing.jpg',
      subtitle: 'Тёплые человеческие судьбы, светлая надежда и уютный вечер',
      emblem: 'cup'
    },
    'Семейная сага': {
      image: './images/genre-family.jpg',
      subtitle: 'Истории поколений, старинные дома, верность и семейная память',
      emblem: 'tree'
    },
    'Уютный детектив': {
      image: './images/genre-detective.jpg',
      subtitle: 'Остроумные загадки в английских гостиных без суеты и жестокости',
      emblem: 'lens'
    },
    'Исторический роман': {
      image: './images/genre-world-classic.jpg',
      subtitle: 'Минувшие эпохи, рыцарская честь, дворцы и большие судьбы',
      emblem: 'crown'
    },
    'Приключения и путешествия': {
      image: './images/genre-adventure.jpg',
      subtitle: 'Паруса на горизонте, дальние страны, тайны и добрые открытия',
      emblem: 'compass'
    },
    'Рассказы и повести': {
      image: './images/genre-russian-classic.jpg',
      subtitle: 'Короткие жемчужины прозы для одного тихого вечера',
      emblem: 'leaf'
    },
    'Поэзия и драматургия': {
      image: './images/genre-poetry.jpg',
      subtitle: 'Музыкальные стихи и бессмертные пьесы для чтения вслух',
      emblem: 'lyre'
    },

    // Современная проза
    'Исцеляющая проза': {
      image: './images/genre-healing.jpg',
      subtitle: 'Ласковые истории про книжные лавки, кошек, чай и второе дыхание',
      emblem: 'cat'
    },
    'Уютные истории и книги о книгах': {
      image: './images/genre-world-classic.jpg',
      subtitle: 'Атмосфера маленьких магазинчиков, писем, пекарен и добрых встреч',
      emblem: 'book'
    },
    'Современная русская проза': {
      image: './images/genre-russian-classic.jpg',
      subtitle: 'Живые судьбы, тепло родного дома и узнаваемые интонации',
      emblem: 'quill'
    },
    'Размышления о жизни': {
      image: './images/genre-poetry.jpg',
      subtitle: 'Мудрые и светлые книги о главном, о памяти и благодарности',
      emblem: 'star'
    },
    'Современные семейные саги': {
      image: './images/genre-family.jpg',
      subtitle: 'Переплетения судеб, домашние тайны и нежная связь поколений',
      emblem: 'tree'
    },
    'Уютный современный детектив': {
      image: './images/genre-detective.jpg',
      subtitle: 'Обаятельные сыщики, книжные клубы и тихие городские тайны',
      emblem: 'lens'
    },
    'Природа, путешествия и мемуары': {
      image: './images/genre-adventure.jpg',
      subtitle: 'Солнечные страны, сельские сады, животные и живые воспоминания',
      emblem: 'compass'
    },
    'Светлые повести и рассказы': {
      image: './images/genre-healing.jpg',
      subtitle: 'Небольшие тёплые истории, после которых хочется улыбнуться',
      emblem: 'blossom'
    },
    'Добавлено с компьютера': {
      image: './images/genre-healing.jpg',
      subtitle: 'Ваши собственные файлы книг, добавленные через import-books.bat',
      emblem: 'book'
    },

    // Искусство
    'История искусств': {
      image: './images/genre-art.jpg',
      subtitle: 'Путешествие через века мировой культуры и красоты',
      emblem: 'palette'
    },
    'Биографии художников': {
      image: './images/genre-art.jpg',
      subtitle: 'Письма, дневники и удивительные судьбы великих мастеров',
      emblem: 'quill'
    },
    'Живопись': {
      image: './images/genre-art.jpg',
      subtitle: 'Тайны света, цвета, композиции и любимых полотен',
      emblem: 'palette'
    },
    'Архитектура': {
      image: './images/genre-world-classic.jpg',
      subtitle: 'Храмы, дворцы, соборы и гармония камня',
      emblem: 'column'
    },
    'Музеи и шедевры': {
      image: './images/genre-art.jpg',
      subtitle: 'Эрмитаж, Третьяковка, Пушкинский музей и сокровища мира',
      emblem: 'column'
    },
    'Декоративное искусство': {
      image: './images/genre-family.jpg',
      subtitle: 'Фарфор, кружево, роспись, усадебные сады и народные ремёсла',
      emblem: 'blossom'
    },
    'Музыка и театр': {
      image: './images/genre-poetry.jpg',
      subtitle: 'Композиторы, великие артисты, опера, балет и тайна сцены',
      emblem: 'lyre'
    }
  };

  const TAB_DEFAULTS = {
    art: {
      image: './images/genre-art.jpg',
      title: 'Мир искусства и красоты',
      subtitle: '200 книг о живописи, музеях, архитектуре, музыке и великих мастерах'
    },
    fiction: {
      image: './images/genre-russian-classic.jpg',
      title: 'Художественная литература',
      subtitle: '500 лучших романов, повестей, стихов и сказок — русская и мировая классика'
    },
    contemporary: {
      image: './images/genre-healing.jpg',
      title: 'Современная проза для души',
      subtitle: '300 тёплых книг для уюта, размышлений о жизни и тихого отдыха'
    },
    movies: {
      image: './images/genre-world-classic.jpg',
      title: 'Добрые фильмы',
      subtitle: 'Золотая коллекция любимых фильмов для спокойного вечернего просмотра'
    },
    wishlist: {
      image: './images/genre-family.jpg',
      title: 'Мой список «Хочу»',
      subtitle: 'Все отложенные вами книги в одном уютном месте'
    }
  };

  function hashStr(str) {
    let h = 2166136261;
    const s = String(str || '');
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function escapeSvg(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function wrapTitleLines(title, maxChars, maxLines) {
    const clean = String(title || '').replace(/\s+/g, ' ').trim();
    const words = clean.split(' ');
    const lines = [];
    let current = '';
    for (let i = 0; i < words.length; i++) {
      const w = words[i];
      const next = current ? current + ' ' + w : w;
      if (next.length <= maxChars) {
        current = next;
      } else {
        if (current) lines.push(current);
        current = w;
        if (lines.length === maxLines - 1) {
          const rest = [current, ...words.slice(i + 1)].join(' ');
          lines.push(rest.length > maxChars ? rest.slice(0, maxChars - 1).trim() + '…' : rest);
          return lines;
        }
      }
    }
    if (current) lines.push(current);
    return lines.slice(0, maxLines);
  }

  function shortAuthor(author) {
    const s = String(author || '').trim();
    if (!s) return '';
    if (s.length <= 22) return s;
    const parts = s.split(' ');
    return parts.length >= 2 ? parts[parts.length - 1] : s.slice(0, 20) + '…';
  }

  function emblemSvg(type, foil) {
    const stroke = `stroke="${foil}" stroke-width="1.35" fill="none" stroke-linecap="round" stroke-linejoin="round"`;
    switch (type) {
      case 'quill':
        return `<path ${stroke} d="M-8 8 L6 -7 C8 -9 10 -6 8 -4 C4 0 0 3 -5 5 Z"/><path ${stroke} d="M-8 8 L-10 10"/>`;
      case 'cup':
        return `<path ${stroke} d="M-7 -2 H5 V3 A6 6 0 0 1 -7 3 Z"/><path ${stroke} d="M5 -1 H7.5 A2.5 2.5 0 0 1 7.5 3.5 H5"/><path ${stroke} d="M-4 -6 V-4 M0 -7 V-4 M3 -6 V-4"/>`;
      case 'lens':
        return `<circle ${stroke} cx="-2" cy="-2" r="5.5"/><path ${stroke} d="M2.2 2.2 L7.5 7.5"/>`;
      case 'compass':
        return `<circle ${stroke} cx="0" cy="0" r="7.5"/><polygon fill="${foil}" opacity="0.85" points="0,-5 2.2,0 0,5 -2.2,0"/>`;
      case 'tree':
        return `<circle ${stroke} cx="0" cy="-3" r="5.5"/><path ${stroke} d="M0 2.5 V8.5 M-3.5 8.5 H3.5"/>`;
      case 'palette':
        return `<path ${stroke} d="M0 -7 A7.5 7 0 1 0 6.5 3 C5.5 1 3 1 3 -1 C3 -3 5 -4 4 -6 A7 7 0 0 0 0 -7 Z"/><circle cx="-3.2" cy="-2" r="1" fill="${foil}"/><circle cx="-1" cy="-4.2" r="1" fill="${foil}"/><circle cx="-3" cy="2" r="1" fill="${foil}"/>`;
      case 'column':
        return `<path ${stroke} d="M-7 -5 H7 M-5 -5 V6 M0 -5 V6 M5 -5 V6 M-8 6 H8 M-6 -7.5 L0 -10 L6 -7.5"/>`;
      case 'lyre':
        return `<path ${stroke} d="M-6 -6 C-6 2 -3 5 0 5 C3 5 6 2 6 -6 M-4 -6 H4 M0 -6 V5 M-3.5 7.5 H3.5"/>`;
      case 'crown':
        return `<path ${stroke} d="M-7 5 L-8 -3 L-3 1 L0 -5 L3 1 L8 -3 L7 5 Z"/>`;
      case 'cat':
        return `<path ${stroke} d="M-6 5 V-2 L-5 -7 L-1.5 -4 H1.5 L5 -7 L6 -2 V5 A6 4 0 0 1 -6 5 Z"/><circle cx="-2.2" cy="0.5" r="0.8" fill="${foil}"/><circle cx="2.2" cy="0.5" r="0.8" fill="${foil}"/>`;
      case 'blossom':
        return `<circle cx="0" cy="0" r="2" fill="${foil}"/><path ${stroke} d="M0 -2 C-2.5 -7 2.5 -7 0 -2 M0 2 C-2.5 7 2.5 7 0 2 M-2 0 C-7 -2.5 -7 2.5 -2 0 M2 0 C7 -2.5 7 2.5 2 0"/>`;
      case 'leaf':
        return `<path ${stroke} d="M-6 6 C-6 -4 1 -8 7 -7 C8 -1 4 6 -6 6 Z"/><path ${stroke} d="M-6 6 L3 -3"/>`;
      case 'star':
        return `<polygon ${stroke} points="0,-7.5 2,-2 7.5,-2 3,1.5 4.8,7 0,3.8 -4.8,7 -3,1.5 -7.5,-2 -2,-2"/>`;
      default:
        return `<path ${stroke} d="M-6.5 -5 H0 V6 H-6.5 Z M0 -5 H6.5 V6 H0 Z"/>`;
    }
  }

  function renderCover(book, size) {
    const isFeatured = size === 'featured';
    const w = isFeatured ? 156 : 86;
    const h = isFeatured ? 226 : 126;
    const seed = hashStr((book.id || '') + '|' + (book.title || ''));
    const pal = PALETTES[seed % PALETTES.length];
    const meta = GENRE_META[book.subgenre] || { emblem: 'book' };
    const gradId = `bcg-${seed % 99999}-${isFeatured ? 'f' : 'c'}`;

    const lines = wrapTitleLines(book.title, isFeatured ? 15 : 11, isFeatured ? 3 : 3);
    const titleFont = isFeatured ? (lines.length >= 3 ? 13 : 15) : (lines.length >= 3 ? 8.8 : 9.6);
    const lineStep = isFeatured ? 16 : 10.5;
    const titleStartY = isFeatured ? (lines.length === 1 ? 82 : lines.length === 2 ? 74 : 66) : (lines.length === 1 ? 47 : lines.length === 2 ? 42 : 37);

    const titleSvg = lines
      .map(
        (ln, i) =>
          `<text x="${w / 2 + 3}" y="${titleStartY + i * lineStep}" text-anchor="middle" font-family="Georgia, 'Lora', serif" font-weight="700" font-size="${titleFont}" fill="${pal.ink}">${escapeSvg(ln)}</text>`
      )
      .join('');

    const author = shortAuthor(book.author);
    const authorY = isFeatured ? h - 26 : h - 14;
    const authorFont = isFeatured ? 10 : 6.7;
    const emblemScale = isFeatured ? 1.15 : 0.72;
    const emblemY = isFeatured ? 150 : 88;

    return `<svg class="book-cover-svg ${isFeatured ? 'featured-cover-svg' : ''}" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="Обложка: ${escapeSvg(book.title)}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="${gradId}" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="${pal.bg}"/>
          <stop offset="100%" stop-color="${pal.bg2}"/>
        </linearGradient>
      </defs>
      <rect x="0" y="0" width="${w}" height="${h}" rx="${isFeatured ? 9 : 6}" fill="url(#${gradId})"/>
      <rect x="0" y="0" width="${isFeatured ? 12 : 7}" height="${h}" rx="${isFeatured ? 4 : 3}" fill="#000000" opacity="0.24"/>
      <line x1="${isFeatured ? 12 : 7}" y1="0" x2="${isFeatured ? 12 : 7}" y2="${h}" stroke="${pal.foil}" stroke-opacity="0.32" stroke-width="1"/>
      <rect x="${isFeatured ? 18 : 11}" y="${isFeatured ? 10 : 6}" width="${w - (isFeatured ? 26 : 16)}" height="${h - (isFeatured ? 20 : 12)}" rx="${isFeatured ? 4 : 2.5}" fill="none" stroke="${pal.foil}" stroke-opacity="0.72" stroke-width="${isFeatured ? 1.2 : 0.9}"/>
      <rect x="${isFeatured ? 22 : 13.5}" y="${isFeatured ? 14 : 8.5}" width="${w - (isFeatured ? 34 : 21)}" height="${h - (isFeatured ? 28 : 17)}" rx="${isFeatured ? 2.5 : 1.5}" fill="none" stroke="${pal.foil}" stroke-opacity="0.35" stroke-width="0.6"/>
      ${book.year ? `<text x="${w / 2 + 3}" y="${isFeatured ? 33 : 20}" text-anchor="middle" font-family="Georgia, serif" font-size="${isFeatured ? 9.5 : 6.4}" letter-spacing="1" fill="${pal.foil}" opacity="0.88">${escapeSvg(book.year)}</text>` : ''}
      ${titleSvg}
      <g transform="translate(${w / 2 + 3}, ${emblemY}) scale(${emblemScale})" opacity="0.88">${emblemSvg(meta.emblem, pal.foil)}</g>
      <text x="${w / 2 + 3}" y="${authorY}" text-anchor="middle" font-family="Georgia, serif" font-style="italic" font-size="${authorFont}" fill="${pal.foil}" opacity="0.95">${escapeSvg(author)}</text>
    </svg>`;
  }

  function getGenreMeta(subgenre, tab) {
    if (subgenre && subgenre !== 'all' && GENRE_META[subgenre]) {
      return {
        image: GENRE_META[subgenre].image,
        title: subgenre,
        subtitle: GENRE_META[subgenre].subtitle
      };
    }
    return TAB_DEFAULTS[tab] || TAB_DEFAULTS.fiction;
  }

  return { renderCover, getGenreMeta };
})();
