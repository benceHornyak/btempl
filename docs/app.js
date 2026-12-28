const examples = {
  static: {
    file: 'greeting',
    source: `pub templ Greeting(name: str) {
    <article>
        <h1>Hello, { name }!</h1>
        <p>Welcome to Blood.</p>
    </article>
}`,
    output: `pub fn Greeting(mut w: btempl.Writer, name: str)
    fails { std.sys.IoError } {
    w.write_str("<article><h1>Hello, ")?
    btempl.write_escaped_html(mut w, name)?
    w.write_str("!</h1><p>Welcome to Blood.</p></article>")?
}`,
    note: 'One dynamic name splits the markup into two static writes. Only the name passes through the HTML escaper.'
  },
  effects: {
    file: 'token',
    source: `pub templ Token()
    needs { web.Csrf } {
    <span>{ web.Csrf.token() }</span>
}`,
    output: `pub fn Token(mut w: btempl.Writer)
    needs { web.Csrf } fails { std.sys.IoError } {
    w.write_str("<span>")?
    btempl.write_escaped_html(mut w, web.Csrf.token())?
    w.write_str("</span>")?
}`,
    note: 'The generated function keeps its service requirement. In tests, wrap the call in provide { web.Csrf.Fixed } to supply a known token.'
  },
  htmx: {
    file: 'feed',
    source: `pub templ Feed(attrs: btempl.Attrs) {
    <ul hx-ext="sse" { attrs... }>
        <li>Connected</li>
    </ul>
}`,
    output: String.raw`pub fn Feed(mut w: btempl.Writer, attrs: btempl.Attrs)
    fails { std.sys.IoError } {
    w.write_str("<ul hx-ext=\"sse\"")?
    btempl.write_attrs(mut w, attrs)?
    w.write_str("><li>Connected</li></ul>")?
}`,
    note: 'Build attrs with sse_connect and sse_swap. The generated writer inserts them into the opening tag alongside the static HTMX extension.'
  },
  layout: {
    file: 'layout',
    source: `pub templ Layout() {
    <main>
        { children... }
    </main>
}

pub templ Page() {
    @Layout() { <p>Home</p> }
}`,
    output: `pub fn Layout(mut w: btempl.Writer,
    children: (mut btempl.Writer) -> () fails E)
    fails { std.sys.IoError, E } {
    w.write_str("<main>")?
    children(mut w)?
    w.write_str("</main>")?
}

pub fn Page(mut w: btempl.Writer) fails { std.sys.IoError } {
    Layout(mut w, { mut w =>
        w.write_str("<p>Home</p>")?
    })?
}`,
    note: 'The layout calls a closure at the children slot. The page and its layout share a writer, and E propagates errors from the child block.'
  },
  escape: {
    file: 'link',
    source: `pub templ Link(url: str, name: str) {
    <a href={ url }>{ name }</a>
}`,
    output: String.raw`pub fn Link(mut w: btempl.Writer, url: str, name: str)
    fails { std.sys.IoError } {
    w.write_str("<a href=\"")?
    btempl.write_escaped_url(mut w, url)?
    w.write_str("\">")?
    btempl.write_escaped_html(mut w, name)?
    w.write_str("</a>")?
}`,
    note: 'The URL writer replaces disallowed schemes with about:invalid. The HTML writer escapes markup in the visible link text.'
  }
};

const panes = document.querySelectorAll('.pane');
const tabs = Array.from(document.querySelectorAll('[role="tab"]'));
const pair = document.querySelector('#pair');

function renderCode(code, source) {
  const tokens = /("(?:\\.|[^"\\])*"|<\/?[\w-]+|\b(?:pub|templ|fn|mut|needs|fails|let|test|provide|assert|move|if|else|for|in|match|namespace)\b|\b(?:str|bool|Writer|IoError|Attrs|Vec|Option)\b)/g;
  code.replaceChildren();
  for (const [index, part] of source.split(tokens).entries()) {
    if (index % 2 === 0) {
      code.append(part);
      continue;
    }
    const token = document.createElement('span');
    token.className = part.startsWith('"') ? 'literal' : part.startsWith('<') ? 'tag' : 'key';
    token.textContent = part;
    code.append(token);
  }
}

function showExample(tab) {
  const { file, source, output, note } = examples[tab.id];
  tabs.forEach(item => {
    item.setAttribute('aria-selected', item === tab);
    item.tabIndex = item === tab ? 0 : -1;
  });
  pair.setAttribute('aria-labelledby', tab.id);
  panes.forEach((pane, i) => {
    pane.querySelector('.file span').textContent = file + (i ? '_templ.blood' : '.btempl');
    renderCode(pane.querySelector('code'), i ? output : source);
    pane.querySelector('pre').scrollLeft = 0;
  });
  pair.querySelector('.note').textContent = note;
}

