// public/app.js
const apiBase = '/api/clients';

async function fetchClients() {
  try {
    const res = await fetch(apiBase);
    if (!res.ok) throw new Error(`Failed to fetch: ${res.status}`);
    const data = await res.json();
    renderClients(data || []);
  } catch (err) {
    console.error(err);
    alert('Unable to load clients. Check console for details.');
  }
}

function renderClients(clients) {
  const tbody = document.querySelector('#clientsTable tbody');
  tbody.innerHTML = '';
  clients.forEach(c => {
    const tr = document.createElement('tr');
    const prefs = c.style_preferences ?? '';
    tr.innerHTML = `
      <td>${c.client_id ?? ''}</td>
      <td>${escapeHtml(c.name ?? '')}</td>
      <td>${escapeHtml(c.contact_number ?? '')}</td>
      <td>${escapeHtml(c.email ?? '')}</td>
      <td>${escapeHtml(String(prefs))}</td>
    `;
    tbody.appendChild(tr);
  });
}

function escapeHtml(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

document.getElementById('clientForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const name = document.getElementById('name').value.trim();
  if (!name) return alert('Name is required');

  const payload = {
    name,
    contact_number: document.getElementById('contact').value.trim(),
    email: document.getElementById('email').value.trim(),
    body_measurements: parseMeasurements(document.getElementById('measurements').value.trim()),
    style_preferences: document.getElementById('preferences').value.trim()
  };

  try {
    const res = await fetch(apiBase, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (!res.ok) {
      const err = await res.json().catch(()=>null);
      throw new Error(err?.error || `Request failed: ${res.status}`);
    }
    // success
    document.getElementById('clientForm').reset();
    fetchClients();
  } catch (err) {
    console.error(err);
    alert('Unable to add client. See console.');
  }
});

document.getElementById('refreshBtn').addEventListener('click', fetchClients);

function parseMeasurements(text) {
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    // if parse fails, store string for later reference
    return text;
  }
}

// initial load
fetchClients();
