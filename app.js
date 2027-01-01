
const balanceElement = document.getElementById("balance");
const incomeElement = document.getElementById("income");
const expensesElement = document.getElementById("expenses");
const transactionsElement = document.getElementById("transactions");
const categoriesElement = document.getElementById("categories");

const dialog = document.getElementById("transactionDialog");
const form = document.getElementById("transactionForm");

const typeInput = document.getElementById("type");
const descriptionInput = document.getElementById("description");
const amountInput = document.getElementById("amount");
const categoryInput = document.getElementById("category");
const dateInput = document.getElementById("date");

// Валюта приложения

const formatter = new Intl.NumberFormat("ru-RU", {
    style: "currency",
    currency: "RUB",
    maximumFractionDigits: 2
});

function money(value) {
    return formatter.format(value);
}

// Получаем сегодняшнюю дату

function today() {
    const date = new Date();
    const offset = date.getTimezoneOffset();

    return new Date(date.getTime() - offset * 60000)
        .toISOString()
        .slice(0, 10);
}

// Загружаем сохранённые операции

function loadTransactions() {
    try {
        const saved = localStorage.getItem("financeTransactions");
        const data = saved ? JSON.parse(saved) : [];

        return Array.isArray(data) ? data : [];
    } catch (error) {
        console.error("Ошибка загрузки:", error);
        return [];
    }
}

let transactions = loadTransactions();
let currentFilter = "all";
let editingTransactionId = null;

// Сохраняем операции

function saveTransactions() {
    try {
        localStorage.setItem(
            "financeTransactions",
            JSON.stringify(transactions)
        );
    } catch (error) {
        alert("Не удалось сохранить данные на устройстве.");
        console.error(error);
    }
}

// Расчёт финансов

function calculate() {
    const income = transactions
        .filter(item => item.type === "income")
        .reduce((sum, item) => sum + item.amount, 0);

    const expenses = transactions
        .filter(item => item.type === "expense")
        .reduce((sum, item) => sum + item.amount, 0);

    const balance = income - expenses;

    balanceElement.textContent = money(balance);
    incomeElement.textContent = money(income);
    expensesElement.textContent = money(expenses);
}

// Форматируем дату

function formatDate(value) {
    const parts = value.split("-");
    return `${parts[2]}.${parts[1]}.${parts[0]}`;
}

// Значки категорий

function categoryIcon(category) {
    const icons = {
        "Продукты": "🛒",
        "Транспорт": "🚕",
        "Зарплата": "💰",
        "Жильё": "🏠",
        "Развлечения": "🎮",
        "Здоровье": "💊",
        "Покупки": "🛍️",
        "Другое": "📌"
    };

    return icons[category] || "📌";
}

// Создаём одну операцию


function createTransaction(item) {
    const row = document.createElement("div");
    row.className = "transaction";

    // Иконка категории
    const icon = document.createElement("div");
    icon.className = `transaction-icon ${item.type}`;
    icon.textContent = categoryIcon(item.category);

    // Название и подробности
    const info = document.createElement("div");
    info.className = "transaction-info";

    const title = document.createElement("strong");
    title.textContent = item.description;

    const details = document.createElement("small");
    details.textContent =
        `${item.category} · ${formatDate(item.date)}`;

    info.append(title, details);

    // Правая часть операции
    const right = document.createElement("div");
    right.className = "transaction-right";

    // Сумма
    const amount = document.createElement("div");
    amount.className = `transaction-amount ${item.type}`;

    const sign = item.type === "income" ? "+" : "−";
    amount.textContent = sign + money(item.amount);

    // Кнопки действий
    const buttons = document.createElement("div");
    buttons.className = "transaction-buttons";

    const editButton = document.createElement("button");
    editButton.className = "edit-button";
    editButton.textContent = "Изменить";
    editButton.type = "button";

    editButton.addEventListener("click", function() {
        editTransaction(item);
    });

    const deleteButton = document.createElement("button");
    deleteButton.className = "delete-button";
    deleteButton.textContent = "Удалить";
    deleteButton.type = "button";

    deleteButton.addEventListener("click", function() {
        const confirmed = confirm("Удалить эту операцию?");

        if (!confirmed) {
            return;
        }

        transactions = transactions.filter(
            transaction => transaction.id !== item.id
        );

        saveTransactions();
        render();
    });

    buttons.append(editButton, deleteButton);
    right.append(amount, buttons);

    row.append(icon, info, right);

    return row;
}


    

