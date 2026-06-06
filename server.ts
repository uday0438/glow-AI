import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';
import { promises as fs } from 'fs';
import crypto from 'crypto';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const port = process.env.PORT || 3001;

// Enable large JSON payloads for base64 image uploads
app.use(express.json({ limit: '10mb' }));

// Initialize Google GenAI
const apiKey = process.env.GEMINI_API_KEY;
let ai: GoogleGenAI | null = null;

if (apiKey && apiKey !== 'MY_GEMINI_API_KEY' && apiKey.trim() !== '') {
  ai = new GoogleGenAI({ apiKey });
  console.log("Gemini API Client initialized successfully.");
} else {
  console.warn("WARNING: GEMINI_API_KEY environment variable is not configured or is placeholder. AI Chat & Simulator will fall back to mock responses.");
}

// Centralized In-memory database cache
let dbCache: any = null;

const getDbPaths = () => {
  return [
    path.join(__dirname, 'db.json'),
    path.join(process.cwd(), 'db.json'),
    path.join(__dirname, '..', 'db.json')
  ];
};

const getDb = async () => {
  if (dbCache) return dbCache;
  const paths = getDbPaths();
  let lastError = null;
  for (const dbPath of paths) {
    try {
      const data = await fs.readFile(dbPath, 'utf-8');
      dbCache = JSON.parse(data);
      console.log(`Database successfully loaded from: ${dbPath}`);
      return dbCache;
    } catch (error) {
      lastError = error;
    }
  }
  console.warn("WARNING: Could not read db.json from any known paths. Using default structure:", lastError);
  dbCache = { salons: [], users: [], wishlists: {}, bookings: {} };
  return dbCache;
};

const saveDb = async (data: any) => {
  dbCache = data;
  const paths = getDbPaths();
  for (const dbPath of paths) {
    try {
      await fs.writeFile(dbPath, JSON.stringify(data, null, 2));
      console.log(`Database successfully saved to: ${dbPath}`);
      return;
    } catch (error) {
      // Continue trying other paths, write failures are normal on read-only systems
    }
  }
  console.warn("WARNING: Could not write to db.json on any path (this is expected on read-only environments like Vercel). Changes will be kept in-memory for this session.");
};

// Read salons database from db.json
const getSalonsData = async () => {
  const db = await getDb();
  return db.salons || [];
};

// GET all salons
app.get('/api/salons', async (req, res) => {
  const salons = await getSalonsData();
  res.json(salons);
});

// GET single salon
app.get('/api/salons/:id', async (req, res) => {
  const salons = await getSalonsData();
  const salon = salons.find((s: any) => s.id === req.params.id);
  if (!salon) {
    return res.status(404).json({ error: "Salon not found" });
  }
  res.json(salon);
});

// GET style predictions and social beauty trends
app.get('/api/predictions', async (req, res) => {
  const fallbackTrends = [
    {
      id: "t1",
      title: "French Caramel Balayage",
      description: "Warm honey highlights and seamless color melts are trending all over Instagram and TikTok this week.",
      image: "https://images.unsplash.com/photo-1562322140-8baeececf3df?q=80&w=2938&auto=format&fit=crop",
      serviceName: "Balayage Global Color",
      salonId: "s1"
    },
    {
      id: "t2",
      title: "Korean Glass Skin Facial",
      description: "Deconstruct your skincare routine. The ultra-hydrated glass skin aesthetic is highly requested this season.",
      image: "https://images.unsplash.com/photo-1522337660859-02fbefca4702?q=80&w=2938&auto=format&fit=crop",
      serviceName: "Korean Glass Skin Facial",
      salonId: "s2"
    },
    {
      id: "t3",
      title: "HydraFacial Glow",
      description: "Rejuvenating skin detoxes and custom moisture therapies are in high demand for urban pollution protection.",
      image: "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?q=80&w=2940&auto=format&fit=crop",
      serviceName: "Advanced HydraFacial Therapy",
      salonId: "s7"
    }
  ];

  if (!ai) {
    return res.json({ trends: fallbackTrends });
  }

  try {
    const prompt = 
      "Analyze current social media beauty trends for June 2026. Suggest 3 trending looks " +
      "specifically matching these services: " +
      "1. 'Balayage Global Color' at Luxe Studio (ID: s1), " +
      "2. 'Korean Glass Skin Facial' at Aura Beauty Lounge (ID: s2), " +
      "3. 'Advanced HydraFacial Therapy' at Bodycraft Salon (ID: s7). " +
      "Return the response as a JSON object with this exact structure: " +
      "{" +
      "  \"trends\": [" +
      "    {" +
      "      \"id\": \"string (e.g. t1, t2)\"," +
      "      \"title\": \"string (Name of the style look)\"," +
      "      \"description\": \"string (Short description of social media trend & why it works)\"," +
      "      \"image\": \"string (Use one of the Unsplash URLs from the prompt description)\"," +
      "      \"serviceName\": \"string (Exact service name from the list above)\"," +
      "      \"salonId\": \"string (Exact salon ID from the list above)\"" +
      "    }" +
      "  ]" +
      "} " +
      "Please keep Unsplash image URLs: " +
      "For Balayage: https://images.unsplash.com/photo-1562322140-8baeececf3df?q=80&w=2938&auto=format&fit=crop " +
      "For Glass Skin: https://images.unsplash.com/photo-1522337660859-02fbefca4702?q=80&w=2938&auto=format&fit=crop " +
      "For HydraFacial: https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?q=80&w=2940&auto=format&fit=crop";

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json'
      }
    });

    const reply = JSON.parse(response.text || '{}');
    if (reply.trends && Array.isArray(reply.trends) && reply.trends.length > 0) {
      return res.json(reply);
    }
    res.json({ trends: fallbackTrends });
  } catch (error) {
    console.error("Gemini failed, using static style fallback:", error);
    res.json({ trends: fallbackTrends });
  }
});

