#!/bin/bash

# 🎯 PPTX Export Fix - Test Script

echo "🚀 Starting PPTX Export Fix Test..."
echo ""

# Colors for output
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Step 1: Check if backend code has the fix
echo "📝 Step 1: Checking backend code..."
if grep -q "AVAILABLE_CONTENT_HEIGHT" backend/services/aiService.js; then
    echo -e "${GREEN}✅ Backend has auto-splitting code${NC}"
else
    echo -e "${RED}❌ Backend missing auto-splitting code${NC}"
    exit 1
fi

# Step 2: Check if frontend code has the fix
echo ""
echo "📝 Step 2: Checking frontend code..."
if grep -q "estimateBulletHeight" frontend/src/components/PresentationViewer.js; then
    echo -e "${GREEN}✅ Frontend has improved PPTX export${NC}"
else
    echo -e "${RED}❌ Frontend missing PPTX improvements${NC}"
    exit 1
fi

# Step 3: Show current backend process
echo ""
echo "📝 Step 3: Checking if backend is running..."
if pgrep -f "node.*backend" > /dev/null; then
    echo -e "${YELLOW}⚠️  Backend is currently running${NC}"
    echo "   Need to restart to activate new code!"
    echo ""
    echo -e "${YELLOW}Do you want to restart the backend? (y/n)${NC}"
    read -r response
    if [[ "$response" =~ ^([yY][eE][sS]|[yY])$ ]]; then
        echo "🔄 Stopping old backend..."
        pkill -f "node.*backend"
        sleep 2
        echo "🚀 Starting new backend..."
        cd backend && npm start &
        sleep 3
        echo -e "${GREEN}✅ Backend restarted with new code${NC}"
    else
        echo -e "${YELLOW}⚠️  Please restart backend manually:${NC}"
        echo "   cd backend && npm start"
    fi
else
    echo -e "${RED}❌ Backend not running${NC}"
    echo "Starting backend..."
    cd backend && npm start &
    sleep 3
    echo -e "${GREEN}✅ Backend started${NC}"
fi

echo ""
echo "═══════════════════════════════════════════"
echo "🎉 READY TO TEST!"
echo "═══════════════════════════════════════════"
echo ""
echo "Next steps:"
echo "1. Open http://localhost:3000/dashboard"
echo "2. Click 'Generate with AI'"
echo "3. Enter topic: 'Introduction to Photosynthesis'"
echo "4. Generate presentation"
echo "5. Export to PPTX"
echo "6. Open PPTX and verify NO text overlap!"
echo ""
echo -e "${GREEN}Look for these signs of success:${NC}"
echo "✓ More slides than usual (10-15 instead of 6-8)"
echo "✓ Slide titles with 'Part 1', 'Part 2', 'Part 3'"
echo "✓ Console logs showing: ✂️ Split slide..."
echo "✓ PPTX export has perfect spacing"
echo ""
