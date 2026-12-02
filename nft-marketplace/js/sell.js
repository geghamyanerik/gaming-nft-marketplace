const item = selectedItem('101');
const form = document.querySelector('#sell-form');
const approval = document.querySelector('#approval');
const fields = form.elements;
showItem(form, item);

function updateSummary() {
  document.querySelector('#asking-price').textContent = fields.price.value + ' ' + fields.currency.value;
  document.querySelector('#duration').textContent = fields.mode.value + ' · ' + fields.days.value + ' days';
  document.querySelector('#fee').textContent = 'Gas: ' + fields.gas.value + ' ETH';
}

// List for Sale կոճակը բացում է հաստատման պատուհանը։
form.oninput = updateSummary;
form.onsubmit = event => {
  event.preventDefault();
  document.querySelector('#approval-summary').textContent =
    item.name + ' · ' + fields.price.value + ' ' + fields.currency.value + ' · Gas: ' + fields.gas.value + ' ETH';
  approval.showModal();
};

// Միայն Approve սեղմելուց հետո ենք հայտարարությունը պահպանում։
document.querySelector('#approve').onclick = () => {
  item.listing = {
    price: Number(fields.price.value),
    currency: fields.currency.value,
    mode: fields.mode.value,
    gas: fields.gas.value,
    end: Date.now() + Number(fields.days.value) * 86400000
  };
  saveAction(item, 'Listing', priceText(item));
  location.href = 'inventory.html?tab=On+Sale';
};

if (!item.owned || isListed(item)) location.replace('item-details.html?id=' + item.id);
