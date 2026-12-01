'use strict';

const params = new URLSearchParams(location.search);
const checkoutUrl = 'checkout.html';
const shopUrl = 'index.html';
const from = params.get('from');
const form = document.querySelector('#registerForm');
const status = document.querySelector('#member-status');
const leave = document.querySelector('#member-leave');
const continueLink = document.querySelector('#member-continue');
const control = id => document.getElementById(id);
const value = id => control(id).value;
const birthday = control('birthday');
const today = new Date();
birthday.max = [
  today.getFullYear(),
  String(today.getMonth() + 1).padStart(2, '0'),
  String(today.getDate()).padStart(2, '0')
].join('-');

const rules = {
  name: () => Boolean(value('name').trim()),
  gender: () => Boolean(form.querySelector('[name="gender"]:checked')),
  birthday: () => birthday.validity.valid,
  email: () => control('email').validity.valid,
  phone: () => /^09\d{8}$/.test(value('phone').trim()),
  account: () => /^(?=.*\d)[A-Za-z0-9]{6,20}$/.test(value('account').trim()),
  password: () => /^(?=.*\d).{8,64}$/.test(value('password')),
  password2: () => Boolean(value('password2')) && value('password2') === value('password'),
  terms: () => control('terms').checked,
  privacy: () => control('privacy').checked,
  marketing: () => Boolean(form.querySelector('[name="marketing"]:checked'))
};

control('member-home').href = shopUrl;
control('member-cart').href = checkoutUrl;
control('member-return').href = shopUrl + '#products';
continueLink.href = from === 'checkout' ? 'checkout.html?step=details' : checkoutUrl;
if (from === 'checkout') continueLink.textContent = '返回結帳資料';
if (from === 'cart') continueLink.textContent = '返回購物車';

function validate(key) {
  const error = control(key + '-error');
  const valid = rules[key]();
  error.hidden = valid;
  error.parentElement.querySelectorAll('input').forEach(element => {
    if (valid) element.removeAttribute('aria-invalid');
    else element.setAttribute('aria-invalid', 'true');
  });
  return valid;
}

function clearResolvedValidationStatus() {
  if (status.textContent === '請確認標示欄位的內容。' &&
      Object.values(rules).every(rule => rule())) {
    status.textContent = '';
  }
}

function renderMember() {
  const registered = getDemoMember();
  leave.hidden = !registered;
  status.textContent = registered ? '註冊流程已完成。' : '';
}

form.addEventListener('change', ({target}) => {
  const key = target.id || target.name;
  validate(key);
  if (key === 'password' && value('password2')) validate('password2');
  clearResolvedValidationStatus();
});

form.addEventListener('focusout', ({target}) => {
  if (target.matches('.entry')) validate(target.id);
});

form.addEventListener('input', ({target}) => {
  if (target.matches('.entry[aria-invalid="true"]')) validate(target.id);
  if (target.id === 'password' && value('password2')) validate('password2');
  clearResolvedValidationStatus();
});

form.addEventListener('submit', event => {
  event.preventDefault();
  const invalid = Object.keys(rules).filter(key => !validate(key));
  if (invalid.length) {
    control(invalid[0] + '-error').parentElement.querySelector('input').focus();
    status.textContent = '請確認標示欄位的內容。';
    return;
  }
  status.textContent = '註冊流程已完成。';
  form.reset();
  if (setDemoMember(true)) renderMember();
});

leave.addEventListener('click', () => {
  if (setDemoMember(false)) {
    renderMember();
    form.querySelector('[type="submit"]').focus();
  }
});

control('member-social').addEventListener('click', ({target}) => {
  const button = target.closest('[data-provider]');
  if (button) {
    control('social-status').textContent = button.dataset.provider + '：此按鈕僅供操作示意，不會開啟第三方授權。';
  }
});

form.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
  const details = control(link.hash.slice(1));
  details.open = true;
}));

window.addEventListener('pageshow', renderMember);
renderMember();