// Показываем историю операций

function renderTransactions() {
    transactionsElement.replaceChildren();

    let filtered = transactions;

    if (currentFilter !== "all") {
        filtered = transactions.filter(
            item => item.type === currentFilter
        );
    }

    filtered = [...filtered].sort((a, b) =>
        b.date.localeCompare(a.date) ||
        b.id - a.id
    );

    if (filtered.length === 0) {
        const empty = document.createElement("div");
        empty.className = "empty-state";

        const icon = document.createElement("div");
        icon.className = "empty-icon";
        icon.textContent = "₽";

        const title = document.createElement("h4");
        title.textContent = "Пока нет операций";

        const description = document.createElement("p");
        description.textContent =
            "Добавь первый доход или расход, чтобы начать вести финансы.";

        empty.append(icon, title, description);
        transactionsElement.append(empty);

        return;
    }

    filtered.forEach(item => {
        transactionsElement.append(
            createTransaction(item)
        );
    });
}

// Статистика расходов по категориям

function renderCategories() {
    categoriesElement.replaceChildren();

    const totals = {};

    transactions
        .filter(item => item.type === "expense")
        .forEach(item => {
            totals[item.category] =
                (totals[item.category] || 0) + item.amount;
        });

    const categories = Object.entries(totals)
        .sort((a, b) => b[1] - a[1]);

    if (categories.length === 0) {
        const empty = document.createElement("div");
        empty.className = "empty-stat";
        empty.textContent =
            "Здесь появится статистика твоих расходов.";

        categoriesElement.append(empty);
        return;
    }

    const totalExpenses = categories.reduce(
        (sum, item) => sum + item[1], 0
    );

    categories.forEach(([name, value]) => {
        const row = document.createElement("div");
        row.className = "category-row";

        const info = document.createElement("div");
        info.className = "category-info";

        const title = document.createElement("span");
        title.textContent = `${categoryIcon(name)} ${name}`;

        const amount = document.createElement("span");
        const percent = value / totalExpenses * 100;

        amount.textContent =
            `${money(value)} · ${Math.round(percent)}%`;

        info.append(title, amount);

        const progress = document.createElement("div");
        progress.className = "progress";

        const fill = document.createElement("div");
        fill.className = "progress-fill";
        fill.style.width = `${percent}%`;

        progress.append(fill);
        row.append(info, progress);

        categoriesElement.append(row);
    });
}

// Обновляем весь экран

function render() {
    calculate();
    renderTransactions();
    renderCategories();
}
// Редактируем существующую операцию

function editTransaction(item) {
    editingTransactionId = item.id;

    form.reset();

    typeInput.value = item.type;
    descriptionInput.value = item.description;
    amountInput.value = item.amount;
    categoryInput.value = item.category;
    dateInput.value = item.date;

    document.getElementById("dialogTitle").textContent =
        "Изменить операцию";

    dialog.showModal();
}
// Открываем окно добавления операции

function openDialog(type) {
    form.reset();

    typeInput.value = type;
    dateInput.value = today();

    document.getElementById("dialogTitle").textContent =
        type === "income" ? "Добавить доход" : "Добавить расход";

    if (type === "income") {
        categoryInput.value = "Зарплата";
    } else {
        categoryInput.value = "Продукты";
    }

dialog.showModal();

setTimeout(() => {
    descriptionInput.focus();
}, 150);
}

// Кнопки добавления

document.getElementById("addIncome").addEventListener(
    "click", () => openDialog("income")
);

document.getElementById("addExpense").addEventListener(
    "click", () => openDialog("expense")
);

// Закрытие окна

document.getElementById("closeDialog").addEventListener(
    "click", () => dialog.close()
);

// Сохранение новой операции

form.addEventListener("submit", function(event) {
    event.preventDefault();

    const amount = Number(amountInput.value);

    if (!Number.isFinite(amount) || amount <= 0) {
        alert("Введи корректную сумму.");
        return;
    }

    const description = descriptionInput.value.trim();

    if (!description) {
        alert("Введи название операции.");
        return;
    }

    const operation = {
        id: Date.now(),
        type: typeInput.value,
        description: description,
        amount: amount,
        category: categoryInput.value,
        date: dateInput.value
    };
if (editingTransactionId !== null) {

    transactions = transactions.map(item => {
        if (item.id === editingTransactionId) {
            return operation;
        }

        return item;
    });

} else {

    transactions.push(operation);

}

editingTransactionId = null;

saveTransactions();
render();

dialog.close();
form.reset();
    
});

