# 🚀 Task & Project Management Dashboard

A modern, full-featured Kanban board and project management dashboard built with React and Tailwind CSS. It focuses on a pristine user experience, fast performance, and robust client-side architecture.

![Dashboard Preview](https://via.placeholder.com/1200x600?text=Task+%26+Project+Management+Dashboard)

## ✨ Features

- **Interactive Kanban Board:** Fluid drag-and-drop task management powered by `@dnd-kit/core`.
- **Rich Task Modals:** Support for markdown descriptions, subtask checklists with progress tracking, custom tags, due dates, and assignee assignments.
- **Global Search & Filtering:** Instantly find tasks and projects across the entire board.
- **Data Analytics:** Real-time visual insights and task metrics using `recharts`.
- **Customizable Theming:** Built-in Light and Dark modes with a modern glassmorphism UI.
- **Client-Side Persistence:** Zero backend required! Everything is safely stored using advanced `localStorage` hooks.
- **Data Portability:** 1-Click CSV export for reporting and analysis outside the app.

## 🛠️ Built With

- **React Router v6** (Protected routing and layouts)
- **Tailwind CSS** (Utility-first styling, dark mode, responsive design)
- **@dnd-kit/core** (Accessible, high-performance drag and drop)
- **lucide-react** (Beautiful, consistent SVG icons)
- **recharts** (Composable charting library for React)
- **Context API** (Global state for authentication, notifications, and theming)

## 🚀 Getting Started

### Prerequisites

Ensure you have Node.js and npm (or yarn/pnpm) installed on your machine.

- Node.js (v16.x or later recommended)

### Installation

1. **Clone the repository:**

   ```bash
   git clone https://github.com/yourusername/project-6-dashboard.git
   cd project-6-dashboard
   ```

2. **Install dependencies:**

   ```bash
   npm install
   ```

3. **Start the development server:**

   ```bash
   npm run dev
   ```

4. **Open your browser:**
   Navigate to `http://localhost:5173` (or the port provided in your terminal).

## 📁 Project Structure

```
src/
├── components/       # Reusable UI components (Sidebar, TopBar, Modals, Buttons)
├── context/          # React Context providers (Auth, Theme, Notifications)
├── hooks/            # Custom React hooks (useLocalStorage, useSearch, etc.)
├── pages/            # Page-level components (BoardPage, DashboardPage, Login)
├── data/             # Initial dummy data and configurations
├── App.jsx           # Main application routing and wrapper
└── main.jsx          # React entry point
```

## 🧠 Key Technical Decisions

- **Why `localStorage`?**
  To demonstrate complex frontend state management without the overhead of a backend. Data is aggressively synced using a custom `useLocalStorage` hook to ensure offline reliability.
- **Why `@dnd-kit`?**
  It provides a highly extensible and accessible drag-and-drop toolkit compared to older libraries, fully supporting touch devices and screen readers out of the box.
- **Component Architecture:**
  The app heavily utilizes a functional, hook-based architecture. Context is used sparingly for true global state (theme, notifications) to prevent unnecessary re-renders in the heavy Kanban board component.

## 🤝 Contributing

This project was built for a Demo Day presentation, but contributions are welcome! Feel free to fork the repository, create a feature branch, and submit a Pull Request.

## 📝 License

This project is open-source and available under the [MIT License](LICENSE).
