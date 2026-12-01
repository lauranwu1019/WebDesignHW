'use strict';
const checkoutPage = document.querySelector('#checkout-page');
const progress = document.querySelector('#checkout-progress');
const summaryDetails = document.querySelector('#checkout-summary');
const compactCheckout = window.matchMedia('(max-width: 700px)');
const content = document.querySelector('#lesson-content');
const checkoutParams = new URLSearchParams(location.search);
const memberUrl = 'member.html?from=checkout';
const cartMemberUrl = 'member.html?from=cart';
let currentMember = getDemoMember();
const shopUrl = 'index.html#products';
const cart = readCart();
document.querySelector('#back-to-shop').href = shopUrl;
summaryDetails.open = !compactCheckout.matches;
compactCheckout.addEventListener('change', ({matches}) => {summaryDetails.open = !matches;});

let delivery = '';
let store = '';
let payment = '';
let invoice = '';
let coupon = false;
let memberChoice = '';
const entries = () => products.filter(p=>cart.has(p.id));
const subtotal = () => entries().reduce((sum,p)=>sum+p.price*cart.get(p.id),0);
const deliveryFee = () => !delivery || subtotal() >= 999 ? 0 : delivery === 'home' ? 80 : 60;
const discount = () => coupon ? Math.min(50,subtotal()) : 0;
const steps = [
  ['購物車', renderCart],
  ['結帳資料', renderPersonal],
  ['確認訂單', renderReview],
  ['付款', renderPayment]
];

function show(view) {
  const active = steps.findIndex(([, render]) => render === view);
  progress.innerHTML = '<ol>' + steps.map(([label], index) =>
    '<li' + (index === active ? ' aria-current="step"' : '') +
    '><span aria-hidden="true">' + (active === -1 || index < active ? '✓' : index + 1) +
    '</span>' + label + '</li>'
  ).join('') + '</ol>';
  const hideSummary = !cart.size || view === renderComplete;
  checkoutPage.classList.toggle('checkout-single', hideSummary);
  summaryDetails.hidden = hideSummary;
  document.querySelector('#summary-amount').textContent =
    'NT$ ' + (active === 0 ? subtotal() : subtotal() + deliveryFee() - discount());
  document.querySelector('#summary-body').innerHTML = summary(active === 0);
  view();
  content.querySelector('h2').focus({preventScroll:true});
  if (active !== previousStep) window.scrollTo({top:0,behavior:'instant'});
  previousStep = active;
}

let previousStep = -1;
function returnToShop() {
  location.assign(shopUrl);
}

