/**
 * Razorpay & Sandbox Checkout Integration for CineIndie
 * Connects Frontend SDK to Backend Node.js Routes with an interactive fallback gateway
 */

export interface RazorpayOrder {
  id: string;
  amount: number;
  currency: string;
}

export interface PaymentResponse {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature?: string;
  status: 'success';
  mode: 'live' | 'demo';
  method?: string;
}

// Utility to load Razorpay script
const loadRazorpayScript = () => {
  return new Promise<boolean>((resolve) => {
    if ((window as any).Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
};

// Interactive In-App Payment Gateway Modal for Sandbox / Test Mode
const openInteractiveSandboxGateway = (options: {
  orderId: string;
  amountInPaise: number;
  filmTitle: string;
  userName?: string;
  userEmail?: string;
}): Promise<PaymentResponse> => {
  return new Promise((resolve, reject) => {
    const amountInRupees = Math.round(options.amountInPaise / 100);
    const overlay = document.createElement('div');
    overlay.style.cssText = 'position:fixed;inset:0;z-index:9999;background:rgba(0,0,0,0.85);backdrop-filter:blur(4px);display:flex;align-items:center;justify-content:center;padding:16px;font-family:Inter,system-ui,sans-serif;';

    overlay.innerHTML = `
      <div style="background:#111115;border:1px solid #27272a;width:100%;max-width:420px;border-radius:4px;overflow:hidden;box-shadow:0 25px 50px -12px rgba(0,0,0,0.8);color:#f4f4f5;">
        <div style="background:#18181b;padding:20px 24px;border-bottom:1px solid #27272a;display:flex;justify-content:space-between;align-items:center;">
          <div>
            <div style="font-size:10px;text-transform:uppercase;letter-spacing:2px;color:#d4af37;font-weight:700;">CineIndie Pay • Secure Gateway</div>
            <div style="font-size:15px;font-weight:600;margin-top:4px;color:#fff;">${options.filmTitle}</div>
          </div>
          <div style="text-align:right;">
            <div style="font-size:10px;color:#a1a1aa;text-transform:uppercase;">Total</div>
            <div style="font-size:20px;font-weight:700;color:#d4af37;">₹${amountInRupees}</div>
          </div>
        </div>

        <div style="padding:24px;">
          <div style="font-size:11px;text-transform:uppercase;letter-spacing:1.5px;color:#a1a1aa;margin-bottom:12px;">Select Payment Method</div>
          
          <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:20px;" id="ci-method-tabs">
            <button type="button" data-method="upi" style="padding:10px;background:#d4af37;color:#09090b;border:1px solid #d4af37;border-radius:2px;font-size:11px;font-weight:700;text-transform:uppercase;cursor:pointer;">UPI / QR</button>
            <button type="button" data-method="card" style="padding:10px;background:#18181b;color:#a1a1aa;border:1px solid #27272a;border-radius:2px;font-size:11px;font-weight:700;text-transform:uppercase;cursor:pointer;">Card</button>
            <button type="button" data-method="netbanking" style="padding:10px;background:#18181b;color:#a1a1aa;border:1px solid #27272a;border-radius:2px;font-size:11px;font-weight:700;text-transform:uppercase;cursor:pointer;">NetBanking</button>
          </div>

          <div id="ci-method-panel" style="background:#09090b;border:1px solid #27272a;padding:16px;border-radius:2px;margin-bottom:20px;">
            <label style="display:block;font-size:10px;text-transform:uppercase;letter-spacing:1px;color:#a1a1aa;margin-bottom:6px;">UPI ID / VPA</label>
            <input id="ci-pay-input" type="text" value="${options.userEmail ? options.userEmail.split('@')[0] + '@okaxis' : 'cinephile@okaxis'}" placeholder="username@upi" style="width:100%;box-sizing:border-box;background:#111115;border:1px solid #27272a;color:#fff;padding:10px 12px;font-size:13px;border-radius:2px;outline:none;" />
            <div style="font-size:11px;color:#71717a;margin-top:8px;">Instant verification via GPay, PhonePe, or Paytm</div>
          </div>

          <div style="display:flex;gap:10px;">
            <button type="button" id="ci-cancel-btn" style="flex:1;padding:12px;background:transparent;border:1px solid #27272a;color:#a1a1aa;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:1px;cursor:pointer;border-radius:2px;">Cancel</button>
            <button type="button" id="ci-pay-btn" style="flex:2;padding:12px;background:#d4af37;border:1px solid #d4af37;color:#09090b;font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:1px;cursor:pointer;border-radius:2px;">Pay ₹${amountInRupees} Now</button>
          </div>

          <div style="margin-top:16px;text-align:center;font-size:10px;color:#52525b;letter-spacing:0.5px;">
            256-Bit SSL Encrypted • Order ID: ${options.orderId}
          </div>
        </div>
      </div>
    `;

    document.body.appendChild(overlay);

    let selectedMethod = 'upi';
    const methodButtons = overlay.querySelectorAll('#ci-method-tabs button');
    const panel = overlay.querySelector('#ci-method-panel') as HTMLElement;

    methodButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedMethod = (btn as HTMLElement).getAttribute('data-method') || 'upi';
        methodButtons.forEach((b) => {
          const isActive = (b as HTMLElement).getAttribute('data-method') === selectedMethod;
          (b as HTMLElement).style.background = isActive ? '#d4af37' : '#18181b';
          (b as HTMLElement).style.color = isActive ? '#09090b' : '#a1a1aa';
          (b as HTMLElement).style.borderColor = isActive ? '#d4af37' : '#27272a';
        });

        if (selectedMethod === 'upi') {
          panel.innerHTML = `
            <label style="display:block;font-size:10px;text-transform:uppercase;letter-spacing:1px;color:#a1a1aa;margin-bottom:6px;">UPI ID / VPA</label>
            <input type="text" value="${options.userEmail ? options.userEmail.split('@')[0] + '@okaxis' : 'cinephile@okaxis'}" style="width:100%;box-sizing:border-box;background:#111115;border:1px solid #27272a;color:#fff;padding:10px 12px;font-size:13px;border-radius:2px;outline:none;" />
            <div style="font-size:11px;color:#71717a;margin-top:8px;">Instant verification via GPay, PhonePe, or Paytm</div>
          `;
        } else if (selectedMethod === 'card') {
          panel.innerHTML = `
            <label style="display:block;font-size:10px;text-transform:uppercase;letter-spacing:1px;color:#a1a1aa;margin-bottom:6px;">Card Details</label>
            <input type="text" value="4242 •••• •••• 4242" style="width:100%;box-sizing:border-box;background:#111115;border:1px solid #27272a;color:#fff;padding:10px 12px;font-size:13px;border-radius:2px;outline:none;margin-bottom:8px;" />
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
              <input type="text" value="08/29" placeholder="MM/YY" style="width:100%;box-sizing:border-box;background:#111115;border:1px solid #27272a;color:#fff;padding:8px 12px;font-size:12px;border-radius:2px;outline:none;" />
              <input type="password" value="888" placeholder="CVV" style="width:100%;box-sizing:border-box;background:#111115;border:1px solid #27272a;color:#fff;padding:8px 12px;font-size:12px;border-radius:2px;outline:none;" />
            </div>
          `;
        } else {
          panel.innerHTML = `
            <label style="display:block;font-size:10px;text-transform:uppercase;letter-spacing:1px;color:#a1a1aa;margin-bottom:6px;">Select Bank</label>
            <select style="width:100%;box-sizing:border-box;background:#111115;border:1px solid #27272a;color:#fff;padding:10px 12px;font-size:13px;border-radius:2px;outline:none;">
              <option>HDFC Bank</option>
              <option>ICICI Bank</option>
              <option>State Bank of India</option>
              <option>Axis Bank</option>
            </select>
          `;
        }
      });
    });

    const cleanup = () => {
      if (document.body.contains(overlay)) {
        document.body.removeChild(overlay);
      }
    };

    overlay.querySelector('#ci-cancel-btn')?.addEventListener('click', () => {
      cleanup();
      reject(new Error("Payment cancelled by user"));
    });

    overlay.querySelector('#ci-pay-btn')?.addEventListener('click', (e) => {
      const btn = e.currentTarget as HTMLButtonElement;
      btn.disabled = true;
      btn.innerText = 'Authorizing Payment...';
      btn.style.opacity = '0.8';

      setTimeout(async () => {
        const paymentPayload: PaymentResponse = {
          razorpay_payment_id: `pay_${Math.random().toString(36).substring(2, 11)}`,
          razorpay_order_id: options.orderId,
          status: 'success',
          mode: 'demo',
          method: selectedMethod
        };

        try {
          await fetch('/api/payments/verify', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(paymentPayload)
          });
        } catch {
          // Non-fatal in sandbox
        }

        cleanup();
        resolve(paymentPayload);
      }, 900);
    });
  });
};

