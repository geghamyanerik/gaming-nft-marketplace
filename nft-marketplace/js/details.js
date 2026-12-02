const item = selectedItem('1');
const main = document.querySelector('main');
const tradeButton = document.querySelector('#trade');
const tradeDialog = document.querySelector('#trade-dialog');
const amount = document.querySelector('#amount');
const sellLink = document.querySelector('#sell-link');
const removeButton = document.querySelector('[data-unlist]');
const auction = item.listing && item.listing.mode === 'Auction';

showItem(main, item);
const collections = { Weapons: 'Legendary Weapons', Armor: 'Epic Armor', Land: 'Mystic Lands' };
document.querySelector('#collection').textContent = collections[item.category] || item.category;
document.querySelector('#owner').textContent = item.owned ? 'Your inventory' : '0x8b23…6e10';
document.querySelector('#description').textContent = item.description || '';
document.querySelector('#price').textContent = isListed(item) ? priceText(item) : 'Owned';
sellLink.href = 'sell.html?id=' + item.id;
sellLink.hidden = !item.owned || Boolean(isListed(item));
removeButton.hidden = !item.owned || !isListed(item);
removeButton.onclick = () => unlist(item);

tradeButton.hidden = item.owned || !isListed(item);
tradeButton.textContent = auction ? 'Place Bid' : 'Buy Now';
tradeButton.onclick = () => {
  amount.closest('label').hidden = !auction;
  amount.required = Boolean(auction);
  document.querySelector('#trade-title').textContent = auction ? 'Place a bid' : 'Confirm Purchase';
  document.querySelector('#confirm-trade').textContent = auction ? 'Confirm Bid' : 'Buy Now';
  document.querySelector('#trade-info').textContent = item.name + ' · ' + priceText(item);
  tradeDialog.showModal();
};
if (location.hash === '#trade' && !tradeButton.hidden) tradeButton.click();

document.querySelector('#trade-form').onsubmit = event => {
  event.preventDefault();
  if (!isListed(item) || item.owned) return;
  if (auction) {
    const bid = Number(amount.value);
    if (bid <= item.listing.price) {
      alert('Enter a bid above the current price.');
      return;
    }
    item.listing.price = bid;
    saveAction(item, 'Bid', priceText(item));
    location.replace('item-details.html?id=' + item.id);
  } else {
    const price = priceText(item);
    item.owned = true;
    item.purchased = true;
    item.listing = null;
    saveAction(item, 'Purchase', price);
    location.href = 'inventory.html?tab=Purchased';
  }
};
