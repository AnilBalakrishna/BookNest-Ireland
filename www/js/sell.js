// Wait for the deviceready event
document.addEventListener('deviceready', onDeviceReady, false);

// Global variables
let currentStep = 1;
let imageDataArray = [];
const maxImages = 3;

function onDeviceReady() {
    console.log('Sell page - Running cordova-' + cordova.platformId + '@' + cordova.version);
    initializeSellPage();
}

function initializeSellPage() {
    initializeForm();
    updateProgressSteps();
    loadMyBooks();
    
    // Initialize Bootstrap form validation
    const forms = document.querySelectorAll('.needs-validation');
    forms.forEach(form => {
        form.addEventListener('submit', event => {
            if (!form.checkValidity()) {
                event.preventDefault();
                event.stopPropagation();
            }
            form.classList.add('was-validated');
        });
    });
}

function initializeForm() {
    const form = document.getElementById('sellForm');
    if (form) {
        // Add form submission handler
        form.addEventListener('submit', handleSubmit);
        
        // Add input event listeners for auto-save
        form.addEventListener('input', () => {
            saveFormProgress();
            updateProgressSteps();
        });

        // Load saved progress
        const savedData = localStorage.getItem('sellFormProgress');
        if (savedData) {
            const data = JSON.parse(savedData);
            Object.keys(data).forEach(id => {
                const element = document.getElementById(id);
                if (element) {
                    element.value = data[id];
                }
            });
            
            // Load saved images
            if (data.imageData) {
                imageDataArray = JSON.parse(data.imageData);
                displayImagePreviews();
            }
        }
    }
}

function updateProgressSteps() {
    // Update step based on form completion
    const title = document.getElementById('title').value;
    const author = document.getElementById('author').value;
    const price = document.getElementById('price').value;
    const condition = document.getElementById('condition').value;
    const genre = document.getElementById('genre').value;
    const location = document.getElementById('location').value;
    const description = document.getElementById('description').value;

    // Step 1: Basic details
    if (title && author && price && condition && genre && location && description) {
        currentStep = Math.max(currentStep, 2);
    }

    // Step 2: Photos
    if (imageDataArray.length > 0) {
        currentStep = Math.max(currentStep, 3);
    }

    // Update UI
    const steps = document.querySelectorAll('.step');
    steps.forEach((step, index) => {
        const stepNumber = index + 1;
        step.classList.remove('active', 'completed');
        
        if (stepNumber < currentStep) {
            step.classList.add('completed');
        } else if (stepNumber === currentStep) {
            step.classList.add('active');
        }
    });
}

function saveFormProgress() {
    const formData = {};
    const form = document.getElementById('sellForm');
    if (!form) return;

    const inputs = form.querySelectorAll('input, select, textarea');
    inputs.forEach(input => {
        if (input.id && input.value && input.type !== 'hidden') {
            formData[input.id] = input.value;
        }
    });

    formData.imageData = JSON.stringify(imageDataArray);
    localStorage.setItem('sellFormProgress', JSON.stringify(formData));
    showSaveIndicator();
}

function showSaveIndicator() {
    const indicator = document.getElementById('saveIndicator');
    if (indicator) {
        indicator.style.display = 'flex';
        indicator.style.opacity = '1';
        setTimeout(() => {
            indicator.style.opacity = '0';
            setTimeout(() => {
                indicator.style.display = 'none';
            }, 300);
        }, 2000);
    }
}

function takePicture() {
    if (imageDataArray.length >= maxImages) {
        alert(`Maximum ${maxImages} images allowed`);
        return;
    }

    // Check if camera is available (for device) or fallback for browser testing
    if (navigator.camera && cordova.platformId !== 'browser') {
        navigator.camera.getPicture(onPhotoSuccess, onPhotoFail, {
            quality: 75,
            destinationType: Camera.DestinationType.DATA_URL,
            sourceType: Camera.PictureSourceType.CAMERA,
            correctOrientation: true,
            targetWidth: 800,
            targetHeight: 600,
            encodingType: Camera.EncodingType.JPEG,
            allowEdit: false, // Disabled as deprecated
            saveToPhotoAlbum: false
        });
    } else {
        // Fallback for browser testing - simulate taking photo with file input
        simulateCameraCapture();
    }
}

function chooseFromGallery() {
    if (imageDataArray.length >= maxImages) {
        alert(`Maximum ${maxImages} images allowed`);
        return;
    }

    // Check if camera is available (for device) or fallback for browser testing
    if (navigator.camera && cordova.platformId !== 'browser') {
        navigator.camera.getPicture(onPhotoSuccess, onPhotoFail, {
            quality: 75,
            destinationType: Camera.DestinationType.DATA_URL,
            sourceType: Camera.PictureSourceType.PHOTOLIBRARY,
            correctOrientation: true,
            targetWidth: 800,
            targetHeight: 600,
            encodingType: Camera.EncodingType.JPEG,
            allowEdit: false, // Disabled as deprecated
            mediaType: Camera.MediaType.PICTURE
        });
    } else {
        // Fallback for browser testing - simulate gallery selection
        simulateGalleryPicker();
    }
}

