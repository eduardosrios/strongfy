/* Imported source interactions adapted for Strongfy. */

/* Arm on first interaction; animate only while the category row is visible and moving. */
(() => {
  'use strict';
  const track = document.querySelector('[data-fidelity="H1"] .hero-section__category-track');
  if (!track) return;
  const viewport = track.closest('.hero-section__looks');
  const hero = track.closest('[data-fidelity="H1"]');
  const cards = [...track.querySelectorAll('.hero-section__category')];
  track.style.setProperty('--category-card-count', cards.length);
  if (cards.length <= 4) return;

  const desktop = matchMedia('(min-width: 992px)');
  const pointerEvent = 'PointerEvent' in window ? 'pointermove' : 'mousemove';
  const startupEvents = [pointerEvent, 'pointerdown', 'scroll', 'wheel', 'touchstart', 'keydown'];
  let visible = false;
  let pointerX = null;
  let position = 0;
  let velocity = 0;
  let leftLimit = 0;
  let rightLimit = 0;
  let screenWidth = 0;
  let needsMeasure = true;
  let frame = 0;
  let previousTime = 0;

  function paint() {
    const renderedPosition = Math.round(position * 1000) / 1000;
    if (position === 0) track.style.removeProperty('transform');
    else track.style.transform = `translate3d(${renderedPosition}px, 0, 0)`;
  }

  function stop() {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    previousTime = 0;
    velocity = 0;
    track.style.removeProperty('will-change');
  }

  function measure() {
    const first = cards[0].getBoundingClientRect();
    const last = cards[cards.length - 1].getBoundingClientRect();
    const bounds = hero.getBoundingClientRect();
    const edgeInset = 90;
    screenWidth = document.documentElement.clientWidth;
    leftLimit = Math.max(0, Math.max(0, bounds.left) + edgeInset - first.left + position);
    rightLimit = Math.min(0, Math.min(screenWidth, bounds.right) - edgeInset - last.right + position);
    needsMeasure = false;
  }

  function destination() {
    const middle = screenWidth / 2;
    const x = pointerX === null ? middle : Math.max(0, Math.min(screenWidth - 1, pointerX));
    return x <= middle
      ? leftLimit * (1 - x / middle)
      : rightLimit * ((x - middle) / Math.max(1, screenWidth - 1 - middle));
  }

  function motionAllowed() {
    return !desktop.matches || cards.length > 5;
  }

  function tick(time) {
    frame = 0;
    if (!visible || document.hidden || !motionAllowed()) { stop(); return; }
    if (needsMeasure) measure();
    const target = destination();
    const distance = target - position;
    if (Math.abs(distance) <= .05 && Math.abs(velocity) <= .05) {
      position = target;
      paint();
      stop();
      return;
    }
    const elapsed = previousTime ? Math.min(64, time - previousTime) / 1000 : 0;
    previousTime = time;
    // Keep pointer-driven easing consistent across operating-system settings.
    const response = 7.5;
    // A critically damped spring preserves momentum across pointer updates.
    // Its exact time-step solution eases in from rest and coasts to a gentle stop.
    const offset = position - target;
    const decay = Math.exp(-response * elapsed);
    const momentum = (velocity + response * offset) * elapsed;
    position = target + (offset + momentum) * decay;
    velocity = (velocity - response * momentum) * decay;
    const boundedPosition = Math.max(rightLimit, Math.min(leftLimit, position));
    if (boundedPosition !== position) velocity = 0;
    position = boundedPosition;
    paint();
    frame = requestAnimationFrame(tick);
  }

  function wake() {
    if (!visible || document.hidden || frame || !motionAllowed()) return;
    track.style.willChange = 'transform';
    frame = requestAnimationFrame(tick);
  }

  function rememberPointer(event) {
    if (event.pointerType && !['mouse', 'pen'].includes(event.pointerType)) return;
    pointerX = event.clientX;
    wake();
  }

  function resized() {
    needsMeasure = true;
    if (!motionAllowed()) {
      stop();
      position = 0;
      paint();
      return;
    }
    wake();
  }

  function setVisible(next) {
    visible = next;
    if (visible) { needsMeasure = true; wake(); }
    else stop();
  }

  function activate(event) {
    startupEvents.forEach(type => window.removeEventListener(type, activate));
    if (event.type === pointerEvent || event.type === 'pointerdown') rememberPointer(event);
    window.addEventListener(pointerEvent, rememberPointer, { passive: true });
    window.addEventListener('resize', resized, { passive: true });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) stop();
      else resized();
    });
    desktop.addEventListener('change', resized);

    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(entries => {
        const entry = entries[entries.length - 1];
        setVisible(entry.isIntersecting && entry.intersectionRect.height > 0);
      });
      observer.observe(viewport);
    } else {
      const checkVisibility = () => {
        const bounds = viewport.getBoundingClientRect();
        setVisible(bounds.bottom > 0 && bounds.top < innerHeight);
      };
      window.addEventListener('scroll', checkVisibility, { passive: true });
      checkVisibility();
    }
    if ('ResizeObserver' in window) {
      const observer = new ResizeObserver(resized);
      observer.observe(viewport);
    }
  }

  if (track.dataset.categoryMotionPaused === 'true') {
    const holdFirstCards = () => {
      if (motionAllowed()) {
        measure();
        position = leftLimit;
      } else position = 0;
      paint();
    };
    holdFirstCards();
    window.addEventListener('resize', holdFirstCards, { passive: true });
    return;
  }

  startupEvents.forEach(type => window.addEventListener(type, activate, { passive: true }));
})();

