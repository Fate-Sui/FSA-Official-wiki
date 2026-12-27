// Menyusun ulang isi index.html menjadi: halaman utama + halaman tiap karakter.
(() => {
  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  };
  const slug = s => s.trim().toLowerCase().replace(/\s+/g, '-');

  // Daftar karakter diambil dari menu di dalam section "characters"
  const chars = [...document.querySelectorAll('#characters li a')].map(a => ({
    name: a.textContent.trim(),
    id: slug(a.getAttribute('href').slice(1))
  }));

  // Ratakan section (termasuk yang lupa ditutup), lalu kelompokkan isinya
  const groups = {};
  let key = 'home';
  const walk = parent => [...parent.children].forEach(node => {
    if (['SECTION', 'HEADER', 'DIV'].includes(node.tagName)) {
      if (node.id) key = slug(node.id);
      walk(node);
    } else if (!['NAV', 'LINK', 'SCRIPT', 'STYLE'].includes(node.tagName)) {
      if (/^H[1-6]$/.test(node.tagName) && !node.textContent.trim()) return;
      (groups[key] ||= []).push(node);
    }
  });
  walk(document.body);

  // Navbar
  const nav = el('nav', 'topbar');
  const menu = ['home', 'history', 'system', 'characters', 'world'];
  menu.forEach(id => {
    const a = el('a', '', id[0].toUpperCase() + id.slice(1));
    a.href = '#' + id;
    nav.append(a);
  });

  // Gambar: kalau filenya belum ada, tampilkan huruf/tulisan pengganti
  const frame = (cls, src, alt, fallback) => {
    const box = el('div', 'frame ' + cls);
    const img = el('img');
    img.alt = alt;
    img.loading = 'lazy';
    img.onerror = () => box.replaceChildren(fallback);
    img.src = src;
    box.append(img);
    return box;
  };

  // Halaman utama
  const main = el('main');
  const home = el('div');
  menu.forEach(id => {
    const block = el('section', 'block');
    block.id = id;
    block.append(...(groups[id] || []));
    if (id === 'home' && !block.querySelector('h1')) {
      const title = el('h1', '', 'Fade; Soul Apocalypse');
      const logo = block.querySelector('img');
      logo ? logo.after(title) : block.prepend(title);
    }
    if (id === 'characters') {
      const oldTitle = block.querySelector('h2');
      if (oldTitle) oldTitle.replaceWith(el('h1', '', 'Characters'));
      const grid = el('div', 'cards');
      chars.forEach(c => {
        const card = el('a', 'card');
        card.href = '#' + c.id;
        card.append(
          frame('', `images/${c.id}.png`, c.name, c.name[0]),
          el('span', '', c.name)
        );
        grid.append(card);
      });
      block.append(grid);
    }
    home.append(block);
  });

  // Halaman karakter
  const pages = {};
  chars.forEach(c => {
    const page = el('article', 'block');
    page.hidden = true;
    const nodes = groups[c.id] || [];
    const title = el('h1', '', c.name);
    const back = el('a', 'back', 'Back to characters list');
    back.href = '#characters';

    const table = el('table');
    const list = nodes.find(n => n.tagName === 'UL');
    if (list) [...list.children].forEach(li => {
      const [label, ...value] = li.textContent.split(':');
      const row = table.insertRow();
      row.append(el('th', '', label.trim()));
      row.insertCell().textContent = value.join(':').trim();
    });

    const profile = el('div', 'profile');
    const info = el('div');
    info.append(list ? table : el('p', '', 'Not available.'));
    profile.append(info, frame('full', `images/${c.id}-full.png`, c.name + ' full body', 'Empty picture'));

    // Sisanya: biografi, kutipan, dan kekuatan
    const rest = nodes.filter(n =>
      n !== list && n.tagName !== 'H2' && !/^biodata/i.test(n.textContent.trim()));
    rest.forEach(n => {
      if (/^bi.?graphy/i.test(n.textContent.trim()) && n.tagName === 'H3') n.textContent = 'Biography';
    });

    page.append(title, profile, ...rest, back);
    pages[c.id] = page;
  });

  main.append(home, ...Object.values(pages));
 const footer = el('footer', 'footer',
  `© ${new Date().getFullYear()} Fade; Soul Apocalypse. All rights reserved.`);
const banner = el('picture', 'banner');
banner.innerHTML =
  '<source media="(max-width: 700px)" srcset="images/header-hp.png">' +
  '<img src="images/header.jpeg" alt="Fade; Soul Apocalypse">';
document.body.replaceChildren(nav, banner, main, footer);

  // Pindah halaman sesuai alamat (#marsha, #history, dst.)
  const route = () => {
    const id = slug(decodeURIComponent(location.hash.slice(1))) || 'home';
    const isChar = Object.hasOwn(pages, id);
    home.hidden = isChar;
    Object.entries(pages).forEach(([k, p]) => p.hidden = k !== id);
    [...nav.children].forEach(a =>
      a.classList.toggle('active', a.hash === '#' + (isChar ? 'characters' : id)));
    if (isChar || id === 'home') window.scrollTo({ top: 0, behavior: 'instant' });
    else document.getElementById(id)?.scrollIntoView();
  };
  addEventListener('hashchange', route);
  route();
})();