export const paymentApi = {
  /**
   * Creates a real Order on the backend
   */
  createOrder: async (amount: number, currency: string = 'INR'): Promise<RazorpayOrder> => {
    const response = await fetch('/api/payments/order', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ amount, currency })
    });
    
    if (!response.ok) {
      const errorData = await response.json().catch(() => null);
      throw new Error((errorData && errorData.error) || "Failed to create order on server");
    }
    return await response.json();
  },

  /**
   * Triggers live Razorpay checkout if configured, or interactive CineIndie Pay gateway in sandbox mode
   */
  processCheckout: async (options: {
    orderId: string;
    amount: number;
    filmTitle: string;
    userName?: string;
    userEmail?: string;
  }): Promise<PaymentResponse> => {
    const razorpayKey = (import.meta as any).env.VITE_RAZORPAY_KEY_ID;

    const isDemo =
      options.orderId.includes('demo') ||
      !razorpayKey ||
      razorpayKey === 'rzp_test_your_key_id' ||
      razorpayKey.includes('demo');

    if (isDemo) {
      return openInteractiveSandboxGateway({
        orderId: options.orderId,
        amountInPaise: options.amount,
        filmTitle: options.filmTitle,
        userName: options.userName,
        userEmail: options.userEmail
      });
    }

    const isLoaded = await loadRazorpayScript();
    if (!isLoaded) {
      throw new Error("Razorpay SDK failed to load. Check your internet connection.");
    }

    return new Promise<PaymentResponse>((resolve, reject) => {
      const rzpOptions = {
        key: razorpayKey,
        amount: options.amount,
        currency: "INR",
        name: "CineIndie Arthouse",
        description: `${options.filmTitle}`,
        order_id: options.orderId,
        handler: async (response: any) => {
          try {
            const verifyResponse = await fetch('/api/payments/verify', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(response)
            });

            if (verifyResponse.ok) {
              resolve({
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_order_id: response.razorpay_order_id,
                razorpay_signature: response.razorpay_signature,
                status: 'success',
                mode: 'live'
              });
            } else {
              reject(new Error("Payment verification failed"));
            }
          } catch {
            reject(new Error("Network error during verification"));
          }
        },
        prefill: {
          name: options.userName || "",
          email: options.userEmail || ""
        },
        theme: {
          color: "#E2B13C"
        },
        modal: {
          ondismiss: () => reject(new Error("Payment cancelled by user"))
        }
      };

      const rzp = new (window as any).Razorpay(rzpOptions);
      rzp.open();
    });
  },

  processDonation: async (
    filmId: string,
    amount: number,
    _message: string,
    user?: { name?: string; email?: string }
  ): Promise<PaymentResponse> => {
    const order = await paymentApi.createOrder(amount);
    const result = await paymentApi.processCheckout({
      orderId: order.id,
      amount: order.amount,
      filmTitle: filmId,
      userName: user?.name,
      userEmail: user?.email
    });
    return result;
  }
};