(function () {
  'use strict';

  document.querySelectorAll('#square-products-247, #section-247bz, #square-products-247c, #section-248bz, #section-244z').forEach(function (section) {
    section.querySelectorAll('[data-square-product-add], [data-square-product-quote]').forEach(function (button) {
      button.addEventListener('click', function () {
        var added = button.getAttribute('aria-pressed') !== 'true';
        var name = button.closest('article').querySelector('h2').textContent;
        var icon = button.querySelector('.z-cart-check');
        var cartIcon = button.querySelector('.z-cart-icon');
        var quotePath = button.querySelector('.z-quote-icon path');
        var target = button.hasAttribute('data-square-product-quote') ? 'quote' : 'cart';
        button.setAttribute('aria-pressed', String(added));
        button.setAttribute('aria-label', (added ? 'Remove ' : 'Add ') + name + (added ? ' from ' : ' to ') + target);
        if (target === 'cart') {
          cartIcon.toggleAttribute('hidden', added);
          icon.hidden = !added;
        } else if (quotePath) {
          quotePath.setAttribute('d', added ? 'M4 9l5 5L20 3' : 'M0 6h24M0 12h24');
        }
      });
    });
  });
})();

(function () {
  'use strict';

  document.querySelectorAll('#discount-products-248, #section-248bz').forEach(function (section) {
    var countdown = section.querySelector('[data-discount-countdown]');
    var configuredEnd = Date.parse(section.dataset.saleEnds);
    var duration = Number(section.dataset.saleDuration);
    var end = Number.isFinite(configuredEnd) ? configuredEnd : Date.now() + duration * 1000;
    var interval;

    function pad(value) {
      return String(value).padStart(2, '0');
    }

    function update() {
      var remaining = Math.max(0, Math.ceil((end - Date.now()) / 1000));
      var days = Math.floor(remaining / 86400);
      var hours = Math.floor(remaining % 86400 / 3600);
      var minutes = Math.floor(remaining % 3600 / 60);
      var seconds = remaining % 60;
      countdown.textContent = pad(days) + 'd : ' + pad(hours) + 'h : ' + pad(minutes) + 'm : ' + pad(seconds) + 's';
      countdown.setAttribute('aria-label', days + ' days, ' + hours + ' hours, ' + minutes + ' minutes, ' + seconds + ' seconds remaining');
      if (remaining === 0) {
        window.clearInterval(interval);
        countdown.setAttribute('aria-label', 'Sale ended');
      }
    }

    update();
    if (end > Date.now()) interval = window.setInterval(update, 1000);
  });
})();

(function () {
  'use strict';

  var section = document.getElementById('section-158z');
  if (!section) return;

  var revealButton = section.querySelector('.body-section-158-more');
  if (!revealButton) return;

  revealButton.addEventListener('click', function () {
    var extraRows = section.querySelectorAll('.body-section-158-extra');
    extraRows.forEach(function (row) { row.hidden = false; });
    revealButton.setAttribute('aria-expanded', 'true');
    var restoreFocus = document.activeElement === revealButton;
    revealButton.closest('.body-section-158-reveal-row').hidden = true;
    if (restoreFocus && extraRows.length) {
      extraRows[0].querySelector('.body-section-158-read-more').focus({ preventScroll: true });
    }
  });
})();

(function () {
  'use strict';

  var section = document.getElementById('section-244z');
  if (!section) return;

  var filters = section.querySelector('.barbwoo-featured-catalog__filters');
  if (!filters) return;
  var buttons = filters.querySelectorAll('button');
  var products = section.querySelectorAll('[data-catalog-groups]');
  var status = section.querySelector('[role="status"]');

  filters.addEventListener('click', function (event) {
    var button = event.target.closest('[data-catalog-filter]');
    if (!button || button.getAttribute('aria-pressed') === 'true') return;

    var filter = button.dataset.catalogFilter;
    var count = 0;
    buttons.forEach(function (item) {
      item.setAttribute('aria-pressed', String(item === button));
    });
    products.forEach(function (product) {
      var visible = filter === 'all' || product.dataset.catalogGroups.split(' ').includes(filter);
      product.hidden = !visible;
      count += Number(visible);
    });
    status.textContent = count + (count === 1 ? ' product shown' : ' products shown');
  });

  filters.hidden = false;
})();

