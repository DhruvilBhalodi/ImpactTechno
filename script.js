  const burger = document.getElementById('burger');
  const nav = document.getElementById('nav');
  burger.addEventListener('click', () => nav.classList.toggle('open'));
  nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => nav.classList.remove('open')));

  // Capabilities — tab bar + machine showcase (click a tab to switch machine)
  const capTabs = document.getElementById('capTabs');
  const capList = document.querySelector('.machine-list');
  const capItems = Array.from(capList.querySelectorAll('.machine-item'));
  let capIndex = 0;

  const capTabEls = capItems.map((item, i) => {
    const numEl = item.querySelector('.m-num');
    const nameEl = item.querySelector('.m-name');
    const body = item.querySelector('.machine-body');
    const num = (numEl ? numEl.textContent : String(i + 1)).trim();
    const name = (nameEl ? nameEl.textContent : 'Machine ' + (i + 1)).trim();
    const tab = document.createElement('button');
    tab.type = 'button';
    tab.className = 'cap-tab';
    tab.id = 'capTab-' + i;
    tab.setAttribute('role', 'tab');
    if (body && body.id) tab.setAttribute('aria-controls', body.id);
    tab.innerHTML = '<span class="ct-num">' + num + '</span><span class="ct-name">' + name + '</span>';
    tab.addEventListener('click', () => capShow(i));
    capTabs.appendChild(tab);
    return tab;
  });

  function capShow(i){
    capIndex = ((i % capItems.length) + capItems.length) % capItems.length;
    capItems.forEach((item, k) => {
      const on = k === capIndex;
      item.classList.toggle('open', on);
      item.setAttribute('aria-hidden', on ? 'false' : 'true');
      if (on) item.removeAttribute('inert'); else item.setAttribute('inert', '');
    });
    capTabEls.forEach((tab, k) => {
      const on = k === capIndex;
      tab.setAttribute('aria-selected', on ? 'true' : 'false');
      tab.tabIndex = on ? 0 : -1;
    });
  }

  capTabs.addEventListener('keydown', e => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    const step = e.key === 'ArrowRight' ? 1 : -1;
    const next = (capIndex + step + capItems.length) % capItems.length;
    capShow(next);
    capTabEls[next].focus();
  });

  capShow(0);

  // Industry component galleries — photos live in per-sector folders.
  // Add images named 1.jpg, 2.jpg, 3.jpg… (jpg/jpeg/png/webp) to the matching folder.
  const galleryData = {
    automotive: {
      title: 'Automotive',
      desc: 'Precision-machined components for automotive assemblies, drivetrains and mountings.',
      dir: 'images/components/automotive/'
    },
    'oil-gas': {
      title: 'Oil & Gas',
      desc: 'Durable machined components for oil and gas equipment, flow systems and fixtures.',
      dir: 'images/components/oil-gas/'
    },
    agriculture: {
      title: 'Agriculture',
      desc: 'Wear-resistant components for agricultural machinery, implements and drive systems.',
      dir: 'images/components/agriculture/'
    },
    general: {
      title: 'General Engineering Components',
      desc: 'Custom-machined parts for general engineering, fabrication and assembly work.',
      dir: 'images/components/general/'
    }
  };

  const galModal = document.getElementById('indGallery');
  const galTitle = document.getElementById('galTitle');
  const galSub = document.getElementById('galSub');
  const galGrid = document.getElementById('galGrid');
  const galClose = galModal.querySelector('.gallery-close');
  const IMG_EXTS = ['jpg', 'jpeg', 'jpe', 'jfif', 'pjpeg', 'pjp', 'png', 'apng', 'webp', 'gif', 'bmp', 'dib', 'avif', 'svg', 'svgz', 'ico', 'cur', 'tif', 'tiff', 'heic', 'heif', 'jxl', 'jp2'];
  const MAX_PHOTOS = 40;
  let galLastFocus = null;
  let galToken = 0;

  function imageExists(src) {
    return new Promise(resolve => {
      const im = new Image();
      im.onload = () => resolve(true);
      im.onerror = () => resolve(false);
      im.src = src;
    });
  }

  async function scanSector(dir, key) {
    // Preferred: the manifest lists every image in the folder, whatever its name.
    const manifest = window.GALLERY_PHOTOS && window.GALLERY_PHOTOS[key];
    if (Array.isArray(manifest) && manifest.length) return manifest.slice();

    // Fallback: probe numbered files (1.jpg, 2.jpg, ...) when no manifest exists.
    const found = [];
    for (let i = 1; i <= MAX_PHOTOS; i++) {
      let src = null;
      for (const ext of IMG_EXTS) {
        const candidate = dir + i + '.' + ext;
        if (await imageExists(candidate)) { src = candidate; break; }
      }
      if (!src) break;
      found.push(src);
    }
    return found;
  }

  let galPhotos = [];

  // Google-Photos style: pack photos into rows of equal height, widths follow aspect ratio.
  function galleryRows(items, width, targetH, gap) {
    const rows = [];
    let cur = [], sum = 0;
    for (const it of items) {
      cur.push(it); sum += it.ratio;
      const h = (width - gap * (cur.length - 1)) / sum;
      if (h <= targetH) { rows.push({ items: cur, sum }); cur = []; sum = 0; }
    }
    if (cur.length) rows.push({ items: cur, sum, last: true });
    return rows;
  }

  function renderGallery() {
    if (!galPhotos.length) {
      galGrid.innerHTML = '<div class="gallery-empty">Component photos for this sector are coming soon.</div>';
      return;
    }
    const small = window.innerWidth <= 640;
    const gap = small ? 8 : 12;
    const width = galGrid.clientWidth || 900;
    const targetH = small ? 130 : window.innerWidth <= 900 ? 170 : 210;
    const rows = galleryRows(galPhotos, width, targetH, gap);
    galGrid.innerHTML = rows.map(r => {
      let h = (width - gap * (r.items.length - 1)) / r.sum;
      let fixed = false;
      if (r.last && (r.items.length === 1 || h > targetH * 1.5)) { h = targetH; fixed = true; }
      const cells = r.items.map(it => {
        const basis = fixed
          ? 'flex:0 0 auto;width:' + (it.ratio * h).toFixed(2) + 'px'
          : 'flex:' + it.ratio + ' 1 0';
        return '<figure class="gallery-card" style="' + basis + ';height:' + h + 'px">' +
          '<img src="' + it.src + '" alt="' + it.alt + '" loading="lazy" decoding="async">' +
        '</figure>';
      }).join('');
      return '<div class="gallery-row" style="gap:' + gap + 'px">' + cells + '</div>';
    }).join('');
  }

  async function openGallery(key) {
    const g = galleryData[key];
    if (!g) return;
    const token = ++galToken;
    galTitle.textContent = g.title;
    galSub.textContent = g.desc;
    galGrid.innerHTML = '<div class="gallery-row" style="gap:12px">' +
      Array.from({ length: 3 }, () => '<div class="gc-skeleton"></div>').join('') + '</div>';
    galLastFocus = document.activeElement;
    galModal.classList.add('open');
    galModal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('gallery-open');
    galClose.focus();

    const photos = await scanSector(g.dir, key);
    if (token !== galToken) return;

    // Read each photo's real dimensions so rows can match its aspect ratio (no cropping).
    const loaded = await Promise.all(photos.map((src, i) => new Promise(resolve => {
      const im = new Image();
      im.onload = () => resolve({
        src,
        alt: g.title + ' component ' + (i + 1),
        ratio: (im.naturalWidth / im.naturalHeight) || 1
      });
      im.onerror = () => resolve(null);
      im.src = src;
    })));
    if (token !== galToken) return;
    galPhotos = loaded.filter(Boolean);
    renderGallery();
  }

  function closeGallery() {
    galToken++;
    galModal.classList.remove('open');
    galModal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('gallery-open');
    if (galLastFocus) galLastFocus.focus();
  }

  document.querySelectorAll('.ind[data-gallery]').forEach(btn => {
    btn.setAttribute('aria-label', 'View ' + btn.textContent.trim().replace(/\s*\+\s*$/, '') + ' gallery');
    btn.addEventListener('click', () => openGallery(btn.dataset.gallery));
  });
  galModal.querySelectorAll('[data-close]').forEach(el => el.addEventListener('click', closeGallery));
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && galModal.classList.contains('open')) closeGallery();
  });
  let galResizeTimer = null;
  window.addEventListener('resize', () => {
    if (!galModal.classList.contains('open') || !galPhotos.length) return;
    clearTimeout(galResizeTimer);
    galResizeTimer = setTimeout(renderGallery, 150);
  });

  // Hero dial — live clock (IST, the factory's time).
  // The seconds hand sweeps smoothly; colour indicates contact hours (9 AM – 9 PM IST).
  const heroTime = document.getElementById('heroTime');
  if (heroTime) {
    const heroTicker = document.getElementById('heroTicker');
    const heroState = document.getElementById('heroClockState');
    const heroArt = heroTime.closest('.hero-art');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const clockFmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', hour12: false });
    const hourFmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', hour: 'numeric', hour12: false });

    let shown = '';
    let openState = null;

    const paintClock = () => {
      const now = new Date();

      const stamp = clockFmt.format(now);
      if (stamp !== shown) { heroTime.textContent = stamp; shown = stamp; }

      const istHour = parseInt(hourFmt.format(now), 10) % 24;
      const isOpen = istHour >= 9 && istHour < 21;
      if (isOpen !== openState) {
        openState = isOpen;
        if (heroState) heroState.textContent = isOpen ? 'OPEN NOW' : 'AFTER HOURS';
        if (heroArt) heroArt.classList.toggle('is-closed', !isOpen);
      }

      if (heroTicker && !reduced) {
        // Seconds advance continuously, not in 1-second jumps.
        const secs = (now.getTime() / 1000) % 60;
        heroTicker.style.transform = 'rotate(' + (secs * 6) + 'deg)';
      }
    };

    paintClock();
    const clockFrame = () => {
      if (!document.hidden) paintClock();
      requestAnimationFrame(clockFrame);
    };
    requestAnimationFrame(clockFrame);
  }

  // Play the Why Impact background video while it is on screen.
  // Some phones refuse autoplay (Data Saver, battery saver, Low Power Mode),
  // so we retry on data load, on visibility change and on the first user gesture.
  const whyVideo = document.querySelector('.why-video');
  if (whyVideo) {
    whyVideo.muted = true;
    whyVideo.defaultMuted = true;
    whyVideo.setAttribute('muted', '');
    whyVideo.setAttribute('playsinline', '');
    whyVideo.setAttribute('webkit-playsinline', '');

    let whyOnScreen = false;

    const whyPlay = () => {
      if (!whyOnScreen || document.hidden) return;
      const p = whyVideo.play();
      if (p && typeof p.catch === 'function') p.catch(() => {});
    };

    const whyUnlock = () => {
      whyPlay();
      ['pointerdown', 'touchstart', 'click', 'scroll', 'keydown'].forEach(ev =>
        window.removeEventListener(ev, whyUnlock, true));
    };
    ['pointerdown', 'touchstart', 'click', 'scroll', 'keydown'].forEach(ev =>
      window.addEventListener(ev, whyUnlock, { passive: true, capture: true }));

    if ('IntersectionObserver' in window) {
      const whyObserver = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          whyOnScreen = entry.isIntersecting;
          if (entry.isIntersecting) whyPlay();
          else { try { whyVideo.pause(); } catch (e) {} }
        });
      }, { threshold: 0.01 });
      whyObserver.observe(whyVideo);
    } else {
      whyOnScreen = true;
      whyPlay();
    }

    // Retry once the media is actually ready — autoplay often fails during page load.
    whyVideo.addEventListener('loadeddata', whyPlay);
    whyVideo.addEventListener('canplay', whyPlay);
    document.addEventListener('visibilitychange', whyPlay);
  }

  const headerH = () => document.querySelector('header').offsetHeight;
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', (e) => {
      const href = link.getAttribute('href');
      if (!href || href === '#') return;
      const target = document.querySelector(href);
      if (!target) return;
      e.preventDefault();
      nav.classList.remove('open');
      const y = target.getBoundingClientRect().top + window.scrollY - headerH() - 16;
      window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
      history.replaceState(null, '', href);
    });
  });
