(function() {
    "use strict";

    // Free API endpoint (using exchangerate-api.com free tier)
    const API_BASE_URL = 'https://api.exchangerate-api.com/v4/latest/';
    
    // Cache for exchange rates
    let exchangeRatesCache = {};
    let lastUpdateTime = null;
    const CACHE_DURATION = 3600000; // 1 hour in milliseconds

    // DOM elements
    const fromCurrencySelect = document.getElementById('fromCurrency');
    const toCurrencySelect = document.getElementById('toCurrency');
    const fromAmountInput = document.getElementById('fromAmount');
    const toAmountInput = document.getElementById('toAmount');
    const convertButton = document.getElementById('convertButton');
    const swapButton = document.getElementById('swapButton');
    const clearButton = document.getElementById('clearButton');
    const conversionResult = document.getElementById('conversionResult');
    const resultAmount = document.getElementById('resultAmount');
    const resultCurrency = document.getElementById('resultCurrency');
    const resultRate = document.getElementById('resultRate');
    const lastUpdated = document.getElementById('lastUpdated');
    const rateInfo = document.getElementById('rateInfo');
    const rateText = document.getElementById('rateText');
    const loadingSpinner = document.getElementById('loadingSpinner');
    const errorMessage = document.getElementById('errorMessage');

    // Fetch exchange rates from API
    async function fetchExchangeRates(baseCurrency) {
        const cacheKey = baseCurrency;
        const now = Date.now();

        // Check cache
        if (exchangeRatesCache[cacheKey] && 
            (now - exchangeRatesCache[cacheKey].timestamp) < CACHE_DURATION) {
            return exchangeRatesCache[cacheKey].rates;
        }

        try {
            showLoading(true);
            hideError();

            const response = await fetch(`${API_BASE_URL}${baseCurrency}`);
            
            if (!response.ok) {
                throw new Error('Failed to fetch exchange rates');
            }

            const data = await response.json();
            
            // Cache the rates
            exchangeRatesCache[cacheKey] = {
                rates: data.rates,
                timestamp: now,
                date: data.date
            };

            showLoading(false);
            return data.rates;
        } catch (error) {
            console.error('Error fetching exchange rates:', error);
            showError('Unable to fetch exchange rates. Please check your internet connection or try again later.');
            showLoading(false);
            
            // Return cached rates if available, even if expired
            if (exchangeRatesCache[cacheKey]) {
                return exchangeRatesCache[cacheKey].rates;
            }
            return null;
        }
    }

    // Convert currency
    async function convertCurrency() {
        const fromCurrency = fromCurrencySelect.value;
        const toCurrency = toCurrencySelect.value;
        const amount = parseFloat(fromAmountInput.value);

        if (!amount || amount < 0) {
            showError('Please enter a valid amount');
            return;
        }

        if (fromCurrency === toCurrency) {
            toAmountInput.value = amount.toFixed(2);
            showResult(amount, toCurrency, 1, new Date().toLocaleString());
            return;
        }

        try {
            const rates = await fetchExchangeRates(fromCurrency);
            
            if (!rates || !rates[toCurrency]) {
                showError('Exchange rate not available for selected currencies');
                return;
            }

            const rate = rates[toCurrency];
            const convertedAmount = amount * rate;

            toAmountInput.value = convertedAmount.toFixed(2);
            showResult(convertedAmount, toCurrency, rate, new Date().toLocaleString());
            updateRateInfo(fromCurrency, toCurrency, rate);

        } catch (error) {
            console.error('Conversion error:', error);
            showError('An error occurred during conversion. Please try again.');
        }
    }

    // Show conversion result
    function showResult(amount, currency, rate, updateTime) {
        resultAmount.textContent = formatNumber(amount);
        resultCurrency.textContent = currency;
        resultRate.textContent = rate.toFixed(4);
        lastUpdated.textContent = updateTime;
        conversionResult.style.display = 'block';
    }

    // Format number with commas
    function formatNumber(num) {
        return num.toLocaleString('en-US', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        });
    }

    // Update rate info display
    function updateRateInfo(from, to, rate) {
        rateText.textContent = `1 ${from} = ${rate.toFixed(4)} ${to}`;
        rateInfo.style.display = 'block';
    }

    // Swap currencies
    function swapCurrencies() {
        const tempCurrency = fromCurrencySelect.value;
        const tempAmount = fromAmountInput.value;

        fromCurrencySelect.value = toCurrencySelect.value;
        toCurrencySelect.value = tempCurrency;
        fromAmountInput.value = toAmountInput.value || tempAmount;
        
        convertCurrency();
    }

    // Clear all inputs
    function clearAll() {
        fromAmountInput.value = '1';
        toAmountInput.value = '';
        conversionResult.style.display = 'none';
        rateInfo.style.display = 'none';
        hideError();
    }

    // Show loading spinner
    function showLoading(show) {
        loadingSpinner.style.display = show ? 'flex' : 'none';
    }

    // Show error message
    function showError(message) {
        errorMessage.textContent = message;
        errorMessage.style.display = 'block';
    }

    // Hide error message
    function hideError() {
        errorMessage.style.display = 'none';
    }

    // Event listeners
    convertButton.addEventListener('click', convertCurrency);
    swapButton.addEventListener('click', swapCurrencies);
    clearButton.addEventListener('click', clearAll);

    // Auto-convert on input change
    fromAmountInput.addEventListener('input', function() {
        if (fromAmountInput.value && parseFloat(fromAmountInput.value) >= 0) {
            convertCurrency();
        } else {
            toAmountInput.value = '';
            conversionResult.style.display = 'none';
        }
    });

    // Auto-convert on currency change
    fromCurrencySelect.addEventListener('change', function() {
        if (fromAmountInput.value && parseFloat(fromAmountInput.value) >= 0) {
            convertCurrency();
        }
    });

    toCurrencySelect.addEventListener('change', function() {
        if (fromAmountInput.value && parseFloat(fromAmountInput.value) >= 0) {
            convertCurrency();
        }
    });

    // Convert on Enter key
    fromAmountInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            convertCurrency();
        }
    });

    // Initial conversion
    window.addEventListener('load', function() {
        convertCurrency();
    });

})();









