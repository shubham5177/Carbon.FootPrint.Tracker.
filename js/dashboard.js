let categoryChart = null;
let trendChart = null;

document.addEventListener('DOMContentLoaded', async() => {
    setTimeout(async() => {
        if (!isLoggedIn || !currentUser) {
            showToast('Please login to view dashboard', 'warning');
            setTimeout(() => {
                window.location.href = 'login.html';
            }, 2000);
            return;
        }

        let attempts = 0;
        const maxAttempts = 50;

        const waitForData = setInterval(() => {
            attempts++;

            if ((currentUser && userData.name) || attempts >= maxAttempts) {
                clearInterval(waitForData);
                updateDashboard();
                loadBadges();
            }
        }, 100);
    }, 500);
});

function updateDashboard() {
    if (!userData || !userData.emissions || userData.emissions.length === 0) {
        document.getElementById('dailyScore').textContent = '0.0';
        document.getElementById('weeklyScore').textContent = '0.0';
        document.getElementById('monthlyScore').textContent = '0';

        document.getElementById('dailyProgress').style.width = '0%';
        document.getElementById('weeklyProgress').style.width = '0%';
        document.getElementById('monthlyProgress').style.width = '0%';
    } else {
        const today = userData.emissions.length > 0 ? parseFloat(userData.emissions[0].co2) : 0;
        const recentEmissions = userData.emissions.slice(0, 7);
        const weekAvg = recentEmissions.length > 0 ?
            recentEmissions.reduce((sum, e) => sum + parseFloat(e.co2), 0) / recentEmissions.length :
            0;
        const monthEmissions = userData.emissions.slice(0, 30);
        const monthTotal = monthEmissions.reduce((sum, e) => sum + parseFloat(e.co2), 0);

        document.getElementById('dailyScore').textContent = today.toFixed(1);
        document.getElementById('weeklyScore').textContent = weekAvg.toFixed(1);
        document.getElementById('monthlyScore').textContent = monthTotal.toFixed(0);

        document.getElementById('dailyProgress').style.width = `${Math.min(100, (today / 28.5) * 100)}%`;
        document.getElementById('weeklyProgress').style.width = `${Math.min(100, (weekAvg / 28.5) * 100)}%`;
        document.getElementById('monthlyProgress').style.width = `${Math.min(100, (monthTotal / 855) * 100)}%`;
    }

    setTimeout(() => {
        createCharts();
    }, 100);
}

function createCharts() {
    if (typeof Chart === 'undefined') {
        console.error('Chart.js not loaded. Please include Chart.js library.');
        return;
    }

    createCategoryChart();
    createTrendChart();
}

function createCategoryChart() {
    const ctx = document.getElementById('categoryChart');
    if (!ctx) {
        console.error('Category chart canvas not found');
        return;
    }

    if (categoryChart) {
        categoryChart.destroy();
        categoryChart = null;
    }

    let categoryData = [0, 0, 0, 0];

    if (userData && userData.emissions && userData.emissions.length > 0) {
        const recentEmissions = userData.emissions.slice(0, 7);
        recentEmissions.forEach(emission => {
            const total = parseFloat(emission.co2);
            categoryData[0] += total * 0.35;
            categoryData[1] += total * 0.25;
            categoryData[2] += total * 0.30;
            categoryData[3] += total * 0.10;
        });
    }

    const hasData = categoryData.some(d => d > 0);
    if (!hasData) {
        categoryData = [1, 1, 1, 1];
    }

    try {
        categoryChart = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: ['Transport', 'Energy', 'Food', 'Shopping'],
                datasets: [{
                    data: categoryData,
                    backgroundColor: [
                        'rgba(16, 185, 129, 0.8)',
                        'rgba(59, 130, 246, 0.8)',
                        'rgba(139, 92, 246, 0.8)',
                        'rgba(245, 158, 11, 0.8)'
                    ],
                    borderWidth: 2,
                    borderColor: 'rgba(0, 0, 0, 0.1)'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: {
                            color: '#f1f5f9',
                            padding: 15,
                            font: {
                                size: 12
                            }
                        }
                    },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                let label = context.label || '';
                                if (label) {
                                    label += ': ';
                                }
                                const value = hasData ? context.parsed.toFixed(2) : '0.00';
                                label += value + ' kg CO₂';
                                return label;
                            }
                        }
                    }
                }
            }
        });
    } catch (error) {
        console.error('Error creating category chart:', error);
    }
}

function createTrendChart() {
    const ctx = document.getElementById('trendChart');
    if (!ctx) {
        console.error('Trend chart canvas not found');
        return;
    }

    if (trendChart) {
        trendChart.destroy();
        trendChart = null;
    }

    const labels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    let data = [0, 0, 0, 0, 0, 0, 0];

    if (userData && userData.emissions && userData.emissions.length > 0) {
        const last7Days = userData.emissions.slice(0, 7).reverse();
        data = last7Days.map(e => parseFloat(e.co2) || 0);

        while (data.length < 7) {
            data.unshift(0);
        }

        if (data.length > 7) {
            data = data.slice(-7);
        }
    }

    try {
        trendChart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Daily CO₂ (kg)',
                    data: data,
                    borderColor: 'rgba(16, 185, 129, 1)',
                    backgroundColor: 'rgba(16, 185, 129, 0.1)',
                    tension: 0.4,
                    fill: true,
                    pointBackgroundColor: 'rgba(16, 185, 129, 1)',
                    pointBorderColor: '#fff',
                    pointBorderWidth: 2,
                    pointRadius: 4,
                    pointHoverRadius: 6
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        labels: {
                            color: '#f1f5f9',
                            font: {
                                size: 12
                            }
                        }
                    },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                return 'CO₂: ' + context.parsed.y.toFixed(2) + ' kg';
                            }
                        }
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            color: '#94a3b8',
                            callback: function(value) {
                                return value + ' kg';
                            }
                        },
                        grid: {
                            color: 'rgba(148, 163, 184, 0.1)'
                        }
                    },
                    x: {
                        ticks: {
                            color: '#94a3b8'
                        },
                        grid: {
                            color: 'rgba(148, 163, 184, 0.1)'
                        }
                    }
                }
            }
        });
    } catch (error) {
        console.error('Error creating trend chart:', error);
    }
}

function loadBadges() {
    const badgesGrid = document.getElementById('badgesGrid');
    if (!badgesGrid) return;

    badgesGrid.innerHTML = '';

    if (typeof badgeDefinitions === 'undefined') {
        console.error('badgeDefinitions not found');
        return;
    }

    Object.keys(badgeDefinitions).forEach(badgeKey => {
        const badge = badgeDefinitions[badgeKey];
        const isUnlocked = userData && userData.badges && userData.badges.includes(badgeKey);

        const badgeElement = document.createElement('div');
        badgeElement.className = `badge ${isUnlocked ? 'unlocked' : ''}`;
        badgeElement.innerHTML = `
            <div class="badge-icon">${badge.icon}</div>
            <div class="badge-name">${badge.name}</div>
        `;
        badgeElement.title = badge.description;

        badgesGrid.appendChild(badgeElement);
    });
}

function refreshDashboard() {
    if (isLoggedIn && currentUser) {
        loadUserData().then(() => {
            updateDashboard();
            loadBadges();
            showToast('Dashboard refreshed!', 'success');
        });
    }
}