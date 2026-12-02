'use strict';
const app = document.querySelector('#app');
const dialog = document.querySelector('#dialog');
const key = 'gamevault-demo-v1';
const pages = {
  home: 'Home',
  market: 'Marketplace',
  inventory: 'My Inventory',
  studio: 'Game Studios',
  activity: 'Activity'
};
const collections = [
  ['Legendary Weapons', 'Weapons', 'weapons', '0.45'],
  ['Epic Armor', 'Armor', 'armor', '0.32'],
  ['Mystic Lands', 'Land', 'land', '0.28']
];
const samples = [
  ['Shadow Blade', 'sword', 'Weapons', 'Epic', 0.35],
  ['Dragon Shield', 'shield', 'Armor', 'Legendary', 1.2],
  ['Phoenix Helm', 'helm', 'Armor', 'Epic', 0.7],
  ['Crystal Bow', 'bow', 'Weapons', 'Rare', 0.5],
  ['Warrior Armor', 'plate', 'Armor', 'Rare', 0.6],
  ['Golden Axe', 'axe', 'Weapons', 'Legendary', 1.5],
  ['Skyhold Isles', 'land', 'Land', 'Rare', 0.28]
];

function seed() {
  const items = samples.map(([name, art, category, rarity, price], i) => ({
    id: String(i + 1),
    name,
    img: 'assets/' + art + '.webp',
    category,
    rarity,
    damage: category === 'Weapons' ? 75 : 5,
    defense: category === 'Armor' ? 80 : 20,
    level: 10,
    supply: 10 + i,
    owned: false,
    listing: {
      price,
      currency: 'ETH',
      mode: 'Fixed price'
    }
  }));
  for (const [i, name] of ['Epic Sword', 'Dragon Shield', 'Phoenix Helm'].entries()) {
    items.push({
      ...items[i],
      id: String(101 + i),
      name,
      owned: true,
      listing: null
    });
  }
  items[6].listing.mode = 'Auction';
  const now = Date.now();
  const events = [3, 4, 5].map((id, i) => ({
    id: String(id),
    type: 'Listing',
    value: items[id - 1].listing.price + ' ETH',
    date: now - (i + 1) * 3600000
  }));
  return {
    items,
    events,
    wallet: ''
  };
}
let state;
try {
  state = JSON.parse(localStorage.getItem(key)) || seed();
} catch {
  state = seed();
}

function save() {
  localStorage.setItem(key, JSON.stringify(state));
}
const escapeMap = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;'
};

function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, c => escapeMap[c]);
}

function item(id) {
  return state.items.find(x => x.id === id);
}

function listed(x) {
  return x.listing && (!x.listing.end || x.listing.end > Date.now());
}

function price(x) {
  return x.listing ? x.listing.price + ' ' + x.listing.currency : '—';
}

function event(x, type, value) {
  state.events.unshift({
    id: x.id,
    type,
    value,
    date: Date.now()
  });
}
let timer;

function notify(msg) {
  document.querySelector('#notice').textContent = msg;
  clearTimeout(timer);
  timer = setTimeout(() => document.querySelector('#notice').textContent = '', 3200);
}

function modal(html) {
  dialog.innerHTML = html;
  if (!dialog.open) dialog.showModal();
}
dialog.addEventListener('click', e => {
  if (e.target === dialog) dialog.close();
});

function approve(title, body, text, callback) {
  modal(`
    <h2>${title}</h2>
    <p>${body}</p>
    <p class="muted">Simulated wallet request</p>
    <div class="actions">
      <button data-close>Cancel</button>
      <button id="accept" class="primary">${text}</button>
    </div>
  `);
  dialog.querySelector('#accept').onclick = () => {
    dialog.close();
    callback();
  };
}