(()=>{
  const previewPhotos = ["body/barbell-athlete.webp","body/training-floor.webp","body/runner-stretch.webp","body/boxing-training.webp","body/woman-resistance-band.webp"];
  document.querySelectorAll('.craft-import.body-section-126').forEach(section => {
    const links = [...section.querySelectorAll('.body-section-126__media a')];
    const images = [...section.querySelectorAll('.body-section-126__preview')];
    const initial = section.querySelector('.body-section-126__iso');
    let letterAnimation = null;
    let letterPhase = 'idle';
    let requestedLetter = '';
    const updateInitial = async (link, animate = true) => {
      if (!initial) return;
      const letter = link.querySelector('span').textContent.trim().charAt(0).toLocaleUpperCase();
      if (letter === requestedLetter) return;
      requestedLetter = letter;
      if (!animate || section.id !== 'section-126xz' || !initial.animate) {
        initial.textContent = letter;
        return;
      }
      // Retarget the pending letter without restarting an exit already in progress.
      if (letterPhase === 'exiting') return;
      const style = getComputedStyle(initial);
      const from = { opacity: style.opacity, transform: style.transform };
      // Keep a barely visible entrance running so rapid input cannot hold it at zero.
      if (letterPhase === 'entering' && Number(from.opacity) < .25) {
        initial.textContent = letter;
        return;
      }
      letterAnimation?.cancel();
      letterPhase = 'exiting';
      initial.style.willChange = 'transform, opacity';
      const exit = initial.animate([
        from,
        { opacity: 0, transform: 'translateX(-110px)' }
      ], { duration: Math.max(45, 180 * Number(from.opacity)), easing: 'ease-out', fill: 'both' });
      letterAnimation = exit;
      try {
        await exit.finished;
        initial.textContent = requestedLetter;
        exit.cancel();
        letterPhase = 'entering';
        const entrance = initial.animate([
          { opacity: 0, transform: 'translateX(0)' },
          { opacity: 1, transform: 'translateX(0)' }
        ], { duration: 220, easing: 'ease-out', fill: 'both' });
        letterAnimation = entrance;
        await entrance.finished;
        entrance.cancel();
        letterAnimation = null;
        letterPhase = 'idle';
        initial.style.removeProperty('will-change');
      } catch (_) {
        // A new selection can interrupt entry; its exit owns the next update.
      }
    };
    updateInitial(links.find(link => link.classList.contains('is-active')) || links[0], false);
    let revision = 0;
    let current = images.find(image => image.classList.contains('is-current')) || images[0];
    let fading = Promise.resolve();
    links.forEach((link, index) => {
      const select = async () => {
        const request = ++revision;
        links.forEach((item, i) => { item.classList.toggle('is-active', i === index); if (i === index) item.setAttribute('aria-current', 'true'); else item.removeAttribute('aria-current'); });
        updateInitial(link);
        const source = new URL(`assets/images/${previewPhotos[index]}`, document.baseURI).href;
        if (current.src === source) return;
        const preload = new Image();
        preload.src = source;
        try { await preload.decode(); } catch (_) { return; }
        await fading;
        if (request !== revision) return;
        const next = images.find(image => image !== current);
        next.src = source;
        try { await next.decode(); } catch (_) { return; }
        if (request !== revision) return;
        getComputedStyle(next).opacity;
        requestAnimationFrame(() => {
          if (request !== revision) return;
          images.forEach(image => {
            const active = image === next;
            image.classList.toggle('is-current', active);
            image.alt = active ? `${link.textContent.trim()} at Strongfy` : '';
            if (active) image.removeAttribute('aria-hidden'); else image.setAttribute('aria-hidden', 'true');
          });
          current = next;
          fading = Promise.all(next.getAnimations().map(animation => animation.finished.catch(() => {})));
        });
      };
      link.addEventListener('pointerenter', event => { if (event.pointerType !== 'touch') select(); });
      link.addEventListener('focus', select);
      link.addEventListener('click', event => { event.preventDefault(); select(); });
    });
  });

})();
(()=>{
  const section = document.querySelector('#section-195z');
  if (!section) return;

  const left = section.querySelector('.editorial-testimonial-195__side--left > .bootstrap-column-content');
  const right = section.querySelector('.editorial-testimonial-195__side--right > .bootstrap-column-content');
  const peopleContainer = section.querySelector('.editorial-testimonial-195__people');
  const center = section.querySelector('.editorial-testimonial-195__center > .bootstrap-column-content');
  const rating = left?.querySelector('.editorial-testimonial-195__rating');
  const mobileRating = center?.querySelector('.editorial-testimonial-195__rating--mobile');
  const quote = center?.querySelector('blockquote');
  const counter = section.querySelector('.editorial-testimonial-195__counter');
  const identities = [left?.querySelector('.editorial-testimonial-195__identity'), ...peopleContainer?.querySelectorAll('.editorial-testimonial-195__identity') || []];
  if (!left || !right || !center || !rating || !mobileRating || !quote || !counter || identities.length !== 5 || identities.some(node => !node)) return;

  const testimonials = [
    {
      name: 'Adam J.',
      rating: '4.9',
      quote: "I feel stronger, more confident, and more consistent thanks to Strongfy’s expert coaching and personal training advice."
    },
    {
      name: 'Alex P.',
      rating: '4.5',
      quote: "The team listened to my goals and built a clear, balanced training plan that fits my everyday routine."
    },
    {
      name: 'Miles K.',
      rating: '4.7',
      quote: "A welcoming gym, thoughtful coaching, and helpful advice. Every detail of my session felt considered."
    },
    {
      name: 'Sam L.',
      rating: '4.8',
      quote: "My technique feels better, my routine is consistent, and the coaching tips make every session count."
    },
    {
      name: 'Noah T.',
      rating: '5.0',
      quote: "From the consultation to the final set, Strongfy makes every training session feel personal."
    }
  ].map((person, index) => ({ ...person, node: identities[index] }));

  testimonials.forEach(person => {
    if (person.node.querySelector('.editorial-testimonial-195__person-rating')) return;
    const badge = document.createElement('span');
    badge.className = 'editorial-testimonial-195__person-rating';
    badge.setAttribute('role', 'img');
    badge.setAttribute('aria-label', `Rated ${person.rating} out of 5`);
    badge.textContent = person.rating;
    person.node.append(badge);
  });

  const narrowScreen = window.matchMedia('(max-width: 850px)');
  let current = 0;
  let busy = false;

  function updateRating(node, value) {
    node.querySelector('span').textContent = value;
    node.setAttribute('aria-label', `Rated ${value} out of 5`);
  }

  function updateContent(person) {
    updateRating(rating, person.rating);
    updateRating(mobileRating, person.rating);
    updateQuote(person);
  }

  function updateQuote(person) {
    const quoteMark = quote.querySelector('.editorial-testimonial-195__quote-mark');
    quote.replaceChildren(quoteMark, document.createTextNode(` ${person.quote}`));
  }

  function updateCounter(index) {
    counter.textContent = `${index + 1} of ${testimonials.length}`;
  }

  function updatePeople(index) {
    const active = testimonials[index];
    const following = [testimonials[(index + 1) % testimonials.length], testimonials[(index + 2) % testimonials.length]];
    const queued = testimonials.filter(person => person !== active && !following.includes(person));
    left.insertBefore(active.node, rating);
    peopleContainer.replaceChildren(...following.map(person => person.node), ...queued.map(person => person.node));
    active.node.classList.remove('is-queued');
    active.node.removeAttribute('aria-hidden');
    active.node.removeAttribute('role');
    active.node.removeAttribute('tabindex');
    active.node.removeAttribute('aria-label');
    following.forEach(person => {
      person.node.classList.remove('is-queued');
      person.node.removeAttribute('aria-hidden');
      person.node.setAttribute('role', 'button');
      person.node.setAttribute('tabindex', '0');
      person.node.setAttribute('aria-label', `Show testimonial from ${person.name}`);
    });
    queued.forEach(person => {
      person.node.classList.add('is-queued');
      person.node.setAttribute('aria-hidden', 'true');
      person.node.removeAttribute('role');
      person.node.removeAttribute('tabindex');
      person.node.removeAttribute('aria-label');
    });
  }

  function matchFlightTypography(flight, source) {
    const sourceStyle = getComputedStyle(source.querySelector('strong'));
    const flightText = flight.querySelector('strong');
    ['color', 'font-family', 'font-size', 'font-weight', 'font-style', 'line-height', 'letter-spacing'].forEach(property => {
      flightText.style.setProperty(property, sourceStyle.getPropertyValue(property), 'important');
    });
  }

  const starAnimations = new Set();
  function spinIncomingStars(flight, node, travelDuration) {
    if (!window.matchMedia('(min-width: 992px)').matches) return;
    const startTime = document.timeline.currentTime;
    const duration = travelDuration + 1000;
    const settlingEase = `cubic-bezier(.333333, ${1000 / travelDuration / 3}, .666667, 1)`;
    [flight, node].forEach(target => {
      const animation = target.animate([
        { transform: 'translateX(-50%) rotate(0deg)', offset: 0, easing: 'linear' },
        { transform: 'translateX(-50%) rotate(-360deg)', offset: travelDuration / duration, easing: settlingEase },
        { transform: 'translateX(-50%) rotate(-720deg)', offset: 1 }
      ], { duration, pseudoElement: '::before', fill: 'both' });
      animation.id = 'barbwoo-195-star-spin';
      animation.startTime = startTime;
      starAnimations.add(animation);
      animation.finished.then(() => {
        animation.cancel();
        starAnimations.delete(animation);
      }, () => starAnimations.delete(animation));
    });
  }

  function moveCircles(previousRects, previousQueued, outgoing, incoming, direction, travelDuration) {
    const flights = [];
    if (narrowScreen.matches) return { animations: [], flights };
    const animations = testimonials.map(person => {
      if (direction === 'next' && person === outgoing) return null;
      const node = person.node;
      const from = previousRects.get(node);
      const to = node.getBoundingClientRect();
      const dx = from.left - to.left;
      const dy = from.top - to.top;
      if (node.classList.contains('is-queued')) return null;
      if (previousQueued.get(node) && person !== incoming) {
        return node.animate([
          { opacity: 0, transform: `translate(${dx}px, ${dy}px) scale(.9)` },
          { opacity: 1, transform: 'translate(0, 0) scale(1)' }
        ], { duration: 180, delay: 350, easing: 'ease-out', fill: 'both' });
      }
      if (Math.abs(dx) < 1 && Math.abs(dy) < 1) return null;
      if (person === incoming) {
        const flight = node.cloneNode(true);
        flight.classList.remove('is-queued');
        flight.removeAttribute('aria-hidden');
        flight.querySelector('.editorial-testimonial-195__person-rating')?.remove();
        flight.classList.add('is-flying-active','groom-import');
        Object.assign(flight.style, {
          position: 'fixed', left: `${from.left}px`, top: `${from.top}px`,
          width: `${from.width}px`, height: `${from.height}px`, margin: '0',
          zIndex: '10000', pointerEvents: 'none', border: '0', background: '#111111'
        });
        matchFlightTypography(flight, left.querySelector('.editorial-testimonial-195__identity'));
        section.closest('.strongfy-z-source-barber').append(flight);
        node.style.visibility = 'hidden';
        spinIncomingStars(flight, node, travelDuration);
        flights.push(flight);
        return flight.animate([
          { transform: 'translate(0, 0)' },
          { transform: `translate(${-dx}px, ${-dy}px)` }
        ], { duration: travelDuration, easing: 'cubic-bezier(.45, 0, .55, 1)', fill: 'forwards' });
      }
      return node.animate([
        { transform: `translate(${dx}px, ${dy}px)` },
        { transform: 'translate(0, 0)' }
      ], { duration: travelDuration, easing: 'cubic-bezier(.45, 0, .55, 1)', fill: 'both' });
    }).filter(Boolean);
    return { animations, flights };
  }

  async function replaceContent(node, update, delay, exitDuration, entryDuration) {
    const exit = node.animate([{ opacity: 1 }, { opacity: 0 }], {
      delay, duration: exitDuration, easing: 'ease-in', fill: 'both'
    });
    await exit.finished;
    node.style.opacity = '0';
    exit.cancel();
    update();
    const entry = node.animate([{ opacity: 0 }, { opacity: 1 }], {
      duration: entryDuration, easing: 'ease-out', fill: 'both'
    });
    await entry.finished;
    entry.cancel();
    node.style.opacity = '';
  }

  function holdOutgoing(node, rect) {
    const hold = node.cloneNode(true);
    hold.classList.add('is-flying-active','groom-import');
    hold.querySelector('.editorial-testimonial-195__person-rating')?.remove();
    Object.assign(hold.style, {
      position: 'fixed', left: `${rect.left}px`, top: `${rect.top}px`,
      width: `${rect.width}px`, height: `${rect.height}px`, margin: '0',
      zIndex: '10000', pointerEvents: 'none', border: '0', background: '#111111'
    });
    matchFlightTypography(hold, node);
    section.closest('.strongfy-z-source-barber').append(hold);
    return hold;
  }

  async function show(index, direction = 'next') {
    if (busy || index === current) return;
    busy = true;
    starAnimations.forEach(animation => animation.cancel());
    starAnimations.clear();
    const content = [rating, mobileRating, quote];
    const outgoing = testimonials[current];
    const incoming = testimonials[index];
    const animate = !narrowScreen.matches;
    const showOutgoingOnRight = animate && direction === 'next';
    const travelDuration = 680;

    let flights = [];
    try {
      const previousRects = new Map(testimonials.map(person => [person.node, person.node.getBoundingClientRect()]));
      const previousQueued = new Map(testimonials.map(person => [person.node, person.node.classList.contains('is-queued')]));
      if (showOutgoingOnRight) {
        flights.push(holdOutgoing(outgoing.node, previousRects.get(outgoing.node)));
        outgoing.node.style.opacity = '0';
      }
      updatePeople(index);
      current = index;
      if (!animate) {
        updateContent(incoming);
        updateCounter(index);
        return;
      }

      updateRating(mobileRating, incoming.rating);
      const moving = moveCircles(previousRects, previousQueued, outgoing, incoming, direction, travelDuration);
      flights.push(...moving.flights);
      const transitions = [
        replaceContent(quote, () => {
          updateQuote(incoming);
          updateCounter(index);
        }, 270, 110, 180),
        replaceContent(rating, () => updateRating(rating, incoming.rating), 390, 110, 190)
      ];
      if (showOutgoingOnRight) {
        const holdFade = flights[0].animate([{ opacity: 1 }, { opacity: 0 }], {
          delay: 400, duration: 140, easing: 'ease-in', fill: 'both'
        });
        transitions.push(holdFade.finished);
      }
      await Promise.all([...moving.animations.map(animation => animation.finished), ...transitions]);
      moving.animations.forEach(animation => animation.cancel());
      testimonials.forEach(person => { person.node.style.visibility = ''; });
    } finally {
      flights.forEach(flight => {
        flight.getAnimations({ subtree: true }).forEach(animation => animation.cancel());
        flight.remove();
      });
      testimonials.forEach(person => {
        person.node.style.zIndex = '';
        person.node.style.opacity = '';
        person.node.style.visibility = '';
        person.node.classList.remove('is-flying-active');
        person.node.querySelector('strong').style.removeProperty('color');
        person.node.getAnimations().filter(animation => animation.id !== 'barbwoo-195-star-spin').forEach(animation => animation.cancel());
      });
      content.forEach(node => {
        node.style.opacity = '';
        node.getAnimations().forEach(animation => animation.cancel());
      });
      busy = false;
    }
  }

  peopleContainer.addEventListener('click', event => {
    const node = event.target.closest('.editorial-testimonial-195__identity');
    const index = testimonials.findIndex(person => person.node === node);
    if (index >= 0) show(index, 'next');
  });
  peopleContainer.addEventListener('keydown', event => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    const node = event.target.closest('.editorial-testimonial-195__identity');
    const index = testimonials.findIndex(person => person.node === node);
    if (index < 0) return;
    event.preventDefault();
    show(index, 'next');
  });

  quote.setAttribute('aria-live', 'polite');
  updatePeople(0);
  updateCounter(0);
})();
(function () {
  const section = document.getElementById('section-202bz');
  if (!section) return;

  const rowStates = [...section.querySelectorAll('.featured-green-202b__products')].map((row) => {
    const firstPanel = row.querySelector('.featured-green-202b__panel');
    const triggers = [...row.querySelectorAll('.featured-green-202b__trigger')];
    if (!firstPanel || triggers.length !== 3) return null;

    const panels = [firstPanel];
    triggers.slice(1).forEach((trigger, index) => {
      const panel = firstPanel.cloneNode(true);
      panel.id = `${firstPanel.id}-${index + 2}`;
      panel.classList.remove('is-active');
      panel.setAttribute('aria-labelledby', trigger.id);
      panel.setAttribute('aria-hidden', 'true');
      panel.inert = true;
      trigger.setAttribute('aria-controls', panel.id);
      trigger.closest('article').after(panel);
      panels.push(panel);
    });

    const setPanelWidth = () => {
      row.style.setProperty('--featured-green-202b-panel-width', `${row.getBoundingClientRect().width / 4}px`);
    };
    setPanelWidth();
    new ResizeObserver(setPanelWidth).observe(row);

    return { row, triggers, panels };
  }).filter(Boolean);

  function activate(rowIndex, cardIndex) {
    rowStates.forEach(({ row, triggers, panels }, index) => {
      const activeRow = index === rowIndex;
      row.classList.toggle('is-row-active', activeRow);
      triggers.forEach((trigger, position) => {
        const active = activeRow && position === cardIndex;
        const panel = panels[position];
        trigger.setAttribute('aria-expanded', String(active));
        panel.classList.toggle('is-active', active);
        panel.setAttribute('aria-hidden', String(!active));
        panel.inert = !active;
      });
    });
  }

  rowStates.forEach(({ triggers }, rowIndex) => {
    triggers.forEach((trigger, cardIndex) => {
      trigger.addEventListener('pointerenter', (event) => {
        if (event.pointerType !== 'touch') activate(rowIndex, cardIndex);
      });
      trigger.addEventListener('pointerdown', (event) => {
        if (event.pointerType === 'touch') activate(rowIndex, cardIndex);
      });
      trigger.addEventListener('focus', () => activate(rowIndex, cardIndex));
    });
  });

  activate(0, 0);
})();

