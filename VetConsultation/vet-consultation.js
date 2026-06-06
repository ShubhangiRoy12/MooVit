'use strict';

// ─────────────────────────────────────────────
//  DATA STORE
// ─────────────────────────────────────────────
const STORE_KEY = 'moovit_vet_consultations';
const PRESC_KEY = 'moovit_vet_prescriptions';

const VETS = [
  { id: 'V001', name: 'Dr. Priya Sharma',    initials: 'PS', specialization: 'Large Animal Specialist', experience: '12 yrs', consultFee: '₹450', rating: 5, availability: 'available', languages: 'Hindi, English' },
  { id: 'V002', name: 'Dr. Arjun Mehta',     initials: 'AM', specialization: 'Livestock & Poultry',    experience: '8 yrs',  consultFee: '₹380', rating: 4, availability: 'available', languages: 'Hindi, Marathi' },
  { id: 'V003', name: 'Dr. Sunita Reddy',    initials: 'SR', specialization: 'Dairy Herd Health',      experience: '15 yrs', consultFee: '₹520', rating: 5, availability: 'busy',      languages: 'Telugu, English' },
  { id: 'V004', name: 'Dr. Rahul Verma',     initials: 'RV', specialization: 'Veterinary Surgery',     experience: '10 yrs', consultFee: '₹600', rating: 4, availability: 'available', languages: 'Hindi, English' },
  { id: 'V005', name: 'Dr. Kavitha Nair',    initials: 'KN', specialization: 'Animal Nutrition',       experience: '6 yrs',  consultFee: '₹320', rating: 4, availability: 'offline',    languages: 'Malayalam, English' },
  { id: 'V006', name: 'Dr. Manish Tiwari',   initials: 'MT', specialization: 'Infectious Diseases',    experience: '11 yrs', consultFee: '₹490', rating: 5, availability: 'available', languages: 'Hindi, English' },
];

const DEFAULT_CONSULTATIONS = [
  { id: 'C001', vetId: 'V001', vetName: 'Dr. Priya Sharma', farmerName: 'Ramesh Kumar',   animal: 'Cow – HF Breed',       date: '2025-07-10', time: '10:00', type: 'Video',   status: 'Scheduled',   notes: 'Routine health check' },
  { id: 'C002', vetId: 'V002', vetName: 'Dr. Arjun Mehta',  farmerName: 'Suresh Patil',   animal: 'Buffalo – Murrah',     date: '2025-07-08', time: '14:30', type: 'Chat',    status: 'Completed',   notes: 'Mastitis treatment followup' },
  { id: 'C003', vetId: 'V003', vetName: 'Dr. Sunita Reddy', farmerName: 'Vijay Reddy',    animal: 'Goat – Boer',          date: '2025-07-09', time: '09:00', type: 'Video',   status: 'In Progress', notes: 'Respiratory symptoms' },
  { id: 'C004', vetId: 'V006', vetName: 'Dr. Manish Tiwari',farmerName: 'Amarjit Singh',  animal: 'Cattle – Jersey',      date: '2025-07-12', time: '16:00', type: 'Video',   status: 'Scheduled',   notes: 'Vaccination schedule' },
];

const DEFAULT_PRESCRIPTIONS = [
  {
    id: 'RX001', consultId: 'C002', vetName: 'Dr. Arjun Mehta', farmerName: 'Suresh Patil',
    animal: 'Buffalo – Murrah', date: '2025-07-08',
    medications: [
      { name: 'Enrofloxacin 5%', dosage: '2.5 ml/10 kg, once daily × 5 days' },
      { name: 'Meloxicam Inj.',  dosage: '0.5 mg/kg, once daily × 3 days' },
      { name: 'Vitamin B Complex',dosage: '10 ml IM, once daily × 3 days' },
    ],
    notes: 'Isolate the animal. Recheck in 7 days if no improvement.'
  },
  {
    id: 'RX002', consultId: 'C003', vetName: 'Dr. Sunita Reddy', farmerName: 'Vijay Reddy',
    animal: 'Goat – Boer', date: '2025-07-09',
    medications: [
      { name: 'Oxytetracycline 20%', dosage: '10 mg/kg, every 48 hrs × 3 doses' },
      { name: 'Tolfenamic Acid',     dosage: '4 mg/kg, IM once' },
    ],
    notes: 'Keep away from other goats. Ensure clean water and ventilation.'
  },
];

