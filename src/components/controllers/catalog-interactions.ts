// The catalog is rendered by Astro. Only filtering and the mobile select use JS.
for (const root of document.querySelectorAll<HTMLElement>('[data-station-catalog]')) {
  if (root.dataset.stationCatalogReady === 'true') continue;
  root.dataset.stationCatalogReady = 'true';

  const field = root.querySelector<HTMLInputElement>('[data-station-keyword]');
  const form = root.querySelector<HTMLFormElement>('[data-station-search]');
  const cards = Array.from(root.querySelectorAll<HTMLElement>('[data-station-card]'));
  const empty = root.querySelector<HTMLElement>('[data-station-empty]');
  const reset = root.querySelector<HTMLButtonElement>('[data-station-reset]');
  const status = root.querySelector<HTMLElement>('[data-result-count]');

  if (field && form && empty && reset && status) {
    const filter = () => {
      const locale = document.documentElement.lang || 'en';
      const query = field.value.trim().toLocaleLowerCase(locale);
      let count = 0;

      for (const card of cards) {
        card.hidden = !(card.dataset.name || '').toLocaleLowerCase(locale).includes(query);
        if (!card.hidden) count += 1;
      }

      empty.hidden = count > 0;
      status.textContent = (status.dataset.countTemplate || '{count}')
        .replace('{count}', String(count));
    };

    field.addEventListener('input', filter);
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      filter();
    });
    reset.addEventListener('click', () => {
      field.value = '';
      filter();
      field.focus();
    });
    filter();
  }

  const categorySwitch = root.querySelector<HTMLSelectElement>('[data-category-switch]');
  categorySwitch?.addEventListener('change', () => {
    location.href = categorySwitch.value;
  });
}