(() => {
  const section = document.querySelector('#section-145z');
  const figure = section?.querySelector('.signature-treatments-layout figure');
  const firstPhoto = figure?.querySelector('img');
  const topCards = [...section?.querySelectorAll('.signature-treatment-categories > a:not(.signature-treatments-shop)') || []];
  const priceRows = [...section?.querySelectorAll('.signature-treatment-prices li') || []];
  const targets = [...topCards, ...priceRows];
  if (!figure || !firstPhoto || targets.length !== 8) return;

  const photos = [
    { src: firstPhoto.getAttribute('src'), description: 'Strength training' },
    { src: 'assets/images/body/training-floor.webp', description: 'Conditioning training' },
    { src: 'assets/images/body/runner-stretch.webp', description: 'Mobility session' },
    { src: 'assets/images/body/personal-training.webp', description: 'Personal coaching' },
    { src: 'assets/images/body/boxing-training.webp', description: 'Boxing training' },
    { src: 'assets/images/body/woman-resistance-band.webp', description: 'Recovery session' },
    { src: 'assets/images/body/trainer-floor-session.webp', description: 'Coached strength session' },
    { src: 'assets/images/body/training-pushup.webp', description: 'Functional training' }
  ];

  figure.classList.add('signature-treatments-deck');
  figure.setAttribute('role', 'img');
  figure.setAttribute('aria-live', 'polite');
  const cards = photos.map((photo, index) => {
    const image = index === 0 ? firstPhoto : document.createElement('img');
    if (index !== 0) {
      image.src = photo.src;
      image.loading = 'eager';
      image.decoding = 'async';
      figure.append(image);
    }
    image.alt = '';
    image.setAttribute('aria-hidden', 'true');
    image.classList.add('signature-treatments-deck__photo');
    image.style.zIndex = String(index + 1);
    return image;
  });

  let weights = photos.map((_, index) => index === 0 ? 1 : 0);
  let scales = photos.map((_, index) => index === 0 ? 1 : 1.035);
  let requested = 0;
  let frame = 0;
  let ready = false;

  function render() {
    let coverage = 0;
    cards.forEach((image, index) => {
      coverage += weights[index];
      // Preserve an opaque image beneath the dissolve, including interrupted hovers.
      image.style.opacity = String(coverage > 0 ? weights[index] / coverage : 0);
      image.style.transform = `scale(${scales[index]})`;
    });
  }

  function settle(index) {
    frame = 0;
    weights = photos.map((_, photoIndex) => photoIndex === index ? 1 : 0);
    scales = photos.map((_, photoIndex) => photoIndex === index ? 1 : 1.035);
    render();
    figure.dataset.activeImage = String(index);
    figure.setAttribute('aria-label', photos[index].description);
  }

  function moveTo(index) {
    cancelAnimationFrame(frame);
    // Start from the current blend so rapid hovering never queues old transitions.
    const startWeights = weights.slice();
    const startScales = scales.slice();
    const duration = 900;
    let startedAt;
    function animate(now) {
      startedAt ??= now;
      const progress = Math.min(1, (now - startedAt) / duration);
      if (progress === 1) {
        settle(index);
        return;
      }
      const eased = progress * progress * (3 - 2 * progress);
      weights = startWeights.map((weight, photoIndex) => weight * (1 - eased) + (photoIndex === index ? eased : 0));
      scales = startScales.map((scale, photoIndex) => {
        const destination = photoIndex === index ? 1 : 1.015;
        return scale + (destination - scale) * eased;
      });
      render();
      frame = requestAnimationFrame(animate);
    }
    frame = requestAnimationFrame(animate);
  }

  function activate(index) {
    if (index === requested) return;
    requested = index;
    if (ready) moveTo(index);
  }

  targets.forEach((target, index) => {
    target.addEventListener('pointerenter', () => activate(index));
    target.addEventListener('focus', () => activate(index));
    if (index < topCards.length) return;
    target.tabIndex = 0;
    target.setAttribute('role', 'button');
    target.setAttribute('aria-label', `Show photo for ${target.textContent.trim().replace(/\s+/g, ' ')}`);
    target.addEventListener('click', () => activate(index));
    target.addEventListener('keydown', event => {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      event.preventDefault();
      activate(index);
    });
  });

  settle(0);
  Promise.allSettled(cards.map(image => image.decode())).then(() => {
    ready = true;
    if (requested !== 0) moveTo(requested);
  });
})();