// Seed data once
function getConsultations() {
  const raw = localStorage.getItem(STORE_KEY);
  return raw ? JSON.parse(raw) : [...DEFAULT_CONSULTATIONS];
}

function saveConsultations(data) {
  localStorage.setItem(STORE_KEY, JSON.stringify(data));
}

function getPrescriptions() {
  const raw = localStorage.getItem(PRESC_KEY);
  return raw ? JSON.parse(raw) : [...DEFAULT_PRESCRIPTIONS];
}

// ─────────────────────────────────────────────
//  TOAST NOTIFICATIONS
// ─────────────────────────────────────────────
function showToast(message, type = 'success') {
  const icons = { success: '✅', error: '❌', info: 'ℹ️' };
  const container = document.getElementById('toastContainer');
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `<span>${icons[type]}</span><span>${message}</span>`;
  container.appendChild(toast);
  setTimeout(() => toast.remove(), 3300);
}

// ─────────────────────────────────────────────
//  TABS
// ─────────────────────────────────────────────
function initTabs() {
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
      btn.classList.add('active');
      document.getElementById(btn.dataset.tab).classList.add('active');
    });
  });
}

// ─────────────────────────────────────────────
//  EXPERTS TAB – render vet cards
// ─────────────────────────────────────────────
function renderStars(rating) {
  return Array.from({ length: 5 }, (_, i) =>
    `<span class="star${i >= rating ? ' empty' : ''}">★</span>`
  ).join('');
}

function availabilityBadge(status) {
  const map = {
    available: { cls: 'badge-available', label: 'Available Now' },
    busy:      { cls: 'badge-busy',      label: 'In Consultation' },
    offline:   { cls: 'badge-offline',   label: 'Offline' },
  };
  const { cls, label } = map[status] || map.offline;
  return `<span class="availability-badge ${cls}"><span class="dot"></span>${label}</span>`;
}

