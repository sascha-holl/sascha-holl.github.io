(() => {
  'use strict';
  const root = document.documentElement;
  const theme = document.querySelector('.theme');
  function setTheme(mode) {
    root.dataset.theme = mode;
    const hint = mode === 'dark' ? 'Switch to light mode' : 'Switch to dark mode';
    theme.title = hint;
    theme.setAttribute('aria-label', hint);
  }
  setTheme(root.dataset.theme || 'light');
  theme.addEventListener('click', () => {
    setTheme(root.dataset.theme === 'dark' ? 'light' : 'dark');
    try { localStorage.setItem('sh-theme', root.dataset.theme); } catch {}
  });
  window.addEventListener('pageshow', () => {
    try { const t = localStorage.getItem('sh-theme'); if (t) setTheme(t); } catch {}
  });

  function select(button) {
    for (const other of button.parentElement.querySelectorAll('button')) {
      other.setAttribute('aria-pressed', String(other === button));
    }
  }

  const records = [...document.querySelectorAll('.record')];
  const filters = [...document.querySelectorAll('[data-filter]')];
  for (const button of filters) {
    button.addEventListener('click', () => {
      select(button);
      const area = button.dataset.filter;
      for (const paper of records) paper.hidden = area !== 'All' && paper.dataset.area !== area;
      const count = records.filter(paper => !paper.hidden).length;
      document.querySelector('#results').textContent = count + (count === 1 ? ' publication' : ' publications');
      if (location.hash) {
        try { history.replaceState(null, '', location.href.split('#')[0]); } catch {}
      }
    });
  }
  window.addEventListener('hashchange', () => {
    const target = document.getElementById(location.hash.slice(1));
    if (target?.classList.contains('record') && target.hidden) {
      for (const record of records) record.hidden = false;
      select(filters[0]);
      target.scrollIntoView();
    }
  });

  for (const button of document.querySelectorAll('.copy')) {
    let timer;
    button.addEventListener('click', async () => {
      const code = button.nextElementSibling;
      const label = button.querySelector('span');
      try {
        await navigator.clipboard.writeText(code.textContent);
        label.textContent = 'Copied';
      } catch {
        const range = document.createRange();
        range.selectNodeContents(code);
        const selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
        label.textContent = 'Text selected';
      }
      clearTimeout(timer);
      timer = setTimeout(() => { label.textContent = 'Copy'; }, 2600);
    });
  }

  const compare = document.querySelector('.compare');
  if (compare) {
    const slider = compare.querySelector('input');
    const left = compare.querySelector('.before');
    const right = compare.querySelector('.after');
    const update = () => {
      const value = Number(slider.value);
      compare.style.setProperty('--cut', value + '%');
      left.hidden = value < 32;
      right.hidden = value > 62;
      slider.setAttribute('aria-valuetext', value + '% ' + left.textContent + ', ' + (100-value) + '% ' + right.textContent);
    };
    slider.addEventListener('input', update);
    window.addEventListener('pageshow', update);
    update();
    for (const button of document.querySelectorAll('[data-scene]')) {
      button.addEventListener('click', () => {
        const scene = JSON.parse(button.dataset.scene);
        select(button);
        for (const key of ['result', 'baseline']) {
          const image = compare.querySelector('.'+key);
          image.alt = (key === 'result' ? scene.right : scene.left) + '. ' + scene.desc;
          image.src = 'assets/' + scene[key];
        }
        left.textContent = scene.left;
        right.textContent = scene.right;
        document.querySelector('.experiment-name').textContent = scene.note;
        const source = document.querySelector('.experiment-source');
        source.href = scene.ref;
        source.textContent = scene.source;
        slider.value = '50';
        update();
      });
    }
  }
  for (const button of document.querySelectorAll('[data-paint]')) {
    button.addEventListener('click', () => {
      select(button);
      const [input,baseline,output] = document.querySelectorAll('.paintings img');
      input.alt = button.textContent + ', stroke painting';
      baseline.alt = button.textContent + ', SDEdit with Song et al.';
      output.alt = button.textContent + ', SDEdit with anisotropic diffusion';
      document.querySelector('.example-position').textContent = button.dataset.position;
      input.src = 'assets/' + button.dataset.paint;
      baseline.src = 'assets/' + button.dataset.song;
      output.src = 'assets/' + button.dataset.output;
    });
  }
})();

