// Expense Tracker Application
class ExpenseTracker {
    constructor() {
        this.transactions = this.loadTransactions();
        this.expenseChart = null;
        this.trendChart = null;
        this.init();
    }

    // Initialize the application
    init() {
        this.setupEventListeners();
        this.updateDateTime();
        this.updateSummary();
        this.updateCharts();
        this.renderTransactions();
        this.populateFilterCategories();

        // Update date/time every second
        setInterval(() => this.updateDateTime(), 1000);

        // Set today's date as default
        document.getElementById('date').value = new Date().toISOString().split('T')[0];
    }

    // Set up all event listeners
    setupEventListeners() {
        // Form submission
        document.getElementById('transactionForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.addTransaction();
        });

        // Filter changes
        document.getElementById('filterType').addEventListener('change', () => {
            this.renderTransactions();
        });

        document.getElementById('filterCategory').addEventListener('change', () => {
            this.renderTransactions();
        });

        // Clear all transactions
        document.getElementById('clearAll').addEventListener('click', () => {
            this.clearAllTransactions();
        });

        // Type change to update categories
        document.getElementById('type').addEventListener('change', (e) => {
            this.updateCategoryOptions(e.target.value);
        });
    }

    // Update date and time display
    updateDateTime() {
        const now = new Date();
        const options = {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            hour12: true
        };

        document.getElementById('currentDateTime').textContent = 
            now.toLocaleDateString('en-US', options);
    }

    // Update category options based on transaction type
    updateCategoryOptions(type) {
        const categorySelect = document.getElementById('category');
        const currentValue = categorySelect.value;

        // Clear existing options except the first one
        while (categorySelect.children.length > 1) {
            categorySelect.removeChild(categorySelect.lastChild);
        }

        const categories = this.getCategories(type);

        if (type === 'income') {
            const incomeGroup = document.createElement('optgroup');
            incomeGroup.label = 'Income Categories';
            categories.income.forEach(cat => {
                const option = document.createElement('option');
                option.value = cat.value;
                option.textContent = cat.label;
                incomeGroup.appendChild(option);
            });
            categorySelect.appendChild(incomeGroup);
        } else if (type === 'expense') {
            const expenseGroup = document.createElement('optgroup');
            expenseGroup.label = 'Expense Categories';
            categories.expense.forEach(cat => {
                const option = document.createElement('option');
                option.value = cat.value;
                option.textContent = cat.label;
                expenseGroup.appendChild(option);
            });
            categorySelect.appendChild(expenseGroup);
        } else {
            // Show all categories
            const incomeGroup = document.createElement('optgroup');
            incomeGroup.label = 'Income Categories';
            categories.income.forEach(cat => {
                const option = document.createElement('option');
                option.value = cat.value;
                option.textContent = cat.label;
                incomeGroup.appendChild(option);
            });
            categorySelect.appendChild(incomeGroup);

            const expenseGroup = document.createElement('optgroup');
            expenseGroup.label = 'Expense Categories';
            categories.expense.forEach(cat => {
                const option = document.createElement('option');
                option.value = cat.value;
                option.textContent = cat.label;
                expenseGroup.appendChild(option);
            });
            categorySelect.appendChild(expenseGroup);
        }

        // Restore previous value if it still exists
        if (currentValue && [...categorySelect.options].some(opt => opt.value === currentValue)) {
            categorySelect.value = currentValue;
        }
    }

    // Get categories for transaction types
    getCategories(type = 'all') {
        const categories = {
            income: [
                { value: 'salary', label: 'Salary' },
                { value: 'freelance', label: 'Freelance' },
                { value: 'business', label: 'Business' },
                { value: 'investment', label: 'Investment' },
                { value: 'rental', label: 'Rental Income' },
                { value: 'gift', label: 'Gift/Bonus' },
                { value: 'other-income', label: 'Other Income' }
            ],
            expense: [
                { value: 'food', label: 'Food & Dining' },
                { value: 'transport', label: 'Transportation' },
                { value: 'shopping', label: 'Shopping' },
                { value: 'entertainment', label: 'Entertainment' },
                { value: 'bills', label: 'Bills & Utilities' },
                { value: 'health', label: 'Health & Fitness' },
                { value: 'education', label: 'Education' },
                { value: 'travel', label: 'Travel' },
                { value: 'housing', label: 'Housing' },
                { value: 'insurance', label: 'Insurance' },
                { value: 'gifts', label: 'Gifts & Donations' },
                { value: 'other-expense', label: 'Other Expense' }
            ]
        };

        if (type === 'income') return { income: categories.income };
        if (type === 'expense') return { expense: categories.expense };
        return categories;
    }

    // Add new transaction
    addTransaction() {
        const description = document.getElementById('description').value.trim();
        const amount = parseFloat(document.getElementById('amount').value);
        const type = document.getElementById('type').value;
        const category = document.getElementById('category').value;
        const date = document.getElementById('date').value;

        // Validation
        if (!description || !amount || amount <= 0 || !type || !category || !date) {
            this.showNotification('Please fill in all fields with valid data', 'error');
            return;
        }

        // Create transaction object
        const transaction = {
            id: Date.now().toString(),
            description,
            amount: type === 'expense' ? -Math.abs(amount) : Math.abs(amount),
            type,
            category,
            date,
            timestamp: new Date().toISOString()
        };

        // Add to transactions array
        this.transactions.unshift(transaction); // Add to beginning for newest first

        // Save to localStorage
        this.saveTransactions();

        // Update UI
        this.updateSummary();
        this.updateCharts();
        this.renderTransactions();
        this.populateFilterCategories();

        // Reset form
        document.getElementById('transactionForm').reset();
        document.getElementById('date').value = new Date().toISOString().split('T')[0];

        // Show success notification
        this.showNotification(`Transaction "${description}" added successfully!`, 'success');

        // Add success animation to submit button
        const submitBtn = document.querySelector('.btn-submit');
        submitBtn.classList.add('success-animation');
        setTimeout(() => submitBtn.classList.remove('success-animation'), 600);
    }

    // Delete transaction
    deleteTransaction(id) {
        if (confirm('Are you sure you want to delete this transaction?')) {
            this.transactions = this.transactions.filter(transaction => transaction.id !== id);
            this.saveTransactions();
            this.updateSummary();
            this.updateCharts();
            this.renderTransactions();
            this.populateFilterCategories();
            this.showNotification('Transaction deleted successfully!', 'success');
        }
    }

    // Clear all transactions
    clearAllTransactions() {
        if (confirm('Are you sure you want to delete ALL transactions? This action cannot be undone.')) {
            this.transactions = [];
            this.saveTransactions();
            this.updateSummary();
            this.updateCharts();
            this.renderTransactions();
            this.populateFilterCategories();
            this.showNotification('All transactions cleared!', 'success');
        }
    }

    // Update summary cards
    updateSummary() {
        const income = this.transactions
            .filter(t => t.type === 'income')
            .reduce((sum, t) => sum + Math.abs(t.amount), 0);

        const expenses = this.transactions
            .filter(t => t.type === 'expense')
            .reduce((sum, t) => sum + Math.abs(t.amount), 0);

        const balance = income - expenses;

        // Update DOM elements
        document.getElementById('totalIncome').textContent = this.formatCurrency(income);
        document.getElementById('totalExpenses').textContent = this.formatCurrency(expenses);
        document.getElementById('totalBalance').textContent = this.formatCurrency(balance);

        // Add color styling to balance
        const balanceElement = document.getElementById('totalBalance');
        balanceElement.classList.remove('positive', 'negative');
        if (balance > 0) {
            balanceElement.style.color = 'var(--success-color)';
        } else if (balance < 0) {
            balanceElement.style.color = 'var(--danger-color)';
        } else {
            balanceElement.style.color = 'var(--text-primary)';
        }
    }

    // Update charts
    updateCharts() {
        this.updateExpenseChart();
        this.updateTrendChart();
    }

    // Update expense pie chart
    updateExpenseChart() {
        const ctx = document.getElementById('expenseChart').getContext('2d');

        // Get expense data by category
        const expensesByCategory = {};
        this.transactions
            .filter(t => t.type === 'expense')
            .forEach(t => {
                const categoryLabel = this.getCategoryLabel(t.category);
                expensesByCategory[categoryLabel] = (expensesByCategory[categoryLabel] || 0) + Math.abs(t.amount);
            });

        const categories = Object.keys(expensesByCategory);
        const amounts = Object.values(expensesByCategory);

        // Destroy existing chart
        if (this.expenseChart) {
            this.expenseChart.destroy();
        }

        // Create new chart
        this.expenseChart = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: categories,
                datasets: [{
                    data: amounts,
                    backgroundColor: [
                        '#ff6b6b', '#4ecdc4', '#45b7d1', '#f9ca24', '#f0932b',
                        '#eb4d4b', '#6c5ce7', '#a29bfe', '#fd79a8', '#e17055',
                        '#00b894', '#00cec9', '#e84393', '#0984e3', '#6c5ce7'
                    ],
                    borderWidth: 0,
                    hoverBorderWidth: 3,
                    hoverBorderColor: '#fff'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: {
                            padding: 20,
                            usePointStyle: true,
                            font: {
                                size: 12
                            }
                        }
                    },
                    tooltip: {
                        callbacks: {
                            label: (context) => {
                                const label = context.label || '';
                                const value = this.formatCurrency(context.parsed);
                                const total = context.dataset.data.reduce((a, b) => a + b, 0);
                                const percentage = ((context.parsed / total) * 100).toFixed(1);
                                return `${label}: ${value} (${percentage}%)`;
                            }
                        }
                    }
                },
                animation: {
                    animateRotate: true,
                    animateScale: true
                }
            }
        });
    }

    // Update trend line chart
    updateTrendChart() {
        const ctx = document.getElementById('trendChart').getContext('2d');

        // Get last 7 days data
        const last7Days = [];
        const today = new Date();

        for (let i = 6; i >= 0; i--) {
            const date = new Date(today);
            date.setDate(date.getDate() - i);
            last7Days.push(date.toISOString().split('T')[0]);
        }

        const incomeData = [];
        const expenseData = [];

        last7Days.forEach(date => {
            const dayTransactions = this.transactions.filter(t => t.date === date);

            const dayIncome = dayTransactions
                .filter(t => t.type === 'income')
                .reduce((sum, t) => sum + Math.abs(t.amount), 0);

            const dayExpenses = dayTransactions
                .filter(t => t.type === 'expense')
                .reduce((sum, t) => sum + Math.abs(t.amount), 0);

            incomeData.push(dayIncome);
            expenseData.push(dayExpenses);
        });

        // Destroy existing chart
        if (this.trendChart) {
            this.trendChart.destroy();
        }

        // Create new chart
        this.trendChart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: last7Days.map(date => {
                    const d = new Date(date);
                    return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
                }),
                datasets: [
                    {
                        label: 'Income',
                        data: incomeData,
                        borderColor: '#10b981',
                        backgroundColor: 'rgba(16, 185, 129, 0.1)',
                        fill: true,
                        tension: 0.4,
                        pointBackgroundColor: '#10b981',
                        pointBorderColor: '#fff',
                        pointBorderWidth: 2,
                        pointRadius: 5,
                        pointHoverRadius: 7
                    },
                    {
                        label: 'Expenses',
                        data: expenseData,
                        borderColor: '#ef4444',
                        backgroundColor: 'rgba(239, 68, 68, 0.1)',
                        fill: true,
                        tension: 0.4,
                        pointBackgroundColor: '#ef4444',
                        pointBorderColor: '#fff',
                        pointBorderWidth: 2,
                        pointRadius: 5,
                        pointHoverRadius: 7
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                interaction: {
                    intersect: false,
                    mode: 'index'
                },
                plugins: {
                    legend: {
                        position: 'top',
                        labels: {
                            usePointStyle: true,
                            padding: 20
                        }
                    },
                    tooltip: {
                        callbacks: {
                            label: (context) => {
                                return `${context.dataset.label}: ${this.formatCurrency(context.parsed.y)}`;
                            }
                        }
                    }
                },
                scales: {
                    x: {
                        grid: {
                            display: false
                        }
                    },
                    y: {
                        beginAtZero: true,
                        grid: {
                            color: 'rgba(0, 0, 0, 0.1)'
                        },
                        ticks: {
                            callback: (value) => this.formatCurrency(value)
                        }
                    }
                },
                animation: {
                    duration: 1000,
                    easing: 'easeInOutQuart'
                }
            }
        });
    }

    // Render transactions list
    renderTransactions() {
        const container = document.getElementById('transactionsList');
        const typeFilter = document.getElementById('filterType').value;
        const categoryFilter = document.getElementById('filterCategory').value;

        // Filter transactions
        let filteredTransactions = this.transactions;

        if (typeFilter !== 'all') {
            filteredTransactions = filteredTransactions.filter(t => t.type === typeFilter);
        }

        if (categoryFilter !== 'all') {
            filteredTransactions = filteredTransactions.filter(t => t.category === categoryFilter);
        }

        // Clear container
        container.innerHTML = '';

        if (filteredTransactions.length === 0) {
            container.innerHTML = `
                <div class="no-transactions">
                    <i class="fas fa-receipt"></i>
                    <p>No transactions found. ${typeFilter !== 'all' || categoryFilter !== 'all' ? 'Try adjusting your filters.' : 'Add your first transaction above!'}</p>
                </div>
            `;
            return;
        }

        // Render transactions
        filteredTransactions.forEach(transaction => {
            const transactionElement = this.createTransactionElement(transaction);
            container.appendChild(transactionElement);
        });
    }

    // Create transaction element
    createTransactionElement(transaction) {
        const div = document.createElement('div');
        div.className = 'transaction-item';

        const isIncome = transaction.type === 'income';
        const categoryLabel = this.getCategoryLabel(transaction.category);
        const formattedDate = new Date(transaction.date).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });

        div.innerHTML = `
            <div class="transaction-info">
                <div class="transaction-icon ${transaction.type}">
                    <i class="fas fa-${isIncome ? 'arrow-up' : 'arrow-down'}"></i>
                </div>
                <div class="transaction-details">
                    <div class="transaction-description">${transaction.description}</div>
                    <div class="transaction-meta">
                        <span class="transaction-category">${categoryLabel}</span>
                        <span class="transaction-date">
                            <i class="fas fa-calendar"></i> ${formattedDate}
                        </span>
                    </div>
                </div>
            </div>
            <div class="transaction-amount ${transaction.type}">
                ${isIncome ? '+' : '-'}${this.formatCurrency(Math.abs(transaction.amount))}
                <div class="transaction-actions">
                    <button class="btn-delete" onclick="expenseTracker.deleteTransaction('${transaction.id}')" title="Delete transaction">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        `;

        return div;
    }

    // Populate filter categories
    populateFilterCategories() {
        const filterCategory = document.getElementById('filterCategory');
        const currentValue = filterCategory.value;

        // Clear existing options except "All Categories"
        while (filterCategory.children.length > 1) {
            filterCategory.removeChild(filterCategory.lastChild);
        }

        // Get unique categories from transactions
        const categories = [...new Set(this.transactions.map(t => t.category))];

        categories.forEach(category => {
            const option = document.createElement('option');
            option.value = category;
            option.textContent = this.getCategoryLabel(category);
            filterCategory.appendChild(option);
        });

        // Restore previous value
        if (currentValue && [...filterCategory.options].some(opt => opt.value === currentValue)) {
            filterCategory.value = currentValue;
        }
    }

    // Get category label
    getCategoryLabel(categoryValue) {
        const allCategories = this.getCategories();
        const allCats = [...allCategories.income, ...allCategories.expense];
        const category = allCats.find(cat => cat.value === categoryValue);
        return category ? category.label : categoryValue;
    }

    // Format currency
    formatCurrency(amount) {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
            minimumFractionDigits: 2
        }).format(amount);
    }

    // Show notification
    showNotification(message, type = 'info') {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${type === 'success' ? 'var(--success-color)' : type === 'error' ? 'var(--danger-color)' : 'var(--primary-color)'};
            color: white;
            padding: 15px 20px;
            border-radius: 8px;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
            z-index: 1000;
            opacity: 0;
            transform: translateX(100%);
            transition: all 0.3s ease;
            max-width: 300px;
        `;

        notification.innerHTML = `
            <div style="display: flex; align-items: center; gap: 10px;">
                <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
                <span>${message}</span>
            </div>
        `;

        document.body.appendChild(notification);

        // Animate in
        setTimeout(() => {
            notification.style.opacity = '1';
            notification.style.transform = 'translateX(0)';
        }, 100);

        // Animate out and remove
        setTimeout(() => {
            notification.style.opacity = '0';
            notification.style.transform = 'translateX(100%)';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        }, 3000);
    }

    // Load transactions from localStorage
    loadTransactions() {
        try {
            const stored = localStorage.getItem('expenseTrackerTransactions');
            return stored ? JSON.parse(stored) : [];
        } catch (error) {
            console.error('Error loading transactions:', error);
            return [];
        }
    }

    // Save transactions to localStorage
    saveTransactions() {
        try {
            localStorage.setItem('expenseTrackerTransactions', JSON.stringify(this.transactions));
        } catch (error) {
            console.error('Error saving transactions:', error);
            this.showNotification('Error saving data', 'error');
        }
    }

    // Export data (bonus feature)
    exportData() {
        const dataStr = JSON.stringify(this.transactions, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(dataBlob);

        const link = document.createElement('a');
        link.href = url;
        link.download = `expense-tracker-data-${new Date().toISOString().split('T')[0]}.json`;
        link.click();

        URL.revokeObjectURL(url);
        this.showNotification('Data exported successfully!', 'success');
    }

    // Import data (bonus feature)
    importData(file) {
        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const importedData = JSON.parse(e.target.result);
                if (Array.isArray(importedData)) {
                    this.transactions = importedData;
                    this.saveTransactions();
                    this.updateSummary();
                    this.updateCharts();
                    this.renderTransactions();
                    this.populateFilterCategories();
                    this.showNotification('Data imported successfully!', 'success');
                } else {
                    throw new Error('Invalid data format');
                }
            } catch (error) {
                console.error('Import error:', error);
                this.showNotification('Error importing data. Please check file format.', 'error');
            }
        };
        reader.readAsText(file);
    }
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.expenseTracker = new ExpenseTracker();

    // Add sample data for demonstration (only if no existing data)
    if (expenseTracker.transactions.length === 0) {
        const sampleTransactions = [
            {
                id: '1',
                description: 'Salary',
                amount: 3000,
                type: 'income',
                category: 'salary',
                date: new Date().toISOString().split('T')[0],
                timestamp: new Date().toISOString()
            },
            {
                id: '2',
                description: 'Grocery Shopping',
                amount: -120.50,
                type: 'expense',
                category: 'food',
                date: new Date().toISOString().split('T')[0],
                timestamp: new Date().toISOString()
            },
            {
                id: '3',
                description: 'Gas Bill',
                amount: -85.00,
                type: 'expense',
                category: 'bills',
                date: new Date(Date.now() - 86400000).toISOString().split('T')[0], // Yesterday
                timestamp: new Date().toISOString()
            },
            {
                id: '4',
                description: 'Freelance Project',
                amount: 500,
                type: 'income',
                category: 'freelance',
                date: new Date(Date.now() - 172800000).toISOString().split('T')[0], // 2 days ago
                timestamp: new Date().toISOString()
            }
        ];

        expenseTracker.transactions = sampleTransactions;
        expenseTracker.saveTransactions();
        expenseTracker.updateSummary();
        expenseTracker.updateCharts();
        expenseTracker.renderTransactions();
        expenseTracker.populateFilterCategories();
    }
});

// Keyboard shortcuts
document.addEventListener('keydown', (e) => {
    // Ctrl/Cmd + Enter to submit form
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        const form = document.getElementById('transactionForm');
        if (document.activeElement && form.contains(document.activeElement)) {
            e.preventDefault();
            form.dispatchEvent(new Event('submit'));
        }
    }

    // Escape to clear filters
    if (e.key === 'Escape') {
        document.getElementById('filterType').value = 'all';
        document.getElementById('filterCategory').value = 'all';
        expenseTracker.renderTransactions();
    }
});

// Service worker registration for offline functionality (optional)
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js')
            .then(registration => {
                console.log('SW registered: ', registration);
            })
            .catch(registrationError => {
                console.log('SW registration failed: ', registrationError);
            });
    });
}