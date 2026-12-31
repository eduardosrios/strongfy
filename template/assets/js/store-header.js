/* Strongfy store navigation, adapted from Barber's interactive header. */
(() => {
  'use strict';

  const menu = document.getElementById('strongfy-store-header');
  if (!menu) return;
  const search = menu.querySelector('form');
  const input = search.querySelector('input');
  const results = search.querySelector('.store-menu__panel');
  const details = [...menu.querySelectorAll('details')];
  const menuLinks = [...menu.querySelectorAll('.store-menu__links a')];
  const wishlist = menu.querySelector('.store-menu__wishlist');
  const bag = menu.querySelector('.store-menu__bag');
  const status = document.getElementById('siteInteractionStatus');
  const saved = new Set();
  const catalog = new Map();

  document.querySelectorAll('.store-promo__actions').forEach(actions => {
    const buttons = [...actions.querySelectorAll('.store-promo__action')];
    if (actions.hasAttribute('data-promo-multiple')) {
      const defaultButton = actions.querySelector('.store-promo__action--join') || buttons[buttons.length - 1];
      if (!defaultButton) return;
      let activeButton = defaultButton;
      let staticFrame = 0;

      function selectButton(button) {
        activeButton = button;
        actions.style.setProperty('--promo-active-x', `${button.offsetLeft}px`);
        actions.style.setProperty('--promo-active-width', `${button.getBoundingClientRect().width}px`);
        buttons.forEach(item => item.classList.toggle('is-highlighted', item === button));
      }

      function measureButtons() {
        actions.classList.add('is-action-highlight-static');
        selectButton(activeButton);
        cancelAnimationFrame(staticFrame);
        staticFrame = requestAnimationFrame(() => {
          staticFrame = requestAnimationFrame(() => actions.classList.remove('is-action-highlight-static'));
        });
      }

      buttons.forEach(button => {
        button.addEventListener('pointerenter', () => selectButton(button));
        button.addEventListener('focus', () => selectButton(button));
      });
      actions.addEventListener('pointerleave', () => selectButton(buttons.includes(document.activeElement) ? document.activeElement : defaultButton));
      actions.addEventListener('focusout', () => requestAnimationFrame(() => {
        selectButton(buttons.find(button => button.matches(':hover')) || (buttons.includes(document.activeElement) ? document.activeElement : defaultButton));
      }));
      measureButtons();
      if (document.fonts) document.fonts.ready.then(measureButtons);
      if ('ResizeObserver' in window) {
        const observer = new ResizeObserver(measureButtons);
        buttons.forEach(button => observer.observe(button, { box: 'border-box' }));
      } else {
        window.addEventListener('resize', measureButtons, { passive: true });
      }
      return;
    }
    const memberButton = buttons.find(button => !button.classList.contains('store-promo__action--join'));
    const joinButton = actions.querySelector('.store-promo__action--join');
    if (!memberButton || !joinButton) return;
    let staticFrame = 0;

    function measureButtons() {
      if (!actions.getBoundingClientRect().width) return;
      const memberWidth = actions.querySelector('.store-promo__action:not(.store-promo__action--join)').getBoundingClientRect().width;
      const joinWidth = actions.querySelector('.store-promo__action--join').getBoundingClientRect().width;
      actions.classList.add('is-action-highlight-static');
      actions.style.setProperty('--promo-member-width', `${memberWidth}px`);
      actions.style.setProperty('--promo-join-width', `${joinWidth}px`);
      cancelAnimationFrame(staticFrame);
      staticFrame = requestAnimationFrame(() => {
        staticFrame = requestAnimationFrame(() => actions.classList.remove('is-action-highlight-static'));
      });
    }

    measureButtons();
    if (document.fonts) document.fonts.ready.then(measureButtons);
    if ('ResizeObserver' in window) {
      const observer = new ResizeObserver(measureButtons);
      observer.observe(actions);
      buttons.forEach(button => observer.observe(button));
    } else {
      window.addEventListener('resize', measureButtons, { passive: true });
    }
  });

  document.querySelectorAll('.strongfy-z-section [data-square-product-add]').forEach(button => {
    const article = button.closest('article');
    const heading = article.querySelector('h2');
    if (!heading?.id) return;
    const key = heading.textContent.trim().toLowerCase();
    if (!catalog.has(key)) catalog.set(key, { key, name: heading.textContent.trim(), href: '#' + heading.id, buttons: [] });
    catalog.get(key).buttons.push(button);
  });

  function announce(message) {
    if (status) status.textContent = message;
  }

  function closePanels(exception) {
    details.forEach(panel => { if (panel !== exception) panel.open = false; });
    if (exception !== search) results.hidden = true;
  }

  details.forEach(panel => {
    panel.addEventListener('toggle', () => {
      panel.querySelector('summary').setAttribute('aria-expanded', String(panel.open));
      if (panel.open) closePanels(panel);
    });
  });

  function linkFor(item) {
    const link = document.createElement('a');
    link.href = item.href;
    link.textContent = item.name;
    return link;
  }

  function saveButton(item) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'store-menu__save';
    button.dataset.storeSave = item.key;
    const selected = saved.has(item.key);
    button.setAttribute('aria-pressed', String(selected));
    button.setAttribute('aria-label', (selected ? 'Remove ' : 'Save ') + item.name + (selected ? ' from wishlist' : ' to wishlist'));
    const icon = document.createElement('i');
    icon.className = (selected ? 'fa-solid' : 'fa-regular') + ' fa-heart';
    icon.setAttribute('aria-hidden', 'true');
    button.append(icon);
    return button;
  }

  function browseLink() {
    return linkFor({ name: 'Browse fitness gear', href: '#section-247bz' });
  }

  function updateCount(panel, label, count) {
    const summary = panel.querySelector('summary');
    summary.querySelector('span').textContent = String(count);
    summary.setAttribute('aria-label', label + ', ' + count + (count === 1 ? ' item' : ' items'));
  }

  function renderWishlist() {
    const panel = wishlist.querySelector('.store-menu__panel');
    panel.replaceChildren();
    if (!saved.size) {
      const message = document.createElement('p');
      message.textContent = 'Your wishlist is empty. Search fitness gear to save your favorites.';
      panel.append(message);
    }
    for (const key of saved) {
      const item = catalog.get(key);
      const row = document.createElement('div');
      row.className = 'store-menu__result';
      row.append(linkFor(item), saveButton(item));
      panel.append(row);
    }
    panel.append(browseLink());
    updateCount(wishlist, 'Wishlist', saved.size);
  }

  function renderBag() {
    const panel = bag.querySelector('.store-menu__panel');
    panel.replaceChildren();
    let count = 0;
    for (const item of catalog.values()) {
      const quantity = item.buttons.filter(button => button.getAttribute('aria-pressed') === 'true').length;
      if (!quantity) continue;
      count += quantity;
      const row = document.createElement('div');
      row.className = 'store-menu__result';
      row.append(linkFor({ ...item, name: item.name + (quantity > 1 ? ' × ' + quantity : '') }));
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.className = 'store-menu__remove';
      remove.dataset.storeRemove = item.key;
      remove.textContent = '×';
      remove.setAttribute('aria-label', 'Remove ' + item.name + ' from shopping bag');
      row.append(remove);
      panel.append(row);
    }
    if (!count) {
      const message = document.createElement('p');
      message.textContent = 'Your shopping bag is empty.';
      panel.append(message);
    }
    panel.append(browseLink());
    updateCount(bag, 'Shopping bag', count);
  }

  function searchStore() {
    const query = input.value.trim().toLowerCase();
    results.replaceChildren();
    if (!query) { results.hidden = true; return; }
    const pages = new Map();
    menuLinks.filter(link => link.textContent.toLowerCase().includes(query)).forEach(link => {
      const clean = link.cloneNode(true);
      clean.querySelector('.store-menu__ribbon')?.remove();
      const name = clean.textContent.trim();
      pages.set(name + link.hash, { name, href: link.getAttribute('href') });
    });
    let count = 0;
    pages.forEach(item => { results.append(linkFor(item)); count++; });
    for (const item of catalog.values()) {
      if (!item.name.toLowerCase().includes(query)) continue;
      const row = document.createElement('div');
      row.className = 'store-menu__result';
      row.append(linkFor(item), saveButton(item));
      results.append(row);
      count++;
    }
    if (!count) {
      const message = document.createElement('p');
      message.textContent = 'No matching pages or fitness gear.';
      results.append(message);
    }
    closePanels(search);
    results.hidden = false;
    announce(count + (count === 1 ? ' search result.' : ' search results.'));
  }

  search.addEventListener('submit', event => { event.preventDefault(); searchStore(); });
  input.addEventListener('input', () => { results.hidden = true; });

  document.addEventListener('click', event => {
    if (event.target.closest('[data-square-product-add]')) renderBag();
    const save = event.target.closest('[data-store-save]');
    if (save && menu.contains(save)) {
      const key = save.dataset.storeSave;
      if (saved.has(key)) saved.delete(key); else saved.add(key);
      renderWishlist();
      if (!results.hidden) searchStore();
      const panel = results.hidden ? wishlist : results;
      const nextSave = [...panel.querySelectorAll('[data-store-save]')].find(button => button.dataset.storeSave === key);
      (nextSave || panel.querySelector('[data-store-save]') || wishlist.querySelector('summary')).focus();
      announce(saved.size + (saved.size === 1 ? ' item saved.' : ' items saved.'));
    }
    const remove = event.target.closest('[data-store-remove]');
    if (remove && menu.contains(remove)) {
      catalog.get(remove.dataset.storeRemove)?.buttons.forEach(button => {
        if (button.getAttribute('aria-pressed') === 'true') button.click();
      });
      renderBag();
      bag.querySelector('summary').focus();
      announce('Shopping bag updated.');
    }
    if (!menu.contains(event.target) || event.target.closest('a')) closePanels();
  });

  menu.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    const panel = event.target.closest('details[open]');
    if (panel) panel.querySelector('summary').focus();
    else if (!results.hidden) input.focus();
    closePanels();
  });

  renderWishlist();
  renderBag();
})();

