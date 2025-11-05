# 3D Object Visualizer - Setup & Run Guide

## Quick Start

### 1. Local Development

\`\`\`bash
# Install dependencies
npm install

# Run development server
npm run dev
\`\`\`

Visit `http://localhost:3000` in your browser.

### 2. Create Account & Login

- Go to Sign Up page
- Create an account with email and password
- Login with your credentials
- Navigate to Dashboard

### 3. Upload & View 3D Models

- Click "Upload Model" in the dashboard
- Select a .glb, .gltf, or .obj file
- Model appears in your library
- Click any model to view it in the 3D viewer
- Use mouse to rotate, zoom with scroll wheel

---

## Features

✅ **User Authentication** - Email/password signup and login
✅ **3D Model Support** - .glb, .gltf, .obj formats
✅ **Interactive Viewer** - Rotate, zoom, pan controls
✅ **Model Library** - Save and manage your models
✅ **Responsive Design** - Works on desktop and mobile
✅ **Real-time Updates** - Instant model upload

---

## Deployment

### Deploy to Vercel (Recommended)

1. Push code to GitHub
2. Connect GitHub repo in Vercel dashboard
3. Click "Deploy"
4. Environment variables automatically configured

### Deploy to AWS EC2

\`\`\`bash
# SSH into instance
ssh -i your-key.pem ec2-user@your-instance-ip

# Install Node.js
curl -fsSL https://rpm.nodesource.com/setup_18.x | bash
sudo yum install -y nodejs npm

# Clone repository
git clone your-repo-url
cd your-repo

# Install and build
npm install
npm run build

# Run production server
npm start
\`\`\`

### Deploy with Docker

\`\`\`dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY .next ./
EXPOSE 3000
CMD ["npm", "start"]
\`\`\`

---

## Environment Variables

For production deployment, add these to your platform:

\`\`\`
DATABASE_URL=your_database_url
JWT_SECRET=your_secret_key
NEXT_PUBLIC_API_URL=your_api_url
\`\`\`

---

## Project Structure

\`\`\`
├── app/
│   ├── auth/              # Authentication pages
│   ├── dashboard/         # Main app interface
│   ├── api/              # API routes
│   └── page.tsx          # Homepage
├── components/           # React components
├── public/              # Static assets
└── scripts/             # Utility scripts
\`\`\`

---

## Troubleshooting

**Models not loading?**
- Ensure file format is .glb, .gltf, or .obj
- Check browser console for errors
- Verify file size < 50MB

**Login issues?**
- Clear browser cookies
- Try clearing browser cache
- Ensure cookies are enabled

**Performance slow?**
- Reduce model complexity
- Clear browser cache
- Use smaller file formats

---

## Next Steps

1. Add database persistence (MongoDB/PostgreSQL)
2. Implement cloud file storage (AWS S3/Vercel Blob)
3. Add model sharing between users
4. Create model editor tools
5. Add WebGL optimizations

---

For issues or questions, check the console logs or contact support.
