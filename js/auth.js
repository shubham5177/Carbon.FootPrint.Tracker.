// ================================================================
// AUTHENTICATION MODULE
// ================================================================

// Initialize app on page load
document.addEventListener('DOMContentLoaded', () => {
    initAuth();
});

// Initialize authentication
async function initAuth() {
    try {
        // Check for existing session
        const { data: { session } } = await supabase.auth.getSession();

        if (session) {
            isLoggedIn = true;
            currentUser = session.user;
            await loadUserData();
            updateNavigation();

            // Update user initial
            if (userData.name) {
                const userInitial = document.getElementById('userInitial');
                if (userInitial) {
                    userInitial.textContent = userData.name.charAt(0).toUpperCase();
                }
            }
        } else {
            // No session - update navigation to show logged out state
            isLoggedIn = false;
            currentUser = null;
        }

        updateNavigation();
    } catch (error) {
        console.error('Auth initialization error:', error);
        isLoggedIn = false;
        currentUser = null;
        updateNavigation();
    }

    // Listen for auth changes
    supabase.auth.onAuthStateChange(async(event, session) => {
        if (event === 'SIGNED_IN') {
            isLoggedIn = true;
            currentUser = session.user;
            await loadUserData();
            updateNavigation();
        } else if (event === 'SIGNED_OUT') {
            isLoggedIn = false;
            currentUser = null;
            userData = {
                emissions: [],
                badges: [],
                totalCO2: 0,
                name: '',
                email: '',
                settings: { theme: 'dark' }
            };
            updateNavigation();
        }
    });
}

// Update navigation based on login state
function updateNavigation() {
    const loggedInNav = document.querySelectorAll('.logged-in-nav');
    const loggedOutNav = document.querySelectorAll('.logged-out-nav');

    if (isLoggedIn) {
        loggedInNav.forEach(el => el.classList.add('active'));
        loggedOutNav.forEach(el => el.classList.add('hidden'));
    } else {
        loggedInNav.forEach(el => el.classList.remove('active'));
        loggedOutNav.forEach(el => el.classList.remove('hidden'));
    }
}

// Login function
async function login(event) {
    event.preventDefault();

    const email = document.querySelector('input[type="email"]').value;
    const password = document.querySelector('input[type="password"]').value;

    try {
        const { data, error } = await supabase.auth.signInWithPassword({
            email: email,
            password: password
        });

        if (error) throw error;

        isLoggedIn = true;
        currentUser = data.user;

        await loadUserData();

        if (userData.name) {
            const userInitial = document.getElementById('userInitial');
            if (userInitial) {
                userInitial.textContent = userData.name.charAt(0).toUpperCase();
            }
        }

        updateNavigation();
        showToast('Login successful! Welcome back!');
        setTimeout(() => {
            window.location.href = 'dashboard.html';
        }, 1000);
    } catch (error) {
        showToast('Login failed: ' + error.message, 'error');
        console.error('Login error:', error);
    }
}

// Signup function
async function signup(event) {
    event.preventDefault();

    const name = document.querySelector('#signupName').value;
    const email = document.querySelector('#signupEmail').value;
    const password = document.querySelector('#signupPassword').value;

    try {
        const { data, error } = await supabase.auth.signUp({
            email: email,
            password: password,
            options: {
                data: {
                    name: name
                },
                emailRedirectTo: "https://shubham5177.github.io/Carbon.FootPrint.Tracker./"

            }
        });

        if (error) throw error;

        if (data.user) {
            // Check if email confirmation is required
            if (data.user.identities && data.user.identities.length === 0) {
                showToast('Email already registered. Please login.', 'warning');
                setTimeout(() => {
                    window.location.href = 'login.html';
                }, 2000);
                return;
            }

            // Show confirmation message
            if (data.user.confirmation_sent_at || !data.session) {
                showToast('✉️ Please check your email to confirm your account!', 'info');
                setTimeout(() => {
                    showToast('Redirecting to login...', 'info');
                    setTimeout(() => {
                        window.location.href = 'login.html';
                    }, 2000);
                }, 3000);
            } else {
                // Auto logged in (if email confirmation is disabled)
                isLoggedIn = true;
                currentUser = data.user;
                userData.name = name;
                userData.email = email;
                userData.badges = ['eco-beginner'];

                const userInitial = document.getElementById('userInitial');
                if (userInitial) {
                    userInitial.textContent = name.charAt(0).toUpperCase();
                }

                await loadUserData();
                updateNavigation();
                showToast('Account created successfully! Welcome to EcoTrack!');
                setTimeout(() => {
                    window.location.href = 'dashboard.html';
                }, 1000);
            }
        }
    } catch (error) {
        showToast('Signup failed: ' + error.message, 'error');
        console.error('Signup error:', error);
    }
}

// Logout function
async function logout() {
    if (confirm('Are you sure you want to logout?')) {
        try {
            const { error } = await supabase.auth.signOut();
            if (error) throw error;

            isLoggedIn = false;
            currentUser = null;
            userData = {
                emissions: [],
                badges: [],
                totalCO2: 0,
                name: '',
                email: '',
                settings: { theme: 'dark' }
            };
            updateNavigation();
            showToast('Logged out successfully');
            setTimeout(() => {
                window.location.href = 'index.html';
            }, 1000);
        } catch (error) {
            showToast('Logout failed: ' + error.message, 'error');
            console.error('Logout error:', error);
        }
    }
}

// Load user data from Supabase
async function loadUserData() {
    if (!currentUser) return;

    try {
        // Load user profile
        const { data: profile, error: profileError } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', currentUser.id)
            .single();

        if (profile) {
            userData.name = profile.name || 'Eco User';
            userData.email = profile.email || currentUser.email;
            userData.location = profile.location || '';
            userData.bio = profile.bio || '';
            userData.badges = profile.badges || ['eco-beginner'];

            // Apply saved theme
            if (profile.theme) {
                applyTheme(profile.theme);
            }
        }

        // Load emissions data
        const { data: emissions, error: emissionsError } = await supabase
            .from('emissions')
            .select('*')
            .eq('user_id', currentUser.id)
            .order('created_at', { ascending: false });

        if (emissions) {
            userData.emissions = emissions;
            userData.totalCO2 = emissions.reduce((sum, e) => sum + (parseFloat(e.co2) || 0), 0);
        }

        // Load user settings
        const { data: settings } = await supabase
            .from('user_settings')
            .select('*')
            .eq('user_id', currentUser.id)
            .single();

        if (settings) {
            userData.settings = settings;
        }
    } catch (error) {
        console.error('Error loading user data:', error);
    }
}

// Save user profile to Supabase
async function saveUserProfile(profileData) {
    if (!currentUser) return;

    try {
        const { data, error } = await supabase
            .from('profiles')
            .upsert({
                id: currentUser.id,
                email: currentUser.email,
                ...profileData,
                updated_at: new Date().toISOString()
            });

        if (error) throw error;
        return data;
    } catch (error) {
        console.error('Error saving profile:', error);
        throw error;
    }
}

// Save emission entry to Supabase
async function saveEmissionEntry(emissionData) {
    if (!currentUser) return;

    try {
        const { data, error } = await supabase
            .from('emissions')
            .insert([{
                user_id: currentUser.id,
                ...emissionData,
                created_at: new Date().toISOString()
            }]);

        if (error) throw error;
        return data;
    } catch (error) {
        console.error('Error saving emission:', error);
        throw error;
    }
}
