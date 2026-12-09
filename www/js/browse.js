// Wait for the deviceready event
document.addEventListener('deviceready', onDeviceReady, false);

// Global variables
let allBooks = [];
let filteredBooks = [];

function onDeviceReady() {
    console.log('Browse page - Running cordova-' + cordova.platformId + '@' + cordova.version);
    initializeBrowse();
}

function initializeBrowse() {
    showLoading();
    
    // Simulate loading time for better UX
    setTimeout(() => {
        loadBooks();
        setupFilters();
        hideLoading();
    }, 500);
}

function loadBooks() {
    // Load books from localStorage, create samples if none exist (avoid storage quota issues)
    allBooks = JSON.parse(localStorage.getItem('bookListings') || '[]');
    if (allBooks.length === 0) {
        try {
            allBooks = createSampleBooks();
            localStorage.setItem('bookListings', JSON.stringify(allBooks));
        } catch (error) {
            console.warn('Storage quota exceeded, using memory-only books');
            allBooks = createSampleBooks();
        }
    }
    filteredBooks = [...allBooks];
    
    console.log(`Loaded ${allBooks.length} books`);
    displayBooks(filteredBooks);
}

function displayBooks(booksToShow) {
    const booksListDiv = document.getElementById('booksList');
    const noResultsDiv = document.getElementById('noResults');
    
    if (booksToShow.length === 0) {
        booksListDiv.style.display = 'none';
        noResultsDiv.style.display = 'block';
        return;
    }

    noResultsDiv.style.display = 'none';
    booksListDiv.style.display = 'flex';
    booksListDiv.innerHTML = '';

    booksToShow.forEach(book => {
        const bookCard = createBookCard(book);
        booksListDiv.innerHTML += bookCard;
    });
}

