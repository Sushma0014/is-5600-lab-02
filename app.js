// app.js
// app.js — IS-5600 Lab 02 (final)
// Makes the dashboard interactive: select user → portfolio, view stock, save, delete.

document.addEventListener('DOMContentLoaded', () => {
  // ---------- Helpers ----------
  const qs = (sel) => document.querySelector(sel);
  const qsa = (sel) => Array.from(document.querySelectorAll(sel));

  // Tolerant hooks (works with .users OR .user-list OR ids)
  const userListEl =
    qs('.user-list') || qs('.users') || qs('#user-list') || qs('#users');

  const portfolioListEl =
    qs('.portfolio-list') ||
    qs('#portfolio') ||
    qs('.portfolio') ||
    qs('#portfolio-list');

  const stockFormEl =
    qs('.stock-form') || qs('#stock-form') || qs('#details') || document;

  // User form inputs (IDs used by the starter)
  const inputUserID   = qs('#userID');
  const inputFirst    = qs('#firstname');
  const inputLast     = qs('#lastname');
  const inputAddress  = qs('#address');
  const inputCity     = qs('#city');
  const inputEmail    = qs('#email');

  // Stock detail labels (IDs used by the starter)
  const lblStockName     = qs('#stockName');
  const lblStockSector   = qs('#stockSector');
  const lblStockIndustry = qs('#stockIndustry');
  const lblStockAddress  = qs('#stockAddress');
  const imgLogo          = qs('#logo');

  // Buttons
  const btnSave   = qs('#save');
  const btnDelete = qs('#delete');

  // ---------- Data bootstrapping ----------
  // The lab’s data may be injected as JSON strings (userContent/stockContent)
  // or as arrays (users/stocks). Handle both.
  const stocksData = (typeof stockContent !== 'undefined')
    ? safeParseJSON(stockContent, [])
    : (typeof stocks !== 'undefined' ? stocks : []);

  const userData = (typeof userContent !== 'undefined')
    ? safeParseJSON(userContent, [])
    : (typeof users !== 'undefined' ? users : []);

  function safeParseJSON(str, fallback) {
    try { return JSON.parse(str); } catch { return fallback; }
  }

  // ---------- Rendering ----------
  function renderUserList() {
    if (!userListEl) {
      console.warn('User list container not found. Check index.html hook.');
      return;
    }
    userListEl.innerHTML = '';
    userData.forEach(({ user, id }) => {
      const li = document.createElement('li');
      li.textContent = `${user.lastname}, ${user.firstname}`;
      li.dataset.userid = id;
      userListEl.appendChild(li);
    });
  }

  function populateUserForm(userObj) {
    const { user, id } = userObj;
    if (inputUserID)  inputUserID.value   = id ?? '';
    if (inputFirst)   inputFirst.value    = user?.firstname ?? '';
    if (inputLast)    inputLast.value     = user?.lastname ?? '';
    if (inputAddress) inputAddress.value  = user?.address ?? '';
    if (inputCity)    inputCity.value     = user?.city ?? '';
    if (inputEmail)   inputEmail.value    = user?.email ?? '';
  }

  function clearUserFormAndPortfolio() {
    if (inputUserID)  inputUserID.value   = '';
    if (inputFirst)   inputFirst.value    = '';
    if (inputLast)    inputLast.value     = '';
    if (inputAddress) inputAddress.value  = '';
    if (inputCity)    inputCity.value     = '';
    if (inputEmail)   inputEmail.value    = '';
    if (portfolioListEl) portfolioListEl.innerHTML = '';
  }

  function renderPortfolio(userObj) {
    if (!portfolioListEl) return;
    portfolioListEl.innerHTML = '';

    const portfolio = Array.isArray(userObj?.portfolio) ? userObj.portfolio : [];
    portfolio.forEach(({ symbol, owned }) => {
      const row = document.createElement('div');
      row.className = 'portfolio-row';

      const c1 = document.createElement('p');
      c1.textContent = symbol;

      const c2 = document.createElement('p');
      c2.textContent = owned;

      const btn = document.createElement('button');
      btn.textContent = 'View';
      btn.dataset.symbol = symbol;

      row.append(c1, c2, btn);
      portfolioListEl.appendChild(row);
    });
  }

  function renderStockDetails(symbol) {
    const s = stocksData.find(x => String(x.symbol).toUpperCase() === String(symbol).toUpperCase());
    if (!s) return;

    if (lblStockName)     lblStockName.textContent     = s.name ?? '';
    if (lblStockSector)   lblStockSector.textContent   = s.sector ?? '';
    if (lblStockIndustry) lblStockIndustry.textContent = s.subIndustry ?? '';
    if (lblStockAddress)  lblStockAddress.textContent  = s.address ?? '';
    if (imgLogo)          imgLogo.src = `logos/${s.symbol}.svg`;
  }

  // ---------- Event wiring ----------
  // Click a user → fill form + portfolio
  if (userListEl) {
    userListEl.addEventListener('click', (e) => {
      const li = e.target.closest('li');
      if (!li) return;
      const id = li.dataset.userid;
      const u = userData.find(x => String(x.id) === String(id));
      if (!u) return;
      populateUserForm(u);
      renderPortfolio(u);
    });
  }

  // Click "View" in portfolio → show stock details
  if (portfolioListEl) {
    portfolioListEl.addEventListener('click', (e) => {
      const btn = e.target.closest('button');
      if (!btn) return;
      const symbol = btn.dataset.symbol;
      if (symbol) renderStockDetails(symbol);
    });
  }

  // Save edits → update in-memory data + refresh list text
  if (btnSave) {
    btnSave.addEventListener('click', (e) => {
      e.preventDefault();
      const id = inputUserID?.value ?? '';
      const idx = userData.findIndex(x => String(x.id) === String(id));
      if (idx === -1) return;

      if (inputFirst)   userData[idx].user.firstname = inputFirst.value;
      if (inputLast)    userData[idx].user.lastname  = inputLast.value;
      if (inputAddress) userData[idx].user.address   = inputAddress.value;
      if (inputCity)    userData[idx].user.city      = inputCity.value;
      if (inputEmail)   userData[idx].user.email     = inputEmail.value;

      renderUserList(); // refresh list names in case first/last changed
    });
  }

  // Delete user → remove from array + clear UI + refresh list
  if (btnDelete) {
    btnDelete.addEventListener('click', (e) => {
      e.preventDefault();
      const id = inputUserID?.value ?? '';
      const idx = userData.findIndex(x => String(x.id) === String(id));
      if (idx === -1) return;

      userData.splice(idx, 1);
      clearUserFormAndPortfolio();
      renderUserList();
    });
  }

  // ---------- Initial paint ----------
  renderUserList();
});