function wallet() {
  if (state.wallet) {
    approve('Demo wallet', esc(state.wallet) + ' · 0x4f3e…a2b7', 'Disconnect', () => {
      state.wallet = '';
      save();
      render();
    });
    return;
  }

  const buttons = ['MetaMask', 'WalletConnect', 'Coinbase Wallet', 'Rainbow']
    .map(name => `<button data-wallet="${name}">${name}</button>`)
    .join('');

  modal(`
    <h2>Connect Your Wallet</h2>
    <p class="muted">Choose a simulated wallet to continue.</p>
    <div class="walletgrid">${buttons}</div>
    <button data-close class="full">Cancel</button>
  `);
}
document.querySelector('#wallet').onclick = wallet;
const filters = {
  category: 'All',
  rarity: 'All',
  query: '',
  sort: 'Featured',
  currency: 'All',
  max: 100
};
let invTab = 'Owned',
  selected = '101',
  activityTab = 'All';

function heading(title, sub = '', extra = '') {
  return `
    <div class="pagehead">
      <div>
        <h1>${title}</h1>
        ${sub ? `<p>${sub}</p>` : ''}
      </div>
      ${extra}
    </div>
  `;
}

function btn(label, href, style = 'primary') {
  return '<a class="btn ' + style + '" href="' + href + '">' + label + '</a>';
}

function badge(x) {
  return '<span class="badge ' + esc(x.rarity.toLowerCase()) + '">' + esc(x.rarity) + '</span>';
}

function pic(x) {
  return '<img src="' + esc(x.img) + '" alt="' + esc(x.name) + '">';
}

function attrs(x) {
  const attributes = [
    ['Damage', x.damage],
    ['Defense', x.defense],
    ['Level', x.level],
    ['Rarity', x.rarity],
    ['Token ID', '#' + x.id],
    ['ERC-1155 supply', x.supply]
  ];
  const boxes = attributes.map(([label, value]) => `
    <div class="attr">
      <small>${label}</small>
      ${esc(value)}
    </div>
  `);
  return `<div class="attrs">${boxes.join('')}</div>`;
}

function collectionCards() {
  const cards = collections.map(([name, category, image, floor]) => {
    const background =
      `linear-gradient(0deg,#0a0b20 0%,transparent 78%),url(assets/${image}.webp)`;
    return `
      <a class="collection" href="#market/${category}" style="background-image:${background}">
        <div>
          <h3>${name} ✧</h3>
          <small>Floor Price: ${floor} ETH</small>
        </div>
      </a>
    `;
  });
  return `<div class="collections">${cards.join('')}</div>`;
}

function home() {
  return `
    <section class="hero">
      <h1>Trade Your<br>Game <span>Assets</span></h1>
      <p>Buy, sell and collect in-game assets as NFTs in a decentralized marketplace.</p>
      <div class="actions">
        ${btn('Explore Marketplace →', '#market')}
        ${btn('View Collections', '#collections', 'quiet')}
      </div>
    </section>
    <div class="sectionhead">
      <h2>Trending Collections</h2>
      <a href="#collections">View All →</a>
    </div>
    ${collectionCards()}
  `;
}

function card(x, inventory = false) {
  const art = inventory ?
    `<button class="pic" aria-label="Select ${esc(x.name)}" data-select="${x.id}">${pic(x)}${badge(x)}</button>` :
    `<a class="pic" href="#item/${x.id}">${pic(x)}${badge(x)}</a>`;

  let control;
  if (inventory) {
    control = listed(x) ?
      `<button data-unlist="${x.id}">Unlist</button>` :
      btn('List for Sale', '#sell/' + x.id);
  } else if (x.owned) {
    control = btn('View Item', '#item/' + x.id, 'quiet');
  } else {
    const action = x.listing.mode === 'Auction' ? 'Place Bid' : 'Buy Now';
    control = `<button class="primary" data-trade="${x.id}">${action}</button>`;
  }

  const status = inventory ? (listed(x) ? 'On Sale' : 'Owned') : x.rarity;
  return `
    <article class="card ${inventory && selected === x.id ? 'selcard' : ''}">
      ${art}
      <div class="cardbody">
        <h3><a href="#item/${x.id}">${esc(x.name)}</a></h3>
        <small>${esc(status)}</small>
        <div class="row">
          ${listed(x) ? `<strong>${esc(price(x))}</strong>` : ''}
          ${control}
        </div>
      </div>
    </article>
  `;
}

