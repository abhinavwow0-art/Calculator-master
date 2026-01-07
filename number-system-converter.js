/*
Number System Converter - Binary, Decimal, Octal, Hexadecimal
*/

(function() {
    "use strict";

    // Get DOM elements
    var fromBaseSelect = document.getElementById('fromBase');
    var toBaseSelect = document.getElementById('toBase');
    var inputValue = document.getElementById('inputValue');
    var outputValue = document.getElementById('outputValue');
    var convertButton = document.getElementById('convertButton');
    var clearButton = document.getElementById('clearButton');
    var swapButton = document.getElementById('swapButton');
    var inputHint = document.getElementById('inputHint');
    var outputHint = document.getElementById('outputHint');
    var resultSection = document.getElementById('resultSection');
    var resultAmount = document.getElementById('resultAmount');
    var resultInput = document.getElementById('resultInput');
    var resultOutput = document.getElementById('resultOutput');
    var errorMessage = document.getElementById('errorMessage');

    // Update hints when base changes
    function updateHints() {
        var fromBase = fromBaseSelect.value;
        var toBase = toBaseSelect.value;
        
        var hints = {
            'binary': 'Enter binary digits (0-1)',
            'decimal': 'Enter a decimal number',
            'octal': 'Enter octal digits (0-7)',
            'hexadecimal': 'Enter hexadecimal (0-9, A-F)'
        };
        
        inputHint.textContent = hints[fromBase];
        outputHint.textContent = hints[toBase] + ' result';
    }

    // Validate input based on base
    function validateInput(value, base) {
        if (!value || value.trim() === '') {
            return { valid: false, error: 'Please enter a number' };
        }

        value = value.trim().toUpperCase();

        switch(base) {
            case 'binary':
                if (!/^[01]+$/.test(value)) {
                    return { valid: false, error: 'Binary numbers can only contain 0 and 1' };
                }
                break;
            case 'decimal':
                if (!/^-?\d+(\.\d+)?$/.test(value)) {
                    return { valid: false, error: 'Invalid decimal number' };
                }
                break;
            case 'octal':
                if (!/^[0-7]+$/.test(value)) {
                    return { valid: false, error: 'Octal numbers can only contain digits 0-7' };
                }
                break;
            case 'hexadecimal':
                if (!/^[0-9A-F]+$/.test(value)) {
                    return { valid: false, error: 'Hexadecimal numbers can only contain 0-9 and A-F' };
                }
                break;
        }

        return { valid: true };
    }

    // Convert number to decimal
    function toDecimal(value, fromBase) {
        value = value.trim().toUpperCase();
        
        switch(fromBase) {
            case 'binary':
                return parseInt(value, 2);
            case 'decimal':
                return parseFloat(value);
            case 'octal':
                return parseInt(value, 8);
            case 'hexadecimal':
                return parseInt(value, 16);
            default:
                return NaN;
        }
    }

    // Convert decimal to target base
    function fromDecimal(value, toBase) {
        if (isNaN(value)) {
            return 'Error';
        }

        // Handle negative numbers
        var isNegative = value < 0;
        value = Math.abs(value);

        // For decimal numbers, handle integer and fractional parts separately
        if (toBase === 'decimal') {
            return isNegative ? '-' + value.toString() : value.toString();
        }

        // For integer bases, only convert integer part
        var intValue = Math.floor(value);
        
        switch(toBase) {
            case 'binary':
                return (isNegative ? '-' : '') + intValue.toString(2);
            case 'octal':
                return (isNegative ? '-' : '') + intValue.toString(8);
            case 'hexadecimal':
                return (isNegative ? '-' : '') + intValue.toString(16).toUpperCase();
            default:
                return value.toString();
        }
    }

    // Perform conversion
    function convert() {
        var input = inputValue.value;
        var fromBase = fromBaseSelect.value;
        var toBase = toBaseSelect.value;

        // Hide previous results
        resultSection.style.display = 'none';
        errorMessage.style.display = 'none';

        // Validate input
        var validation = validateInput(input, fromBase);
        if (!validation.valid) {
            errorMessage.textContent = validation.error;
            errorMessage.style.display = 'block';
            outputValue.value = '';
            return;
        }

        // Convert to decimal first
        var decimalValue = toDecimal(input, fromBase);
        
        if (isNaN(decimalValue)) {
            errorMessage.textContent = 'Invalid number format';
            errorMessage.style.display = 'block';
            outputValue.value = '';
            return;
        }

        // Convert from decimal to target base
        var result = fromDecimal(decimalValue, toBase);
        outputValue.value = result;

        // Show result section
        resultAmount.textContent = result;
        resultInput.textContent = input + ' (' + fromBase + ')';
        resultOutput.textContent = result + ' (' + toBase + ')';
        resultSection.style.display = 'block';
    }

    // Clear all fields
    function clear() {
        inputValue.value = '';
        outputValue.value = '';
        resultSection.style.display = 'none';
        errorMessage.style.display = 'none';
        inputValue.focus();
    }

    // Swap conversion direction
    function swap() {
        var tempBase = fromBaseSelect.value;
        var tempValue = inputValue.value;
        
        fromBaseSelect.value = toBaseSelect.value;
        toBaseSelect.value = tempBase;
        
        inputValue.value = outputValue.value;
        outputValue.value = tempValue;
        
        updateHints();
        
        // If there's a value in input, convert it
        if (inputValue.value) {
            convert();
        } else {
            clear();
        }
    }

    // Auto-convert on input change
    inputValue.addEventListener('input', function() {
        if (inputValue.value.trim() !== '') {
            convert();
        } else {
            outputValue.value = '';
            resultSection.style.display = 'none';
            errorMessage.style.display = 'none';
        }
    });

    // Convert on base change
    fromBaseSelect.addEventListener('change', function() {
        updateHints();
        if (inputValue.value.trim() !== '') {
            convert();
        }
    });

    toBaseSelect.addEventListener('change', function() {
        updateHints();
        if (inputValue.value.trim() !== '') {
            convert();
        }
    });

    // Button event listeners
    convertButton.addEventListener('click', convert);
    clearButton.addEventListener('click', clear);
    swapButton.addEventListener('click', swap);

    // Enter key to convert
    inputValue.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            convert();
        }
    });

    // Initialize hints
    updateHints();

    // Focus on input field
    inputValue.focus();
}());