/* Reveal the original desktop header when the pointer reaches the viewport top. */
(() => {
  'use strict';

  const menu = document.getElementById('strongfy-store-header');
  if (!menu) return;
  const desktop = window.matchMedia('(min-width: 992px) and (hover: hover)');
  const spacer = document.createElement('div');
  const trigger = document.createElement('div');
  spacer.className = 'store-menu-sticky-spacer';
  spacer.hidden = true;
  spacer.setAttribute('aria-hidden', 'true');
  trigger.className = 'store-menu-top-trigger';
  trigger.setAttribute('aria-hidden', 'true');
  menu.before(spacer);
  document.body.append(trigger);
  let fixed = false;

  function setVisible(visible) {
    visible = fixed && visible;
    menu.classList.toggle('is-top-revealed', visible);
    menu.inert = fixed && !visible;
    trigger.classList.toggle('is-active', fixed && !visible);
  }

  function positionMenu() {
    const bounds = spacer.getBoundingClientRect();
    menu.style.setProperty('--store-sticky-left', `${bounds.left}px`);
    menu.style.setProperty('--store-sticky-width', `${bounds.width}px`);
    spacer.style.height = `${menu.getBoundingClientRect().height}px`;
  }

  function update() {
    const pastHeader = desktop.matches && (fixed ? spacer : menu).getBoundingClientRect().bottom <= 0;
    if (pastHeader === fixed) return;
    if (pastHeader) {
      spacer.style.height = `${menu.getBoundingClientRect().height}px`;
      spacer.hidden = false;
      fixed = true;
      menu.classList.add('is-top-sticky');
      positionMenu();
      setVisible(false);
    } else {
      fixed = false;
      setVisible(false);
      menu.classList.remove('is-top-sticky');
      menu.style.removeProperty('--store-sticky-left');
      menu.style.removeProperty('--store-sticky-width');
      spacer.hidden = true;
    }
  }

  trigger.addEventListener('pointerenter', () => setVisible(true));
  menu.addEventListener('pointerenter', () => { if (fixed) setVisible(true); });
  menu.addEventListener('pointerleave', () => {
    if (!menu.contains(document.activeElement)) setVisible(false);
  });
  menu.addEventListener('focusout', () => {
    requestAnimationFrame(() => {
      if (!menu.matches(':hover') && !menu.contains(document.activeElement)) setVisible(false);
    });
  });
  menu.addEventListener('keydown', event => {
    if (event.key === 'Escape' && fixed) {
      document.activeElement?.blur();
      setVisible(false);
    }
  });
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', () => { update(); if (fixed) positionMenu(); }, { passive: true });
  desktop.addEventListener('change', update);
  if ('ResizeObserver' in window) {
    new ResizeObserver(() => { if (fixed) positionMenu(); }).observe(menu);
  }
  update();
})();

