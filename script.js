const FLEET = [
  { id: 'vios', name: 'Toyota Vios 1.3 XLE', category: 'Sedan', rate: 1800, seats: 5, transmission: 'Automatic', fuel: 'Gasoline', color: '#b85d34' },
  { id: 'city', name: 'Honda City RS', category: 'Sedan', rate: 2100, seats: 5, transmission: 'CVT', fuel: 'Gasoline', color: '#8f3f24' },
  { id: 'fortuner', name: 'Toyota Fortuner 4x2', category: 'SUV', rate: 3600, seats: 7, transmission: 'Automatic', fuel: 'Diesel', color: '#4d5d4e' },
  { id: 'montero', name: 'Mitsubishi Montero Sport', category: 'SUV', rate: 3500, seats: 7, transmission: 'Automatic', fuel: 'Diesel', color: '#3b4a59' },
  { id: 'hiace', name: 'Toyota Hiace Commuter', category: 'Van', rate: 4500, seats: 15, transmission: 'Manual', fuel: 'Diesel', color: '#7a6855' },
  { id: 'nmax', name: 'Yamaha NMAX 155', category: 'Motorcycle', rate: 750, seats: 2, transmission: 'Automatic', fuel: 'Gasoline', color: '#c45b2b' },
  { id: 'click', name: 'Honda Click 125i', category: 'Motorcycle', rate: 600, seats: 2, transmission: 'Automatic', fuel: 'Gasoline', color: '#9c4327' },
  { id: 'atto3', name: 'BYD Atto 3 Dynamic', category: 'Electric', rate: 3200, seats: 5, transmission: 'Single-Speed', fuel: 'Electric (410km)', color: '#2e7d6b' }
];

const STORAGE_KEY = 'bicoldrive_bookings_v1';
const THEME_KEY = 'bicoldrive_theme';

let state = {
  category: 'All',
  search: '',
  sort: 'featured',
  availableOnly: false,
  selectedVehicle: null,
  bookings: JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]')
};

const $ = (sel) => document.querySelector(sel);

function formatPHP(amount) {
  return '₱' + Math.round(amount).toLocaleString('en-PH');
}

function getVehicleIllustration(category, color) {
  if (category === 'Motorcycle') {
    return `<svg viewBox="0 0 180 95" fill="none">
      <circle cx="44" cy="68" r="18" stroke="#2a211b" stroke-width="6" fill="#fff"/>
      <circle cx="136" cy="68" r="18" stroke="#2a211b" stroke-width="6" fill="#fff"/>
      <path d="M44 68 L74 42 L108 42 L136 68" stroke="${color}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M68 42 L95 30 L118 35" stroke="${color}" stroke-width="10" stroke-linecap="round"/>
      <circle cx="116" cy="26" r="5" fill="#f7c948"/>
    </svg>`;
  }
  if (category === 'Van') {
    return `<svg viewBox="0 0 180 95" fill="none">
      <rect x="18" y="22" width="144" height="46" rx="14" fill="${color}"/>
      <rect x="30" y="30" width="32" height="16" rx="4" fill="#f6efe4" opacity="0.9"/>
      <rect x="68" y="30" width="32" height="16" rx="4" fill="#f6efe4" opacity="0.9"/>
      <rect x="106" y="30" width="38" height="16" rx="4" fill="#f6efe4" opacity="0.9"/>
      <circle cx="48" cy="70" r="14" fill="#2a211b"/><circle cx="48" cy="70" r="6" fill="#ddd"/>
      <circle cx="132" cy="70" r="14" fill="#2a211b"/><circle cx="132" cy="70" r="6" fill="#ddd"/>
    </svg>`;
  }
  const roofPath = category === 'SUV'
    ? 'M36 44 L54 22 L126 22 L146 44 Z'
    : 'M42 44 L62 24 L118 24 L138 44 Z';
  return `<svg viewBox="0 0 180 95" fill="none">
    <path d="${roofPath}" fill="${color}" opacity="0.88"/>
    <rect x="20" y="42" width="140" height="26" rx="11" fill="${color}"/>
    <path d="M58 28 L116 28 L130 42 L48 42 Z" fill="#f6efe4" opacity="0.9"/>
    <circle cx="50" cy="70" r="14" fill="#2a211b"/><circle cx="50" cy="70" r="6" fill="#ddd"/>
    <circle cx="130" cy="70" r="14" fill="#2a211b"/><circle cx="130" cy="70" r="6" fill="#ddd"/>
  </svg>`;
}

function isReserved(vehicleId) {
  return state.bookings.some(b => b.vehicleId === vehicleId);
}

