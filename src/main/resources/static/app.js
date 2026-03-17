// ========================
// API Base URL
// ========================
const API = {
    users: '/users',
    expenses: '/expenses'
};

// ========================
// State
// ========================
let users = [];
let expenses = [];

// ========================
// Initialize App
// ========================
document.addEventListener('DOMContentLoaded', () => {
    // Set today's date as default
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('expenseDate').value = today;

    // Load data
    loadUsers();
    loadExpenses();
});

// ========================
// Tab Navigation
// ========================
function switchTab(tab) {
    // Update nav tabs
    document.querySelectorAll('.nav-tab').forEach(t => t.classList.remove('active'));
    document.getElementById(`tab-${tab}`).classList.add('active');

    // Update content
    document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
    document.getElementById(`content-${tab}`).classList.add('active');
}

// ========================
// Toast Notifications
// ========================
function showToast(message, type = 'success') {
    const container = document.getElementById('toastContainer');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `
        <span>${type === 'success' ? '✅' : '❌'}</span>
        <span>${message}</span>
    `;
    container.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
}

// ========================
// USER OPERATIONS
// ========================

async function loadUsers() {
    try {
        const response = await fetch(API.users);
        if (!response.ok) throw new Error('Failed to load users');
        users = await response.json();
        renderUsersTable();
        populateUserDropdowns();
        updateDashboard();
    } catch (error) {
        console.error('Error loading users:', error);
    }
}

function renderUsersTable() {
    const tbody = document.getElementById('usersTableBody');
    if (users.length === 0) {
        tbody.innerHTML = `
            <tr><td colspan="3">
                <div class="empty-state">
                    <div class="icon">👤</div>
                    <p>No users registered yet.</p>
                </div>
            </td></tr>`;
        return;
    }
    tbody.innerHTML = users.map(user => `
        <tr>
            <td><strong>#${user.id}</strong></td>
            <td>
                <div class="user-badge">
                    <div class="user-avatar">${getInitials(user.name)}</div>
                    <span>${user.name}</span>
                </div>
            </td>
            <td style="color: var(--text-secondary)">${user.email}</td>
        </tr>
    `).join('');
}

function populateUserDropdowns() {
    const options = users.map(u => `<option value="${u.id}">${u.name}</option>`).join('');
    const defaultOpt = '<option value="">Select a user</option>';

    document.getElementById('expenseUser').innerHTML = defaultOpt + options;
    document.getElementById('modalExpenseUser').innerHTML = defaultOpt + options;

    // Also populate filter dropdown
    const filterOpt = '<option value="">All Users</option>';
    document.getElementById('filterUser').innerHTML = filterOpt + options;
}

async function handleCreateUser(event) {
    event.preventDefault();
    const btn = document.getElementById('userSubmitBtn');
    btn.innerHTML = '<span class="spinner"></span> Creating...';
    btn.disabled = true;

    const data = {
        name: document.getElementById('userName').value.trim(),
        email: document.getElementById('userEmail').value.trim(),
        password: document.getElementById('userPassword').value
    };

    try {
        const response = await fetch(API.users, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message || 'Failed to create user');
        }

        showToast('User registered successfully!');
        document.getElementById('userForm').reset();
        await loadUsers();
    } catch (error) {
        showToast(error.message, 'error');
    } finally {
        btn.innerHTML = '✨ Register User';
        btn.disabled = false;
    }
}

// ========================
// EXPENSE OPERATIONS
// ========================

async function loadExpenses() {
    try {
        const response = await fetch(API.expenses);
        if (!response.ok) throw new Error('Failed to load expenses');
        expenses = await response.json();
        renderExpensesTable();
        renderDashboardExpenses();
        updateDashboard();
    } catch (error) {
        console.error('Error loading expenses:', error);
    }
}

function renderExpensesTable() {
    const tbody = document.getElementById('expensesTableBody');
    if (expenses.length === 0) {
        tbody.innerHTML = `
            <tr><td colspan="6">
                <div class="empty-state">
                    <div class="icon">💸</div>
                    <p>No expenses added yet.</p>
                </div>
            </td></tr>`;
        return;
    }
    tbody.innerHTML = expenses.map(exp => `
        <tr>
            <td>
                <div class="user-badge">
                    <div class="user-avatar">${getInitials(exp.userName || 'U')}</div>
                    <span>${exp.userName || 'Unknown'}</span>
                </div>
            </td>
            <td><span class="category-badge ${getCategoryClass(exp.category)}">${getCategoryIcon(exp.category)} ${exp.category}</span></td>
            <td style="color: var(--text-secondary)">${exp.description || '—'}</td>
            <td style="color: var(--text-secondary)">${formatDate(exp.date)}</td>
            <td><span class="amount">₹${formatAmount(exp.amount)}</span></td>
            <td>
                <div class="actions-cell">
                    <button class="btn btn-sm btn-edit" onclick="openEditModal(${exp.id})">✏️ Edit</button>
                    <button class="btn btn-sm btn-delete" onclick="deleteExpense(${exp.id})">🗑️</button>
                </div>
            </td>
        </tr>
    `).join('');
}