/* Announcement slide and badge animation from Barber. */
(() => {
  'use strict';

  const rotationInterval = 4000;

  document.querySelectorAll('.store-promo').forEach(bar => {
    const offers = Array.from(bar.querySelectorAll('.store-promo__slides > li'));
    if (offers.length < 2) return;

    let current = 0;
    let started = false;
    let inViewport = false;
    let hovered = window.matchMedia('(hover: hover)').matches && bar.matches(':hover');
    let timer;
    let cancelTransition;

    function canRotate() {
      if (!started || !inViewport || hovered || bar.contains(document.activeElement) || document.hidden) return false;

      const { top, bottom } = bar.getBoundingClientRect();
      return bottom > 0 && top < window.innerHeight;
    }

    function syncRotation() {
      window.clearTimeout(timer);
      if (canRotate()) {
        timer = window.setTimeout(advance, rotationInterval);
      } else {
        cancelTransition?.();
      }
    }

    function spinBadge(offer, from, to, duration, easing) {
      return offer.querySelector('.store-promo__price-badge')?.animate(
        { rotate: [from, to] },
        { duration, easing }
      );
    }

    function advance() {
      if (!canRotate()) return;
      timer = window.setTimeout(advance, rotationInterval);

      const next = (current + 1) % offers.length;
      const outgoing = offers[current];
      const incoming = offers[next];
      const distance = Math.min(360, bar.clientWidth * 0.75);
      const options = { duration: 600, easing: 'ease-in-out', fill: 'both' };

      const exit = outgoing.animate({
        opacity: [1, 0],
        transform: ['translateX(0)', `translateX(-${distance}px)`]
      }, options);
      const enter = incoming.animate({
        visibility: 'visible',
        opacity: [0, 1],
        transform: [`translateX(${distance}px)`, 'translateX(0)']
      }, options);
      const exitSpin = spinBadge(outgoing, '0deg', '-360deg', options.duration, 'linear');
      const enterSpin = spinBadge(incoming, '360deg', '0deg', 1000, 'ease-out');

      function finishSlideMotion() {
        enter.onfinish = null;
        exit.cancel();
        enter.cancel();
        cancelTransition = undefined;
      }

      cancelTransition = () => {
        finishSlideMotion();
        exitSpin?.cancel();
        enterSpin?.cancel();
      };
      enter.onfinish = () => {
        if (!canRotate()) {
          cancelTransition();
          return;
        }

        outgoing.setAttribute('aria-hidden', 'true');
        incoming.removeAttribute('aria-hidden');
        current = next;
        finishSlideMotion();
      };
    }

    const firstInteraction = new AbortController();
    const interactionOptions = { signal: firstInteraction.signal, passive: true };
    function startRotation(event) {
      if (!event.isTrusted) return;
      firstInteraction.abort();
      started = true;
      syncRotation();
    }

    for (const type of ['pointermove', 'pointerdown', 'keydown', 'wheel', 'click']) {
      window.addEventListener(type, startRotation, { ...interactionOptions, capture: true });
    }
    document.addEventListener('scroll', startRotation, interactionOptions);

    for (const type of ['pointerenter', 'pointerleave']) {
      bar.addEventListener(type, event => {
        if (event.pointerType === 'touch') return;
        hovered = type === 'pointerenter';
        syncRotation();
      });
    }

    bar.addEventListener('focusin', syncRotation);
    bar.addEventListener('focusout', () => queueMicrotask(syncRotation));
    document.addEventListener('visibilitychange', syncRotation);

    const observer = new IntersectionObserver(([entry]) => {
      inViewport = entry.isIntersecting;
      syncRotation();
    });
    observer.observe(bar);
  });
})();
