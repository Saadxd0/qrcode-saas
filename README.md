


# 🎯 QR Code Generator SaaS

![AWS](https://img.shields.io/badge/AWS-ECS%20Fargate-FF9900?logo=amazon-aws)
![React](https://img.shields.io/badge/React-18.x-61DAFB?logo=react)
![Node.js](https://img.shields.io/badge/Node.js-18.x-339933?logo=node.js)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-15-4169E1?logo=postgresql)
![Docker](https://img.shields.io/badge/Docker-24.x-2496ED?logo=docker)
![GitHub Actions](https://img.shields.io/badge/CI%2FCD-GitHub%20Actions-2088FF?logo=github-actions)

A production-ready QR Code Generator SaaS platform deployed on AWS with complete CI/CD pipeline.

## ✨ Features

### Free Tier
- Generate QR codes from any text/URL
- Customize size (100px - 2000px)
- Custom colors (foreground + background)
- Download as PNG
- Rate limit: 10 per day per IP

### Pro Tier ($9/month)
- Everything in Free tier
- Add logo image to QR center
- Download as SVG, PDF, EPS
- Save QR codes to dashboard
- Analytics (scan count, location, device type)
- Bulk generation (CSV upload)
- API access with API keys

## 🏗️ Architecture

```
User → Cloudflare/DNS → ALB (Port 80/3000) → ECS Fargate (Frontend + Backend) → RDS PostgreSQL
                                                  ↓
                                              ECR (Container Registry)
                                                  ↓
                                          GitHub Actions CI/CD
```

## 🛠️ Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | React.js, Tailwind CSS, Chart.js |
| Backend | Node.js, Express.js |
| Database | PostgreSQL with Prisma ORM |
| Container | Docker |
| Cloud | AWS (ECS Fargate, RDS, ALB, ECR) |
| CI/CD | GitHub Actions |
| Authentication | JWT |
| Payments | Stripe |

## 🚀 Live Demo

- Frontend: `http://your-alb-dns.eu-north-1.elb.amazonaws.com`
- API Health: `http://your-alb-dns.eu-north-1.elb.amazonaws.com:3000/api/health`

## 📦 Prerequisites

- Node.js 18+
- Docker
- AWS Account (with credits or free tier)
- PostgreSQL (local development)

## 💻 Local Development

### Backend Setup

```bash
cd backend
npm install
cp .env.example .env
# Update DATABASE_URL in .env
npx prisma generate
npx prisma migrate dev
npm run dev
```

### Frontend Setup

```bash
cd frontend
npm install
npm start
```

### Docker Setup

```bash
docker-compose up -d
```

## ☁️ AWS Deployment

### Infrastructure

| Service | Purpose |
|---------|---------|
| ECS Fargate | Container orchestration |
| RDS PostgreSQL | Managed database |
| Application Load Balancer | Traffic distribution |
| ECR | Container registry |
| CloudWatch | Monitoring & logs |
| IAM | Security & permissions |

### CI/CD Pipeline

```yaml
Stages:
  - Build: Docker images
  - Test: Health checks & API tests
  - Deploy: Push to ECR & update ECS
```

## 🔧 Environment Variables

### Backend (.env)

```env
DATABASE_URL=postgresql://user:pass@localhost:5432/qrcode_db
JWT_SECRET=your_jwt_secret
JWT_REFRESH_SECRET=your_refresh_secret
STRIPE_SECRET_KEY=sk_test_xxx
STRIPE_WEBHOOK_SECRET=whsec_xxx
FRONTEND_URL=http://localhost:3000
PORT=3000
RATE_LIMIT_FREE=10
RATE_LIMIT_PRO=1000
```

### Frontend (.env)

```env
REACT_APP_API_URL=http://localhost:3000/api
REACT_APP_STRIPE_PUBLIC_KEY=pk_test_xxx
```

## 📊 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/qr/generate` | Generate QR code |
| GET | `/api/qr/:shortCode` | Redirect to original URL |
| POST | `/api/auth/register` | User registration |
| POST | `/api/auth/login` | User login |
| GET | `/api/auth/me` | Get user info |
| POST | `/api/qr/save` | Save QR to dashboard |
| GET | `/api/qr/user` | Get user's QR codes |

## 🐳 Docker Commands

```bash
# Build images
docker build -t qrcode-backend ./backend
docker build -t qrcode-frontend ./frontend

# Run locally
docker run -p 3000:3000 qrcode-backend
docker run -p 80:80 qrcode-frontend

# Push to ECR
aws ecr get-login-password | docker login --username AWS --password-stdin $ECR_URL
docker tag qrcode-backend:latest $ECR_URL/qrcode-backend:latest
docker push $ECR_URL/qrcode-backend:latest
```

## 📈 Monitoring

- **Logs**: CloudWatch Log Groups (`/ecs/qrcode-backend`, `/ecs/qrcode-frontend`)
- **Metrics**: CPU Utilization, Memory Utilization, Request Count
- **Alerts**: SNS notifications for high CPU/error rates

## 🔒 Security

- IAM roles with least privilege
- Security groups with network isolation
- JWT for authentication
- Secrets stored in AWS Secrets Manager
- HTTPS with ACM (optional)

## 🚦 Auto Scaling

ECS services auto-scale based on:
- CPU Utilization > 70%
- Memory Utilization > 80%
- Min tasks: 2, Max tasks: 10

## 📝 License

MIT

## 🤝 Contributing

Pull requests are welcome!

## 📧 Contact

- GitHub: [@Saadxd0](https://github.com/Saadxd0)

---

## ⭐️ Show Your Support

Give a ⭐️ if this project helped you!
```

---

## 📱 Small Description for LinkedIn / Portfolio

```
Built and deployed a production-ready QR Code Generator SaaS on AWS. Features include custom QR generation, user authentication, free/pro tiers, and complete CI/CD pipeline using GitHub Actions. Tech stack: React, Node.js, PostgreSQL, Docker, AWS ECS Fargate, RDS, ALB, and ECR.

🔗 Live Demo: http://your-alb-dns.eu-north-1.elb.amazonaws.com
📦 GitHub: github.com/Saadxd0/qrcode-saas
```

---

## 🐦 Twitter / X Description (Short)

```
Just launched my QR Code Generator SaaS on AWS! 🚀

✅ Generate custom QR codes
✅ Free & Pro tiers
✅ User dashboard & analytics
✅ Full CI/CD with GitHub Actions

Built with React, Node.js, PostgreSQL, Docker, AWS ECS.

Check it out: github.com/Saadxd0/qrcode-saas
```

