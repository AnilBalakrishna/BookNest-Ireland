// Wait for the deviceready event
document.addEventListener('deviceready', onDeviceReady, false);

function onDeviceReady() {
    console.log('Details page - Running cordova-' + cordova.platformId + '@' + cordova.version);
    initializeDetailsPage();
}

function initializeDetailsPage() {
    const urlParams = new URLSearchParams(window.location.search);
    const bookId = urlParams.get('id');
    
    if (!bookId) {
        showBookNotFound();
        return;
    }
    
    loadBookDetails(bookId);
}

function loadBookDetails(bookId) {
    // Show loading state
    document.getElementById('loadingState').style.display = 'block';
    document.getElementById('bookDetails').style.display = 'none';
    document.getElementById('bookNotFound').style.display = 'none';
    
    // Simulate loading time for better UX
    setTimeout(() => {
        const books = JSON.parse(localStorage.getItem('bookListings') || '[]');
        const book = books.find(b => b.id === bookId);
        
        if (book) {
            displayBookDetails(book);
        } else {
            showBookNotFound();
        }
    }, 500);
}

function displayBookDetails(book) {
    const bookDetailsDiv = document.getElementById('bookDetails');
    const currentUserId = getUserId();
    const isOwner = book.userId === currentUserId;
    
    // Create image carousel
    let imageCarousel = '';
    if (book.images && book.images.length > 0) {
        imageCarousel = `
            <div id="bookImageCarousel" class="carousel slide mb-3" data-bs-ride="carousel">
                <div class="carousel-inner">
                    ${book.images.map((image, index) => `
                        <div class="carousel-item ${index === 0 ? 'active' : ''}">
                            <img src="data:image/jpeg;base64,${image}" class="d-block w-100" alt="${book.title}" 
                                 style="height: 400px; object-fit: cover; border-radius: 10px;">
                        </div>
                    `).join('')}
                </div>
                ${book.images.length > 1 ? `
                    <button class="carousel-control-prev" type="button" data-bs-target="#bookImageCarousel" data-bs-slide="prev">
                        <span class="carousel-control-prev-icon" aria-hidden="true"></span>
                        <span class="visually-hidden">Previous</span>
                    </button>
                    <button class="carousel-control-next" type="button" data-bs-target="#bookImageCarousel" data-bs-slide="next">
                        <span class="carousel-control-next-icon" aria-hidden="true"></span>
                        <span class="visually-hidden">Next</span>
                    </button>
                    <div class="carousel-indicators">
                        ${book.images.map((_, index) => `
                            <button type="button" data-bs-target="#bookImageCarousel" data-bs-slide-to="${index}" 
                                    ${index === 0 ? 'class="active" aria-current="true"' : ''} aria-label="Slide ${index + 1}"></button>
                        `).join('')}
                    </div>
                ` : ''}
            </div>
        `;
    } else {
        imageCarousel = `
            <img src="img/book-placeholder.svg" class="img-fluid rounded mb-3" alt="${book.title}" 
                 style="height: 400px; width: 100%; object-fit: cover;">
        `;
    }
    
    // Format date
    const listingDate = new Date(book.timestamp).toLocaleDateString('en-IE', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
    
    bookDetailsDiv.innerHTML = `
        <div class="row">
            <div class="col-md-6">
                ${imageCarousel}
            </div>
            <div class="col-md-6">
                <div class="d-flex justify-content-between align-items-start mb-3">
                    <h1 class="mb-0" style="color: var(--irish-dark);">${book.title}</h1>
                    ${isOwner ? `
                        <div class="dropdown">
                            <button class="btn btn-outline-secondary dropdown-toggle" type="button" data-bs-toggle="dropdown">
                                <i class="fas fa-cog"></i>
                            </button>
                            <ul class="dropdown-menu">
                                <li><a class="dropdown-item" href="edit.html?id=${book.id}">
                                    <i class="fas fa-edit me-2"></i>Edit Book
                                </a></li>
                                <li><hr class="dropdown-divider"></li>
                                <li><a class="dropdown-item text-danger" href="#" onclick="deleteBook('${book.id}')">
                                    <i class="fas fa-trash me-2"></i>Delete Book
                                </a></li>
                            </ul>
                        </div>
                    ` : ''}
                </div>
                
                <h3 class="text-muted mb-3">by ${book.author}</h3>
                
                <div class="price-section mb-4 p-3" style="background-color: var(--clover-light); border-radius: 10px;">
                    <h2 class="mb-0" style="color: var(--irish-green);">€${parseFloat(book.price).toFixed(2)}</h2>
                </div>
                
                <div class="book-info mb-4">
                    <div class="row g-3">
                        <div class="col-6">
                            <div class="info-item">
                                <i class="fas fa-star text-warning me-2"></i>
                                <strong>Condition:</strong>
                                <span class="badge bg-${getConditionClass(book.condition)} ms-2">${book.condition}</span>
                            </div>
                        </div>
                        <div class="col-6">
                            <div class="info-item">
                                <i class="fas fa-map-marker-alt text-success me-2"></i>
                                <strong>Location:</strong> ${book.location}
                            </div>
                        </div>
                        <div class="col-6">
                            <div class="info-item">
                                <i class="fas fa-tag text-primary me-2"></i>
                                <strong>Genre:</strong> ${book.genre}
                            </div>
                        </div>
                        ${book.isbn ? `
                            <div class="col-6">
                                <div class="info-item">
                                    <i class="fas fa-barcode text-info me-2"></i>
                                    <strong>ISBN:</strong> ${book.isbn}
                                </div>
                            </div>
                        ` : ''}
                        ${book.publishYear ? `
                            <div class="col-6">
                                <div class="info-item">
                                    <i class="fas fa-calendar text-secondary me-2"></i>
                                    <strong>Published:</strong> ${book.publishYear}
                                </div>
                            </div>
                        ` : ''}
                        <div class="col-6">
                            <div class="info-item">
                                <i class="fas fa-clock text-muted me-2"></i>
                                <strong>Listed:</strong> ${listingDate}
                            </div>
                        </div>
                    </div>
                </div>
                
                <div class="description-section mb-4">
                    <h5><i class="fas fa-align-left me-2" style="color: var(--irish-green);"></i>Description</h5>
                    <p class="text-muted">${book.description}</p>
                </div>
                
                <div class="action-buttons d-grid gap-2 d-md-block">
                    <button onclick="window.history.back()" class="btn btn-outline-secondary me-2">
                        <i class="fas fa-arrow-left"></i> Back to Browse
                    </button>
                    ${!isOwner ? `
                        <button onclick="contactSeller('${book.id}')" class="btn btn-irish">
                            <i class="fas fa-envelope"></i> Contact Seller
                        </button>
                    ` : `
                        <a href="edit.html?id=${book.id}" class="btn btn-irish">
                            <i class="fas fa-edit"></i> Edit This Book
                        </a>
                    `}
                </div>
            </div>
        </div>
    `;
    
    // Show book details
    document.getElementById('loadingState').style.display = 'none';
    document.getElementById('bookDetails').style.display = 'block';
}

function showBookNotFound() {
    document.getElementById('loadingState').style.display = 'none';
    document.getElementById('bookNotFound').style.display = 'block';
}

function contactSeller(bookId) {
    // In a real app, this would integrate with email/messaging
    alert('Contact seller functionality would be implemented here.\n\nThis could open:\n• Email client\n• In-app messaging\n• Phone dialer\n• Contact form');
}

function deleteBook(bookId) {
    if (confirm('Are you sure you want to delete this book listing?\n\nThis action cannot be undone.')) {
        let listings = JSON.parse(localStorage.getItem('bookListings') || '[]');
        listings = listings.filter(book => book.id !== bookId);
        localStorage.setItem('bookListings', JSON.stringify(listings));
        
        alert('Book deleted successfully!');
        window.location.href = 'sell.html';
    }
}

// Utility functions
function getUserId() {
    // Simple user identification - in a real app, this would be proper authentication
    let userId = localStorage.getItem('userId');
    if (!userId) {
        userId = 'user_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
        localStorage.setItem('userId', userId);
    }
    return userId;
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
