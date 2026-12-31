// =========================================================
// Christmas-Colored New Year PDF Scrapbook Maker
// =========================================================

const defaults = {
  'input-cover-top': 'Open it',
  'input-wax-text': 'Happy New Year',
  'input-cover-sub': 'A little gift made just for you ✦',
  'input-letter-title': 'HAPPY NEW YEAR',
  'input-letter-greeting': 'My dearest,',
  'input-letter-body':
    'I just wanted to take this moment as the year turns to remind you how deeply grateful I am for you. Every laugh, every quiet night, and every memory we shared made this year unforgettable.\n\nI hope this new year brings you all the warmth, peace, and happiness your heart deserves. Here is to many more seasons side by side. I love you endlessly.',
  'input-letter-sign': 'Forever yours, always.',
  'input-photo-label': 'Favorite person',
  'input-strip-caption': 'i love you,',
  'input-hand-note':
    'Thank you for being my safe place, my favorite smile, and the best part of my year. May our new year sparkle brighter than ever! ♥',
  'input-song-cta': 'CLICK HERE TO LISTEN TO OUR SONG',
  'input-song-title': 'Last Christmas — Wham!',
  'input-song-url': 'https://www.youtube.com/watch?v=E8gmARGvPlI',
  'input-closing-quote': 'Do you have a map?\nBecause I keep getting lost in your eyes.',
  'input-closing-year': '2027',
  'input-filename': 'Happy-New-Year-Gift.pdf',
};

// Text binding map: input id -> preview element id
const textBindings = [
  ['input-cover-top', 'preview-cover-top'],
  ['input-wax-text', 'preview-wax-text'],
  ['input-cover-sub', 'preview-cover-sub'],
  ['input-letter-title', 'preview-letter-title'],
  ['input-letter-greeting', 'preview-letter-greeting'],
  ['input-letter-body', 'preview-letter-body'],
  ['input-letter-sign', 'preview-letter-sign'],
  ['input-photo-label', 'preview-photo-label'],
  ['input-strip-caption', 'preview-strip-caption'],
  ['input-hand-note', 'preview-hand-note'],
  ['input-song-cta', 'preview-song-cta'],
  ['input-song-title', 'preview-song-title'],
  ['input-closing-quote', 'preview-closing-quote'],
  ['input-closing-year', 'preview-closing-year'],
];

// Sync all text inputs to live preview
function syncText() {
  for (const [inputId, previewId] of textBindings) {
    const input = document.getElementById(inputId);
    const preview = document.getElementById(previewId);
    if (input && preview) {
      preview.textContent = input.value;
    }
  }
  const urlInput = document.getElementById('input-song-url');
  const songCard = document.getElementById('song-link-card');
  if (urlInput && songCard) {
    const raw = urlInput.value.trim();
    songCard.href = raw ? normalizeUrl(raw) : 'https://www.youtube.com/watch?v=E8gmARGvPlI';
  }
}

function normalizeUrl(url) {
  if (/^https?:\/\//i.test(url)) return url;
  return 'https://' + url;
}

textBindings.forEach(([inputId]) => {
  const el = document.getElementById(inputId);
  if (el) el.addEventListener('input', syncText);
});

const urlInputEl = document.getElementById('input-song-url');
if (urlInputEl) urlInputEl.addEventListener('input', syncText);

// Initialize preview text immediately
syncText();

// =========================================================
// Theme Switcher
// =========================================================
document.querySelectorAll('.theme-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.theme-btn').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    document.body.className = btn.dataset.theme;
  });
});

// =========================================================
// Editor Tabs + Single Page Focus Support
// =========================================================
let singleMode = false;
const deck = document.getElementById('pages-deck');
const viewModeBtn = document.getElementById('btn-view-mode');

function focusPage(pageNum) {
  document.querySelectorAll('.pdf-page').forEach((p) => {
    p.classList.toggle('is-focused', p.dataset.page === String(pageNum));
  });
}
focusPage(1);

document.querySelectorAll('.tab-btn').forEach((btn, idx) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.tab-btn').forEach((b) => b.classList.remove('active'));
    document.querySelectorAll('.tab-panel').forEach((p) => p.classList.remove('active'));
    btn.classList.add('active');
    const panel = document.getElementById(btn.dataset.tab);
    if (panel) panel.classList.add('active');
    focusPage(idx + 1);
  });
});

if (viewModeBtn) {
  viewModeBtn.addEventListener('click', () => {
    singleMode = !singleMode;
    deck.classList.toggle('single-mode', singleMode);
    viewModeBtn.textContent = singleMode ? 'View: Single Page' : 'View: All Pages';
  });
}