// POST chat messages to Gemini API
app.post('/api/chat', async (req, res) => {
  try {
    const { messages } = req.body;
    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: "Invalid request payload. Expected an array of messages." });
    }

    if (!ai) {
      const mockResponses = [
        "Based on what you mentioned, I would highly recommend a keratin consultation and deep hydration treatments. Luxe Studio in Indiranagar specializes exactly in this.",
        "That sounds like a beautiful occasion! For premium bridal styling in Indiranagar, The Velvet Chair is highly rated by our users.",
        "Got it. A budget of ₹3000 should easily cover a premium haircut and spa. Let me show you some options."
      ];
      const randomResponse = mockResponses[Math.floor(Math.random() * mockResponses.length)];
      return res.json({ reply: `[Mock API Connection] ${randomResponse}` });
    }

    const contents = messages.map((msg: any) => ({
      role: msg.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: msg.content }]
    }));

    const systemInstruction = 
      "You are the GlowAI Concierge, a helpful and sophisticated beauty assistant for premium salons in Bangalore " +
      "(Luxe Studio in Indiranagar, Aura Beauty Lounge in Koramangala, The Velvet Chair in Whitefield, Franck Provost Paris HSR, and Jean-Claude Biguine). " +
      "Assist users with recommendations, budget planning, bookings, and styling advice based on the salons' services and descriptions. " +
      "Keep your responses concise, luxurious, and elegant.";

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: contents,
      config: {
        systemInstruction: systemInstruction,
      }
    });

    const reply = response.text || "I didn't receive a response from the model. Please try again.";
    res.json({ reply });
  } catch (error: any) {
    console.error("Error generating content via Gemini API:", error);
    res.status(500).json({ error: error.message || "Internal Server Error" });
  }
});

// POST selfie for facial structure & style simulation
app.post('/api/simulate', async (req, res) => {
  try {
    const { image } = req.body;
    if (!image) {
      return res.status(400).json({ error: "Missing image parameter" });
    }

    if (!ai) {
      // Fallback analysis if API key is not configured
      return res.json({
        faceShape: "Oval",
        skinTone: "Warm Honey",
        hairType: "Thick / Wavy",
        recommendations: [
          { title: "Balayage Highlight", description: "Enhances your warm honey skin tone and adds dimension to your thick locks.", matchRate: 98 },
          { title: "Glass Skin Facial", description: "Complements your skin type by hydrating and delivering a clean, luminous glow.", matchRate: 95 },
          { title: "Bridal Airbrush", description: "Tailored to accentuate your classic oval face shape for premium events.", matchRate: 92 },
          { title: "Premium Color", description: "Rich deep highlights designed to add depth to your high density hair.", matchRate: 90 }
        ]
      });
    }

    // Parse base64 content type
    const matches = image.match(/^data:([A-Za-z-+\/]+);base64,(.+)$/);
    let mimeType = 'image/jpeg';
    let base64Data = image;

    if (matches && matches.length === 3) {
      mimeType = matches[1];
      base64Data = matches[2];
    }

    const prompt = 
      "Analyze this person's face shape, skin tone, and hair type. Recommend 4 styling packages (cuts, colors, facials, or makeup options) from the list below: " +
      "1. Balayage Highlight, 2. Glass Skin Facial, 3. Bridal Airbrush, 4. Premium Color. " +
      "Return the analysis as a clean JSON object matching this structure: " +
      "{" +
      "  \"faceShape\": \"string (e.g. Oval, Square, Round)\"," +
      "  \"skinTone\": \"string (e.g. Warm Honey, Olive, Cool Porcelain)\"," +
      "  \"hairType\": \"string (e.g. Thick/Wavy, Fine/Straight)\"," +
      "  \"recommendations\": [" +
      "    {" +
      "      \"title\": \"string (Exact name matching one of the 4 packages above)\"," +
      "      \"description\": \"string (why it suits their traits)\"," +
      "      \"matchRate\": \"number (percentage value between 70 and 99)\"" +
      "    }" +
      "  ]" +
      "}";

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: [
        {
          role: 'user',
          parts: [
            {
              inlineData: {
                mimeType: mimeType,
                data: base64Data
              }
            },
            {
              text: prompt
            }
          ]
        }
      ],
      config: {
        responseMimeType: 'application/json'
      }
    });

    const reply = JSON.parse(response.text || '{}');
    res.json(reply);
  } catch (error: any) {
    console.error("Error analyzing image via Gemini API:", error);
    res.status(500).json({ error: error.message || "Internal Server Error" });
  }
});

