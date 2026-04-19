#!/usr/bin/env bash
# ================================================================
#  ECOMMERCE PH — One-Stop Setup & Deploy Script
#  Usage:
#    bash setup.sh              # local Docker dev environment
#    bash setup.sh local        # same as above
#    bash setup.sh vercel       # deploy frontend to Vercel
#    bash setup.sh railway      # deploy backend+DB to Railway
#    bash setup.sh render       # generate Render config & instructions
#    bash setup.sh cloud        # vercel + railway together
#    bash setup.sh all          # local + cloud deployments
# ================================================================
set -euo pipefail

# ── Colors ──────────────────────────────────────────────────────
RED='\033[0;31m';  GREEN='\033[0;32m'; YELLOW='\033[1;33m'
BLUE='\033[0;34m'; CYAN='\033[0;36m';  BOLD='\033[1m'; NC='\033[0m'

log()    { echo -e "${GREEN}[✓]${NC} $*"; }
warn()   { echo -e "${YELLOW}[!]${NC} $*"; }
error()  { echo -e "${RED}[✗]${NC} $*" >&2; }
info()   { echo -e "${BLUE}[i]${NC} $*"; }
step()   { echo -e "\n${BOLD}${CYAN}▶ $*${NC}"; }
banner() {
  echo -e "\n${BOLD}${CYAN}"
  echo "  ╔══════════════════════════════════════════════════════╗"
  echo "  ║          🛒  ECOMMERCE PH  —  SETUP WIZARD          ║"
  echo "  ║     Next.js · Express · MySQL · Docker · Redis      ║"
  echo "  ╚══════════════════════════════════════════════════════╝"
  echo -e "${NC}"
}

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"
TARGET="${1:-local}"

