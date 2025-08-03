# Overview

This is a full-stack payment management application for the eNAM 2.0 Payment Service Module. The application provides a comprehensive dashboard for managing agricultural marketplace payments, including features for viewing payment statuses, processing transactions, and managing bank configurations. Built with a modern React frontend and Express.js backend, it uses TypeScript throughout for type safety and Drizzle ORM for database operations.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
The frontend is built with React 18 and Vite for fast development and builds. It uses a component-based architecture with:
- **UI Framework**: Radix UI components with shadcn/ui styling system for consistent, accessible components
- **Styling**: Tailwind CSS with custom eNAM theme colors and design tokens
- **State Management**: TanStack Query (React Query) for server state management and caching
- **Routing**: Wouter for lightweight client-side routing
- **Form Handling**: React Hook Form with Zod validation schemas
- **TypeScript**: Strict type checking throughout the application

## Backend Architecture
The backend uses Express.js with TypeScript in ESM format:
- **API Design**: RESTful endpoints for payment operations, filtering, and processing
- **Database Layer**: Drizzle ORM with PostgreSQL for type-safe database operations
- **Storage**: In-memory storage implementation for development with interface for easy database swapping
- **Validation**: Zod schemas shared between frontend and backend for consistent data validation
- **Development**: Hot reloading with Vite integration in development mode

## Database Design
The application uses PostgreSQL with three main entities:
- **Users**: Authentication and role-based access (buyer, seller, admin)
- **Payments**: Core payment transactions with status tracking, amounts, and metadata
- **Bank Configurations**: Configurable bank integrations with API endpoints and encryption keys

## Component Organization
- **UI Components**: Reusable shadcn/ui components in `client/src/components/ui/`
- **Feature Components**: Business logic components like PaymentTable, PaymentModal, and StatusBadge
- **Layout Components**: Sidebar, Header, and Dashboard for application structure
- **Pages**: Route-based page components with responsive design

## Development Workflow
- **Build System**: Vite for frontend bundling, esbuild for backend compilation
- **Development**: Concurrent frontend and backend development with hot reloading
- **Database**: Drizzle migrations with push commands for schema updates
- **Type Safety**: Shared TypeScript types between frontend and backend

# External Dependencies

## Database
- **Neon Database**: Serverless PostgreSQL using `@neondatabase/serverless`
- **Drizzle ORM**: Type-safe database operations with automatic migrations
- **Connection Pooling**: Built-in with Neon serverless driver

## UI and Styling
- **Radix UI**: Comprehensive primitive components for accessibility
- **Tailwind CSS**: Utility-first CSS framework with custom eNAM theme
- **Lucide React**: Icon library for consistent iconography
- **Class Variance Authority**: Component variant management

## State Management
- **TanStack Query**: Server state caching, synchronization, and background updates
- **React Hook Form**: Form state management with validation
- **Zod**: Schema validation shared across frontend and backend

## Development Tools
- **Vite**: Fast frontend development and building
- **TypeScript**: Static type checking across the entire application
- **PostCSS**: CSS processing with Tailwind CSS integration
- **Replit Integration**: Development environment optimizations for Replit

## Payment Processing
- **Bank Integration**: Configurable bank APIs (HDFC, Axis, IDFC, SBI)
- **Encryption**: Bank-specific encryption keys for secure transactions
- **Multiple Payment Modes**: Support for various online and cash payment combinations