// POST generate image style via Imagen 3 API
app.post('/api/generate-style', async (req, res) => {
  const { image, style } = req.body;
  if (!style) {
    return res.status(400).json({ error: "Missing style parameters" });
  }

  // Stock styled overlays as fallbacks
  const fallbackStyles: Record<string, string> = {
    "French Balayage": "https://images.unsplash.com/photo-1562322140-8baeececf3df?q=80&w=2938&auto=format&fit=crop",
    "Modern Shag": "https://images.unsplash.com/photo-1600948836101-f9ffda59d250?q=80&w=2936&auto=format&fit=crop",
    "Classic Fade": "https://images.unsplash.com/photo-1560066984-138dadb4c035?q=80&w=2874&auto=format&fit=crop"
  };

  const defaultImg = fallbackStyles[style] || "https://images.unsplash.com/photo-1562322140-8baeececf3df?q=80&w=2938&auto=format&fit=crop";

  if (!ai) {
    // Return mock delay to simulate generation
    await new Promise(resolve => setTimeout(resolve, 2000));
    return res.json({ resultImage: defaultImg });
  }

  try {
    // Generate styling using Imagen 3
    const response = await ai.models.generateImages({
      model: 'imagen-3.0-generate-002',
      prompt: `A highly realistic professional close-up salon portrait of a person showing off their brand new hair styling: ${style}. Styled locks, matching professional lighting.`,
      config: {
        numberOfImages: 1,
        outputMimeType: 'image/jpeg',
        aspectRatio: '1:1'
      }
    });

    if (response.generatedImages && response.generatedImages[0]) {
      const imageBytes = response.generatedImages[0].image.imageBytes;
      const resultImage = `data:image/jpeg;base64,${imageBytes}`;
      return res.json({ resultImage });
    }
    
    res.json({ resultImage: defaultImg });
  } catch (error: any) {
    console.error("Imagen 3 generation failed, using static style overlay fallback:", error);
    res.json({ resultImage: defaultImg });
  }
});

// POST review submission, sentiment analysis, and pros/cons summary update via Gemini
app.post('/api/salons/:id/reviews', async (req, res) => {
  const { id } = req.params;
  const { rating, review, authorName } = req.body;
  if (!review || !rating) {
    return res.status(400).json({ error: "Missing rating or review text." });
  }

  try {
    const db = await getDb();
    const salons = db.salons || [];
    const salonIndex = salons.findIndex((s: any) => s.id === id);
    if (salonIndex === -1) {
      return res.status(404).json({ error: "Salon not found" });
    }

    const salon = salons[salonIndex];
    
    if (!salon.userReviews) {
      salon.userReviews = [];
    }
    
    const newReview = {
      author: authorName || "Anonymous User",
      rating: Number(rating),
      content: review,
      date: new Date().toLocaleDateString()
    };
    
    salon.userReviews.unshift(newReview);
    
    // Increment total reviews count
    salon.reviews += 1;
    // Calculate new average rating
    salon.rating = Number(((salon.rating * (salon.reviews - 1) + Number(rating)) / salon.reviews).toFixed(1));

    // Call Gemini to analyze sentiment and update the Pros/Cons insights
    if (ai) {
      const prompt = 
        `Analyze the new review for salon "${salon.name}": "${review}" (Rating: ${rating}/5). ` +
        `Current Pros: ${JSON.stringify(salon.aiSummary.pros)}. ` +
        `Current Cons: ${JSON.stringify(salon.aiSummary.cons)}. ` +
        `Based on this new review, update the pros and cons list to reflect customer sentiment. ` +
        `Return the response as a JSON object with this exact structure: ` +
        `{ "pros": ["string"], "cons": ["string"] }`;

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
          responseMimeType: 'application/json'
        }
      });

      const updatedInsight = JSON.parse(response.text || '{}');
      if (updatedInsight.pros && updatedInsight.cons) {
        salon.aiSummary = updatedInsight;
      }
    } else {
      // Offline fallback: append review snippet to Pros/Cons list
      if (Number(rating) >= 4) {
        salon.aiSummary.pros.push(review.substring(0, 35) + "...");
      } else {
        salon.aiSummary.cons.push(review.substring(0, 35) + "...");
      }
    }

    // Persist changes back to database
    db.salons[salonIndex] = salon;
    await saveDb(db);
    
    res.json({ success: true, salon });
  } catch (error: any) {
    console.error("Error submitting review:", error);
    res.status(500).json({ error: error.message || "Internal Server Error" });
  }
});

