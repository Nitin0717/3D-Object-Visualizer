# Deployment Guide

## Local Development

### Prerequisites
- Node.js 18+
- MongoDB 5.0+
- npm or yarn

### Setup

1. Clone the repository:
\`\`\`bash
git clone <repository-url>
cd 3d-viewer
\`\`\`

2. Install dependencies:
\`\`\`bash
npm install
\`\`\`

3. Configure environment variables:
\`\`\`bash
cp .env.example .env.local
\`\`\`

4. Update `.env.local` with your settings:
\`\`\`
MONGODB_URI=mongodb://localhost:27017/3d-viewer
JWT_SECRET=your-secret-key-here
NEXT_PUBLIC_API_URL=http://localhost:3000
\`\`\`

5. Start MongoDB:
\`\`\`bash
# Using Docker
docker run -d -p 27017:27017 --name mongodb mongo:6.0

# Or using Docker Compose
docker-compose up -d mongo
\`\`\`

6. Run development server:
\`\`\`bash
npm run dev
\`\`\`

Visit http://localhost:3000

## Docker Deployment

### Build Docker Image
\`\`\`bash
docker build -t 3d-viewer:latest .
\`\`\`

### Run with Docker Compose
\`\`\`bash
docker-compose up
\`\`\`

## AWS Deployment

### Prerequisites
- AWS Account with IAM permissions
- AWS CLI configured
- ECR repository created
- ECS cluster and service configured

### Step 1: Create ECR Repository
\`\`\`bash
aws ecr create-repository \
  --repository-name 3d-viewer-app \
  --region us-east-1
\`\`\`

### Step 2: Build and Push Image
\`\`\`bash
# Login to ECR
aws ecr get-login-password --region us-east-1 | docker login --username AWS --password-stdin <ACCOUNT_ID>.dkr.ecr.us-east-1.amazonaws.com

# Build and tag image
docker build -t <ACCOUNT_ID>.dkr.ecr.us-east-1.amazonaws.com/3d-viewer-app:latest .

# Push to ECR
docker push <ACCOUNT_ID>.dkr.ecr.us-east-1.amazonaws.com/3d-viewer-app:latest
\`\`\`

### Step 3: Create ECS Task Definition
\`\`\`bash
aws ecs register-task-definition \
  --family 3d-viewer-task \
  --network-mode awsvpc \
  --requires-compatibilities FARGATE \
  --cpu 512 \
  --memory 1024 \
  --container-definitions '[
    {
      "name": "3d-viewer",
      "image": "<ACCOUNT_ID>.dkr.ecr.us-east-1.amazonaws.com/3d-viewer-app:latest",
      "portMappings": [{"containerPort": 3000}],
      "environment": [
        {"name": "NODE_ENV", "value": "production"},
        {"name": "MONGODB_URI", "value": "mongodb+srv://user:pass@cluster.mongodb.net/3d-viewer"},
        {"name": "JWT_SECRET", "value": "your-secret"}
      ],
      "logConfiguration": {
        "logDriver": "awslogs",
        "options": {
          "awslogs-group": "/ecs/3d-viewer",
          "awslogs-region": "us-east-1",
          "awslogs-stream-prefix": "ecs"
        }
      }
    }
  ]'
\`\`\`

### Step 4: Create ECS Service
\`\`\`bash
aws ecs create-service \
  --cluster 3d-viewer-cluster \
  --service-name 3d-viewer-service \
  --task-definition 3d-viewer-task \
  --desired-count 2 \
  --launch-type FARGATE \
  --network-configuration "awsvpcConfiguration={subnets=[subnet-xxx],securityGroups=[sg-xxx],assignPublicIp=ENABLED}" \
  --load-balancers "[{\"targetGroupArn\": \"arn:aws:elasticloadbalancing:...\", \"containerName\": \"3d-viewer\", \"containerPort\": 3000}]"
\`\`\`

## Environment Variables

### Development
\`\`\`env
MONGODB_URI=mongodb://localhost:27017/3d-viewer
JWT_SECRET=dev-secret
NODE_ENV=development
NEXT_PUBLIC_API_URL=http://localhost:3000
\`\`\`

### Production
\`\`\`env
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/3d-viewer
JWT_SECRET=<strong-random-secret>
NODE_ENV=production
NEXT_PUBLIC_API_URL=https://yourdomain.com
\`\`\`

## Database Setup

### MongoDB Atlas (Cloud)
1. Create cluster at mongodb.com/cloud
2. Create database user
3. Whitelist IP addresses
4. Copy connection string
5. Update MONGODB_URI

### Local MongoDB
\`\`\`bash
# Start with authentication
mongod --auth

# Create database and user
db.createUser({
  user: "appuser",
  pwd: "password",
  roles: ["readWrite"]
})
\`\`\`

## Scaling & Performance

### Auto-Scaling (AWS)
\`\`\`bash
# Create auto-scaling target
aws application-autoscaling register-scalable-target \
  --service-namespace ecs \
  --resource-id service/3d-viewer-cluster/3d-viewer-service \
  --scalable-dimension ecs:service:DesiredCount \
  --min-capacity 2 \
  --max-capacity 10

# Create scaling policy
aws application-autoscaling put-scaling-policy \
  --policy-name scale-policy \
  --service-namespace ecs \
  --resource-id service/3d-viewer-cluster/3d-viewer-service \
  --scalable-dimension ecs:service:DesiredCount \
  --policy-type TargetTrackingScaling \
  --target-tracking-scaling-policy-configuration TargetValue=70,PredefinedMetricSpecification="{PredefinedMetricType=ECSServiceAverageCPUUtilization}"
\`\`\`

### CDN with CloudFront
1. Create CloudFront distribution
2. Set origin to ALB/API Gateway
3. Configure cache behaviors
4. Enable compression
5. Set TTL appropriately

## Monitoring & Logging

### CloudWatch
\`\`\`bash
# Create log group
aws logs create-log-group --log-group-name /ecs/3d-viewer

# View logs
aws logs tail /ecs/3d-viewer --follow
\`\`\`

### Health Checks
Configure ECS health check:
\`\`\`bash
--health-check-command="CMD-SHELL,curl -f http://localhost:3000/api/auth/me || exit 1"
--health-check-interval-seconds=30
--health-check-timeout-seconds=5
--health-check-start-period-seconds=60
\`\`\`

## Troubleshooting

### Connection Issues
\`\`\`bash
# Test MongoDB connection
mongosh "mongodb+srv://user:pass@cluster.mongodb.net/3d-viewer"

# Test API
curl http://localhost:3000/api/auth/me
\`\`\`

### Container Issues
\`\`\`bash
# View container logs
docker logs <container-id>

# Access container shell
docker exec -it <container-id> sh
\`\`\`

### Performance
- Enable gzip compression in Next.js
- Use image optimization
- Implement caching headers
- Monitor database indexes

## Security Checklist

- Use strong JWT_SECRET (32+ characters)
- Enable HTTPS in production
- Use environment variables for secrets
- Enable MongoDB authentication
- Configure security groups properly
- Use IAM roles for AWS services
- Regular security audits
- Keep dependencies updated