function renderDashboardExpenses() {
    const tbody = document.getElementById('dashboardExpensesBody');
    const recent = expenses.slice(0, 10);
    if (recent.length === 0) {
        tbody.innerHTML = `
            <tr><td colspan="5">
                <div class="empty-state">
                    <div class="icon">📭</div>
                    <p>No expenses yet. Add your first expense!</p>
                </div>
            </td></tr>`;
        return;
    }
    tbody.innerHTML = recent.map(exp => `
        <tr>
            <td>
                <div class="user-badge">
                    <div class="user-avatar">${getInitials(exp.userName || 'U')}</div>
                    <span>${exp.userName || 'Unknown'}</span>
                </div>
            </td>
            <td><span class="category-badge ${getCategoryClass(exp.category)}">${getCategoryIcon(exp.category)} ${exp.category}</span></td>
            <td style="color: var(--text-secondary)">${exp.description || '—'}</td>
            <td style="color: var(--text-secondary)">${formatDate(exp.date)}</td>
            <td><span class="amount">₹${formatAmount(exp.amount)}</span></td>
        </tr>
    `).join('');
}

async function handleExpenseSubmit(event) {
    event.preventDefault();
    const btn = document.getElementById('expenseSubmitBtn');
    btn.innerHTML = '<span class="spinner"></span> Saving...';
    btn.disabled = true;

    const data = {
        userId: parseInt(document.getElementById('expenseUser').value),
        amount: parseFloat(document.getElementById('expenseAmount').value),
        category: document.getElementById('expenseCategory').value,
        description: document.getElementById('expenseDescription').value.trim(),
        date: document.getElementById('expenseDate').value
    };

    try {
        const response = await fetch(API.expenses, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message || 'Failed to add expense');
        }

        showToast('Expense added successfully!');
        document.getElementById('expenseForm').reset();
        document.getElementById('expenseDate').value = new Date().toISOString().split('T')[0];
        await loadExpenses();
    } catch (error) {
        showToast(error.message, 'error');
    } finally {
        btn.innerHTML = '💸 Add Expense';
        btn.disabled = false;
    }
}

// ========================
// Edit Modal
// ========================

function openEditModal(id) {
    const expense = expenses.find(e => e.id === id);
    if (!expense) return;

    document.getElementById('modalExpenseId').value = expense.id;
    document.getElementById('modalExpenseUser').value = expense.userId;
    document.getElementById('modalExpenseAmount').value = expense.amount;
    document.getElementById('modalExpenseCategory').value = expense.category;
    document.getElementById('modalExpenseDescription').value = expense.description || '';
    document.getElementById('modalExpenseDate').value = expense.date;

    document.getElementById('editModal').classList.add('active');
}

function closeEditModal() {
    document.getElementById('editModal').classList.remove('active');
}