function createBookCard(book) {
    // Always use placeholder image instead of actual images
    const firstImage = 'img/book-placeholder.svg';

    const publishYear = book.publishYear ? ` (${book.publishYear})` : '';
    
    return `
        <div class="col-12 col-md-6 col-lg-4 mb-4">
            <div class="card h-100 book-card">
                <div class="book-image-container position-relative">
                    <div class="d-flex align-items-center justify-content-center" 
                         style="height: 250px; background-color: var(--irish-green); color: white;">
                        <div class="text-center">
                            <i class="fas fa-book fa-3x mb-2"></i>
                            <h5>${book.title}</h5>
                            <p class="mb-0">by ${book.author}</p>
                        </div>
                    </div>
                    <span class="condition-badge badge bg-${getConditionClass(book.condition)} position-absolute" 
                          style="top: 10px; left: 10px;">
                        ${book.condition}
                    </span>
                    <span class="location-badge position-absolute" 
                          style="top: 10px; right: 10px; background: rgba(0,0,0,0.7); color: white; padding: 4px 8px; border-radius: 12px; font-size: 0.8rem;">
                        <i class="fas fa-map-marker-alt"></i> ${book.location}
                    </span>
                </div>
                <div class="card-body d-flex flex-column">
                    <h5 class="card-title" style="color: var(--irish-dark);">${book.title}</h5>
                    <p class="card-text">
                        <small class="text-muted">By ${book.author}${publishYear}</small><br>
                        <span class="badge" style="background-color: var(--irish-green); color: white;">${book.genre}</span><br>
                        <span class="book-description text-muted mt-2 d-block" style="font-size: 0.9rem;">
                            ${book.description.length > 100 ? book.description.substring(0, 100) + '...' : book.description}
                        </span>
                    </p>
                    <div class="mt-auto">
                        <div class="d-flex justify-content-between align-items-center">
                            <strong class="price-tag" style="color: var(--irish-green); font-size: 1.3rem;">€${parseFloat(book.price).toFixed(2)}</strong>
                            <a href="details.html?id=${book.id}" class="btn btn-irish">
                                <i class="fas fa-info-circle"></i> View Details
                            </a>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;
}

function setupFilters() {
    const searchInput = document.getElementById('searchInput');
    const genreFilter = document.getElementById('genreFilter');
    const conditionFilter = document.getElementById('conditionFilter');
    const priceFilter = document.getElementById('priceFilter');
    const locationFilter = document.getElementById('locationFilter');
    
    let searchTimeout;

    function filterBooks() {
        clearTimeout(searchTimeout);
        showLoading();

        searchTimeout = setTimeout(() => {
            const searchTerm = searchInput.value.toLowerCase().trim();
            const genreValue = genreFilter.value;
            const conditionValue = conditionFilter.value;
            const priceRange = priceFilter.value;
            const locationValue = locationFilter.value;

            filteredBooks = allBooks.filter(book => {
                // Search term filter
                const matchesSearch = !searchTerm || 
                    book.title.toLowerCase().includes(searchTerm) || 
                    book.author.toLowerCase().includes(searchTerm) ||
                    book.description.toLowerCase().includes(searchTerm) ||
                    book.genre.toLowerCase().includes(searchTerm);

                // Genre filter
                const matchesGenre = !genreValue || book.genre === genreValue;

                // Condition filter
                const matchesCondition = !conditionValue || book.condition === conditionValue;

                // Price filter
                let matchesPrice = true;
                if (priceRange) {
                    const price = parseFloat(book.price);
                    if (priceRange === '0-5') {
                        matchesPrice = price < 5;
                    } else if (priceRange === '5-10') {
                        matchesPrice = price >= 5 && price < 10;
                    } else if (priceRange === '10-20') {
                        matchesPrice = price >= 10 && price < 20;
                    } else if (priceRange === '20-30') {
                        matchesPrice = price >= 20 && price < 30;
                    } else if (priceRange === '30+') {
                        matchesPrice = price >= 30;
                    }
                }

                // Location filter
                const matchesLocation = !locationValue || book.location === locationValue;

                return matchesSearch && matchesGenre && matchesCondition && matchesPrice && matchesLocation;
            });

            displayBooks(filteredBooks);
            hideLoading();
        }, 300);
    }

    // Add event listeners
    searchInput.addEventListener('input', filterBooks);
    genreFilter.addEventListener('change', filterBooks);
    conditionFilter.addEventListener('change', filterBooks);
    priceFilter.addEventListener('change', filterBooks);
    locationFilter.addEventListener('change', filterBooks);
}

function showLoading() {
    document.getElementById('loadingState').style.display = 'block';
    document.getElementById('booksList').style.display = 'none';
    document.getElementById('noResults').style.display = 'none';
}

function hideLoading() {
    document.getElementById('loadingState').style.display = 'none';
    document.getElementById('booksList').style.display = 'flex';
}

function getConditionClass(condition) {
    switch (condition.toLowerCase()) {
        case 'like new': return 'success';
        case 'very good': return 'info';
        case 'good': return 'primary';
        case 'fair': return 'warning';
        default: return 'secondary';
    }
}

// Create sample books with generated SVG covers
function createSampleBooks() {
    return [
        {
            id: 'sample_1',
            title: 'Ulysses',
            author: 'James Joyce',
            price: '15.00',
            condition: 'Very Good',
            location: 'Dublin City Centre',
            genre: 'Irish Literature',
            description: 'Classic Irish literature masterpiece by James Joyce. Well-maintained copy with minor shelf wear.',
            images: [],
            timestamp: new Date().toISOString(),
            userId: 'sample_user'
        },
        {
            id: 'sample_2',
            title: 'Normal People',
            author: 'Sally Rooney',
            price: '12.50',
            condition: 'Like New',
            location: 'Dublin South',
            genre: 'Fiction',
            description: 'Contemporary Irish fiction by Sally Rooney. Excellent condition, read only once.',
            images: [],
            timestamp: new Date().toISOString(),
            userId: 'sample_user'
        },
        {
            id: 'sample_3',
            title: 'Angela\'s Ashes',
            author: 'Frank McCourt',
            price: '9.00',
            condition: 'Good',
            location: 'Dublin North',
            genre: 'Biography',
            description: 'Pulitzer Prize-winning memoir by Frank McCourt. Some wear on cover but pages are clean.',
            images: [],
            timestamp: new Date().toISOString(),
            userId: 'sample_user'
        },
        {
            id: 'sample_4',
            title: 'The Picture of Dorian Gray',
            author: 'Oscar Wilde',
            price: '8.00',
            condition: 'Good',
            location: 'Dublin West',
            genre: 'Irish Literature',
            description: 'Classic Victorian novel by Oscar Wilde. Some yellowing of pages but still readable.',
            images: [],
            timestamp: new Date().toISOString(),
            userId: 'sample_user'
        },
        {
            id: 'sample_5',
            title: 'Brooklyn',
            author: 'Colm Tóibín',
            price: '11.00',
            condition: 'Very Good',
            location: 'Dublin East',
            genre: 'Fiction',
            description: 'Beautiful novel about Irish immigration to America. Minor shelf wear but excellent condition.',
            images: [],
            timestamp: new Date().toISOString(),
            userId: 'sample_user'
        }
    ];
}

// Generate simple book cover placeholders
function generateBookCover(title, author, color = '#169B62') {
    // Use a simple placeholder URL instead of complex SVG to avoid storage quota issues
    return `https://via.placeholder.com/300x400/${color.replace('#', '')}/${adjustBrightness(color, -50).replace('#', '')}?text=${encodeURIComponent(title)}`;
}

// Utility function to adjust color brightness
function adjustBrightness(hex, percent) {
    const num = parseInt(hex.replace("#", ""), 16);
    const amt = Math.round(2.55 * percent);
    const R = (num >> 16) + amt;
    const G = (num >> 8 & 0x00FF) + amt;
    const B = (num & 0x0000FF) + amt;
    return "#" + (0x1000000 + (R < 255 ? R < 1 ? 0 : R : 255) * 0x10000 +
        (G < 255 ? G < 1 ? 0 : G : 255) * 0x100 +
        (B < 255 ? B < 1 ? 0 : B : 255)).toString(16).slice(1);
}
