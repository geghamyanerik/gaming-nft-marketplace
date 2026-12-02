document.querySelector('#item-count').textContent = state.items.length;
document.querySelector('#listing-count').textContent = state.items.filter(isListed).length;
document.querySelector('#collection-count').textContent = new Set(state.items.map(item => item.category)).size;

const form = document.querySelector('#mint');
form.onsubmit = event => {
  event.preventDefault();
  const fields = form.elements;
  const name = fields.namedItem('name').value.trim();
  if (!name) {
    alert('Enter an asset name.');
    return;
  }
  const category = fields.category.value;
  const artwork = fields.art.files[0];
  const defaultImages = { Weapons: 'sword', Armor: 'helm', Land: 'land', Characters: 'hero' };

  function mint(image) {
    const item = {
      id: String(Date.now()),
      name, category, img: image,
      description: fields.description.value,
      rarity: fields.rarity.value,
      supply: Number(fields.supply.value),
      damage: 0, defense: 0, level: 1,
      owned: true, listing: null
    };
    state.items.push(item);
    try {
      saveAction(item, 'Mint', '—');
      location.href = 'inventory.html';
    } catch {
      state.items.pop();
      state.events.shift();
      alert('Storage full. Choose a smaller image.');
    }
  }

  if (!artwork) {
    mint('assets/' + defaultImages[category] + '.webp');
    return;
  }
  if (artwork.size > 350000 || !['image/png', 'image/jpeg', 'image/webp'].includes(artwork.type)) {
    alert('Choose a PNG, JPEG or WebP below 350 KB.');
    return;
  }
  const reader = new FileReader();
  reader.onload = () => mint(reader.result);
  reader.readAsDataURL(artwork);
};
