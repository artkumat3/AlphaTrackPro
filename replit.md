# LFIS AlphaTrack - Academic Tracking System

## Overview

LFIS AlphaTrack is a comprehensive web-based academic tracking system designed for Class 10 Alpha students at Little Flower International School, Mau. The application serves as a centralized platform for students, parents, and teachers to monitor academic progress, track activities, manage assignments, and analyze performance data leading up to board exams scheduled for February 15, 2026.

The system features role-based dashboards with AI-powered insights, real-time progress tracking, grade management, assignment handling, and communication tools. It emphasizes board exam preparation with countdown timers and readiness analysis, while maintaining a secure, user-friendly interface with glassmorphism design aesthetics.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
The application uses a modern React-based Single Page Application (SPA) architecture built with TypeScript. The frontend leverages Vite for development tooling and build optimization, providing fast hot-reload capabilities and efficient bundling. The component library is based on Radix UI primitives with custom styling using Tailwind CSS, implementing a dark theme with glassmorphism effects.

The routing system uses Wouter for lightweight client-side navigation, enabling role-based page access without full page refreshes. State management is handled through React Query for server state and React Context for authentication state, ensuring efficient data fetching and caching.

### Backend Architecture
The backend follows a RESTful API design using Express.js with TypeScript. The server implements a modular route structure with centralized error handling and request logging middleware. For development, it integrates seamlessly with Vite's development server for full-stack development experience.

The storage layer uses an in-memory implementation during development with a clean interface that can be easily switched to persistent database storage. The API endpoints follow RESTful conventions with proper HTTP status codes and JSON responses for consistent client-server communication.

### Authentication & Authorization
The system implements a role-based access control (RBAC) system with three distinct user roles: student, parent, and teacher/admin. Authentication uses pre-created user accounts with structured ID formats (LFIS2024XXX for students, PAR2024XXX for parents, TEA2024XXX for teachers) rather than user registration.

Session management is handled through localStorage for persistence, with automatic role-based redirects after login. The system includes account linking functionality for parent-child relationships and maintains user session state across browser refreshes.

### Data Management
The application uses Drizzle ORM with PostgreSQL for production data persistence, providing type-safe database operations and automated migrations. The schema defines comprehensive data models for users, activities, grades, assignments, tests, and communications with proper relationships and constraints.

For development, an in-memory storage implementation provides the same interface as the production database layer, enabling rapid prototyping and testing without database dependencies.

### UI/UX Design System
The frontend implements a comprehensive design system using shadcn/ui components built on Radix UI primitives. The styling uses Tailwind CSS with custom CSS variables for theming, enabling consistent dark mode appearance with glassmorphism effects.

The design emphasizes mobile-first responsive layouts with smooth animations and transitions. Charts and data visualizations are implemented using Chart.js for performance metrics and progress tracking displays.

## External Dependencies

### Core Framework Dependencies
- **React 18** - Frontend framework for component-based UI development
- **TypeScript** - Type safety and enhanced developer experience
- **Vite** - Build tool and development server with hot reload
- **Express.js** - Backend web framework for RESTful API
- **Node.js** - Server runtime environment

### Database & ORM
- **Drizzle ORM** - Type-safe ORM for database operations and migrations
- **PostgreSQL** - Production database for data persistence
- **@neondatabase/serverless** - Serverless PostgreSQL driver for cloud deployment

### Authentication & Session Management
- **connect-pg-simple** - PostgreSQL session store for Express sessions
- **Zod** - Runtime type validation for API requests and data schemas

### UI Framework & Styling
- **Radix UI** - Headless UI primitives for accessible components
- **Tailwind CSS** - Utility-first CSS framework for responsive styling
- **class-variance-authority** - Type-safe variant management for components
- **clsx** - Conditional CSS class utility

### Data Fetching & State Management
- **@tanstack/react-query** - Server state management with caching and synchronization
- **React Hook Form** - Form state management and validation
- **@hookform/resolvers** - Form validation resolver integration

### Charts & Visualization
- **Chart.js** - Canvas-based charting library for performance metrics
- **date-fns** - Date manipulation and formatting utilities

### Development & Build Tools
- **wouter** - Lightweight client-side routing
- **@replit/vite-plugin-runtime-error-modal** - Development error handling
- **esbuild** - Fast JavaScript bundler for production builds

### Utility Libraries
- **lucide-react** - Icon library for consistent iconography
- **cmdk** - Command palette and search functionality
- **nanoid** - Secure URL-friendly unique string ID generator