import { Router } from "express";
import Razorpay from "razorpay";
import crypto from "crypto";

const router = Router();

// Lazy initialize Razorpay
let razorpayInstance: Razorpay | null = null;

function getRazorpay() {
  const key_id = process.env.VITE_RAZORPAY_KEY_ID;
  const key_secret = process.env.RAZORPAY_KEY_SECRET;

  if (!key_id || !key_secret) {
    console.warn("⚠️ Razorpay credentials missing. Using DEMO MODE.");
    return null;
  }

  if (!razorpayInstance) {
    razorpayInstance = new Razorpay({
      key_id,
      key_secret,
    });
  }
  return razorpayInstance;
}

// Create an Order
router.post("/order", async (req, res) => {
  try {
    const { amount, currency = "INR", receipt } = req.body;
    const rzp = getRazorpay();

    if (!rzp) {
      // Mock Order for Demo Mode
      return res.status(200).json({
        id: `order_demo_${Date.now()}`,
        amount: Math.round(amount * 100),
        currency,
        status: 'created',
        notes: { mode: 'demo' }
      });
    }

    const options = {
      amount: Math.round(amount * 100),
      currency,
      receipt: receipt || `receipt_${Date.now()}`,
    };

    const order = await rzp.orders.create(options);
    res.status(200).json(order);
  } catch (error: any) {
    console.error("Razorpay Order Error:", error);
    res.status(500).json({ error: error.message || "Failed to create Razorpay order" });
  }
});

// Verify Payment Signature
router.post("/verify", async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

    // Handle Demo Mode verification
    if (razorpay_order_id?.startsWith('order_demo_')) {
      return res.status(200).json({ status: "success", mode: "demo" });
    }

    const secret = process.env.RAZORPAY_KEY_SECRET;
    if (!secret) throw new Error("Key secret missing for verification");

    const body = razorpay_order_id + "|" + razorpay_payment_id;
    const expectedSignature = crypto
      .createHmac("sha256", secret)
      .update(body.toString())
      .digest("hex");

    const isAuthentic = expectedSignature === razorpay_signature;

    if (isAuthentic) {
      // Here you would typically update your database to mark order as paid
      res.status(200).json({ status: "success" });
    } else {
      res.status(400).json({ status: "failure", message: "Invalid signature" });
    }
  } catch (error: any) {
    console.error("Razorpay Verification Error:", error);
    res.status(500).json({ error: error.message || "Verification failed" });
  }
});

export default router;
