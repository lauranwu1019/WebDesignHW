'use strict';
const grid = document.querySelector('#product-grid');
let cart = readCart();

function updateCartCount() {
  const quantity = [...cart.values()].reduce((total, count) => total + count, 0);
  document.querySelectorAll('[data-cart-count]').forEach(el => {
    el.textContent = String(quantity);
  });
}

if (window.location.hash === '#checkout') {
  window.location.replace(document.querySelector('[data-open-cart]').href);
}

function renderProducts(filter = 'all') {
  const visible = products.filter(product => filter === 'all' || product.category === filter);
  grid.innerHTML = visible.map(product => `
    <article class="product">
      <div class="product-image">
        <div class="product-photo photo-${product.art}" role="img" aria-label="${product.name}"></div>
        <span class="product-label">${product.label}</span>
      </div>
      <h3>${product.name}</h3>
      <p>${product.detail}</p>
      <div class="product-bottom">
        <span class="price"><small>NT$</small>${product.price}</span>
        <button data-product="${product.id}" aria-label="選購${product.name}">加入購物車</button>
      </div>
    </article>`).join('');
}

const filters = document.querySelectorAll('[data-filter]');
filters.forEach(button => button.addEventListener('click', () => {
  filters.forEach(filter => {
    const active = filter === button;
    filter.classList.toggle('active', active);
    filter.setAttribute('aria-pressed', String(active));
  });
  renderProducts(button.dataset.filter);
}));

const cartFeedback = document.querySelector('#cart-feedback');
let cartFeedbackTimer;
grid.addEventListener('click', event => {
  const button = event.target.closest('[data-product]');
  if (!button) return;
  const product = products.find(item => item.id === button.dataset.product);
  if (!product) return;

  cart = readCart();
  const quantity = (cart.get(product.id) || 0) + 1;
  cart.set(product.id, quantity);
  if (!saveCart(cart)) {
    cartFeedback.textContent = '目前無法保存購物車，請確認瀏覽器允許網站儲存資料。';
    return;
  }
  updateCartCount();
  cartFeedback.textContent = `${product.name}已加入購物車（${quantity} 件）`;
  clearTimeout(cartFeedbackTimer);
  cartFeedbackTimer = setTimeout(() => { cartFeedback.textContent = ''; }, 2800);
});
document.querySelector('#menu-toggle').addEventListener('click',()=>{const menu=document.querySelector('#shop-nav');menu.classList.toggle('open');document.querySelector('#menu-toggle').setAttribute('aria-expanded',String(menu.classList.contains('open')));});
window.addEventListener('pageshow', () => {
  cart = readCart();
  updateCartCount();
});
renderProducts();
updateCartCount();

function renderMemberLink() {
  const active = getDemoMember();
  document.querySelectorAll('[data-member-link]').forEach(link => {
    link.textContent = active ? '會員中心' : '註冊會員';
  });
}
window.addEventListener('pageshow', renderMemberLink);
renderMemberLink();