function renderVets(list) {
  const grid = document.getElementById('vetsGrid');
  if (!list.length) {
    grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1">
      <svg width="64" height="64" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
      <h3>No experts found</h3><p>Try adjusting your search or filter</p></div>`;
    return;
  }
  grid.innerHTML = list.map(v => `
    <div class="vet-card">
      <div class="vet-avatar">${v.initials}</div>
      <div class="vet-name">${v.name}</div>
      <div class="vet-spec">${v.specialization}</div>
      <div class="vet-meta">
        <span>🏅 ${v.experience}</span>
        <span>💬 ${v.languages}</span>
        <span>💵 ${v.consultFee}</span>
      </div>
      <div class="vet-rating">${renderStars(v.rating)}</div>
      ${availabilityBadge(v.availability)}
      <button class="book-btn" onclick="openBookingModal('${v.id}')"
        ${v.availability === 'offline' ? 'disabled' : ''}>
        📅 Book Consultation
      </button>
    </div>`).join('');
}

function initExpertsTab() {
  renderVets(VETS);

  const searchInput  = document.getElementById('vetSearch');
  const filterSelect = document.getElementById('vetFilter');

  function applyFilter() {
    const q   = searchInput.value.toLowerCase();
    const spec = filterSelect.value;
    const filtered = VETS.filter(v => {
      const matchQ    = !q || v.name.toLowerCase().includes(q) || v.specialization.toLowerCase().includes(q);
      const matchSpec = !spec || v.availability === spec;
      return matchQ && matchSpec;
    });
    renderVets(filtered);
  }

  searchInput.addEventListener('input', applyFilter);
  filterSelect.addEventListener('change', applyFilter);
}

// ─────────────────────────────────────────────
//  BOOKING MODAL
// ─────────────────────────────────────────────
function openBookingModal(vetId) {
  const vet = VETS.find(v => v.id === vetId);
  if (!vet) return;

  document.getElementById('modalVetName').textContent   = vet.name;
  document.getElementById('modalVetSpec').textContent   = vet.specialization;
  document.getElementById('modalVetFee').textContent    = vet.consultFee;
  document.getElementById('bookVetId').value            = vetId;

  // Set min date to today
  const today = new Date().toISOString().split('T')[0];
  document.getElementById('bookDate').min = today;
  document.getElementById('bookDate').value = today;

  document.getElementById('bookingModal').classList.add('active');
}

function closeBookingModal() {
  document.getElementById('bookingModal').classList.remove('active');
  document.getElementById('bookingForm').reset();
}

function initBookingModal() {
  document.getElementById('bookingForm').addEventListener('submit', e => {
    e.preventDefault();
    const vetId      = document.getElementById('bookVetId').value;
    const vet        = VETS.find(v => v.id === vetId);
    const farmerName = document.getElementById('bookFarmerName').value.trim();
    const animal     = document.getElementById('bookAnimal').value.trim();
    const date       = document.getElementById('bookDate').value;
    const time       = document.getElementById('bookTime').value;
    const type       = document.getElementById('bookType').value;
    const notes      = document.getElementById('bookNotes').value.trim();

    const consultations = getConsultations();
    const newId = 'C' + String(consultations.length + 1).padStart(3, '0');

    consultations.push({
      id: newId, vetId, vetName: vet.name, farmerName, animal, date, time, type,
      status: 'Scheduled', notes: notes || '—'
    });

    saveConsultations(consultations);
    closeBookingModal();
    renderConsultations();
    showToast(`Consultation booked with ${vet.name} on ${date} at ${time}!`, 'success');

    // Switch to My Consultations tab
    document.querySelector('[data-tab="tab-consultations"]').click();
  });
}

// ─────────────────────────────────────────────
//  MY CONSULTATIONS TAB
// ─────────────────────────────────────────────
function statusPill(status) {
  const map = {
    'Scheduled':   'pill-scheduled',
    'Completed':   'pill-completed',
    'Cancelled':   'pill-cancelled',
    'In Progress': 'pill-inprogress',
  };
  return `<span class="status-pill ${map[status] || ''}">${status}</span>`;
}

function renderConsultations() {
  const consultations = getConsultations();
  const tbody = document.getElementById('consultationsTbody');

  if (!consultations.length) {
    tbody.innerHTML = `<tr><td colspan="8">
      <div class="empty-state"><h3>No consultations yet</h3><p>Book your first consultation from the Experts tab.</p></div>
    </td></tr>`;
    return;
  }

  tbody.innerHTML = consultations.map((c, i) => `
    <tr>
      <td><strong>${c.id}</strong></td>
      <td>${c.vetName}</td>
      <td>${c.animal}</td>
      <td>${c.date}</td>
      <td>${c.time}</td>
      <td><span style="background:#dbeafe;color:#1e40af;padding:.2rem .6rem;border-radius:6px;font-size:.8rem;font-weight:600">${c.type}</span></td>
      <td>${statusPill(c.status)}</td>
      <td>
        ${c.status === 'Scheduled' || c.status === 'In Progress'
          ? `<button class="action-btn btn-join" onclick="joinVideoCall('${c.id}')">▶ Join</button>`
          : ''}
        ${c.status === 'Scheduled'
          ? `<button class="action-btn btn-cancel" onclick="cancelConsultation(${i})">✕</button>`
          : ''}
        <button class="action-btn btn-view" onclick="viewNotes('${c.id}')">📋</button>
      </td>
    </tr>`).join('');
}

window.cancelConsultation = function(index) {
  if (!confirm('Cancel this consultation?')) return;
  const consultations = getConsultations();
  consultations[index].status = 'Cancelled';
  saveConsultations(consultations);
  renderConsultations();
  showToast('Consultation cancelled.', 'info');
};

window.joinVideoCall = function(id) {
  const consultations = getConsultations();
  const c = consultations.find(x => x.id === id);
  if (!c) return;
  // Switch to video tab and update UI
  document.querySelector('[data-tab="tab-video"]').click();
  document.getElementById('videoVetName').textContent   = c.vetName;
  document.getElementById('videoAnimal').textContent    = c.animal;
  document.getElementById('videoDate').textContent      = `${c.date} at ${c.time}`;
  document.getElementById('videoConsultId').textContent = c.id;
  showToast(`Joining session with ${c.vetName}…`, 'info');
};

window.viewNotes = function(id) {
  const consultations = getConsultations();
  const c = consultations.find(x => x.id === id);
  if (!c) return;
  alert(`📋 Notes for ${c.id}\n\nVet: ${c.vetName}\nAnimal: ${c.animal}\nNotes: ${c.notes}`);
};

// ─────────────────────────────────────────────
//  PRESCRIPTIONS TAB
// ─────────────────────────────────────────────
function renderPrescriptions() {
  const prescriptions = getPrescriptions();
  const grid = document.getElementById('rxGrid');

  if (!prescriptions.length) {
    grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1">
      <h3>No prescriptions yet</h3><p>Prescriptions appear after completed consultations.</p></div>`;
    return;
  }

  grid.innerHTML = prescriptions.map(rx => `
    <div class="rx-card">
      <div class="rx-header">
        <span class="rx-id">Rx #${rx.id}</span>
        <span class="rx-date">📅 ${rx.date}</span>
      </div>
      <div class="rx-vet">🩺 ${rx.vetName}</div>
      <div class="rx-animal">🐄 ${rx.animal} — ${rx.farmerName}</div>
      <ul class="rx-meds">
        ${rx.medications.map(m => `
          <li>
            <span class="med-dot"></span>
            <div><div class="med-name">${m.name}</div><div class="med-dosage">${m.dosage}</div></div>
          </li>`).join('')}
      </ul>
      <div class="rx-notes">📝 ${rx.notes}</div>
      <button class="btn-download" onclick="downloadPrescription('${rx.id}')">
        ⬇ Download PDF
      </button>
    </div>`).join('');
}

