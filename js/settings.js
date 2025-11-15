document.addEventListener('DOMContentLoaded', () => {
    loadProfileData();
});

// Load profile data
function loadProfileData() {
    if (userData.name) {
        document.getElementById('profileName').value = userData.name;
    }
    if (userData.email) {
        document.getElementById('profileEmail').value = userData.email;
    }
    if (userData.location) {
        document.getElementById('profileLocation').value = userData.location;
    }
    if (userData.bio) {
        document.getElementById('profileBio').value = userData.bio;
    }

    // Apply user settings
    if (userData.settings) {
        applyUserSettings(userData.settings);
    }
}

// Show settings tab
function showSettingsTab(tabName) {
    // Update tabs
    document.querySelectorAll('.settings-tab').forEach(tab => {
        tab.classList.remove('active');
    });
    event.target.closest('.settings-tab').classList.add('active');

    // Update sections
    document.querySelectorAll('.settings-section').forEach(section => {
        section.style.display = 'none';
    });
    document.getElementById(tabName).style.display = 'block';
}

// Update profile
function updateProfile(event) {
    event.preventDefault();

    if (!isLoggedIn) {
        showToast('Please login to update profile', 'warning');
        return;
    }

    const name = document.getElementById('profileName').value;
    const email = document.getElementById('profileEmail').value;
    const location = document.getElementById('profileLocation').value;
    const bio = document.getElementById('profileBio').value;
    const shareProfile = document.getElementById('shareProfile').checked;

    const profileData = {
        name: name,
        email: email,
        location: location,
        bio: bio,
        share_profile: shareProfile
    };

    // Save to Supabase
    saveUserProfile(profileData).then(() => {
        userData.name = name;
        userData.email = email;
        userData.location = location;
        userData.bio = bio;

        const userInitial = document.getElementById('userInitial');
        if (userInitial) {
            userInitial.textContent = name.charAt(0).toUpperCase();
        }

        showToast('Profile updated successfully!');
    }).catch(error => {
        showToast('Error updating profile: ' + error.message, 'error');
        console.error(error);
    });
}