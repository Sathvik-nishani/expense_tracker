// Expense Tracker Application
class ExpenseTracker {
    constructor() {
        this.transactions = [];
        this.categories = {
            income: [
                {value: "salary", label: "Salary"},
                {value: "freelance", label: "Freelance"},
                {value: "business", label: "Business"},
                {value: "investment", label: "Investment"},
                {value: "other-income", label: "Other Income"}
            ],
            expense: [
                {value: "food", label: "Food & Dining"},
                {value: "transport", label: "Transportation"},
                {value: "shopping", label: "Shopping"},
                {value: "entertainment", label: "Entertainment"},
                {value: "bills", label: "Bills & Utilities"},
                {value: "health", label: "Health & Fitness"},
                {value: "education", label: "Education"},
                {value: "travel", label: "Travel"},
                {value: "other-expense", label: "Other Expense"}
            ]
        };
        this.chartColors = [
            '#ff6b6b', '#4ecdc4', '#45b7d1', '#f9ca24', '#f0932b',
            '#eb4d4b', '#6c5ce7', '#a29bfe', '#fd79a8', '#e17055',
            '#00b894', '#00cec9', '#e84393', '#0984e3', '#74b9ff'
        ];
        this.expensePieChart = null;
        this.trendLineChart = null;
        this.filteredTransactions = [];
        this.deleteTransactionId = null;

        this.init();
    }

    init() {
        this.loadSampleData();
        this.setupEventListeners();
        this.updateDateTime();
        this.setDefaultDate();
        this.populateCategories();
        this.populateFilterCategories();
        this.renderTransactions();
        this.updateSummary();
        this.initCharts();
        
        // Update time every second
        setInterval(() => this.updateDateTime(), 1000);
    }

    loadSampleData() {
        this.transactions = [
            {
                id: "1",
                description: "Monthly Salary",
                amount: 3000,
                type: "income",
                category: "salary",
                date: "2025-08-20",
                timestamp: "2025-08-20T06:16:00.000Z"
            },
            {
                id: "2", 
                description: "Grocery Shopping",
                amount: -120.50,
                type: "expense",
                category: "food",
                date: "2025-08-20",
                timestamp: "2025-08-20T06:16:00.000Z"
            },
            {
                id: "3",
                description: "Gas Bill",
                amount: -85.00,
                type: "expense", 
                category: "bills",
                date: "2025-08-19",
                timestamp: "2025-08-19T06:16:00.000Z"
            },
            {
                id: "4",
                description: "Freelance Project",
                amount: 500,
                type: "income",
                category: "freelance", 
                date: "2025-08-18",
                timestamp: "2025-08-18T06:16:00.000Z"
            },
            {
                id: "5",
                description: "Restaurant Dinner",
                amount: -45.75,
                type: "expense",
                category: "food",
                date: "2025-08-18",
                timestamp: "2025-08-18T06:16:00.000Z"
            },
            {
                id: "6",
                description: "Bus Pass",
                amount: -30.00,
                type: "expense",
                category: "transport",
                date: "2025-08-17",
                timestamp: "2025-08-17T06:16:00.000Z"
            }
        ];
        this.filteredTransactions = [...this.transactions];
    }

    setupEventListeners() {
        // Form submission
        const form = document.getElementById('transactionForm');
        if (form) {
            form.addEventListener('submit', (e) => {
                e.preventDefault();
                this.addTransaction();
            });
        }

        // Type change to update categories
        const typeSelect = document.getElementById('type');
        if (typeSelect) {
            typeSelect.addEventListener('change', (e) => {
                this.populateCategories(e.target.value);
            });
        }

        // Filter controls
        const filterType = document.getElementById('filterType');
        if (filterType) {
            filterType.addEventListener('change', () => {
                this.applyFilters();
            });
        }

        const filterCategory = document.getElementById('filterCategory');
        if (filterCategory) {
            filterCategory.addEventListener('change', () => {
                this.applyFilters();
            });
        }

        // Modal backdrop click
        const modalBackdrop = document.querySelector('.modal-backdrop');
        if (modalBackdrop) {
            modalBackdrop.addEventListener('click', () => {
                this.hideConfirmModal();
            });
        }

        // Confirm delete button
        const confirmDeleteBtn = document.getElementById('confirmDeleteBtn');
        if (confirmDeleteBtn) {
            confirmDeleteBtn.addEventListener('click', () => {
                this.confirmDelete();
            });
        }
    }

    updateDateTime() {
        const now = new Date();
        const options = {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
        };
        
        const currentTimeElement = document.getElementById('currentTime');
        if (currentTimeElement) {
            currentTimeElement.textContent = now.toLocaleDateString('en-US', options);
        }
    }

    setDefaultDate() {
        const today = new Date().toISOString().split('T')[0];
        const dateInput = document.getElementById('date');
        if (dateInput) {
            dateInput.value = today;
        }
    }