/* Shared navigation and section reveal behavior. */
(() => {
  const sections = [...document.querySelectorAll('.strongfy-z-section')];
  sections.forEach(section => {
    section.querySelectorAll('button[data-button-href],button[data-href]').forEach(button => {
      button.addEventListener('click', () => {
        const target = document.querySelector(button.dataset.buttonHref || button.dataset.href);
        target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });
  });
  const revealTargets = [...document.querySelectorAll('.strongfy-z-section.craft-import > .section-container')];
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-revealed');
      observer.unobserve(entry.target);
    }), { rootMargin: '0px 0px -10%', threshold: .03 });
    revealTargets.forEach(target => { target.classList.add('craft-section-reveal'); observer.observe(target); });
  }
  const form = document.querySelector('#groom-quiz-form-208-z');
  form?.addEventListener('submit', event => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const button = document.querySelector('[form="' + form.id + '"]');
    button.textContent = 'View Plans';
    button.type = 'button';
    button.addEventListener('click', () => document.getElementById('membership').scrollIntoView({ behavior: 'smooth', block: 'start' }), { once: true });
    document.getElementById('siteInteractionStatus').textContent = 'Explore memberships to plan your first session.';
  });
})();
/* Strongfy section 80bz: animated training support from Agro 80b. */
(() => {
  'use strict';
  const root = document.getElementById('section-80bz');
  if (!root) return;
  const items = [...root.querySelectorAll('.tech-statement-80b__item')];
  const buttons = items.map(item => item.querySelector('button'));
  let current = -1;
  function activate(index) {
    if (index === current) return;
    current = index;
    items.forEach((item, i) => {
      const active = i === index;
      item.classList.toggle('is-current', active);
      buttons[i].classList.toggle('is-current', active);
      buttons[i].setAttribute('aria-pressed', String(active));
      const detail = item.querySelector('.tech-statement-80__detail');
      detail.inert = !active;
      detail.setAttribute('aria-hidden', String(!active));
    });
  }
  activate(0);

  buttons.forEach((button, index) => {
    // Layout movement alone must not select a badge beneath a stationary pointer.
    button.addEventListener('pointermove', () => activate(index));
    button.addEventListener('focus', () => activate(index));
    button.addEventListener('click', () => activate(index));
    button.addEventListener('keydown', event => {
      let target;
      if (event.key === 'ArrowRight') target = (index + 1) % buttons.length;
      if (event.key === 'ArrowLeft') target = (index + buttons.length - 1) % buttons.length;
      if (event.key === 'Home') target = 0;
      if (event.key === 'End') target = buttons.length - 1;
      if (target === undefined) return;
      event.preventDefault();
      buttons[target].focus();
    });
  });
})();

