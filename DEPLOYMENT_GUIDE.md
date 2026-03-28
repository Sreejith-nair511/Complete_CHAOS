# 🚀 Complete CHAOS - Deployment Guide

## Table of Contents

1. [Quick Start](#quick-start)
2. [Local Development](#local-development)
3. [Docker Deployment](#docker-deployment)
4. [Kubernetes Deployment](#kubernetes-deployment)
5. [Cloud Deployment (AWS)](#cloud-deployment-aws)
6. [Production Checklist](#production-checklist)
7. [Monitoring & Observability](#monitoring--observability)
8. [Scaling Strategies](#scaling-strategies)

---

## Quick Start

### Prerequisites
```bash
# Install Python 3.11+
# Install Node.js 18+
# Install Git
```

### 5-Minute Setup
```bash
# Clone repository
git clone https://github.com/Sreejith-nair511/Complete_CHAOS.git
cd Complete_CHAOS

# Backend setup
cd backend
python -m venv venv
source venv/bin/activate  # Linux/Mac
venv\Scripts\activate     # Windows
pip install -r requirements.txt
python main.py  # Runs on http://localhost:8000

# Frontend setup (new terminal)
cd frontend
npm install
npm run dev  # Runs on http://localhost:3000
```

**Access Dashboard**: http://localhost:3000

---

## Local Development

### Backend Development

```bash
cd backend

# Activate virtual environment
source venv/bin/activate

# Run with auto-reload for development
uvicorn main:app --reload --host 0.0.0.0 --port 8000

# Run tests
pytest tests/ -v

# Type checking
mypy .
```

### Frontend Development

```bash
cd frontend

# Install dependencies
npm install

# Development server with hot reload
npm run dev

# Build for production
npm run build

# Production server
npm start

# Linting
npm run lint
```

---

## Docker Deployment

### Single Container (Backend Only)

**Dockerfile.backend:**
```dockerfile
FROM python:3.11-slim

WORKDIR /app

# Install dependencies
COPY backend/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy application
COPY backend/ .

# Expose port
EXPOSE 8000

# Run application
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
```

**Build and Run:**
```bash
docker build -f Dockerfile.backend -t chaos-backend:latest .
docker run -p 8000:8000 --name chaos-backend chaos-backend:latest
```

### Multi-Container (Backend + Frontend)

**docker-compose.yml:**
```yaml
version: '3.8'

services:
  backend:
    build:
      context: .
      dockerfile: Dockerfile.backend
    ports:
      - "8000:8000"
    environment:
      - PYTHONUNBUFFERED=1
    volumes:
      - ./backend:/app
    restart: unless-stopped

  frontend:
    build:
      context: ./frontend
      dockerfile: Dockerfile.frontend
    ports:
      - "3000:3000"
    environment:
      - NEXT_PUBLIC_API_BASE=http://localhost:8000
    depends_on:
      - backend
    restart: unless-stopped

  prometheus:
    image: prom/prometheus:latest
    ports:
      - "9090:9090"
    volumes:
      - ./prometheus/prometheus.yml:/etc/prometheus/prometheus.yml
    restart: unless-stopped

  grafana:
    image: grafana/grafana:latest
    ports:
      - "3001:3000"
    environment:
      - GF_SECURITY_ADMIN_PASSWORD=admin
    volumes:
      - grafana_data:/var/lib/grafana
    restart: unless-stopped

volumes:
  grafana_data:
```

**Deploy:**
```bash
docker-compose up -d
```

**Services:**
- Frontend: http://localhost:3000
- Backend: http://localhost:8000
- Prometheus: http://localhost:9090
- Grafana: http://localhost:3001

---

## Kubernetes Deployment

### Namespace Setup

```yaml
# k8s/namespace.yaml
apiVersion: v1
kind: Namespace
metadata:
  name: chaos-system
  labels:
    name: chaos-system
```

### Backend Deployment

```yaml
# k8s/backend-deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: backend
  namespace: chaos-system
  labels:
    app: backend
spec:
  replicas: 3
  selector:
    matchLabels:
      app: backend
  template:
    metadata:
      labels:
        app: backend
    spec:
      containers:
      - name: backend
        image: sreejithnair511/chaos-backend:latest
        ports:
        - containerPort: 8000
        env:
        - name: PYTHONUNBUFFERED
          value: "1"
        resources:
          requests:
            memory: "256Mi"
            cpu: "250m"
          limits:
            memory: "512Mi"
            cpu: "500m"
        livenessProbe:
          httpGet:
            path: /api/status
            port: 8000
          initialDelaySeconds: 10
          periodSeconds: 10
        readinessProbe:
          httpGet:
            path: /api/status
            port: 8000
          initialDelaySeconds: 5
          periodSeconds: 5
---
apiVersion: v1
kind: Service
metadata:
  name: backend-service
  namespace: chaos-system
spec:
  selector:
    app: backend
  ports:
  - protocol: TCP
    port: 80
    targetPort: 8000
  type: ClusterIP
```

### Frontend Deployment

```yaml
# k8s/frontend-deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: frontend
  namespace: chaos-system
  labels:
    app: frontend
spec:
  replicas: 2
  selector:
    matchLabels:
      app: frontend
  template:
    metadata:
      labels:
        app: frontend
    spec:
      containers:
      - name: frontend
        image: sreejithnair511/chaos-frontend:latest
        ports:
        - containerPort: 3000
        env:
        - name: NEXT_PUBLIC_API_BASE
          value: "http://backend-service:80"
        resources:
          requests:
            memory: "128Mi"
            cpu: "100m"
          limits:
            memory: "256Mi"
            cpu: "200m"
---
apiVersion: v1
kind: Service
metadata:
  name: frontend-service
  namespace: chaos-system
spec:
  selector:
    app: frontend
  ports:
  - protocol: TCP
    port: 80
    targetPort: 3000
  type: LoadBalancer
```

### Deploy to Kubernetes

```bash
# Apply all manifests
kubectl apply -f k8s/namespace.yaml
kubectl apply -f k8s/backend-deployment.yaml
kubectl apply -f k8s/frontend-deployment.yaml

# Verify deployment
kubectl get pods -n chaos-system
kubectl get services -n chaos-system

# Access frontend
kubectl port-forward svc/frontend-service 3000:80 -n chaos-system
```

---

## Cloud Deployment (AWS)

### Architecture

```
┌─────────────────────────────────────┐
│       Application Load Balancer     │
│           (Port 80/443)             │
└──────────────┬──────────────────────┘
               │
        ┌──────┴──────┐
        │             │
┌───────▼──────┐ ┌───▼────────┐
│   Frontend   │ │   Backend  │
│   (ECS/Fargate)│ (ECS/Fargate)│
│   :3000      │ │   :8000    │
└──────────────┘ └─────────────┘
```

### ECS Task Definition (Backend)

```json
{
  "family": "chaos-backend",
  "networkMode": "awsvpc",
  "requiresCompatibilities": ["FARGATE"],
  "cpu": "256",
  "memory": "512",
  "containerDefinitions": [
    {
      "name": "backend",
      "image": "sreejithnair511/chaos-backend:latest",
      "portMappings": [
        {
          "containerPort": 8000,
          "protocol": "tcp"
        }
      ],
      "environment": [
        {
          "name": "PYTHONUNBUFFERED",
          "value": "1"
        }
      ],
      "logConfiguration": {
        "logDriver": "awslogs",
        "options": {
          "awslogs-group": "/ecs/chaos-backend",
          "awslogs-region": "us-east-1",
          "awslogs-stream-prefix": "ecs"
        }
      }
    }
  ]
}
```

### Deployment Commands

```bash
# Build and push to ECR
aws ecr get-login-password --region us-east-1 | \
  docker login --username AWS --password-stdin <account>.dkr.ecr.us-east-1.amazonaws.com

docker build -f Dockerfile.backend -t chaos-backend .
docker tag chaos-backend:latest <account>.dkr.ecr.us-east-1.amazonaws.com/chaos-backend:latest
docker push <account>.dkr.ecr.us-east-1.amazonaws.com/chaos-backend:latest

# Deploy to ECS
aws ecs update-service --cluster chaos --service backend-service \
  --force-new-deployment
```

---

## Production Checklist

### Security
- [ ] Enable HTTPS/TLS termination
- [ ] Configure CORS policies
- [ ] Implement API rate limiting
- [ ] Set up authentication/authorization
- [ ] Enable security scanning (Snyk, Dependabot)
- [ ] Configure network policies
- [ ] Enable secret management (AWS Secrets Manager, HashiCorp Vault)

### Reliability
- [ ] Configure health checks
- [ ] Set up auto-scaling policies
- [ ] Implement circuit breakers
- [ ] Configure retry logic with backoff
- [ ] Set up multi-AZ deployment
- [ ] Enable backup strategies
- [ ] Test disaster recovery procedures

### Performance
- [ ] Enable caching (Redis/Memcached)
- [ ] Configure CDN for static assets
- [ ] Optimize database queries
- [ ] Enable connection pooling
- [ ] Configure horizontal pod autoscaling
- [ ] Set up performance monitoring

### Monitoring
- [ ] Deploy Prometheus stack
- [ ] Configure Grafana dashboards
- [ ] Set up alerting rules (PagerDuty, Slack)
- [ ] Enable distributed tracing (Jaeger, Zipkin)
- [ ] Configure log aggregation (ELK, Loki)
- [ ] Set up synthetic monitoring

---

## Monitoring & Observability

### Prometheus Configuration

```yaml
# prometheus.yml
global:
  scrape_interval: 15s

scrape_configs:
  - job_name: 'chaos-backend'
    static_configs:
      - targets: ['backend:8000']
    metrics_path: '/metrics'
```

### Key Metrics to Monitor

| Metric | Threshold | Alert |
|--------|-----------|-------|
| `anomaly_score` | > 1.0 | Critical |
| `failure_count` | > 5/min | Warning |
| `recovery_time` | > 5s | Warning |
| `request_latency_p99` | > 500ms | Warning |
| `error_rate` | > 1% | Critical |
| `cpu_usage` | > 80% | Warning |
| `memory_usage` | > 85% | Critical |

### Grafana Dashboard Import

1. Access Grafana: http://localhost:3001
2. Login: admin / admin
3. Import dashboard ID: `18666` (custom PS1 dashboard)
4. Or use provided JSON in `grafana/dashboards/`

---

## Scaling Strategies

### Horizontal Scaling (Backend)

```bash
# Kubernetes
kubectl scale deployment backend --replicas=5 -n chaos-system

# Docker Swarm
docker service scale chaos_backend=5

# ECS
aws ecs update-service --cluster chaos --service backend \
  --desired-count 5
```

### Vertical Scaling

Increase resource limits:
```yaml
resources:
  limits:
    memory: "2Gi"
    cpu: "2000m"
```

### Auto-Scaling (Kubernetes HPA)

```yaml
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: backend-hpa
  namespace: chaos-system
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: backend
  minReplicas: 2
  maxReplicas: 10
  metrics:
  - type: Resource
    resource:
      name: cpu
      target:
        type: Utilization
        averageUtilization: 70
```

---

## Troubleshooting Deployment Issues

### Issue: Pods not starting

```bash
kubectl describe pod <pod-name> -n chaos-system
kubectl logs <pod-name> -n chaos-system
```

### Issue: Service unreachable

```bash
kubectl get endpoints backend-service -n chaos-system
kubectl exec -it <frontend-pod> -n chaos-system -- curl backend-service:80
```

### Issue: High latency

```bash
# Check resource usage
kubectl top pods -n chaos-system

# Check network policies
kubectl get networkpolicy -n chaos-system
```

---

## Cost Optimization

### Estimated Monthly Costs (AWS)

| Component | Small | Medium | Large |
|-----------|-------|--------|-------|
| Fargate (Backend) | $15 | $45 | $120 |
| Fargate (Frontend) | $8 | $20 | $50 |
| ALB | $16 | $16 | $16 |
| CloudWatch | $5 | $10 | $20 |
| **Total** | **$44** | **$91** | **$206** |

### Cost Saving Tips
1. Use Spot instances for non-critical workloads
2. Right-size container resources
3. Enable auto-scaling with min replicas
4. Use Graviton processors (20% cost savings)
5. Commit to 1-year reserved capacity

---

## Next Steps

After successful deployment:

1. ✅ Verify all 6 microservices are RUNNING
2. ✅ Test failure injection and recovery
3. ✅ Configure monitoring alerts
4. ✅ Set up log aggregation
5. ✅ Document runbooks for common issues
6. ✅ Train team on operations

---

**Deployment Support**: For enterprise deployment assistance, contact the maintainers or open a GitHub issue.

*Last Updated: March 2026*