function onPhotoSuccess(imageData) {
    console.log('Photo captured successfully, data length:', imageData.length);
    imageDataArray.push(imageData);
    document.getElementById('imageData').value = JSON.stringify(imageDataArray);
    displayImagePreviews();
    updateProgressSteps();
    saveFormProgress();
    
    // Hide photo error if it was showing
    document.getElementById('photoError').style.display = 'none';
    
    // Show success feedback
    const indicator = document.getElementById('saveIndicator');
    if (indicator) {
        indicator.innerHTML = '<i class="fas fa-camera"></i><span>Photo added successfully!</span>';
        indicator.style.display = 'flex';
        indicator.style.opacity = '1';
        setTimeout(() => {
            indicator.style.opacity = '0';
            setTimeout(() => {
                indicator.style.display = 'none';
                indicator.innerHTML = '<i class="fas fa-check-circle"></i><span>Progress saved</span>';
            }, 300);
        }, 2000);
    }
}

function onPhotoFail(message) {
    console.error('Camera error: ' + message);
    alert('Failed to capture photo: ' + message);
}

function displayImagePreviews() {
    const container = document.getElementById('previewContainer');
    container.innerHTML = '';
    
    if (imageDataArray.length > 0) {
        container.style.display = 'grid';
        
        imageDataArray.forEach((imageData, index) => {
            const previewItem = document.createElement('div');
            previewItem.className = 'preview-item';
            previewItem.innerHTML = `
                <img src="data:image/jpeg;base64,${imageData}" alt="Book photo ${index + 1}" 
                     style="width: 100%; height: 100%; object-fit: cover; border-radius: 8px;">
                <button type="button" class="remove-photo" onclick="removePhoto(${index})" title="Remove photo">
                    <i class="fas fa-times"></i>
                </button>
                <div class="photo-number" style="position: absolute; bottom: 5px; left: 5px; background: rgba(0,0,0,0.7); color: white; padding: 2px 6px; border-radius: 3px; font-size: 12px;">
                    ${index + 1}/${maxImages}
                </div>
            `;
            container.appendChild(previewItem);
        });
    } else {
        container.style.display = 'none';
    }
}

function removePhoto(index) {
    imageDataArray.splice(index, 1);
    document.getElementById('imageData').value = JSON.stringify(imageDataArray);
    displayImagePreviews();
    updateProgressSteps();
    saveFormProgress();
}

function handleSubmit(event) {
    event.preventDefault();
    
    const form = document.getElementById('sellForm');
    const photoError = document.getElementById('photoError');
    
    // Validate form
    if (!form.checkValidity()) {
        form.classList.add('was-validated');
        return false;
    }

    // Validate photos
    if (imageDataArray.length === 0) {
        photoError.style.display = 'block';
        photoError.scrollIntoView({ behavior: 'smooth', block: 'center' });
        return false;
    }

    // Create book object
    const bookData = {
        id: generateId(),
        title: document.getElementById('title').value,
        author: document.getElementById('author').value,
        isbn: document.getElementById('isbn').value || '',
        price: parseFloat(document.getElementById('price').value),
        condition: document.getElementById('condition').value,
        location: document.getElementById('location').value,
        genre: document.getElementById('genre').value,
        publishYear: document.getElementById('publishYear').value || '',
        description: document.getElementById('description').value,
        images: [...imageDataArray],
        timestamp: new Date().toISOString(),
        userId: getUserId() // Simple user identification
    };

    // Save to localStorage with quota error handling
    try {
        let listings = JSON.parse(localStorage.getItem('bookListings') || '[]');
        listings.push(bookData);
        localStorage.setItem('bookListings', JSON.stringify(listings));
    } catch (error) {
        if (error.name === 'QuotaExceededError') {
            alert('Storage limit reached. Please clear some old listings or use smaller images.');
            return false;
        }
        throw error;
    }

    // Clear form and progress
    localStorage.removeItem('sellFormProgress');
    
    // Show success message and redirect
    alert('Book listing submitted successfully!');
    
    // Reset form
    form.reset();
    imageDataArray = [];
    displayImagePreviews();
    currentStep = 1;
    updateProgressSteps();
    
    // Reload my books section
    loadMyBooks();
    
    // Scroll to my books section
    document.getElementById('myBooksSection').scrollIntoView({ behavior: 'smooth' });
    
    return false;
}

