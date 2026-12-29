
// ==========================================
// INFINITY HUB
// Main Application
// ==========================================

// LANGUAGE SYSTEM

const languageBtn = document.getElementById("languageBtn");
const themeBtn = document.getElementById("themeBtn");

const searchInput = document.getElementById("searchInput");
const categories = document.querySelectorAll(".category");
const cards = document.querySelectorAll(".tool-card");
const noResults = document.getElementById("noResults");
const toolCount = document.getElementById("toolCount");

let currentLanguage = "en";
let currentCategory = "all";

function updateLanguage() {
    document.documentElement.lang = currentLanguage;

    document.documentElement.dir =
        currentLanguage === "fa" ? "rtl" : "ltr";

    document.querySelectorAll("[data-fa][data-en]").forEach(element => {
        element.textContent = element.dataset[currentLanguage];
    });

    searchInput.placeholder =
        searchInput.dataset["placeholder" + currentLanguage.toUpperCase()];

    languageBtn.textContent =
        currentLanguage === "en" ? "FA" : "EN";

    updateTools();
}

languageBtn.addEventListener("click", () => {
    currentLanguage = currentLanguage === "en" ? "fa" : "en";
    updateLanguage();
});


// THEME SYSTEM

themeBtn.addEventListener("click", () => {
    document.body.classList.toggle("dark");

    themeBtn.textContent =
        document.body.classList.contains("dark") ? "☀" : "☾";
});


// SEARCH AND CATEGORIES

function updateTools() {
    const query = searchInput.value.trim().toLowerCase();
    let visibleCount = 0;

    cards.forEach(card => {
        const searchableText = (
            card.textContent + " " + card.dataset.search
        ).toLowerCase();

        const matchesSearch = searchableText.includes(query);

        const matchesCategory =
            currentCategory === "all" ||
            card.dataset.category === currentCategory;

        const visible = matchesSearch && matchesCategory;

        card.hidden = !visible;

        if (visible) visibleCount++;
    });

    noResults.hidden = visibleCount !== 0;

    toolCount.textContent =
        currentLanguage === "fa"
            ? `${visibleCount} ابزار`
            : `${visibleCount} TOOLS`;
}

searchInput.addEventListener("input", updateTools);

categories.forEach(button => {
    button.addEventListener("click", () => {
        categories.forEach(item => item.classList.remove("active"));

        button.classList.add("active");

        currentCategory = button.dataset.category;

        updateTools();
    });
});


// ==========================================
// INFINITY CALCULATOR
// ==========================================

const calculatorCard = document.getElementById("calculatorCard");
const calculatorModal = document.getElementById("calculatorModal");
const closeCalculator = document.getElementById("closeCalculator");

const calcExpression = document.getElementById("calcExpression");
const calcResult = document.getElementById("calcResult");
const calcButtons = document.querySelector(".calculator-buttons");

let expression = "";
let finished = false;


// OPEN AND CLOSE

function openCalculator() {
    calculatorModal.hidden = false;

    document.body.classList.add("modal-open");

    expression = "";
    finished = false;

    updateDisplay();
}

function hideCalculator() {
    calculatorModal.hidden = true;

    document.body.classList.remove("modal-open");
}

calculatorCard.addEventListener("click", openCalculator);

closeCalculator.addEventListener("click", hideCalculator);

calculatorModal.addEventListener("click", event => {
    if (event.target === calculatorModal) {
        hideCalculator();
    }
});


// SAFE MATHEMATICAL PARSER
// No eval or Function execution is used.

