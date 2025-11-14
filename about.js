import { supabase } from './supabase-client.js';
import { initializeCartButton } from './cart-utils.js';

const mobileMenuBtn = document.getElementById('mobileMenuBtn');
const mainNav = document.getElementById('mainNav');

if (mobileMenuBtn) {
  mobileMenuBtn.addEventListener('click', () => {
    mainNav.classList.toggle('active');
  });
}

initializeCartButton();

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
