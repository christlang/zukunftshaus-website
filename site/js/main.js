// Mobile Navigation Toggle
const navToggle = document.getElementById('navToggle');
const navMenu = document.getElementById('navMenu');

if (navToggle && navMenu) {
  navToggle.addEventListener('click', () => {
    navMenu.classList.toggle('active');
  });
}


// Close menu when clicking a link
document.querySelectorAll('.nav-menu a').forEach(link => {
  link.addEventListener('click', () => {
    if (navMenu) {
      navMenu.classList.remove('active');
    }
  });
});

// Header shadow on scroll
const header = document.getElementById('header');
if (header) {
  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  });
}

// E-Mail Masking
(function() {
  const user = 'gemeinsam';
  const domain = 'zukunftshaus-ka.de';
  const email = user + '@' + domain;
  const mailto = 'mailto:' + email;

  document.querySelectorAll('.email-container').forEach(container => {
    container.href = mailto;
    const textSpan = container.querySelector('.email-text');
    if (textSpan) {
      textSpan.textContent = email;
    } else {
      // Fallback for containers without a dedicated text span
      container.textContent = email;
    }
  });
}());

// Aktuelles: aktuellen Artikel in der Themenliste hervorheben und Adresszeile mitführen
(function() {
  const toc = document.querySelector('.news-toc');
  const items = Array.from(document.querySelectorAll('.news-toc li'))
    .map(li => {
      const link = li.querySelector('a');
      return { li, link, entry: document.getElementById(link.hash.slice(1)) };
    })
    .filter(item => item.entry);
  if (!toc || !items.length) return;

  let active = null;
  let pinned = null; // per Link angesprungener Artikel, gilt bis zum nächsten manuellen Scrollen
  let pinSettled = false; // Sprung zum angeklickten Artikel ist abgeschlossen
  let settleTimer;
  let urlTimer;
  let framePending = false;

  // Scrollposition, ab der ein Artikel als aktueller gilt. Artikel am Seitenende, die
  // nicht bis nach oben gescrollt werden können, teilen sich die restliche Strecke.
  function getThresholds() {
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const offset = (parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0)
      + (parseFloat(getComputedStyle(items[0].entry).scrollMarginTop) || 0) + 8;
    const tops = items.map(({ entry }) => entry.getBoundingClientRect().top + window.scrollY - offset);
    const firstUnreachable = tops.findIndex(top => top > maxScroll - 8);
    if (firstUnreachable === -1) return tops;

    const start = firstUnreachable > 0 ? Math.max(tops[firstUnreachable - 1], 0) : 0;
    const step = (maxScroll - 2 - start) / (items.length - firstUnreachable);
    return tops.map((top, i) =>
      i < firstUnreachable ? top : start + step * (i - firstUnreachable + 1));
  }

  function highlight(item) {
    if (item === active) return;
    if (active) {
      active.li.classList.remove('active');
      active.link.removeAttribute('aria-current');
    }
    active = item;
    if (!item) return;
    item.li.classList.add('active');
    item.link.setAttribute('aria-current', 'true');

    // Eintrag in der mitlaufenden Liste sichtbar halten, ohne die Seite zu scrollen
    const tocRect = toc.getBoundingClientRect();
    const itemRect = item.li.getBoundingClientRect();
    if (itemRect.top < tocRect.top) {
      toc.scrollTop -= tocRect.top - itemRect.top + 16;
    } else if (itemRect.bottom > tocRect.bottom) {
      toc.scrollTop += itemRect.bottom - tocRect.bottom + 16;
    }
  }

  // replaceState: kein neuer Eintrag im Browserverlauf, kein Sprung auf der Seite.
  // Verzögert, weil Browser die Zahl der Aufrufe begrenzen.
  function updateUrl(item) {
    clearTimeout(urlTimer);
    urlTimer = setTimeout(() => {
      const hash = item ? item.link.hash : '';
      if (hash !== window.location.hash) {
        history.replaceState(history.state, '',
          window.location.pathname + window.location.search + hash);
      }
    }, 150);
  }

  function update(syncUrl) {
    if (pinned) {
      highlight(pinned);
      return;
    }
    const thresholds = getThresholds();
    let current = null;
    items.forEach((item, i) => {
      if (window.scrollY >= thresholds[i]) current = item;
    });
    // Am Seitenanfang den ersten Artikel markieren, sofern er schon gut sichtbar ist
    const firstVisible = items[0].entry.getBoundingClientRect().top < window.innerHeight / 2;
    highlight(current || (firstVisible ? items[0] : null));
    if (syncUrl) updateUrl(current);
  }

  function waitForSettle() {
    clearTimeout(settleTimer);
    settleTimer = setTimeout(() => { pinSettled = true; }, 200);
  }

  function pin(hash) {
    clearTimeout(urlTimer);
    pinSettled = false;
    waitForSettle();
    pinned = items.find(item => item.link.hash === hash) || null;
    update(false);
  }

  ['wheel', 'touchmove', 'keydown', 'pointerdown'].forEach(type => {
    window.addEventListener(type, () => { pinned = null; }, { passive: true });
  });
  items.forEach(({ link }) => link.addEventListener('click', event => {
    // Strg-/Umschalt-Klick öffnet einen neuen Tab, die Seite bleibt stehen
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    pin(link.hash);
  }));
  window.addEventListener('hashchange', () => pin(window.location.hash));
  window.addEventListener('scroll', () => {
    // Erneutes Scrollen nach dem Sprung (z. B. per Bildlaufleiste) löst die Markierung
    if (pinSettled) pinned = null;
    else waitForSettle();
    if (framePending) return;
    framePending = true;
    requestAnimationFrame(() => {
      framePending = false;
      update(true);
    });
  }, { passive: true });
  window.addEventListener('resize', () => update(false));

  pin(window.location.hash);
}());
