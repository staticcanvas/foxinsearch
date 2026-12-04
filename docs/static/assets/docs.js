const contents = document.querySelector('.toc-details');
if (contents && matchMedia('(min-width: 68rem)').matches) {
  contents.open = true;
}

const languages = new Map([
  ['go-html-template', 'Hugo template'],
  ['html', 'HTML'],
  ['js', 'JavaScript'],
  ['json', 'JSON'],
  ['sh', 'Shell'],
  ['toml', 'TOML'],
]);

if (navigator.clipboard?.writeText) {
  for (const pre of document.querySelectorAll('.prose pre')) {
    const code = pre.querySelector('code');
    if (!code) continue;

    const sample = pre.closest('.highlight') ?? pre;
    const panel = document.createElement('div');
    const toolbar = document.createElement('div');
    const language = document.createElement('span');
    const button = document.createElement('button');
    const announcement = document.createElement('span');

    panel.className = 'code-panel';
    toolbar.className = 'code-toolbar';
    language.textContent = languages.get(code.dataset.lang) ?? 'Code';
    button.type = 'button';
    button.textContent = 'Copy';
    button.setAttribute('aria-label', `Copy ${language.textContent} example`);
    announcement.className = 'visually-hidden';
    announcement.setAttribute('role', 'status');

    let reset;
    button.addEventListener('click', async () => {
      clearTimeout(reset);
      try {
        await navigator.clipboard.writeText(code.textContent);
        button.textContent = 'Copied';
        announcement.textContent = 'Example copied to clipboard.';
      } catch {
        button.textContent = 'Retry copy';
        announcement.textContent = 'Could not copy the example. Select the code to copy it manually.';
      }
      reset = setTimeout(() => {
        button.textContent = 'Copy';
        announcement.textContent = '';
      }, 2200);
    });

    sample.before(panel);
    toolbar.append(language, button, announcement);
    panel.append(toolbar, sample);
  }
}
