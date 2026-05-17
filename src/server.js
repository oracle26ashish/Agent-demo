const express = require('express');
const path = require('path');

const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname)));

// GET /api/features
app.get('/api/features', (req, res) => {
  res.json([
    {
      id: 1,
      name: 'Neural Processing',
      description: 'Harness the power of deep neural networks to process and analyze complex data patterns in real time.',
      icon: 'brain'
    },
    {
      id: 2,
      name: 'Real-time Analytics',
      description: 'Get instant insights from your data streams with sub-millisecond latency and live dashboards.',
      icon: 'chart-line'
    },
    {
      id: 3,
      name: 'Auto-scaling',
      description: 'Automatically scale your AI workloads up or down based on demand without any manual intervention.',
      icon: 'arrows-expand'
    }
  ]);
});

// GET /api/pricing
app.get('/api/pricing', (req, res) => {
  res.json([
    {
      id: 1,
      name: 'Starter',
      price: '$29/mo',
      features: [
        '1,000 AI requests/month',
        '2 neural models',
        'Basic analytics',
        'Email support'
      ],
      cta: 'Get Started'
    },
    {
      id: 2,
      name: 'Pro',
      price: '$99/mo',
      features: [
        '50,000 AI requests/month',
        '10 neural models',
        'Advanced analytics',
        'Priority support',
        'Custom integrations'
      ],
      cta: 'Go Pro'
    },
    {
      id: 3,
      name: 'Enterprise',
      price: 'Custom',
      features: [
        'Unlimited AI requests',
        'Unlimited neural models',
        'Full analytics suite',
        'Dedicated support',
        'SLA guarantee',
        'On-premise deployment'
      ],
      cta: 'Contact Sales'
    }
  ]);
});

// POST /api/contact
app.post('/api/contact', (req, res) => {
  const { name, email, message } = req.body;

  if (!name || !email || !message) {
    return res.status(400).json({ success: false, error: 'name, email, and message are required' });
  }

  console.log('Contact form submission:', { name, email, message });

  res.json({ success: true, message: 'Thank you for reaching out! We will get back to you shortly.' });
});

app.listen(PORT, () => {
  console.log(`NeuralFlow API server running at http://localhost:${PORT}`);
});