// Helper to hash password
const hashPassword = (password: string) => {
  return crypto.createHash('sha256').update(password).digest('hex');
};

// POST /api/auth/register
app.post('/api/auth/register', async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ error: "Missing required fields: name, email, password" });
  }
  try {
    const db = await getDb();
    if (!db.users) db.users = [];
    
    const existingUser = db.users.find((u: any) => u.email.toLowerCase() === email.toLowerCase());
    if (existingUser) {
      return res.status(400).json({ error: "A user with this email address already exists." });
    }
    
    const newUser = {
      uid: `uid_${Math.floor(100000 + Math.random() * 900000)}`,
      email: email.toLowerCase(),
      displayName: name,
      passwordHash: hashPassword(password)
    };
    
    db.users.push(newUser);
    await saveDb(db);
    
    const { passwordHash, ...userResponse } = newUser;
    res.json(userResponse);
  } catch (error: any) {
    console.error("Error in registration:", error);
    res.status(500).json({ error: error.message || "Internal server error" });
  }
});

// POST /api/auth/login
app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: "Missing email or password" });
  }
  try {
    const db = await getDb();
    if (!db.users) db.users = [];
    
    const user = db.users.find((u: any) => u.email.toLowerCase() === email.toLowerCase());
    if (!user || user.passwordHash !== hashPassword(password)) {
      return res.status(400).json({ error: "Invalid email or password." });
    }
    
    const { passwordHash, ...userResponse } = user;
    res.json(userResponse);
  } catch (error: any) {
    console.error("Error in login:", error);
    res.status(500).json({ error: error.message || "Internal server error" });
  }
});

// GET /api/users/:userId/wishlist
app.get('/api/users/:userId/wishlist', async (req, res) => {
  try {
    const db = await getDb();
    const wishlist = (db.wishlists && db.wishlists[req.params.userId]) || [];
    res.json(wishlist);
  } catch (error) {
    console.error("Error fetching wishlist:", error);
    res.json([]);
  }
});

// POST /api/users/:userId/wishlist
app.post('/api/users/:userId/wishlist', async (req, res) => {
  const { wishlist } = req.body;
  if (!Array.isArray(wishlist)) {
    return res.status(400).json({ error: "Wishlist must be an array" });
  }
  try {
    const db = await getDb();
    if (!db.wishlists) db.wishlists = {};
    db.wishlists[req.params.userId] = wishlist;
    await saveDb(db);
    res.json({ success: true });
  } catch (error: any) {
    console.error("Error saving wishlist:", error);
    res.status(500).json({ error: error.message || "Internal server error" });
  }
});

// GET /api/users/:userId/bookings
app.get('/api/users/:userId/bookings', async (req, res) => {
  try {
    const db = await getDb();
    const bookings = (db.bookings && db.bookings[req.params.userId]) || [];
    res.json(bookings);
  } catch (error) {
    console.error("Error fetching bookings:", error);
    res.json([]);
  }
});

// POST /api/users/:userId/bookings
app.post('/api/users/:userId/bookings', async (req, res) => {
  const { bookings } = req.body;
  if (!Array.isArray(bookings)) {
    return res.status(400).json({ error: "Bookings must be an array" });
  }
  try {
    const db = await getDb();
    if (!db.bookings) db.bookings = {};
    db.bookings[req.params.userId] = bookings;
    await saveDb(db);
    res.json({ success: true });
  } catch (error: any) {
    console.error("Error saving bookings:", error);
    res.status(500).json({ error: error.message || "Internal server error" });
  }
});

// Serve static files from the Vite build directory
app.use(express.static(path.join(__dirname, 'dist')));

// Fallback to index.html for SPA routing
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'dist', 'index.html'));
});

if (!process.env.VERCEL) {
  app.listen(port, () => {
    console.log(`GlowAI backend server running on port ${port}`);
  });
}

export default app;
