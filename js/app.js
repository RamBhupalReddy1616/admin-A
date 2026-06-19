/* ============================================================
   APP — router, sidebar, role scoping, screen renderers
   ============================================================ */
(() => {
  const state = { role: 'super_admin', layerId: null, moduleId: null, screenId: null };

  const sidebarEl = document.getElementById('sidebar');
  const breadcrumbEl = document.getElementById('breadcrumb');
  const titleEl = document.getElementById('screen-title');
  const actionsEl = document.getElementById('screen-actions');
  const tabStripEl = document.getElementById('tab-strip');
  const bodyEl = document.getElementById('screen-body');
  const roleSelect = document.getElementById('role-select');
  const searchInput = document.getElementById('global-search');

  function findLayer(id) { return LAYERS.find(l => l.id === id); }
  function findModule(layer, id) { return layer.modules.find(m => m.id === id); }
  function findScreen(module, id) { return module.screens.find(s => s.id === id); }
  function layerAccessible(layer) { return layer.roles.includes(state.role); }

  function statusBadgeType(status) {
    const s = String(status).toLowerCase();
    if (['active', 'approved', 'ok', 'verified', 'self-occupied', 'occupied'].includes(s)) return 'success';
    if (['pending', 'late', 'vacant'].includes(s)) return 'warning';
    if (['rejected', 'absent', 'inactive', 'locked', 'rented out'].includes(s)) return 'neutral';
    return 'neutral';
  }

  /* ---------------- Sidebar ---------------- */
  function buildSidebar() {
    sidebarEl.innerHTML = '';
    LAYERS.forEach(layer => {
      const accessible = layerAccessible(layer);
      const group = UI.el('div', { class: `layer-group${layer.id === state.layerId ? ' open' : ''}` });
      const head = UI.el('button', {
        class: 'layer-head',
        style: `--tint:${layer.tint}`,
        onclick: () => { if (!accessible) return; group.classList.toggle('open'); }
      });
      if (!accessible) head.disabled = true;
      const light = UI.el('span', { class: 'light', style: `background:${layer.accent}` });
      head.append(light, UI.el('span', { class: 'layer-name' }, layer.label + (accessible ? '' : ' (locked)')), UI.el('span', { class: 'chev' }, '›'));
      group.appendChild(head);

      const modWrap = UI.el('div', { class: 'layer-modules' });
      layer.modules.forEach(mod => {
        const isActive = layer.id === state.layerId && mod.id === state.moduleId;
        const item = UI.el('button', {
          class: `module-item${isActive ? ' active' : ''}`,
          style: `--accent:${layer.accent}`,
          onclick: () => navigateTo(layer.id, mod.id, mod.screens[0].id)
        });
        item.append(UI.el('span', {}, mod.label));
        if (!mod.built) item.appendChild(UI.el('span', { class: 'module-count' }, `${mod.screens.length}`));
        modWrap.appendChild(item);
      });
      group.appendChild(modWrap);
      sidebarEl.appendChild(group);
    });
  }

  /* ---------------- Global search (filters sidebar modules) ---------------- */
  searchInput.addEventListener('input', (e) => {
    const q = e.target.value.trim().toLowerCase();
    document.querySelectorAll('.layer-group').forEach(group => {
      let groupMatch = false;
      group.querySelectorAll('.module-item').forEach(item => {
        const match = !q || item.textContent.toLowerCase().includes(q);
        item.style.display = match ? '' : 'none';
        if (match && q) groupMatch = true;
      });
      if (q) group.classList.toggle('open', groupMatch);
      group.style.display = (!q || groupMatch || !q) ? '' : 'none';
    });
  });

  /* ---------------- Role switching ---------------- */
  roleSelect.addEventListener('change', (e) => {
    state.role = e.target.value;
    const layer = findLayer(state.layerId);
    buildSidebar();
    if (!layer || !layerAccessible(layer)) {
      const firstLayer = LAYERS.find(layerAccessible);
      if (firstLayer) navigateTo(firstLayer.id, firstLayer.modules[0].id, firstLayer.modules[0].screens[0].id);
      UI.toast(`Switched to ${ROLE_LABELS[state.role]} — showing only the layers this role can access.`, 'info', 4200);
    } else {
      UI.toast(`Switched to ${ROLE_LABELS[state.role]}.`, 'info');
    }
  });

  /* ---------------- Router ---------------- */
  function navigateTo(layerId, moduleId, screenId) {
    const layer = findLayer(layerId);
    if (!layer || !layerAccessible(layer)) { UI.toast('This role does not have access to that layer.', 'danger'); return; }
    const module = findModule(layer, moduleId);
    const screen = findScreen(module, screenId);

    state.layerId = layerId; state.moduleId = moduleId; state.screenId = screenId;
    buildSidebar();
    document.querySelector(`.layer-group:nth-child(${LAYERS.indexOf(layer) + 1})`)?.classList.add('open');

    breadcrumbEl.innerHTML = `${layer.label.toUpperCase()} <b>›</b> ${module.label.toUpperCase()}`;
    titleEl.textContent = screen.label;
    actionsEl.innerHTML = '';
    tabStripEl.style.setProperty('--accent', layer.accent);
    tabStripEl.innerHTML = '';
    module.screens.forEach(s => {
      const tab = UI.el('button', { class: `tab-btn${s.id === screenId ? ' active' : ''}` }, s.label);
      tab.addEventListener('click', () => navigateTo(layerId, moduleId, s.id));
      tabStripEl.appendChild(tab);
    });

    bodyEl.innerHTML = '';
    const renderer = SCREEN_RENDERERS[screenId];
    if (renderer) {
      renderer(bodyEl, actionsEl);
    } else {
      bodyEl.innerHTML = UI.emptyState({
        glyph: layer.label[0],
        title: screen.label,
        message: screen.desc || 'This screen follows the spec from the module map.',
        accent: layer.accent, tint: layer.tint,
        tag: `${layer.label} · ${module.label} · scaffold`
      }) + `<div class="panel panel-pad" style="margin-top:var(--sp-4);max-width:520px">
        <div class="text-xs text-slate">Builds with the same components already wired up for the Foundation layer: data table with search/sort/pagination, modal forms, status badges, and toasts. No new patterns needed to finish this screen.</div>
      </div>`;
    }
    window.scrollTo(0, 0);
    bodyEl.parentElement.scrollTop = 0;
  }

  /* ============================================================
     SCREEN RENDERERS — Foundation layer (fully built)
     ============================================================ */
  const SCREEN_RENDERERS = {};

  /* ---- 1.1 Society Profile ---- */
  SCREEN_RENDERERS['society-profile'] = (body) => {
    const s = DB.society;
    const panel = UI.el('div', { class: 'panel panel-pad', style: 'max-width:680px' });
    panel.innerHTML = `<form id="society-form" class="form-grid">
      ${UI.fieldText({ name: 'name', label: 'Society name', value: s.name, span: true, required: true })}
      ${UI.fieldText({ name: 'address', label: 'Address', value: s.address, span: true })}
      ${UI.fieldText({ name: 'regNo', label: 'Registration number', value: s.regNo })}
      ${UI.fieldFile({ name: 'logo', label: 'Logo', hint: '(PNG, up to 2MB)' })}
      ${UI.fieldText({ name: 'workingHoursStart', label: 'Office hours — opens', type: 'time', value: s.workingHoursStart })}
      ${UI.fieldText({ name: 'workingHoursEnd', label: 'Office hours — closes', type: 'time', value: s.workingHoursEnd })}
      ${UI.fieldTextarea({ name: 'bylawsNote', label: 'Bylaws note', value: s.bylawsNote })}
      <div class="form-footer span-2"><button type="button" class="btn btn-secondary">Discard</button><button type="submit" class="btn btn-primary">Save changes</button></div>
    </form>`;
    body.appendChild(panel);
    panel.querySelector('#society-form').addEventListener('submit', (e) => {
      e.preventDefault();
      Object.assign(s, UI.formToObject(e.target));
      UI.toast('Society profile updated.', 'success');
    });
  };

  /* ---- 1.2 Tower / Block Management ---- */
  SCREEN_RENDERERS['towers'] = (body, actions) => {
    let table;
    function openTowerModal(existing) {
      const isEdit = !!existing;
      UI.modal({
        title: isEdit ? `Edit ${existing.name}` : 'Add tower',
        bodyHTML: `<form id="tower-form" class="form-grid">
          ${UI.fieldText({ name: 'name', label: 'Tower / block name', value: existing?.name || '', span: true, required: true })}
          ${UI.fieldText({ name: 'wings', label: 'Wings', type: 'number', value: existing?.wings ?? 1 })}
          ${UI.fieldText({ name: 'floors', label: 'Floors', type: 'number', value: existing?.floors ?? 1 })}
          ${UI.fieldSelect({ name: 'convention', label: 'Naming convention', value: existing?.convention || 'A-<floor><unit>', options: ['A-<floor><unit>', '<tower><floor>-<unit>', 'Custom'], span: true })}
        </form>`,
        footer: [
          { label: 'Cancel', variant: 'btn-secondary' },
          { label: isEdit ? 'Save changes' : 'Add tower', variant: 'btn-primary', onClick: ({ body: mb }) => {
              const data = UI.formToObject(mb.querySelector('#tower-form'));
              if (!data.name) { UI.toast('Tower name is required.', 'danger'); return false; }
              data.wings = Number(data.wings); data.floors = Number(data.floors);
              if (isEdit) Object.assign(existing, data);
              else DB.towers.push({ id: 'T' + (DB.towers.length + 1), flats: 0, ...data });
              table.setRows(DB.towers);
              UI.toast(isEdit ? 'Tower updated.' : 'Tower added.', 'success');
          } }
        ]
      });
    }
    const addBtn = UI.el('button', { class: 'btn btn-primary', onclick: () => openTowerModal() }, '+ Add tower');
    actions.appendChild(addBtn);
    const wrap = UI.el('div'); body.appendChild(wrap);
    table = new UI.DataTable(wrap, {
      columns: [
        { key: 'name', label: 'Tower', sortable: true, render: r => `<span class="cell-strong">${UI.escapeHtml(r.name)}</span>` },
        { key: 'wings', label: 'Wings', sortable: true },
        { key: 'floors', label: 'Floors', sortable: true },
        { key: 'convention', label: 'Naming convention', render: r => `<span class="cell-mono">${UI.escapeHtml(r.convention)}</span>` },
        { key: 'flats', label: 'Flats', sortable: true }
      ],
      rows: DB.towers,
      rowActions: () => [
        { label: 'Edit', onClick: (row) => openTowerModal(row) },
        { label: 'Delete', onClick: (row) => UI.confirm({
            title: `Delete ${row.name}?`, message: 'This removes the tower and unlinks its flats. This cannot be undone.', danger: true, confirmLabel: 'Delete',
            onConfirm: () => { DB.towers = DB.towers.filter(t => t !== row); table.setRows(DB.towers); UI.toast('Tower deleted.', 'success'); }
        }) }
      ]
    });
  };

  /* ---- 1.3 Flat / Unit Catalogue ---- */
  SCREEN_RENDERERS['flats'] = (body, actions) => {
    let table;
    function openFlatModal(existing) {
      const isEdit = !!existing;
      UI.modal({
        title: isEdit ? `Edit ${existing.id}` : 'Add unit',
        bodyHTML: `<form id="flat-form" class="form-grid">
          ${UI.fieldText({ name: 'id', label: 'Unit number', value: existing?.id || '', required: true })}
          ${UI.fieldSelect({ name: 'tower', label: 'Tower', value: existing?.tower || DB.towers[0].name, options: DB.towers.map(t => t.name) })}
          ${UI.fieldText({ name: 'floor', label: 'Floor', type: 'number', value: existing?.floor ?? 1 })}
          ${UI.fieldSelect({ name: 'bhk', label: 'BHK type', value: existing?.bhk || '2BHK', options: ['1BHK', '2BHK', '3BHK', '4BHK'] })}
          ${UI.fieldText({ name: 'area', label: 'Area (sqft)', type: 'number', value: existing?.area ?? 1000 })}
          ${UI.fieldSelect({ name: 'status', label: 'Status', value: existing?.status || 'Vacant', options: ['Occupied', 'Vacant', 'Locked'] })}
        </form>`,
        footer: [
          { label: 'Cancel', variant: 'btn-secondary' },
          { label: isEdit ? 'Save changes' : 'Add unit', variant: 'btn-primary', onClick: ({ body: mb }) => {
              const data = UI.formToObject(mb.querySelector('#flat-form'));
              if (!data.id) { UI.toast('Unit number is required.', 'danger'); return false; }
              data.floor = Number(data.floor); data.area = Number(data.area);
              if (isEdit) Object.assign(existing, data);
              else DB.flats.push(data);
              table.setRows(DB.flats);
              UI.toast(isEdit ? 'Unit updated.' : 'Unit added.', 'success');
          } }
        ]
      });
    }
    actions.appendChild(UI.el('button', { class: 'btn btn-primary', onclick: () => openFlatModal() }, '+ Add unit'));
    const wrap = UI.el('div'); body.appendChild(wrap);
    table = new UI.DataTable(wrap, {
      filters: [{ label: 'All towers', key: 'tower', options: DB.towers.map(t => ({ value: t.name, label: t.name })) },
                { label: 'All statuses', key: 'status', options: ['Occupied', 'Vacant', 'Locked'].map(s => ({ value: s, label: s })) }],
      columns: [
        { key: 'id', label: 'Unit', sortable: true, render: r => `<span class="cell-strong mono">${UI.escapeHtml(r.id)}</span>` },
        { key: 'tower', label: 'Tower', sortable: true },
        { key: 'floor', label: 'Floor', sortable: true },
        { key: 'bhk', label: 'BHK', sortable: true },
        { key: 'area', label: 'Area (sqft)', sortable: true },
        { key: 'status', label: 'Status', render: r => UI.badge(r.status, statusBadgeType(r.status)) }
      ],
      rows: DB.flats,
      rowActions: () => [{ label: 'Edit', onClick: (row) => openFlatModal(row) }]
    });
  };

  /* ---- 1.4 Ownership Records ---- */
  SCREEN_RENDERERS['ownership'] = (body) => {
    let table;
    function openTransferModal(row) {
      UI.modal({
        title: `Transfer ownership — ${row.unit}`,
        bodyHTML: `<form id="transfer-form" class="form-grid cols-1">
          ${UI.fieldText({ name: 'currentOwner', label: 'Current owner', value: row.owner })}
          ${UI.fieldText({ name: 'newOwner', label: 'New owner name', required: true })}
          ${UI.fieldText({ name: 'date', label: 'Transfer / possession date', type: 'date' })}
          ${UI.fieldTextarea({ name: 'notes', label: 'Notes for registry', span: false })}
        </form>`,
        footer: [
          { label: 'Cancel', variant: 'btn-secondary' },
          { label: 'Confirm transfer', variant: 'btn-primary', onClick: ({ body: mb }) => {
              const data = UI.formToObject(mb.querySelector('#transfer-form'));
              if (!data.newOwner) { UI.toast('New owner name is required.', 'danger'); return false; }
              row.owner = data.newOwner; if (data.date) row.possession = data.date;
              table.setRows(DB.ownership);
              UI.toast(`Ownership of ${row.unit} transferred to ${data.newOwner}.`, 'success');
          } }
        ]
      });
    }
    const wrap = UI.el('div'); body.appendChild(wrap);
    table = new UI.DataTable(wrap, {
      columns: [
        { key: 'unit', label: 'Unit', sortable: true, render: r => `<span class="cell-strong mono">${UI.escapeHtml(r.unit)}</span>` },
        { key: 'owner', label: 'Owner', sortable: true },
        { key: 'coOwners', label: 'Co-owners' },
        { key: 'possession', label: 'Possession date', render: r => `<span class="cell-mono">${UI.escapeHtml(r.possession)}</span>` },
        { key: 'status', label: 'Status', render: r => UI.badge(r.status, statusBadgeType(r.status)) }
      ],
      rows: DB.ownership,
      rowActions: () => [{ label: 'Transfer', onClick: (row) => openTransferModal(row) }]
    });
  };

  /* ---- 1.5 Society Settings ---- */
  SCREEN_RENDERERS['society-settings'] = (body) => {
    const s = DB.settings;
    const panel = UI.el('div', { class: 'panel panel-pad', style: 'max-width:680px' });
    panel.innerHTML = `<form id="settings-form" class="form-grid">
      ${UI.fieldText({ name: 'dueDay', label: 'Maintenance due day (of month)', type: 'number', value: s.dueDay })}
      ${UI.fieldSelect({ name: 'penaltyType', label: 'Penalty rule type', value: s.penaltyType, options: ['Percentage', 'Flat fee'] })}
      ${UI.fieldText({ name: 'latePct', label: 'Late fee %', type: 'number', value: s.latePct })}
      ${UI.fieldText({ name: 'gracePeriod', label: 'Grace period (days)', type: 'number', value: s.gracePeriod })}
      ${UI.fieldText({ name: 'noticePeriod', label: 'Notice period (days)', type: 'number', value: s.noticePeriod, span: true })}
      <div class="form-footer span-2"><button type="submit" class="btn btn-primary">Save settings</button></div>
    </form>`;
    body.appendChild(panel);
    panel.querySelector('#settings-form').addEventListener('submit', (e) => {
      e.preventDefault();
      Object.assign(s, UI.formToObject(e.target));
      UI.toast('Society settings saved.', 'success');
    });
  };

  /* ---- 1.6 Admin Role Assignment ---- */
  SCREEN_RENDERERS['role-assignment'] = (body, actions) => {
    let table;
    function openAssignModal(existing) {
      UI.modal({
        title: existing ? `Edit access — ${existing.user}` : 'Assign role',
        bodyHTML: `<form id="role-form" class="form-grid cols-1">
          ${UI.fieldText({ name: 'user', label: 'User', value: existing?.user || '', required: true })}
          ${UI.fieldSelect({ name: 'role', label: 'Role', value: existing?.role || 'committee', options: Object.entries(ROLE_LABELS).map(([value, label]) => ({ value, label })) })}
          ${UI.fieldText({ name: 'modules', label: 'Scope (layers / modules)', value: existing?.modules || '' })}
        </form>`,
        footer: [
          { label: 'Cancel', variant: 'btn-secondary' },
          { label: existing ? 'Save changes' : 'Assign', variant: 'btn-primary', onClick: ({ body: mb }) => {
              const data = UI.formToObject(mb.querySelector('#role-form'));
              if (!data.user) { UI.toast('User is required.', 'danger'); return false; }
              if (existing) Object.assign(existing, data, { status: existing.status });
              else DB.adminRoles.push({ ...data, status: 'Active' });
              table.setRows(DB.adminRoles);
              UI.toast('Role assignment saved.', 'success');
          } }
        ]
      });
    }
    actions.appendChild(UI.el('button', { class: 'btn btn-primary', onclick: () => openAssignModal() }, '+ Assign role'));
    const wrap = UI.el('div'); body.appendChild(wrap);
    table = new UI.DataTable(wrap, {
      columns: [
        { key: 'user', label: 'User', sortable: true, render: r => `<span class="cell-strong">${UI.escapeHtml(r.user)}</span>` },
        { key: 'role', label: 'Role', render: r => UI.badge(ROLE_LABELS[r.role] || r.role, 'clay') },
        { key: 'modules', label: 'Scope' },
        { key: 'status', label: 'Status', render: r => UI.badge(r.status, statusBadgeType(r.status)) }
      ],
      rows: DB.adminRoles,
      rowActions: () => [{ label: 'Edit', onClick: (row) => openAssignModal(row) }]
    });
  };

  /* ---- 2.1 Owner Profiles ---- */
  SCREEN_RENDERERS['owners'] = (body) => {
    let table;
    function openDrawer(row) {
      UI.drawer({
        title: row.name,
        bodyHTML: `<div class="flex gap-3" style="margin-bottom:var(--sp-4)">
            <div class="avatar" style="width:48px;height:48px;font-size:var(--fs-md)">${UI.escapeHtml(row.name.split(' ').map(n => n[0]).slice(0, 2).join(''))}</div>
            <div><div style="font-weight:600">${UI.escapeHtml(row.name)}</div><div class="text-xs text-slate">Unit ${UI.escapeHtml(row.unit)}</div></div>
          </div>
          <form id="owner-form" class="form-grid cols-1">
            ${UI.fieldText({ name: 'phone', label: 'Phone', value: row.phone })}
            ${UI.fieldText({ name: 'email', label: 'Email', value: row.email })}
            ${UI.fieldSelect({ name: 'status', label: 'Status', value: row.status, options: ['Active', 'Inactive'] })}
          </form>`,
        footer: [
          { label: 'Close', variant: 'btn-secondary' },
          { label: 'Save changes', variant: 'btn-primary', onClick: ({ body: db2 }) => {
              Object.assign(row, UI.formToObject(db2.querySelector('#owner-form')));
              table.setRows(DB.owners);
              UI.toast('Owner profile updated.', 'success');
          } }
        ]
      });
    }
    const wrap = UI.el('div'); body.appendChild(wrap);
    table = new UI.DataTable(wrap, {
      columns: [
        { key: 'name', label: 'Name', sortable: true, render: r => `<span class="cell-strong">${UI.escapeHtml(r.name)}</span>` },
        { key: 'unit', label: 'Unit', sortable: true, render: r => `<span class="cell-mono">${UI.escapeHtml(r.unit)}</span>` },
        { key: 'phone', label: 'Phone' },
        { key: 'email', label: 'Email' },
        { key: 'status', label: 'Status', render: r => UI.badge(r.status, statusBadgeType(r.status)) }
      ],
      rows: DB.owners,
      rowActions: () => [{ label: 'View / edit', onClick: openDrawer }]
    });
  };

  /* ---- 2.2 Tenant Profiles ---- */
  SCREEN_RENDERERS['tenants'] = (body) => {
    let table;
    const wrap = UI.el('div'); body.appendChild(wrap);
    table = new UI.DataTable(wrap, {
      columns: [
        { key: 'name', label: 'Tenant', sortable: true, render: r => `<span class="cell-strong">${UI.escapeHtml(r.name)}</span>` },
        { key: 'unit', label: 'Unit', sortable: true, render: r => `<span class="cell-mono">${UI.escapeHtml(r.unit)}</span>` },
        { key: 'owner', label: 'Linked owner' },
        { key: 'leaseStart', label: 'Lease start', render: r => `<span class="cell-mono">${r.leaseStart}</span>` },
        { key: 'leaseEnd', label: 'Lease end', render: r => `<span class="cell-mono">${r.leaseEnd}</span>` },
        { key: 'active', label: 'Active', render: r => UI.badge(r.active ? 'Active' : 'Inactive', r.active ? 'success' : 'neutral') }
      ],
      rows: DB.tenants,
      rowActions: () => [{ label: 'Toggle status', onClick: (row) => { row.active = !row.active; table.setRows(DB.tenants); UI.toast(`${row.name} marked ${row.active ? 'active' : 'inactive'}.`, 'success'); } }]
    });
  };

  /* ---- 2.3 Family Member Records ---- */
  SCREEN_RENDERERS['family'] = (body) => {
    DB.family.forEach(group => {
      const panel = UI.el('div', { class: 'panel', style: 'margin-bottom:var(--sp-4)' });
      const head = UI.el('div', { class: 'panel-head' });
      head.innerHTML = `<h3>Unit ${UI.escapeHtml(group.unit)}</h3><span class="sub">${group.members.length} family member${group.members.length === 1 ? '' : 's'} on record</span>`;
      panel.appendChild(head);
      const body2 = UI.el('div', { class: 'panel-pad' });
      body2.innerHTML = group.members.map(m => `<div class="flex gap-3" style="padding:8px 0;border-bottom:1px solid var(--line-soft)">
          <div class="avatar" style="background:var(--clay-tint);color:var(--clay-dark)">${UI.escapeHtml(m.name[0])}</div>
          <div style="flex:1"><div style="font-weight:600;font-size:var(--fs-sm)">${UI.escapeHtml(m.name)}</div><div class="text-xs text-slate">${UI.escapeHtml(m.relation)}</div></div>
          ${UI.badge(m.ageGroup, 'neutral')}
        </div>`).join('');
      panel.appendChild(body2);
      body.appendChild(panel);
    });
  };

  /* ---- 2.4 Vehicle Registry ---- */
  SCREEN_RENDERERS['vehicles'] = (body) => {
    let table;
    const wrap = UI.el('div'); body.appendChild(wrap);
    table = new UI.DataTable(wrap, {
      filters: [{ label: 'All types', key: 'type', options: [{ value: '2W', label: '2-Wheeler' }, { value: '4W', label: '4-Wheeler' }] }],
      columns: [
        { key: 'plate', label: 'Plate number', sortable: true, render: r => `<span class="cell-strong mono">${UI.escapeHtml(r.plate)}</span>` },
        { key: 'unit', label: 'Unit', sortable: true },
        { key: 'type', label: 'Type' },
        { key: 'slot', label: 'Parking slot', render: r => `<span class="cell-mono">${UI.escapeHtml(r.slot)}</span>` },
        { key: 'status', label: 'Status', render: r => UI.badge(r.status, statusBadgeType(r.status)) }
      ],
      rows: DB.vehicles,
      rowActions: (row) => row.status === 'Pending' ? [
        { label: 'Approve', onClick: (r) => { r.status = 'Approved'; table.setRows(DB.vehicles); UI.toast(`${r.plate} approved.`, 'success'); } },
        { label: 'Reject', onClick: (r) => { r.status = 'Rejected'; table.setRows(DB.vehicles); UI.toast(`${r.plate} rejected.`, 'success'); } }
      ] : [{ label: 'View', onClick: () => {} }]
    });
  };

//////////////////////////////////////

  /* ---- 2.5 KYC Approval Workflow ---- */
  SCREEN_RENDERERS['kyc'] = (body) => {
    let table;
    function openReview(row) {
      UI.modal({
        title: `Review KYC — ${row.name}`,
        bodyHTML: `<div class="flex gap-3" style="margin-bottom:var(--sp-4)">
            ${UI.badge(row.docType, 'clay')}<span class="text-xs text-slate">Submitted ${row.submitted}</span>
          </div>
          <div style="border:1px dashed var(--line);border-radius:var(--radius-md);padding:var(--sp-7);text-align:center;color:var(--slate);font-size:var(--fs-sm);margin-bottom:var(--sp-4)">Document preview placeholder — ${UI.escapeHtml(row.docType)} upload</div>
          <form id="kyc-form" class="form-grid cols-1">${UI.fieldTextarea({ name: 'remarks', label: 'Remarks (visible to resident)' })}</form>`,
        footer: [
          { label: 'Cancel', variant: 'btn-secondary' },
          { label: 'Reject', variant: 'btn-danger', onClick: () => { row.status = 'Rejected'; table.setRows(DB.kyc); UI.toast(`${row.name}'s KYC rejected.`, 'success'); } },
          { label: 'Approve', variant: 'btn-primary', onClick: () => { row.status = 'Approved'; table.setRows(DB.kyc); UI.toast(`${row.name}'s KYC approved.`, 'success'); } }
        ]
      });
    }
    const wrap = UI.el('div'); body.appendChild(wrap);
    table = new UI.DataTable(wrap, {
      columns: [
        { key: 'name', label: 'Resident', sortable: true, render: r => `<span class="cell-strong">${UI.escapeHtml(r.name)}</span>` },
        { key: 'unit', label: 'Unit' },
        { key: 'docType', label: 'Document' },
        { key: 'submitted', label: 'Submitted', sortable: true, render: r => `<span class="cell-mono">${r.submitted}</span>` },
        { key: 'status', label: 'Status', render: r => UI.badge(r.status, statusBadgeType(r.status)) }
      ],
      rows: DB.kyc,
      rowActions: (row) => row.status === 'Pending' ? [{ label: 'Review', variant: 'btn-secondary', onClick: openReview }] : [{ label: 'View', onClick: openReview }]
    });
  };

  /* ---- 2.6 Move-in / Move-out Management ---- */
  SCREEN_RENDERERS['move-inout'] = (body) => {
    const STAGES = ['Initiated', 'NOC Generated', 'Completed'];
    let table;
    function openProcess(row) {
      const m = UI.modal({
        title: `${row.type} — ${row.unit}`,
        bodyHTML: `<div id="stepper-host"></div><p class="text-xs text-slate" style="margin-top:var(--sp-3)">${UI.escapeHtml(row.resident)} · scheduled ${row.date}</p>`,
        footer: [
          { label: 'Close', variant: 'btn-secondary' },
          { label: 'Advance stage', variant: 'btn-primary', closesModal: false, onClick: () => {
              if (row.stage < STAGES.length - 1) { row.stage++; m.body.querySelector('#stepper-host').innerHTML = UI.stepper(STAGES, row.stage); table.setRows(DB.moveInOut); }
              if (row.stage === STAGES.length - 1) UI.toast(`${row.unit} ${row.type.toLowerCase()} completed.`, 'success');
              return false;
          } }
        ]
      });
      m.body.querySelector('#stepper-host').innerHTML = UI.stepper(STAGES, row.stage);
    }
    const wrap = UI.el('div'); body.appendChild(wrap);
    table = new UI.DataTable(wrap, {
      columns: [
        { key: 'unit', label: 'Unit', sortable: true, render: r => `<span class="cell-strong mono">${UI.escapeHtml(r.unit)}</span>` },
        { key: 'type', label: 'Type', render: r => UI.badge(r.type, r.type === 'Move-in' ? 'info' : 'neutral') },
        { key: 'resident', label: 'Resident' },
        { key: 'date', label: 'Date', sortable: true, render: r => `<span class="cell-mono">${r.date}</span>` },
        { key: 'stage', label: 'Stage', render: r => UI.badge(STAGES[r.stage], r.stage === 2 ? 'success' : 'warning') }
      ],
      rows: DB.moveInOut,
      rowActions: () => [{ label: 'Process', onClick: openProcess }]
    });
  };

  /* ---- 3.1 Guard Profiles ---- */
  SCREEN_RENDERERS['guard-profiles'] = (body, actions) => {
    let table;
    function openOnboard(existing) {
      UI.modal({
        title: existing ? `Edit ${existing.name}` : 'Onboard guard',
        bodyHTML: `<form id="guard-form" class="form-grid">
          ${UI.fieldText({ name: 'name', label: 'Full name', value: existing?.name || '', span: true, required: true })}
          ${UI.fieldSelect({ name: 'gate', label: 'Assigned gate', value: existing?.gate || 'Main Gate', options: ['Main Gate', 'Rear Gate', 'Pedestrian Gate'] })}
          ${UI.fieldSelect({ name: 'shift', label: 'Shift', value: existing?.shift || 'Day (8am–8pm)', options: ['Day (8am–8pm)', 'Night (8pm–8am)'] })}
          ${UI.fieldFile({ name: 'idProofFile', label: 'ID proof upload', span: true })}
        </form>`,
        footer: [
          { label: 'Cancel', variant: 'btn-secondary' },
          { label: existing ? 'Save changes' : 'Onboard', variant: 'btn-primary', onClick: ({ body: mb }) => {
              const data = UI.formToObject(mb.querySelector('#guard-form'));
              if (!data.name) { UI.toast('Name is required.', 'danger'); return false; }
              if (existing) Object.assign(existing, data);
              else DB.guards.push({ idProof: 'Pending', active: true, ...data });
              table.setRows(DB.guards);
              UI.toast(existing ? 'Guard profile updated.' : 'Guard onboarded.', 'success');
          } }
        ]
      });
    }
    actions.appendChild(UI.el('button', { class: 'btn btn-primary', onclick: () => openOnboard() }, '+ Onboard guard'));
    const wrap = UI.el('div'); body.appendChild(wrap);
    table = new UI.DataTable(wrap, {
      columns: [
        { key: 'name', label: 'Name', sortable: true, render: r => `<span class="cell-strong">${UI.escapeHtml(r.name)}</span>` },
        { key: 'gate', label: 'Gate' },
        { key: 'shift', label: 'Shift' },
        { key: 'idProof', label: 'ID proof', render: r => UI.badge(r.idProof, statusBadgeType(r.idProof)) },
        { key: 'active', label: 'Status', render: r => UI.badge(r.active ? 'Active' : 'Off-boarded', r.active ? 'success' : 'neutral') }
      ],
      rows: DB.guards,
      rowActions: () => [{ label: 'Edit', onClick: (row) => openOnboard(row) }]
    });
  };

  /* ---- 3.2 Shift Roster ---- */
  SCREEN_RENDERERS['shift-roster'] = (body, actions) => {
    const r = DB.roster;
    actions.appendChild(UI.el('button', { class: 'btn btn-primary', onclick: () => UI.toast('Next week\u2019s roster generated from the current pattern.', 'success') }, 'Generate next week'));
    const grid = UI.el('div', { class: 'roster-grid' });
    grid.appendChild(UI.el('div', { class: 'rg-cell rg-head' }, 'Gate'));
    r.days.forEach(d => grid.appendChild(UI.el('div', { class: 'rg-cell rg-head' }, d)));
    r.gates.forEach(gate => {
      grid.appendChild(UI.el('div', { class: 'rg-cell rg-gate' }, gate));
      r.cells[gate].forEach(name => {
        const isEmpty = name === '—';
        const isNight = name.includes('N');
        const chip = UI.el('div', { class: `roster-shift${isEmpty ? ' empty' : isNight ? ' night' : ''}` }, isEmpty ? 'Off' : name);
        grid.appendChild(UI.el('div', { class: 'rg-cell' }, chip));
      });
    });
    const panel = UI.el('div', { class: 'panel panel-pad' }); panel.appendChild(grid);
    body.appendChild(panel);
    body.appendChild(UI.el('p', { class: 'text-xs text-slate', style: 'margin-top:var(--sp-3)' }, 'D = day shift (8am–8pm), N = night shift (8pm–8am). Click any module item in the sidebar to assign — wired to the same modal pattern as Guard Profiles.'));
  };

  /* ---- 3.3 Clock-in / Clock-out Logs ---- */
  SCREEN_RENDERERS['clock-logs'] = (body) => {
    const wrap = UI.el('div'); body.appendChild(wrap);
    new UI.DataTable(wrap, {
      filters: [{ label: 'All flags', key: 'flag', options: ['OK', 'Late', 'Absent'].map(f => ({ value: f, label: f })) }],
      columns: [
        { key: 'guard', label: 'Guard', sortable: true },
        { key: 'date', label: 'Date', sortable: true, render: r => `<span class="cell-mono">${r.date}</span>` },
        { key: 'clockIn', label: 'Clock in', render: r => `<span class="cell-mono">${r.clockIn}</span>` },
        { key: 'clockOut', label: 'Clock out', render: r => `<span class="cell-mono">${r.clockOut}</span>` },
        { key: 'hours', label: 'Hours', sortable: true, render: r => `<span class="cell-mono">${r.hours}</span>` },
        { key: 'flag', label: 'Flag', render: r => UI.badge(r.flag, r.flag === 'OK' ? 'success' : r.flag === 'Late' ? 'warning' : 'neutral') }
      ],
      rows: DB.clockLogs
    });
  };

  /* ---- 3.4 Domestic Staff Registry ---- */
  SCREEN_RENDERERS['domestic-staff'] = (body) => {
    const wrap = UI.el('div'); body.appendChild(wrap);
    new UI.DataTable(wrap, {
      filters: [{ label: 'All types', key: 'type', options: ['Maid', 'Cook', 'Driver'].map(t => ({ value: t, label: t })) }],
      columns: [
        { key: 'name', label: 'Name', sortable: true, render: r => `<span class="cell-strong">${UI.escapeHtml(r.name)}</span>` },
        { key: 'type', label: 'Type' },
        { key: 'flats', label: 'Linked flats' },
        { key: 'entries', label: 'Entry log count', sortable: true, render: r => `<span class="cell-mono">${r.entries}</span>` },
        { key: 'status', label: 'Status', render: r => UI.badge(r.status, statusBadgeType(r.status)) }
      ],
      rows: DB.domesticStaff
    });
  };

  /* ---- 3.5 Attendance Reports ---- */
  SCREEN_RENDERERS['attendance-reports'] = (body, actions) => {
    actions.appendChild(UI.el('button', { class: 'btn btn-secondary', onclick: () => UI.toast('Monthly attendance report exported.', 'success') }, 'Download report'));
    const present = DB.guards.filter(g => g.active).length;
    const absent = DB.clockLogs.filter(l => l.flag === 'Absent').length;
    const kpis = UI.el('div', { class: 'kpi-row' });
    kpis.innerHTML = UI.kpi({ label: 'On duty today', value: String(present), trend: 'of ' + DB.guards.length + ' total', accent: 'var(--clay)' })
      + UI.kpi({ label: 'Absent today', value: String(absent), trend: absent ? 'flagged for follow-up' : 'none', trendDir: absent ? 'down' : '', accent: 'var(--brick)' })
      + UI.kpi({ label: 'Avg overtime / week', value: '4.2 hrs', trend: '+0.6 vs last week', trendDir: 'up', accent: 'var(--amber)' });
    body.appendChild(kpis);
    const panel = UI.el('div', { class: 'panel panel-pad' });
    panel.innerHTML = `<h3 style="font-size:var(--fs-md);margin-bottom:var(--sp-4)">Guards on duty — last 7 days</h3>` + UI.barChart(DB.attendanceTrend, { accent: 'var(--clay)' });
    body.appendChild(panel);
  };

  /* ---- 3.6 Agency Management ---- */
  SCREEN_RENDERERS['agency-management'] = (body) => {
    const wrap = UI.el('div'); body.appendChild(wrap);
    new UI.DataTable(wrap, {
      columns: [
        { key: 'name', label: 'Agency', sortable: true, render: r => `<span class="cell-strong">${UI.escapeHtml(r.name)}</span>` },
        { key: 'service', label: 'Service' },
        { key: 'contract', label: 'Contract period' },
        { key: 'billing', label: 'Billing cycle' },
        { key: 'rating', label: 'Performance', render: r => UI.stars(r.rating) }
      ],
      rows: DB.agencies
    });
  };

  /* ---------------- Boot ---------------- */
  buildSidebar();
  navigateTo('foundation', 'society-units', 'society-profile');
})();
