/*
Calculator with Apple-style UI and operation display
*/

(function() {
    "use strict";

    // Shortcut to get elements
    var el = function(element) {
      if (element.charAt(0) === "#") {
        return document.querySelector(element);
      }
      return document.querySelectorAll(element);
    };

    // Variables
    var viewer = el("#viewer"),
      operationDisplay = el("#operation"),
      equals = el("#equals"),
      clearBtn = el("#clear"),
      nums = el(".number"),
      ops = el(".operator"),
      functions = el(".function"),
      theNum = "",
      oldNum = "",
      resultNum = "",
      operator = "",
      shouldReset = false;

    // Get operator symbol for display
    var getOperatorSymbol = function(op) {
      switch(op) {
        case "plus": return "+";
        case "minus": return "−";
        case "times": return "×";
        case "divided by": return "÷";
        case "power": return "^";
        default: return op;
      }
    };

    // Update operation display
    var updateOperationDisplay = function() {
      if (oldNum && operator) {
        var opSymbol = getOperatorSymbol(operator);
        if (theNum) {
          operationDisplay.innerHTML = oldNum + " " + opSymbol + " " + theNum;
        } else {
          operationDisplay.innerHTML = oldNum + " " + opSymbol;
        }
      } else {
        operationDisplay.innerHTML = "";
      }
    };

    // Format number for display
    var formatNumber = function(num) {
      if (typeof num === "string") return num;
      if (!isFinite(num)) return "Error";
      // Limit decimal places
      var str = num.toString();
      if (str.length > 12) {
        return parseFloat(num).toExponential(6);
      }
      return str;
    };

    // When: Number is clicked
    var setNum = function() {
      var numValue = this.getAttribute("data-num");
      
      if (shouldReset) {
        theNum = "";
        oldNum = "";
        operator = "";
        resultNum = "";
        shouldReset = false;
        operationDisplay.innerHTML = "";
      }
      
      if ((numValue === "." && theNum.indexOf(".") === -1) || numValue !== ".") {
        if (resultNum) {
          theNum = numValue;
          resultNum = "";
          operator = "";
          oldNum = "";
          operationDisplay.innerHTML = "";
        } else {
          if (theNum === "" || (theNum === "0" && numValue !== ".")) {
            theNum = numValue;
          } else {
            theNum += numValue;
          }
        }

        viewer.innerHTML = formatNumber(theNum);
        updateOperationDisplay();
        updateClearButton();
      }
    };

    // When: Number key is pressed
    var setNumKey = function(keyPressed) {
      if (shouldReset) {
        theNum = "";
        oldNum = "";
        operator = "";
        resultNum = "";
        shouldReset = false;
        operationDisplay.innerHTML = "";
      }

      if ((keyPressed === "." && theNum.indexOf(".") === -1) || keyPressed !== ".") {
        if (resultNum) {
          theNum = keyPressed;
          resultNum = "";
          operator = "";
          oldNum = "";
          operationDisplay.innerHTML = "";
        } else {
          if (theNum === "" || (theNum === "0" && keyPressed !== ".")) {
            theNum = keyPressed;
          } else {
            theNum += keyPressed;
          }
        }

        viewer.innerHTML = formatNumber(theNum);
        updateOperationDisplay();
        updateClearButton();
      }
    };

    // Update clear button text (AC vs C)
    var updateClearButton = function() {
      if (theNum === "" && oldNum === "" && !operator) {
        clearBtn.innerHTML = "AC";
      } else {
        clearBtn.innerHTML = "C";
      }
    };

    // When: Operator is clicked
    var moveNum = function() {
      var op = this.getAttribute("data-ops");
      
      // Handle special functions
      if (op === "plus-minus") {
        if (theNum) {
          theNum = (parseFloat(theNum) * -1).toString();
          viewer.innerHTML = formatNumber(theNum);
        } else if (viewer.innerHTML !== "0" && viewer.innerHTML !== "Error") {
          var current = parseFloat(viewer.innerHTML);
          if (!isNaN(current)) {
            theNum = (current * -1).toString();
            viewer.innerHTML = formatNumber(theNum);
          }
        }
        return;
      }

      if (op === "percent") {
        if (theNum) {
          theNum = (parseFloat(theNum) / 100).toString();
          viewer.innerHTML = formatNumber(theNum);
        } else if (viewer.innerHTML !== "0" && viewer.innerHTML !== "Error") {
          var current = parseFloat(viewer.innerHTML);
          if (!isNaN(current)) {
            theNum = (current / 100).toString();
            viewer.innerHTML = formatNumber(theNum);
          }
        }
        return;
      }
      
      // Handle single-operand operations immediately
      if (op === "sin" || op === "cos" || op === "tan" || op === "square" || op === "cube" || op === "square root") {
        if (theNum === "" || theNum === "0") {
          if (viewer.innerHTML !== "0" && viewer.innerHTML !== "Error" && viewer.innerHTML !== "You broke it!") {
            theNum = viewer.innerHTML;
          } else {
            theNum = "0";
          }
        }
        
        oldNum = parseFloat(theNum);
        if (isNaN(oldNum)) {
          oldNum = 0;
        }
        
        var operationText = "";
        switch (op) {
          case "square":
            resultNum = oldNum ** 2;
            operationText = oldNum + "²";
            break;
          case "cube":
            resultNum = oldNum ** 3;
            operationText = oldNum + "³";
            break;
          case "square root":
            resultNum = Math.sqrt(oldNum);
            operationText = "√" + oldNum;
            break;
          case "sin":
            resultNum = Math.sin(oldNum);
            operationText = "sin(" + oldNum + ")";
            break;
          case "cos":
            resultNum = Math.cos(oldNum);
            operationText = "cos(" + oldNum + ")";
            break;
          case "tan":
            resultNum = Math.tan(oldNum);
            operationText = "tan(" + oldNum + ")";
            break;
        }
        
        if (!isFinite(resultNum)) {
          resultNum = "Error";
          operationDisplay.innerHTML = "";
        } else {
          operationDisplay.innerHTML = operationText + " =";
          viewer.innerHTML = formatNumber(resultNum);
          theNum = resultNum.toString();
          oldNum = "";
          operator = "";
          resultNum = "";
        }
        updateClearButton();
        return;
      }
      
      // For two-operand operations (+, -, ×, ÷, power)
      if (theNum === "") {
        if (viewer.innerHTML !== "0" && viewer.innerHTML !== "Error" && viewer.innerHTML !== "You broke it!" && viewer.innerHTML !== "") {
          theNum = viewer.innerHTML;
        } else {
          // If there's already an operator, just change it
          if (operator) {
            operator = op;
            updateOperationDisplay();
            highlightOperator();
            return;
          }
          return;
        }
      }
      
      // If there's already an operation pending, calculate it first
      if (oldNum && operator && theNum) {
        calculateResult();
      }
      
      oldNum = theNum;
      theNum = "";
      operator = op;
      updateOperationDisplay();
      highlightOperator();
      updateClearButton();
    };

    // Highlight active operator
    var highlightOperator = function() {
      // Remove active class from all operators
      var allOps = el(".operator");
      for (var i = 0; i < allOps.length; i++) {
        allOps[i].classList.remove("active");
      }
      // Add active class to current operator button
      var opButtons = el(".operator");
      for (var i = 0; i < opButtons.length; i++) {
        var btnOp = opButtons[i].getAttribute("data-ops");
        if (btnOp === operator) {
          opButtons[i].classList.add("active");
        }
      }
    };

    // Calculate result
    var calculateResult = function() {
      if (!operator || oldNum === "" || theNum === "") {
        if (operator === "power" && (oldNum === "" || theNum === "")) {
          return;
        }
        if (!operator) {
          return;
        }
      }

      var oldNumFloat = parseFloat(oldNum);
      var theNumFloat = parseFloat(theNum);
      
      if (isNaN(oldNumFloat)) oldNumFloat = 0;
      if (isNaN(theNumFloat)) theNumFloat = 0;

      switch (operator) {
        case "plus":
          resultNum = oldNumFloat + theNumFloat;
          break;
        case "minus":
          resultNum = oldNumFloat - theNumFloat;
          break;
        case "times":
          resultNum = oldNumFloat * theNumFloat;
          break;
        case "divided by":
          if (theNumFloat === 0) {
            resultNum = "Error";
            el('#calculator').classList.add("broken");
            el('#reset').classList.add("show");
          } else {
            resultNum = oldNumFloat / theNumFloat;
          }
          break;
        case "power":
          resultNum = oldNumFloat ** theNumFloat;
          break;
        default:
          resultNum = theNumFloat;
      }

      if (!isFinite(resultNum) || resultNum === "Error") {
        if (resultNum !== "Error") {
          resultNum = "Error";
        }
        operationDisplay.innerHTML = "";
      } else {
        var opSymbol = getOperatorSymbol(operator);
        operationDisplay.innerHTML = oldNum + " " + opSymbol + " " + theNum + " =";
        viewer.innerHTML = formatNumber(resultNum);
      }

      theNum = resultNum.toString();
      oldNum = "";
      operator = "";
      highlightOperator();
      shouldReset = true;
    };

    // When: Equals is clicked
    var displayNum = function() {
      calculateResult();
      updateClearButton();
    };

    // When: Clear button is pressed
    var clearAll = function() {
      if (clearBtn.innerHTML === "AC") {
        // All Clear - reset everything
        oldNum = "";
        theNum = "";
        operator = "";
        resultNum = "";
        viewer.innerHTML = "0";
        operationDisplay.innerHTML = "";
        shouldReset = false;
      } else {
        // Clear - just clear current input
        theNum = "";
        viewer.innerHTML = "0";
        updateOperationDisplay();
        updateClearButton();
      }
      highlightOperator();
      el('#calculator').classList.remove("broken");
      el('#reset').classList.remove("show");
    };

    // Keyboard input handler
    var findKey = function(e) {
      if((e.key >= 0 && e.key <= 9) || e.key === ".") {
        setNumKey(e.key);
      }
      switch (e.key) {
        case "+":
          var plusBtn = document.querySelector('[data-ops="plus"]');
          if (plusBtn) plusBtn.click();
          break;
        case "-":
          var minusBtn = document.querySelector('[data-ops="minus"]');
          if (minusBtn) minusBtn.click();
          break;
        case "*":
          var timesBtn = document.querySelector('[data-ops="times"]');
          if (timesBtn) timesBtn.click();
          break;
        case "/":
          e.preventDefault();
          var divBtn = document.querySelector('[data-ops="divided by"]');
          if (divBtn) divBtn.click();
          break;
        case "=":
        case "Enter":
          displayNum();
          break;
        case "Escape":
        case "c":
        case "C":
          clearAll();
          break;
      }
    };

    /* Event Listeners */

    // Add click event to numbers
    for (var i = 0, l = nums.length; i < l; i++) {
      nums[i].onclick = setNum;
    }

    // Add click event to operators
    for (var i = 0, l = ops.length; i < l; i++) {
      ops[i].onclick = moveNum;
    }

    // Add click event to function buttons (that have data-ops)
    for (var i = 0, l = functions.length; i < l; i++) {
      if (functions[i].getAttribute("data-ops")) {
        functions[i].onclick = moveNum;
      }
    }

    // Keyboard event
    document.onkeyup = findKey;

    // Equals button
    equals.onclick = displayNum;

    // Clear button
    clearBtn.onclick = clearAll;

    // Reset button
    el("#reset").onclick = function() {
      window.location = window.location;
    };

    // Initialize
    updateClearButton();

}());
