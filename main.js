const cities = {
  barcelona: {
    name: "Barcelona",
    country: "Espanya",
    lat: 41.3851,
    lon: 2.1734,
    currency: "EUR"
  },
  london: {
    name: "London",
    country: "Regne Unit",
    lat: 51.5074,
    lon: -0.1278,
    currency: "GBP"
  },
  paris: {
    name: "Paris",
    country: "França",
    lat: 48.8566,
    lon: 2.3522,
    currency: "EUR"
  },
  newyork: {
    name: "New York",
    country: "Estats Units",
    lat: 40.7128,
    lon: -74.0060,
    currency: "USD"
  },
  tokyo: {
    name: "Tokyo",
    country: "Japó",
    lat: 35.6762,
    lon: 139.6503,
    currency: "JPY"
  }
};
const citySelect = document.getElementById('citySelect');
const summaryCard = document.getElementById('summaryCard');
const weatherWidget = document.getElementById('weatherWidget');
const currencyWidget = document.getElementById('currencyWidget');
const messageWidget = document.getElementById('messageWidget');
const convertBtn = document.getElementById('convertBtn');
const amountInput = document.getElementById('amount');
const conversionResult = document.getElementById('conversionResult');

function showCards() {
  summaryCard.classList.remove('hidden');
  weatherWidget.classList.remove('hidden');
  currencyWidget.classList.remove('hidden');
  messageWidget.classList.remove('hidden');
}

function updateSummary(city, temp) {
  document.getElementById('cityName').textContent = city.name;
  document.getElementById('countryName').textContent = city.country;
  document.getElementById('temperature').textContent = temp + 'C';
  document.getElementById('currency').textContent = city.currency;
}

function getRainLabel(rain) {
  if (rain <= 20) {
    return 'Sense pluja';
  } else if (rain <= 50) {
    return 'Possible pluja';
  } else {
    return 'Probable pluja';
  }
}

function getMessage(cityName, temp, rain) {
  if (temp >= 20 && rain <= 20) {
    return 'Bon temps per passejar per ' + cityName + '.';
  } else if (temp < 10) {
    return 'Porta jaqueta, fa fred a ' + cityName + '.';
  } else if (rain > 50) {
    return 'Porta paraigua, probable pluja a ' + cityName + '.';
  } else {
    return 'Bon viatge a ' + cityName + '!';
  }
}

async function fetchWeather(lat, lon) {
  const response = await fetch(
    'https://api.open-meteo.com/v1/forecast?latitude=' + lat + '&longitude=' + lon + '&current_weather=true&hourly=precipitation_probability'
  );
  const data = await response.json();

  const temp = data.current_weather.temperature;
  const rain = data.hourly.precipitation_probability[0];

return { temp: temp, rain: rain };
}

async function fetchCurrency(amount, toCurrency) {
  const response = await fetch(
  'https://api.frankfurter.dev/v1/latest?amount=' + amount + '&from=EUR&to=' + toCurrency
  );
  const data = await response.json();

  return data.rates[toCurrency];
}

citySelect.addEventListener('change', async function() {
  const cityKey = citySelect.value;

  if (cityKey === '') {
    return;
  }

  const city = cities[cityKey];
  const weatherData = await fetchWeather(city.lat, city.lon);
  const temp = weatherData.temp;
  const rain = weatherData.rain;

  updateSummary(city, temp);

  document.getElementById('weatherTemp').textContent = temp + 'C';
  document.getElementById('rainProbability').textContent = getRainLabel(rain);
  document.getElementById('travelMessage').textContent = getMessage(city.name, temp, rain);

  showCards();
});

convertBtn.addEventListener('click', async function() {
  const cityKey = citySelect.value;

  if (cityKey === '') {
    conversionResult.textContent = 'Primer selecciona una ciutat.';
    return;
  }

  const city = cities[cityKey];
  const euros = parseFloat(amountInput.value);

  if (isNaN(euros) || euros <= 0) {
    conversionResult.textContent = 'Introdueix una quantitat valida.';
    return;
  }

  if (city.currency === 'EUR') {
    conversionResult.textContent = euros + ' EUR = ' + euros + ' EUR';
    return;
  }

  const result = await fetchCurrency(euros, city.currency);
  conversionResult.textContent = euros + ' EUR = ' + result + ' ' + city.currency;
});