function filterBtns(field, values) {
  const colors = {
    Rare: '#329fce',
    Epic: '#a449ea',
    Legendary: '#dc822f',
    Common: '#63b6b0'
  };
  return values.map(value => {
    const dot = field === 'rarity' && value !== 'All' ?
      `<i class="dot" style="background:${colors[value]}"></i>` :
      '';
    const active = value === filters[field] ? 'selected' : '';
    return `<button data-filter="${field}" data-value="${value}" class="${active}">${dot}${value}</button>`;
  }).join('');
}

function options(arr, current) {
  return arr.map(v => '<option ' + (v === current ? 'selected' : '') + '>' + esc(v) +
    '</option>').join('');
}

function market() {
  const search = `
    <input id="search" aria-label="Search items"
           placeholder="⌕  Search items..." value="${esc(filters.query)}">
  `;
  return `
    ${heading('Marketplace', 'Discover unique game assets', search)}
    <div class="market">
      <aside class="side">
        <h3>Categories</h3>
        ${filterBtns('category', ['All', 'Weapons', 'Armor', 'Land', 'Characters'])}
        <h3>Rarity</h3>
        ${filterBtns('rarity', ['All', 'Common', 'Rare', 'Epic', 'Legendary'])}
        <h3>Price Range</h3>
        <label>
          Currency
          <select id="currency">${options(['All', 'ETH', 'MOCK-GOLD'], filters.currency)}</select>
        </label>
        <br>
        <label>
          Maximum <output id="maxLabel"></output>
          <input aria-label="Maximum price" id="max" type="range" min="0" max="100" value="${filters.max}">
        </label>
      </aside>
      <section>
        <div class="toolbar">
          <label>
            Sort by
            <select id="sort">
              ${options(['Featured', 'Lowest Price', 'Highest Price', 'Name'], filters.sort)}
            </select>
          </label>
        </div>
        <div id="results" class="grid"></div>
      </section>
    </div>
  `;
}

function results() {
  const step = filters.currency === 'ETH' ? 0.05 : 10;
  const ceiling = filters.max === 100 ? Infinity : filters.max * step;
  const maxLabel = document.querySelector('#maxLabel');
  maxLabel.textContent = ceiling === Infinity ? 'Any' : Number(ceiling.toFixed(2));

  const query = filters.query.toLowerCase();
  const rows = state.items.filter(asset => {
    if (!listed(asset)) return false;

    return (
      (filters.category === 'All' || asset.category === filters.category) &&
      (filters.rarity === 'All' || asset.rarity === filters.rarity) &&
      asset.name.toLowerCase().includes(query) &&
      (filters.currency === 'All' || asset.listing.currency === filters.currency) &&
      asset.listing.price <= ceiling
    );
  });

  if (filters.sort === 'Name') {
    rows.sort((a, b) => a.name.localeCompare(b.name));
  }
  if (filters.sort.includes('Price')) {
    const direction = filters.sort === 'Lowest Price' ? 1 : -1;
    rows.sort((a, b) => {
      const currencyOrder = a.listing.currency.localeCompare(b.listing.currency);
      return currencyOrder || (a.listing.price - b.listing.price) * direction;
    });
  }

  const cards = rows.map(asset => card(asset)).join('');
  document.querySelector('#results').innerHTML = cards || '<p class="empty">No matching items.</p>';
}

function owned() {
  return state.items.filter(x => x.owned);
}

function inventory() {
  const entries = owned();
  const matches = (x, tab) => tab === 'Owned' || (tab === 'On Sale' ? listed(x) : x.purchased);
  const rows = entries.filter(x => matches(x, invTab));
  const current = rows.find(x => x.id === selected) || rows[0];
  if (current) selected = current.id;

  const tabs = ['Owned', 'On Sale', 'Purchased'].map(tab => {
    const count = entries.filter(x => matches(x, tab)).length;
    const active = invTab === tab ? 'selected' : '';
    return `<button data-tab="${tab}" class="${active}">${tab} (${count})</button>`;
  });
  const cards = rows.map(x => card(x, true)).join('');
  const preview = current ? `
    <aside class="panel">
      <h3>Item Details</h3>
      <div class="preview">${pic(current)}</div>
      <h3>${esc(current.name)}</h3>
      ${badge(current)}
      ${attrs(current)}
    </aside>
  ` : '';

  return `
    ${heading('My Inventory')}
    <div class="tabs">${tabs.join('')}</div>
    <div class="inventory">
      <div class="grid">${cards || '<p class="empty">No items in this section.</p>'}</div>
      ${preview}
    </div>
  `;
}

