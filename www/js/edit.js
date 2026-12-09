// Wait for the deviceready event
document.addEventListener('deviceready', onDeviceReady, false);

// Global variables
let bookId;
let currentBook;
let imageDataArray = [];
const maxImages = 3;

function onDeviceReady() {
    console.log('Edit page - Running cordova-' + cordova.platformId + '@' + cordova.version);
    initializeEditPage();
}

function initializeEditPage() {
    const urlParams = new URLSearchParams(window.location.search);
    bookId = urlParams.get('id');
    
    if (!bookId) {
        showBookNotFound();
        return;
    }
    
    loadBookForEdit(bookId);
}

function loadBookForEdit(id) {
    // Show loading state
    document.getElementById('loadingState').style.display = 'block';
    document.getElementById('editForm').style.display = 'none';
    document.getElementById('bookNotFound').style.display = 'none';
    
    setTimeout(() => {
        const books = JSON.parse(localStorage.getItem('bookListings') || '[]');
        const book = books.find(b => b.id === id);
        const currentUserId = getUserId();
        
        if (!book || book.userId !== currentUserId) {
            showBookNotFound();
            return;
        }
        
        currentBook = book;
        populateForm(book);
        setupFormValidation();
        
        // Show edit form
        document.getElementById('loadingState').style.display = 'none';
        document.getElementById('editForm').style.display = 'block';
    }, 500);
}

function populateForm(book) {
    // Populate form fields
    document.getElementById('title').value = book.title || '';
    document.getElementById('author').value = book.author || '';
    document.getElementById('isbn').value = book.isbn || '';
    document.getElementById('price').value = book.price || '';
    document.getElementById('condition').value = book.condition || '';
    document.getElementById('location').value = book.location || '';
    document.getElementById('genre').value = book.genre || '';
    document.getElementById('publishYear').value = book.publishYear || '';
    document.getElementById('description').value = book.description || '';
    
    // Populate images
    imageDataArray = book.images ? [...book.images] : [];
    document.getElementById('imageData').value = JSON.stringify(imageDataArray);
    displayImagePreviews();
}

function setupFormValidation() {
    const form = document.getElementById('updateForm');
    
    form.addEventListener('submit', handleUpdate);
    
    // Bootstrap validation
    form.addEventListener('submit', event => {
        if (!form.checkValidity()) {
            event.preventDefault();
            event.stopPropagation();
        }
        form.classList.add('was-validated');
    });
}

function handleUpdate(event) {
    event.preventDefault();
    
    const form = document.getElementById('updateForm');
    
    // Validate form
    if (!form.checkValidity()) {
        form.classList.add('was-validated');
        return false;
    }
    
    // Update book object
    const updatedBook = {
        ...currentBook,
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
        updatedAt: new Date().toISOString()
    };
    
    // Update in localStorage with quota error handling
    try {
        let listings = JSON.parse(localStorage.getItem('bookListings') || '[]');
        const bookIndex = listings.findIndex(book => book.id === bookId);
        
        if (bookIndex !== -1) {
            listings[bookIndex] = updatedBook;
            localStorage.setItem('bookListings', JSON.stringify(listings));
            
            alert('Book updated successfully!');
            window.location.href = `details.html?id=${bookId}`;
        } else {
            alert('Error updating book. Please try again.');
        }
    } catch (error) {
        if (error.name === 'QuotaExceededError') {
            alert('Storage limit reached. Please use smaller images or clear some old listings.');
            return false;
        }
        throw error;
    }
    
    return false;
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
}

function onPhotoFail(message) {
    console.error('Camera error: ' + message);
    alert('Failed to capture photo: ' + message);
}

// Browser simulation functions for testing
function simulateCameraCapture() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.capture = 'environment'; // Use back camera if available
    
    input.onchange = function(event) {
        const file = event.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = function(e) {
                // Convert to base64 and remove data URL prefix
                const base64 = e.target.result.split(',')[1];
                onPhotoSuccess(base64);
            };
            reader.readAsDataURL(file);
        }
    };
    
    input.click();
}

function simulateGalleryPicker() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    
    input.onchange = function(event) {
        const file = event.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = function(e) {
                // Convert to base64 and remove data URL prefix
                const base64 = e.target.result.split(',')[1];
                onPhotoSuccess(base64);
            };
            reader.readAsDataURL(file);
        }
    };
    
    input.click();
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
}

function deleteBook() {
    if (confirm('Are you sure you want to delete this book listing?\n\nThis action cannot be undone.')) {
        let listings = JSON.parse(localStorage.getItem('bookListings') || '[]');
        listings = listings.filter(book => book.id !== bookId);
        localStorage.setItem('bookListings', JSON.stringify(listings));
        
        alert('Book deleted successfully!');
        window.location.href = 'sell.html';
    }
}

function showBookNotFound() {
    document.getElementById('loadingState').style.display = 'none';
    document.getElementById('bookNotFound').style.display = 'block';
}

// Utility function
function getUserId() {
    let userId = localStorage.getItem('userId');
    if (!userId) {
        userId = 'user_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
        localStorage.setItem('userId', userId);
    }
    return userId;
}