function calculate(input) {
    if (!input || input.length > 150) {
        throw new Error("Invalid expression");
    }

    const tokens = input.match(/\d+(?:\.\d*)?|\.\d+|[()+\-*/]/g);

    if (!tokens || tokens.join("") !== input.replace(/\s/g, "")) {
        throw new Error("Invalid expression");
    }

    let position = 0;

    function parseExpression() {
        let value = parseTerm();

        while (
            tokens[position] === "+" ||
            tokens[position] === "-"
        ) {
            const operator = tokens[position++];

            const next = parseTerm();

            value = operator === "+"
                ? value + next
                : value - next;
        }

        return value;
    }

    function parseTerm() {
        let value = parseFactor();

        while (
            tokens[position] === "*" ||
            tokens[position] === "/"
        ) {
            const operator = tokens[position++];

            const next = parseFactor();

            if (operator === "/" && next === 0) {
                throw new Error("Division by zero");
            }

            value = operator === "*"
                ? value * next
                : value / next;
        }

        return value;
    }

    function parseFactor() {
        const token = tokens[position];

        if (token === "+") {
            position++;
            return parseFactor();
        }

        if (token === "-") {
            position++;
            return -parseFactor();
        }

        if (token === "(") {
            position++;

            const value = parseExpression();

            if (tokens[position] !== ")") {
                throw new Error("Missing closing bracket");
            }

            position++;

            return value;
        }

        if (token === undefined || !/^(?:\d+(?:\.\d*)?|\.\d+)$/.test(token)) {
            throw new Error("Invalid number");
        }

        position++;

        return Number(token);
    }

    const result = parseExpression();

    if (position !== tokens.length || !Number.isFinite(result)) {
        throw new Error("Invalid calculation");
    }

    return result;
}


// FORMAT NUMBERS

function formatNumber(number) {
    if (!Number.isFinite(number)) {
        return "Error";
    }

    const rounded = Number(number.toPrecision(12));

    return rounded.toLocaleString("en-US", {
        maximumFractionDigits: 10
    });
}


// UPDATE DISPLAY

function updateDisplay() {
    calcExpression.textContent = expression;

    if (!expression) {
        calcResult.textContent = "0";
        return;
    }

    try {
        const result = calculate(expression);

        calcResult.textContent = formatNumber(result);
    } catch {
        calcResult.textContent = "…";
    }
}


// ADD NUMBERS AND OPERATORS

function addValue(value) {
    if (finished && /[0-9.]/.test(value)) {
        expression = "";
    }

    finished = false;

    const last = expression.slice(-1);

    if (/[+\-*/]/.test(value)) {
        if (!expression && value !== "-") return;

        if (/[+\-*/]/.test(last)) {
            if (value === "-" && last !== "-") {
                expression += value;
                updateDisplay();
                return;
            }

            expression = expression.slice(0, -1);
        }
    }

    if (value === ".") {
        const currentNumber = expression.split(/[+\-*/()]/).pop();

        if (currentNumber.includes(".")) return;

        if (!currentNumber) {
            value = "0.";
        }
    }

    if (expression.length >= 150) return;

    expression += value;

    updateDisplay();
}


// BUTTON ACTIONS

function performAction(action) {
    switch (action) {

        case "clear":
            expression = "";
            finished = false;
            break;

        case "delete":
            expression = expression.slice(0, -1);
            finished = false;
            break;

        case "percent":
            expression = expression.replace(
                /(\d+(?:\.\d*)?|\.\d+)$/,
                match => String(Number(match) / 100)
            );

            finished = false;
            break;

        case "sign":
            expression = expression.replace(
                /(\d+(?:\.\d*)?|\.\d+)$/,
                match => String(-Number(match))
            );

            finished = false;
            break;

        case "equals":
            try {
                const result = calculate(expression);

                calcExpression.textContent = expression + " =";

                calcResult.textContent = formatNumber(result);

                expression = String(result);

                finished = true;

                return;

            } catch {
                calcExpression.textContent = expression;

                calcResult.textContent = "Error";

                expression = "";

                finished = false;

                return;
            }
    }

    updateDisplay();
}


// BUTTON EVENTS

calcButtons.addEventListener("click", event => {
    const button = event.target.closest("button");

    if (!button) return;

    if (button.dataset.value !== undefined) {
        addValue(button.dataset.value);
    }

    else if (button.dataset.action) {
        performAction(button.dataset.action);
    }
});


// KEYBOARD SUPPORT

document.addEventListener("keydown", event => {
    if (calculatorModal.hidden) return;

    if (event.key === "Escape") {
        hideCalculator();
        return;
    }

    if (/^[0-9.]$/.test(event.key)) {
        addValue(event.key);
    }

    else if (["+", "-", "*", "/"].includes(event.key)) {
        addValue(event.key);
    }

    else if (event.key === "Enter" || event.key === "=") {
        event.preventDefault();
        performAction("equals");
    }

    else if (event.key === "Backspace") {
        performAction("delete");
    }

    else if (event.key === "Delete") {
        performAction("clear");
    }

    else if (event.key === "%") {
        performAction("percent");
    }
});


// INITIALIZE APPLICATION

updateLanguage();
updateDisplay();

console.log("Infinity Hub initialized successfully.");
