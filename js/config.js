const SUPABASE_URL = 'https://eujpgntcccrvapesyhbl.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImV1anBnbnRjY2NydmFwZXN5aGJsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTc3MDQyNDUsImV4cCI6MjA3MzI4MDI0NX0.0ADAvJEGthm6EmsL6iqtkfvbQqVejZnQoLVX5CDxYyk'; // Your anon/public key

const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);



let isLoggedIn = false;
let currentUser = null;

let userData = {
    emissions: [],
    badges: [],
    totalCO2: 0,
    name: '',
    email: '',
    settings: {
        theme: 'dark'
    }
};



const emissionRates = {
    transport: {
        car: 2.4, // kg CO₂ per 10km
        bus: 0.8, // kg CO₂ per 10km
        bike: 0, // kg CO₂
        walk: 0, // kg CO₂
        flight: 90 // kg CO₂ per hour
    },
    energy: {
        low: 0.5, // kg CO₂ per day
        medium: 1.2, // kg CO₂ per day
        high: 2.5 // kg CO₂ per day
    },
    diet: {
        vegan: 1.5, // kg CO₂ per day
        vegetarian: 2.5, // kg CO₂ per day
        meat: 5.5 // kg CO₂ per day
    },
    shopping: {
        minimal: 0.3, // kg CO₂ per day
        moderate: 0.8, // kg CO₂ per day
        frequent: 1.5 // kg CO₂ per day
    }
};



const badgeDefinitions = {
    'eco-beginner': {
        name: 'Eco Beginner',
        icon: '🌱',
        description: 'Welcome to EcoTrack!'
    },
    'bike-rider': {
        name: 'Bike Rider',
        icon: '🚴',
        description: 'Logged 5+ bike trips'
    },
    'plant-powered': {
        name: 'Plant Powered',
        icon: '🌿',
        description: 'Logged 7+ vegan days'
    },
    'energy-saver': {
        name: 'Energy Saver',
        icon: '⚡',
        description: 'Logged 10+ low energy days'
    },
    'week-warrior': {
        name: 'Week Warrior',
        icon: '🏅',
        description: '7+ consecutive entries'
    },
    'monthly-champion': {
        name: 'Monthly Champion',
        icon: '🏆',
        description: '30+ total entries'
    },
    'eco-hero': {
        name: 'Eco Hero',
        icon: '⭐',
        description: 'Average < 15kg CO₂/day'
    },
    'carbon-neutral': {
        name: 'Carbon Neutral',
        icon: '🌍',
        description: 'Average < 10kg CO₂/day'
    }
};