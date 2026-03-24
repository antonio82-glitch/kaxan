// api/create-payment-intent.js
// Vercel Serverless Function — Stripe PaymentIntent
// Deploy this file to your Vercel project under /api/

const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

module.exports = async (req, res) => {
  // Allow CORS from your Hostinger domain
  const origin = req.headers.origin;
  res.setHeader('Access-Control-Allow-Origin', origin || '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  // Handle preflight
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const {
      amount,        // in cents (e.g. 234000 = $2,340.00)
      tourName,      // e.g. "Torres del Paine Circuit Trek"
      customerEmail, // optional — for receipt
      customerName,  // optional — for receipt
      pointsDiscount // in cents, already subtracted from amount
    } = req.body;

    // Validate amount
    if (!amount || typeof amount !== 'number' || amount < 50) {
      return res.status(400).json({ error: 'Invalid amount' });
    }

    const paymentIntent = await stripe.paymentIntents.create({
      amount,                     // already in cents
      currency: 'usd',
      automatic_payment_methods: { enabled: true },
      description: `Kaxan Expeditions — ${tourName || 'Tour Booking'}`,
      receipt_email: customerEmail || undefined,
      metadata: {
        tourName: tourName || '',
        customerName: customerName || '',
        pointsDiscount: pointsDiscount ? `${pointsDiscount} cents` : '0',
        source: 'kaxan-website'
      }
    });

    res.status(200).json({
      clientSecret: paymentIntent.client_secret,
      paymentIntentId: paymentIntent.id
    });

  } catch (err) {
    console.error('Stripe error:', err.message);
    res.status(500).json({ error: err.message });
  }
};
