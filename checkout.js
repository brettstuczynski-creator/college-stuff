import { supabase } from './supabase-client.js';
import { initializeCartButton, updateCartCount } from './cart-utils.js';

const mobileMenuBtn = document.getElementById('mobileMenuBtn');
const mainNav = document.getElementById('mainNav');
let cartItems = [];

if (mobileMenuBtn) {
  mobileMenuBtn.addEventListener('click', () => {
    mainNav.classList.toggle('active');
  });
}

initializeCartButton();

const urlParams = new URLSearchParams(window.location.search);
const bookId = urlParams.get('id');

async function loadCartItems() {
  try {
    const localCart = JSON.parse(localStorage.getItem('cart') || '[]');
    cartItems = localCart;
  } catch (error) {
    console.error('Error loading cart:', error);
    cartItems = [];
  }
}

function calculateCartTotal() {
  const totalBooks = cartItems.reduce((sum, item) => {
    // Only count items in "Books" category
    if (item.title && (item.title.includes('Brie Mine') || item.title.includes('Glory Riders') || item.title.includes('Sorcerer'))) {
      return sum + item.quantity;
    }
    return sum;
  }, 0);

  // Check for notebook promotion
  const notebookCount = cartItems.reduce((sum, item) => {
    if (item.title === 'Premium Notebook') {
      return sum + item.quantity;
    }
    return sum;
  }, 0);

  let subtotal = cartItems.reduce((total, item) => {
    // If stickers and customer has 2+ notebooks, make stickers free
    if (item.title === 'Book Lover Stickers' && notebookCount >= 2) {
      return total; // Don't add sticker price
    }
    return total + (item.price * item.quantity);
  }, 0);

  if (totalBooks >= 3) {
    return subtotal * 0.70; // Apply 30% discount
  }

  return subtotal;
}

async function displayCheckoutForm() {
  const checkoutFormDiv = document.querySelector('.checkout-form');
  const totalItems = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const goToCartBtn = document.createElement('button');
  goToCartBtn.type = 'button';
  goToCartBtn.className = 'btn btn-secondary';
  goToCartBtn.style.cssText = 'width: 100%; padding: 1rem; margin-bottom: 1rem; background-color: white; color: var(--primary-green); border: 2px solid var(--primary-green);';
  goToCartBtn.textContent = `View Cart (${totalItems} items)`;
  goToCartBtn.addEventListener('click', () => {
    showCartModal();
  });

  checkoutFormDiv.parentElement.insertBefore(goToCartBtn, checkoutFormDiv);
}

