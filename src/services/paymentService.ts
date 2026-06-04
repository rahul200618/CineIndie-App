/**
 * Razorpay Checkout Integration for CineIndie
 * Connects Frontend SDK to Backend Node.js Routes
 */

export interface RazorpayOrder {
  id: string;
  amount: number;
  currency: string;
}

// Utility to load Razorpay script
const loadRazorpayScript = () => {
  return new Promise((resolve) => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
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
   * Triggers the official Razorpay.open() checkout flow
   */
  processCheckout: async (options: {
    orderId: string;
    amount: number;
    filmTitle: string;
    userName?: string;
    userEmail?: string;
  }) => {
    const isLoaded = await loadRazorpayScript();
    
    if (!isLoaded) {
      throw new Error("Razorpay SDK failed to load. Check your internet connection.");
    }

    return new Promise((resolve, reject) => {
      const razorpayKey = (import.meta as any).env.VITE_RAZORPAY_KEY_ID;
      
      // Detailed logging for debugging
      console.log("💳 Checkout Params:", { 
        orderId: options.orderId, 
        amount: options.amount,
        hasKey: !!razorpayKey,
        keyPrefix: razorpayKey?.substring(0, 8)
      });

      // Enhanced demo detection:
      // 1. Order ID contains 'demo'
      // 2. No key provided
      // 3. Key is a placeholder (starts with 'rzp_test_demo')
      const isDemo = 
        options.orderId.includes('demo') || 
        !razorpayKey || 
        razorpayKey === 'rzp_test_your_key_id' ||
        razorpayKey.includes('demo');
      
      if (isDemo) {
        console.log("⚡ [DEMO MODE] Bypassing Razorpay popup. Simulating success...");
        // Simulate a slight delay for the "processing" feel
        setTimeout(() => {
          resolve({
            razorpay_payment_id: `pay_demo_${Math.random().toString(36).substr(2, 9)}`,
            razorpay_order_id: options.orderId,
            status: 'success',
            mode: 'demo'
          });
        }, 2000);
        return;
      }

      const rzpOptions = {
        key: razorpayKey,
        amount: Math.round(options.amount * 100),
        currency: "INR",
        name: "CineIndie Arthouse",
        description: `Watching ${options.filmTitle}`,
        order_id: options.orderId,
        handler: async (response: any) => {
          // Verify on backend
          try {
            const verifyResponse = await fetch('/api/payments/verify', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(response)
            });
            
            if (verifyResponse.ok) resolve(response);
            else reject(new Error("Payment verification failed"));
          } catch (e) {
            reject(new Error("Network error during verification"));
          }
        },
        prefill: {
          name: options.userName || "",
          email: options.userEmail || ""
        },
        theme: {
          color: "#E2B13C" // CineIndie Gold
        },
        modal: {
          ondismiss: () => reject(new Error("Payment cancelled by user"))
        }
      };

      const rzp = new (window as any).Razorpay(rzpOptions);
      rzp.open();
    });
  },

  processDonation: async (filmId: string, amount: number, message: string, user?: { name?: string, email?: string }) => {
    try {
      console.log(`💰 Initiating Razorpay payment for ₹${amount}`);
      
      // 1. Create order on server
      const order = await paymentApi.createOrder(amount);
      
      // 2. Open checkout popup
      const result = await paymentApi.processCheckout({
        orderId: order.id,
        amount: order.amount,
        filmTitle: filmId,
        userName: user?.name,
        userEmail: user?.email
      });
      
      console.log("✅ Payment Successful:", result);
      return true;
    } catch (err: any) {
      console.error("❌ Razorpay Error:", err.message);
      throw err;
    }
  }
};