window.downloadPrescription = function(id) {
  const prescriptions = getPrescriptions();
  const rx = prescriptions.find(p => p.id === id);
  if (!rx) return;

  const content = [
    '═══════════════════════════════════════════════════',
    '           MOOVIT VET CONSULTATION – PRESCRIPTION',
    '═══════════════════════════════════════════════════',
    `Rx ID   : ${rx.id}`,
    `Date    : ${rx.date}`,
    `Vet     : ${rx.vetName}`,
    `Farmer  : ${rx.farmerName}`,
    `Animal  : ${rx.animal}`,
    '───────────────────────────────────────────────────',
    'MEDICATIONS:',
    ...rx.medications.map((m, i) => `  ${i + 1}. ${m.name}\n     Dosage: ${m.dosage}`),
    '───────────────────────────────────────────────────',
    `NOTES: ${rx.notes}`,
    '═══════════════════════════════════════════════════',
    '  MooVit – Connecting Farmers with Expert Vets',
  ].join('\n');

  const blob = new Blob([content], { type: 'text/plain' });
  const a    = document.createElement('a');
  a.href     = URL.createObjectURL(blob);
  a.download = `Prescription_${rx.id}.txt`;
  a.click();
  URL.revokeObjectURL(a.href);
  showToast('Prescription downloaded!', 'success');
};

// ─────────────────────────────────────────────
//  VIDEO TAB CONTROLS
// ─────────────────────────────────────────────
function initVideoControls() {
  let micOn = true, camOn = true;

  document.getElementById('btnMic').addEventListener('click', function () {
    micOn = !micOn;
    this.textContent = micOn ? '🎤' : '🔇';
    this.title = micOn ? 'Mute Mic' : 'Unmute Mic';
    showToast(micOn ? 'Microphone on' : 'Microphone muted', 'info');
  });

  document.getElementById('btnCam').addEventListener('click', function () {
    camOn = !camOn;
    this.textContent = camOn ? '📷' : '📷';
    this.style.opacity = camOn ? '1' : '.5';
    this.title = camOn ? 'Turn off Camera' : 'Turn on Camera';
    showToast(camOn ? 'Camera on' : 'Camera off', 'info');
  });

  document.getElementById('btnEnd').addEventListener('click', () => {
    if (confirm('End the video consultation?')) {
      showToast('Consultation session ended.', 'info');
      document.querySelector('[data-tab="tab-consultations"]').click();
    }
  });

  document.getElementById('btnChat').addEventListener('click', () => {
    showToast('In-session chat coming soon!', 'info');
  });
}