    populateCategories(selectedType = '') {
        const typeSelect = document.getElementById('type');
        const categorySelect = document.getElementById('category');
        
        if (!categorySelect) return;
        
        const type = selectedType || (typeSelect ? typeSelect.value : '');

        categorySelect.innerHTML = '<option value="">Select category</option>';

        if (type && this.categories[type]) {
            this.categories[type].forEach(category => {
                const option = document.createElement('option');
                option.value = category.value;
                option.textContent = category.label;
                categorySelect.appendChild(option);
            });
        }
    }

    populateFilterCategories() {
        const filterCategorySelect = document.getElementById('filterCategory');
        if (!filterCategorySelect) return;
        
        filterCategorySelect.innerHTML = '<option value="">All Categories</option>';

        // Add all categories from both income and expense
        const allCategories = [...this.categories.income, ...this.categories.expense];
        allCategories.forEach(category => {
            const option = document.createElement('option');
            option.value = category.value;
            option.textContent = category.label;
            filterCategorySelect.appendChild(option);
        });
    }

    addTransaction() {
        const description = document.getElementById('description')?.value?.trim();
        const amountInput = document.getElementById('amount')?.value;
        const type = document.getElementById('type')?.value;
        const category = document.getElementById('category')?.value;
        const date = document.getElementById('date')?.value;

        // Validation
        if (!description) {
            this.showToast('Please enter a description', 'error');
            return;
        }
        
        if (!amountInput || isNaN(parseFloat(amountInput))) {
            this.showToast('Please enter a valid amount', 'error');
            return;
        }
        
        if (!type) {
            this.showToast('Please select a transaction type', 'error');
            return;
        }
        
        if (!category) {
            this.showToast('Please select a category', 'error');
            return;
        }
        
        if (!date) {
            this.showToast('Please select a date', 'error');
            return;
        }

        const amount = parseFloat(amountInput);

        const transaction = {
            id: Date.now().toString(),
            description,
            amount: type === 'expense' ? -Math.abs(amount) : Math.abs(amount),
            type,
            category,
            date,
            timestamp: new Date().toISOString()
        };

        this.transactions.unshift(transaction);
        this.applyFilters();
        this.updateSummary();
        this.updateCharts();
        
        // Reset form
        const form = document.getElementById('transactionForm');
        if (form) {
            form.reset();
        }
        this.setDefaultDate();
        this.populateCategories();
        
        this.showToast('Transaction added successfully!', 'success');
    }

    deleteTransaction(id) {
        this.deleteTransactionId = id;
        this.showConfirmModal();
    }

    confirmDelete() {
        if (this.deleteTransactionId) {
            this.transactions = this.transactions.filter(t => t.id !== this.deleteTransactionId);
            this.applyFilters();
            this.updateSummary();
            this.updateCharts();
            this.hideConfirmModal();
            this.showToast('Transaction deleted successfully!', 'success');
            this.deleteTransactionId = null;
        }
    }

    applyFilters() {
        const typeFilter = document.getElementById('filterType')?.value || '';
        const categoryFilter = document.getElementById('filterCategory')?.value || '';

        this.filteredTransactions = this.transactions.filter(transaction => {
            const typeMatch = !typeFilter || transaction.type === typeFilter;
            const categoryMatch = !categoryFilter || transaction.category === categoryFilter;
            return typeMatch && categoryMatch;
        });

        this.renderTransactions();
    }