function details(x) {
  const collection = collections.find(c => c[1] === x.category)?.[0] || x.category;
  let action;
  if (x.owned) {
    action = listed(x) ?
      `<button data-unlist="${x.id}">Remove Listing</button>` :
      btn('List for Sale', '#sell/' + x.id);
  } else {
    const label = x.listing?.mode === 'Auction' ? 'Place Bid' : 'Buy Now';
    action = `<button class="primary" data-trade="${x.id}">${label}</button>`;
  }

  return `
    ${heading('Item Details')}
    <section class="detail">
      <div class="preview">${pic(x)}</div>
      <div class="panel">
        <h2>${esc(x.name)} ${badge(x)}</h2>
        <p>Collection: ${esc(collection)}</p>
        <p class="muted">Owner: ${x.owned ? 'Your inventory' : '0x8b23…6e10'}</p>
        <h2>${esc(listed(x) ? price(x) : 'Owned')}</h2>
        <div class="actions">${action}</div>
        <h3>Attributes</h3>
        ${attrs(x)}
        ${x.description ? `<p>${esc(x.description)}</p>` : ''}
      </div>
    </section>
  `;
}

function field(label, control) {
  return '<label class="field">' + label + control + '</label>';
}

function selectInput(name, values) {
  return `<select name="${name}">${options(values)}</select>`;
}

function sell(x) {
  if (!x.owned || listed(x)) return details(x);
  const priceInput =
    '<input name="price" type="number" min="0.0001" step="any" value="200" required>';
  return `
    ${heading('Sell NFT')}
    <form id="sellForm" data-id="${x.id}" class="sale">
      <div class="panel">
        <div class="preview">${pic(x)}</div>
        <h2>${esc(x.name)}</h2>
        ${badge(x)}
      </div>
      <div class="panel">
        ${field('Listing type', selectInput('mode', ['Fixed price', 'Auction']))}
        ${field('Selling price / starting bid', priceInput)}
        ${field('Currency', selectInput('currency', ['MOCK-GOLD', 'ETH']))}
        ${field('Listing duration', selectInput('days', [7, 14, 30]))}
        ${field('Simulated gas fee (ETH)', selectInput('gas', ['0.005', '0.003', '0.008']))}
      </div>
      <aside class="panel">
        <h3>Listing Summary</h3>
        <div id="summary"></div>
        <button class="primary full">List for Sale</button>
      </aside>
    </form>
  `;
}

function summary() {
  const form = document.querySelector('#sellForm');
  const data = new FormData(form);
  document.querySelector('#summary').innerHTML = `
    <p>${esc(item(form.dataset.id).name)}</p>
    <strong>${esc(data.get('price'))} ${data.get('currency')}</strong>
    <p>${data.get('mode')} · ${data.get('days')} days</p>
    <p class="muted">Gas: ${data.get('gas')} ETH</p>
  `;
}

function studio() {
  const stats = [
    ['Total Collections', new Set(state.items.map(x => x.category)).size],
    ['Total Items', state.items.length],
    ['Active Listings', state.items.filter(listed).length]
  ];
  const cards = stats.map(([label, value]) => `
    <div class="stat">
      <small>${label}</small>
      <b>${value}</b>
    </div>
  `);
  const collectionLinks = collections.map(([name, category, image]) => `
    <a class="mini" href="#market/${category}">
      <img class="thumb" src="assets/${image}.webp" alt="">
      ${name}<span class="push">→</span>
    </a>
  `);
  const artwork = '<input type="file" name="art" accept="image/png,image/jpeg,image/webp">';
  const editionSize =
    '<input name="supply" type="number" min="1" max="10000" value="1" required>';

  return `
    ${heading('Game Studio Dashboard', 'Manage your game assets and collections')}
    <div class="stats">${cards.join('')}</div>
    <div class="studio">
      <form class="panel" id="mint">
        <h2>Mint New Asset</h2>
        ${field('Asset name', '<input name="name" required maxlength="60" placeholder="Enter asset name">')}
        ${field('Description', '<textarea name="description" maxlength="400"></textarea>')}
        ${field('Artwork (optional, up to 350 KB)', artwork)}
        ${field('Category', selectInput('category', ['Weapons', 'Armor', 'Land', 'Characters']))}
        ${field('Rarity', selectInput('rarity', ['Common', 'Rare', 'Epic', 'Legendary']))}
        ${field('ERC-1155 edition size', editionSize)}
        <button class="primary full">Mint Asset</button>
      </form>
      <div class="panel">
        <h2>Your Collections</h2>
        ${collectionLinks.join('')}
      </div>
    </div>
  `;
}

