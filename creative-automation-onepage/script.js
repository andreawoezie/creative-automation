// Creative Automation – onepager

const minderBeweging = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- Mobiel menu ----------
const menuKnop = document.querySelector('.menu-knop');
const nav = document.getElementById('nav');

menuKnop.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  menuKnop.setAttribute('aria-expanded', open);
});
nav.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => {
    nav.classList.remove('open');
    menuKnop.setAttribute('aria-expanded', 'false');
  });
});

// ---------- Ankerlinks: hoofdstuk in het midden van het scherm ----------
const header = document.querySelector('header.top');

document.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener('click', (e) => {
    const doel = document.querySelector(link.getAttribute('href'));
    if (!doel) return;
    e.preventDefault();

    const headerHoogte = header.offsetHeight;
    const ruimte = window.innerHeight - headerHoogte;
    // offsetTop/offsetHeight negeren de verschijn-animatie (transform)
    const top = doel.offsetTop;
    const hoogte = doel.offsetHeight;
    let y;

    if (doel.id === 'top') {
      y = 0;
    } else if (hoogte < ruimte - 32) {
      // Past op het scherm: verticaal centreren onder de menubalk
      y = top - headerHoogte - (ruimte - hoogte) / 2;
    } else {
      // Te hoog (bv. op gsm): bovenkant net onder de menubalk
      y = top - headerHoogte - 16;
    }

    window.scrollTo({ top: y, behavior: minderBeweging ? 'auto' : 'smooth' });
    history.pushState(null, '', link.getAttribute('href'));
  });
});

// ---------- Secties verschijnen bij scrollen ----------
const reveals = document.querySelectorAll('.reveal');

if ('IntersectionObserver' in window && !minderBeweging) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('zichtbaar');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });
  reveals.forEach((el) => observer.observe(el));
} else {
  reveals.forEach((el) => el.classList.add('zichtbaar'));
}

// ---------- Tekst en vormen verschuiven bij scrollen ----------
const schuifRegels = document.querySelectorAll('[data-schuif]');
const vormen = document.querySelectorAll('[data-speed]');
const markeringen = document.querySelectorAll('.module mark');
const zwevers = document.querySelectorAll('.achtergrond i');
let bezig = false;

function update() {
  const vh = window.innerHeight;

  schuifRegels.forEach((regel) => {
    const richting = Number(regel.dataset.schuif);
    const top = regel.getBoundingClientRect().top;
    regel.style.transform = `translateX(${(top - vh) * 0.35 * richting}px)`;
  });

  vormen.forEach((vorm) => {
    const rect = vorm.parentElement.getBoundingClientRect();
    const afstand = rect.top + rect.height / 2 - vh / 2;
    vorm.style.transform = `translateY(${afstand * Number(vorm.dataset.speed)}px)`;
  });

  // Markeerstift: leeg onderaan het scherm, vol als het woord op 60% van de hoogte staat
  markeringen.forEach((mark) => {
    const top = mark.getBoundingClientRect().top;
    const vulling = Math.min(1, Math.max(0, (vh * 0.9 - top) / (vh * 0.3)));
    mark.style.backgroundSize = `${vulling * 100}% 62%`;
  });

  // Achtergrondvormen: elk op een eigen snelheid omhoog, en onderaan weer binnen
  const bereik = vh + 200;
  zwevers.forEach((vorm) => {
    const diep = Number(vorm.dataset.diep);
    const basis = vorm.offsetTop;
    const y = (((basis - window.scrollY * diep + 100) % bereik) + bereik) % bereik - 100;
    vorm.style.setProperty('--sy', `${y - basis}px`);
    vorm.style.setProperty('--sr', `${window.scrollY * diep * 0.15}deg`);
  });

  bezig = false;
}

// ---------- Interactieve scènes ----------
// Hover (muis) of tik (gsm) laat in elke scène de lesinhoud voelen.
const kleuren = ['var(--magenta)', 'var(--oranje)', 'var(--paars)', 'var(--roze)', 'var(--rood)'];
const isMuis = (e) => e.pointerType === 'mouse';

function scene(naam) {
  const el = document.querySelector('.scene.' + naam);
  const beeld = el.closest('.beeld');
  // Cursor-icoon verbergen zodra iemand de scène heeft ontdekt
  const ontdekt = () => beeld.classList.add('gespeeld');
  beeld.addEventListener('click', ontdekt);
  beeld.addEventListener('pointerenter', (e) => { if (isMuis(e)) ontdekt(); });
  return { el, beeld };
}

// 01 – Beeldbewerking: hover = batch op volle snelheid, klik = andere actie voor alle foto's
{
  const { el, beeld } = scene('batch');
  let actie = -1;
  let erboven = false;
  const tempo = (snelheid) => el.getAnimations({ subtree: true })
    .forEach((a) => a.updatePlaybackRate(snelheid));

  beeld.addEventListener('pointerenter', (e) => { if (isMuis(e)) { erboven = true; tempo(3); } });
  beeld.addEventListener('pointerleave', (e) => { if (isMuis(e)) { erboven = false; tempo(1); } });
  beeld.addEventListener('click', () => {
    actie = (actie + 1) % kleuren.length;
    el.style.setProperty('--actie', kleuren[actie]);
    el.dataset.actie = actie;
    if (!erboven) {
      // Op gsm: kort versnellen als feedback
      tempo(3);
      setTimeout(() => { if (!erboven) tempo(1); }, 1200);
    }
  });
}