    renderTransactions() {
        const transactionList = document.getElementById('transactionList');
        if (!transactionList) return;
        
        if (this.filteredTransactions.length === 0) {
            transactionList.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-receipt"></i>
                    <p>No transactions found</p>
                </div>
            `;
            return;
        }

        transactionList.innerHTML = this.filteredTransactions.map(transaction => {
            const categoryLabel = this.getCategoryLabel(transaction.category, transaction.type);
            const formattedDate = new Date(transaction.date).toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                year: 'numeric'
            });

            return `
                <div class="transaction-item">
                    <div class="transaction-info">
                        <div class="transaction-icon ${transaction.type}-icon">
                            <i class="fas fa-${transaction.type === 'income' ? 'arrow-up' : 'arrow-down'}"></i>
                        </div>
                        <div class="transaction-details">
                            <p class="transaction-description">${transaction.description}</p>
                            <p class="transaction-category">${categoryLabel}</p>
                        </div>
                        <div class="transaction-amount ${transaction.type}">
                            ${transaction.amount > 0 ? '+' : ''}$${Math.abs(transaction.amount).toFixed(2)}
                        </div>
                        <div class="transaction-date">
                            ${formattedDate}
                        </div>
                    </div>
                    <div class="transaction-actions">
                        <button class="btn-delete" onclick="window.expenseTracker.deleteTransaction('${transaction.id}')" title="Delete transaction">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </div>
            `;
        }).join('');
    }

    getCategoryLabel(value, type) {
        const categories = this.categories[type] || [];
        const category = categories.find(cat => cat.value === value);
        return category ? category.label : value;
    }

    updateSummary() {
        const totalIncome = this.transactions
            .filter(t => t.type === 'income')
            .reduce((sum, t) => sum + Math.abs(t.amount), 0);

        const totalExpenses = this.transactions
            .filter(t => t.type === 'expense')
            .reduce((sum, t) => sum + Math.abs(t.amount), 0);

        const totalBalance = totalIncome - totalExpenses;

        const balanceElement = document.getElementById('totalBalance');
        const incomeElement = document.getElementById('totalIncome');
        const expensesElement = document.getElementById('totalExpenses');

        if (balanceElement) balanceElement.textContent = `$${totalBalance.toFixed(2)}`;
        if (incomeElement) incomeElement.textContent = `$${totalIncome.toFixed(2)}`;
        if (expensesElement) expensesElement.textContent = `$${totalExpenses.toFixed(2)}`;
    }

    initCharts() {
        this.initExpensePieChart();
        this.initTrendLineChart();
    }

    updateCharts() {
        this.updateExpensePieChart();
        this.updateTrendLineChart();
    }

    initExpensePieChart() {
        const canvas = document.getElementById('expensePieChart');
        if (!canvas) return;
        
        const ctx = canvas.getContext('2d');
        
        this.expensePieChart = new Chart(ctx, {
            type: 'pie',
            data: {
                labels: [],
                datasets: [{
                    data: [],
                    backgroundColor: this.chartColors,
                    borderWidth: 2,
                    borderColor: '#ffffff'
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
                            usePointStyle: true
                        }
                    },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                const label = context.label || '';
                                const value = context.parsed;
                                const total = context.dataset.data.reduce((a, b) => a + b, 0);
                                const percentage = ((value / total) * 100).toFixed(1);
                                return `${label}: $${value.toFixed(2)} (${percentage}%)`;
                            }
                        }
                    }
                }
            }
        });

        this.updateExpensePieChart();
    }

    updateExpensePieChart() {
        if (!this.expensePieChart) return;
        
        const expenses = this.transactions.filter(t => t.type === 'expense');
        const categoryTotals = {};

        expenses.forEach(transaction => {
            const category = this.getCategoryLabel(transaction.category, transaction.type);
            categoryTotals[category] = (categoryTotals[category] || 0) + Math.abs(transaction.amount);
        });

        const labels = Object.keys(categoryTotals);
        const data = Object.values(categoryTotals);

        this.expensePieChart.data.labels = labels;
        this.expensePieChart.data.datasets[0].data = data;
        this.expensePieChart.update();
    }

    initTrendLineChart() {
        const canvas = document.getElementById('trendLineChart');
        if (!canvas) return;
        
        const ctx = canvas.getContext('2d');
        
        this.trendLineChart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: [],
                datasets: [
                    {
                        label: 'Income',
                        data: [],
                        borderColor: '#22c55e',
                        backgroundColor: 'rgba(34, 197, 94, 0.1)',
                        tension: 0.4,
                        fill: false
                    },
                    {
                        label: 'Expenses',
                        data: [],
                        borderColor: '#ef4444',
                        backgroundColor: 'rgba(239, 68, 68, 0.1)',
                        tension: 0.4,
                        fill: false
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'top'
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            callback: function(value) {
                                return '$' + value.toFixed(0);
                            }
                        }
                    }
                }
            }
        });

        this.updateTrendLineChart();
    }

    updateTrendLineChart() {
        if (!this.trendLineChart) return;
        
        const last7Days = [];
        const today = new Date();
        
        for (let i = 6; i >= 0; i--) {
            const date = new Date(today);
            date.setDate(today.getDate() - i);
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

        const labels = last7Days.map(date => {
            return new Date(date).toLocaleDateString('en-US', { 
                month: 'short', 
                day: 'numeric' 
            });
        });

        this.trendLineChart.data.labels = labels;
        this.trendLineChart.data.datasets[0].data = incomeData;
        this.trendLineChart.data.datasets[1].data = expenseData;
        this.trendLineChart.update();
    }

    showToast(message, type = 'info') {
        const toast = document.getElementById('toast');
        const toastMessage = document.getElementById('toastMessage');
        
        if (toast && toastMessage) {
            toastMessage.textContent = message;
            toast.className = `toast ${type} show`;
            
            setTimeout(() => {
                toast.classList.remove('show');
            }, 3000);
        }
    }

    showConfirmModal() {
        const modal = document.getElementById('confirmModal');
        if (modal) {
            modal.classList.remove('hidden');
        }
    }

    hideConfirmModal() {
        const modal = document.getElementById('confirmModal');
        if (modal) {
            modal.classList.add('hidden');
        }
        this.deleteTransactionId = null;
    }
}

// Global functions for event handlers
function hideToast() {
    const toast = document.getElementById('toast');
    if (toast) {
        toast.classList.remove('show');
    }
}

function hideConfirmModal() {
    if (window.expenseTracker) {
        window.expenseTracker.hideConfirmModal();
    }
}

// Initialize the application
document.addEventListener('DOMContentLoaded', () => {
    window.expenseTracker = new ExpenseTracker();
});