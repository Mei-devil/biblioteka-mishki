// Парсер электронных книг (FB2, TXT, HTML, EPUB) без внешних зависимостей
window.BookParser = (function () {
  const COVER_COLORS = [
    '#C26D47',
    '#8B5A2B',
    '#6E8565',
    '#9E6B52',
    '#7A6A8F',
    '#B38240',
    '#5C7878',
    '#A45D5D'
  ];

  function pickCoverColor(seedStr) {
    let hash = 0;
    for (let i = 0; i < seedStr.length; i++) {
      hash = (hash * 31 + seedStr.charCodeAt(i)) >>> 0;
    }
    return COVER_COLORS[hash % COVER_COLORS.length];
  }

  function decodeBufferSmart(buffer, explicitEncoding) {
    if (explicitEncoding) {
      try {
        return new TextDecoder(explicitEncoding).decode(buffer);
      } catch {
        // fallback below
      }
    }
    // Сначала пробуем UTF-8 с проверкой ошибок
    try {
      return new TextDecoder('utf-8', { fatal: true }).decode(buffer);
    } catch {
      // Если не UTF-8, для русских книг чаще всего windows-1251
      try {
        return new TextDecoder('windows-1251').decode(buffer);
      } catch {
        return new TextDecoder('utf-8').decode(buffer);
      }
    }
  }

  function parseFB2(buffer, fallbackTitle) {
    // Проверяем заголовок XML на encoding="windows-1251"
    const headStr = new TextDecoder('ascii').decode(buffer.slice(0, 200));
    const encMatch = headStr.match(/encoding=["']([^"']+)["']/i);
    const xmlText = decodeBufferSmart(buffer, encMatch ? encMatch[1] : null);

    const parser = new DOMParser();
    const doc = parser.parseFromString(xmlText, 'application/xml');

    const titleNode = doc.querySelector('title-info book-title') || doc.querySelector('book-title');
    const firstName = doc.querySelector('title-info author first-name')?.textContent?.trim() || '';
    const lastName = doc.querySelector('title-info author last-name')?.textContent?.trim() || '';
    const title = titleNode?.textContent?.trim() || fallbackTitle;
    const author = [firstName, lastName].filter(Boolean).join(' ') || 'Автор не указан';

    const body = doc.querySelector('body');
    const paragraphs = [];
    if (body) {
      const nodes = body.querySelectorAll('title, subtitle, p, v, empty-line');
      nodes.forEach((el) => {
        if (el.tagName.toLowerCase() === 'empty-line') {
          paragraphs.push('');
        } else {
          const text = el.textContent.replace(/\s+/g, ' ').trim();
          if (text) paragraphs.push(text);
        }
      });
    }

    const content = paragraphs.length > 0 ? paragraphs.join('\n\n') : xmlText.replace(/<[^>]+>/g, ' ').trim();
    return { title, author, format: 'fb2', content };
  }

  function parseHTML(buffer, fallbackTitle) {
    const htmlText = decodeBufferSmart(buffer);
    const parser = new DOMParser();
    const doc = parser.parseFromString(htmlText, 'text/html');
    const title = doc.querySelector('title')?.textContent?.trim() || fallbackTitle;
    doc.querySelectorAll('script, style').forEach((el) => el.remove());

    const blocks = [];
    doc.body?.querySelectorAll('h1, h2, h3, p, div').forEach((el) => {
      if (el.tagName === 'DIV' && el.querySelector('p, div')) return;
      const t = el.textContent.replace(/\s+/g, ' ').trim();
      if (t) blocks.push(t);
    });
    const content = blocks.length > 0 ? blocks.join('\n\n') : (doc.body?.textContent || '').trim();
    return { title, author: 'Из файла', format: 'html', content };
  }

  // Лёгкий встроенный распаковщик EPUB (ZIP + DecompressionStream)
  async function parseEPUB(buffer, fallbackTitle) {
    const view = new DataView(buffer);
    const bytes = new Uint8Array(buffer);
    const entries = {};

    // Ищем End of Central Directory (0x06054b50)
    let eocdOffset = -1;
    for (let i = bytes.length - 22; i >= Math.max(0, bytes.length - 65557); i--) {
      if (view.getUint32(i, true) === 0x06054b50) {
        eocdOffset = i;
        break;
      }
    }
    if (eocdOffset === -1) {
      throw new Error('Файл EPUB повреждён или не является ZIP-архивом');
    }

    const cdOffset = view.getUint32(eocdOffset + 16, true);
    const cdCount = view.getUint16(eocdOffset + 10, true);
    let ptr = cdOffset;

    for (let i = 0; i < cdCount; i++) {
      if (view.getUint32(ptr, true) !== 0x02014b50) break;
      const method = view.getUint16(ptr + 10, true);
      const compSize = view.getUint32(ptr + 20, true);
      const nameLen = view.getUint16(ptr + 28, true);
      const extraLen = view.getUint16(ptr + 30, true);
      const commentLen = view.getUint16(ptr + 32, true);
      const localHeaderOffset = view.getUint32(ptr + 42, true);
      const name = new TextDecoder('utf-8').decode(bytes.slice(ptr + 46, ptr + 46 + nameLen));

      const lhNameLen = view.getUint16(localHeaderOffset + 26, true);
      const lhExtraLen = view.getUint16(localHeaderOffset + 28, true);
      const dataStart = localHeaderOffset + 30 + lhNameLen + lhExtraLen;
      const rawData = bytes.slice(dataStart, dataStart + compSize);

      entries[name] = { method, rawData };
      ptr += 46 + nameLen + extraLen + commentLen;
    }

    async function readEntryText(path) {
      const entry = entries[path];
      if (!entry) return '';
      if (entry.method === 0) {
        return new TextDecoder('utf-8').decode(entry.rawData);
      }
      if (entry.method === 8 && typeof DecompressionStream !== 'undefined') {
        const ds = new DecompressionStream('deflate-raw');
        const stream = new Blob([entry.rawData]).stream().pipeThrough(ds);
        const ab = await new Response(stream).arrayBuffer();
        return new TextDecoder('utf-8').decode(ab);
      }
      return '';
    }

    let title = fallbackTitle;
    let author = 'Из файла EPUB';
    const htmlFiles = [];

    const containerXml = await readEntryText('META-INF/container.xml');
    let opfPath = '';
    if (containerXml) {
      const m = containerXml.match(/full-path=["']([^"']+)["']/i);
      if (m) opfPath = m[1];
    }

    if (opfPath && entries[opfPath]) {
      const opfDir = opfPath.includes('/') ? opfPath.slice(0, opfPath.lastIndexOf('/') + 1) : '';
      const opfText = await readEntryText(opfPath);
      const doc = new DOMParser().parseFromString(opfText, 'application/xml');
      const t = doc.querySelector('title')?.textContent?.trim();
      const c = doc.querySelector('creator')?.textContent?.trim();
      if (t) title = t;
      if (c) author = c;

      const manifest = {};
      doc.querySelectorAll('manifest item').forEach((item) => {
        manifest[item.getAttribute('id')] = opfDir + item.getAttribute('href');
      });
      doc.querySelectorAll('spine itemref').forEach((ref) => {
        const href = manifest[ref.getAttribute('idref')];
        if (href) htmlFiles.push(href);
      });
    } else {
      Object.keys(entries)
        .filter((k) => /\.(xhtml|html|htm)$/i.test(k))
        .sort()
        .forEach((k) => htmlFiles.push(k));
    }

    const paragraphs = [];
    for (const file of htmlFiles) {
      const html = await readEntryText(file);
      if (!html) continue;
      const doc = new DOMParser().parseFromString(html, 'text/html');
      doc.querySelectorAll('h1, h2, h3, p').forEach((el) => {
        const t = el.textContent.replace(/\s+/g, ' ').trim();
        if (t) paragraphs.push(t);
      });
    }

    if (paragraphs.length === 0) {
      throw new Error('Не удалось прочитать текст из EPUB. Попробуйте формат FB2 или TXT.');
    }

    return { title, author, format: 'epub', content: paragraphs.join('\n\n') };
  }

  async function parseFile(file) {
    const ext = (file.name.split('.').pop() || '').toLowerCase();
    const fallbackTitle = file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim();
    const buffer = await file.arrayBuffer();

    let parsed;
    if (ext === 'fb2') {
      parsed = parseFB2(buffer, fallbackTitle);
    } else if (ext === 'epub') {
      parsed = await parseEPUB(buffer, fallbackTitle);
    } else if (ext === 'html' || ext === 'htm') {
      parsed = parseHTML(buffer, fallbackTitle);
    } else {
      const text = decodeBufferSmart(buffer).replace(/\r\n/g, '\n').trim();
      parsed = {
        title: fallbackTitle,
        author: 'Личная библиотека',
        format: 'txt',
        content: text
      };
    }

    return {
      id: 'book-' + Date.now() + '-' + Math.random().toString(36).slice(2, 7),
      title: parsed.title || fallbackTitle,
      author: parsed.author || 'Автор не указан',
      format: parsed.format,
      content: parsed.content,
      addedAt: Date.now(),
      status: 'reading',
      currentPage: 0,
      coverColor: pickCoverColor(parsed.title || fallbackTitle)
    };
  }

  // Разбивка текста на комфортные страницы для чтения на планшете
  function paginateText(content, charsPerPage) {
    const paragraphs = content
      .split(/\n{2,}/)
      .map((p) => p.trim())
      .filter(Boolean);

    const pages = [];
    let current = [];
    let currentLen = 0;

    for (const p of paragraphs) {
      if (currentLen + p.length > charsPerPage && current.length > 0) {
        pages.push(current);
        current = [p];
        currentLen = p.length;
      } else {
        current.push(p);
        currentLen += p.length + 40;
      }
    }
    if (current.length > 0) pages.push(current);
    if (pages.length === 0) pages.push(['Книга пуста.']);
    return pages;
  }

  return { parseFile, paginateText, pickCoverColor };
})();
