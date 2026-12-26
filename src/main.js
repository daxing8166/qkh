const menuToggle = document.querySelector('#menu-toggle');
const navigation = document.querySelector('#primary-navigation');
const header = document.querySelector('#site-header');
const backToTop = document.querySelector('#back-to-top');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

function setMenu(open, returnFocus = false) {
  menuToggle.setAttribute('aria-expanded', String(open));
  menuToggle.setAttribute('aria-label', open ? '关闭导航菜单' : '打开导航菜单');
  navigation.dataset.open = String(open);
  if (returnFocus) menuToggle.focus();
}

menuToggle.addEventListener('click', () => {
  setMenu(menuToggle.getAttribute('aria-expanded') !== 'true');
});

navigation.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => setMenu(false));
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
    setMenu(false, true);
  }
});

document.addEventListener('pointerdown', (event) => {
  if (!header.contains(event.target) && menuToggle.getAttribute('aria-expanded') === 'true') {
    setMenu(false);
  }
});

function updateScrollUI() {
  const scrolled = window.scrollY > 24;
  header.classList.toggle('is-scrolled', scrolled);
  backToTop.classList.toggle('is-visible', window.scrollY > 640);
}

updateScrollUI();
window.addEventListener('scroll', updateScrollUI, { passive: true });

backToTop.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: reduceMotion.matches ? 'auto' : 'smooth' });
});

const observedSections = [...navigation.querySelectorAll('a[href^="#"]')]
  .map((link) => ({ link, section: document.querySelector(link.getAttribute('href')) }))
  .filter((item) => item.section);

if ('IntersectionObserver' in window) {
  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      observedSections.forEach(({ link, section }) => {
        if (section === entry.target) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
    });
  }, { rootMargin: '-25% 0px -60% 0px', threshold: 0 });

  observedSections.forEach(({ section }) => sectionObserver.observe(section));
}

const lightbox = document.querySelector('#product-lightbox');
const lightboxImage = document.querySelector('#lightbox-image');
const lightboxCaption = document.querySelector('#lightbox-caption');
const lightboxClose = document.querySelector('#lightbox-close');
const galleryButtons = document.querySelectorAll('[data-lightbox-src]');

function closeLightbox() {
  lightbox.close();
}

galleryButtons.forEach((button) => {
  button.addEventListener('click', () => {
    const thumbnail = button.querySelector('img');
    lightboxImage.src = button.dataset.lightboxSrc;
    lightboxImage.alt = thumbnail.alt;
    lightboxCaption.textContent = button.dataset.lightboxCaption;
    lightbox.showModal();
    document.documentElement.classList.add('dialog-open');
    lightboxClose.focus();
  });
});

lightboxClose.addEventListener('click', closeLightbox);
lightbox.addEventListener('click', (event) => {
  if (event.target === lightbox) closeLightbox();
});
lightbox.addEventListener('close', () => {
  document.documentElement.classList.remove('dialog-open');
  lightboxImage.removeAttribute('src');
});

document.querySelector('#current-year').textContent = new Date().getFullYear();

// Static-site reservation: generate a portable order for WeChat / phone confirmation.
const reservationForm = document.querySelector('#reservation-form');
const reservationResult = document.querySelector('#reservation-result');
const reservationSummary = document.querySelector('#reservation-summary');
const reservationDate = document.querySelector('#reservation-date');
const customerName = document.querySelector('#customer-name');
const customerPhone = document.querySelector('#customer-phone');
const messageField = document.querySelector('#reservation-message');
const messageCount = document.querySelector('#message-count');
const formError = document.querySelector('#form-error');
const copyStatus = document.querySelector('#copy-status');
let currentReservation = null;

const now = new Date();
const localToday = new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().split('T')[0];
reservationDate.min = localToday;

customerName.addEventListener('input', () => customerName.setCustomValidity(''));
customerPhone.addEventListener('input', () => {
  customerPhone.value = customerPhone.value.replace(/\D/g, '').slice(0, 11);
});
messageField.addEventListener('input', () => {
  messageCount.textContent = messageField.value.length;
});
reservationForm.addEventListener('input', () => {
  formError.hidden = true;
});

