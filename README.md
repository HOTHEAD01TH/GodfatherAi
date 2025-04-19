# 🚀 AI Code Builder

A powerful web-based IDE that uses AI to help you build, modify, and export web applications with ease.

![AI Code Builder](https://user-images.githubusercontent.com/placeholder/ai-code-builder-screenshot.png)

## ✨ Features

- **Live Code Editor** - Edit code with real-time preview and syntax highlighting
- **AI-Powered Assistance** - Generate and modify code using natural language prompts
- **Project Export** - Download your projects as ZIP files to use anywhere
- **Project Management** - Organize and access all your projects from a central dashboard
- **Modern UI** - Beautiful dark-themed interface with responsive design

## 🔮 Coming Soon

- **Code Templates** - Start new projects from pre-built templates
- **Component Library** - Drag and drop UI components into your projects
- **Collaborative Editing** - Work on projects with team members in real-time
- **Version History** - Track changes and revert to previous versions
- **Deployment Options** - Deploy your projects directly to hosting services

## 🚀 Getting Started

### Prerequisites

- Node.js (>= 14.x)
- npm or yarn
- Clerk account for authentication

### Installation

1. Clone the repository
```bash
git clone <repository-url>
cd ai-code-builder
```

2. Install dependencies
```bash
npm install
# or
yarn install
```

3. Set up environment variables
Create a `.env.local` file in the root directory with the following variables:
```
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=your_clerk_publishable_key
CLERK_SECRET_KEY=your_clerk_secret_key
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL=/dashboard
NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL=/dashboard
```

4. Run the development server
```bash
npm run dev
# or
yarn dev
```

5. Open [http://localhost:3000](http://localhost:3000) in your browser

## 📝 Usage

1. **Create a Project** - Start a new project from the dashboard
2. **Edit Code** - Use the code editor to write and modify your code
3. **Use AI Assistance** - Enter prompts to generate or update code automatically
4. **Preview Changes** - See your changes in real-time with the integrated preview
5. **Export Project** - Download your project as a ZIP file when ready

## 🛠️ Tech Stack

- [Next.js](https://nextjs.org/) - React framework for building the UI
- [Clerk](https://clerk.dev/) - Authentication and user management
- [CodeSandbox](https://codesandbox.io/) - Embedded code editor and preview
- [Tailwind CSS](https://tailwindcss.com/) - Utility-first CSS framework
- [OpenAI](https://openai.com/) - AI model for code generation
- [TypeScript](https://www.typescriptlang.org/) - Type safety throughout the codebase

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgements

- [Clerk](https://clerk.dev/) for authentication
- [CodeSandbox](https://codesandbox.io/) for the embedded editor
- [OpenAI](https://openai.com/) for AI capabilities
- [Tailwind CSS](https://tailwindcss.com/) for styling
