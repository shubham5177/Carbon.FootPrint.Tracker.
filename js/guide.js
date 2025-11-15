let currentStep = 1;
const totalSteps = 5;

document.addEventListener('DOMContentLoaded', () => {
    const savedStep = localStorage.getItem('guideStep');
    if (savedStep) {
        currentStep = parseInt(savedStep);
        showStep(currentStep);
    } else {
        showStep(1);
    }

    document.querySelectorAll('.step-indicator').forEach(indicator => {
        indicator.addEventListener('click', function() {
            const step = parseInt(this.dataset.step);
            currentStep = step;
            showStep(currentStep);
        });
    });
});

function showStep(step) {
    document.querySelectorAll('.guide-card').forEach(card => {
        card.classList.remove('active');
    });

    const targetCard = document.getElementById(`step${step}`);
    if (targetCard) {
        targetCard.classList.add('active');
    }

    updateProgress(step);

    document.getElementById('currentStepText').textContent = step;

    localStorage.setItem('guideStep', step);

    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function updateProgress(step) {
    const progressLine = document.getElementById('progressLine');
    const percentage = ((step - 1) / (totalSteps - 1)) * 100;
    progressLine.style.width = `${percentage}%`;

    document.querySelectorAll('.step-indicator').forEach((indicator, index) => {
        const indicatorStep = index + 1;
        indicator.classList.remove('active', 'completed');

        if (indicatorStep < step) {
            indicator.classList.add('completed');
            indicator.innerHTML = '✓';
        } else if (indicatorStep === step) {
            indicator.classList.add('active');
            indicator.innerHTML = indicatorStep;
        } else {
            indicator.innerHTML = indicatorStep;
        }
    });
}

function nextStep() {
    if (currentStep < totalSteps) {
        currentStep++;
        showStep(currentStep);
        showToast(`Step ${currentStep} of ${totalSteps}`, 'info');
    }
}

function prevStep() {
    if (currentStep > 1) {
        currentStep--;
        showStep(currentStep);
        showToast(`Back to Step ${currentStep}`, 'info');
    }
}

function restartGuide() {
    if (confirm('Are you sure you want to restart the guide from the beginning?')) {
        currentStep = 1;
        showStep(currentStep);
        localStorage.removeItem('guideStep');
        showToast('Guide restarted!', 'success');
    }
}