function activity() {
  const rows = state.events.filter(e => activityTab === 'All' || e.type === activityTab);
  const tabs = ['All', 'Listing', 'Purchase', 'Bid', 'Mint', 'Unlist'].map(tab => {
    const active = activityTab === tab ? 'selected' : '';
    return `<button data-activity="${tab}" class="${active}">${tab}</button>`;
  });
  const tableRows = rows.map(e => {
    const asset = item(e.id);
    return `
      <tr>
        <td><img class="thumb" src="${esc(asset.img)}" alt="">${esc(asset.name)}</td>
        <td>${e.type}</td>
        <td>${esc(e.value)}</td>
        <td>${new Date(e.date).toLocaleString()}</td>
      </tr>
    `;
  });
  const empty =
  '<p class="empty">No activity yet. Your demo transactions will appear here.</p>';
  return `
    ${heading('Activity')}
    <div class="tabs">${tabs.join('')}</div>
    <div class="panel tablewrap">
      <table>
        <thead>
          <tr>
            <th>Item</th>
            <th>Type</th>
            <th>Price</th>
            <th>Date</th>
          </tr>
        </thead>
        <tbody>${tableRows.join('')}</tbody>
      </table>
      ${rows.length ? '' : empty}
    </div>
  `;
}

function route() {
  return (location.hash.slice(1) || 'home').split('/');
}

function render() {
  const [page, id] = route();
  let title = pages[page] || 'GameVault';
  document.querySelector('#nav').innerHTML = Object.entries(pages).map(([r, t]) =>
    '<a href="#' + r + '" class="' + (page === r ? 'active' : '') + '">' + t + '</a>').join(
    '');
  document.querySelector('#wallet').textContent = state.wallet ? '0x4f3e…a2b7' :
    'Connect Wallet';
  const views = {
    home,
    market,
    inventory,
    studio,
    activity,
    collections: () => heading('Collections') + collectionCards()
  };
  if ((page === 'sell' || page === 'item') && item(id)) {
    app.innerHTML = page === 'sell' ? sell(item(id)) : details(item(id));
    title = item(id).name;
  } else app.innerHTML = Object.prototype.hasOwnProperty.call(views, page) ? views[page]() :
    home();
  document.title = title + ' · GameVault';
  if (page === 'market') results();
  if (document.querySelector('#sellForm')) summary();
}

function enter() {
  const [page, category] = route();
  if (page === 'market' && category) filters.category = category;
  render();
  window.scrollTo(0, 0);
}
window.addEventListener('hashchange', enter);
document.addEventListener('input', e => {
  const t = e.target;
  if (t.closest('#sellForm')) summary();
  if (t.id === 'search') {
    filters.query = t.value;
    results();
  }
  if (t.id === 'max') {
    filters.max = Number(t.value);
    results();
  }
});
document.addEventListener('change', e => {
  if (['sort', 'currency'].includes(e.target.id)) {
    filters[e.target.id] = e.target.value;
    results();
  }
});

