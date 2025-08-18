# Overview

This is a personal finance management application built specifically for two users (Brandon and Nadia) to track their income, expenses, and financial projections. The application focuses on Brandon's Uber driving work schedule optimization and Nadia's teaching income, with comprehensive expense tracking and financial analysis features. The system is designed with Apple-inspired UI/UX principles, featuring a clean, professional interface with light/dark theme support.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React with TypeScript using Vite as the build tool
- **Styling**: Tailwind CSS with shadcn/ui component library for consistent Apple-inspired design
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack Query (React Query) for server state management
- **UI Components**: Radix UI primitives with custom styling following Apple Human Interface Guidelines

## Backend Architecture
- **Runtime**: Node.js with Express.js REST API
- **Language**: TypeScript with ESM modules
- **Database ORM**: Drizzle ORM for type-safe database operations
- **Authentication**: Custom session-based auth with hardcoded credentials for security
- **API Structure**: RESTful endpoints organized by feature (auth, dashboard, expenses, schedules, fuel)

## Database Design
- **Schema**: PostgreSQL with tables for users, incomes, expenses, schedules, fuel prices, fuel consumption, and settings
- **Users**: Two predefined users (Brandon and Nadia) with distinct roles
- **Income Tracking**: Support for different income types (Uber, teaching, tutoring) with hourly rates
- **Expenses**: Categorized expenses with fixed/variable classification
- **Scheduling**: Brandon's university and Uber work schedule management with time slot optimization

## Key Features
- **Schedule Optimization**: Intelligent algorithm to maximize Brandon's Uber earnings while respecting university commitments
- **Fuel Price Integration**: Daily fuel price updates with automatic cost calculations based on vehicle efficiency (14.5 km/L)
- **Financial Projections**: Real-time calculations comparing Brandon's potential earnings against Nadia's income
- **Expense Management**: Comprehensive tracking of fixed expenses (rent, credit, utilities) and variable costs
- **Theme Support**: System-wide light/dark mode toggle with Apple-inspired color palette

## Authentication & Security
- **Fixed Credentials**: Single shared login (brandonandnadia/26042024) for both users
- **Session Management**: Local storage-based session with 24-hour expiration
- **No User Registration**: Prevents unauthorized access by disabling user creation

## Development Workflow
- **Development**: Hot reload with Vite dev server and tsx for TypeScript execution
- **Build**: Vite for frontend bundling, esbuild for backend compilation
- **Database**: Drizzle Kit for schema management and migrations
- **Deployment**: Production-ready with static file serving and API routing

# External Dependencies

## Database
- **Neon Database**: Serverless PostgreSQL database with connection pooling
- **Connection**: Uses DATABASE_URL environment variable for database connectivity

## UI Framework
- **shadcn/ui**: Component library built on Radix UI primitives
- **Tailwind CSS**: Utility-first CSS framework for styling
- **Lucide Icons**: Icon library for consistent iconography

## Development Tools
- **Replit Integration**: Vite plugin for runtime error handling and cartographer support
- **PostCSS**: CSS processing with Tailwind and Autoprefixer plugins

## External APIs (Planned)
- **Chilean Fuel Price APIs**: Integration with CNE, Copec, and Petrobras for real-time fuel pricing
- **Fallback Pricing**: Local caching with 2-hour refresh intervals and fallback mechanisms

## Production Dependencies
- **bcrypt**: Password hashing for user authentication
- **connect-pg-simple**: PostgreSQL session store for Express sessions
- **date-fns**: Date manipulation and formatting utilities
- **react-hook-form**: Form handling with validation support