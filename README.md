<div align="center">

# 🛍️ Retail AI Platform

*A conversational shopping assistant for Argos, powered by Grok (xAI) or any OpenRouter model. Built on a modular provider architecture so it can be extended to other retailers.*

<p align="center">
  <img src="https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React" />
  <img src="https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Node.js-43853D?style=for-the-badge&logo=node.js&logoColor=white" alt="Node.js" />
  <img src="https://img.shields.io/badge/Express.js-404D59?style=for-the-badge" alt="Express" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white" alt="Tailwind CSS" />
  <img src="https://img.shields.io/badge/Vite-B73BFE?style=for-the-badge&logo=vite&logoColor=FFD62E" alt="Vite" />
  <img src="https://img.shields.io/badge/License-MIT-blue.svg?style=for-the-badge" alt="MIT License" />
</p>

</div>

---

## 📑 Table of Contents

- [About the Project](#-about-the-project)
- [Future Vision](#-future-vision)
- [Features](#-features)
- [Architecture](#-architecture)
- [Project Structure](#-project-structure)
- [Current Demo](#-current-demo)
- [Roadmap](#-roadmap)
- [Tech Stack](#-tech-stack)
- [Installation](#-installation)
- [Contributing](#-contributing)
- [License](#-license)
- [Contact](#-contact)

---

## 📖 About the Project

The **Retail AI Platform** is a cutting-edge, scalable AI assistant tailored for the e-commerce and retail sector. Traditional chatbots are rigid and hardcoded; this project uses large language models (LLMs) via **Grok (xAI)** or **OpenRouter** to create a dynamic, conversational shopping assistant that actually understands user intent.

At the core of the platform is a robust **Provider Architecture** and an **AI Tool Registry**. This design allows the AI to intelligently decide which backend tools (e.g., Product Search, Order Tracking, Basket Management) to execute based on the conversation context. The platform is built to support multiple retailers out-of-the-box, with **Argos** as the first supported retailer: live products are discovered with the **Tavily API** and read directly from official Argos product pages.

## 🔭 Future Vision

The long-term goal of the Retail AI Platform is to become a universal, plug-and-play AI solution that can be instantly integrated into any major retailer (e.g., *Argos, Currys, IKEA, Tesco, Walmart*). By leveraging the Provider pattern, new retailers can be onboarded simply by implementing a standard data provider, completely abstracting the complex AI routing and conversational logic from the underlying business data.

---

## ✨ Features

**The store (Stockroom, a demo retailer)**
- ✅ **Browse & search:** 36 products across 8 categories, with brand filters, sorting and product pages.
- ✅ **Basket & checkout:** Home delivery (free over £30) or free click & collect from 5 stores.
- ✅ **Orders:** Order history and a delivery tracker for every order, including the ones you place.
- ✅ **Wishlist:** Save products for later from any product tile or page.

**The AI assistant (bottom-right corner, on every page)**
- ✅ **Open, close, come back:** The chat keeps going while you browse; start a new chat or continue an old one from "Your chats".
- ✅ **Knows your account:** *"Where is my latest order?"*, *"What have I ordered recently?"*, *"What's on my wishlist?"*
- ✅ **Shops for you:** *"Add the AirPods Pro to my basket"*, then *"Checkout"* places a real order.
- ✅ **Guided shopping:** *"I want a laptop"* asks clickable questions (OS, use, budget) and finds a match.
- ✅ **Accessories:** *"What ink does the HP DeskJet 2720 use?"* explains compatibility and shows the right cartridges.
- ✅ **Compare:** Tick products in the chat, or ask *"Compare the PS5 and Xbox Series S"*.
- ✅ **Store questions:** Delivery costs, returns, opening hours and price promise.
- ✅ **Live Argos search:** If the store doesn't stock something, the assistant searches Argos.co.uk live (Tavily + Puppeteer + Cheerio).

**Under the hood**
- ✅ **AI Tool Registry:** The LLM picks one of 7 tools (search, guided shopping, accessories, compare, orders, basket, wishlist).
- ✅ **Relevance ranking:** Results are scored on category, brand, budget and stock, so a phone search doesn't return phone cases.
- ✅ **Independent conversations:** Each chat sends its own history, so chats never mix and survive a server restart.
- ✅ **Multi-LLM:** OpenRouter (any model, default Claude Haiku 5.5) or Grok (xAI), chosen in `.env`.

---

## 🏗️ Architecture

The platform utilizes an LLM-driven Tool Registry that passes structured JSON payloads directly to the frontend for UI rendering. The frontend communicates with the Express backend, where the AI Router intercepts the message, identifies the intent, and dynamically executes registered tools.

```mermaid
graph LR
    User([User Chat Input]) --> Frontend[React Frontend]
    Frontend --> Backend[Express API]
    Backend --> Router[AI Router]
    
    subgraph Tooling Layer
    Router <--> Registry[Tool Registry]
    Registry --> ProductSearch[Product Search Tool]
    Registry --> Decision[Guided Shopping Tool]
    Registry --> Accessory[Accessory Tool]
    Registry --> Comparison[Product Comparison Tool]
    Registry --> Basket[Basket Tool]
    Registry --> OrderTrack[Order Tool]
    end

    Decision --> ProductSearch
    ProductSearch --> Argos[Argos Search Service]
    Accessory --> Argos
    Argos --> Tavily[(Tavily URL Discovery)]
    Argos --> Puppeteer[(Puppeteer + Cheerio Page Parser)]
    Argos --> Ranker[Relevance Ranker]
    
    OrderTrack --> OrderDB[(Order Database)]
    
    subgraph LLM Provider Layer
    Router --> LLMService
    LLMService --> Grok[Grok Provider]
    LLMService --> OpenRouter[OpenRouter Provider]
    end
```

---

## 📂 Project Structure

<details>
<summary>Click to expand</summary>

```text
retail-ai-platform/
├── frontend/                     # React + Vite UI
│   ├── src/
│   │   ├── assistant/            # The floating AI assistant (widget, chat state, result cards)
│   │   ├── components/           # Store UI (header, product tiles, price tags, product art)
│   │   ├── pages/                # Home, category/search, product, basket, checkout, orders, wishlist
│   │   ├── store/                # Basket, wishlist and customer state
│   │   ├── types/                # TypeScript interfaces
│   │   ├── App.tsx               # Main application view
│   │   └── index.css             # Tailwind styling
│   ├── package.json
│   └── vite.config.ts
│
├── backend/                      # Node.js + Express API
│   ├── src/
│   │   ├── config/               # System prompt & accessory compatibility data
│   │   ├── controllers/          # Route handlers
│   │   ├── data/                 # Sample orders, customers and catalogue (JSON)
│   │   ├── middleware/           # Error handling
│   │   ├── providers/            # Search providers (Tavily)
│   │   ├── services/             # Core logic (LLM, Argos search & ranking, basket, comparison)
│   │   ├── shopping/             # Guided shopping question flows
│   │   ├── tools/                # AI Tools (ToolRegistry, ProductSearchTool, BasketTool, ...)
│   │   ├── types/                # TypeScript interfaces
│   │   └── server.ts             # Express entry point
│   └── package.json
│
└── README.md
```
</details>

---

## 🚀 Current Demo

You're signed in as the demo customer **Alex Morgan**, who already has a few orders (one out for delivery, one shipped). Try:
1. Open the assistant and ask *"Where is my latest order?"*
2. *"I want a laptop"* and click through the questions.
3. *"What ink does the HP DeskJet 2720 use?"*
4. Add something to your basket, check out with click & collect, then ask the assistant about your new order.
5. *"What's your returns policy?"* or any general question.

---

## 🗺️ Roadmap

### Completed
- [x] AI Router
- [x] Tool Registry
- [x] Shopping Assistant
- [x] Order Tool
- [x] Product Search
- [x] Beautiful UI Product Cards
- [x] Product Comparison
- [x] AI Shopping Basket
- [x] Live Web Search Integration (Tavily)
- [x] Structured JSON UI Rendering
- [x] Full demo store (catalogue, basket, checkout, orders, wishlist)
- [x] Floating assistant with saved conversations
- [x] Guided Shopping Questions
- [x] Accessory Compatibility Recommendations
- [x] Relevance Ranking & Filtering

### Planned
- [ ] Per-user sessions & persistent basket (currently a single-user demo)
- [ ] Store Availability Tool
- [ ] Voice Shopping
- [ ] Multi Retail Support (Currys, Tesco)
- [ ] Authentication Integration
- [ ] Real Retail APIs Hookup
- [ ] Admin Dashboard

---

## 💻 Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | React 19, Vite, TypeScript |
| **Backend** | Node.js, Express, TypeScript |
| **AI / LLM** | Grok (xAI) & OpenRouter (Gemini, Claude, etc.) |
| **Search / Scraping** | Tavily API, Puppeteer, Cheerio |
| **Styling** | Tailwind CSS v4 |
| **Development** | Nodemon, Vite |

---

## 🛠️ Installation

Follow these steps to run the platform locally on your machine.

### 1. Clone the repository
```bash
git clone https://github.com/chandrakiranmalkapuram/retail-ai-assistant.git
cd retail-ai-assistant
```

### 2. Environment Variables
Create a `.env` file in the `backend/` directory:
```env
PORT=3001
# Choose 'openrouter' (default) or 'grok'. Both need credits on your account.
LLM_PROVIDER=openrouter
# Optional: any model ID from https://openrouter.ai/models (default: anthropic/claude-haiku-5.5)
OPENROUTER_MODEL=anthropic/claude-haiku-5.5
XAI_API_KEY=your_xai_api_key_here
OPENROUTER_API_KEY=your_openrouter_api_key_here
TAVILY_API_KEY=your_tavily_api_key_here
```

### 3. Install & Run Backend
```bash
cd backend
npm install
npm run seed   # creates the demo catalogue, customer and orders (dates relative to today)
npm run dev
```
*The backend will start on `http://localhost:3001`.*

### 4. Install & Run Frontend
Open a new terminal window:
```bash
cd frontend
npm install
npm run dev
```
*The frontend will start on `http://localhost:5173` (or the next available port).*

---

## 🤝 Contributing

Contributions are what make the open-source community such an amazing place to learn, inspire, and create. Any contributions you make are **greatly appreciated**.

1. Fork the Project
2. Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3. Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the Branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📄 License

Distributed under the MIT License. See `LICENSE` for more information.

---

## 📫 Contact

**Chandra Kiran** - [LinkedIn](https://www.linkedin.com/in/chandra-kiran-malkapuram/)

Project Link: [https://github.com/chandrakiranmalkapuram/retail-ai-assistant](https://github.com/chandrakiranmalkapuram/retail-ai-assistant)

<div align="center">
  <i>If you found this project helpful, please consider giving it a ⭐ on GitHub!</i>
</div>