(() => {
  'use strict';
  const namespace = 'http://www.w3.org/2000/svg';
  const moving = new Set();
  const speeds = [65, -78, 56, -70];
  let frame = 0;
  let previousTime = 0;

  function element(name, attributes) {
    const node = document.createElementNS(namespace, name);
    Object.entries(attributes).forEach(([key, value]) => node.setAttribute(key, value));
    return node;
  }

  function schedule() {
    if (frame && (!moving.size || document.hidden)) {
      cancelAnimationFrame(frame);
      frame = 0;
    }
    if (!frame && moving.size && !document.hidden) {
      previousTime = performance.now();
      frame = requestAnimationFrame(tick);
    }
  }

  function tick(time) {
    const seconds = Math.min((time - previousTime) / 1000, 0.064);
    previousTime = time;
    moving.forEach(state => {
      const target = state.engaged ? state.speed : 0;
      const ramp = state.engaged ? 0.22 : 0.4;
      const decay = Math.exp(-seconds / ramp);
      // Integrate the velocity ramp: no jump in angle or speed on enter/re-entry/leave.
      state.angle = (state.angle + target * seconds + (state.velocity - target) * ramp * (1 - decay)) % 360;
      state.velocity = target + (state.velocity - target) * decay;
      state.mask.setAttribute('transform', `rotate(${state.angle.toFixed(4)} 50 50)`);
      if (!state.engaged && Math.abs(state.velocity) < 0.02) {
        state.velocity = 0;
        moving.delete(state);
      }
    });
    frame = moving.size ? requestAnimationFrame(tick) : 0;
  }

  document.querySelectorAll('#section-80bz').forEach(section => {
    let visible = false;
    const refresh = [];
    section.querySelectorAll('.tech-statement-80__badge-option').forEach((button, index) => {
      const original = button.querySelector('.tech-statement-80__badge-photo');
      if (!original) return;
      const id = `${section.id}-rotating-mask-${index}`;
      const scene = element('svg', {
        class: 'tech-statement-80__mask-scene', viewBox: '0 0 100 100',
        'aria-hidden': 'true', focusable: 'false'
      });
      const definitions = element('defs', {});
      const mask = element('mask', {
        id, maskUnits: 'userSpaceOnUse', maskContentUnits: 'userSpaceOnUse',
        x: 0, y: 0, width: 100, height: 100, 'mask-type': 'alpha'
      });
      // Reuse Strongfy's existing badge shape; rotate the mask while the photo stays fixed.
      const silhouette = element('polygon', { points: '50.00,1.00 56.25,14.55 66.76,3.96 68.00,18.82 81.50,12.46 77.58,26.86 92.44,25.50 83.83,37.69 98.26,41.49 86.00,50.00 98.26,58.51 83.83,62.31 92.44,74.50 77.58,73.14 81.50,87.54 68.00,81.18 66.76,96.04 56.25,85.45 50.00,99.00 43.75,85.45 33.24,96.04 32.00,81.18 18.50,87.54 22.42,73.14 7.56,74.50 16.17,62.31 1.74,58.51 14.00,50.00 1.74,41.49 16.17,37.69 7.56,25.50 22.42,26.86 18.50,12.46 32.00,18.82 33.24,3.96 43.75,14.55', fill: '#fff' });
      const photo = element('image', {
        href: original.currentSrc || original.src, x: 0, y: 0, width: 100, height: 100,
        preserveAspectRatio: 'xMidYMid slice', mask: `url(#${id})`
      });
      mask.append(silhouette);
      definitions.append(mask);
      scene.append(definitions, photo);
      original.replaceWith(scene);

      const state = { mask: silhouette, speed: speeds[index % speeds.length], angle: 0, velocity: 0, engaged: false };
      let hovered = false;
      let focused = false;
      function engage() {
        state.engaged = button.classList.contains('is-current') || hovered || focused;
        if (!visible) {
          // Freeze the phase offscreen; resume with the same smooth speed ramp.
          state.velocity = 0;
          moving.delete(state);
        } else if (state.engaged || state.velocity) moving.add(state);
        schedule();
      }
      refresh.push(engage);
      button.addEventListener('pointerenter', event => {
        if (event.pointerType === 'touch') return;
        hovered = true;
        engage();
      });
      button.addEventListener('pointerleave', () => { hovered = false; engage(); });
      button.addEventListener('focus', () => { focused = button.matches(':focus-visible'); engage(); });
      button.addEventListener('blur', () => { focused = false; engage(); });
    });
    const visibility = new IntersectionObserver(entries => {
      visible = entries[0].isIntersecting && entries[0].intersectionRatio > 0;
      refresh.forEach(engage => engage());
    }, { threshold: [0, 0.001] });
    visibility.observe(section);
    // Selection can change through pointer, keyboard, or click in either layout.
    const selection = new MutationObserver(records => {
      if (records.some(record => record.target.matches('.tech-statement-80__badge-option'))) {
        refresh.forEach(engage => engage());
      }
    });
    selection.observe(section, { subtree: true, attributes: true, attributeFilter: ['class'] });
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { cancelAnimationFrame(frame); frame = 0; }
    else schedule();
  });
})();
