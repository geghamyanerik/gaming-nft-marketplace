const category = document.querySelector('#category');
const rarity = document.querySelector('#rarity');
const currency = document.querySelector('#currency');
const search = document.querySelector('#search');
const limit = document.querySelector('#limit');
const sort = document.querySelector('#sort');
const listings = state.items.filter(isListed);

// Հավաքածուի հղումը կարող է նախապես ընտրել կատեգորիան։
const requestedCategory = new URLSearchParams(location.search).get('category');
for (const option of category.querySelectorAll('input')) {
  if (option.value === requestedCategory) option.checked = true;
}

for (const card of cardGrid.children) card.hidden = true;
for (const item of listings) {
  const card = cardFor(item);
  card.querySelector('.status').textContent = item.rarity;
  const link = card.querySelector('[data-buy]');
  link.href = 'item-details.html?id=' + item.id + (item.owned ? '' : '#trade');
  link.textContent = item.owned ? 'View Item' : (item.listing.mode === 'Auction' ? 'Place Bid' : 'Buy Now');
}

function filterCards() {
  const step = currency.value === 'ETH' ? 0.05 : 10;
  const maximum = limit.value === '100' ? Infinity : Number(limit.value) * step;
  document.querySelector('#limit-label').textContent = maximum === Infinity ? 'Any' : maximum.toFixed(2);
  const selectedCategory = category.querySelector(':checked').value;
  const selectedRarity = rarity.querySelector(':checked').value;
  let visible = 0;

  for (const item of listings) {
    const card = cardGrid.querySelector('[data-id="' + item.id + '"]');
    const name = card.querySelector('h3').textContent.trim();
    const matches =
      (selectedCategory === 'All' || selectedCategory === item.category) &&
      (selectedRarity === 'All' || selectedRarity === item.rarity) &&
      (currency.value === 'All' || currency.value === item.listing.currency) &&
      name.toLowerCase().includes(search.value.toLowerCase()) &&
      item.listing.price <= maximum;

    // hidden թաքցնում է քարտը․ իրը մնում է գույքագրման մեջ։
    card.hidden = !matches;
    if (matches) visible++;
  }
  document.querySelector('#empty').hidden = visible > 0;
}

function sortCards() {
  const sorted = [...listings];
  if (sort.value === 'Name') sorted.sort((a, b) => a.name.localeCompare(b.name));
  if (sort.value.includes('Price')) {
    const order = sort.value === 'Lowest Price' ? 1 : -1;
    sorted.sort((a, b) => a.listing.currency.localeCompare(b.listing.currency) ||
      order * (a.listing.price - b.listing.price));
  }
  for (const item of sorted) cardGrid.append(cardGrid.querySelector('[data-id="' + item.id + '"]'));
}

for (const control of [category, rarity, currency, search, limit]) control.oninput = filterCards;
sort.onchange = sortCards;
filterCards();
