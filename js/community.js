document.addEventListener('DOMContentLoaded', async() => {
    loadLeaderboard();
});

async function loadLeaderboard() {
    try {
        const { data, error } = await supabase
            .from('leaderboard')
            .select('*')
            .limit(50);

        if (error) throw error;

        if (data && data.length > 0) {
            displayLeaderboard(data);
        }
    } catch (error) {
        console.error('Error loading leaderboard:', error);
    }
}

function displayLeaderboard(data) {
    const leaderboardList = document.getElementById('leaderboardList');
    if (!leaderboardList) return;

    leaderboardList.innerHTML = '';

    data.forEach((user, index) => {
        const item = document.createElement('li');
        item.className = 'leaderboard-item';

        if (currentUser && user.id === currentUser.id) {
            item.style.borderColor = 'var(--primary)';
            item.style.background = 'rgba(16, 185, 129, 0.1)';
        }

        item.innerHTML = `
            <span class="leaderboard-rank">${index + 1}</span>
            <span>${user.name}${currentUser && user.id === currentUser.id ? ' (You)' : ''}</span>
            <span class="leaderboard-score">${user.avg_daily_co2 ? user.avg_daily_co2.toFixed(1) : '0.0'} kg/day</span>
        `;

        leaderboardList.appendChild(item);
    });
}