function summary(cartOnly = false){
  return `<div class="order">${entries().map(p=>`<div class="summary-line"><span>${p.name} × ${cart.get(p.id)}</span><b>NT$ ${p.price*cart.get(p.id)}</b></div>`).join('')}<div class="summary-line"><span>商品小計</span><span>NT$ ${subtotal()}</span></div>${!cartOnly&&delivery?`<div class="summary-line"><span>運費${subtotal()>=999?'（滿額免運）':''}</span><span>NT$ ${deliveryFee()}</span></div>`:''}${coupon&&!cartOnly?'<div class="summary-line"><span>優惠折抵</span><span>−NT$ '+discount()+'</span></div>':''}<div class="summary-line total" ${cartOnly ? 'hidden' : ''}><b>${delivery?'應付總額':'商品金額（未含運費）'}</b><b>NT$ ${subtotal()+deliveryFee()-discount()}</b></div></div>`;
}
function renderCart(){
  const items=entries();
  content.innerHTML=`<p class="stage-label">SHOPPING CART / 購物車</p><h2 id="checkout-title" tabindex="-1">購物車</h2>${items.length?`<p>確認商品及數量後，選擇配送與付款方式。</p><div class="cart-items">${items.map(p=>`<div class="cart-row"><div class="cart-thumb photo-${p.art}"></div><div><b>${p.name}</b><div>NT$ ${p.price} × ${cart.get(p.id)}</div><div class="quantity"><button type="button" data-change="${p.id}" data-delta="-1" aria-label="減少${p.name}數量">−</button><span>${cart.get(p.id)}</span><button type="button" data-change="${p.id}" data-delta="1" aria-label="增加${p.name}數量">＋</button><button type="button" data-remove="${p.id}">移除</button></div></div><strong>NT$ ${p.price*cart.get(p.id)}</strong></div>`).join('')}</div>
        <p class="form-note">全館滿 NT$ 999 免運；運費將依配送方式計算。</p>
    <div class="actions"><button class="outline" id="continue-shopping">繼續選購</button><button class="primary" id="checkout">前往結帳</button></div>`:`<p>購物車目前是空的，先挑選喜歡的商品吧。</p><button class="primary" id="continue-shopping">瀏覽商品</button>`}`;
  const memberLink = document.createElement('a');
  memberLink.className = 'outline cart-member';
  memberLink.href = cartMemberUrl;
  memberLink.textContent = currentMember ? '管理會員' : '註冊會員';
  const actions = content.querySelector('.actions');
  if (actions) actions.insertBefore(memberLink, content.querySelector('#checkout'));
  else content.append(memberLink);
  content.querySelector('#continue-shopping').addEventListener('click',returnToShop);
  if(items.length){
    content.querySelector('#checkout').addEventListener('click',()=>show(renderPersonal));
    content.querySelectorAll('[data-change]').forEach(b=>b.addEventListener('click',()=>{const qty=cart.get(b.dataset.change)+Number(b.dataset.delta);if(qty<1)cart.delete(b.dataset.change);else cart.set(b.dataset.change,qty);saveCart(cart);show(renderCart);}));
    content.querySelectorAll('[data-remove]').forEach(b=>b.addEventListener('click',()=>{cart.delete(b.dataset.remove);saveCart(cart);show(renderCart);}));
  }
}
function renderPersonal(){
  content.innerHTML=`<p class="stage-label">CHECKOUT / 會員與運送</p><h2 id="checkout-title" tabindex="-1">設定結帳方式</h2>
    <form autocomplete="off">
      <section class="checkout-section">
        <h3>會員專區</h3>
        <label class="field">購物方式
          <select id="member-choice" required>
            <option value="" disabled ${memberChoice===''?'selected':''}>請選擇購物方式</option>
            <option value="guest" ${memberChoice==='guest'?'selected':''}>訪客結帳</option>
            ${currentMember?`<option value="member" ${memberChoice==='member'?'selected':''}>使用已註冊會員</option>`:''}
          </select>
        </label>
        <p class="form-note"><a href="${memberUrl}">${currentMember?'管理會員':'註冊會員'}</a></p>
        <label class="coupon-check"><input type="checkbox" id="coupon" ${coupon?'checked':''}> 使用範例優惠券（折抵 NT$ 50）</label>
      </section>
      <section class="checkout-section">
        <h3>付款與運送方式</h3>
        <label class="field">配送方式
          <select id="delivery" required>
            <option value="" disabled ${delivery===''?'selected':''}>請選擇配送方式</option>
            <option value="store" ${delivery==='store'?'selected':''}>超商取貨・NT$ 60</option>
            <option value="home" ${delivery==='home'?'selected':''}>常溫宅配・NT$ 80</option>
          </select>
        </label>
        <p class="form-note">商品滿 NT$ 999 免運。</p>${delivery==='store'?`
        <label class="field">選擇超商
          <select id="store" required>
            <option value="" disabled ${store===''?'selected':''}>請選擇超商</option>
            <option value="seven" ${store==='seven'?'selected':''}>7-ELEVEN 取貨</option>
            <option value="family" ${store==='family'?'selected':''}>全家取貨</option>
          </select>
        </label>`:''}
        <label class="field">付款方式
          <select id="payment" required>
            <option value="" disabled ${payment===''?'selected':''}>請選擇付款方式</option>
            <option value="card" ${payment==='card'?'selected':''}>信用卡</option>
            <option value="atm" ${payment==='atm'?'selected':''}>虛擬 ATM</option>
          </select>
        </label>
        <label class="field">電子發票
          <select id="invoice" required>
            <option value="" disabled ${invoice===''?'selected':''}>請選擇發票方式</option>
            <option value="member" ${invoice==='member'?'selected':''}>會員載具（個人）</option>
            <option value="mobile" ${invoice==='mobile'?'selected':''}>手機載具</option>
            <option value="company" ${invoice==='company'?'selected':''}>公司用（統編）</option>
            <option value="donation" ${invoice==='donation'?'selected':''}>捐贈</option>
          </select>
        </label>
        <p class="form-note">載具及統編僅為範例選項，不收集資料。</p>
      </section>
    <div class="actions"><button type="button" class="outline" id="back-cart">回購物車</button><button type="button" class="primary" id="next-review">確認訂單</button></div>
    </form>`;
  content.querySelector('#member-choice').addEventListener('change', event => {
    memberChoice = event.target.value;
  });
  content.querySelector('#coupon').addEventListener('change',e=>{coupon=e.target.checked;show(renderPersonal);});
  content.querySelector('#delivery').addEventListener('change',e=>{delivery=e.target.value;show(renderPersonal);});
  content.querySelector('#store')?.addEventListener('change',e=>{store=e.target.value;show(renderPersonal);});
  content.querySelector('#payment').addEventListener('change',e=>{payment=e.target.value;});
  content.querySelector('#invoice').addEventListener('change',e=>{invoice=e.target.value;});
  content.querySelector('#back-cart').addEventListener('click',()=>show(renderCart));
  content.querySelector('#next-review').addEventListener('click',()=>{
    const form = content.querySelector('form');
    if (!form.reportValidity()) return;
    show(renderReview);
  });
  preventSubmit();
}
function renderReview(){
  const invoiceNames={member:'會員載具（個人）',mobile:'手機載具',company:'公司用（統編）',donation:'捐贈'};
  content.innerHTML=`<p class="stage-label">ORDER REVIEW / 訂單確認</p><h2 id="checkout-title" tabindex="-1">確認訂單明細</h2><div class="order"><b>配送與付款</b><p>${delivery==='home'?'常溫宅配':(store==='seven'?'7-ELEVEN 取貨':'全家取貨')}<br>購物方式：${memberChoice==='member'?'已註冊會員':'訪客結帳'}<br>付款方式：${payment==='card'?'信用卡':'虛擬 ATM'}<br>電子發票：${invoiceNames[invoice]}</p></div>
    <div class="actions"><button class="outline" id="back-personal">修改結帳資訊</button><button class="primary" id="next-payment">前往付款</button></div>`;
  content.querySelector('#back-personal').addEventListener('click',()=>show(renderPersonal));
  content.querySelector('#next-payment').addEventListener('click',()=>show(renderPayment));
}
function renderPayment(){
  const isCard = payment === 'card';
  const method = isCard ? '信用卡' : '虛擬 ATM';
  const amount = subtotal() + deliveryFee() - discount();
  const currentMonth = new Date();
  const minExpiry = `${currentMonth.getFullYear()}-${String(currentMonth.getMonth() + 1).padStart(2, '0')}`;

  content.innerHTML = `
    <p class="stage-label">PAYMENT / 付款方式</p>
    <h2 id="checkout-title" tabindex="-1">模擬付款</h2>
    ${isCard ? `
    <p class="card-disclaimer">演示頁面，不會送出或保存資料。請勿輸入真實信用卡資料，請使用虛構資料測試。</p>
    <form id="card-details" class="card-details" autocomplete="off">
      <label class="field card-field-full" for="cardholder">持卡人姓名
        <input id="cardholder" name="demo-cardholder" type="text" autocomplete="off" maxlength="80" required>
      </label>
      <label class="field card-field-full" for="card-number">信用卡卡號
        <input id="card-number" name="demo-card-number" type="text" inputmode="numeric" autocomplete="off" minlength="12" maxlength="23" pattern="[0-9 ]{12,23}" aria-describedby="card-number-help" required>
        <span id="card-number-help" class="form-note">輸入 12–19 位數字，可用空格分隔。</span>
      </label>
      <label class="field" for="card-expiry">有效期限
        <input id="card-expiry" name="demo-card-expiry" type="month" autocomplete="off" min="${minExpiry}" required>
      </label>
      <label class="field" for="card-security-code">安全碼（CVV／CVC）
        <input id="card-security-code" name="demo-card-security-code" type="password" inputmode="numeric" autocomplete="off" minlength="3" maxlength="4" pattern="[0-9]{3,4}" required>
      </label>
    </form>` : ''}
    <div class="order">
      <div class="summary-line"><span>付款方式</span><strong>${method}</strong></div>
      <div class="summary-line total"><span>應付金額</span><strong>NT$ ${amount}</strong></div>
    </div>
    
    
    <div class="actions">
      <button type="button" class="outline" id="back-review">回訂單確認</button>
      <button type="button" class="primary" id="confirm-order">完成模擬付款</button>
    </div>`;
  content.querySelector('#back-review').addEventListener('click', () => show(renderReview));
  if (isCard) {
    const cardForm = content.querySelector('#card-details');
    const cardNumber = content.querySelector('#card-number');
    cardNumber.addEventListener('input', () => {
      const digits = cardNumber.value.replace(/\s/g, '');
      cardNumber.setCustomValidity(
        !digits || /^\d{12,19}$/.test(digits) ? '' : '請輸入 12–19 位數字信用卡卡號'
      );
    });
    content.querySelector('#confirm-order').addEventListener('click', () => {
      if (cardForm.reportValidity()) show(renderComplete);
    });
  } else {
    content.querySelector('#confirm-order').addEventListener('click', () => show(renderComplete));
  }
}
function preventSubmit(){content.querySelector('form').addEventListener('submit',event=>event.preventDefault());}
function renderComplete(){
  content.innerHTML=`<div class="result-mark" aria-hidden="true">✓</div><p class="stage-label">ORDER COMPLETE</p><h2 id="checkout-title" tabindex="-1">已完成本次操作</h2><p>本次沒有建立訂單、扣款或送出欄位資料。請依活動主持人的指示進行後續討論。</p>
    <div class="actions"><button class="primary" id="finish">返回首頁</button></div>`;
  content.querySelector('#finish').addEventListener('click',()=>{cart.clear();saveCart(cart);coupon=false;returnToShop();});
}

window.addEventListener('pageshow', event => {
  if (!event.persisted) return;
  const latestMember = getDemoMember();
  if (latestMember !== currentMember) {
    currentMember = latestMember;
    memberChoice = '';
  }
  cart.clear();
  for (const [id, quantity] of readCart()) cart.set(id, quantity);
  show(renderCart);
});
show(cart.size && checkoutParams.get('step') === 'details' ? renderPersonal : renderCart);
