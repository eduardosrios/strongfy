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

  menu.querySelectorAll('.store-promo__actions').forEach(actions => {
    const buttons = [...actions.querySelectorAll('.store-promo__action')];
    const defaultButton = actions.querySelector('.store-promo__action--join');
    if (!defaultButton) return;
    let activeButton = defaultButton;
    let hoveredButton = null;
    let staticFrame = 0;

    function setHighlight(button, animate = true) {
      const bounds = actions.getBoundingClientRect();
      if (!bounds.width) return;
      const target = button.getBoundingClientRect();
      actions.classList.toggle('is-action-highlight-static', !animate);
      actions.style.setProperty('--promo-highlight-x', `${target.left - bounds.left}px`);
      actions.style.setProperty('--promo-highlight-width', `${target.width}px`);
      actions.classList.add('has-action-highlight');
      buttons.forEach(item => item.classList.toggle('is-action-highlight-active', item === button));
      activeButton = button;
      if (!animate) {
        cancelAnimationFrame(staticFrame);
        staticFrame = requestAnimationFrame(() => {
          staticFrame = requestAnimationFrame(() => actions.classList.remove('is-action-highlight-static'));
        });
      }
    }

    function restoreHighlight() {
      const focusedButton = buttons.find(button => button === document.activeElement);
      setHighlight(hoveredButton || focusedButton || defaultButton);
    }

    buttons.forEach(button => {
      function activateFromPointer(event) {
        if (event.pointerType === 'touch') return;
        hoveredButton = button;
        if (activeButton !== button) setHighlight(button);
      }
      button.addEventListener('pointerenter', activateFromPointer);
      button.addEventListener('pointermove', activateFromPointer);
      button.addEventListener('focus', () => setHighlight(button));
    });
    actions.addEventListener('pointerleave', () => {
      hoveredButton = null;
      restoreHighlight();
    });
    actions.addEventListener('focusout', () => queueMicrotask(restoreHighlight));

    setHighlight(buttons.find(button => button.matches(':hover, :focus-visible')) || defaultButton, false);
    if ('ResizeObserver' in window) {
      const observer = new ResizeObserver(() => setHighlight(activeButton, false));
      observer.observe(actions);
      buttons.forEach(button => observer.observe(button));
    } else {
      window.addEventListener('resize', () => setHighlight(activeButton, false), { passive: true });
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
