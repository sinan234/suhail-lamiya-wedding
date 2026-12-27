// ── Editable event details ────────────────────────────────────────────────
const weddingDate = new Date('2027-01-10T11:00:00+05:30');

const cover = document.querySelector('#cover');
const site = document.querySelector('#site');
const music = document.querySelector('#music');
const soundToggle = document.querySelector('#soundToggle');
const revealButton = document.querySelector('#revealButton');
const eventDetails = document.querySelector('#eventDetails');

document.querySelector('#openInvitation').addEventListener('click', () => {
  cover.classList.add('is-open');
  site.classList.add('visible');
  site.setAttribute('aria-hidden', 'false');
  music.play().catch(() => {});
  soundToggle.setAttribute('aria-label', 'Pause background music');
});

soundToggle.addEventListener('click', () => {
  if (music.paused) {
    music.play();
    soundToggle.innerHTML = '♪ <span>Sound on</span>';
  } else {
    music.pause();
    soundToggle.innerHTML = '♪ <span>Sound off</span>';
  }
});

revealButton.addEventListener('click', () => {
  const shown = eventDetails.classList.toggle('show');
  eventDetails.setAttribute('aria-hidden', String(!shown));
  revealButton.style.display = shown ? 'none' : '';
  if (shown) bloom();
});

// ── Countdown ──────────────────────────────────────────────────────────────
let countdownTimer;
function updateCountdown() {
  let remaining = weddingDate - new Date();
  if (remaining <= 0) {
    ['days', 'hours', 'minutes', 'seconds'].forEach(id => {
      const el = document.querySelector('#' + id);
      if (el) el.textContent = '00';
    });
    clearInterval(countdownTimer);
    return;
  }
  const units = [
    ['days', 86400000],
    ['hours', 3600000],
    ['minutes', 60000],
    ['seconds', 1000]
  ];
  units.forEach(([id, ms]) => {
    const value = Math.floor(remaining / ms);
    remaining %= ms;
    const el = document.querySelector('#' + id);
    if (el) el.textContent = String(value).padStart(id === 'days' ? 3 : 2, '0');
  });
}
countdownTimer = setInterval(updateCountdown, 1000);
updateCountdown();

// ── Petal bloom animation ──────────────────────────────────────────────────
let bloomFrame = null;
function bloom() {
  if (bloomFrame) cancelAnimationFrame(bloomFrame);
  const canvas = document.querySelector('#petals');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const size = () => {
    canvas.width = innerWidth * devicePixelRatio;
    canvas.height = innerHeight * devicePixelRatio;
    ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
  };
  size();
  const petals = Array.from({ length: 50 }, () => ({
    x: innerWidth * (0.2 + Math.random() * 0.6),
    y: innerHeight * 0.45,
    vx: (Math.random() - 0.5) * 5,
    vy: -2 - Math.random() * 7,
    r: 4 + Math.random() * 7,
    a: Math.random() * Math.PI,
    spin: (Math.random() - 0.5) * 0.16,
    life: 0
  }));
  function draw() {
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    let alive = false;
    petals.forEach(p => {
      p.life++;
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.09;
      p.a += p.spin;
      if (p.life < 150) {
        alive = true;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.a);
        ctx.fillStyle = p.life % 3 ? '#e7a2b2' : '#f7d8ba';
        ctx.globalAlpha = Math.max(0, 1 - p.life / 160);
        ctx.beginPath();
        ctx.ellipse(0, 0, p.r, p.r * 0.55, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    });
    if (alive) {
      bloomFrame = requestAnimationFrame(draw);
    } else {
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      bloomFrame = null;
    }
  }
  draw();
  addEventListener('resize', size, { once: true });
}

// ── Guest personalization (?to=Name) ─────────────────────────────────────
const guest = new URLSearchParams(location.search).get('to');
if (guest) {
  const h = document.querySelector('#coverHeading');
  if (h) h.innerHTML = 'For ' + guest.replace(/[<>&"]/g, '') + ',<br>with love';
}

// ── Add to calendar (.ics) ───────────────────────────────────────────────
const calBtn = document.querySelector('#calendarButton');
if (calBtn) calBtn.addEventListener('click', () => {
  const ics = ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//SuhailLamiya//Wedding//EN','BEGIN:VEVENT',
    'UID:suhail-lamiya-20270110@wedding','DTSTAMP:20261227T000000Z','DTSTART:20270110T053000Z','DTEND:20270110T073000Z',
    'SUMMARY:Suhail & Lamiya — Nikkah','LOCATION:Adoor Jumua Masjid\\, Adoor\\, Kannur',
    'DESCRIPTION:Wedding of Suhail & Lamiya. Maps: https://maps.app.goo.gl/G8ktmd5wE1umHTZJA?g_st=aw',
    'BEGIN:VALARM','TRIGGER:-P1D','ACTION:DISPLAY','DESCRIPTION:Tomorrow: Suhail & Lamiya Nikkah','END:VALARM',
    'END:VEVENT','END:VCALENDAR'].join('\r\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([ics], {type:'text/calendar'}));
  a.download = 'suhail-lamiya-wedding.ics'; a.click();
  URL.revokeObjectURL(a.href);
});

// ── Share ────────────────────────────────────────────────────────────────
const shareBtn = document.querySelector('#shareButton');
if (shareBtn) shareBtn.addEventListener('click', async () => {
  const data = {title:'Suhail & Lamiya | Wedding Invitation',
    text:'You are invited to the wedding of Suhail & Lamiya — Sunday 10 January 2027, 11:00 AM, Adoor Jumua Masjid, Adoor, Kannur.',
    url: location.href};
  if (navigator.share) { try { await navigator.share(data); } catch(e) {} }
  else window.open('https://wa.me/?text=' + encodeURIComponent(data.text + ' ' + data.url), '_blank');
});
