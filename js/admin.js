// ============ Modal functions ============
function openModal(id) {
  document.getElementById(id).classList.add('active');
}

function closeModal(id) {
  document.getElementById(id).classList.remove('active');
}

// Close modal on backdrop click
document.querySelectorAll('.modal').forEach(modal => {
  modal.addEventListener('click', (e) => {
    if (e.target === modal) {
      modal.classList.remove('active');
    }
  });
});

// ============ Edit Plan ============
function openEditPlanModal(id, name, price, storage, bandwidth, websites, email, support, features, popular, icon, color) {
  document.getElementById('editPlanForm').action = `/admin/plans/edit/${id}`;
  document.getElementById('edit_name').value = name;
  document.getElementById('edit_price').value = price;
  document.getElementById('edit_storage').value = storage;
  document.getElementById('edit_bandwidth').value = bandwidth;
  document.getElementById('edit_websites').value = websites;
  document.getElementById('edit_email').value = email;
  document.getElementById('edit_support').value = support;
  document.getElementById('edit_features').value = features;
  document.getElementById('edit_popular').value = popular;
  document.getElementById('edit_icon').value = icon;
  document.getElementById('edit_color').value = color;
  openModal('editPlanModal');
}

// ============ Edit Service ============
function openEditServiceModal(id, title, description, icon, color) {
  document.getElementById('editServiceForm').action = `/admin/services/edit/${id}`;
  document.getElementById('edit_service_title').value = title;
  document.getElementById('edit_service_desc').value = description;
  document.getElementById('edit_service_icon').value = icon;
  document.getElementById('edit_service_color').value = color;
  openModal('editServiceModal');
}

// ============ ESC to close modal ============
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    document.querySelectorAll('.modal.active').forEach(m => m.classList.remove('active'));
  }
});

// ============ Mobile sidebar (if needed) ============
const mediaQuery = window.matchMedia('(max-width: 768px)');
function handleMobile(e) {
  const sidebar = document.querySelector('.sidebar');
  if (e.matches) {
    if (sidebar) {
      sidebar.addEventListener('click', (e) => {
        if (e.target.closest('.nav-item') && !e.target.closest('.nav-logout')) {
          // Allow navigation
        }
      });
    }
  }
}
handleMobile(mediaQuery);
mediaQuery.addEventListener('change', handleMobile);

// Auto-hide success alerts
setTimeout(() => {
  const alerts = document.querySelectorAll('.alert-success');
  alerts.forEach(a => {
    a.style.transition = 'opacity 0.5s ease';
    a.style.opacity = '0';
    setTimeout(() => a.remove(), 500);
  });
}, 3000);
