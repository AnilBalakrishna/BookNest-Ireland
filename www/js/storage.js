// BookNest Ireland - Local Storage Management

class BookStorage {
    static BOOKS_KEY = 'booknest_books';
    static USER_BOOKS_KEY = 'booknest_user_books';
    static SETTINGS_KEY = 'booknest_settings';

    // Generate unique ID for books
    static generateId() {
        return 'book_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }

    // Get all books
    static getAllBooks() {
        try {
            const books = localStorage.getItem(this.BOOKS_KEY);
            return books ? JSON.parse(books) : this.getDefaultBooks();
        } catch (error) {
            console.error('Error loading books:', error);
            return this.getDefaultBooks();
        }
    }

    // Get user's books
    static getUserBooks() {
        try {
            const userBooks = localStorage.getItem(this.USER_BOOKS_KEY);
            return userBooks ? JSON.parse(userBooks) : [];
        } catch (error) {
            console.error('Error loading user books:', error);
            return [];
        }
    }

    // Save a book
    static saveBook(bookData) {
        try {
            const books = this.getAllBooks();
            const userBooks = this.getUserBooks();
            
            // Add ID and timestamp
            bookData.id = this.generateId();
            bookData.dateAdded = new Date().toISOString();
            bookData.status = 'available';
            bookData.views = 0;
            bookData.isUserBook = true;

            // Add to both collections
            books.push(bookData);
            userBooks.push(bookData);

            localStorage.setItem(this.BOOKS_KEY, JSON.stringify(books));
            localStorage.setItem(this.USER_BOOKS_KEY, JSON.stringify(userBooks));

            return bookData;
        } catch (error) {
            console.error('Error saving book:', error);
            throw new Error('Failed to save book');
        }
    }

    // Update a book
    static updateBook(bookId, updates) {
        try {
            const books = this.getAllBooks();
            const userBooks = this.getUserBooks();

            // Update in main books collection
            const bookIndex = books.findIndex(book => book.id === bookId);
            if (bookIndex !== -1) {
                books[bookIndex] = { ...books[bookIndex], ...updates };
                localStorage.setItem(this.BOOKS_KEY, JSON.stringify(books));
            }

            // Update in user books collection
            const userBookIndex = userBooks.findIndex(book => book.id === bookId);
            if (userBookIndex !== -1) {
                userBooks[userBookIndex] = { ...userBooks[userBookIndex], ...updates };
                localStorage.setItem(this.USER_BOOKS_KEY, JSON.stringify(userBooks));
            }

            return books[bookIndex];
        } catch (error) {
            console.error('Error updating book:', error);
            throw new Error('Failed to update book');
        }
    }

    // Delete a book
    static deleteBook(bookId) {
        try {
            const books = this.getAllBooks();
            const userBooks = this.getUserBooks();

            // Remove from main books collection
            const filteredBooks = books.filter(book => book.id !== bookId);
            localStorage.setItem(this.BOOKS_KEY, JSON.stringify(filteredBooks));

            // Remove from user books collection
            const filteredUserBooks = userBooks.filter(book => book.id !== bookId);
            localStorage.setItem(this.USER_BOOKS_KEY, JSON.stringify(filteredUserBooks));

            return true;
        } catch (error) {
            console.error('Error deleting book:', error);
            throw new Error('Failed to delete book');
        }
    }

    // Get a specific book
    static getBook(bookId) {
        try {
            const books = this.getAllBooks();
            const book = books.find(book => book.id === bookId);
            
            if (book) {
                // Increment view count
                book.views = (book.views || 0) + 1;
                this.updateBook(bookId, { views: book.views });
            }
            
            return book;
        } catch (error) {
            console.error('Error getting book:', error);
            return null;
        }
    }

    // Search books
    static searchBooks(query, filters = {}) {
        try {
            const books = this.getAllBooks();
            let filteredBooks = books.filter(book => book.status === 'available');

            // Text search
            if (query && query.trim()) {
                const searchTerm = query.toLowerCase().trim();
                filteredBooks = filteredBooks.filter(book =>
                    book.title.toLowerCase().includes(searchTerm) ||
                    book.author.toLowerCase().includes(searchTerm) ||
                    book.description.toLowerCase().includes(searchTerm) ||
                    book.genre.toLowerCase().includes(searchTerm)
                );
            }

            // Apply filters
            if (filters.genre && filters.genre !== '') {
                filteredBooks = filteredBooks.filter(book => book.genre === filters.genre);
            }

            if (filters.condition && filters.condition !== '') {
                filteredBooks = filteredBooks.filter(book => book.condition === filters.condition);
            }

            if (filters.location && filters.location !== '') {
                filteredBooks = filteredBooks.filter(book => book.location === filters.location);
            }

            if (filters.priceRange && filters.priceRange !== '') {
                const [min, max] = filters.priceRange.split('-').map(p => p.replace('+', ''));
                filteredBooks = filteredBooks.filter(book => {
                    const price = parseFloat(book.price);
                    if (max) {
                        return price >= parseFloat(min) && price <= parseFloat(max);
                    } else {
                        return price >= parseFloat(min);
                    }
                });
            }

            return filteredBooks;
        } catch (error) {
            console.error('Error searching books:', error);
            return [];
        }
    }

    // Generate SVG book covers
    static generateBookCover(title, author, color1 = '#169B62', color2 = '#0F7A4A') {
        const svg = `
            <svg width="300" height="400" xmlns="http://www.w3.org/2000/svg">
                <defs>
                    <linearGradient id="bookGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" style="stop-color:${color1};stop-opacity:1" />
                        <stop offset="100%" style="stop-color:${color2};stop-opacity:1" />
                    </linearGradient>
                </defs>
                <rect width="300" height="400" fill="url(#bookGrad)" rx="10" ry="10"/>
                <rect x="20" y="0" width="8" height="400" fill="rgba(0,0,0,0.2)" rx="4" ry="4"/>
                <rect x="280" y="20" width="15" height="360" fill="#f8f9fa" rx="3" ry="3"/>
                <rect x="275" y="25" width="15" height="350" fill="#ffffff" rx="3" ry="3"/>
                <rect x="40" y="80" width="220" height="50" fill="rgba(255,255,255,0.9)" rx="5" ry="5"/>
                <text x="150" y="110" font-family="Arial, sans-serif" font-size="18" font-weight="bold" fill="${color2}" text-anchor="middle">${title.length > 15 ? title.substring(0, 15) + '...' : title}</text>
                <text x="150" y="130" font-family="Arial, sans-serif" font-size="14" fill="${color2}" text-anchor="middle">${author.length > 20 ? author.substring(0, 20) + '...' : author}</text>
                <g transform="translate(150,200)">
                    <circle cx="-12" cy="-8" r="10" fill="#FFC107"/>
                    <circle cx="12" cy="-8" r="10" fill="#FFC107"/>
                    <circle cx="0" cy="8" r="10" fill="#FFC107"/>
                    <rect x="-1.5" y="12" width="3" height="16" fill="#28A745"/>
                </g>
                <circle cx="80" cy="300" r="2" fill="rgba(255,255,255,0.5)"/>
                <circle cx="220" cy="310" r="2" fill="rgba(255,255,255,0.5)"/>
                <circle cx="150" cy="320" r="1.5" fill="rgba(255,255,255,0.4)"/>
            </svg>
        `;
        return 'data:image/svg+xml;base64,' + btoa(svg);
    }

    // Get default sample books with generated covers
    static getDefaultBooks() {
        return [
            {
                id: 'sample_1',
                title: 'Ulysses',
                author: 'James Joyce',
                price: '15.00',
                condition: 'Very Good',
                location: 'Dublin City Centre',
                genre: 'Irish Literature',
                description: 'Classic Irish literature masterpiece by James Joyce. Well-maintained copy with minor shelf wear. A cornerstone of modern literature.',
                isbn: '978-0486452333',
                publishYear: 1922,
                images: [this.generateBookCover('Ulysses', 'James Joyce', '#169B62', '#0F7A4A')],
                dateAdded: '2024-07-15T10:30:00Z',
                status: 'available',
                views: 45,
                isUserBook: false
            },
            {
                id: 'sample_2',
                title: 'Normal People',
                author: 'Sally Rooney',
                price: '12.50',
                condition: 'Like New',
                location: 'Dublin South',
                genre: 'Fiction',
                description: 'Contemporary Irish fiction by Sally Rooney. Excellent condition, read only once. A compelling story of young love and friendship.',
                isbn: '978-0571334650',
                publishYear: 2018,
                images: [this.generateBookCover('Normal People', 'Sally Rooney', '#FF6B35', '#E85D2E')],
                dateAdded: '2024-07-20T14:15:00Z',
                status: 'available',
                views: 32,
                isUserBook: false
            },
            {
                id: 'sample_3',
                title: 'The Picture of Dorian Gray',
                author: 'Oscar Wilde',
                price: '8.00',
                condition: 'Good',
                location: 'Dublin North',
                genre: 'Irish Literature',
                description: 'Classic Victorian novel by Oscar Wilde. Some yellowing of pages but still readable. Beautiful prose and timeless themes.',
                isbn: '978-0141439570',
                publishYear: 1890,
                images: [this.generateBookCover('The Picture of Dorian Gray', 'Oscar Wilde', '#FFC107', '#FF9800')],
                dateAdded: '2024-07-18T09:45:00Z',
                status: 'available',
                views: 28,
                isUserBook: false
            },
            {
                id: 'sample_4',
                title: 'Conversations with Friends',
                author: 'Sally Rooney',
                price: '10.00',
                condition: 'Very Good',
                location: 'Dublin West',
                genre: 'Fiction',
                description: 'Sally Rooney\'s debut novel. Great condition with minimal wear. Explores complex relationships and modern life.',
                isbn: '978-0571333134',
                publishYear: 2017,
                images: [this.generateBookCover('Conversations with Friends', 'Sally Rooney', '#28A745', '#1E7E34')],
                dateAdded: '2024-07-22T16:20:00Z',
                status: 'available',
                views: 19,
                isUserBook: false
            },
            {
                id: 'sample_5',
                title: 'The Dubliners',
                author: 'James Joyce',
                price: '6.50',
                condition: 'Fair',
                location: 'Dublin City Centre',
                genre: 'Irish Literature',
                description: 'Collection of short stories set in Dublin by James Joyce. Older edition with some wear but all stories intact.',
                isbn: '978-0486268701',
                publishYear: 1914,
                images: [this.generateBookCover('The Dubliners', 'James Joyce', '#2C3E50', '#34495E')],
                dateAdded: '2024-07-14T11:00:00Z',
                status: 'available',
                views: 37,
                isUserBook: false
            },
            {
                id: 'sample_6',
                title: 'The Táin',
                author: 'Thomas Kinsella',
                price: '20.00',
                condition: 'Like New',
                location: 'Dublin East',
                genre: 'History',
                description: 'Irish epic translated by Thomas Kinsella. Beautiful hardcover edition in excellent condition. A cornerstone of Irish mythology.',
                isbn: '978-0192801340',
                publishYear: 1969,
                images: [this.generateBookCover('The Táin', 'Thomas Kinsella', '#8E44AD', '#732D91')],
                dateAdded: '2024-07-21T13:30:00Z',
                status: 'available',
                views: 15,
                isUserBook: false
            },
            {
                id: 'sample_7',
                title: 'Angela\'s Ashes',
                author: 'Frank McCourt',
                price: '9.00',
                condition: 'Good',
                location: 'Dublin South',
                genre: 'Biography',
                description: 'Pulitzer Prize-winning memoir by Frank McCourt. Some wear on cover but pages are clean. Moving story of Irish childhood.',
                isbn: '978-0684842677',
                publishYear: 1996,
                images: [this.generateBookCover('Angela\'s Ashes', 'Frank McCourt', '#E74C3C', '#C0392B')],
                dateAdded: '2024-07-19T08:20:00Z',
                status: 'available',
                views: 22,
                isUserBook: false
            },
            {
                id: 'sample_8',
                title: 'Brooklyn',
                author: 'Colm Tóibín',
                price: '11.00',
                condition: 'Very Good',
                location: 'Dublin West',
                genre: 'Fiction',
                description: 'Beautiful novel about Irish immigration to America. Minor shelf wear but excellent condition overall. Emotionally powerful.',
                isbn: '978-0143118909',
                publishYear: 2009,
                images: [this.generateBookCover('Brooklyn', 'Colm Tóibín', '#3498DB', '#2980B9')],
                dateAdded: '2024-07-23T12:45:00Z',
                status: 'available',
                views: 41,
                isUserBook: false
            }
        ];
    }

    // Initialize storage with default data if empty
    static initialize() {
        try {
            const existingBooks = localStorage.getItem(this.BOOKS_KEY);
            if (!existingBooks) {
                localStorage.setItem(this.BOOKS_KEY, JSON.stringify(this.getDefaultBooks()));
            }

            const existingUserBooks = localStorage.getItem(this.USER_BOOKS_KEY);
            if (!existingUserBooks) {
                localStorage.setItem(this.USER_BOOKS_KEY, JSON.stringify([]));
            }
        } catch (error) {
            console.error('Error initializing storage:', error);
        }
    }

    // Clear all data (for testing)
    static clearAll() {
        try {
            localStorage.removeItem(this.BOOKS_KEY);
            localStorage.removeItem(this.USER_BOOKS_KEY);
            localStorage.removeItem(this.SETTINGS_KEY);
        } catch (error) {
            console.error('Error clearing storage:', error);
        }
    }
}

// Initialize storage when the script loads
BookStorage.initialize();