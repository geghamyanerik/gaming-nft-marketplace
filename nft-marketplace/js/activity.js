const historyBody = document.querySelector('#history');
const template = document.querySelector('#history-row');
const type = document.querySelector('#type');

function showActivity() {
  historyBody.replaceChildren();
  for (const action of state.events) {
    if (type.value !== 'All' && type.value !== action.type) continue;
    const item = findItem(action.id);
    const row = template.content.firstElementChild.cloneNode(true);
    row.querySelector('img').src = item.img;
    row.querySelector('span').textContent = item.name;
    row.cells[1].textContent = action.type;
    row.cells[2].textContent = action.value;
    row.cells[3].textContent = new Date(action.date).toLocaleString();
    historyBody.append(row);
  }
  document.querySelector('#empty').hidden = historyBody.rows.length > 0;
}

type.onchange = showActivity;
showActivity();
