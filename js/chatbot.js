function sendMessage() {
    const input = document.getElementById('chatInput');
    const message = input.value.trim();

    if (!message) return;

    const chatMessages = document.getElementById('chatMessages');


    const userMsg = document.createElement('div');
    userMsg.className = 'message user';
    userMsg.innerHTML = `<strong>You:</strong><br>${message}`;
    chatMessages.appendChild(userMsg);

    input.value = '';


    setTimeout(() => {
        const botMsg = document.createElement('div');
        botMsg.className = 'message bot';
        botMsg.innerHTML = `<strong>Eco-Assistant:</strong><br>${getBotResponse(message)}`;
        chatMessages.appendChild(botMsg);
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }, 1000);

    chatMessages.scrollTop = chatMessages.scrollHeight;
}


function getBotResponse(message) {
    const lower = message.toLowerCase();

    if (lower.includes('reduce') || lower.includes('lower') || lower.includes('decrease')) {
        return 'Great question! Here are 3 quick ways to reduce your carbon footprint:\n\n1. 🚴 Switch to biking or public transport (saves 2.4 kg CO₂ per 10km)\n2. 🥗 Try Meatless Mondays (saves 3 kg CO₂ per day)\n3. 💡 Use LED bulbs and unplug devices (saves 0.5 kg CO₂ per day)';
    } else if (lower.includes('transport') || lower.includes('car') || lower.includes('drive')) {
        return 'Transportation tips:\n• Carpooling can reduce emissions by 50%\n• Electric vehicles produce 60% less CO₂\n• Biking or walking for short trips eliminates emissions entirely\n• Public transit is 4x more efficient than driving alone';
    } else if (lower.includes('food') || lower.includes('diet') || lower.includes('eat')) {
        return 'Diet impact:\n• Vegan diet: 1.5 kg CO₂/day\n• Vegetarian: 2.5 kg CO₂/day\n• Meat-based: 5.5 kg CO₂/day\n\nTip: Reducing beef consumption has the biggest impact! Try plant-based alternatives.';
    } else if (lower.includes('energy') || lower.includes('electricity') || lower.includes('power')) {
        return 'Energy saving tips:\n• Switch to renewable energy providers\n• Use smart thermostats (saves 10-15% energy)\n• Insulate your home properly\n• Use energy-efficient appliances\n• Unplug devices when not in use';
    } else if (lower.includes('plastic') || lower.includes('waste') || lower.includes('recycle')) {
        return 'Waste reduction tips:\n• Use reusable bags, bottles, and containers\n• Buy products with minimal packaging\n• Recycle properly (check local guidelines)\n• Compost organic waste\n• Choose products made from recycled materials';
    } else if (lower.includes('water') || lower.includes('shower') || lower.includes('bath')) {
        return 'Water conservation:\n• Take shorter showers (saves 2.5 gallons per minute)\n• Fix leaky faucets\n• Use low-flow showerheads\n• Run dishwasher only when full\n• Water plants in the morning to reduce evaporation';
    } else if (lower.includes('shopping') || lower.includes('buy') || lower.includes('purchase')) {
        return 'Sustainable shopping:\n• Buy local and seasonal products\n• Choose quality over quantity\n• Support eco-friendly brands\n• Buy second-hand when possible\n• Avoid fast fashion';
    } else if (lower.includes('hello') || lower.includes('hi') || lower.includes('hey')) {
        return 'Hello! 👋 I\'m here to help you live more sustainably. You can ask me about:\n• Reducing carbon footprint\n• Transport alternatives\n• Sustainable diet\n• Energy saving\n• Waste reduction\n\nWhat would you like to know?';
    } else if (lower.includes('thank')) {
        return 'You\'re welcome! Keep up the great work on your sustainability journey! 🌍💚';
    } else {
        return 'I can help you with:\n• Reducing your carbon footprint\n• Transport alternatives\n• Sustainable diet choices\n• Energy-saving tips\n• Carbon offset options\n• Waste reduction\n• Water conservation\n\nWhat would you like to know more about?';
    }
}

document.addEventListener('DOMContentLoaded', () => {
    const chatInput = document.getElementById('chatInput');
    if (chatInput) {
        chatInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                sendMessage();
            }
        });
    }
});