const carList = document.getElementById('car-list');
const listMessage = document.getElementById('list-message');
const searchForm = document.getElementById('search-form');
const carForm = document.getElementById('car-form');
const formTitle = document.getElementById('form-title');
const saveButton = document.getElementById('save-button');
const cancelButton = document.getElementById('cancel-edit');
const message = document.getElementById('message');
const prevButton = document.getElementById('prev-page');
const nextButton = document.getElementById('next-page');
const pageInfo = document.getElementById('page-info');
const details = document.getElementById('details');
const detailsTitle = document.getElementById('details-title');
const detailsText = document.getElementById('details-text');

let page = 1;
let editId = null;

async function request(url, method = 'GET', body) {
  const options = { method };
  if (body) {
    options.headers = { 'Content-Type': 'application/json' };
    options.body = JSON.stringify(body);
  }

  const res = await fetch(url, options);
  if (res.status === 204) {
    return null;
  }

  const data = await res.json();
  if (!res.ok) {
    if (data.details) {
      throw new Error(data.details.map((item) => item.message).join('. '));
    }
    throw new Error(data.message);
  }
  return data;
}

function showMessage(element, text, type) {
  element.textContent = text;
  element.className = type;
}

function addText(parent, tag, text, className = '') {
  const element = document.createElement(tag);
  element.textContent = text;
  element.className = className;
  parent.append(element);
}

function addButton(parent, text, onClick) {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = text;
  button.addEventListener('click', onClick);
  parent.append(button);
  return button;
}

function showCars(cars) {
  carList.textContent = '';

  for (const car of cars) {
    const card = document.createElement('div');
    card.className = 'card';
    addText(card, 'div', car.brand, 'brand');
    addText(card, 'h3', car.model);
    addText(card, 'div', `$${car.priceUsd}`, 'price');
    addText(card, 'p', `Year: ${car.year}`);
    addText(card, 'p', `${car.bodyType}, ${car.fuelType}, ${car.horsepower} hp`);
    addText(card, 'p', car.inStock ? 'In stock' : 'Not in stock');

    const buttons = document.createElement('div');
    buttons.className = 'buttons';
    addButton(buttons, 'Details', () => showDetails(car.id));
    addButton(buttons, 'Edit', () => startEdit(car.id));
    addButton(buttons, 'Sell', () => sellCar(car));
    addButton(buttons, 'Delete', () => deleteCar(car));
    card.append(buttons);

    carList.append(card);
  }
}

async function loadCars() {
  showMessage(listMessage, 'Loading...', '');

  const params = new URLSearchParams();
  for (const [name, value] of new FormData(searchForm)) {
    if (value !== '') {
      params.set(name, value);
    }
  }
  params.set('page', page);

  try {
    const result = await request(`/api/cars?${params}`);
    const totalPages = Math.max(result.pagination.totalPages, 1);

    if (page > totalPages) {
      page = totalPages;
      return loadCars();
    }

    showCars(result.data);
    pageInfo.textContent = `Page ${page} of ${totalPages}`;
    prevButton.disabled = page === 1;
    nextButton.disabled = page === totalPages;

    if (result.data.length === 0) {
      showMessage(listMessage, 'No cars found.', '');
    } else {
      showMessage(listMessage, `Found: ${result.pagination.totalItems}`, '');
    }
  } catch (error) {
    carList.textContent = '';
    showMessage(listMessage, `Could not load cars: ${error.message}`, 'error');
  }
}

async function loadStats() {
  try {
    const stats = await request('/api/cars/stats');
    document.getElementById('stat-total').textContent = stats.totalCars;
    document.getElementById('stat-in-stock').textContent = stats.inStock;
    document.getElementById('stat-not-in-stock').textContent = stats.notInStock;
    document.getElementById('stat-price').textContent = stats.averagePrice;

    const brandSelect = searchForm.elements.brand;
    const selected = brandSelect.value;
    brandSelect.textContent = '';
    brandSelect.append(new Option('All brands', ''));
    for (const brand of Object.keys(stats.brands).sort()) {
      brandSelect.append(new Option(`${brand} (${stats.brands[brand]})`, brand));
    }
    brandSelect.value = stats.brands[selected] ? selected : '';
  } catch (error) {
    showMessage(message, `Could not load statistics: ${error.message}`, 'error');
  }
}

