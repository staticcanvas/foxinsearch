const contents = document.querySelector('.toc-details');
if (contents && matchMedia('(min-width: 68rem)').matches) {
  contents.open = true;
}

if (contents) {
  const navigation = contents.querySelector('#TableOfContents');
  const sections = [...navigation.querySelectorAll('a[href^="#"]')]
    .map(link => ({ link, heading: document.getElementById(decodeURIComponent(link.hash.slice(1))) }))
    .filter(section => section.heading);
  let current;

  function selectSection(section) {
    if (current === section) return;
    current?.link.removeAttribute('aria-current');
    current = section;
    if (!section) return;

    const { link } = section;
    link.setAttribute('aria-current', 'location');
    if (contents.open && navigation.clientHeight < navigation.scrollHeight) {
      const viewport = navigation.getBoundingClientRect();
      const position = link.getBoundingClientRect();
      if (position.bottom > viewport.bottom) navigation.scrollTop += position.bottom - viewport.bottom;
      if (position.top < viewport.top) navigation.scrollTop += position.top - viewport.top;
    }
  }

  function selectFragment() {
    const section = sections.find(item => item.link.hash === location.hash);
    if (section) selectSection(section);
  }

  window.addEventListener('hashchange', selectFragment);
  selectFragment();
  if (sections.length && 'IntersectionObserver' in window) {
    let observer;
    const root = document.documentElement;
    const readingLine = () => parseFloat(getComputedStyle(root).scrollPaddingTop) + 4;

    function updatePosition() {
      const atEnd = window.scrollY > 0 && Math.ceil(window.scrollY + window.innerHeight) >= root.scrollHeight;
      const line = readingLine();
      const section = atEnd ? sections.at(-1) :
        sections.findLast(item => item.heading.getBoundingClientRect().top <= line);
      selectSection(section);
    }

    function observeHeadings() {
      observer?.disconnect();
      observer = new IntersectionObserver(updatePosition, {
        rootMargin: `-${readingLine()}px 0px 0px 0px`,
        threshold: [0, 1],
      });
      for (const { heading } of sections) observer.observe(heading);
    }

    observeHeadings();
    window.addEventListener('resize', observeHeadings);
    window.addEventListener('scrollend', updatePosition);
  }
}

const languages = new Map([
  ['go-html-template', 'Hugo template'],
  ['html', 'HTML'],
  ['js', 'JavaScript'],
  ['json', 'JSON'],
  ['sh', 'Shell'],
  ['toml', 'TOML'],
  ['yaml', 'YAML'],
]);

const install = document.querySelector('[data-install-tabs]');
if (install) {
  const tabList = install.querySelector('[role="tablist"]');
  const tabs = [...tabList.querySelectorAll('[role="tab"]')];
  const panels = [...install.querySelectorAll('[data-install-panel]')];

  function selectTab(selected) {
    tabs.forEach((tab, index) => {
      const active = index === selected;
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
      panels[index].hidden = !active;
    });
  }

  tabs.forEach((tab, index) => {
    const panel = panels[index];
    panel.setAttribute('role', 'tabpanel');
    panel.setAttribute('aria-labelledby', tab.id);
    panel.tabIndex = 0;
    tab.addEventListener('click', () => selectTab(index));
    tab.addEventListener('keydown', event => {
      let next;
      switch (event.key) {
        case 'ArrowRight': next = (index + 1) % tabs.length; break;
        case 'ArrowLeft': next = (index - 1 + tabs.length) % tabs.length; break;
        case 'Home': next = 0; break;
        case 'End': next = tabs.length - 1; break;
        default: return;
      }
      event.preventDefault();
      selectTab(next);
      tabs[next].focus();
    });
  });
  selectTab(0);
  tabList.hidden = false;
}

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
