const carList = document.getElementById('car-list');
const brandFilter = document.getElementById('brand-filter');
const form = document.getElementById('car-form');
const message = document.getElementById('message');

function showCars(cars) {
  carList.innerHTML = '';

  if (cars.length === 0) {
    carList.innerHTML = '<p>No cars found.</p>';
    return;
  }

  for (const car of cars) {
    carList.innerHTML += `
      <div class="card">
        <div class="brand">${car.brand}</div>
        <h3>${car.model}</h3>
        <div class="price">$${car.priceUsd}</div>
        <p>Year: ${car.year}</p>
        <p>${car.bodyType}, ${car.fuelType}, ${car.horsepower} hp</p>
        <p>Colors: ${car.colors.join(', ')}</p>
        <p>${car.inStock ? 'In stock' : 'Not in stock'}</p>
      </div>
    `;
  }
}

async function loadCars() {
  let url = '/api/cars';
  if (brandFilter.value !== '') {
    url = url + '?brand=' + brandFilter.value;
  }

  const res = await fetch(url);
  const cars = await res.json();
  showCars(cars);
}

async function loadBrands() {
  const res = await fetch('/api/cars');
  const cars = await res.json();

  const brands = [];
  for (const car of cars) {
    if (!brands.includes(car.brand)) {
      brands.push(car.brand);
    }
  }

  const selected = brandFilter.value;
  brandFilter.innerHTML = '<option value="">All brands</option>';
  for (const brand of brands) {
    brandFilter.innerHTML += `<option value="${brand}">${brand}</option>`;
  }
  brandFilter.value = selected;
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();

  const colors = form.colors.value
    .split(',')
    .map((color) => color.trim())
    .filter((color) => color !== '');

  const newCar = {
    brand: form.brand.value,
    model: form.model.value,
    year: Number(form.year.value),
    priceUsd: Number(form.priceUsd.value),
    bodyType: form.bodyType.value,
    fuelType: form.fuelType.value,
    horsepower: Number(form.horsepower.value),
    inStock: form.inStock.checked,
    colors: colors,
  };

  const res = await fetch('/api/cars', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(newCar),
  });
  const data = await res.json();

  if (!res.ok) {
    message.textContent = data.error;
    message.className = 'error';
    return;
  }

  message.textContent = `${data.brand} ${data.model} was added`;
  message.className = 'success';
  form.reset();
  await loadBrands();
  brandFilter.value = '';
  await loadCars();
});

brandFilter.addEventListener('change', loadCars);

loadBrands();
loadCars();