async function refresh() {
  await loadStats();
  await loadCars();
}

async function showDetails(id) {
  try {
    const car = await request(`/api/cars/${id}`);
    detailsTitle.textContent = `${car.brand} ${car.model}`;
    detailsText.textContent = '';
    for (const [name, value] of Object.entries(car)) {
      const text = Array.isArray(value) ? value.join(', ') : value;
      addText(detailsText, 'p', `${name}: ${text}`);
    }
    details.showModal();
  } catch (error) {
    showMessage(listMessage, error.message, 'error');
  }
}

async function startEdit(id) {
  try {
    const car = await request(`/api/cars/${id}`);
    editId = id;
    for (const name of ['brand', 'model', 'year', 'priceUsd', 'bodyType', 'fuelType', 'horsepower']) {
      carForm.elements[name].value = car[name];
    }
    carForm.elements.colors.value = car.colors.join(', ');
    carForm.elements.inStock.checked = car.inStock;
    formTitle.textContent = 'Edit car';
    saveButton.textContent = 'Save changes';
    cancelButton.hidden = false;
    showMessage(message, '', '');
    formTitle.scrollIntoView({ block: 'nearest' });
  } catch (error) {
    showMessage(listMessage, error.message, 'error');
  }
}

function stopEdit() {
  editId = null;
  carForm.reset();
  formTitle.textContent = 'Add a car';
  saveButton.textContent = 'Add car';
  cancelButton.hidden = true;
  showMessage(message, '', '');
}

async function sellCar(car) {
  try {
    await request(`/api/cars/${car.id}/sell`, 'POST');
    await refresh();
    showMessage(listMessage, `${car.brand} ${car.model} was sold`, 'success');
  } catch (error) {
    showMessage(listMessage, error.message, 'error');
  }
}

async function deleteCar(car) {
  if (!confirm(`Delete ${car.brand} ${car.model}?`)) {
    return;
  }
  try {
    await request(`/api/cars/${car.id}`, 'DELETE');
    if (editId === car.id) {
      stopEdit();
    }
    await refresh();
    showMessage(listMessage, `${car.brand} ${car.model} was deleted`, 'success');
  } catch (error) {
    showMessage(listMessage, error.message, 'error');
  }
}

function toNumber(value) {
  return value === '' ? undefined : Number(value);
}

carForm.addEventListener('submit', async (event) => {
  event.preventDefault();

  const fields = carForm.elements;
  const car = {
    brand: fields.brand.value,
    model: fields.model.value,
    year: toNumber(fields.year.value),
    priceUsd: toNumber(fields.priceUsd.value),
    bodyType: fields.bodyType.value,
    fuelType: fields.fuelType.value,
    horsepower: toNumber(fields.horsepower.value),
    inStock: fields.inStock.checked,
    colors: fields.colors.value.split(',').map((color) => color.trim()).filter((color) => color !== ''),
  };

  saveButton.disabled = true;
  try {
    if (editId) {
      const saved = await request(`/api/cars/${editId}`, 'PUT', car);
      stopEdit();
      showMessage(message, `${saved.brand} ${saved.model} was updated`, 'success');
    } else {
      const saved = await request('/api/cars', 'POST', car);
      stopEdit();
      showMessage(message, `${saved.brand} ${saved.model} was added`, 'success');
    }
    await refresh();
  } catch (error) {
    showMessage(message, error.message, 'error');
  }
  saveButton.disabled = false;
});

searchForm.addEventListener('submit', (event) => {
  event.preventDefault();
  page = 1;
  loadCars();
});

searchForm.addEventListener('change', () => {
  page = 1;
  loadCars();
});

searchForm.addEventListener('reset', () => {
  page = 1;
  setTimeout(loadCars);
});

prevButton.addEventListener('click', () => {
  page--;
  loadCars();
});

nextButton.addEventListener('click', () => {
  page++;
  loadCars();
});

cancelButton.addEventListener('click', stopEdit);
document.getElementById('close-details').addEventListener('click', () => details.close());

refresh();
