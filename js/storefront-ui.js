import {
  PAYPAL_BUSINESS,
  SAMPLES,
  buildPayPalCartUrl,
  buildMailtoOrderUrl,
} from './catalog.js';

const CART_KEY = 'fmtv_sovereign_cart_v1';

export class StorefrontManager {
  constructor(options = {}) {
    this.onCartChange = options.onCartChange || (() => {});
    this.cart = this.loadCart();
    this.injectModals();
    this.onCartChange(this.cart, this.getTotalCount(), this.getTotalAmount());
  }

  loadCart() {
    try {
      const raw = localStorage.getItem(CART_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  saveCart() {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(this.cart));
    } catch {}
    this.onCartChange(this.cart, this.getTotalCount(), this.getTotalAmount());
  }

  addItem(item, qty = 1) {
    const existing = this.cart.find((c) => c.id === item.id);
    if (existing) {
      existing.qty += qty;
    } else {
      this.cart.push({
        id: item.id,
        sku: item.sku || item.id,
        title: item.title,
        price: Number(item.price),
        kind: item.kind || 'Digital',
        cover: item.cover || '',
        qty,
      });
    }
    this.saveCart();
  }

  updateQty(id, delta) {
    const item = this.cart.find((c) => c.id === id);
    if (!item) return;
    item.qty += delta;
    if (item.qty <= 0) {
      this.cart = this.cart.filter((c) => c.id !== id);
    }
    this.saveCart();
    this.renderCartModal();
  }

  removeItem(id) {
    this.cart = this.cart.filter((c) => c.id !== id);
    this.saveCart();
    this.renderCartModal();
  }

  clearCart() {
    this.cart = [];
    this.saveCart();
    this.renderCartModal();
  }

  getTotalCount() {
    return this.cart.reduce((s, it) => s + (it.qty || 1), 0);
  }

  getTotalAmount() {
    return this.cart.reduce((s, it) => s + Number(it.price) * (it.qty || 1), 0);
  }

  buyNow(item) {
    const singleItem = {
      id: item.id,
      sku: item.sku || item.id,
      title: item.title,
      price: Number(item.price),
      kind: item.kind || 'Digital',
      cover: item.cover || '',
      qty: 1,
    };
    this.openCheckoutModal([singleItem]);
  }

  openCartModal() {
    this.renderCartModal();
    document.getElementById('fmtvCartModal').classList.add('open');
  }

  openSampleModal(sampleId) {
    const sample = SAMPLES[sampleId];
    if (!sample) return;
    this.activeSample = { id: sampleId, ...sample };
    document.getElementById('fmtvSampleTitle').textContent = sample.title;
    document.getElementById('fmtvSampleAuthor').textContent = sample.author;
    document.getElementById('fmtvSampleBody').textContent = sample.body;
    document.getElementById('fmtvSampleModal').classList.add('open');
  }

  openCheckoutModal(itemsOverride = null) {
    this.checkoutItems = itemsOverride || [...this.cart];
    if (!this.checkoutItems.length) return;
    const total = this.checkoutItems.reduce((s, it) => s + Number(it.price) * (it.qty || 1), 0);
    const listEl = document.getElementById('fmtvCheckoutList');
    listEl.innerHTML = this.checkoutItems
      .map(
        (it) => `
      <div class="fmtv-co-row">
        <span>${it.title} <em>(x${it.qty || 1})</em></span>
        <strong>US$${(Number(it.price) * (it.qty || 1)).toFixed(0)}</strong>
      </div>`
      )
      .join('');
    document.getElementById('fmtvCheckoutTotal').textContent = `US$${total.toFixed(2)}`;
    document.getElementById('fmtvCheckoutErr').textContent = '';
    document.getElementById('fmtvCheckoutFormStage').style.display = 'block';
    document.getElementById('fmtvCheckoutConfirmStage').style.display = 'none';
    document.getElementById('fmtvCartModal').classList.remove('open');
    document.getElementById('fmtvCheckoutModal').classList.add('open');
  }

  renderCartModal() {
    const body = document.getElementById('fmtvCartBody');
    const totalEl = document.getElementById('fmtvCartTotal');
    const checkoutBtn = document.getElementById('fmtvCartCheckoutBtn');
    if (!this.cart.length) {
      body.innerHTML =
        '<p class="fmtv-empty">Your Sovereign Vault cart is empty. Select any eBook or Data Pack to begin.</p>';
      totalEl.textContent = 'US$0.00';
      checkoutBtn.disabled = true;
      return;
    }
    checkoutBtn.disabled = false;
    body.innerHTML = this.cart
      .map(
        (it) => `
      <div class="fmtv-cart-item">
        <div>
          <div class="fmtv-cart-title">${it.title}</div>
          <div class="fmtv-cart-meta">${it.kind} · US$${it.price} each</div>
        </div>
        <div class="fmtv-cart-actions">
          <button type="button" data-act="dec" data-id="${it.id}">−</button>
          <span>${it.qty}</span>
          <button type="button" data-act="inc" data-id="${it.id}">+</button>
          <button type="button" class="fmtv-rm" data-act="rm" data-id="${it.id}">✕</button>
        </div>
      </div>`
      )
      .join('');
    totalEl.textContent = `US$${this.getTotalAmount().toFixed(2)}`;

    body.querySelectorAll('button[data-act]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.id;
        const act = btn.dataset.act;
        if (act === 'inc') this.updateQty(id, 1);
        else if (act === 'dec') this.updateQty(id, -1);
        else if (act === 'rm') this.removeItem(id);
      });
    });
  }

  injectModals() {
    if (document.getElementById('fmtv-modals-root')) return;
    const style = document.createElement('style');
    style.textContent = `
      .fmtv-modal-backdrop {
        position: fixed; inset: 0; z-index: 120;
        background: rgba(2, 6, 16, 0.82);
        backdrop-filter: blur(12px);
        display: none; align-items: center; justify-content: center;
        padding: 16px;
      }
      .fmtv-modal-backdrop.open { display: flex; }
      .fmtv-modal-card {
        width: 100%; max-width: 560px; max-height: 90vh; overflow-y: auto;
        background: rgba(9, 17, 34, 0.96);
        border: 1px solid rgba(56, 189, 248, 0.45);
        border-radius: 16px; padding: 22px; color: #f1f5f9;
        box-shadow: 0 24px 64px rgba(0, 0, 0, 0.75), 0 0 40px rgba(0, 240, 255, 0.14);
      }
      .fmtv-modal-head {
        display: flex; justify-content: space-between; align-items: center;
        border-bottom: 1px solid rgba(148, 163, 184, 0.2);
        padding-bottom: 12px; margin-bottom: 14px;
      }
      .fmtv-modal-head h3 { font-size: 18px; color: #38bdf8; margin: 0; }
      .fmtv-close-x {
        background: rgba(255,255,255,0.08); border: 1px solid rgba(255,255,255,0.18);
        color: #f8fafc; border-radius: 8px; padding: 4px 10px; cursor: pointer; font-weight: 700;
      }
      .fmtv-cart-item {
        display: flex; justify-content: space-between; align-items: center; gap: 10px;
        padding: 10px 12px; border-radius: 10px; margin-bottom: 8px;
        background: rgba(15, 23, 42, 0.8); border: 1px solid rgba(56, 189, 248, 0.2);
      }
      .fmtv-cart-title { font-size: 14px; font-weight: 700; color: #f8fafc; }
      .fmtv-cart-meta { font-size: 12px; color: #94a3b8; }
      .fmtv-cart-actions { display: flex; align-items: center; gap: 6px; }
      .fmtv-cart-actions button {
        background: rgba(56, 189, 248, 0.2); border: 1px solid rgba(56, 189, 248, 0.45);
        color: #fff; border-radius: 6px; width: 26px; height: 26px; cursor: pointer; font-weight: 700;
      }
      .fmtv-cart-actions button.fmtv-rm { background: rgba(244, 63, 94, 0.2); border-color: rgba(244, 63, 94, 0.5); }
      .fmtv-empty { color: #94a3b8; font-size: 14px; padding: 18px 0; text-align: center; }
      .fmtv-co-row {
        display: flex; justify-content: space-between; gap: 12px;
        font-size: 13px; padding: 6px 0; border-bottom: 1px dashed rgba(148,163,184,0.2);
      }
      .fmtv-co-row em { font-style: normal; color: #94a3b8; }
      .fmtv-co-input {
        width: 100%; padding: 10px 12px; border-radius: 8px; margin: 6px 0 8px;
        background: #040a17; border: 1px solid rgba(56, 189, 248, 0.4); color: #f8fafc; font-size: 14px;
      }
      .fmtv-btn-gold {
        width: 100%; padding: 12px 16px; border-radius: 10px; border: none; cursor: pointer;
        background: linear-gradient(135deg, #f59e0b, #fbbf24); color: #050a14;
        font-weight: 800; font-size: 14px; margin-top: 8px;
      }
      .fmtv-btn-cyan {
        width: 100%; padding: 10px 14px; border-radius: 10px; cursor: pointer;
        background: rgba(14, 116, 144, 0.35); border: 1px solid rgba(56, 189, 248, 0.55);
        color: #e0f2fe; font-weight: 700; font-size: 13px; margin-top: 8px; text-decoration: none;
        display: block; text-align: center;
      }
      .fmtv-err { color: #fb7185; font-size: 12px; min-height: 18px; }
      .fmtv-sample-body {
        white-space: pre-wrap; font-size: 14px; line-height: 1.68; color: #cbd5e1;
        background: rgba(4, 10, 22, 0.85); border: 1px solid rgba(56, 189, 248, 0.2);
        border-radius: 10px; padding: 14px; max-height: 55vh; overflow-y: auto;
      }
    `;
    document.head.appendChild(style);

    const root = document.createElement('div');
    root.id = 'fmtv-modals-root';
    root.innerHTML = `
      <!-- CART MODAL -->
      <div id="fmtvCartModal" class="fmtv-modal-backdrop" role="dialog" aria-modal="true" aria-label="Shopping Cart">
        <div class="fmtv-modal-card">
          <div class="fmtv-modal-head">
            <h3>Sovereign Vault Cart</h3>
            <button type="button" class="fmtv-close-x" data-close="fmtvCartModal">✕</button>
          </div>
          <div id="fmtvCartBody"></div>
          <div style="display:flex;justify-content:space-between;align-items:center;margin-top:14px;padding-top:12px;border-top:1px solid rgba(148,163,184,0.2);">
            <span style="color:#94a3b8;font-size:13px;">Total (USD · Multiples of 3/9)</span>
            <strong id="fmtvCartTotal" style="font-size:20px;color:#fbbf24;">US$0.00</strong>
          </div>
          <button type="button" id="fmtvCartCheckoutBtn" class="fmtv-btn-gold">Proceed to PayPal Checkout</button>
          <button type="button" id="fmtvCartClearBtn" class="fmtv-btn-cyan">Clear Cart</button>
        </div>
      </div>

      <!-- CHECKOUT MODAL -->
      <div id="fmtvCheckoutModal" class="fmtv-modal-backdrop" role="dialog" aria-modal="true" aria-label="PayPal Checkout">
        <div class="fmtv-modal-card">
          <div class="fmtv-modal-head">
            <h3>Secure PayPal Checkout</h3>
            <button type="button" class="fmtv-close-x" data-close="fmtvCheckoutModal">✕</button>
          </div>
          <div id="fmtvCheckoutFormStage">
            <div id="fmtvCheckoutList" style="margin-bottom:10px;"></div>
            <div style="display:flex;justify-content:space-between;align-items:center;margin:10px 0 14px;">
              <span style="color:#94a3b8;font-size:13px;">PayPal Recipient</span>
              <code style="color:#38bdf8;font-size:12px;">${PAYPAL_BUSINESS}</code>
            </div>
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">
              <span style="color:#94a3b8;font-size:13px;">Order Total</span>
              <strong id="fmtvCheckoutTotal" style="font-size:22px;color:#fbbf24;">US$0.00</strong>
            </div>
            <label for="fmtvBuyerEmail" style="font-size:12px;color:#cbd5e1;display:block;">
              Delivery Email Address (your eBooks / Data Packs &amp; Deniro 9 receipt arrive here):
            </label>
            <input id="fmtvBuyerEmail" class="fmtv-co-input" type="email" placeholder="you@example.com" />
            <div id="fmtvCheckoutErr" class="fmtv-err"></div>
            <button type="button" id="fmtvLaunchPayPalBtn" class="fmtv-btn-gold">Pay via PayPal or Card &rarr;</button>
            <a id="fmtvMailtoFallback" class="fmtv-btn-cyan" href="#">Send Direct Email Order Instead</a>
            <p style="font-size:11px;color:#94a3b8;margin-top:10px;line-height:1.45;">
              Zero card data touches this site. PayPal accepts both PayPal balances and guest Credit/Debit cards. Every verified order mints a Deniro 9 reward entry.
            </p>
          </div>
          <div id="fmtvCheckoutConfirmStage" style="display:none;">
            <p style="color:#34d399;font-weight:700;font-size:15px;margin-bottom:8px;">PayPal Checkout Window Opened</p>
            <p id="fmtvOrderRefText" style="font-size:13px;color:#cbd5e1;margin-bottom:12px;line-height:1.5;"></p>
            <button type="button" id="fmtvCopyReceiptBtn" class="fmtv-btn-cyan">Copy Order Receipt</button>
            <button type="button" id="fmtvMarkDoneBtn" class="fmtv-btn-gold">Done &amp; Return to Storefront</button>
          </div>
        </div>
      </div>

      <!-- SAMPLE READER MODAL -->
      <div id="fmtvSampleModal" class="fmtv-modal-backdrop" role="dialog" aria-modal="true" aria-label="Sample Excerpt Reader">
        <div class="fmtv-modal-card">
          <div class="fmtv-modal-head">
            <div>
              <h3 id="fmtvSampleTitle">Sample Excerpt</h3>
              <div id="fmtvSampleAuthor" style="font-size:12px;color:#fbbf24;margin-top:2px;"></div>
            </div>
            <button type="button" class="fmtv-close-x" data-close="fmtvSampleModal">✕</button>
          </div>
          <div id="fmtvSampleBody" class="fmtv-sample-body"></div>
          <button type="button" id="fmtvDownloadSampleBtn" class="fmtv-btn-cyan">Download Sample Manifest (.json)</button>
        </div>
      </div>
    `;
    document.body.appendChild(root);

    root.querySelectorAll('[data-close]').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.getElementById(btn.dataset.close).classList.remove('open');
      });
    });
    root.querySelectorAll('.fmtv-modal-backdrop').forEach((bd) => {
      bd.addEventListener('click', (e) => {
        if (e.target === bd) bd.classList.remove('open');
      });
    });

    document.getElementById('fmtvCartCheckoutBtn').addEventListener('click', () => {
      this.openCheckoutModal();
    });
    document.getElementById('fmtvCartClearBtn').addEventListener('click', () => {
      this.clearCart();
    });

    const emailInput = document.getElementById('fmtvBuyerEmail');
    const updateMailto = () => {
      const items = this.checkoutItems || [];
      const total = items.reduce((s, it) => s + Number(it.price) * (it.qty || 1), 0);
      const ref = `FMTV-${Date.now().toString(36).toUpperCase()}`;
      document.getElementById('fmtvMailtoFallback').href = buildMailtoOrderUrl(
        items,
        total,
        emailInput.value.trim(),
        ref
      );
    };
    emailInput.addEventListener('input', updateMailto);

    document.getElementById('fmtvLaunchPayPalBtn').addEventListener('click', () => {
      const email = emailInput.value.trim();
      const errEl = document.getElementById('fmtvCheckoutErr');
      if (!email || !email.includes('@')) {
        errEl.textContent = 'Please enter a valid delivery email address first.';
        return;
      }
      errEl.textContent = '';
      const items = this.checkoutItems || [];
      const url = buildPayPalCartUrl(items, email);
      window.open(url, '_blank', 'noopener');
      const ref = `FMTV-${Date.now().toString(36).toUpperCase()}`;
      const total = items.reduce((s, it) => s + Number(it.price) * (it.qty || 1), 0);
      this.lastReceipt = `Fluid Motion TV Order ${ref}\nPayPal: ${PAYPAL_BUSINESS}\nDeliver To: ${email}\nTotal: US$${total.toFixed(2)}\nItems: ${items.map((i) => `${i.title} x${i.qty || 1}`).join(', ')}\nStatus: PayPal checkout opened · Deniro 9 token queued upon payment.`;
      document.getElementById('fmtvOrderRefText').textContent =
        `Reference ${ref} · US$${total.toFixed(2)} -> ${PAYPAL_BUSINESS}. Complete payment in the PayPal tab; digital files & Deniro 9 confirmation deliver to ${email}.`;
      document.getElementById('fmtvCheckoutFormStage').style.display = 'none';
      document.getElementById('fmtvCheckoutConfirmStage').style.display = 'block';
    });

    document.getElementById('fmtvCopyReceiptBtn').addEventListener('click', () => {
      if (this.lastReceipt && navigator.clipboard) {
        navigator.clipboard.writeText(this.lastReceipt).catch(() => {});
        document.getElementById('fmtvCopyReceiptBtn').textContent = 'Receipt Copied ✓';
      }
    });

    document.getElementById('fmtvDownloadSampleBtn').addEventListener('click', () => {
      if (!this.activeSample) return;
      const payload = JSON.stringify(
        {
          source: 'fluidmotiontv.site',
          paypal_recipient: PAYPAL_BUSINESS,
          sample_id: this.activeSample.id,
          title: this.activeSample.title,
          author: this.activeSample.author,
          excerpt: this.activeSample.body,
          exported_at: new Date().toISOString(),
        },
        null,
        2
      );
      const blob = new Blob([payload], { type: 'application/json;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = this.activeSample.downloadName || `${this.activeSample.id}-preview.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    });

    document.getElementById('fmtvMarkDoneBtn').addEventListener('click', () => {
      if (this.checkoutItems && this.checkoutItems.length === this.cart.length && this.cart.length > 0) {
        this.clearCart();
      }
      document.getElementById('fmtvCheckoutModal').classList.remove('open');
    });
  }
}
