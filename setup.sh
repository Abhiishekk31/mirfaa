#!/bin/bash

echo "🚀 Setting up Mirfa Challenge Project..."
echo "========================================"
echo ""

# Check if pnpm is installed
if ! command -v pnpm &> /dev/null; then
    echo "❌ pnpm is not installed"
    echo "📦 Please install pnpm first: npm install -g pnpm"
    exit 1
fi

echo "✅ pnpm is installed"
echo ""

# Check Node version
NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 20 ]; then
    echo "❌ Node.js version must be 20 or higher"
    echo "📥 Current version: $(node -v)"
    echo "Please upgrade Node.js"
    exit 1
fi

echo "✅ Node.js version is compatible ($(node -v))"
echo ""

# Install dependencies
echo "📦 Installing dependencies..."
pnpm install

if [ $? -ne 0 ]; then
    echo "❌ Failed to install dependencies"
    exit 1
fi

echo "✅ Dependencies installed"
echo ""

# Generate Master Key
echo "🔐 Generating Master Key..."
MASTER_KEY=$(node -e "console.log(require('crypto').randomBytes(32).toString('hex'))")

# Create .env files
echo "📝 Creating .env files..."

# API .env
cat > apps/api/.env << EOF
MASTER_KEY=$MASTER_KEY
PORT=3001
HOST=0.0.0.0
NODE_ENV=development
CORS_ORIGIN=*
LOG_LEVEL=info
EOF

echo "✅ Created apps/api/.env"

# Web .env.local
cat > apps/web/.env.local << EOF
NEXT_PUBLIC_API_URL=http://localhost:3001
EOF

echo "✅ Created apps/web/.env.local"
echo ""

# Build crypto package
echo "🔨 Building crypto package..."
cd packages/crypto
pnpm build
cd ../..

echo "✅ Crypto package built"
echo ""

echo "========================================"
echo "✨ Setup Complete! ✨"
echo "========================================"
echo ""
echo "🔑 Your Master Key: $MASTER_KEY"
echo "   (saved in apps/api/.env)"
echo ""
echo "📋 Next Steps:"
echo "   1. Review the README.md file"
echo "   2. Run 'pnpm dev' to start both servers"
echo "   3. Open http://localhost:3000 in your browser"
echo "   4. API will be at http://localhost:3001"
echo ""
echo "🧪 To run tests:"
echo "   pnpm test"
echo ""
echo "📚 Additional Resources:"
echo "   - DEPLOYMENT.md - Deployment guide"
echo "   - TESTING.md - Testing guide"
echo "   - LOOM_SCRIPT.md - Video recording guide"
echo ""
echo "Happy coding! 🚀"
