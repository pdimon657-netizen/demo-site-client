// Интерфейс: меню, модалка с предвыбором услуги, быстрый поиск по услугам, плавное появление
(() => {
  const $ = s => document.querySelector(s);
  const burger = $('#burger');
  const menu = $('#menu');
  const modal = $('#modal');
  const form = $('#form');
  const ok = $('#ok');
  const serviceSelect = $('#service-select');
  const hasIO = 'IntersectionObserver' in window;

  if (hasIO) document.documentElement.classList.add('js');

  const closeMenu = () => {
    if (!menu || !burger) return;
    menu.hidden = true;
    burger.setAttribute('aria-expanded', 'false');
  };

  if (burger && menu) {
    burger.addEventListener('click', () => {
      menu.hidden = !menu.hidden;
      burger.setAttribute('aria-expanded', String(!menu.hidden));
    });
    menu.querySelectorAll('a').forEach(a => a.addEventListener('click', closeMenu));
  }

  function openModal(preset) {
    if (preset && serviceSelect) {
      const opt = [...serviceSelect.options].find(o => o.text === preset);
      if (opt) serviceSelect.value = opt.value;
    }
    form.hidden = false;
    ok.hidden = true;
    closeMenu();
    if (!modal.open) modal.showModal();
  }

  document.querySelectorAll('[data-open]').forEach(btn => {
    btn.addEventListener('click', () => openModal(btn.getAttribute('data-service')));
  });

  $('#m-close').addEventListener('click', () => modal.close());
  modal.addEventListener('click', e => { if (e.target === modal) modal.close(); });

  form.addEventListener('submit', e => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(form));
    console.log('Заявка Путевой:', data); // TODO: заменить на отправку (fetch/Telegram/CRM)
    form.hidden = true;
    ok.hidden = false;
    form.reset();
  });

  // Живой поиск по услугам в шапке
  const searchInput = $('#quick-search');
  const searchDrop = $('#search-dropdown');
  const cards = [...document.querySelectorAll('.service-card')];

  if (searchInput && searchDrop) {
    const hideDrop = () => { searchDrop.hidden = true; };

    searchInput.addEventListener('input', () => {
      const q = searchInput.value.trim().toLowerCase();
      searchDrop.innerHTML = '';
      if (!q) return hideDrop();

      const matches = cards.filter(card => {
        const title = card.querySelector('h3').textContent;
        const desc = card.querySelector('p').textContent;
        return (title + ' ' + desc + ' ' + (card.dataset.keywords || '')).toLowerCase().includes(q);
      });

      if (!matches.length) {
        const empty = document.createElement('button');
        empty.type = 'button';
        empty.textContent = 'Ничего не найдено — оставить заявку';
        empty.addEventListener('click', () => { hideDrop(); openModal(); });
        searchDrop.appendChild(empty);
      } else {
        matches.forEach(card => {
          const item = document.createElement('button');
          item.type = 'button';
          item.textContent = card.querySelector('h3').textContent;
          item.addEventListener('click', () => {
            hideDrop();
            searchInput.value = '';
            card.scrollIntoView({ behavior: 'smooth', block: 'center' });
            card.style.borderColor = '#5B3DF5';
            setTimeout(() => { card.style.borderColor = ''; }, 1800);
          });
          searchDrop.appendChild(item);
        });
      }
      searchDrop.hidden = false;
    });

    searchInput.addEventListener('keydown', e => {
      if (e.key === 'Escape') { hideDrop(); searchInput.blur(); }
    });
    document.addEventListener('click', e => {
      if (!e.target.closest('.search-pill')) hideDrop();
    });
  }

  // Плавное появление секций при скролле
  if (hasIO) {
    const io = new IntersectionObserver(entries => entries.forEach(x => {
      if (!x.isIntersecting) return;
      x.target.classList.add('in');
      // убираем задержку, чтобы hover-эффекты не запаздывали
      setTimeout(() => { x.target.style.transitionDelay = ''; }, 1000);
      io.unobserve(x.target);
    }), { threshold: 0.12 });

    document.querySelectorAll('.rv').forEach((el, i) => {
      el.style.transitionDelay = (i % 4) * 65 + 'ms';
      io.observe(el);
    });
  }

  // Подсветка активного пункта в верхней навигации при прокрутке
  const navLinks = [...document.querySelectorAll('.icon-nav__item[href^="#"]')];
  const sections = navLinks.map(a => document.querySelector(a.getAttribute('href'))).filter(Boolean);

  if (navLinks.length && sections.length && hasIO) {
    const navObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const id = '#' + entry.target.id;
        navLinks.forEach(link => link.classList.toggle('is-active', link.getAttribute('href') === id));
      });
    }, { rootMargin: '-25% 0px -60% 0px', threshold: 0.01 });
    sections.forEach(sec => navObserver.observe(sec));
  }
})();
