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

Here is everything implemented in the platform so far:

- ✅ **Guided Shopping:** For broad requests (*"I want a laptop"*), the assistant asks clickable questions (OS, use case, budget) and turns the answers into a precise search.
- ✅ **AI Tool Registry:** Dynamically registers and routes tools for the LLM to execute.
- ✅ **Modular Provider Pattern:** Highly scalable architecture for multi-retailer support.
- ✅ **Live Product Search (Two-Stage):** Discovers URLs via Tavily API, then uses Puppeteer & Cheerio to scrape and parse official Argos HTML for maximum accuracy.
- ✅ **Relevance Ranking:** Every result is scored on category, brand, budget and availability, so a phone search doesn't return phone cases and over-budget items are filtered out.
- ✅ **Accessory Recommendations:** *"What ink do I need for my HP DeskJet 2710?"* maps the device to the right accessory and explains why it's compatible.
- ✅ **Comparison Tray:** Interactive frontend tray to queue up to 4 products before initiating an AI-powered comparison.
- ✅ **Shopping Basket:** Add live Argos products from any product card, manage quantities in the basket sidebar, and view or checkout through chat.
- ✅ **Order Tracking & History:** Order tracking and previous order lookup (against a sample order dataset).
- ✅ **Conversation Sidebar:** ChatGPT-style sidebar to manage multiple chats, search history, pin conversations, and auto-generate titles.
- ✅ **Conversation Memory:** Context-aware chat that remembers earlier messages.
- ✅ **Structured JSON Responses:** Replaced brittle markdown parsing with robust JSON UI rendering.
- ✅ **React Frontend:** Fast, modern, and highly responsive user interface with dynamic theme switching (Dark/Light mode).
- ✅ **Multi-LLM Support:** Dynamic `LLM_PROVIDER` layer supporting both **Grok (xAI)** and **OpenRouter** (Gemini/Claude/etc) without code changes.
- ✅ **Responsive Chat UI:** Built with Tailwind CSS.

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
│   │   ├── components/           # UI components (ChatWindow, ProductCard, BasketSidebar)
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

What can users currently do in the application?
- **Search Products:** *"Find me a Samsung phone under £800"*
- **Guided Shopping:** *"I want a laptop"*, then answer the clickable questions to get tailored results.
- **Find Accessories:** *"What ink do I need for my HP DeskJet 2710?"* or *"I need a case for my iPhone 17"*
- **Manage Basket:** Click **Add to basket** on any product card, then *"Show my basket"* or *"Checkout"*
- **Compare Products:** *"Compare iPhone 16 and Samsung Galaxy S25"* to see side-by-side analysis.
- **Track Orders:** *"Where is order ORD-010?"*
- **View Previous Orders:** *"What did I buy last month?"*
- **Ask Shopping Questions:** Have natural conversations about product features.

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
- [x] ChatGPT-Style Conversation Sidebar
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
# Choose 'grok' or 'openrouter'
LLM_PROVIDER=grok
XAI_API_KEY=your_xai_api_key_here
OPENROUTER_API_KEY=your_openrouter_api_key_here
TAVILY_API_KEY=your_tavily_api_key_here
```

### 3. Install & Run Backend
```bash
cd backend
npm install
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