// ─────────────────────────────────────────────
//  BOOK DIRECT FORM (in Schedule tab)
// ─────────────────────────────────────────────
function initScheduleForm() {
  document.getElementById('directBookForm').addEventListener('submit', e => {
    e.preventDefault();
    const vetId      = document.getElementById('dbVetSelect').value;
    const vet        = VETS.find(v => v.id === vetId);
    const farmerName = document.getElementById('dbFarmerName').value.trim();
    const animal     = document.getElementById('dbAnimal').value.trim();
    const date       = document.getElementById('dbDate').value;
    const time       = document.getElementById('dbTime').value;
    const type       = document.getElementById('dbType').value;
    const notes      = document.getElementById('dbNotes').value.trim();

    const consultations = getConsultations();
    const newId = 'C' + String(consultations.length + 1).padStart(3, '0');

    consultations.push({ id: newId, vetId, vetName: vet.name, farmerName, animal, date, time, type, status: 'Scheduled', notes: notes || '—' });
    saveConsultations(consultations);
    renderConsultations();
    showToast(`Appointment scheduled with ${vet.name}!`, 'success');
    e.target.reset();
    document.querySelector('[data-tab="tab-consultations"]').click();
  });

  // Populate vet select
  const select = document.getElementById('dbVetSelect');
  VETS.filter(v => v.availability !== 'offline').forEach(v => {
    const opt = document.createElement('option');
    opt.value = v.id;
    opt.textContent = `${v.name} – ${v.specialization} (${v.consultFee})`;
    select.appendChild(opt);
  });

  const today = new Date().toISOString().split('T')[0];
  document.getElementById('dbDate').min = today;
}

// ─────────────────────────────────────────────
//  UPCOMING SESSIONS SIDEBAR (Video tab)
// ─────────────────────────────────────────────
function renderUpcomingSessions() {
  const consultations = getConsultations().filter(c => c.status === 'Scheduled' || c.status === 'In Progress');
  const list = document.getElementById('upcomingList');
  if (!consultations.length) {
    list.innerHTML = '<p style="color:var(--muted);font-size:.85rem;text-align:center;padding:1rem">No upcoming sessions</p>';
    return;
  }
  list.innerHTML = consultations.slice(0, 4).map(c => `
    <div class="slot-item">
      <div class="slot-time">${c.time}</div>
      <div class="slot-info">
        <div class="vet-n">${c.vetName}</div>
        <div class="animal">${c.animal} · ${c.date}</div>
      </div>
    </div>`).join('');
}

// ─────────────────────────────────────────────
//  INIT
// ─────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  initTabs();
  initExpertsTab();
  initBookingModal();
  initVideoControls();
  initScheduleForm();
  renderConsultations();
  renderPrescriptions();
  renderUpcomingSessions();

  // Close modal on overlay click
  document.getElementById('bookingModal').addEventListener('click', e => {
    if (e.target === e.currentTarget) closeBookingModal();
  });

  // Update stats
  const consultations = getConsultations();
  document.getElementById('statExperts').textContent      = VETS.filter(v => v.availability !== 'offline').length;
  document.getElementById('statConsultations').textContent = consultations.filter(c => c.status === 'Completed').length;
  document.getElementById('statScheduled').textContent    = consultations.filter(c => c.status === 'Scheduled').length;
  document.getElementById('statPrescriptions').textContent = getPrescriptions().length;
});

window.openBookingModal  = openBookingModal;
window.closeBookingModal = closeBookingModal;
