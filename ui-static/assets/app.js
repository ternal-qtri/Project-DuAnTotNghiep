// ViecLamHub — Shared interactive helpers for static UI prototype

function showToast(message, type = 'success') {
  let container = document.getElementById('toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    container.className = 'toast toast-end toast-bottom z-50';
    document.body.appendChild(container);
  }
  const alertClass =
    type === 'error' ? 'alert-error' :
    type === 'warning' ? 'alert-warning' :
    type === 'info' ? 'alert-info' : 'alert-success';

  const el = document.createElement('div');
  el.className = `alert ${alertClass} shadow-lg text-sm font-medium`;
  el.innerHTML = `<span>${message}</span>`;
  container.appendChild(el);
  setTimeout(() => el.remove(), 3000);
}

function toggleSaveJob(btn) {
  const isSaved = btn.dataset.saved === 'true';
  btn.dataset.saved = (!isSaved).toString();
  if (!isSaved) {
    btn.classList.add('text-primary', 'border-primary', 'bg-orange-50');
    btn.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 fill-primary text-primary" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" /></svg> Đã lưu`;
    showToast('Đã lưu việc làm vào danh sách yêu thích!');
  } else {
    btn.classList.remove('text-primary', 'border-primary', 'bg-orange-50');
    btn.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" /></svg> Lưu tin`;
    showToast('Đã bỏ lưu việc làm.', 'info');
  }
}
