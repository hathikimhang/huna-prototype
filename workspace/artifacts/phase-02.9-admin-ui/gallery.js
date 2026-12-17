(function () {
  'use strict';
  const data = window.HunaAdminAudit;
  const moduleSelect = document.getElementById('module');
  const screenSelect = document.getElementById('screen');
  const previous = document.getElementById('previous');
  const next = document.getElementById('next');
  const modules = ['', ...new Set(data.map(screen => screen.module))];
  modules.forEach(module => moduleSelect.add(new Option(module || 'Tất cả module', module)));
  let filtered = data;
  function show() {
    const entry = filtered[Number(screenSelect.value) || 0];
    document.getElementById('title').textContent = entry.title;
    document.getElementById('route').textContent = '#/' + entry.route;
    document.getElementById('notes').textContent = entry.notes;
    for (const phase of ['reference', 'before', 'after']) {
      const frame = document.getElementById(phase);
      frame.replaceChildren();
      if (!entry[phase]) {
        const note = document.createElement('p');
        note.textContent = phase === 'reference' ? 'Không có thiết kế Stitch riêng cho trạng thái này.' : 'Không có ảnh baseline riêng cho trạng thái bổ sung này.';
        frame.append(note);
        continue;
      }
      const link = document.createElement('a');
      link.href = entry[phase];
      link.target = '_blank';
      link.rel = 'noopener';
      const image = document.createElement('img');
      image.src = entry[phase];
      image.alt = entry.title + ' — ' + phase;
      link.append(image);
      frame.append(link);
    }
    previous.disabled = screenSelect.selectedIndex === 0;
    next.disabled = screenSelect.selectedIndex === filtered.length - 1;
  }
  moduleSelect.onchange = () => {
    filtered = data.filter(screen => !moduleSelect.value || screen.module === moduleSelect.value);
    screenSelect.replaceChildren();
    filtered.forEach((screen, i) => screenSelect.add(new Option(screen.title, i)));
    show();
  };
  screenSelect.onchange = show;
  previous.onclick = () => { screenSelect.selectedIndex--; show(); };
  next.onclick = () => { screenSelect.selectedIndex++; show(); };
  document.getElementById('scale').onchange = event => document.getElementById('comparison').classList.toggle('native', event.target.value === 'native');
  moduleSelect.onchange();
})();
