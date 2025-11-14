import { supabase } from './supabase-client.js';
import { initializeCartButton, updateCartCount } from './cart-utils.js';

const mobileMenuBtn = document.getElementById('mobileMenuBtn');
const mainNav = document.getElementById('mainNav');
let currentBookId = null;
let quantity = 1;

if (mobileMenuBtn) {
  mobileMenuBtn.addEventListener('click', () => {
    mainNav.classList.toggle('active');
  });
}

initializeCartButton();

const modal = document.getElementById('bookModal');
const closeModal = document.getElementById('closeModal');

if (closeModal) {
  closeModal.addEventListener('click', () => {
    modal.style.display = 'none';
    quantity = 1;
  });
}

if (modal) {
  modal.addEventListener('click', (e) => {
    if (e.target === modal) {
      modal.style.display = 'none';
      quantity = 1;
    }
  });
}

async function openBookModal(bookId) {
  currentBookId = bookId;
  quantity = 1;

  try {
    const { data: book, error } = await supabase
      .from('books')
      .select('*')
      .eq('id', bookId)
      .maybeSingle();

    if (error) throw error;
    if (!book) return;

    const bookDetailsDiv = document.getElementById('bookDetails');
    bookDetailsDiv.innerHTML = `
      <img src="${book.image_url}" alt="${book.title}" />
      <h2>${book.title}</h2>
      <p class="author">by ${book.author}</p>
      <p class="price">$${book.price.toFixed(2)}</p>
      <p class="description">${book.description}</p>
      <div class="quantity-control">
        <button id="decreaseQty">−</button>
        <span class="quantity-display" id="quantityDisplay">1</span>
        <button id="increaseQty">+</button>
      </div>
      <button class="btn btn-primary" style="width: 100%; padding: 1rem;" id="addToCartBtn">Add to Cart</button>
    `;

    document.getElementById('decreaseQty').addEventListener('click', () => {
      if (quantity > 1) quantity--;
      document.getElementById('quantityDisplay').textContent = quantity;
    });

    document.getElementById('increaseQty').addEventListener('click', () => {
      quantity++;
      document.getElementById('quantityDisplay').textContent = quantity;
    });

    document.getElementById('addToCartBtn').addEventListener('click', () => addToCart(book));

    modal.style.display = 'flex';
  } catch (error) {
    console.error('Error opening book modal:', error);
  }
}

async function addToCart(book) {
  try {
    const localCart = JSON.parse(localStorage.getItem('cart') || '[]');

    const existingItemIndex = localCart.findIndex(item => item.id === book.id);

    if (existingItemIndex !== -1) {
      localCart[existingItemIndex].quantity += quantity;
    } else {
      localCart.push({
        id: book.id,
        title: book.title,
        author: book.author,
        price: book.price,
        image_url: book.image_url,
        description: book.description,
        quantity: quantity
      });
    }

    localStorage.setItem('cart', JSON.stringify(localCart));

    alert(`Added ${quantity} ${quantity > 1 ? 'copies' : 'copy'} to cart!`);
    modal.style.display = 'none';
    quantity = 1;
    updateCartCount();
  } catch (error) {
    console.error('Error adding to cart:', error);
    alert('Failed to add to cart');
  }
}

async function loadAllBooks() {
  const allBooksContainer = document.getElementById('allBooks');
  if (!allBooksContainer) return;

  try {
    const { data: books, error } = await supabase
      .from('books')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;

    if (books && books.length > 0) {
      allBooksContainer.innerHTML = books
        .map(
          (book) => `
        <div class="book-card" onclick="window.openBookModal('${book.id}')">
          <img src="${book.image_url}" alt="${book.title}" class="book-image" />
          <div class="book-info">
            <h3>${book.title}</h3>
            <p class="book-author">by ${book.author}</p>
            <div class="book-footer">
              <span class="book-price">$${book.price.toFixed(2)}</span>
              <button class="btn btn-primary">View Details</button>
            </div>
          </div>
        </div>
      `
        )
        .join('');
    } else {
      allBooksContainer.innerHTML = '<p>No books available at this time.</p>';
    }
  } catch (error) {
    console.error('Error loading books:', error);
    allBooksContainer.innerHTML = '<p>Error loading books. Please try again later.</p>';
  }
}

window.openBookModal = openBookModal;

loadAllBooks();
