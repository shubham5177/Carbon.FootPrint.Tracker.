function openMobileMenu() {
    document.getElementById('mobileNav').classList.add('active');
    document.getElementById('mobileOverlay').classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeMobileMenu() {
    document.getElementById('mobileNav').classList.remove('active');
    document.getElementById('mobileOverlay').classList.remove('active');
    document.body.style.overflow = 'auto';
}

function calculateEmissions(data) {
    let total = 0;


    if (data.transport === 'flight') {
        total += emissionRates.transport[data.transport] * data.distance;
    } else {
        total += (emissionRates.transport[data.transport] * data.distance) / 10;
    }


    total += emissionRates.energy[data.energy];


    total += emissionRates.diet[data.diet];


    total += emissionRates.shopping[data.shopping];

    return total;
}



function applyTheme(theme) {
    if (theme === 'light') {
        document.body.classList.add('light-mode');
    } else {
        document.body.classList.remove('light-mode');
    }
    userData.settings = userData.settings || {};
    userData.settings.theme = theme;
}

function selectTheme(theme) {
    const darkTheme = document.getElementById('darkTheme');
    const lightTheme = document.getElementById('lightTheme');

    if (darkTheme && lightTheme) {
        darkTheme.classList.remove('active');
        lightTheme.classList.remove('active');

        if (theme === 'dark') {
            darkTheme.classList.add('active');
        } else {
            lightTheme.classList.add('active');
        }
    }

    applyTheme(theme);


    if (isLoggedIn && currentUser) {
        saveUserProfile({ theme: theme });
    }

    showToast('Theme updated!');
}



function showToast(message, type = 'success') {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    document.body.appendChild(toast);

    setTimeout(() => {
        toast.remove();
    }, 4000);
}



function applyUserSettings(settings) {

    const settingsMap = {
        'emailNotif': 'email_notifications',
        'dailyReminder': 'daily_reminders',
        'achievementAlert': 'achievement_alerts',
        'weeklyReport': 'weekly_reports',
        'communityUpdate': 'community_updates',
        'compactMode': 'compact_mode',
        'animations': 'animations'
    };

    Object.keys(settingsMap).forEach(id => {
        const element = document.getElementById(id);
        if (element) {
            element.checked = settings[settingsMap[id]] !== false;
        }
    });
}

function saveNotificationSettings() {
    const settings = {
        email_notifications: document.getElementById('emailNotif').checked,
        daily_reminders: document.getElementById('dailyReminder').checked,
        achievement_alerts: document.getElementById('achievementAlert').checked,
        weekly_reports: document.getElementById('weeklyReport').checked,
        community_updates: document.getElementById('communityUpdate').checked,
        compact_mode: document.getElementById('compactMode').checked,
        animations: document.getElementById('animations').checked
    };

    if (isLoggedIn && currentUser) {

        supabase
            .from('user_settings')
            .upsert({
                user_id: currentUser.id,
                ...settings,
                updated_at: new Date().toISOString()
            })
            .then(() => {
                userData.settings = settings;
                showToast('Notification preferences saved!');
            })
            .catch(error => {
                showToast('Error saving settings: ' + error.message, 'error');
            });
    } else {
        showToast('Please login to save settings', 'warning');
    }
}



function exportData() {
    const dataStr = JSON.stringify(userData, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `ecotrack-data-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    showToast('Data exported successfully!');
}



function confirmDeleteAccount() {
    const modal = document.getElementById('deleteModal');
    if (modal) {
        modal.classList.add('active');
    }
}

function closeDeleteModal() {
    const modal = document.getElementById('deleteModal');
    if (modal) {
        modal.classList.remove('active');
        const confirmText = document.getElementById('deleteConfirmText');
        if (confirmText) {
            confirmText.value = '';
        }
    }
}

function deleteAccount() {
    const confirmText = document.getElementById('deleteConfirmText');

    if (confirmText && confirmText.value === 'DELETE') {
        closeDeleteModal();

        if (isLoggedIn && currentUser) {

            Promise.all([

                supabase.from('emissions').delete().eq('user_id', currentUser.id),

                supabase.from('user_settings').delete().eq('user_id', currentUser.id),

                supabase.from('profiles').delete().eq('id', currentUser.id)
            ]).then(() => {
                return supabase.auth.signOut();
            }).then(() => {
                showToast('Account deleted successfully');
                setTimeout(() => {
                    window.location.href = 'index.html';
                }, 2000);
            }).catch(error => {
                showToast('Error deleting account: ' + error.message, 'error');
                console.error(error);
            });
        }
    } else {
        showToast('Please type DELETE to confirm', 'warning');
    }
}


function formatDate(date) {
    return new Date(date).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
}


function daysAgo(date) {
    const now = new Date();
    const past = new Date(date);
    const diffTime = Math.abs(now - past);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
}

function getGreeting() {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
}