function trade(x) {
  if (!x || x.owned || !listed(x)) return;
  if (x.listing.mode === 'Auction') {
    const amountInput = '<input name="amount" type="number" min="0.0001" step="any" required>';
    modal(`
    <h2>Place a bid</h2>
    <p>${esc(x.name)} · Current price: ${esc(price(x))}</p>
    <form id="bid" data-id="${x.id}">
      ${field('Your bid (' + x.listing.currency + ')', amountInput)}
      <button class="primary">Confirm Bid</button>
      <button type="button" data-close>Cancel</button>
    </form>
  `);
    return;
  }
  approve('Confirm Purchase', 'Buy ' + esc(x.name) + ' for ' + esc(price(x)) + '?', 'Buy Now',
  () => {
    if (!listed(x)) return;
    event(x, 'Purchase', price(x));
    x.owned = true;
    x.purchased = true;
    x.listing = null;
    save();
    selected = x.id;
    invTab = 'Purchased';
    location.hash = 'inventory';
    notify('Added to your inventory');
  });
}
document.addEventListener('click', e => {
  const t = e.target.closest('button');
  if (!t) return;
  const d = t.dataset;
  if ('close' in d) dialog.close();
  if (d.wallet) {
    state.wallet = d.wallet;
    save();
    dialog.close();
    render();
    notify(d.wallet + ' connected in demo mode');
  }
  if (d.filter) {
    filters[d.filter] = d.value;
    render();
  }
  if (d.tab) {
    invTab = d.tab;
    render();
  }
  if (d.activity) {
    activityTab = d.activity;
    render();
  }
  if (d.select) {
    selected = d.select;
    render();
  }
  if (d.trade) trade(item(d.trade));
  if (d.unlist) {
    const x = item(d.unlist);
    approve('Remove listing?', esc(x.name) + ' will stay in your inventory.',
      'Remove Listing', () => {
        event(x, 'Unlist', price(x));
        x.listing = null;
        save();
        render();
        notify('Listing removed');
      });
  }
});
document.addEventListener('submit', async e => {
  e.preventDefault();
  const f = e.target;
  const d = new FormData(f);
  if (f.id === 'sellForm') {
    const x = item(f.dataset.id),
      p = Number(d.get('price'));
    if (!Number.isFinite(p) || p <= 0) return;
    approve('Approve Marketplace to handle your NFT', esc(x.name) + ' · ' + p + ' ' + d
      .get('currency') + '<br>Gas: ' + d.get('gas') + ' ETH', 'Approve', () => {
        if (listed(x)) return;
        x.listing = {
          price: p,
          currency: d.get('currency'),
          mode: d.get('mode'),
          gas: d.get('gas'),
          end: Date.now() + Number(d.get('days')) * 86400000
        };
        event(x, 'Listing', price(x));
        save();
        selected = x.id;
        invTab = 'On Sale';
        location.hash = 'inventory';
        notify(x.name + ' is on sale');
      });
  }
  if (f.id === 'bid') {
    const x = item(f.dataset.id),
      amount = Number(d.get('amount'));
    if (!listed(x) || amount <= x.listing.price) {
      notify('Enter a bid above the current price');
      return;
    }
    x.listing.price = amount;
    event(x, 'Bid', price(x));
    save();
    dialog.close();
    render();
  }
  if (f.id === 'mint') {
    const name = d.get('name').trim();
    if (!name) {
      notify('Enter an asset name');
      return;
    }
    const category = d.get('category'),
      file = d.get('art');
    let img = 'assets/' + ({
      Weapons: 'sword',
      Armor: 'helm',
      Land: 'land',
      Characters: 'hero'
    })[category] + '.webp';
    if (file.size) {
      if (file.size > 350000 || !['image/jpeg', 'image/png', 'image/webp'].includes(file
          .type)) {
        notify('Choose a PNG, JPEG or WebP below 350 KB');
        return;
      }
      img = await new Promise(resolve => {
        const r = new FileReader();
        r.onload = () => resolve(r.result);
        r.readAsDataURL(file);
      });
    }
    const x = {
      id: String(Date.now()),
      name,
      description: d.get('description'),
      category,
      img,
      rarity: d.get('rarity'),
      supply: Number(d.get('supply')),
      damage: 0,
      defense: 0,
      level: 1,
      owned: true,
      listing: null
    };
    state.items.push(x);
    event(x, 'Mint', '—');
    try {
      save();
    } catch {
      state.items.pop();
      state.events.shift();
      notify('Storage full. Choose smaller artwork.');
      return;
    }
    selected = x.id;
    invTab = 'Owned';
    location.hash = 'inventory';
    notify(name + ' minted');
  }
});
enter();
