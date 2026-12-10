(function () {
  const CLIENT_RECORDS = [];

  function filterClientRecords(records, query) {
    const normalizedQuery = String(query || '').trim().toLowerCase();
    if (!normalizedQuery) return records;

    return records.filter((record) =>
      [record.client, record.business].some((value) => String(value || '').toLowerCase().includes(normalizedQuery))
    );
  }

  function currency(value) {
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 2 }).format(value);
  }

  function renderRecords(records) {
    const tbody = document.getElementById('clientRows');
    const emptyState = document.getElementById('emptyState');
    const recordCount = document.getElementById('recordCount');
    if (!tbody || !emptyState || !recordCount) return;

    tbody.innerHTML = records.map((record) => `
      <tr>
        <td><strong>${record.client}</strong></td><td>${record.business}</td><td>${record.month}</td>
        <td>${currency(record.total)}</td><td>${currency(record.received)}</td><td>${currency(record.outstanding)}</td><td>${currency(record.refund)}</td>
        <td><span class="status-active">${record.status}</span></td>
      </tr>`).join('');
    emptyState.hidden = records.length > 0;
    recordCount.textContent = `${records.length} ${records.length === 1 ? 'record' : 'records'}`;
  }

  function showToast(message) {
    const toast = document.getElementById('toast');
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('is-visible');
    window.clearTimeout(showToast.timer);
    showToast.timer = window.setTimeout(() => toast.classList.remove('is-visible'), 2800);
  }

  function setActiveNav(link) {
    document.querySelectorAll('.nav-child, .nav-list > .nav-item').forEach((item) => item.classList.remove('is-active'));
    link.classList.add('is-active');
  }

  function initializeDashboard() {
    const appShell = document.getElementById('appShell');
    const clientSearch = document.getElementById('clientSearch');
    const globalSearch = document.getElementById('globalSearch');
    const sidebar = document.querySelector('.sidebar');

    renderRecords(CLIENT_RECORDS);

    document.querySelectorAll('.nav-parent').forEach((button) => {
      button.addEventListener('click', () => {
        const group = button.closest('.nav-group');
        const isExpanded = group.classList.toggle('is-expanded');
        button.setAttribute('aria-expanded', String(isExpanded));
      });
    });

    document.querySelectorAll('[data-nav]').forEach((link) => {
      link.addEventListener('click', (event) => {
        event.preventDefault();
        setActiveNav(link);
        if (link.dataset.nav !== 'Client Database') showToast(`${link.dataset.nav} is ready for its dedicated page.`);
        sidebar.classList.remove('is-open');
      });
    });

    const updateSearch = () => renderRecords(filterClientRecords(CLIENT_RECORDS, clientSearch.value));
    clientSearch.addEventListener('input', updateSearch);
    globalSearch.addEventListener('input', () => {
      clientSearch.value = globalSearch.value;
      updateSearch();
    });

    document.getElementById('sidebarCollapse').addEventListener('click', () => appShell.classList.toggle('is-collapsed'));
    document.getElementById('menuButton').addEventListener('click', () => sidebar.classList.add('is-open'));
    document.getElementById('sidebarClose').addEventListener('click', () => sidebar.classList.remove('is-open'));
    document.getElementById('themeToggle').addEventListener('click', () => document.body.classList.toggle('is-light'));
    document.getElementById('notifications').addEventListener('click', () => showToast('You are all caught up.'));
    document.getElementById('askAgent').addEventListener('click', () => globalSearch.focus());
    document.getElementById('refreshButton').addEventListener('click', () => { renderRecords(CLIENT_RECORDS); showToast('Client records are up to date.'); });
    document.getElementById('printButton').addEventListener('click', () => window.print());
    document.getElementById('accountMenu').addEventListener('click', (event) => {
      const expanded = event.currentTarget.getAttribute('aria-expanded') === 'true';
      event.currentTarget.setAttribute('aria-expanded', String(!expanded));
      showToast(expanded ? 'Account menu closed.' : 'Account settings are available in the full application.');
    });
    document.addEventListener('keydown', (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        globalSearch.focus();
      }
    });
  }

  if (typeof module !== 'undefined' && module.exports) module.exports = { filterClientRecords };
  if (typeof document !== 'undefined') document.addEventListener('DOMContentLoaded', initializeDashboard);
})();
