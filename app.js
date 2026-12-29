const USERS = {
      admin: { password: 'jastip123', role: 'admin' },
      pelanggan: { password: 'pesan123', role: 'customer' }
    };
    const GACOAN_NOODLE_IMAGE = 'assets/mie-gacoan.jpg';
    const CATALOG = [
      { category: 'Makanan', vendor: 'Gacoan', icon: '🍜', image: GACOAN_NOODLE_IMAGE, items: [
        ['Mie Hompimpa', 14000, '🌶️'], ['Mie Gacoan', 12000, '🍜', GACOAN_NOODLE_IMAGE], ['Udang Keju', 11000, '🍤'], ['Udang Rambutan', 10000, '🥟'], ['Lumpia Udang', 9000, '🥢'], ['Es Gobak Sodor', 9000, '🧋']
      ] },
      { category: 'Makanan', vendor: 'Amanda', icon: '🍰', items: [
        ['Brownies Original', 45000, '🍫'], ['Brownies Cheese Cream', 52000, '🧀'], ['Brownies Sarikaya Pandan', 48000, '🍃']
      ] },
      { category: 'Makanan', vendor: 'Mie Sinar Terang', icon: '🍲', items: [
        ['Mie Ayam', 18000, '🍜'], ['Mie Ayam Bakso', 23000, '🥣'], ['Pangsit Goreng', 12000, '🥟']
      ] },
      { category: 'Minuman', vendor: 'Kopi Kenangan', icon: '☕', items: [
        ['Kopi Kenangan Mantan', 24000, '🧋'], ['Kopi Kenangan Mantan (Large)', 29000, '🥤'], ['Kopi Caramel Macchiato', 27000, '☕']
      ] },
      { category: 'Minuman', vendor: 'Beli Kopi', icon: '🥤', items: [
        ['Es Kopi Beli', 18000, '🧋'], ['Kopi Susu Gula Aren', 20000, '☕'], ['Cokelat Beli', 22000, '🍫']
      ] },
      { category: 'Fashion', vendor: 'Lolipop', icon: '👗', items: [
        ['Kaos Basic', 89000, '👕'], ['Blouse Casual', 129000, '👚'], ['Tote Bag', 59000, '👜']
      ] }
    ].map((shop, shopIndex) => ({ ...shop, items: shop.items.map((item, itemIndex) => ({ id: `${shopIndex}-${itemIndex}`, name: item[0], price: item[1], icon: item[2], image: item[3] || null })) }));

    const state = { page: 'categories', category: 'Makanan', vendor: 'Gacoan', cart: {}, orders: loadOrders(), ordersDate: null, role: null, username: null };
    const money = value => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(value);
    const escapeHtml = value => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
    function loadOrders() {
      try { return JSON.parse(localStorage.getItem('titipin-orders') || '[]'); } catch { return []; }
    }
    function saveOrders() { localStorage.setItem('titipin-orders', JSON.stringify(state.orders)); }
    function localDate(date = new Date()) {
      return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
    }
    function shortDate(dateString) { return new Date(`${dateString}T00:00:00`).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' }); }
    function fullDate(dateString) { return new Date(`${dateString}T00:00:00`).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }); }
    function formatToday() { return new Intl.DateTimeFormat('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date()); }
    function cartEntries() {
      return Object.values(state.cart).map(row => ({ ...row, subtotal: row.item.price * row.quantity }));
    }
    function cartTotal() { return cartEntries().reduce((sum, row) => sum + row.subtotal, 0); }
    function cartQuantity() { return cartEntries().reduce((sum, row) => sum + row.quantity, 0); }
    function todayOrders() { return state.orders.filter(order => order.date === localDate()); }
    function paymentStatus(order) { return order.paymentStatus || (order.payment === 'Tunai' ? 'Belum dibayar' : 'Lunas'); }
    function processStatus(order) { return order.processStatus || 'Diproses'; }
    function isOrderCancelled(order) { return processStatus(order) === 'Dibatalkan'; }
    function allowedPages() { return state.role === 'admin' ? ['orders', 'reports'] : ['categories', 'my-orders']; }
    function render() {
      const app = document.getElementById('appScreen');
      app.classList.toggle('role-admin', state.role === 'admin');
      document.getElementById('mobileCartBtn').classList.toggle('hidden', state.role !== 'customer');
      document.querySelector('.user-chip .avatar').textContent = state.role === 'admin' ? 'A' : 'P';
      document.querySelector('.user-info strong').textContent = state.role === 'admin' ? 'Admin Jastip' : 'Pelanggan';
      document.querySelector('.user-info small').textContent = state.role === 'admin' ? 'Pengelola toko' : 'Akun pelanggan';
      document.getElementById('todayLabel').textContent = formatToday();
      document.getElementById('breadcrumb').textContent = `Ruang kerja / ${{ categories: 'Kategori', 'my-orders': 'Pesanan saya', orders: 'Pemesanan', reports: 'Laporan' }[state.page]}`;
      document.querySelectorAll('.nav-btn').forEach(button => {
        button.classList.toggle('hidden', button.dataset.role !== state.role);
        button.classList.toggle('active', button.dataset.page === state.page);
      });
      renderPage();
      renderCart();
    }
    function renderPage() {
      if (!allowedPages().includes(state.page)) state.page = allowedPages()[0];
      const root = document.getElementById('mainContent');
      if (state.page === 'categories') root.innerHTML = renderCategories();
      else if (state.page === 'my-orders') root.innerHTML = renderMyOrders();
      else if (state.page === 'orders') root.innerHTML = renderOrdersPage();
      else if (state.page === 'reports') root.innerHTML = renderReports();
      else root.innerHTML = '';
      bindPageActions();
    }
    function pageHeading(title, description, action = '', className = '') {
      return `<div class="page-heading ${className}"><div><h1>${title}</h1><p>${description}</p></div>${action}</div>`;
    }
    function renderDashboard() {
      const today = todayOrders();
      const week = getWeekOrders();
      const weekTotal = week.filter(order => !isOrderCancelled(order)).reduce((sum, order) => sum + order.total, 0);
      return `${pageHeading('Dashboard', 'Ringkasan aktivitas jastipmu hari ini.')}
        <div class="welcome-banner"><div><span class="eyebrow">Siap mulai?</span><h2>Hari ini mau titip apa?</h2><p>Pilih toko favorit dan kumpulkan semua pesanan di sini.</p><button class="primary-btn" data-action="browse">Lihat kategori <span aria-hidden="true">→</span></button></div><div class="banner-sticker" aria-hidden="true">🛍️</div></div>
        <div class="stats-grid">
          ${statCard('Pesanan hari ini', today.length, '☷')}
          ${statCard('Titipan hari ini', money(today.filter(order => !isOrderCancelled(order)).reduce((sum, order) => sum + order.total, 0)), '◉')}
          ${statCard('Omzet minggu ini', money(weekTotal), '↗')}
        </div>
        <div class="section-heading"><h2>Pesanan terbaru</h2><button class="text-btn" data-action="orders">Semua pesanan →</button></div>
        ${ordersTable(state.orders.slice().sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 5))}`;
    }
    function statCard(label, value, icon) {
      return `<div class="stat-card"><div class="stat-top"><span>${label}</span><span class="stat-icon">${icon}</span></div><strong>${value}</strong></div>`;
    }
    function ordersTable(orders, showAdminActions = false) {
      if (!orders.length) return `<div class="orders-table-wrap"><div class="empty-state"><span class="empty-icon">☷</span><strong>Belum ada pesanan</strong>Pesanan yang sudah dibayar akan muncul di sini.</div></div>`;
      return `<div class="orders-table-wrap"><table><thead><tr><th>No. pesanan</th><th>Pelanggan</th><th>Alamat</th><th>Tanggal</th><th>Item</th><th>Total</th><th>Pembayaran</th><th>Bukti</th><th>Status pesanan</th>${showAdminActions ? '<th>Aksi</th>' : ''}</tr></thead><tbody>${orders.map(order => {
        const paid = paymentStatus(order) === 'Lunas';
        const proof = order.paymentProof;
        const statusCell = isOrderCancelled(order)
          ? '<span class="status cancelled">Dibatalkan pelanggan</span>'
          : `<select class="order-status-select" data-order-status="${escapeHtml(order.id)}" aria-label="Status pesanan ${escapeHtml(order.id)}"><option value="Diproses" ${processStatus(order) === 'Diproses' ? 'selected' : ''}>Diproses</option><option value="Pesanan selesai" ${processStatus(order) === 'Pesanan selesai' ? 'selected' : ''}>Pesanan selesai</option></select>`;
        return `<tr><td><strong>${escapeHtml(order.id)}</strong></td><td>${escapeHtml(order.customer)}</td><td>${escapeHtml(order.address || '-')}</td><td>${shortDate(order.date)}</td><td>${order.quantity} item</td><td>${money(order.total)}</td><td><span class="status ${paid ? 'paid' : 'unpaid'}">${escapeHtml(paymentStatus(order))}</span></td><td>${proof ? `<a class="proof-link" href="${escapeHtml(proof.data)}" download="${escapeHtml(proof.name)}">Lihat bukti</a>` : '-'}</td><td>${statusCell}</td>${showAdminActions ? `<td><div class="order-actions"><button class="quiet-btn order-action" type="button" data-edit-order="${escapeHtml(order.id)}">Edit</button><button class="danger-btn order-action" type="button" data-delete-order="${escapeHtml(order.id)}">Hapus</button></div></td>` : ''}</tr>`;
      }).join('')}</tbody></table></div>`;
    }
    function renderOrdersPage() {
      if (state.ordersDate) {
        const orders = state.orders.filter(order => order.date === state.ordersDate).slice().sort((a, b) => b.createdAt.localeCompare(a.createdAt));
        return `${pageHeading(fullDate(state.ordersDate), 'Daftar pesanan pada tanggal ini.', '<button class="quiet-btn" type="button" data-back-to-order-days>← Kembali ke menu</button>', 'order-page-heading')}${ordersTable(orders, true)}`;
      }
      const dates = [...new Set([localDate(), ...state.orders.map(order => order.date).filter(date => /^\d{4}-\d{2}-\d{2}$/.test(date))])].sort((a, b) => b.localeCompare(a));
      const dayCards = dates.map(date => {
        const count = state.orders.filter(order => order.date === date).length;
        const dayOrders = state.orders.filter(order => order.date === date);
        const cancelledCount = dayOrders.filter(isOrderCancelled).length;
        const total = dayOrders.filter(order => !isOrderCancelled(order)).reduce((sum, order) => sum + Number(order.total || 0), 0);
        return `<button class="order-day-card" type="button" data-order-date="${date}"><span class="order-day-icon">☷</span><span class="order-day-info"><strong>${fullDate(date)}</strong><small>${count} pesanan${cancelledCount ? ` · ${cancelledCount} dibatalkan` : ''} · ${money(total)}</small></span><span class="order-day-arrow" aria-hidden="true">→</span></button>`;
      }).join('');
      return `${pageHeading('Pemesanan', 'Pilih tanggal untuk melihat pesanan secara terpisah.')}<div class="order-day-list">${dayCards}</div>`;
    }
    function renderMyOrders() {
      const orders = state.orders.filter(order => order.customerUsername === state.username).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      if (!orders.length) return `${pageHeading('Pesanan saya', 'Pantau status pembayaran dan proses pesananmu.')}
        <div class="orders-table-wrap"><div class="empty-state"><span class="empty-icon">☷</span><strong>Belum ada pesanan</strong>Pesanan yang kamu buat akan muncul dan bisa dipantau di sini.</div></div>`;
      return `${pageHeading('Pesanan saya', 'Pantau status pembayaran dan proses pesananmu.')}
        <div class="tracking-list">${orders.map(order => `<article class="tracking-order"><div class="tracking-order-head"><div><strong>${escapeHtml(order.id)}</strong><small>${shortDate(order.date)} · ${order.quantity} item</small></div><strong>${money(order.total)}</strong></div><div class="tracking-statuses"><span class="status ${paymentStatus(order) === 'Lunas' ? 'paid' : 'unpaid'}">${escapeHtml(paymentStatus(order))}</span><span class="status ${isOrderCancelled(order) ? 'cancelled' : processStatus(order) === 'Pesanan selesai' ? 'paid' : 'processing'}">${escapeHtml(processStatus(order))}</span></div><p class="tracking-message">${isOrderCancelled(order) ? 'Pesanan ini telah dibatalkan.' : processStatus(order) === 'Pesanan selesai' ? 'Pesananmu sudah selesai diproses.' : 'Pesananmu sedang diproses admin.'}</p><small class="tracking-address">Alamat: ${escapeHtml(order.address || '-')}</small>${processStatus(order) === 'Diproses' ? `<button class="danger-btn cancel-order-btn" type="button" data-cancel-order="${escapeHtml(order.id)}">Batalkan pesanan</button>` : ''}</article>`).join('')}</div>`;
    }
    function renderCategories() {
      const categories = ['Makanan', 'Minuman', 'Fashion'];
      const vendors = CATALOG.filter(shop => shop.category === state.category);
      const activeShop = vendors.find(shop => shop.vendor === state.vendor) || vendors[0];
      if (activeShop && state.vendor !== activeShop.vendor) state.vendor = activeShop.vendor;
      return `${pageHeading('Pilih titipan', 'Pilih kategori dan toko, lalu tambahkan menu ke keranjang.')}
        <div class="category-tabs">${categories.map(category => `<button class="category-tab ${state.category === category ? 'active' : ''}" data-category="${category}">${category}</button>`).join('')}</div>
        <div class="vendor-grid">${vendors.map(shop => `<button class="vendor-tile ${activeShop.vendor === shop.vendor ? 'selected' : ''}" data-vendor="${shop.vendor}">${shop.image ? `<img class="vendor-photo" src="${shop.image}" alt="Hidangan mie Gacoan" loading="lazy">` : `<span class="vendor-emoji">${shop.icon}</span>`}<strong>${shop.vendor}</strong><small>${shop.items.length} pilihan menu</small></button>`).join('')}</div>
        <div class="menu-head"><h2>${activeShop.icon} ${activeShop.vendor}</h2><span class="today-pill">${activeShop.items.length} menu</span></div>
        <div class="menu-grid">${activeShop.items.map(item => `<article class="menu-item"><div class="menu-visual">${item.image ? `<img src="${item.image}" alt="${item.name}" loading="lazy">` : item.icon}</div><div class="menu-info"><strong>${item.name}</strong><small>${activeShop.vendor}</small></div><div class="menu-actions"><strong>${money(item.price)}</strong><button class="add-btn" data-add="${item.id}" aria-label="Tambah ${item.name}" title="Tambah ke keranjang">+</button></div></article>`).join('')}</div>`;
    }
    function getWeekOrders() {
      const { start, end } = getWeekRange();
      return state.orders.filter(order => order.date >= localDate(start) && order.date <= localDate(end));
    }
    function getWeekRange() {
      const end = new Date();
      end.setHours(0, 0, 0, 0);
      const start = new Date(end);
      start.setDate(start.getDate() - 6);
      return { start, end };
    }
    function renderReports() {
      const week = getWeekOrders();
      const weekTotal = week.filter(order => !isOrderCancelled(order)).reduce((sum, order) => sum + order.total, 0);
      const max = Math.max(1, ...Array.from({ length: 7 }, (_, index) => {
        const date = new Date(); date.setHours(0, 0, 0, 0); date.setDate(date.getDate() - (6 - index));
        return state.orders.filter(order => order.date === localDate(date) && !isOrderCancelled(order)).reduce((sum, order) => sum + order.total, 0);
      }));
      const chart = Array.from({ length: 7 }, (_, index) => {
        const date = new Date(); date.setHours(0, 0, 0, 0); date.setDate(date.getDate() - (6 - index));
        const dateKey = localDate(date);
        const value = state.orders.filter(order => order.date === dateKey && !isOrderCancelled(order)).reduce((sum, order) => sum + order.total, 0);
        return `<div class="chart-row"><span class="chart-date">${shortDate(dateKey)}</span><div class="chart-track"><div class="chart-fill" style="width:${Math.round(value / max * 100)}%"></div></div><span class="chart-value">${money(value)}</span></div>`;
      }).join('');
      return `${pageHeading('Laporan mingguan', 'Performa pesanan dalam 7 hari terakhir.', '<button class="primary-btn" data-action="download-report" type="button">↓ Unduh laporan CSV</button>')}
        <div class="report-summary">${statCard('Total omzet', money(weekTotal), '↗')}${statCard('Jumlah pesanan', week.length, '☷')}</div>
        <div class="chart-panel"><h2>Omzet per hari</h2>${chart}</div>
        <div class="section-heading" style="margin-top:27px"><h2>Transaksi minggu ini</h2></div>
        ${ordersTable(week.slice().sort((a, b) => b.createdAt.localeCompare(a.createdAt)))}`;
    }
    function renderCart() {
      if (state.role !== 'customer') {
        document.getElementById('cartPanel').innerHTML = '';
        return;
      }
      const entries = cartEntries();
      document.getElementById('mobileCartCount').textContent = cartQuantity();
      document.getElementById('cartPanel').innerHTML = `<div class="cart-title"><h2>Keranjang</h2><span class="cart-count">${cartQuantity()} item</span></div>
        <div class="cart-items">${entries.length ? entries.map(row => `<div class="cart-row"><div><strong>${row.item.name}</strong><small>${row.shop}</small><div class="qty-control"><button data-quantity="${row.item.id}" data-delta="-1" aria-label="Kurangi ${row.item.name}">−</button><span>${row.quantity}</span><button data-quantity="${row.item.id}" data-delta="1" aria-label="Tambah ${row.item.name}">+</button></div></div><div class="cart-row-price">${money(row.subtotal)}</div></div>`).join('') : '<div class="cart-empty">Keranjang masih kosong.<br>Tambahkan menu dari kategori.</div>'}</div>
        <div class="cart-total"><span>Total</span><span>${money(cartTotal())}</span></div><button class="primary-btn checkout-btn" data-action="checkout" ${entries.length ? '' : 'disabled'}>Lanjut pembayaran <span aria-hidden="true">→</span></button>`;
      document.querySelectorAll('[data-quantity]').forEach(button => button.addEventListener('click', () => changeQuantity(button.dataset.quantity, Number(button.dataset.delta))));
      document.querySelector('[data-action="checkout"]')?.addEventListener('click', openCheckout);
    }
    function bindPageActions() {
      document.querySelectorAll('[data-page]').forEach(button => button.addEventListener('click', () => navigatePage(button.dataset.page)));
      document.querySelector('[data-action="browse"]')?.addEventListener('click', () => { state.page = 'categories'; render(); });
      document.querySelector('[data-action="orders"]')?.addEventListener('click', () => { state.page = 'orders'; render(); });
      document.querySelector('[data-action="download-report"]')?.addEventListener('click', downloadWeeklyReport);
      document.querySelectorAll('[data-category]').forEach(button => button.addEventListener('click', () => {
        state.category = button.dataset.category;
        state.vendor = CATALOG.find(shop => shop.category === state.category).vendor;
        render();
      }));
      document.querySelectorAll('[data-vendor]').forEach(button => button.addEventListener('click', () => { state.vendor = button.dataset.vendor; render(); }));
      document.querySelectorAll('[data-add]').forEach(button => button.addEventListener('click', () => addToCart(button.dataset.add)));
      document.querySelectorAll('[data-order-status]').forEach(select => select.addEventListener('change', () => updateOrderStatus(select.dataset.orderStatus, select.value)));
      document.querySelectorAll('[data-order-date]').forEach(button => button.addEventListener('click', () => { state.ordersDate = button.dataset.orderDate; render(); }));
      document.querySelector('[data-back-to-order-days]')?.addEventListener('click', () => { state.ordersDate = null; render(); });
      document.querySelectorAll('[data-edit-order]').forEach(button => button.addEventListener('click', () => {
        const order = state.orders.find(entry => entry.id === button.dataset.editOrder);
        if (order) openAdminOrderForm(order);
      }));
      document.querySelectorAll('[data-delete-order]').forEach(button => button.addEventListener('click', () => deleteAdminOrder(button.dataset.deleteOrder)));
      document.querySelectorAll('[data-cancel-order]').forEach(button => button.addEventListener('click', () => cancelCustomerOrder(button.dataset.cancelOrder)));
    }
    function openAdminOrderForm(order) {
      if (state.role !== 'admin' || !order) return;
      const value = (key, fallback = '') => escapeHtml(order ? order[key] : fallback);
      document.getElementById('modalRoot').innerHTML = `<div class="modal-backdrop" id="adminOrderBackdrop"><form class="modal admin-order-modal" id="adminOrderForm"><div class="modal-top"><div><h2>Edit pesanan</h2><p>Perbarui data ${escapeHtml(order.id)}.</p></div><button class="modal-close" type="button" data-close-admin-order aria-label="Tutup">×</button></div>
        <div class="field"><label for="adminOrderCustomer">Nama pelanggan</label><input id="adminOrderCustomer" name="customer" value="${value('customer')}" maxlength="60" required></div>
        <div class="field"><label for="adminOrderAddress">Alamat</label><textarea id="adminOrderAddress" name="address" maxlength="240" rows="3" required>${value('address')}</textarea></div>
        <div class="admin-order-fields"><div class="field"><label for="adminOrderDate">Tanggal pesanan</label><input id="adminOrderDate" name="date" type="date" value="${value('date', state.ordersDate || localDate())}" required></div>
        <div class="field"><label for="adminOrderQuantity">Jumlah item</label><input id="adminOrderQuantity" name="quantity" type="number" min="1" step="1" value="${value('quantity', '1')}" required></div></div>
        <div class="field"><label for="adminOrderTotal">Total (rupiah)</label><input id="adminOrderTotal" name="total" type="number" min="0" step="1" value="${value('total', '0')}" required></div>
        <div class="admin-order-fields"><div class="field"><label for="adminOrderPayment">Pembayaran</label><select id="adminOrderPayment" name="payment"><option value="Tunai" ${(order?.payment || 'Tunai') === 'Tunai' ? 'selected' : ''}>Tunai</option><option value="Transfer bank" ${order?.payment === 'Transfer bank' ? 'selected' : ''}>Transfer bank</option></select></div>
        <div class="field"><label for="adminOrderPaymentStatus">Status pembayaran</label><select id="adminOrderPaymentStatus" name="paymentStatus"><option value="Belum dibayar" ${paymentStatus(order || { payment: 'Tunai' }) === 'Belum dibayar' ? 'selected' : ''}>Belum dibayar</option><option value="Lunas" ${paymentStatus(order || { payment: 'Tunai' }) === 'Lunas' ? 'selected' : ''}>Lunas</option></select></div></div>
        <div class="field"><label for="adminOrderProcessStatus">Status pesanan</label><select id="adminOrderProcessStatus" name="processStatus"><option value="Diproses" ${processStatus(order) === 'Diproses' ? 'selected' : ''}>Diproses</option><option value="Pesanan selesai" ${processStatus(order) === 'Pesanan selesai' ? 'selected' : ''}>Pesanan selesai</option><option value="Dibatalkan" ${isOrderCancelled(order) ? 'selected' : ''}>Dibatalkan pelanggan</option></select></div>
        <div class="admin-order-form-actions"><button class="quiet-btn" type="button" data-close-admin-order>Batal</button><button class="primary-btn" type="submit">Simpan perubahan</button></div></form></div>`;
      document.getElementById('adminOrderBackdrop').addEventListener('click', event => { if (event.target.id === 'adminOrderBackdrop') closeAdminOrderForm(); });
      document.querySelectorAll('[data-close-admin-order]').forEach(button => button.addEventListener('click', closeAdminOrderForm));
      document.getElementById('adminOrderForm').addEventListener('submit', event => saveAdminOrder(event, order));
      document.getElementById('adminOrderCustomer').focus();
    }
    function closeAdminOrderForm() { document.getElementById('modalRoot').innerHTML = ''; }
    function saveAdminOrder(event, existingOrder) {
      event.preventDefault();
      if (state.role !== 'admin' || !existingOrder) return;
      const formData = new FormData(event.currentTarget);
      const customer = String(formData.get('customer') || '').trim();
      const address = String(formData.get('address') || '').trim();
      const date = String(formData.get('date') || '');
      const quantity = Number(formData.get('quantity'));
      const total = Number(formData.get('total'));
      const payment = String(formData.get('payment') || '');
      const paymentStatusValue = String(formData.get('paymentStatus') || '');
      const processStatusValue = String(formData.get('processStatus') || '');
      const parsedDate = new Date(`${date}T00:00:00`);
      if (!customer || !address || !/^\d{4}-\d{2}-\d{2}$/.test(date) || localDate(parsedDate) !== date || !Number.isSafeInteger(quantity) || quantity < 1 || !Number.isSafeInteger(total) || total < 0 || !['Tunai', 'Transfer bank'].includes(payment) || !['Belum dibayar', 'Lunas'].includes(paymentStatusValue) || !['Diproses', 'Pesanan selesai', 'Dibatalkan'].includes(processStatusValue)) {
        showToast('Periksa kembali data pesanan.');
        return;
      }
      Object.assign(existingOrder, { customer, address, date, quantity, total, payment, paymentStatus: paymentStatusValue, processStatus: processStatusValue });
      saveOrders();
      state.ordersDate = date;
      closeAdminOrderForm();
      render();
      showToast('Pesanan berhasil diperbarui.');
    }
    function deleteAdminOrder(orderId) {
      if (state.role !== 'admin') return;
      const order = state.orders.find(entry => entry.id === orderId);
      if (!order || !window.confirm(`Hapus pesanan ${order.id}? Tindakan ini tidak dapat dibatalkan.`)) return;
      state.orders = state.orders.filter(entry => entry.id !== orderId);
      saveOrders();
      render();
      showToast('Pesanan berhasil dihapus.');
    }
    function updateOrderStatus(orderId, status) {
      if (state.role !== 'admin' || !['Diproses', 'Pesanan selesai'].includes(status)) return;
      const order = state.orders.find(entry => entry.id === orderId);
      if (!order) return;
      order.processStatus = status;
      saveOrders();
      renderPage();
      showToast(`Status pesanan diperbarui: ${status}`);
    }
    function cancelCustomerOrder(orderId) {
      if (state.role !== 'customer') return;
      const order = state.orders.find(entry => entry.id === orderId && entry.customerUsername === state.username);
      if (!order || processStatus(order) !== 'Diproses' || !window.confirm(`Batalkan pesanan ${order.id}?`)) return;
      order.processStatus = 'Dibatalkan';
      order.cancelledAt = new Date().toISOString();
      saveOrders();
      renderPage();
      showToast('Pesanan berhasil dibatalkan. Admin akan mendapat informasi ini.');
    }
    function navigatePage(page) {
      if (!allowedPages().includes(page)) return;
      state.page = page;
      if (page === 'orders') state.ordersDate = null;
      render();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    function downloadWeeklyReport() {
      if (state.role !== 'admin') return;
      const { start, end } = getWeekRange();
      const orders = getWeekOrders().slice().sort((a, b) => a.createdAt.localeCompare(b.createdAt));
      const rows = [
        ['Tanggal', 'Nomor pesanan', 'Pelanggan', 'Alamat', 'Metode pembayaran', 'Status pembayaran', 'Status pesanan', 'Bukti pembayaran', 'Jumlah item', 'Total'],
        ...orders.map(order => [order.date, order.id, order.customer, order.address || '-', order.payment || '-', paymentStatus(order), processStatus(order), order.paymentProof?.name || '-', order.quantity, order.total])
      ];
      const csv = rows.map(row => row.map(value => {
        const text = String(value).replace(/^[=+@-]/, "'$&");
        return `"${text.replace(/"/g, '""')}"`;
      }).join(',')).join('\r\n');
      const blob = new Blob(['\ufeff', csv], { type: 'text/csv;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `laporan-jastip-${localDate(start)}-sampai-${localDate(end)}.csv`;
      link.click();
      URL.revokeObjectURL(url);
    }
    function addToCart(itemId) {
      if (state.role !== 'customer') return;
      const shop = CATALOG.find(entry => entry.items.some(item => item.id === itemId));
      const item = shop.items.find(entry => entry.id === itemId);
      if (state.cart[itemId]) state.cart[itemId].quantity += 1;
      else state.cart[itemId] = { item, shop: shop.vendor, quantity: 1 };
      renderCart();
      showToast(`${item.name} ditambahkan ke keranjang`);
    }
    function changeQuantity(itemId, delta) {
      if (!state.cart[itemId]) return;
      state.cart[itemId].quantity += delta;
      if (state.cart[itemId].quantity <= 0) delete state.cart[itemId];
      renderCart();
    }
    function openCheckout() {
      if (state.role !== 'customer' || !cartQuantity()) return;
      document.getElementById('modalRoot').innerHTML = `<div class="modal-backdrop" id="checkoutBackdrop"><form class="modal" id="checkoutForm"><div class="modal-top"><div><h2>Selesaikan pesanan</h2><p>Isi nama dan alamat pengantaran.</p></div><button class="modal-close" type="button" data-close-modal aria-label="Tutup">×</button></div>
        <div class="field"><label for="customerName">Nama pelanggan</label><input id="customerName" name="customerName" placeholder="Nama lengkap" required maxlength="60"></div>
        <div class="field"><label for="customerAddress">Alamat lengkap</label><textarea id="customerAddress" name="customerAddress" placeholder="Nama jalan, nomor rumah, kelurahan, kecamatan" required maxlength="240" rows="3"></textarea></div>
        <div class="field"><label>Metode pembayaran</label><div class="payment-options"><label class="payment-option"><input type="radio" name="payment" value="Tunai" checked> Tunai saat pesanan diterima</label><label class="payment-option"><input type="radio" name="payment" value="Transfer bank"> Transfer bank BRI</label></div></div>
        <div id="transferDetails" class="transfer-details hidden"><strong>Rekening BRI</strong><span>61661234567</span><small>a.n. Desi Widya</small><div class="field"><label for="paymentProof">Unggah bukti transfer (gambar atau PDF, maks. 1 MB)</label><input id="paymentProof" name="paymentProof" type="file" accept="image/*,.pdf,application/pdf"><small id="proofError" class="proof-error" role="alert"></small></div></div>
        <div class="modal-total"><span>Total pesanan</span><span>${money(cartTotal())}</span></div><button class="primary-btn" id="placeOrderBtn" type="submit">Buat pesanan</button></form></div>`;
      document.getElementById('checkoutBackdrop').addEventListener('click', event => { if (event.target.id === 'checkoutBackdrop') closeCheckout(); });
      document.querySelector('[data-close-modal]').addEventListener('click', closeCheckout);
      document.getElementById('checkoutForm').addEventListener('submit', submitOrder);
      document.querySelectorAll('input[name="payment"]').forEach(input => input.addEventListener('change', updatePaymentFields));
      document.getElementById('paymentProof').addEventListener('change', validatePaymentProof);
      document.getElementById('customerName').focus();
    }
    function updatePaymentFields() {
      const transfer = document.querySelector('input[name="payment"]:checked').value === 'Transfer bank';
      document.getElementById('transferDetails').classList.toggle('hidden', !transfer);
      const proofInput = document.getElementById('paymentProof');
      proofInput.required = transfer;
      proofInput.disabled = !transfer;
      if (!transfer) {
        proofInput.value = '';
        document.getElementById('proofError').textContent = '';
      }
      document.getElementById('placeOrderBtn').textContent = transfer ? 'Kirim bukti & buat pesanan' : 'Buat pesanan';
    }
    function validatePaymentProof() {
      const input = document.getElementById('paymentProof');
      const file = input.files[0];
      if (!file || !file.name || file.size === 0) {
        input.setCustomValidity('Pilih bukti transfer terlebih dahulu.');
        document.getElementById('proofError').textContent = 'Pilih bukti transfer terlebih dahulu.';
        return false;
      }
      const invalidType = file && !file.type.startsWith('image/') && file.type !== 'application/pdf';
      const tooLarge = file && file.size > 1024 * 1024;
      const error = invalidType ? 'Unggah file gambar atau PDF.' : tooLarge ? 'Ukuran file maksimal 1 MB.' : '';
      input.setCustomValidity(error);
      document.getElementById('proofError').textContent = error;
      return !error;
    }
    function readFileAsDataUrl(file) {
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.addEventListener('load', () => resolve(reader.result), { once: true });
        reader.addEventListener('error', () => reject(reader.error), { once: true });
        reader.readAsDataURL(file);
      });
    }
    function closeCheckout() { document.getElementById('modalRoot').innerHTML = ''; }
    async function submitOrder(event) {
      event.preventDefault();
      if (state.role !== 'customer') return;
      const formData = new FormData(event.currentTarget);
      const payment = formData.get('payment');
      const proofFile = formData.get('paymentProof');
      if (payment === 'Transfer bank' && (!proofFile || !proofFile.name || proofFile.size === 0 || !validatePaymentProof())) {
        document.getElementById('proofError').textContent = 'Unggah bukti transfer sebelum melanjutkan.';
        return;
      }
      const paymentProof = payment === 'Transfer bank' ? {
        name: proofFile.name,
        type: proofFile.type,
        data: await readFileAsDataUrl(proofFile)
      } : null;
      const order = {
        id: `JT-${String(Date.now()).slice(-6)}`,
        customerUsername: state.username,
        customer: formData.get('customerName').trim(),
        address: formData.get('customerAddress').trim(),
        payment,
        paymentStatus: payment === 'Transfer bank' ? 'Lunas' : 'Belum dibayar',
        processStatus: 'Diproses',
        paymentProof,
        date: localDate(),
        createdAt: new Date().toISOString(),
        total: cartTotal(),
        quantity: cartQuantity(),
        items: cartEntries().map(row => ({ name: row.item.name, shop: row.shop, quantity: row.quantity, price: row.item.price }))
      };
      state.orders.push(order);
      saveOrders();
      state.cart = {};
      closeCheckout();
      state.page = 'categories';
      render();
      showReceipt(order);
    }
    function showReceipt(order) {
      const paid = paymentStatus(order) === 'Lunas';
      const items = order.items.map(item => `<div class="receipt-item"><span>${escapeHtml(item.name)}<small>${escapeHtml(item.shop)} · ${item.quantity} × ${money(item.price)}</small></span><strong>${money(item.quantity * item.price)}</strong></div>`).join('');
      const paymentMessage = paid ? 'Bukti transfer diterima; pembayaran lunas.' : 'Pesanan tunai dibuat dan menunggu pembayaran saat diterima.';
      document.getElementById('modalRoot').innerHTML = `<div class="modal-backdrop" id="receiptBackdrop"><section class="modal receipt-modal" aria-labelledby="receiptTitle"><div class="receipt-top"><div class="brand"><span class="brand-mark">✓</span> titipin.</div><span class="status ${paid ? 'paid' : 'unpaid'}">${escapeHtml(paymentStatus(order))}</span></div><div class="receipt-success">${paymentMessage}</div><h2 id="receiptTitle">Nota pesanan</h2><p class="receipt-number">${escapeHtml(order.id)} · ${shortDate(order.date)}</p><div class="receipt-customer"><div><small>Nama</small><strong>${escapeHtml(order.customer)}</strong></div><div><small>Alamat pengantaran</small><strong>${escapeHtml(order.address)}</strong></div><div><small>Metode pembayaran</small><strong>${escapeHtml(order.payment)}</strong></div>${order.paymentProof ? `<div><small>Bukti pembayaran</small><strong>${escapeHtml(order.paymentProof.name)}</strong></div>` : ''}</div><div class="receipt-items">${items}</div><div class="receipt-total"><span>Total pesanan</span><strong>${money(order.total)}</strong></div><div class="receipt-actions"><button class="primary-btn" type="button" data-download-receipt>↓ Unduh nota</button><button class="quiet-btn" type="button" data-close-receipt>Selesai</button></div></section></div>`;
      document.getElementById('receiptBackdrop').addEventListener('click', event => { if (event.target.id === 'receiptBackdrop') closeReceipt(); });
      document.querySelector('[data-close-receipt]').addEventListener('click', closeReceipt);
      document.querySelector('[data-download-receipt]').addEventListener('click', () => downloadReceipt(order));
    }
    function closeReceipt() { document.getElementById('modalRoot').innerHTML = ''; }
    function downloadReceipt(order) {
      if (state.role !== 'customer') return;
      const itemRows = order.items.map(item => `<tr><td>${escapeHtml(item.name)}<br><small>${escapeHtml(item.shop)} · ${item.quantity} × ${money(item.price)}</small></td><td>${money(item.quantity * item.price)}</td></tr>`).join('');
      const paid = paymentStatus(order) === 'Lunas';
      const receipt = `<!doctype html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Nota ${escapeHtml(order.id)}</title><style>body{font:15px Arial,sans-serif;color:#30232a;max-width:620px;margin:40px auto;padding:24px}header{display:flex;justify-content:space-between;border-bottom:2px solid #762f50;padding-bottom:16px}h1{font-size:24px;margin:26px 0 6px}.muted,small{color:#897783}section{padding:18px 0;border-bottom:1px solid #f0dfe7}section p{margin:8px 0}table{width:100%;border-collapse:collapse;margin:15px 0}td{padding:12px 0;border-bottom:1px solid #f0dfe7}td:last-child{text-align:right}.total{display:flex;justify-content:space-between;font-size:18px;font-weight:bold;padding:18px 0}.paid{color:#762f50;font-weight:bold}.unpaid{color:#9a5c1a;font-weight:bold}@media print{body{margin:0 auto}}</style></head><body><header><strong>titipin.</strong><strong class="${paid ? 'paid' : 'unpaid'}">${escapeHtml(paymentStatus(order))}</strong></header><h1>Nota pesanan</h1><p class="muted">${escapeHtml(order.id)} · ${shortDate(order.date)}</p><section><p><strong>Nama:</strong> ${escapeHtml(order.customer)}</p><p><strong>Alamat:</strong> ${escapeHtml(order.address)}</p><p><strong>Pembayaran:</strong> ${escapeHtml(order.payment)}</p><p><strong>Status pesanan:</strong> ${escapeHtml(processStatus(order))}</p>${order.paymentProof ? `<p><strong>Bukti transfer:</strong> ${escapeHtml(order.paymentProof.name)}</p>` : ''}</section><table><tbody>${itemRows}</tbody></table><div class="total"><span>Total pesanan</span><span>${money(order.total)}</span></div><p class="muted">Terima kasih sudah memesan lewat Titipin.</p></body></html>`;
      const url = URL.createObjectURL(new Blob([receipt], { type: 'text/html;charset=utf-8' }));
      const link = document.createElement('a');
      link.href = url;
      link.download = `nota-${order.id}.html`;
      link.click();
      URL.revokeObjectURL(url);
    }
    let toastTimer;
    function showToast(message) {
      const toast = document.getElementById('toast');
      toast.textContent = message;
      toast.classList.add('show');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => toast.classList.remove('show'), 2600);
    }
    document.getElementById('loginForm').addEventListener('submit', event => {
      event.preventDefault();
      const username = document.getElementById('username').value.trim();
      const password = document.getElementById('password').value;
      const account = USERS[username];
      if (!account || account.password !== password) {
        document.getElementById('loginError').textContent = 'Username atau password salah. Coba lagi.';
        document.getElementById('password').select();
        return;
      }
      sessionStorage.setItem('titipin-user', username);
      state.username = username;
      state.role = account.role;
      state.page = account.role === 'admin' ? 'orders' : 'categories';
      state.cart = {};
      showApp();
    });
    function showApp() {
      document.getElementById('loginScreen').classList.add('hidden');
      document.getElementById('appScreen').classList.remove('hidden');
      render();
    }
    document.getElementById('logoutBtn').addEventListener('click', () => {
      sessionStorage.removeItem('titipin-user');
      state.username = null;
      state.role = null;
      state.cart = {};
      document.getElementById('appScreen').classList.add('hidden');
      document.getElementById('loginScreen').classList.remove('hidden');
      document.getElementById('loginForm').reset();
      document.getElementById('loginError').textContent = '';
    });
    document.getElementById('mobileCartBtn').addEventListener('click', () => document.getElementById('cartPanel').scrollIntoView({ behavior: 'smooth', block: 'center' }));
    const savedUsername = sessionStorage.getItem('titipin-user');
    if (USERS[savedUsername]) {
      state.username = savedUsername;
      state.role = USERS[savedUsername].role;
      state.page = state.role === 'admin' ? 'orders' : 'categories';
      showApp();
    }
    window.addEventListener('storage', event => {
      if (event.key !== 'titipin-orders') return;
      state.orders = loadOrders();
      if (state.page === 'orders' || (state.role === 'customer' && state.page === 'my-orders')) render();
    });