async function handleEditExpense(event) {
    event.preventDefault();
    const id = document.getElementById('modalExpenseId').value;

    const data = {
        userId: parseInt(document.getElementById('modalExpenseUser').value),
        amount: parseFloat(document.getElementById('modalExpenseAmount').value),
        category: document.getElementById('modalExpenseCategory').value,
        description: document.getElementById('modalExpenseDescription').value.trim(),
        date: document.getElementById('modalExpenseDate').value
    };

    try {
        const response = await fetch(`${API.expenses}/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message || 'Failed to update expense');
        }

        showToast('Expense updated successfully!');
        closeEditModal();
        await loadExpenses();
    } catch (error) {
        showToast(error.message, 'error');
    }
}

// ========================
// Delete Expense (Custom Confirm Modal)
// ========================

let pendingDeleteId = null;

function deleteExpense(id) {
    pendingDeleteId = id;
    document.getElementById('deleteModal').classList.add('active');
}

function closeDeleteModal() {
    pendingDeleteId = null;
    document.getElementById('deleteModal').classList.remove('active');
}

async function confirmDeleteExpense() {
    if (!pendingDeleteId) return;
    const id = pendingDeleteId;
    closeDeleteModal();

    try {
        const response = await fetch(`${API.expenses}/${id}`, {
            method: 'DELETE'
        });

        if (!response.ok) throw new Error('Failed to delete expense');

        showToast('Expense deleted successfully!');
        await loadExpenses();
    } catch (error) {
        showToast(error.message, 'error');
    }
}

// ========================
// Dashboard Updates
// ========================

function updateDashboard() {
    const total = expenses.reduce((sum, e) => sum + e.amount, 0);
    const categories = new Set(expenses.map(e => e.category));

    document.getElementById('totalExpenses').textContent = `₹${formatAmount(total)}`;
    document.getElementById('totalTransactions').textContent = expenses.length;
    document.getElementById('totalUsers').textContent = users.length;
    document.getElementById('totalCategories').textContent = categories.size;

    // Update charts
    renderCategoryChart();
    renderMonthlyChart();
}

// ========================
// Utility Functions
// ========================

function getInitials(name) {
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
}

function formatAmount(amount) {
    return Number(amount).toLocaleString('en-IN', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });
}

function formatDate(dateStr) {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric'
    });
}

function getCategoryClass(category) {
    const map = {
        'Food': 'food',
        'Transport': 'transport',
        'Shopping': 'shopping',
        'Bills': 'bills',
        'Entertainment': 'entertainment',
        'Health': 'health'
    };
    return map[category] || 'other';
}

function getCategoryIcon(category) {
    const map = {
        'Food': '🍔',
        'Transport': '🚗',
        'Shopping': '🛍️',
        'Bills': '📃',
        'Entertainment': '🎬',
        'Health': '🏥'
    };
    return map[category] || '📦';
}

// Close modal on overlay click
document.getElementById('editModal').addEventListener('click', (e) => {
    if (e.target === e.currentTarget) closeEditModal();
});

// Close modal with Escape key
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        closeEditModal();
        closeDeleteModal();
    }
});

// ========================
// Charts
// ========================

let pieChart = null;
let barChart = null;

const chartColors = {
    'Food': '#dc2626',
    'Transport': '#2563eb',
    'Shopping': '#d97706',
    'Bills': '#b45309',
    'Entertainment': '#7c3aed',
    'Health': '#059669',
    'Other': '#64748b'
};

function renderCategoryChart() {
    const canvas = document.getElementById('categoryPieChart');
    const emptyMsg = document.getElementById('pieChartEmpty');

    if (expenses.length === 0) {
        canvas.style.display = 'none';
        emptyMsg.style.display = 'block';
        if (pieChart) { pieChart.destroy(); pieChart = null; }
        return;
    }
    canvas.style.display = 'block';
    emptyMsg.style.display = 'none';

    // Group by category
    const categoryTotals = {};
    expenses.forEach(e => {
        categoryTotals[e.category] = (categoryTotals[e.category] || 0) + e.amount;
    });

    const labels = Object.keys(categoryTotals);
    const data = Object.values(categoryTotals);
    const colors = labels.map(l => chartColors[l] || '#a0a0b8');

    if (pieChart) pieChart.destroy();
    pieChart = new Chart(canvas, {
        type: 'doughnut',
        data: {
            labels: labels,
            datasets: [{
                data: data,
                backgroundColor: colors,
                borderColor: '#fff',
                borderWidth: 2,
                hoverOffset: 8
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        color: '#64748b',
                        font: { family: 'Inter', size: 12 },
                        padding: 16,
                        usePointStyle: true,
                        pointStyleWidth: 10
                    }
                },
                tooltip: {
                    backgroundColor: 'rgba(255,255,255,0.96)',
                    titleColor: '#1e293b',
                    bodyColor: '#64748b',
                    borderColor: '#e2e8f0',
                    borderWidth: 1,
                    cornerRadius: 8,
                    padding: 12,
                    titleFont: { family: 'Inter', weight: '600' },
                    bodyFont: { family: 'Inter' },
                    callbacks: {
                        label: (ctx) => ` ₹${formatAmount(ctx.parsed)}`
                    }
                }
            }
        }
    });
}

function renderMonthlyChart() {
    const canvas = document.getElementById('monthlyBarChart');
    const emptyMsg = document.getElementById('barChartEmpty');

    if (expenses.length === 0) {
        canvas.style.display = 'none';
        emptyMsg.style.display = 'block';
        if (barChart) { barChart.destroy(); barChart = null; }
        return;
    }
    canvas.style.display = 'block';
    emptyMsg.style.display = 'none';

    // Group by month
    const monthlyTotals = {};
    expenses.forEach(e => {
        const monthKey = e.date.substring(0, 7); // YYYY-MM
        monthlyTotals[monthKey] = (monthlyTotals[monthKey] || 0) + e.amount;
    });

    const sortedMonths = Object.keys(monthlyTotals).sort();
    const labels = sortedMonths.map(m => {
        const [y, mo] = m.split('-');
        const date = new Date(y, mo - 1);
        return date.toLocaleDateString('en-IN', { month: 'short', year: 'numeric' });
    });
    const data = sortedMonths.map(m => monthlyTotals[m]);

    if (barChart) barChart.destroy();
    barChart = new Chart(canvas, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: 'Spending',
                data: data,
                backgroundColor: 'rgba(13, 148, 136, 0.4)',
                borderColor: '#0d9488',
                borderWidth: 2,
                borderRadius: 8,
                hoverBackgroundColor: 'rgba(13, 148, 136, 0.6)'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false },
                tooltip: {
                    backgroundColor: 'rgba(30,30,60,0.95)',
                    titleColor: '#f0f0f5',
                    bodyColor: '#a0a0b8',
                    borderColor: 'rgba(108,99,255,0.3)',
                    borderWidth: 1,
                    cornerRadius: 8,
                    padding: 12,
                    titleFont: { family: 'Inter', weight: '600' },
                    bodyFont: { family: 'Inter' },
                    callbacks: {
                        label: (ctx) => ` ₹${formatAmount(ctx.parsed.y)}`
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    grid: { color: 'rgba(0,0,0,0.05)' },
                    ticks: {
                        color: '#94a3b8',
                        font: { family: 'Inter', size: 11 },
                        callback: (v) => '₹' + v.toLocaleString('en-IN')
                    }
                },
                x: {
                    grid: { display: false },
                    ticks: {
                        color: '#6c6c8a',
                        font: { family: 'Inter', size: 11 }
                    }
                }
            }
        }
    });
}

// ========================
// Search, Filter & Export
// ========================

function getFilteredExpenses() {
    const search = document.getElementById('searchInput').value.toLowerCase();
    const category = document.getElementById('filterCategory').value;
    const userId = document.getElementById('filterUser').value;
    const dateFrom = document.getElementById('filterDateFrom').value;
    const dateTo = document.getElementById('filterDateTo').value;

    return expenses.filter(e => {
        if (search && !(e.description || '').toLowerCase().includes(search)) return false;
        if (category && e.category !== category) return false;
        if (userId && String(e.userId) !== userId) return false;
        if (dateFrom && e.date < dateFrom) return false;
        if (dateTo && e.date > dateTo) return false;
        return true;
    });
}

function applyFilters() {
    const filtered = getFilteredExpenses();
    renderFilteredExpensesTable(filtered);
}

function renderFilteredExpensesTable(filteredList) {
    const tbody = document.getElementById('expensesTableBody');
    if (filteredList.length === 0) {
        tbody.innerHTML = `
            <tr><td colspan="6">
                <div class="empty-state">
                    <div class="icon">🔍</div>
                    <p>No expenses match your filters.</p>
                </div>
            </td></tr>`;
        return;
    }
    tbody.innerHTML = filteredList.map(exp => `
        <tr>
            <td>
                <div class="user-badge">
                    <div class="user-avatar">${getInitials(exp.userName || 'U')}</div>
                    <span>${exp.userName || 'Unknown'}</span>
                </div>
            </td>
            <td><span class="category-badge ${getCategoryClass(exp.category)}">${getCategoryIcon(exp.category)} ${exp.category}</span></td>
            <td style="color: var(--text-secondary)">${exp.description || '—'}</td>
            <td style="color: var(--text-secondary)">${formatDate(exp.date)}</td>
            <td><span class="amount">₹${formatAmount(exp.amount)}</span></td>
            <td>
                <div class="actions-cell">
                    <button class="btn btn-sm btn-edit" onclick="openEditModal(${exp.id})">✏️ Edit</button>
                    <button class="btn btn-sm btn-delete" onclick="deleteExpense(${exp.id})">🗑️</button>
                </div>
            </td>
        </tr>
    `).join('');
}

function resetFilters() {
    document.getElementById('searchInput').value = '';
    document.getElementById('filterCategory').value = '';
    document.getElementById('filterUser').value = '';
    document.getElementById('filterDateFrom').value = '';
    document.getElementById('filterDateTo').value = '';
    renderExpensesTable();
}

function exportToCSV() {
    const filtered = getFilteredExpenses();
    if (filtered.length === 0) {
        showToast('No expenses to export!', 'error');
        return;
    }

    const headers = ['ID', 'User', 'Category', 'Description', 'Date', 'Amount'];
    const rows = filtered.map(e => [
        e.id,
        '"' + (e.userName || 'Unknown').replace(/"/g, '""') + '"',
        e.category,
        '"' + (e.description || '').replace(/"/g, '""') + '"',
        e.date,
        e.amount
    ]);

    const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);

    const a = document.createElement('a');
    a.href = url;
    a.download = `expenses_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);

    showToast(`Exported ${filtered.length} expense(s) to CSV!`);
}