function createReservationId() {
  const datePart = localToday.replaceAll('-', '');
  const timePart = `${String(now.getHours()).padStart(2, '0')}${String(now.getMinutes()).padStart(2, '0')}`;
  const randomPart = Math.floor(1000 + Math.random() * 9000);
  return `QKH-${datePart}-${timePart}-${randomPart}`;
}

function formatReservation(data, id) {
  return [
    '【邱克洪大师酒 · 品鉴预订单】',
    `预订单号：${id}`,
    `客户姓名：${data.customerName}`,
    `联系电话：${data.phone}`,
    `预定类型：${data.reservationType}`,
    `预定数量：${data.quantity} 瓶`,
    `期望用酒日期：${data.preferredDate}`,
    `需求备注：${data.message || '无'}`,
    '',
    '请品牌客服确认产品、价格、库存及配送信息。',
    '本预订单不作为付款凭证，以人工确认为准。',
  ].join('\n');
}

reservationForm.addEventListener('submit', (event) => {
  event.preventDefault();
  reservationForm.classList.add('was-validated');
  customerName.setCustomValidity(customerName.value.trim() ? '' : '请输入您的姓名');

  if (!reservationForm.checkValidity()) {
    formError.textContent = '请检查必填项，并确认手机号码为有效的 11 位大陆手机号。';
    formError.hidden = false;
    reservationForm.reportValidity();
    return;
  }

  const formData = new FormData(reservationForm);
  const data = {
    customerName: formData.get('customerName').trim(),
    phone: formData.get('phone').trim(),
    reservationType: formData.get('reservationType'),
    quantity: Number(formData.get('quantity')),
    preferredDate: formData.get('preferredDate'),
    message: formData.get('message').trim(),
  };
  const id = createReservationId();
  const summary = formatReservation(data, id);
  currentReservation = { id, ...data, summary, createdAt: new Date().toISOString() };
  let storageWarning = '';

  try {
    localStorage.setItem('qkh-master-liquor-latest-reservation', JSON.stringify(currentReservation));
  } catch {
    storageWarning = '浏览器未能保存本机副本，请立即复制或下载预订单。';
  }

  reservationSummary.textContent = summary;
  reservationForm.hidden = true;
  reservationResult.hidden = false;
  copyStatus.textContent = storageWarning;
  reservationResult.setAttribute('tabindex', '-1');
  reservationResult.focus({ preventScroll: true });
  reservationResult.scrollIntoView({ behavior: reduceMotion.matches ? 'auto' : 'smooth', block: 'center' });
});

async function copyReservation() {
  if (!currentReservation) return;
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(currentReservation.summary);
    } else {
      const temporaryField = document.createElement('textarea');
      temporaryField.value = currentReservation.summary;
      temporaryField.style.position = 'fixed';
      temporaryField.style.opacity = '0';
      document.body.appendChild(temporaryField);
      temporaryField.select();
      const copied = document.execCommand('copy');
      temporaryField.remove();
      if (!copied) throw new Error('copy failed');
    }
    copyStatus.textContent = '预订单已复制，请粘贴到微信发送给品牌客服。';
  } catch {
    copyStatus.textContent = '未能自动复制，请在上方预订单中全选文字后手动复制。';
    reservationSummary.focus();
  }
}

document.querySelector('#copy-reservation').addEventListener('click', copyReservation);

document.querySelector('#download-reservation').addEventListener('click', () => {
  if (!currentReservation) return;
  const file = new Blob([`\uFEFF${currentReservation.summary}`], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(file);
  const downloadLink = document.createElement('a');
  downloadLink.href = url;
  downloadLink.download = `${currentReservation.id}-大师酒预订单.txt`;
  document.body.appendChild(downloadLink);
  downloadLink.click();
  downloadLink.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  copyStatus.textContent = '预订单已生成下载，请通过微信发送给品牌客服。';
});

document.querySelector('#edit-reservation').addEventListener('click', () => {
  reservationResult.hidden = true;
  reservationForm.hidden = false;
  copyStatus.textContent = '';
  customerName.focus();
});
