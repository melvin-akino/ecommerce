# GitHub Repository Setup Instructions

## Your Repository

**URL**: https://github.com/melvin-akino/ecommerce.git
**Access**: Private repository (use your provided token)

## Initial Setup (One Time)

### Option 1: Clone & Push (Recommended)

```bash
# Clone the repository
git clone https://github.com/melvin-akino/ecommerce.git
cd ecommerce

# Verify all files are present
ls -la

# Configure git (first time)
git config user.name "Your Name"
git config user.email "your.email@example.com"

# Verify remote is set correctly
git remote -v
# Should show:
# origin  https://github.com/melvin-akino/ecommerce.git (fetch)
# origin  https://github.com/melvin-akino/ecommerce.git (push)

# Check current branch
git status
# Should show: On branch main

# Add all files
git add .

# Create initial commit
git commit -m "Initial e-commerce platform implementation with all features" -m "" -m "Includes:
- Full backend with 6 routes and 30+ endpoints
- Frontend with 9 pages and 3 components
- Payment integrations (GCash, Maya, DragonPay, PayPal, COD)
- Shipping integrations (LBC, J&T Express, Ninja Van)
- Admin dashboard
- Docker configuration
- GitHub Actions CI/CD pipeline
- Complete documentation
- Database schema with 13 tables
- Bilingual interface (English/Filipino)"

# Push to GitHub
git push origin main

# Verify push was successful
git log --oneline -5
```

### Option 2: Using Token Authentication

```bash
# If you need to authenticate with token:
git clone https://<YOUR_TOKEN>@github.com/melvin-akino/ecommerce.git

# Or set credential helper
git config --global credential.helper store
# Then enter credentials when prompted
```

## After Initial Setup

### Daily Development Workflow

```bash
# Create feature branch
git checkout -b feature/new-feature

# Make changes...

# Stage changes
git add .

# Commit with descriptive message
git commit -m "feat: add new feature" -m "Description of what was added"

# Push to GitHub
git push origin feature/new-feature

# Create Pull Request on GitHub
# After review and approval:
git checkout main
git pull origin main
git merge feature/new-feature
git push origin main
```

### Common Git Commands

```bash
# Check status
git status

# View recent commits
git log --oneline -10

# View changes
git diff

# View what's staged
git diff --staged

# Undo changes to file
git checkout -- filename

# Undo last commit (keep changes)
git reset --soft HEAD~1

# Revert to previous version
git reset --hard HEAD~1

# View branches
git branch -a

# Switch branch
git checkout branch-name

# Pull latest changes
git pull origin main

# Push to remote
git push origin branch-name
```

## GitHub Features to Enable

### Repository Settings

1. **Enable GitHub Actions** (Already configured)
   - CI/CD pipeline included
   - Automatic testing on push

2. **Branch Protection** (Recommended for production)
   ```
   Settings → Branches → Add rule
   - Require pull request reviews before merging
   - Require status checks to pass
   - Require branches to be up to date before merging
   ```

3. **Secrets** (For CI/CD)
   ```
   Settings → Secrets → Add secrets
   - DOCKER_USERNAME
   - DOCKER_PASSWORD
   - AWS_ACCESS_KEY_ID
   - AWS_SECRET_ACCESS_KEY
   - LIGHTSAIL_HOST
   - LIGHTSAIL_SSH_KEY
   ```

4. **Deploy Keys** (If needed)
   ```
   Settings → Deploy keys
   - Add public SSH key for automated deployments
   ```

## File Tracking Strategy

### Large Files (Git LFS - Optional)

If you plan to store product images in the repository:

```bash
# Install Git LFS
# macOS
brew install git-lfs

# Linux
apt-get install git-lfs

# Windows
# Download from https://git-lfs.com/

# Initialize LFS
git lfs install

# Track image files
git lfs track "*.jpg" "*.png" "*.jpeg"
git add .gitattributes
git commit -m "chore: setup Git LFS for images"
```