function updateStats() {
  const reservedIds = new Set(state.bookings.map(b => b.vehicleId));
  $('#statTotal').textContent = FLEET.length;
  $('#statAvailable').textContent = FLEET.length - reservedIds.size;
  $('#bookingCount').textContent = state.bookings.length;
}

function renderFleet() {
  const query = state.search.trim().toLowerCase();
  let list = FLEET.filter(v => {
    const matchesCat = state.category === 'All' || v.category === state.category;
    const matchesSearch = !query ||
      v.name.toLowerCase().includes(query) ||
      v.fuel.toLowerCase().includes(query) ||
      v.category.toLowerCase().includes(query);
    const matchesAvail = !state.availableOnly || !isReserved(v.id);
    return matchesCat && matchesSearch && matchesAvail;
  });

  if (state.sort === 'price-asc') list.sort((a, b) => a.rate - b.rate);
  if (state.sort === 'price-desc') list.sort((a, b) => b.rate - a.rate);
  if (state.sort === 'seats-desc') list.sort((a, b) => b.seats - a.seats);

  const grid = $('#fleetGrid');
  if (!list.length) {
    grid.innerHTML = `<div class="empty-state"><h3>No matching vehicles</h3><p>Try clearing your search or switching category filters.</p></div>`;
    return;
  }

  grid.innerHTML = list.map(v => {
    const reserved = isReserved(v.id);
    return `
      <article class="card">
        <div class="card-visual">
          <span class="badge-cat">${v.category}</span>
          <span class="badge-status ${reserved ? 'status-reserved' : 'status-available'}">
            ${reserved ? 'Reserved' : 'Available'}
          </span>
          ${getVehicleIllustration(v.category, v.color)}
        </div>
        <div class="card-body">
          <div class="card-title-row">
            <div>
              <h3>${v.name}</h3>
              <div class="card-sub">${v.transmission} · ${v.fuel}</div>
            </div>
          </div>
          <div class="specs">
            <span class="spec-tag">👥 ${v.seats} Seats</span>
            <span class="spec-tag">⚙️ ${v.transmission}</span>
            <span class="spec-tag">⛽ ${v.fuel}</span>
          </div>
          <div class="card-footer">
            <div class="price">${formatPHP(v.rate)} <span>/ day</span></div>
            <button class="btn-primary" type="button" data-book="${v.id}" ${reserved ? 'disabled' : ''}>
              ${reserved ? 'Booked' : 'Rent Now'}
            </button>
          </div>
        </div>
      </article>
    `;
  }).join('');
}

function getRentalDays() {
  const start = new Date($('#pickupDate').value);
  const end = new Date($('#returnDate').value);
  if (isNaN(start) || isNaN(end)) return 1;
  const diff = Math.ceil((end - start) / (1000 * 60 * 60 * 24));
  return Math.max(1, diff);
}

function updateCostSummary() {
  const v = state.selectedVehicle;
  if (!v) return;
  const days = getRentalDays();
  const addonsDaily = [...document.querySelectorAll('.addon-check:checked')]
    .reduce((sum, el) => sum + Number(el.value), 0);
  const baseTotal = v.rate * days;
  const addonsTotal = addonsDaily * days;
  const vat = (baseTotal + addonsTotal) * 0.12;
  const grandTotal = baseTotal + addonsTotal + vat;

  $('#costSummary').innerHTML = `
    <div class="summary-row"><span>${v.name} (${days} ${days === 1 ? 'day' : 'days'})</span><span>${formatPHP(baseTotal)}</span></div>
    <div class="summary-row"><span>Selected add-ons (${days} ${days === 1 ? 'day' : 'days'})</span><span>${formatPHP(addonsTotal)}</span></div>
    <div class="summary-row"><span>VAT (12%)</span><span>${formatPHP(vat)}</span></div>
    <div class="summary-row total"><span>Total Estimated Cost</span><span>${formatPHP(grandTotal)}</span></div>
  `;
}

function openBookingModal(vehicleId) {
  const v = FLEET.find(item => item.id === vehicleId);
  if (!v) return;
  state.selectedVehicle = v;
  $('#modalVehicleTitle').textContent = v.name;

  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(today.getDate() + 2);
  $('#pickupDate').value = today.toISOString().split('T')[0];
  $('#returnDate').value = tomorrow.toISOString().split('T')[0];

  updateCostSummary();
  $('#bookingOverlay').classList.add('open');
}