function showCartModal() {
  if (cartItems.length === 0) {
    alert('Your cart is empty');
    return;
  }

  const modal = document.createElement('div');
  modal.className = 'modal';
  modal.style.display = 'flex';
  modal.id = 'cartModal';

  // Check for notebook promotion (2+ notebooks = free stickers)
  const notebookCount = cartItems.reduce((sum, item) => {
    if (item.title === 'Premium Notebook') {
      return sum + item.quantity;
    }
    return sum;
  }, 0);

  const hasStickersInCart = cartItems.some(item => item.title === 'Book Lover Stickers');
  const qualifiesForFreeStickers = notebookCount >= 2 && !hasStickersInCart;

  const totalBooks = cartItems.reduce((sum, item) => {
    // Only count items in "Books" category
    if (item.title && (item.title.includes('Brie Mine') || item.title.includes('Glory Riders') || item.title.includes('Sorcerer'))) {
      return sum + item.quantity;
    }
    return sum;
  }, 0);
  const has3BooksDiscount = totalBooks >= 3;

  const originalSubtotal = cartItems.reduce((total, item) => total + (item.price * item.quantity), 0);

  let cartTotal = cartItems.reduce((total, item) => {
    // If stickers and customer has 2+ notebooks, make stickers free
    if (item.title === 'Book Lover Stickers' && notebookCount >= 2) {
      return total; // Don't add sticker price
    }
    return total + (item.price * item.quantity);
  }, 0);

  let discount = 0;
  let stickerDiscount = 0;

  // Calculate sticker discount for display
  if (hasStickersInCart && notebookCount >= 2) {
    const stickersItem = cartItems.find(item => item.title === 'Book Lover Stickers');
    if (stickersItem) {
      stickerDiscount = stickersItem.price * stickersItem.quantity;
    }
  }

  if (has3BooksDiscount) {
    discount = cartTotal * 0.30; // 30% off
    cartTotal = cartTotal - discount;
  }

  const shipping = 5.99;
  const tax = cartTotal * 0.08;
  const total = cartTotal + shipping + tax;

  const cartHTML = cartItems.map((item, index) => `
    <div style="padding: 1rem; border-bottom: 1px solid #eee; display: flex; justify-content: space-between; align-items: center;">
      <div style="flex: 1;">
        <img src="${item.image_url}" alt="${item.title}" style="width: 60px; height: 80px; object-fit: cover; border-radius: 4px; margin-right: 1rem; float: left;" />
        <div>
          <p style="font-weight: 700; margin-bottom: 0.25rem;">${item.title}</p>
          <p style="color: var(--text-light); font-size: 0.9rem;">by ${item.author}</p>
          <p style="margin-top: 0.5rem;">Qty: ${item.quantity} x $${item.price.toFixed(2)}</p>
        </div>
      </div>
      <p style="font-weight: 700;">$${(item.price * item.quantity).toFixed(2)}</p>
    </div>
  `).join('');

  modal.innerHTML = `
    <div class="modal-content" style="max-width: 700px;">
      <button class="modal-close" onclick="document.getElementById('cartModal').remove()">&times;</button>
      <h2>Shopping Cart (${cartItems.length} ${cartItems.length === 1 ? 'item' : 'items'})</h2>
      <div style="max-height: 400px; overflow-y: auto; margin: 1.5rem 0;">
        ${cartHTML}
        ${qualifiesForFreeStickers ? `
          <div style="padding: 1rem; background-color: #d4edda; border: 2px solid #28a745; border-radius: 6px; margin: 1rem; text-align: center;">
            <p style="color: #155724; font-weight: 700; margin: 0 0 0.5rem 0;">🎁 FREE STICKERS Available!</p>
            <p style="color: #155724; font-size: 0.9rem; margin: 0 0 1rem 0;">You have ${notebookCount} notebooks! Add our Book Lover Stickers for FREE!</p>
            <button class="btn btn-primary" style="padding: 0.75rem 1.5rem;" onclick="window.addFreeStickers()">Add Free Stickers to Cart</button>
          </div>
        ` : notebookCount === 1 ? `
          <div style="padding: 1rem; background-color: #fff3cd; border: 2px solid #ffc107; border-radius: 6px; margin: 1rem; text-align: center;">
            <p style="color: #856404; font-weight: 700; margin: 0;">Add 1 more notebook to get FREE stickers! (Normally $4.99)</p>
          </div>
        ` : ''}
      </div>
      <div style="padding: 1.5rem; background-color: var(--light-green); border-radius: 8px;">
        ${has3BooksDiscount ? `
          <div style="padding: 1rem; background-color: #d4edda; border: 2px solid #28a745; border-radius: 6px; margin-bottom: 1rem; text-align: center;">
            <p style="color: #155724; font-weight: 700; margin: 0;">🎉 30% OFF Applied! You have ${totalBooks} books in your cart!</p>
          </div>
        ` : totalBooks === 2 ? `
          <div style="padding: 1rem; background-color: #fff3cd; border: 2px solid #ffc107; border-radius: 6px; margin-bottom: 1rem; text-align: center;">
            <p style="color: #856404; font-weight: 700; margin: 0;">Add 1 more book to get 30% OFF your entire order!</p>
          </div>
        ` : totalBooks === 1 ? `
          <div style="padding: 1rem; background-color: #fff3cd; border: 2px solid #ffc107; border-radius: 6px; margin-bottom: 1rem; text-align: center;">
            <p style="color: #856404; font-weight: 700; margin: 0;">Add 2 more books to get 30% OFF your entire order!</p>
          </div>
        ` : ''}
        <div style="display: flex; justify-content: space-between; margin-bottom: 0.5rem;">
          <span>Subtotal:</span>
          <span style="font-weight: 600;">$${originalSubtotal.toFixed(2)}</span>
        </div>
        ${stickerDiscount > 0 ? `
          <div style="display: flex; justify-content: space-between; margin-bottom: 0.5rem; color: #28a745;">
            <span style="font-weight: 600;">Free Stickers Discount:</span>
            <span style="font-weight: 600;">-$${stickerDiscount.toFixed(2)}</span>
          </div>
        ` : ''}
        ${has3BooksDiscount ? `
          <div style="display: flex; justify-content: space-between; margin-bottom: 0.5rem; color: #28a745;">
            <span style="font-weight: 600;">Book Discount (30% OFF):</span>
            <span style="font-weight: 600;">-$${discount.toFixed(2)}</span>
          </div>
          <div style="display: flex; justify-content: space-between; margin-bottom: 0.5rem;">
            <span>Discounted Subtotal:</span>
            <span style="font-weight: 600;">$${cartTotal.toFixed(2)}</span>
          </div>
        ` : stickerDiscount > 0 ? `
          <div style="display: flex; justify-content: space-between; margin-bottom: 0.5rem;">
            <span>Adjusted Subtotal:</span>
            <span style="font-weight: 600;">$${cartTotal.toFixed(2)}</span>
          </div>
        ` : ''}
        <div style="display: flex; justify-content: space-between; margin-bottom: 0.5rem;">
          <span>Shipping:</span>
          <span style="font-weight: 600;">$${shipping.toFixed(2)}</span>
        </div>
        <div style="display: flex; justify-content: space-between; margin-bottom: 0.5rem;">
          <span>Tax (8%):</span>
          <span style="font-weight: 600;">$${tax.toFixed(2)}</span>
        </div>
        <div style="display: flex; justify-content: space-between; padding-top: 1rem; border-top: 2px solid var(--primary-green); margin-top: 1rem;">
          <span style="font-size: 1.25rem; font-weight: 700;">Total:</span>
          <span style="font-size: 1.25rem; font-weight: 700; color: var(--primary-green);">$${total.toFixed(2)}</span>
        </div>
      </div>
      <button style="width: 100%; padding: 1rem; margin-top: 1rem;" class="btn btn-primary" onclick="document.getElementById('cartModal').remove()">Close</button>
    </div>
  `;

  document.body.appendChild(modal);

  modal.querySelector('.modal-close').addEventListener('click', () => {
    modal.remove();
  });

  modal.addEventListener('click', (e) => {
    if (e.target === modal) modal.remove();
  });
}

