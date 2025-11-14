import { supabase } from './supabase-client.js';

export async function updateCartCount() {
  try {
    const cartCountElement = document.getElementById('cartCount');
    if (!cartCountElement) return;

    const localCart = JSON.parse(localStorage.getItem('cart') || '[]');
    const totalItems = localCart.reduce((sum, item) => sum + item.quantity, 0);
    cartCountElement.textContent = totalItems;
  } catch (error) {
    console.error('Error updating cart count:', error);
  }
}

export async function showCartModal() {
  try {
    const localCart = JSON.parse(localStorage.getItem('cart') || '[]');

    if (!localCart || localCart.length === 0) {
      alert('Your cart is empty');
      return;
    }

    const items = localCart;

    // Check for notebook promotion (2+ notebooks = free stickers)
    const notebookCount = items.reduce((sum, item) => {
      if (item.title === 'Premium Notebook') {
        return sum + item.quantity;
      }
      return sum;
    }, 0);

    const hasStickersInCart = items.some(item => item.title === 'Book Lover Stickers');
    const qualifiesForFreeStickers = notebookCount >= 2 && !hasStickersInCart;

    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.style.display = 'flex';
    modal.id = 'cartModal';

    const cartHTML = items.map((item, index) => `
      <div style="padding: 1rem; border-bottom: 1px solid #eee; display: flex; justify-content: space-between; align-items: center;">
        <div style="flex: 1;">
          <img src="${item.image_url}" alt="${item.title}" style="width: 60px; height: 80px; object-fit: cover; border-radius: 4px; margin-right: 1rem; float: left;" />
          <div>
            <p style="font-weight: 700; margin-bottom: 0.25rem;">${item.title}</p>
            <p style="color: var(--text-light); font-size: 0.9rem;">by ${item.author}</p>
            <p style="margin-top: 0.5rem;">Qty: ${item.quantity} x $${item.price.toFixed(2)}</p>
          </div>
        </div>
        <div style="display: flex; flex-direction: column; align-items: flex-end; gap: 0.5rem;">
          <p style="font-weight: 700; font-size: 1.1rem; color: var(--primary-green);">$${(item.price * item.quantity).toFixed(2)}</p>
          <button class="btn" style="background-color: #e74c3c; color: white; padding: 0.5rem 1rem; font-size: 0.85rem;" onclick="window.removeFromCart(${index})">Remove</button>
        </div>
      </div>
    `).join('');

    // Calculate totals and check for discounts
    const totalBooks = items.reduce((sum, item) => {
      // Only count items in "Books" category
      if (item.title && (item.title.includes('Brie Mine') || item.title.includes('Glory Riders') || item.title.includes('Sorcerer'))) {
        return sum + item.quantity;
      }
      return sum;
    }, 0);
    const has3BooksDiscount = totalBooks >= 3;

    const originalSubtotal = items.reduce((total, item) => total + (item.price * item.quantity), 0);

    let cartTotal = items.reduce((total, item) => {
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
      const stickersItem = items.find(item => item.title === 'Book Lover Stickers');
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

    modal.innerHTML = `
      <div class="modal-content" style="max-width: 700px;">
        <button class="modal-close" onclick="document.getElementById('cartModal').remove()">&times;</button>
        <h2 style="margin-bottom: 1.5rem;">Shopping Cart (${items.length} ${items.length === 1 ? 'item' : 'items'})</h2>
        <div style="max-height: 400px; overflow-y: auto; margin-bottom: 1.5rem;">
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
        <button style="width: 100%; padding: 1rem; margin-top: 1.5rem; font-size: 1.1rem;" class="btn btn-primary" onclick="window.location.href='/checkout.html'">Proceed to Checkout</button>
        <button style="width: 100%; padding: 1rem; margin-top: 0.5rem; font-size: 1rem; background-color: white; color: var(--primary-green); border: 2px solid var(--primary-green);" class="btn" onclick="document.getElementById('cartModal').remove()">Continue Shopping</button>
      </div>
    `;

    document.body.appendChild(modal);

    modal.addEventListener('click', (e) => {
      if (e.target === modal) modal.remove();
    });
  } catch (error) {
    console.error('Error showing cart:', error);
    alert('Failed to load cart');
  }
}

export async function removeFromCart(index) {
  try {
    const localCart = JSON.parse(localStorage.getItem('cart') || '[]');
    localCart.splice(index, 1);
    localStorage.setItem('cart', JSON.stringify(localCart));

    const modal = document.getElementById('cartModal');
    if (modal) modal.remove();

    await updateCartCount();
    alert('Item removed from cart');
  } catch (error) {
    console.error('Error removing from cart:', error);
    alert('Failed to remove item');
  }
}

window.removeFromCart = removeFromCart;

export async function addFreeStickers() {
  try {
    const localCart = JSON.parse(localStorage.getItem('cart') || '[]');

    // Add stickers to cart
    const stickersData = {
      id: '7b0aa842-ac25-4dcf-af5d-aa9d1bc1f21b',
      title: 'Book Lover Stickers',
      author: 'Book Haven',
      price: 4.99,
      image_url: 'images/Client3_Stickers.png',
      description: 'Set of decorative stickers for book lovers.',
      quantity: 1
    };

    localCart.push(stickersData);
    localStorage.setItem('cart', JSON.stringify(localCart));

    // Close and reopen cart modal
    const modal = document.getElementById('cartModal');
    if (modal) modal.remove();

    await updateCartCount();
    showCartModal();
  } catch (error) {
    console.error('Error adding free stickers:', error);
    alert('Failed to add stickers to cart');
  }
}

window.addFreeStickers = addFreeStickers;

export function initializeCartButton() {
  const cartButton = document.getElementById('cartButton');
  if (cartButton) {
    cartButton.addEventListener('click', showCartModal);
  }
  updateCartCount();
}
