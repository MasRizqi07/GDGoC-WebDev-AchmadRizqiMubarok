const state = {
    participants: [],
    totalSlots: 30,
    isDark: true,
};

const form = document.getElementById('reg-form');
const nameInput = document.getElementById('name');
const emailInput = document.getElementById('email');
const nimInput = document.getElementById('nim');
const levelSelect = document.getElementById('level');
const waCheck = document.getElementById('wa-check');
const submitBtn = document.getElementById('submit-btn');
const toggleBtn = document.getElementById('toggle-theme-btn');
const slotCounter = document.getElementById('slot-counter');
const totalCount = document.getElementById('total-count');
const partList = document.getElementById('participants-list');
const toast = document.getElementById('toast');

const nameError = document.getElementById('name-error');
const emailError = document.getElementById('email-error');
const nimError = document.getElementById('nim-error');
const levelError = document.getElementById('level-error');

let toastTimer = null;

function showToast(msg, type = 'success') {
    toast.textContent = msg;
    toast.className = `toast show ${type}`;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
        toast.classList.remove('show');
    }, 3500);
}

function setError(input, errorEl, msg) {
    input.classList.add('error');
    errorEl.textContent = msg;
}

function clearError(input, errorEl) {
    input.classList.remove('error');
    errorEl.textContent = '';
}

function validateName(value) {
    if (!value.trim()) return 'Nama lengkap wajib diisi bro.';
    if (value.trim().length < 3) return 'Nama minimal 3 karakter dong.';
    return null;
}

function validateEmail(value) {
    if (!value.trim()) return 'Email wajib diisi ya.';
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(value)) return 'Format email ga valid nih.';
    return null;
}

function validateNIM(value) {
    if (!value.trim()) return 'NIM wajib diisi.';
    if (value.trim().length < 5) return 'NIM terlalu pendek.';
    const duplicate = state.participants.find(
        (p) => p.nim.toLowerCase() === value.trim().toLowerCase()
    );
    if (duplicate) return `NIM ini sudah terdaftar atas nama ${duplicate.name}.`;
    return null;
}

function validateLevel(value) {
    if (!value) return 'Pilih level pengalaman kamu dulu.';
    return null;
}

nameInput.addEventListener('blur', () => {
    const err = validateName(nameInput.value);
    err ? setError(nameInput, nameError, err) : clearError(nameInput, nameError);
});

emailInput.addEventListener('blur', () => {
    const err = validateEmail(emailInput.value);
    err ? setError(emailInput, emailError, err) : clearError(emailInput, emailError);
});

nimInput.addEventListener('blur', () => {
    const err = validateNIM(nimInput.value);
    err ? setError(nimInput, nimError, err) : clearError(nimInput, nimError);
});

levelSelect.addEventListener('change', () => {
    const err = validateLevel(levelSelect.value);
    err ? setError(levelSelect, levelError, err) : clearError(levelSelect, levelError);
});

function getInitials(name) {
    return name
        .trim()
        .split(' ')
        .slice(0, 2)
        .map((w) => w[0].toUpperCase())
        .join('');
}

function renderParticipants() {
    if (state.participants.length === 0) {
        partList.innerHTML = `
      <div class="empty-state">
        <span>😴</span>
        <p>Belum ada yang daftar nih.<br/>Jadilah yang pertama!</p>
      </div>`;
        return;
    }

    partList.innerHTML = state.participants
        .map(
            (p, i) => `
      <div class="participant-card" style="animation-delay:${i * 60}ms">
        <div class="participant-avatar">${getInitials(p.name)}</div>
        <div class="participant-info">
          <div class="participant-name">${escapeHTML(p.name)}</div>
          <div class="participant-meta">${escapeHTML(p.nim)} · ${p.wa ? '📱 WA' : ''}</div>
        </div>
        <span class="participant-level">${escapeHTML(p.level)}</span>
      </div>`
        )
        .join('');

    totalCount.textContent = state.participants.length;

    totalCount.style.transform = 'scale(1.3)';
    setTimeout(() => (totalCount.style.transform = 'scale(1)'), 300);
}

function updateSlotCounter() {
    const remaining = state.totalSlots - state.participants.length;
    const strong = slotCounter.querySelector('strong');
    strong.textContent = remaining;
    if (remaining <= 5) {
        strong.style.color = '#ff6b35';
        slotCounter.innerHTML = slotCounter.innerHTML.replace('🔥', '🚨');
    }
    if (remaining <= 0) {
        submitBtn.disabled = true;
        submitBtn.querySelector('.btn-text').textContent = 'Slot Penuh!';
        showToast('Slot sudah habis bro, next time!', 'error');
    }
}

form.addEventListener('submit', (e) => {
    e.preventDefault();

    const nameErr = validateName(nameInput.value);
    const emailErr = validateEmail(emailInput.value);
    const nimErr = validateNIM(nimInput.value);
    const levelErr = validateLevel(levelSelect.value);

    if (nameErr) setError(nameInput, nameError, nameErr); else clearError(nameInput, nameError);
    if (emailErr) setError(emailInput, emailError, emailErr); else clearError(emailInput, emailError);
    if (nimErr) setError(nimInput, nimError, nimErr); else clearError(nimInput, nimError);
    if (levelErr) setError(levelSelect, levelError, levelErr); else clearError(levelSelect, levelError);

    if (nameErr || emailErr || nimErr || levelErr) {
        showToast('Ada field yang belum bener nih, cek lagi!', 'error');
        return;
    }

    if (state.participants.length >= state.totalSlots) {
        showToast('Maaf, slot sudah penuh!', 'error');
        return;
    }

    const newParticipant = {
        name: nameInput.value.trim(),
        email: emailInput.value.trim(),
        nim: nimInput.value.trim(),
        level: levelSelect.value,
        wa: waCheck.checked,
    };

    state.participants.push(newParticipant);

    renderParticipants();
    updateSlotCounter();

    form.reset();
    [nameInput, emailInput, nimInput, levelSelect].forEach((el) =>
        el.classList.remove('error')
    );
    [nameError, emailError, nimError, levelError].forEach((el) =>
        (el.textContent = '')
    );

    showToast(`Yeay! ${newParticipant.name} berhasil didaftarkan 🎉`, 'success');

    setTimeout(() => {
        document.getElementById('participants-section').scrollIntoView({
            behavior: 'smooth', block: 'start',
        });
    }, 600);
});

toggleBtn.addEventListener('click', () => {
    state.isDark = !state.isDark;
    document.body.classList.toggle('light-mode', !state.isDark);
    toggleBtn.textContent = state.isDark ? '🌙' : '☀️';
    showToast(state.isDark ? 'Dark mode ON 🌙' : 'Light mode ON ☀️', 'success');
});

function escapeHTML(str) {
    const div = document.createElement('div');
    div.appendChild(document.createTextNode(str));
    return div.innerHTML;
}

(function init() {

    document.querySelectorAll('.topic-card').forEach((card, i) => {
        card.style.setProperty('--delay', i);
    });

    renderParticipants();
    updateSlotCounter();

    console.log('%c GDGoC ITATS — Web Dev Study Jam 🚀',
        'color: #00e5a0; font-size: 14px; font-weight: bold;');
    console.log('%c Built with HTML, CSS & JavaScript',
        'color: #888; font-size: 12px;');
})();