// Фильтры истории

document.querySelectorAll(".filter").forEach(button => {
    button.addEventListener("click", function() {
        document.querySelectorAll(".filter").forEach(item => {
            item.classList.remove("active");
        });

        this.classList.add("active");

        currentFilter = this.dataset.filter;

        renderTransactions();
    });
});

// Первый запуск приложения

render();
// НАВИГАЦИЯ МЕЖДУ РАЗДЕЛАМИ

const pages = {
    home: [
        "balanceSection",
        "actionsSection",
        "historySection",
        "statisticsSection"
    ],

    operations: [
        "historySection"
    ],

    statistics: [
        "statisticsSection"
    ],

    settings: [
        "settingsSection"
    ]
};

// Переключение экранов

function showPage(pageName) {

    const allSections = [
        "balanceSection",
        "actionsSection",
        "historySection",
        "statisticsSection",
        "settingsSection"
    ];

    // Скрываем все разделы

    allSections.forEach(id => {
        document.getElementById(id).hidden = true;
    });

    // Показываем нужные разделы

    pages[pageName].forEach(id => {
        document.getElementById(id).hidden = false;
    });

    // Меняем заголовок истории

    const historyTitle = document.getElementById("historyTitle");

    if (pageName === "operations") {
        historyTitle.textContent = "Все операции";
    } else {
        historyTitle.textContent = "Последние операции";
    }

    // Обновляем активную кнопку

    document.querySelectorAll(".footer-item").forEach(button => {
        button.classList.remove("active");
    });

    document.querySelector(
        `.footer-item[data-page="${pageName}"]`
    ).classList.add("active");

    // Обновляем данные

    render();
}

// Обрабатываем нажатия на нижнее меню

document.querySelectorAll(".footer-item").forEach(button => {

    button.addEventListener("click", function() {

        const pageName = this.dataset.page;

        showPage(pageName);


    });

});
// Создание резервной копии

// Создание резервной копии

document.getElementById("exportData").addEventListener(
    "click", function() {

        const backup = JSON.stringify(transactions, null, 2);

        const file = new Blob(
            [backup],
            { type: "application/json" }
        );

        const url = URL.createObjectURL(file);

        const link = document.createElement("a");
        link.href = url;
        link.download = "FinanceAssistant-backup.json";

        document.body.appendChild(link);

        link.click();

        link.remove();

        setTimeout(() => {
            URL.revokeObjectURL(url);
        }, 1000);

    }
);
// Очистка истории операций

document.getElementById("clearData").addEventListener(
    "click", function() {

        const confirmed = confirm(
            "Ты действительно хочешь удалить все операции? Это действие нельзя отменить."
        );

        if (!confirmed) {
            return;
        }

        transactions = [];

        saveTransactions();
        render();

        alert("История операций очищена.");
    }
);
// Восстановление из резервной копии

const importButton = document.getElementById("importData");
const importFile = document.getElementById("importDataFile");

importButton.addEventListener("click", function() {
    importFile.click();
});

importFile.addEventListener("change", function() {

    const file = importFile.files[0];

    if (!file) {
        return;
    }

    const reader = new FileReader();

    reader.onload = function() {

        try {
            const backup = JSON.parse(reader.result);

            if (!Array.isArray(backup)) {
                throw new Error("Неверный формат файла");
            }

            const valid = backup.every(item =>
                item &&
                (typeof item.id === "number" ||
                 typeof item.id === "string") &&
                (item.type === "income" ||
                 item.type === "expense") &&
                typeof item.description === "string" &&
                typeof item.amount === "number" &&
                Number.isFinite(item.amount) &&
                item.amount > 0 &&
                typeof item.category === "string" &&
                typeof item.date === "string"
            );

            if (!valid) {
                throw new Error("Данные файла некорректны");
            }

            const confirmed = confirm(
                "Текущая история будет заменена данными из файла. Продолжить?"
            );

            if (!confirmed) {
                return;
            }

            transactions = backup;
            editingTransactionId = null;

            saveTransactions();
            render();

            alert("Данные успешно восстановлены!");

        } catch (error) {
            alert("Не удалось восстановить данные. Проверь файл резервной копии.");
            console.error(error);
        }

        importFile.value = "";
    };

    reader.onerror = function() {
        alert("Не удалось прочитать файл.");
        importFile.value = "";
    };

    reader.readAsText(file);
});
