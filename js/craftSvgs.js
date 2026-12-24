// Визуальные схемы вязания салфеток и мотивов вышивки (SVG)
window.CraftSvgs = (function () {
  function doilyFlower() {
    let petals = '';
    for (let i = 0; i < 8; i++) {
      const a = i * 45;
      petals += `<ellipse cx="100" cy="48" rx="14" ry="30" fill="none" stroke="#8B5A2B" stroke-width="2.2" transform="rotate(${a} 100 100)"/>`;
      petals += `<circle cx="100" cy="22" r="4.5" fill="none" stroke="#C26D47" stroke-width="2" transform="rotate(${a} 100 100)"/>`;
    }
    return `<svg viewBox="0 0 200 200" width="100%" height="100%">
      <circle cx="100" cy="100" r="88" fill="none" stroke="#D99B43" stroke-width="1.8" stroke-dasharray="5 4"/>
      <circle cx="100" cy="100" r="14" fill="none" stroke="#8B5A2B" stroke-width="2.5"/>
      <circle cx="100" cy="100" r="5" fill="#C26D47"/>
      ${petals}
    </svg>`;
  }

  function doilyStar() {
    let rays = '';
    for (let i = 0; i < 12; i++) {
      const a = i * 30;
      rays += `<path d="M100 84 L106 46 L100 22 L94 46 Z" fill="none" stroke="#8B5A2B" stroke-width="1.8" transform="rotate(${a} 100 100)"/>`;
      rays += `<circle cx="100" cy="16" r="3" fill="#C26D47" transform="rotate(${a} 100 100)"/>`;
    }
    return `<svg viewBox="0 0 200 200" width="100%" height="100%">
      <circle cx="100" cy="100" r="18" fill="none" stroke="#C26D47" stroke-width="2.2"/>
      <circle cx="100" cy="100" r="54" fill="none" stroke="#D99B43" stroke-width="1.6" stroke-dasharray="4 4"/>
      ${rays}
    </svg>`;
  }

  function doilyLace() {
    let arches = '';
    for (let i = 0; i < 10; i++) {
      const a = i * 36;
      arches += `<path d="M84 36 Q100 10 116 36" fill="none" stroke="#8B5A2B" stroke-width="2.2" transform="rotate(${a} 100 100)"/>`;
      arches += `<path d="M90 60 Q100 42 110 60" fill="none" stroke="#C26D47" stroke-width="1.8" transform="rotate(${a} 100 100)"/>`;
      arches += `<line x1="100" y1="82" x2="100" y2="54" stroke="#B88652" stroke-width="1.6" transform="rotate(${a} 100 100)"/>`;
    }
    return `<svg viewBox="0 0 200 200" width="100%" height="100%">
      <circle cx="100" cy="100" r="20" fill="none" stroke="#8B5A2B" stroke-width="2.2"/>
      <circle cx="100" cy="100" r="64" fill="none" stroke="#D99B43" stroke-width="1.5"/>
      ${arches}
    </svg>`;
  }

  function doilyHeart() {
    let hearts = '';
    for (let i = 0; i < 6; i++) {
      const a = i * 60;
      hearts += `<path d="M100 66 C92 50 74 52 74 68 C74 82 100 94 100 94 C100 94 126 82 126 68 C126 52 108 50 100 66 Z" fill="none" stroke="#C26D47" stroke-width="2" transform="rotate(${a} 100 100) translate(0 -30)"/>`;
    }
    return `<svg viewBox="0 0 200 200" width="100%" height="100%">
      <circle cx="100" cy="100" r="88" fill="none" stroke="#8B5A2B" stroke-width="2" stroke-dasharray="6 4"/>
      <circle cx="100" cy="100" r="14" fill="none" stroke="#8B5A2B" stroke-width="2"/>
      ${hearts}
    </svg>`;
  }

  function embroideryRose() {
    return `<svg viewBox="0 0 200 200" width="100%" height="100%">
      <circle cx="100" cy="100" r="86" fill="none" stroke="#B88652" stroke-width="6"/>
      <circle cx="100" cy="100" r="78" fill="none" stroke="#D99B43" stroke-width="1.5" stroke-dasharray="4 4"/>
      <path d="M100 155 Q100 120 100 95" stroke="#6B8462" stroke-width="4" fill="none"/>
      <path d="M100 132 Q74 124 68 106 Q88 106 100 124" fill="#6B8462" opacity="0.85"/>
      <path d="M100 126 Q128 118 134 100 Q114 100 100 118" fill="#6B8462" opacity="0.85"/>
      <circle cx="100" cy="76" r="24" fill="#C26D47" opacity="0.88"/>
      <path d="M88 76 C88 64 112 64 112 76 C112 86 92 88 92 76 C92 70 106 70 106 76" fill="none" stroke="#FFFDF8" stroke-width="2.5"/>
    </svg>`;
  }

  function embroideryLavender() {
    return `<svg viewBox="0 0 200 200" width="100%" height="100%">
      <circle cx="100" cy="100" r="86" fill="none" stroke="#B88652" stroke-width="6"/>
      <path d="M84 156 Q92 108 82 54" stroke="#6B8462" stroke-width="3" fill="none"/>
      <path d="M116 156 Q108 108 118 56" stroke="#6B8462" stroke-width="3" fill="none"/>
      <path d="M100 160 L100 44" stroke="#6B8462" stroke-width="3.2" fill="none"/>
      <g fill="#846CA6">
        <ellipse cx="100" cy="50" rx="6" ry="9"/><ellipse cx="93" cy="64" rx="5" ry="8"/><ellipse cx="107" cy="64" rx="5" ry="8"/>
        <ellipse cx="93" cy="80" rx="5" ry="8"/><ellipse cx="107" cy="80" rx="5" ry="8"/>
        <ellipse cx="82" cy="62" rx="5" ry="8"/><ellipse cx="85" cy="78" rx="5" ry="8"/>
        <ellipse cx="118" cy="64" rx="5" ry="8"/><ellipse cx="115" cy="80" rx="5" ry="8"/>
      </g>
    </svg>`;
  }

  function embroideryBird() {
    return `<svg viewBox="0 0 200 200" width="100%" height="100%">
      <circle cx="100" cy="100" r="86" fill="none" stroke="#B88652" stroke-width="6"/>
      <path d="M44 134 Q100 122 156 130" stroke="#7A4F2E" stroke-width="4" fill="none" stroke-linecap="round"/>
      <ellipse cx="102" cy="96" rx="28" ry="22" fill="#D99B43"/>
      <circle cx="122" cy="80" r="14" fill="#5C7878"/>
      <polygon points="135,78 148,82 135,86" fill="#4A3020"/>
      <circle cx="126" cy="78" r="2.5" fill="#FFFDF8"/>
      <path d="M74 96 L52 108 L78 106 Z" fill="#5C7878"/>
    </svg>`;
  }

  function teaRitual() {
    return `<svg viewBox="0 0 200 200" width="100%" height="100%">
      <ellipse cx="100" cy="146" rx="58" ry="12" fill="#E4D3BC"/>
      <path d="M58 92 L142 92 L134 136 Q130 148 100 148 Q70 148 66 136 Z" fill="#C26D47"/>
      <path d="M140 98 Q162 98 162 114 Q162 130 137 128" fill="none" stroke="#C26D47" stroke-width="7"/>
      <path d="M84 78 Q78 64 86 52" fill="none" stroke="#B88652" stroke-width="3" stroke-linecap="round"/>
      <path d="M102 74 Q96 58 104 44" fill="none" stroke="#B88652" stroke-width="3" stroke-linecap="round"/>
      <path d="M120 78 Q114 64 122 52" fill="none" stroke="#B88652" stroke-width="3" stroke-linecap="round"/>
    </svg>`;
  }

  function render(type) {
    switch (type) {
      case 'doily-flower': return doilyFlower();
      case 'doily-star': return doilyStar();
      case 'doily-lace': return doilyLace();
      case 'doily-heart': return doilyHeart();
      case 'embroidery-rose': return embroideryRose();
      case 'embroidery-lavender': return embroideryLavender();
      case 'embroidery-bird': return embroideryBird();
      case 'tea-ritual': return teaRitual();
      default: return doilyFlower();
    }
  }

  return { render };
})();
