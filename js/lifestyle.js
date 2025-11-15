// Submit lifestyle form with improved error handling
async function submitLifestyle(event) {
    event.preventDefault();

    if (!isLoggedIn) {
        showToast('Please login to log activities', 'warning');
        setTimeout(() => {
            window.location.href = 'login.html';
        }, 2000);
        return;
    }

    // Verify current user exists
    if (!currentUser || !currentUser.id) {
        showToast('Session expired. Please login again.', 'error');
        setTimeout(() => {
            window.location.href = 'login.html';
        }, 2000);
        return;
    }

    try {
        const formData = {
            transport: document.getElementById('transport').value,
            distance: parseFloat(document.getElementById('distance').value),
            energy: document.getElementById('energy').value,
            diet: document.getElementById('diet').value,
            shopping: document.getElementById('shopping').value,
            date: new Date().toISOString()
        };

        // Validate form data
        if (!formData.transport || !formData.distance || isNaN(formData.distance)) {
            showToast('Please fill in all required fields correctly', 'warning');
            return;
        }

        const co2 = calculateEmissions(formData);

        const emissionEntry = {
            ...formData,
            co2: co2
        };

        console.log('Attempting to save emission entry:', emissionEntry);

        // Save to Supabase
        const result = await saveEmissionEntry(emissionEntry);

        console.log('Save successful:', result);

        // Update local data
        userData.emissions.unshift(emissionEntry);
        userData.totalCO2 += co2;

        showToast(`Your carbon footprint for today: ${co2.toFixed(2)} kg CO₂`);

        // Reset form and redirect to dashboard
        event.target.reset();
        setTimeout(() => {
            window.location.href = 'dashboard.html';
        }, 1500);

    } catch (error) {
        console.error('Detailed error:', error);
        console.error('Error message:', error.message);
        console.error('Error details:', error.details);
        console.error('Error hint:', error.hint);

        // Provide more specific error messages
        let errorMessage = 'Error saving data. ';

        if (error.message.includes('permission')) {
            errorMessage += 'Permission denied. Please check your login status.';
        } else if (error.message.includes('violates')) {
            errorMessage += 'Data validation failed. Please check your inputs.';
        } else if (error.message.includes('unique')) {
            errorMessage += 'Duplicate entry detected.';
        } else if (error.code === 'PGRST116') {
            errorMessage += 'Database table not found or not accessible.';
        } else {
            errorMessage += error.message || 'Please try again.';
        }

        showToast(errorMessage, 'error');
    }
}

// Improved saveEmissionEntry with better error handling
async function saveEmissionEntry(emissionData) {
    if (!currentUser) {
        throw new Error('User not authenticated');
    }

    console.log('Current user ID:', currentUser.id);
    console.log('Emission data to save:', emissionData);

    try {
        const { data, error } = await supabase
            .from('emissions')
            .insert([{
                user_id: currentUser.id,
                transport: emissionData.transport,
                distance: emissionData.distance,
                energy: emissionData.energy,
                diet: emissionData.diet,
                shopping: emissionData.shopping,
                co2: emissionData.co2,
                date: emissionData.date,
                created_at: new Date().toISOString()
            }])
            .select(); // Add .select() to return the inserted data

        if (error) {
            console.error('Supabase error details:', error);
            throw error;
        }

        console.log('Data saved successfully:', data);
        return data;
    } catch (error) {
        console.error('Error in saveEmissionEntry:', error);
        throw error;
    }
}