## Deployment via GitHub

### CI/CD Pipeline Integration

The `.github/workflows/ci-cd.yml` file includes:

1. **Test Step**: Runs on every push
   - Lints code
   - Builds frontend
   - Runs tests

2. **Build Step**: Builds Docker images
   - Creates backend image
   - Creates frontend image

3. **Push Step**: Pushes to Docker Hub
   - Tags with commit SHA

4. **Deploy Step**: Deploys to AWS Lightsail
   - SSH into server
   - Pull latest image
   - Restart containers

## Verification Checklist

After pushing to GitHub, verify:

```bash
# ✅ Repository exists and is accessible
curl -I https://api.github.com/repos/melvin-akino/ecommerce

# ✅ Files are present
git ls-files | wc -l
# Should show 60+ files

# ✅ Remote is configured correctly
git remote -v

# ✅ Branches exist
git branch -a

# ✅ CI/CD workflow file exists
ls -la .github/workflows/ci-cd.yml

# ✅ Docker files present
ls -la Dockerfile*
```

## Troubleshooting Git Issues

### "Permission denied (publickey)"
```bash
# Generate SSH key
ssh-keygen -t ed25519 -C "your.email@example.com"

# Add to GitHub
# Settings → SSH and GPG keys → New SSH key
# Paste public key (~/.ssh/id_ed25519.pub)

# Use SSH URL
git remote set-url origin git@github.com:melvin-akino/ecommerce.git
```

### "fatal: repository not found"
```bash
# Verify URL
git remote -v

# Use HTTPS with token
git remote set-url origin https://<YOUR_TOKEN>@github.com/melvin-akino/ecommerce.git

# Or use correct HTTPS URL
git remote set-url origin https://github.com/melvin-akino/ecommerce.git
```

### "Your branch is behind"
```bash
# Update local repository
git pull origin main

# Force update (if needed)
git pull --force origin main
```

## Continuous Integration Setup

### GitHub Actions Secrets (Required for Deployment)

Navigate to: Settings → Secrets and variables → Actions

Add these secrets:

```
DOCKER_USERNAME=your-dockerhub-username
DOCKER_PASSWORD=your-dockerhub-token
AWS_ACCESS_KEY_ID=your-aws-key
AWS_SECRET_ACCESS_KEY=your-aws-secret
LIGHTSAIL_HOST=your-lightsail-ip-or-domain
LIGHTSAIL_SSH_KEY=your-ssh-private-key-contents
```

## Best Practices

1. **Always pull before push**
   ```bash
   git pull origin main
   git push origin branch
   ```

2. **Use descriptive commit messages**
   ```bash
   git commit -m "feat: add product search functionality" -m "- Implements full-text search
- Adds filters for category and price
- Includes pagination"
   ```

3. **Create feature branches for new features**
   ```bash
   git checkout -b feature/feature-name
   ```

4. **Keep commits small and focused**
   ```bash
   # Good: One feature per commit
   git commit -m "feat: add to cart functionality"
   
   # Avoid: Multiple unrelated changes
   # git commit -m "fix bugs and add features"
   ```

5. **Use .gitignore to exclude files**
   - Already configured for node_modules, .env, dist, etc.

## Repository Documentation

Update these files as you develop:

- `README.md` - Keep installation instructions current
- `DEPLOYMENT.md` - Update with your actual domain
- `ARCHITECTURE.md` - Add custom changes
- Add `CHANGELOG.md` - Track versions
- Add `CONTRIBUTING.md` - For team guidelines

## Ready to Go!

Your repository is now set up and ready for:
- ✅ Development
- ✅ Collaboration
- ✅ Automated testing
- ✅ Docker image building
- ✅ Production deployment

**Next**: Configure GitHub Actions secrets for CI/CD to work with AWS Lightsail.

---

**Questions?** See GitHub's documentation at https://docs.github.com/
