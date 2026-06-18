/* ============================================================
   UI COMPONENT LIBRARY
   No dependencies. Everything returns a DOM node or HTML string
   so screens in app.js can compose them freely.
   ============================================================ */
const UI = (() => {

  /* ---------- tiny DOM helpers ---------- */
  function el(tag, attrs = {}, children = []) {
    const node = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (k === 'class') node.className = v;
      else if (k === 'html') node.innerHTML = v;
      else if (k.startsWith('on') && typeof v === 'function') node.addEventListener(k.slice(2), v);
      else node.setAttribute(k, v);
    }
    (Array.isArray(children) ? children : [children]).forEach(c => {
      if (c == null) return;
      if (typeof c === 'string' || typeof c === 'number') node.appendChild(document.createTextNode(String(c)));
      else node.appendChild(c);
    });
    return node;
  }
  function html(strings, ...vals) { return strings.reduce((a, s, i) => a + s + (vals[i] ?? ''), ''); }
  const escapeHtml = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

  /* ---------- badge ---------- */
  function badge(text, type = 'neutral') {
    return `<span class="badge badge-${type}">${escapeHtml(text)}</span>`;
  }

  /* ---------- stars ---------- */
  function stars(value, max = 5) {
    let out = '<span class="stars">';
    for (let i = 1; i <= max; i++) out += i <= value ? '★' : '<span class="off">★</span>';
    return out + `</span>`;
  }

  /* ---------- toast ---------- */
  function ensureToastStack() {
    let stack = document.querySelector('.toast-stack');
    if (!stack) {
      stack = el('div', { class: 'toast-stack' });
      document.body.appendChild(stack);
    }
    return stack;
  }
  function toast(message, type = 'info', duration = 3200) {
    const stack = ensureToastStack();
    const t = el('div', { class: `toast toast-${type}` }, [
      el('span', { class: 'dot' }),
      el('span', { html: escapeHtml(message) })
    ]);
    stack.appendChild(t);
    requestAnimationFrame(() => t.classList.add('show'));
    setTimeout(() => {
      t.classList.remove('show');
      setTimeout(() => t.remove(), 250);
    }, duration);
  }

  /* ---------- modal ---------- */
  function modal({ title, bodyHTML = '', bodyNode = null, footer = [], wide = false, onClose = null }) {
    const overlay = el('div', { class: 'modal-overlay' });
    const box = el('div', { class: `modal-box${wide ? ' wide' : ''}` });
    const head = el('div', { class: 'modal-head' }, [
      el('h3', { html: escapeHtml(title) }),
      el('button', { class: 'icon-btn', 'aria-label': 'Close', onclick: () => close() }, '✕')
    ]);
    const body = el('div', { class: 'modal-body' });
    if (bodyNode) body.appendChild(bodyNode); else body.innerHTML = bodyHTML;
    const foot = el('div', { class: 'modal-foot' });
    footer.forEach(btn => {
      const b = el('button', { class: `btn ${btn.variant || 'btn-secondary'}` }, btn.label);
      b.addEventListener('click', () => {
        const result = btn.onClick ? btn.onClick({ close, body }) : undefined;
        if (result !== false && btn.closesModal !== false) close();
      });
      foot.appendChild(b);
    });
    box.append(head, body);
    if (footer.length) box.appendChild(foot);
    overlay.appendChild(box);
    document.body.appendChild(overlay);
    requestAnimationFrame(() => overlay.classList.add('show'));

    function close() {
      overlay.classList.remove('show');
      setTimeout(() => overlay.remove(), 200);
      document.removeEventListener('keydown', onKey);
      if (onClose) onClose();
    }
    function onKey(e) { if (e.key === 'Escape') close(); }
    document.addEventListener('keydown', onKey);
    overlay.addEventListener('click', (e) => { if (e.target === overlay) close(); });

    return { close, body, el: overlay };
  }

  function confirm({ title, message, confirmLabel = 'Confirm', danger = false, onConfirm }) {
    return modal({
      title,
      bodyHTML: `<p style="color:var(--ink-soft);font-size:var(--fs-sm);line-height:1.55">${escapeHtml(message)}</p>`,
      footer: [
        { label: 'Cancel', variant: 'btn-secondary' },
        { label: confirmLabel, variant: danger ? 'btn-danger' : 'btn-primary', onClick: () => onConfirm && onConfirm() }
      ]
    });
  }

  /* ---------- drawer ---------- */
  function drawer({ title, bodyHTML = '', bodyNode = null, footer = [] }) {
    const overlay = el('div', { class: 'drawer-overlay' });
    const box = el('div', { class: 'drawer-box' });
    const head = el('div', { class: 'drawer-head' }, [
      el('h3', { html: escapeHtml(title) }),
      el('button', { class: 'icon-btn', onclick: () => close() }, '✕')
    ]);
    const body = el('div', { class: 'drawer-body' });
    if (bodyNode) body.appendChild(bodyNode); else body.innerHTML = bodyHTML;
    box.append(head, body);
    if (footer.length) {
      const foot = el('div', { class: 'modal-foot' });
      footer.forEach(btn => {
        const b = el('button', { class: `btn ${btn.variant || 'btn-secondary'}` }, btn.label);
        b.addEventListener('click', () => { const r = btn.onClick ? btn.onClick({ close }) : undefined; if (r !== false) close(); });
        foot.appendChild(b);
      });
      box.appendChild(foot);
    }
    overlay.appendChild(box);
    document.body.appendChild(overlay);
    requestAnimationFrame(() => overlay.classList.add('show'));
    function close() { overlay.classList.remove('show'); setTimeout(() => overlay.remove(), 200); }
    overlay.addEventListener('click', (e) => { if (e.target === overlay) close(); });
    return { close, body, el: overlay };
  }

  /* ---------- form field builders (return HTML strings) ---------- */
  function fieldText({ name, label, value = '', type = 'text', hint = '', span = false, placeholder = '', required = false }) {
    return `<div class="field${span ? ' span-2' : ''}">
      <label>${escapeHtml(label)}</label>
      <input type="${type}" name="${name}" value="${escapeHtml(value)}" placeholder="${escapeHtml(placeholder)}" ${required ? 'required' : ''}/>
      ${hint ? `<span class="hint">${escapeHtml(hint)}</span>` : ''}
    </div>`;
  }
  function fieldSelect({ name, label, value = '', options = [], hint = '', span = false }) {
    const opts = options.map(o => {
      const v = typeof o === 'string' ? o : o.value;
      const l = typeof o === 'string' ? o : o.label;
      return `<option value="${escapeHtml(v)}" ${v === value ? 'selected' : ''}>${escapeHtml(l)}</option>`;
    }).join('');
    return `<div class="field${span ? ' span-2' : ''}">
      <label>${escapeHtml(label)}</label>
      <select name="${name}">${opts}</select>
      ${hint ? `<span class="hint">${escapeHtml(hint)}</span>` : ''}
    </div>`;
  }
  function fieldTextarea({ name, label, value = '', hint = '', span = true }) {
    return `<div class="field${span ? ' span-2' : ''}">
      <label>${escapeHtml(label)}</label>
      <textarea name="${name}">${escapeHtml(value)}</textarea>
      ${hint ? `<span class="hint">${escapeHtml(hint)}</span>` : ''}
    </div>`;
  }
  function fieldToggle({ name, label, checked = false, sub = '' }) {
    return `<div class="toggle-row">
      <label class="toggle"><input type="checkbox" name="${name}" ${checked ? 'checked' : ''}/><span class="track"></span></label>
      <div><div class="label">${escapeHtml(label)}</div>${sub ? `<span class="hint">${escapeHtml(sub)}</span>` : ''}</div>
    </div>`;
  }
  function fieldFile({ name, label, hint = 'Drag a file here or click to browse', span = true }) {
    return `<div class="field${span ? ' span-2' : ''}">
      <label>${escapeHtml(label)}</label>
      <div class="field-file"><strong>Choose file</strong> ${escapeHtml(hint)}<input type="file" name="${name}" style="display:none"/></div>
    </div>`;
  }
  function formToObject(formEl) {
    const fd = new FormData(formEl);
    const obj = {};
    fd.forEach((v, k) => obj[k] = v);
    formEl.querySelectorAll('input[type=checkbox]').forEach(cb => obj[cb.name] = cb.checked);
    return obj;
  }

  /* ---------- KPI card ---------- */
  function kpi({ label, value, trend = '', trendDir = '', accent = 'var(--clay)' }) {
    return `<div class="kpi-card" style="border-top:2px solid ${accent}">
      <div class="kpi-label">${escapeHtml(label)}</div>
      <div class="kpi-value">${escapeHtml(value)}</div>
      ${trend ? `<div class="kpi-trend ${trendDir}">${escapeHtml(trend)}</div>` : ''}
    </div>`;
  }

  /* ---------- empty state / scaffold ---------- */
  function emptyState({ glyph = '—', title, message, accent = 'var(--clay)', tint = 'var(--clay-tint)', tag = '' }) {
    return `<div class="empty-state">
      ${tag ? `<span class="scaffold-tag">${escapeHtml(tag)}</span>` : ''}
      <div class="glyph" style="--accent:${accent};--tint:${tint}">${escapeHtml(glyph)}</div>
      <h3>${escapeHtml(title)}</h3>
      <p>${escapeHtml(message)}</p>
    </div>`;
  }

  /* ---------- stepper ---------- */
  function stepper(steps, currentIndex) {
    return `<div class="stepper">${steps.map((s, i) => {
      const state = i < currentIndex ? 'done' : (i === currentIndex ? 'current' : '');
      const sep = i < steps.length - 1 ? '<div class="step-line"></div>' : '';
      return `<div class="step ${state}"><div class="circle">${i < currentIndex ? '✓' : i + 1}</div><span class="step-label">${escapeHtml(s)}</span></div>${sep}`;
    }).join('')}</div>`;
  }

  /* ---------- bar chart (plain SVG, no deps) ---------- */
  function barChart(data, { width = 560, height = 200, accent = 'var(--clay)', maxOverride = null } = {}) {
    const padL = 36, padB = 24, padT = 18, padR = 8;
    const innerW = width - padL - padR, innerH = height - padT - padB;
    const max = maxOverride || Math.max(...data.map(d => d.value), 1);
    const bw = innerW / data.length;
    let bars = '', labels = '', vlabels = '', gridlines = '';
    for (let g = 0; g <= 3; g++) {
      const y = padT + innerH - (g / 3) * innerH;
      gridlines += `<line x1="${padL}" y1="${y}" x2="${width - padR}" y2="${y}" stroke="var(--line-soft)" stroke-width="1"/>`;
    }
    data.forEach((d, i) => {
      const barH = (d.value / max) * innerH;
      const x = padL + i * bw + bw * 0.2;
      const y = padT + innerH - barH;
      bars += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${(bw * 0.6).toFixed(1)}" height="${barH.toFixed(1)}" rx="3" fill="${accent}"></rect>`;
      vlabels += `<text x="${(x + bw * 0.3).toFixed(1)}" y="${(y - 5).toFixed(1)}" text-anchor="middle" class="chart-value-label">${d.value}</text>`;
      labels += `<text x="${(x + bw * 0.3).toFixed(1)}" y="${height - 6}" text-anchor="middle" class="chart-axis-label">${escapeHtml(d.label)}</text>`;
    });
    return `<svg viewBox="0 0 ${width} ${height}" class="chart-bars" style="width:100%;height:auto">${gridlines}${bars}${vlabels}${labels}</svg>`;
  }

  /* ---------- DataTable ---------- */
  class DataTable {
    constructor(container, opts) {
      this.container = container;
      this.opts = Object.assign({
        columns: [], rows: [], searchable: true, pageSize: 8,
        rowActions: null, emptyMessage: 'No records found.', accent: 'var(--clay)',
        filters: [] // [{label, key, options:[{value,label}]}]
      }, opts);
      this.state = { search: '', page: 1, sortKey: null, sortDir: 1, filterValues: {} };
      this.render();
    }
    setRows(rows) { this.opts.rows = rows; this.state.page = 1; this.render(); }
    filteredRows() {
      let rows = this.opts.rows.slice();
      const { search, filterValues } = this.state;
      if (search) {
        const s = search.toLowerCase();
        rows = rows.filter(r => this.opts.columns.some(c => String(r[c.key] ?? '').toLowerCase().includes(s)));
      }
      Object.entries(filterValues).forEach(([key, val]) => {
        if (val) rows = rows.filter(r => String(r[key]) === val);
      });
      if (this.state.sortKey) {
        const k = this.state.sortKey, dir = this.state.sortDir;
        rows.sort((a, b) => {
          const av = a[k], bv = b[k];
          if (typeof av === 'number' && typeof bv === 'number') return (av - bv) * dir;
          return String(av).localeCompare(String(bv)) * dir;
        });
      }
      return rows;
    }
    render() {
      const { columns, searchable, pageSize, rowActions, emptyMessage, accent, filters } = this.opts;
      const allRows = this.filteredRows();
      const totalPages = Math.max(1, Math.ceil(allRows.length / pageSize));
      this.state.page = Math.min(this.state.page, totalPages);
      const start = (this.state.page - 1) * pageSize;
      const pageRows = allRows.slice(start, start + pageSize);

      const wrap = el('div', { class: 'panel' });

      if (searchable || filters.length) {
        const toolbar = el('div', { class: 'table-toolbar' });
        if (searchable) {
          const s = el('div', { class: 'table-search' }, [
            el('span', {}, '⌕'),
            el('input', { placeholder: 'Search…', value: this.state.search, oninput: (e) => { this.state.search = e.target.value; this.state.page = 1; this.render(); } })
          ]);
          toolbar.appendChild(s);
        }
        filters.forEach(f => {
          const sel = el('select', { class: 'table-filter', onchange: (e) => { this.state.filterValues[f.key] = e.target.value; this.state.page = 1; this.render(); } });
          sel.appendChild(el('option', { value: '' }, f.label));
          f.options.forEach(o => sel.appendChild(el('option', { value: o.value }, o.label)));
          toolbar.appendChild(sel);
        });
        toolbar.appendChild(el('span', { class: 'table-meta' }, `${allRows.length} record${allRows.length === 1 ? '' : 's'}`));
        wrap.appendChild(toolbar);
      }

      const tableWrap = el('div', { class: 'data-table-wrap' });
      const table = el('table', { class: 'data-table' });
      const thead = el('thead');
      const trh = el('tr');
      columns.forEach(c => {
        const th = el('th', { class: c.sortable ? 'sortable' : '', html: c.label + (this.state.sortKey === c.key ? `<span class="arrow">${this.state.sortDir === 1 ? '▲' : '▼'}</span>` : '') });
        if (c.sortable) th.addEventListener('click', () => {
          if (this.state.sortKey === c.key) this.state.sortDir *= -1; else { this.state.sortKey = c.key; this.state.sortDir = 1; }
          this.render();
        });
        trh.appendChild(th);
      });
      if (rowActions) trh.appendChild(el('th', {}, ''));
      thead.appendChild(trh);
      table.appendChild(thead);

      const tbody = el('tbody');
      if (pageRows.length === 0) {
        const tr = el('tr');
        const td = el('td', { colspan: String(columns.length + (rowActions ? 1 : 0)) }, '');
        td.innerHTML = `<div style="padding:${'var(--sp-6)'} 0;color:var(--slate);font-size:var(--fs-sm)">${escapeHtml(emptyMessage)}</div>`;
        tr.appendChild(td);
        tbody.appendChild(tr);
      } else {
        pageRows.forEach(row => {
          const tr = el('tr');
          columns.forEach(c => {
            const td = el('td', { class: c.cellClass || '' });
            td.innerHTML = c.render ? c.render(row) : escapeHtml(row[c.key]);
            tr.appendChild(td);
          });
          if (rowActions) {
            const td = el('td');
            const actWrap = el('div', { class: 'row-actions' });
            rowActions(row).forEach(a => {
              const b = el('button', { class: `btn btn-sm ${a.variant || 'btn-ghost'}` }, a.label);
              b.addEventListener('click', () => a.onClick(row));
              actWrap.appendChild(b);
            });
            td.appendChild(actWrap);
            tr.appendChild(td);
          }
          tbody.appendChild(tr);
        });
      }
      table.appendChild(tbody);
      tableWrap.appendChild(table);
      wrap.appendChild(tableWrap);

      const pag = el('div', { class: 'pagination' });
      pag.appendChild(el('span', {}, `Page ${this.state.page} of ${totalPages}`));
      const pages = el('div', { class: 'pages' });
      const prev = el('button', { onclick: () => { if (this.state.page > 1) { this.state.page--; this.render(); } } }, '‹');
      if (this.state.page === 1) prev.disabled = true;
      pages.appendChild(prev);
      for (let p = 1; p <= totalPages; p++) {
        if (totalPages > 6 && p !== 1 && p !== totalPages && Math.abs(p - this.state.page) > 1) {
          if (p === 2 || p === totalPages - 1) pages.appendChild(el('span', { style: 'padding:0 4px' }, '…'));
          continue;
        }
        const b = el('button', { class: p === this.state.page ? 'active' : '', onclick: () => { this.state.page = p; this.render(); } }, String(p));
        pages.appendChild(b);
      }
      const next = el('button', { onclick: () => { if (this.state.page < totalPages) { this.state.page++; this.render(); } } }, '›');
      if (this.state.page === totalPages) next.disabled = true;
      pages.appendChild(next);
      pag.appendChild(pages);
      wrap.appendChild(pag);

      this.container.innerHTML = '';
      this.container.appendChild(wrap);
    }
  }

  return {
    el, html, escapeHtml, badge, stars, toast, modal, confirm, drawer,
    fieldText, fieldSelect, fieldTextarea, fieldToggle, fieldFile, formToObject,
    kpi, emptyState, stepper, barChart, DataTable
  };
})();