// 02 – Social media: een rij in de spreadsheet vult story, post en banner
{
  const { el, beeld } = scene('social');
  const sheet = el.querySelector('.sheet');
  const vulling = el.querySelectorAll('.img, .cta');

  const kiesRij = (rij) => {
    if (el.dataset.rij === String(rij)) return;
    if (rij) el.dataset.rij = rij; else delete el.dataset.rij;
    if (rij && !minderBeweging) {
      vulling.forEach((v, i) => v.animate(
        [{ transform: 'scale(.6)' }, { transform: 'none' }],
        { duration: 350, delay: i * 40, easing: 'cubic-bezier(.2, .8, .2, 1)', fill: 'backwards' }
      ));
    }
  };

  sheet.addEventListener('pointermove', (e) => {
    if (!isMuis(e)) return;
    const r = sheet.getBoundingClientRect();
    const y = (e.clientY - r.top) / r.height * 106; // hoogte van de sheet in de scène
    kiesRij(Math.min(3, Math.max(1, Math.floor(y / 25))));
  });
  beeld.addEventListener('pointerleave', (e) => { if (isMuis(e)) kiesRij(null); });
  beeld.addEventListener('click', () => kiesRij((Number(el.dataset.rij) || 0) % 3 + 1));
}

// 03 – Content generatie: klik = nieuwe prompt, alle beelden in één consistente stijl
{
  const { el, beeld } = scene('genereer');
  let stijl = -1;
  beeld.addEventListener('click', () => {
    stijl = (stijl + 1) % kleuren.length;
    el.style.setProperty('--stijl', kleuren[stijl]);
    el.dataset.stijl = stijl;
    // Prompt opnieuw typen en beelden opnieuw genereren
    el.getAnimations({ subtree: true }).forEach((a) => {
      if (['typ', 'genereer'].includes(a.animationName)) a.currentTime = 0;
    });
  });
}

// 04 – Vibe coding & web: code en het blok dat ze bouwt lichten samen op
{
  const { el, beeld } = scene('web');
  const delen = el.querySelectorAll('[data-k]');
  const koppel = (k) => {
    if (k) el.dataset.koppel = k; else delete el.dataset.koppel;
    delen.forEach((d) => d.classList.toggle('aan', d.dataset.k === String(k)));
  };

  el.addEventListener('pointermove', (e) => {
    if (!isMuis(e)) return;
    const deel = e.target.closest('[data-k]');
    if (deel) koppel(deel.dataset.k);
  });
  beeld.addEventListener('pointerleave', (e) => { if (isMuis(e)) koppel(null); });
  beeld.addEventListener('click', (e) => {
    const deel = e.target.closest('[data-k]');
    const volgende = (Number(el.dataset.koppel) || 0) + 1;
    koppel(deel ? deel.dataset.k : (volgende > 4 ? null : volgende));
  });
}

// 05 – E-mailmarketing: klik = nieuwe inschrijver, die een reeks welkomstmails krijgt
{
  const { el, beeld } = scene('mail');
  const teller = el.querySelector('.teller');
  const knop = el.querySelector('.knop');
  let inschrijvers = 0;

  const telOp = () => {
    teller.textContent = ++inschrijvers;
    if (!minderBeweging) {
      teller.animate([{ transform: 'scale(1.5)' }, { transform: 'none' }],
        { duration: 300, easing: 'cubic-bezier(.2, .8, .2, 1)' });
    }
  };

  beeld.addEventListener('click', () => {
    if (minderBeweging) { telOp(); return; }

    knop.animate([{ transform: 'translate(2px, 2px)' }, { transform: 'none' }], { duration: 200 });

    ['var(--oranje)', 'var(--wit)', 'var(--magenta)'].forEach((kleur, i) => {
      const mail = document.createElement('span');
      mail.className = 'env reeks';
      mail.style.background = kleur;
      el.appendChild(mail);
      mail.animate([
        { opacity: 0, transform: 'translate(-6px, 0)' },
        { opacity: 1, transform: 'translate(6px, 0)', offset: .1 },
        { transform: 'translate(40px, -28px)', offset: .3 },
        { transform: 'translate(72px, 0)', offset: .5 },
        { transform: 'translate(104px, -28px)', offset: .7 },
        { opacity: 1, transform: 'translate(134px, 0)', offset: .9 },
        { opacity: 0, transform: 'translate(146px, 0)' },
      ], { duration: 1100, delay: i * 180, fill: 'both' }).onfinish = () => {
        mail.remove();
        if (i === 0) telOp();
      };
    });
  });
}

if (!minderBeweging) {
  window.addEventListener('scroll', () => {
    if (!bezig) {
      bezig = true;
      requestAnimationFrame(update);
    }
  }, { passive: true });
  window.addEventListener('resize', update);
  update();
}
