// Wait for the deviceready event
document.addEventListener('deviceready', onDeviceReady, false);

function onDeviceReady() {
    console.log('BookNest Ireland - Running cordova-' + cordova.platformId + '@' + cordova.version);
    
    // Add event listeners for hardware back button
    document.addEventListener('backbutton', onBackKeyDown, false);
    
    // Initialize the app
    initializeApp();
}

function onBackKeyDown() {
    // Exit app if on home page
    if (navigator.app && navigator.app.exitApp) {
        navigator.app.exitApp();
    }
}

function initializeApp() {
    // Initialize any app-wide functionality
    console.log('BookNest Ireland initialized successfully');
    
    // Check if we have any stored books and show some stats
    updateBookStats();
}

function updateBookStats() {
    const books = JSON.parse(localStorage.getItem('bookListings') || '[]');
    console.log(`Total books listed: ${books.length}`);
    
    // You could add a stats display here if needed
    // For example, showing total books available on the homepage
}

// Utility function to generate unique IDs
function generateId() {
    return 'book_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
}

// Utility function to format dates
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IE', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
}

// Utility function to get condition badge class
function getConditionClass(condition) {
    switch (condition.toLowerCase()) {
        case 'like new': return 'success';
        case 'very good': return 'info';
        case 'good': return 'primary';
        case 'fair': return 'warning';
        default: return 'secondary';
    }
}
