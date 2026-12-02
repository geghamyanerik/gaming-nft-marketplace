// Սկզբնական քարտերն արդեն HTML-ում են։ Նոր իրի համար պատճենում ենք HTML-ի template-ը։
const cardGrid = document.querySelector('#cards');

function cardFor(item) {
  let card = cardGrid.querySelector('[data-id="' + item.id + '"]');
  if (!card) {
    const template = document.querySelector('#extra-card');
    card = template.content.firstElementChild.cloneNode(true);
    card.dataset.id = item.id;
    cardGrid.append(card);
    const title = card.querySelector('h3 a');
    title.textContent = item.name;
    for (const link of card.querySelectorAll('[data-detail]')) {
      link.href = 'item-details.html?id=' + item.id;
    }
    showItem(card, item);
  }
  card.querySelector('.price').textContent = isListed(item) ? priceText(item) : '';
  return card;
}
