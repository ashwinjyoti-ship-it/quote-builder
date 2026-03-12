# Equipment Quote Builder

**Professional Sound Equipment Hire Quotation System for NCPA**

## 🌐 Live URLs

- **Deployment URL**: https://d2b0512d.equipment-quote.pages.dev/
- **API Base**: https://d2b0512d.equipment-quote.pages.dev/api
- **GitHub**: https://github.com/ashwinjyoti-ship-it/quote-builder

## ✅ Deployment Status

**Platform**: Cloudflare Pages  
**Status**: ✅ Active and Running  
**Last Deployed**: March 12, 2026  
**Tech Stack**: Hono + TypeScript + React + TailwindCSS  

## 📋 Features

- Browse equipment catalog with search functionality
- Create custom quotes with multiple equipment items
- Calculate totals with GST (18%)
- Copy quotes in email-ready format
- Responsive design for mobile and desktop
- In-memory equipment database with 19 pre-loaded items

## 🔌 API Endpoints

### Equipment Management

- **GET** `/api/equipment` - Get all equipment
- **GET** `/api/equipment/search?q=searchterm` - Search equipment
- **POST** `/api/equipment` - Create new equipment item
- **PATCH** `/api/equipment/:id` - Update equipment item
- **DELETE** `/api/equipment/:id` - Delete equipment item

### Example API Usage

```bash
# Get all equipment
curl https://d2b0512d.equipment-quote.pages.dev/api/equipment

# Search for microphones
curl "https://d2b0512d.equipment-quote.pages.dev/api/equipment/search?q=microphone"

# Create new equipment (JSON)
curl -X POST https://d2b0512d.equipment-quote.pages.dev/api/equipment \
  -H "Content-Type: application/json" \
  -d '{"name":"Test Mic","category":"Microphones","ratePerItem":500}'
```

## 📦 Equipment Catalog

The system includes professional audio equipment:

- **Monitors**: D&B M4 Monitors, Sennheiser G4 In-Ear
- **Microphones**: Shure SM58/SM57, Neumann KM184, Sennheiser, AKG
- **Wireless**: Shure ULXD Systems
- **DI Boxes**: BSS DI Boxes
- **Recording**: 2-Track and Multitrack Recording
- **Intercomms**: Altair Wireless Systems

## 🏗️ Architecture

### Backend (Hono on Cloudflare Workers)
- `/src/index.tsx` - Main Hono application
- In-memory storage with seed data
- RESTful API endpoints
- CORS enabled for API routes

### Frontend (React + Vite)
- `/client/src/` - React application source
- TailwindCSS for styling
- Wouter for routing
- React Query for state management

### Build Process
1. `npx vite build` - Build React frontend
2. `npx esbuild src/index.tsx --bundle` - Bundle Hono worker
3. Output to `/dist` directory
4. `npx wrangler pages deploy dist` - Deploy to Cloudflare

## 🚀 Deployment Commands

```bash
# Build frontend
npx vite build

# Build backend worker
npx esbuild src/index.tsx --bundle --format=esm --platform=neutral --outfile=dist/_worker.js

# Deploy to Cloudflare Pages
npx wrangler pages deploy dist --project-name equipment-quote --commit-dirty=true
```

## 💾 Data Persistence

**Current**: In-memory storage (resets on deployment)  
**Note**: Data resets with each new deployment. For persistent storage, migrate to Cloudflare D1 database.

## 🔒 Authentication

Currently no authentication required. All endpoints are publicly accessible.

## 📱 User Experience

1. **Browse Equipment**: View all available equipment with categories and rates
2. **Search**: Quick search across equipment names and categories
3. **Build Quote**: Add items to quote with quantity selection
4. **Calculate**: Automatic subtotal and GST (18%) calculation
5. **Copy**: One-click copy formatted quote for email

## 🛠️ Tech Stack Details

- **Runtime**: Cloudflare Workers (Edge)
- **Backend Framework**: Hono v4
- **Frontend**: React 18 + TypeScript
- **Styling**: TailwindCSS v3
- **Build Tool**: Vite v7
- **Deployment**: Wrangler CLI
- **Version Control**: Git + GitHub

## 📊 Performance

- Global edge deployment via Cloudflare
- Sub-100ms API response times
- Serverless architecture
- No cold starts

## 🔄 Future Enhancements

- [ ] Migrate to Cloudflare D1 for persistent storage
- [ ] Add user authentication
- [ ] PDF export functionality
- [ ] Equipment availability tracking
- [ ] Quote history and management
- [ ] Admin dashboard for equipment management

## 📝 Notes

- Production URL (`equipment-quote.pages.dev`) requires Cloudflare dashboard configuration
- Deployment-specific URLs work immediately after deployment
- Equipment data seeds fresh on each deployment
- CORS enabled for API integration

---

**Created for**: NCPA Sound Department  
**Maintained by**: Ashwin Jyoti  
**Last Updated**: March 12, 2026
