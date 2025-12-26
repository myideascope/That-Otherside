# Overview

OtherSide is a paranormal investigation companion application designed for mobile devices to detect, record, and interact with potential paranormal activity. The application provides a comprehensive suite of investigative tools including EVP (Electronic Voice Phenomena) recording, VOX communication synthesis, radar-style anomaly detection, and SLS (Skeletal Tracking System) detection. Built as a full-stack web application with offline capabilities, it targets paranormal investigators from hobbyist to semi-professional levels.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React with TypeScript for type safety and component-based architecture
- **Routing**: Wouter for lightweight client-side routing
- **Styling**: Tailwind CSS with custom paranormal-themed color variables and shadcn/ui component library
- **State Management**: TanStack Query for server state management and React hooks for local state
- **Device Integration**: Custom hooks for accessing device sensors (camera, microphone, compass, geolocation)
- **Progressive Web App**: Configured as PWA with service worker for offline functionality

## Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **API Design**: RESTful API with WebSocket support for real-time features
- **Data Validation**: Zod schemas for type-safe data validation
- **Session Management**: In-memory storage with planned database integration
- **Development**: Vite for development server and hot module replacement

## Data Storage Solutions
- **Database**: PostgreSQL with Drizzle ORM for type-safe database operations
- **Cloud Provider**: Neon Database for PostgreSQL hosting
- **Local Storage**: IndexedDB via custom SessionManager for offline data persistence
- **File Storage**: Base64 encoding for audio/video data with export capabilities
- **Session Data**: Comprehensive tracking of investigation sessions, events, VOX messages, and SLS detections

## Authentication and Authorization
- Currently using session-based approach with express-session
- PostgreSQL session store via connect-pg-simple for persistence
- Prepared for user authentication expansion

## External Dependencies

### Core Libraries
- **Drizzle ORM**: Type-safe database operations with PostgreSQL
- **TanStack Query**: Server state management and caching
- **Radix UI**: Accessible component primitives for consistent UI
- **Embla Carousel**: Touch-friendly carousel components

### Device APIs
- **MediaDevices API**: Camera and microphone access for EVP recording and SLS detection
- **DeviceOrientationEvent**: Compass functionality for directional anomaly detection
- **Web Audio API**: Real-time audio processing and frequency analysis
- **IndexedDB**: Client-side storage for offline investigation data

### Development Tools
- **Vite**: Fast development build tool with HMR
- **ESBuild**: Production bundling and optimization
- **TypeScript**: Type safety across the full stack
- **Tailwind CSS**: Utility-first styling framework

### Specialized Features
- **Audio Processing**: Custom AudioProcessor class for EVP anomaly detection
- **VOX Synthesis**: Custom VoxSynthesizer for paranormal communication simulation
- **SLS Tracking**: Custom SLSTracker using canvas-based skeletal detection
- **Compass Integration**: Real-time device orientation for directional paranormal activity mapping