function renderBookingsList() {
  const container = $('#bookingsContainer');
  if (!state.bookings.length) {
    container.innerHTML = `<div class="empty-state"><p>You have no active vehicle reservations yet.</p></div>`;
    return;
  }

  container.innerHTML = state.bookings.map(b => `
    <div class="booking-item">
      <div class="booking-top">
        <div>
          <strong>${b.vehicleName}</strong>
          <div class="card-sub">Ref #${b.ref} · ${b.renterName} (${b.renterPhone})</div>
        </div>
        <strong>${formatPHP(b.total)}</strong>
      </div>
      <div class="card-sub">📍 ${b.hub} · 📅 ${b.pickupDate} → ${b.returnDate} (${b.days}d)</div>
      <div class="booking-actions">
        <button class="btn-ghost" type="button" data-copy="${b.ref}">Copy Receipt</button>
        <button class="btn-danger" type="button" data-cancel="${b.ref}">Cancel Booking</button>
      </div>
    </div>
  `).join('');
}

function showToast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => t.classList.remove('show'), 2600);
}

function saveBookings() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state.bookings));
  updateStats();
  renderFleet();
  renderBookingsList();
}

$('#categoryChips').addEventListener('click', (e) => {
  const btn = e.target.closest('.chip');
  if (!btn) return;
  document.querySelectorAll('.chip').forEach(c => c.classList.remove('active'));
  btn.classList.add('active');
  state.category = btn.dataset.cat;
  renderFleet();
});

$('#searchInput').addEventListener('input', (e) => {
  state.search = e.target.value;
  renderFleet();
});

$('#sortSelect').addEventListener('change', (e) => {
  state.sort = e.target.value;
  renderFleet();
});

$('#availableOnly').addEventListener('change', (e) => {
  state.availableOnly = e.target.checked;
  renderFleet();
});

$('#fleetGrid').addEventListener('click', (e) => {
  const btn = e.target.closest('[data-book]');
  if (btn) openBookingModal(btn.dataset.book);
});

['#pickupDate', '#returnDate'].forEach(sel => {
  $(sel).addEventListener('change', updateCostSummary);
});

document.querySelectorAll('.addon-check').forEach(chk => {
  chk.addEventListener('change', updateCostSummary);
});

$('#bookingForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const v = state.selectedVehicle;
  if (!v) return;

  const days = getRentalDays();
  const addons = [...document.querySelectorAll('.addon-check:checked')];
  const addonsDaily = addons.reduce((s, el) => s + Number(el.value), 0);
  const total = (v.rate + addonsDaily) * days * 1.12;

  const booking = {
    ref: 'BD-' + Math.floor(100000 + Math.random() * 900000),
    vehicleId: v.id,
    vehicleName: v.name,
    renterName: $('#renterName').value.trim(),
    renterPhone: $('#renterPhone').value.trim(),
    hub: $('#pickupHub').value,
    pickupDate: $('#pickupDate').value,
    returnDate: $('#returnDate').value,
    days,
    addons: addons.map(a => a.dataset.name),
    total
  };

  state.bookings.unshift(booking);
  saveBookings();
  $('#bookingOverlay').classList.remove('open');
  $('#bookingForm').reset();
  showToast(`Reserved ${v.name} (Ref #${booking.ref})`);
});

$('#closeBookingModal').addEventListener('click', () => $('#bookingOverlay').classList.remove('open'));
$('#openBookingsBtn').addEventListener('click', () => {
  renderBookingsList();
  $('#bookingsListOverlay').classList.add('open');
});
$('#closeBookingsList').addEventListener('click', () => $('#bookingsListOverlay').classList.remove('open'));

$('#bookingsContainer').addEventListener('click', (e) => {
  const cancelRef = e.target.dataset.cancel;
  if (cancelRef) {
    state.bookings = state.bookings.filter(b => b.ref !== cancelRef);
    saveBookings();
    showToast('Reservation cancelled');
  }
  const copyRef = e.target.dataset.copy;
  if (copyRef) {
    const b = state.bookings.find(item => item.ref === copyRef);
    if (b && navigator.clipboard) {
      const text = `BicolDrive Receipt #${b.ref} | ${b.vehicleName} | ${b.pickupDate} to ${b.returnDate} (${b.days}d) | Pickup: ${b.hub} | Total: ${formatPHP(b.total)}`;
      navigator.clipboard.writeText(text);
      showToast('Receipt copied to clipboard');
    }
  }
});

function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  $('#themeToggle').textContent = theme === 'dark' ? '☀️' : '🌙';
  localStorage.setItem(THEME_KEY, theme);
}

$('#themeToggle').addEventListener('click', () => {
  const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  applyTheme(next);
});

applyTheme(localStorage.getItem(THEME_KEY) || 'light');
updateStats();
renderFleet();
