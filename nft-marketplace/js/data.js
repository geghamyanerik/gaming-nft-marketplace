// Սկզբնական իրերը և գները նույնն են, ինչ HTML քարտերում։
const demoItems = [
  ['1', 'Shadow Blade', 'sword', 'Weapons', 'Epic', 0.35],
  ['2', 'Dragon Shield', 'shield', 'Armor', 'Legendary', 1.2],
  ['3', 'Phoenix Helm', 'helm', 'Armor', 'Epic', 0.7],
  ['4', 'Crystal Bow', 'bow', 'Weapons', 'Rare', 0.5],
  ['5', 'Warrior Armor', 'plate', 'Armor', 'Rare', 0.6],
  ['6', 'Golden Axe', 'axe', 'Weapons', 'Legendary', 1.5],
  ['7', 'Skyhold Isles', 'land', 'Land', 'Rare', 0.28],
  ['101', 'Epic Sword', 'sword', 'Weapons', 'Epic', null],
  ['102', 'Dragon Shield', 'shield', 'Armor', 'Legendary', null],
  ['103', 'Phoenix Helm', 'helm', 'Armor', 'Epic', null]
];

function initialState() {
  const items = demoItems.map(([id, name, art, category, rarity, price], index) => ({
    id, name, category, rarity,
    img: 'assets/' + art + '.webp',
    owned: price === null,
    damage: category === 'Weapons' ? 75 : 5,
    defense: category === 'Armor' ? 80 : 20,
    level: 10,
    supply: 10 + index % 7,
    listing: price === null ? null : {
      price, currency: 'ETH', mode: id === '7' ? 'Auction' : 'Fixed price'
    }
  }));
  const events = items.slice(2, 5).map((item, index) => ({
    id: item.id, type: 'Listing', value: priceText(item),
    date: Date.now() - (index + 1) * 3600000
  }));
  return { items, events };
}

// Բոլոր էջերը կարդում են նույն պահպանված գույքագրումը։
const storageKey = 'gamevault-demo-v1';
const state = JSON.parse(localStorage.getItem(storageKey)) || initialState();

function isListed(item) {
  return item.listing && (!item.listing.end || item.listing.end > Date.now());
}

function priceText(item) {
  return item.listing.price + ' ' + item.listing.currency;
}

function findItem(id) {
  return state.items.find(item => item.id === id);
}

function selectedItem(defaultId) {
  const id = new URLSearchParams(location.search).get('id');
  return findItem(id) || findItem(defaultId);
}

function saveAction(item, type, value) {
  state.events.unshift({ id: item.id, type, value, date: Date.now() });
  localStorage.setItem(storageKey, JSON.stringify(state));
}

function unlist(item) {
  if (!confirm('Remove ' + item.name + ' from the marketplace?')) return;
  const price = priceText(item);
  item.listing = null;
  saveAction(item, 'Unlist', price);
  location.reload();
}

// Լրացնում է HTML-ում արդեն եղած նկարը, անվանումը և բնութագրերը։
function showItem(section, item) {
  const image = section.querySelector('img');
  image.src = item.img;
  image.alt = item.name;
  for (const title of section.querySelectorAll('.name')) title.textContent = item.name;
  const badge = section.querySelector('.badge');
  badge.textContent = item.rarity;
  badge.className = 'badge ' + item.rarity.toLowerCase();
  for (const value of section.querySelectorAll('[data-attr]')) {
    value.textContent = item[value.dataset.attr];
  }
}

// Back կոճակով վերադառնալիս թարմացնում ենք էջի տվյալները։
window.addEventListener('pageshow', event => {
  if (event.persisted) location.reload();
});