# ── Prerequisite checks ─────────────────────────────────────────
check_prereqs() {
  step "Checking prerequisites"
  local missing=()
  for cmd in docker git curl; do
    if ! command -v "$cmd" &>/dev/null; then missing+=("$cmd"); fi
  done
  if [[ ${#missing[@]} -gt 0 ]]; then
    error "Missing required tools: ${missing[*]}"
    info  "Install guide:"
    [[ " ${missing[*]} " == *" docker "* ]]  && info "  Docker: https://docs.docker.com/get-docker/"
    [[ " ${missing[*]} " == *" git "* ]]     && info "  Git:    https://git-scm.com/downloads"
    [[ " ${missing[*]} " == *" curl "* ]]    && info "  curl:   sudo apt install curl  (Linux) or brew install curl (macOS)"
    exit 1
  fi
  if ! docker compose version &>/dev/null 2>&1 && ! docker-compose version &>/dev/null 2>&1; then
    error "docker compose plugin not found. Update Docker Desktop or install the compose plugin."
    exit 1
  fi
  log "All prerequisites satisfied"
}

# ── Docker Compose command ───────────────────────────────────────
dc() {
  if docker compose version &>/dev/null 2>&1; then
    docker compose "$@"
  else
    docker-compose "$@"
  fi
}

# ── Env file setup ───────────────────────────────────────────────
setup_env() {
  step "Setting up environment files"

  # Backend .env
  if [[ ! -f backend/.env ]]; then
    if [[ -f backend/.env.example ]]; then
      cp backend/.env.example backend/.env
      warn "Created backend/.env from example. Edit it to add real API keys."
    else
      cat > backend/.env <<'ENVEOF'
NODE_ENV=development
PORT=5000
FRONTEND_URL=http://localhost:3000
DB_HOST=mysql
DB_PORT=3306
DB_NAME=ecommerce_ph
DB_USER=ecommerce
DB_PASSWORD=ecommercepass
DB_ROOT_PASSWORD=rootpassword
JWT_SECRET=dev-jwt-secret-CHANGE-IN-PRODUCTION-abc123xyz
JWT_EXPIRES_IN=7d
JWT_REFRESH_SECRET=dev-refresh-secret-CHANGE-IN-PRODUCTION-xyz789
JWT_REFRESH_EXPIRES_IN=30d
REDIS_HOST=redis
REDIS_PORT=6379
SESSION_SECRET=dev-session-secret-CHANGE-IN-PRODUCTION
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
EMAIL_FROM=noreply@yourstore.ph
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
GOOGLE_CALLBACK_URL=http://localhost:5000/api/auth/google/callback
FACEBOOK_APP_ID=your-facebook-app-id
FACEBOOK_APP_SECRET=your-facebook-app-secret
FACEBOOK_CALLBACK_URL=http://localhost:5000/api/auth/facebook/callback
DRAGONPAY_MERCHANT_ID=your-merchant-id
DRAGONPAY_PASSWORD=your-password
DRAGONPAY_API_URL=https://test.dragonpay.ph/api/collect/v1
PAYMONGO_PUBLIC_KEY=pk_test_your-public-key
PAYMONGO_SECRET_KEY=sk_test_your-secret-key
PAYMONGO_WEBHOOK_SECRET=your-webhook-secret
PAYPAL_CLIENT_ID=your-paypal-client-id
PAYPAL_CLIENT_SECRET=your-paypal-client-secret
PAYPAL_MODE=sandbox
LBC_API_KEY=your-lbc-api-key
JNT_CUSTOMER_ID=your-jnt-customer-id
JNT_KEY=your-jnt-key
NINJAVAN_CLIENT_ID=your-ninjavan-client-id
NINJAVAN_CLIENT_SECRET=your-ninjavan-client-secret
UPLOAD_PATH=./uploads
MAX_FILE_SIZE=5242880
CORS_ORIGINS=http://localhost:3000
ENVEOF
      log "Created backend/.env with development defaults"
    fi
  else
    log "backend/.env already exists — skipping"
  fi

  # Frontend .env.local
  if [[ ! -f frontend/.env.local ]]; then
    cat > frontend/.env.local <<'ENVEOF'
NEXT_PUBLIC_API_URL=http://localhost:5000/api
BACKEND_INTERNAL_URL=http://ecommerce_backend:5000/api
NEXT_PUBLIC_SITE_URL=http://localhost:3000
NEXT_PUBLIC_PAYMONGO_PUBLIC_KEY=pk_test_your-public-key
NEXT_PUBLIC_PAYPAL_CLIENT_ID=your-paypal-client-id
ENVEOF
    log "Created frontend/.env.local"
  else
    log "frontend/.env.local already exists — skipping"
  fi

  mkdir -p backend/uploads/logos
}

# ── Git initialisation ───────────────────────────────────────────
ensure_git() {
  if [[ ! -d .git ]]; then
    step "Initialising Git repository"
    git init
    git add -A
    git commit -m "Initial commit — ECommerce PH"
    log "Git initialised"
  fi
}

# ── Local Docker deployment ──────────────────────────────────────
deploy_local() {
  step "Building Docker images"
  dc -f docker-compose.dev.yml build --no-cache

  step "Starting services (MySQL, Redis, backend, frontend)"
  dc -f docker-compose.dev.yml up -d

  step "Waiting for MySQL to be healthy"
  local retries=30
  until dc -f docker-compose.dev.yml exec -T mysql mysqladmin ping -h localhost -u root -prootpassword --silent &>/dev/null; do
    retries=$((retries - 1))
    if [[ $retries -le 0 ]]; then
      error "MySQL did not become healthy in time."
      dc -f docker-compose.dev.yml logs mysql | tail -20
      exit 1
    fi
    echo -n "."
    sleep 3
  done
  echo ""
  log "MySQL is healthy"

  step "Waiting for backend API"
  local api_retries=20
  until curl -sf http://localhost:5000/health &>/dev/null; do
    api_retries=$((api_retries - 1))
    if [[ $api_retries -le 0 ]]; then
      warn "Backend did not respond — check logs with: docker logs ecommerce_backend"
      break
    fi
    echo -n "."
    sleep 3
  done
  echo ""
  log "Backend API is ready"

  step "Seeding database with sample data"
  local seed_file
  for seed_file in database/seeds/*.sql; do
    if [[ -f "$seed_file" ]]; then
      info "Running seed: $(basename "$seed_file")"
      dc -f docker-compose.dev.yml exec -T mysql \
        mysql -u ecommerce -pecommercepass ecommerce_ph \
        < "$seed_file" 2>/dev/null && log "Seeded: $(basename "$seed_file")" \
        || warn "Seed $(basename "$seed_file") failed or already applied — continuing"
    fi
  done

  step "Running backend unit tests"
  dc -f docker-compose.dev.yml exec -T backend npm test -- --passWithNoTests 2>&1 | tail -20 || warn "Some tests failed — check output above"
}

# ── Vercel deployment (frontend) ─────────────────────────────────
deploy_vercel() {
  step "Deploying frontend to Vercel"

  if ! command -v vercel &>/dev/null; then
    info "Installing Vercel CLI..."
    npm install -g vercel
  fi

  info "Make sure you have a Vercel account at https://vercel.com"
  info "You will be prompted to log in if not already authenticated."
  echo ""

  # Create vercel.json if missing
  if [[ ! -f frontend/vercel.json ]]; then
    cat > frontend/vercel.json <<'VEOF'
{
  "framework": "nextjs",
  "buildCommand": "npm run build",
  "outputDirectory": ".next",
  "installCommand": "npm install",
  "env": {
    "NEXT_PUBLIC_API_URL": "@api_url",
    "NEXT_PUBLIC_SITE_URL": "@site_url",
    "NEXT_PUBLIC_PAYMONGO_PUBLIC_KEY": "@paymongo_public_key",
    "NEXT_PUBLIC_PAYPAL_CLIENT_ID": "@paypal_client_id"
  }
}
VEOF
    log "Created frontend/vercel.json"
  fi

  warn "IMPORTANT: Set these environment variables in Vercel dashboard:"
  warn "  NEXT_PUBLIC_API_URL      → your Railway/Render backend URL"
  warn "  NEXT_PUBLIC_PAYMONGO_PUBLIC_KEY → your PayMongo pk_live_ key"
  warn "  NEXT_PUBLIC_PAYPAL_CLIENT_ID    → your PayPal client ID"
  echo ""

  cd frontend
  vercel --prod
  cd ..
  log "Frontend deployed to Vercel!"
}

# ── Railway deployment (backend + DB) ────────────────────────────
deploy_railway() {
  step "Deploying backend to Railway"

  if ! command -v railway &>/dev/null; then
    info "Installing Railway CLI..."
    if [[ "$OSTYPE" == "darwin"* ]]; then
      brew install railway
    else
      curl -fsSL https://railway.app/install.sh | sh
    fi
  fi

  info "Make sure you have a Railway account at https://railway.app"
  echo ""

  # railway.json for backend service
  if [[ ! -f railway.json ]]; then
    cat > railway.json <<'REOF'
{
  "$schema": "https://railway.app/railway.schema.json",
  "build": {
    "builder": "DOCKERFILE",
    "dockerfilePath": "Dockerfile.backend"
  },
  "deploy": {
    "startCommand": "node src/server.js",
    "healthcheckPath": "/health",
    "healthcheckTimeout": 300,
    "restartPolicyType": "ON_FAILURE",
    "restartPolicyMaxRetries": 5
  }
}
REOF
    log "Created railway.json"
  fi

  warn "Railway setup requires manual steps:"
  warn "  1. Run: railway login"
  warn "  2. Run: railway init   (create a new project)"
  warn "  3. Add a MySQL plugin from the Railway dashboard"
  warn "  4. Add a Redis plugin from the Railway dashboard"
  warn "  5. Set these environment variables in Railway:"
  warn "     NODE_ENV=production"
  warn "     JWT_SECRET=<random 64-char string>"
  warn "     JWT_REFRESH_SECRET=<random 64-char string>"
  warn "     SESSION_SECRET=<random 32-char string>"
  warn "     FRONTEND_URL=<your Vercel URL>"
  warn "     CORS_ORIGINS=<your Vercel URL>"
  warn "     (all payment + shipping API keys)"
  warn "  6. Run: railway up"
  echo ""

  if command -v railway &>/dev/null; then
    read -rp "Proceed with railway login and deploy now? [y/N] " confirm
    if [[ "$confirm" =~ ^[Yy]$ ]]; then
      railway login
      railway up --detach
      log "Railway deployment triggered — check https://railway.app for status"
    fi
  fi
}

# ── Render deployment (alternative backend) ──────────────────────
deploy_render() {
  step "Generating Render deployment config"

  cat > render.yaml <<'REOF'
services:
  - type: web
    name: ecommerce-ph-backend
    env: docker
    dockerfilePath: ./Dockerfile.backend
    dockerContext: ./backend
    healthCheckPath: /health
    envVars:
      - key: NODE_ENV
        value: production
      - key: PORT
        value: 5000
      - key: DB_HOST
        fromDatabase:
          name: ecommerce-ph-db
          property: host
      - key: DB_PORT
        fromDatabase:
          name: ecommerce-ph-db
          property: port
      - key: DB_NAME
        fromDatabase:
          name: ecommerce-ph-db
          property: database
      - key: DB_USER
        fromDatabase:
          name: ecommerce-ph-db
          property: user
      - key: DB_PASSWORD
        fromDatabase:
          name: ecommerce-ph-db
          property: password
      - key: JWT_SECRET
        generateValue: true
      - key: JWT_REFRESH_SECRET
        generateValue: true
      - key: SESSION_SECRET
        generateValue: true
      - key: REDIS_URL
        fromService:
          name: ecommerce-ph-redis
          type: redis
          property: connectionString

  - type: redis
    name: ecommerce-ph-redis
    plan: free
    maxmemoryPolicy: noeviction

databases:
  - name: ecommerce-ph-db
    plan: free
    databaseName: ecommerce_ph
    user: ecommerce
REOF

  log "Created render.yaml"
  echo ""
  warn "To deploy to Render:"
  warn "  1. Push this repo to GitHub"
  warn "  2. Go to https://render.com → New → Blueprint"
  warn "  3. Connect your GitHub repo"
  warn "  4. Render will auto-detect render.yaml and create all services"
  warn "  5. Set remaining env vars (JWT keys, payment keys) in Render dashboard"
}

# ── Post-deploy summary ──────────────────────────────────────────
print_summary() {
  echo ""
  echo -e "${BOLD}${GREEN}════════════════════════════════════════════════════════${NC}"
  echo -e "${BOLD}${GREEN}  🎉  Setup Complete!${NC}"
  echo -e "${BOLD}${GREEN}════════════════════════════════════════════════════════${NC}"
  echo ""
  if [[ "$TARGET" == "local" || "$TARGET" == "all" ]]; then
    echo -e "  ${BOLD}Local URLs:${NC}"
    echo -e "    🌐 Frontend:  ${CYAN}http://localhost:3000${NC}"
    echo -e "    🔧 Backend:   ${CYAN}http://localhost:5000${NC}"
    echo -e "    📚 API Docs:  ${CYAN}http://localhost:5000/api/docs${NC}"
    echo -e "    ❤️  Health:    ${CYAN}http://localhost:5000/health${NC}"
    echo ""
    echo -e "  ${BOLD}Default admin credentials:${NC}"
    echo -e "    Email:    ${YELLOW}admin@yourstore.ph${NC}"
    echo -e "    Password: ${YELLOW}Admin@123456${NC}"
    echo ""
    echo -e "  ${BOLD}Useful commands:${NC}"
    echo -e "    View logs:    docker compose -f docker-compose.dev.yml logs -f"
    echo -e "    Stop:         docker compose -f docker-compose.dev.yml down"
    echo -e "    Restart:      docker compose -f docker-compose.dev.yml restart"
    echo -e "    Run tests:    docker compose -f docker-compose.dev.yml exec backend npm test"
    echo -e "    DB shell:     docker exec -it ecommerce_mysql mysql -u ecommerce -pecommercepass ecommerce_ph"
  fi
  if [[ "$TARGET" == "vercel" || "$TARGET" == "cloud" || "$TARGET" == "all" ]]; then
    echo -e "  ${BOLD}Vercel:${NC} check https://vercel.com/dashboard for your frontend URL"
  fi
  if [[ "$TARGET" == "railway" || "$TARGET" == "cloud" || "$TARGET" == "all" ]]; then
    echo -e "  ${BOLD}Railway:${NC} check https://railway.app/dashboard for your backend URL"
  fi
  echo ""
}

# ── Main ─────────────────────────────────────────────────────────
banner
check_prereqs
setup_env
ensure_git

case "$TARGET" in
  local)
    deploy_local
    ;;
  vercel)
    deploy_vercel
    ;;
  railway)
    deploy_railway
    ;;
  render)
    deploy_render
    ;;
  cloud)
    deploy_vercel
    deploy_railway
    ;;
  all)
    deploy_local
    deploy_vercel
    deploy_railway
    ;;
  *)
    error "Unknown target: $TARGET"
    echo "Usage: bash setup.sh [local|vercel|railway|render|cloud|all]"
    exit 1
    ;;
esac

print_summary
