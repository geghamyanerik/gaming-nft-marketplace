const inventory = state.items.filter(item => item.owned);
const preview = document.querySelector('#preview');
const tabs = document.querySelectorAll('[data-tab]');
let currentTab = new URLSearchParams(location.search).get('tab') || 'Owned';

function selectCard(item) {
  showItem(preview, item);
  for (const card of cardGrid.children) {
    card.classList.toggle('selcard', card.dataset.id === item.id);
  }
}

function matchesTab(item, tab) {
  if (tab === 'On Sale') return isListed(item);
  if (tab === 'Purchased') return item.purchased;
  return true;
}

function showTab(tab) {
  currentTab = tab;
  const visible = inventory.filter(item => matchesTab(item, tab));
  for (const card of cardGrid.children) {
    card.hidden = !visible.some(item => item.id === card.dataset.id);
  }
  for (const button of tabs) {
    button.classList.toggle('selected', button.dataset.tab === tab);
    button.querySelector('span').textContent = inventory.filter(item => matchesTab(item, button.dataset.tab)).length;
  }
  preview.hidden = visible.length === 0;
  document.querySelector('#empty').hidden = visible.length > 0;
  if (visible.length) selectCard(visible[0]);
}

for (const item of inventory) {
  const card = cardFor(item);
  const onSale = Boolean(isListed(item));
  card.querySelector('.status').textContent = onSale ? 'On Sale' : 'Owned';
  const sell = card.querySelector('[data-sell]');
  sell.href = 'sell.html?id=' + item.id;
  sell.hidden = onSale;
  const remove = card.querySelector('[data-unlist]');
  remove.hidden = !onSale;
  remove.onclick = () => unlist(item);
  const select = card.querySelector('[data-select]');
  select.setAttribute('aria-label', 'Select ' + item.name);
  select.onclick = () => selectCard(item);
}

for (const button of tabs) button.onclick = () => showTab(button.dataset.tab);
showTab(currentTab);