tabs.forEach((tab, index) => {
  tab.addEventListener('click', () => showExample(tab));
  tab.addEventListener('keydown', event => {
    const next = {
      ArrowRight: (index + 1) % tabs.length,
      ArrowLeft: (index + tabs.length - 1) % tabs.length,
      Home: 0, End: tabs.length - 1
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    tabs[next].focus();
    showExample(tabs[next]);
  });
});
showExample(tabs[0]);

const status = document.querySelector('#status');
document.querySelectorAll('pre').forEach(pre => {
  const code = pre.querySelector('code');
  const pane = pre.closest('.pane');
  if (pre.closest('article') && !/^(?:git|blood|btempl) /.test(code.textContent)) {
    renderCode(code, code.textContent);
  }
  const button = document.createElement('button');
  button.className = 'copy';
  button.ariaLabel = pre.closest('.build') ? 'Copy build command' : 'Copy code';
  button.title = button.ariaLabel;
  button.innerHTML = '<svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="7" y="7" width="10" height="11" rx="1"/><path d="M13 5V2H3v11h2"/></svg>';
  const host = pane ? pane.querySelector('.file') : pre.parentElement;
  if (pre.closest('article')) {
    const block = document.createElement('div');
    block.className = 'block';
    pre.replaceWith(block);
    block.append(pre, button);
  } else {
    host.append(button);
  }

  let timer;
  button.addEventListener('click', async () => {
    const value = code.textContent;
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      const selection = getSelection();
      selection.selectAllChildren(code);
      if (!document.execCommand('copy')) {
        status.textContent = 'Text selected. Copy it using your keyboard.';
        return;
      }
      selection.removeAllRanges();
    }
    clearTimeout(timer);
    button.classList.add('copied');
    status.textContent = 'Copied to clipboard';
    timer = setTimeout(() => {
      button.classList.remove('copied');
      status.textContent = '';
    }, 1700);
  });
});

// Each port uses the Blood mean, allocations and bytes from the full results below.
const ports = [
  ['shadcn-templ UI', 'shadcn_ui', '6.35×', [1550.9, 53, 1786]],
  ['a-h/templ Official · 20 items', 'ah_templ_official', '3.43×', [3567.4, 92, 4163]],
  ['a-h/templ Blog · 15 posts + layout', 'ah_blog', '2.41×', [7263.2, 209, 5693]],
  ['todo-go-htmx · 50 rows', 'todo_htmx_50', '3.83×', [13364.4, 555, 12901]],
  ['conduit-go-htmx · 20 articles × 3 tags', 'conduit_feed_20', '3.20×', [19239.9, 564, 14028]]
];
const results = Array.from(document.querySelectorAll('tbody tr'));
for (const row of results) {
  const name = row.cells[0];
  const parts = name.textContent.split(/(?<=[._])/);
  name.replaceChildren(...parts.flatMap(part => [part, document.createElement('wbr')]));
}
const metrics = document.querySelectorAll('#units button');
const chart = document.querySelector('#chart');

function plot(metric) {
  metrics.forEach((button, index) => button.setAttribute('aria-pressed', metric === index));
  chart.replaceChildren();
  const format = new Intl.NumberFormat('en-US', { minimumFractionDigits: metric === 0 ? 1 : 0 });
  for (const [title, key, speedup, go] of ports) {
    const { cells } = results.find(row => row.cells[0].textContent === 'templ_ports.bench_port_' + key);
    const blood = parseFloat(cells[[1, 7, 8][metric]].textContent.replaceAll(',', ''));
    const group = document.createElement('div');
    group.className = 'comparison';
    const heading = document.createElement('div');
    heading.textContent = title;
    if (metric === 0) {
      const ratio = document.createElement('strong');
      ratio.textContent = speedup;
      heading.append(ratio);
    }
    group.append(heading);
    [blood, go[metric]].forEach((value, i) => {
      const row = document.createElement('div');
      row.className = 'bar-row';
      const bar = document.createElement('div');
      bar.style.width = 100 * value / go[metric] + '%';
      const name = document.createElement('span');
      name.className = 'sr';
      name.textContent = i ? 'Go ' : 'Blood ';
      row.append(bar, name, format.format(value));
      group.append(row);
    });
    chart.append(group);
  }
}
metrics.forEach((button, i) => button.addEventListener('click', () => plot(i)));
plot(0);

const menu = document.querySelector('#menu');
const navigation = document.querySelector('#main-nav');
const links = Array.from(document.querySelectorAll('aside a[href^="#"]'));
const chapters = links.map(link => document.querySelector(link.hash));
const mobileChapters = document.createElement('div');
mobileChapters.className = 'mobile-chapters';
for (const link of links) {
  if (!navigation.querySelector(`a[href="${link.hash}"]:not(.docs-link)`)) {
    mobileChapters.append(link.cloneNode(true));
  }
}
navigation.querySelector('.docs-link').after(mobileChapters);

function setMenu(open) {
  menu.setAttribute('aria-expanded', open);
  navigation.classList.toggle('open', open);
}
menu.addEventListener('click', () => setMenu(!navigation.classList.contains('open')));
navigation.addEventListener('focusout', event => {
  if (!navigation.contains(event.relatedTarget) && event.relatedTarget !== menu) setMenu(false);
});
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && navigation.classList.contains('open')) {
    setMenu(false);
    menu.focus();
  }
});

function updateChapter() {
  const index = chapters.findLastIndex(section => section.getBoundingClientRect().top <= 135);
  links.forEach((link, i) => {
    if (index === i) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}
window.addEventListener('scroll', updateChapter, { passive: true });
window.addEventListener('resize', updateChapter);
updateChapter();