function clearForm() {
    if (confirm('Are you sure you want to clear all form data?')) {
        const form = document.getElementById('sellForm');
        form.reset();
        form.classList.remove('was-validated');
        imageDataArray = [];
        displayImagePreviews();
        currentStep = 1;
        updateProgressSteps();
        localStorage.removeItem('sellFormProgress');
        document.getElementById('photoError').style.display = 'none';
    }
}

// Clear localStorage to fix quota issues
function clearAllData() {
    if (confirm('This will clear all your saved books. Are you sure?')) {
        try {
            localStorage.clear();
            console.log('LocalStorage cleared successfully');
            location.reload();
        } catch (error) {
            console.error('Error clearing localStorage:', error);
        }
    }
}

function loadMyBooks() {
    const myBooksList = document.getElementById('myBooksList');
    const userId = getUserId();
    
    // Initialize with sample books if none exist (avoid storage quota issues)
    let allBooks = JSON.parse(localStorage.getItem('bookListings') || '[]');
    if (allBooks.length === 0) {
        try {
            allBooks = createSampleBooks();
            localStorage.setItem('bookListings', JSON.stringify(allBooks));
        } catch (error) {
            console.warn('Storage quota exceeded, using memory-only books');
            allBooks = createSampleBooks();
        }
    }
    
    // Get user's books
    const myBooks = allBooks.filter(book => book.userId === userId);
    
    if (myBooks.length === 0) {
        myBooksList.innerHTML = `
            <div class="col-12">
                <div class="alert alert-info">
                    <i class="fas fa-info-circle me-2"></i>
                    You haven't listed any books yet. Fill out the form above to list your first book!
                </div>
            </div>
        `;
        return;
    }
    
    myBooksList.innerHTML = '';
    myBooks.forEach(book => {
        const bookCard = createMyBookCard(book);
        myBooksList.innerHTML += bookCard;
    });
}

function createMyBookCard(book) {
    const firstImage = book.images && book.images.length > 0 
        ? `data:image/jpeg;base64,${book.images[0]}` 
        : 'img/book-placeholder.svg';
    
    return `
        <div class="col-12 col-md-6 col-lg-4 mb-3">
            <div class="card h-100">
                <img src="${firstImage}" class="card-img-top" alt="${book.title}" 
                     style="height: 200px; object-fit: cover;">
                <div class="card-body d-flex flex-column">
                    <h6 class="card-title">${book.title}</h6>
                    <p class="card-text">
                        <small class="text-muted">By ${book.author}</small><br>
                        <strong class="text-success">€${parseFloat(book.price).toFixed(2)}</strong><br>
                        <span class="badge bg-${getConditionClass(book.condition)}">${book.condition}</span>
                    </p>
                    <div class="mt-auto">
                        <div class="btn-group w-100" role="group">
                            <a href="details.html?id=${book.id}" class="btn btn-outline-primary btn-sm">
                                <i class="fas fa-eye"></i> View
                            </a>
                            <a href="edit.html?id=${book.id}" class="btn btn-outline-secondary btn-sm">
                                <i class="fas fa-edit"></i> Edit
                            </a>
                            <button onclick="deleteMyBook('${book.id}')" class="btn btn-outline-danger btn-sm">
                                <i class="fas fa-trash"></i> Delete
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;
}

function deleteMyBook(bookId) {
    if (confirm('Are you sure you want to delete this book listing?')) {
        let listings = JSON.parse(localStorage.getItem('bookListings') || '[]');
        listings = listings.filter(book => book.id !== bookId);
        localStorage.setItem('bookListings', JSON.stringify(listings));
        loadMyBooks();
        alert('Book deleted successfully!');
    }
}

// Utility functions
function generateId() {
    return 'book_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
}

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

// Fallback functions for browser testing
function simulateCameraCapture() {
    // Create a file input for browser testing
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.capture = 'camera'; // Suggests camera on mobile browsers
    input.onchange = handleFileSelection;
    input.click();
}

function simulateGalleryPicker() {
    // Create a file input for browser testing
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.multiple = false;
    input.onchange = handleFileSelection;
    input.click();
}

function handleFileSelection(event) {
    const file = event.target.files[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
        alert('Please select an image file');
        return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
        alert('Image file is too large. Please choose an image smaller than 5MB');
        return;
    }

    // Convert to base64
    const reader = new FileReader();
    reader.onload = function(e) {
        // Extract base64 data (remove data:image/...;base64, prefix)
        const base64Data = e.target.result.split(',')[1];
        onPhotoSuccess(base64Data);
    };
    reader.onerror = function() {
        onPhotoFail('Failed to read image file');
    };
    reader.readAsDataURL(file);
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