async function loadBookDetails() {
  await loadCartItems();

  if (!bookId) {
    const bookDetailsContainer = document.getElementById('bookDetails');
    bookDetailsContainer.innerHTML = '';
    await displayCheckoutForm();
    return;
  }

  try {
    const { data: book, error } = await supabase
      .from('books')
      .select('*')
      .eq('id', bookId)
      .maybeSingle();

    if (error) throw error;

    if (!book) {
      window.location.href = '/gallery.html';
      return;
    }

    const bookDetailsContainer = document.getElementById('bookDetails');
    const orderSummaryContainer = document.getElementById('orderSummary');

    const shipping = 5.99;
    const tax = book.price * 0.08;
    const total = book.price + shipping + tax;

    bookDetailsContainer.innerHTML = `
      <div class="book-checkout-details">
        <img src="${book.image_url}" alt="${book.title}" class="book-checkout-image" />
        <div class="book-checkout-info">
          <h2>${book.title}</h2>
          <p><strong>Author:</strong> ${book.author}</p>
          <p><strong>Category:</strong> ${book.category}</p>
          <p style="margin-top: 1rem;">${book.description}</p>
          <p style="font-size: 1.75rem; color: var(--primary-green); font-weight: 700; margin-top: 1rem;">
            $${book.price.toFixed(2)}
          </p>
        </div>
      </div>
    `;

    orderSummaryContainer.innerHTML = `
      <h3 style="margin-bottom: 1rem;">Order Summary</h3>
      <div class="summary-row">
        <span>Book Price:</span>
        <span>$${book.price.toFixed(2)}</span>
      </div>
      <div class="summary-row">
        <span>Shipping:</span>
        <span>$${shipping.toFixed(2)}</span>
      </div>
      <div class="summary-row">
        <span>Tax:</span>
        <span>$${tax.toFixed(2)}</span>
      </div>
      <div class="summary-row total">
        <span>Total:</span>
        <span>$${total.toFixed(2)}</span>
      </div>
    `;

    await displayCheckoutForm();
  } catch (error) {
    console.error('Error loading book details:', error);
    alert('Error loading book details. Redirecting to gallery.');
    window.location.href = '/gallery.html';
  }
}

const checkoutForm = document.getElementById('checkoutForm');
checkoutForm.addEventListener('submit', (e) => {
  e.preventDefault();
  localStorage.removeItem('cart');
  alert('Thank you for your purchase! Your order has been placed successfully.');
  window.location.href = '/';
});

const newsletterForm = document.getElementById('newsletterForm');
const newsletterMessage = document.getElementById('newsletterMessage');

newsletterForm.addEventListener('submit', async (e) => {
  e.preventDefault();

  const email = document.getElementById('newsletterEmail').value;

  try {
    const { error } = await supabase
      .from('newsletter_subscribers')
      .insert([{ email }]);

    if (error) {
      if (error.code === '23505') {
        newsletterMessage.innerHTML = '<p class="error-message">This email is already subscribed!</p>';
      } else {
        throw error;
      }
    } else {
      newsletterMessage.innerHTML = '<p class="success-message">Thank you for subscribing!</p>';
      newsletterForm.reset();
    }
  } catch (error) {
    console.error('Error subscribing:', error);
    newsletterMessage.innerHTML = '<p class="error-message">An error occurred. Please try again.</p>';
  }

  setTimeout(() => {
    newsletterMessage.innerHTML = '';
  }, 5000);
});

loadBookDetails();
