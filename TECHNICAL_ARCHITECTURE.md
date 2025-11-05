# Technical Architecture

## System Overview

\`\`\`
┌─────────────────────────────────────────────┐
│           Client Layer (React 19)            │
│  - Login/Signup Pages                       │
│  - 3D Viewer (Three.js)                     │
│  - Dashboard & Model Management             │
└────────────────┬────────────────────────────┘
                 │
┌────────────────▼────────────────────────────┐
│      API Layer (Next.js Route Handlers)      │
│  - Authentication (/api/auth/*)             │
│  - Object Management (/api/objects/*)       │
│  - File Upload & Storage                    │
└────────────────┬────────────────────────────┘
                 │
┌────────────────▼────────────────────────────┐
│      Data Layer (MongoDB)                    │
│  - Users Collection                         │
│  - Objects Collection                       │
│  - Session Management                       │
└─────────────────────────────────────────────┘
\`\`\`

## Technology Stack

### Frontend
- React 19.2.0 - UI library
- Next.js 16 - React framework with SSR/SSG
- Three.js 0.181.0 - 3D visualization
- TypeScript - Type safety
- Tailwind CSS - Styling
- shadcn/ui - Component library

### Backend
- Next.js API Routes - Serverless functions
- Node.js 18+ - Runtime
- MongoDB 6.0+ - Database
- JWT - Authentication

### DevOps
- Docker - Containerization
- Docker Compose - Local development
- GitHub Actions - CI/CD
- AWS Services:
  - ECR - Container registry
  - ECS Fargate - Container orchestration
  - ALB - Load balancing
  - CloudFront - CDN
  - CloudWatch - Monitoring

## Data Flow

### Authentication Flow
\`\`\`
User Login Form
    ↓
POST /api/auth/login
    ↓
Verify credentials (bcryptjs)
    ↓
Generate JWT Token
    ↓
Set HTTP-only Cookie
    ↓
Redirect to Dashboard
\`\`\`

### File Upload Flow
\`\`\`
Select File
    ↓
Validate (type, size)
    ↓
POST /api/objects/upload
    ↓
Convert to Blob
    ↓
Store in MongoDB
    ↓
Create ObjectURL
    ↓
Display in 3D Viewer
\`\`\`

## API Endpoints

### Authentication
- `POST /api/auth/signup` - Register user
- `POST /api/auth/login` - Login user
- `POST /api/auth/logout` - Logout user
- `GET /api/auth/me` - Get current user

### Objects
- `GET /api/objects` - List user's objects
- `GET /api/objects/[id]` - Get object details
- `POST /api/objects/upload` - Upload 3D model
- `DELETE /api/objects/[id]` - Delete object
- `PUT /api/objects/[id]` - Update object metadata

## Database Schema

### Users Collection
\`\`\`javascript
{
  _id: ObjectId,
  email: String,
  passwordHash: String (bcrypt),
  username: String,
  createdAt: Date,
  updatedAt: Date
}
\`\`\`

### Objects Collection
\`\`\`javascript
{
  _id: ObjectId,
  userId: ObjectId (ref: Users),
  filename: String,
  fileSize: Number,
  fileType: String,
  url: String (ObjectURL or file path),
  uploadedAt: Date,
  updatedAt: Date
}
\`\`\`

## Security Measures

### Authentication
- Passwords hashed with bcryptjs
- JWT tokens with HTTP-only cookies
- Token expiration (7 days)
- Secure session management

### Data Protection
- MongoDB field-level security
- User isolation (canonly access own objects)
- Input validation on all endpoints
- HTTPS enforcement in production

### API Security
- Rate limiting (recommended)
- CORS configuration
- Request validation with Zod
- Error message sanitization

## Performance Optimization

### Frontend
- Code splitting (Next.js automatic)
- Image optimization
- Lazy loading components
- Memoization for expensive computations

### Backend
- MongoDB indexing on userId
- Connection pooling
- Response caching headers
- Gzip compression

### Infrastructure
- CDN for static assets
- Auto-scaling based on CPU/Memory
- Load balancing across instances
- Database replication

## Deployment Pipeline

\`\`\`
Git Push to Main
    ↓
GitHub Actions triggered
    ↓
Build Docker image
    ↓
Push to ECR
    ↓
Update ECS task definition
    ↓
Deploy to ECS cluster
    ↓
Run health checks
    ↓
Automatic rollback on failure
\`\`\`

## Monitoring & Observability

### Metrics
- CPU/Memory utilization
- Request latency
- Error rates
- Database connection pool

### Logging
- Application logs to CloudWatch
- Error tracking
- API request logging
- Audit trail for auth events

## Future Enhancements

1. WebSocket support for real-time collaboration
2. Model versioning system
3. Advanced 3D tools (annotations, measurements)
4. Export capabilities (USDZ, FBX, PNG)
5. AI-powered model analysis
6. Payment integration for premium features
