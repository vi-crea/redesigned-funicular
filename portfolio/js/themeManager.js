const themes = {
  winter: {
    label: 'Hiver', accent: '#79cfff', accent2: '#bde5ff', night: 0x182840,
    sky: 0x9bc9df, fog: 0xbad8e8, ground: '#e6edf2', particles: 'snow',
    css: {'--accent':'#79cfff','--accent2':'#d9f3ff','--line':'rgba(121,207,255,.38)', '--gold':'#dcecff'}
  },
  valentines: {
    label: 'Saint-Valentin', accent: '#ff6fa3', accent2: '#ffc1d7', night: 0x2c1831,
    sky: 0xd89aad, fog: 0xe4bbc9, ground: '#77a95f', particles: 'hearts',
    css: {'--accent':'#ff6fa3','--accent2':'#ffc1d7','--line':'rgba(255,111,163,.42)', '--gold':'#ffd166'}
  },
  spring: {
    label: 'Printemps', accent: '#72d68a', accent2: '#d8ffad', night: 0x1d2d3c,
    sky: 0x78c7df, fog: 0xc8e6df, ground: '#78a95e', particles: 'petals',
    css: {'--accent':'#72d68a','--accent2':'#d8ffad','--line':'rgba(114,214,138,.42)', '--gold':'#ffe58a'}
  },
  summer: {
    label: 'Été', accent: '#f7c94b', accent2: '#7ee6b1', night: 0x28344d,
    sky: 0x63b7df, fog: 0xc7dfd6, ground: '#77a95e', particles: 'embers',
    css: {'--accent':'#f7c94b','--accent2':'#7ee6b1','--line':'rgba(247,201,75,.42)', '--gold':'#ffe4a3'}
  },
  halloween: {
    label: 'Halloween', accent: '#ff8a24', accent2: '#a855f7', night: 0x17102b,
    sky: 0x6f687f, fog: 0x7e6c79, ground: '#52643d', particles: 'embers',
    css: {'--accent':'#ff8a24','--accent2':'#c084fc','--line':'rgba(255,138,36,.44)', '--gold':'#ffc46b'}
  },
  default: {
    label: 'Automne', accent: '#a855f7', accent2: '#ec4899', night: 0x26324e,
    sky: 0x70b8df, fog: 0x70b8df, ground: '#78a95e', particles: 'leaves',
    css: {'--accent':'#a855f7','--accent2':'#ec4899','--line':'rgba(168,85,247,.35)', '--gold':'#fbbf24'}
  }
};

export function seasonForDate(date = new Date()) {
  const month = date.getMonth() + 1;
  const day = date.getDate();
  if ((month === 12 && day >= 14) || month === 1) return 'winter';
  if (month === 2 && day <= 18) return 'valentines';
  if (month >= 3 && month <= 5) return 'spring';
  if (month >= 6 && month <= 8) return 'summer';
  if (month === 10) return 'halloween';
  return 'default';
}

export function getTheme(name) {
  return themes[name] || themes.default;
}

export function applyTheme(name) {
  const theme = getTheme(name);
  Object.entries(theme.css).forEach(([key, value]) => document.documentElement.style.setProperty(key, value));
  document.body.dataset.theme = name;
  localStorage.setItem('be-fast-theme', name);
  return theme;
}

export function initTheme(manualName) {
  const saved = manualName || localStorage.getItem('be-fast-theme') || seasonForDate();
  return applyTheme(saved);
}