// =========================================================
// Photo Upload Handling (Sidebar inputs + Direct click on slots)
// =========================================================
function applyImageToSlot(targetKey, file) {
  if (!file) return;
  const slot = document.getElementById('slot-' + targetKey);
  if (!slot) return;
  const reader = new FileReader();
  reader.onload = (e) => {
    slot.innerHTML = '';
    const img = document.createElement('img');
    img.src = e.target.result;
    img.alt = 'Uploaded photo';
    slot.appendChild(img);
  };
  reader.readAsDataURL(file);
}

document.querySelectorAll('input[type="file"][data-target]').forEach((input) => {
  input.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    applyImageToSlot(input.dataset.target, file);
  });
});

// Clicking any photo slot directly triggers its matching file picker
['film-1', 'film-2', 'film-3', 'film-4', 'song-photo'].forEach((key) => {
  const slot = document.getElementById('slot-' + key);
  if (!slot) return;
  slot.addEventListener('click', (e) => {
    if (key === 'song-photo') {
      // Prevent opening YouTube link while editing photo in preview
      e.preventDefault();
    }
    const picker = document.querySelector(`input[type="file"][data-target="${key}"]`);
    if (picker) picker.click();
  });
});

// =========================================================
// Reset Text Button
// =========================================================
document.getElementById('btn-reset')?.addEventListener('click', () => {
  Object.entries(defaults).forEach(([id, val]) => {
    const el = document.getElementById(id);
    if (el) el.value = val;
  });
  syncText();
});

// =========================================================
// Export Real 5-Page PDF with Clickable Link on Page 4
// =========================================================
const exportBtn = document.getElementById('btn-export-pdf');
const statusEl = document.getElementById('export-status');

exportBtn?.addEventListener('click', async () => {
  if (!window.html2canvas || !window.jspdf) {
    statusEl.textContent = 'PDF library unavailable offline — opening Print / Save as PDF...';
    window.print();
    return;
  }

  const prevSingleMode = singleMode;
  if (singleMode) {
    deck.classList.remove('single-mode');
  }

  exportBtn.disabled = true;
  statusEl.textContent = 'Rendering 5 high-resolution pages...';

  try {
    const { jsPDF } = window.jspdf;
    // Phone-friendly 9:16 page size in mm: 108mm x 192mm
    const pageW = 108;
    const pageH = 192;
    const doc = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: [pageW, pageH],
      compress: true,
    });

    const pages = Array.from(document.querySelectorAll('.pdf-page'));

    for (let i = 0; i < pages.length; i++) {
      const pageEl = pages[i];
      statusEl.textContent = `Rendering page ${i + 1} of ${pages.length}...`;

      // Temporarily remove border-radius & shadow so exported PDF pages are edge-to-edge
      const oldRadius = pageEl.style.borderRadius;
      const oldShadow = pageEl.style.boxShadow;
      pageEl.style.borderRadius = '0';
      pageEl.style.boxShadow = 'none';

      const canvas = await window.html2canvas(pageEl, {
        scale: 3,
        useCORS: true,
        backgroundColor: null,
        logging: false,
      });

      pageEl.style.borderRadius = oldRadius;
      pageEl.style.boxShadow = oldShadow;

      const imgData = canvas.toDataURL('image/jpeg', 0.94);
      if (i > 0) doc.addPage([pageW, pageH], 'portrait');
      doc.addImage(imgData, 'JPEG', 0, 0, pageW, pageH, undefined, 'FAST');

      // Add REAL clickable PDF hyperlink annotation over Page 4's "Our Song" card
      if (i === 3) {
        const card = document.getElementById('song-link-card');
        if (card) {
          const pRect = pageEl.getBoundingClientRect();
          const cRect = card.getBoundingClientRect();
          const relX = ((cRect.left - pRect.left) / pRect.width) * pageW;
          const relY = ((cRect.top - pRect.top) / pRect.height) * pageH;
          const relW = (cRect.width / pRect.width) * pageW;
          const relH = (cRect.height / pRect.height) * pageH;
          const linkUrl = normalizeUrl(
            document.getElementById('input-song-url')?.value.trim() ||
              'https://www.youtube.com/watch?v=E8gmARGvPlI'
          );
          doc.link(relX, relY, relW, relH, { url: linkUrl });
        }
      }
    }

    let filename = (document.getElementById('input-filename')?.value || 'Happy-New-Year-Gift.pdf').trim();
    if (!filename.toLowerCase().endsWith('.pdf')) filename += '.pdf';
    doc.save(filename);
    statusEl.textContent = `Saved ${filename} with clickable song link!`;
  } catch (err) {
    console.error(err);
    statusEl.textContent = 'Export hit a snag — try "Print / Save as Vector PDF".';
  } finally {
    exportBtn.disabled = false;
    if (prevSingleMode) {
      deck.classList.add('single-mode');
    }
  }
});

// Backup native Print / Save as Vector PDF button
document.getElementById('btn-print-pdf')?.addEventListener('click', () => {
  window.print();
});
