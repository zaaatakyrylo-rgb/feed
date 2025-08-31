#!/bin/bash

# Casino Feed App - Quick Deploy Script
echo "🎰 Deploying Casino Feed App to GitHub..."

# Initialize git repository
git init

# Add all files
git add .

# Create initial commit
git commit -m "🎰 Initial commit - Casino Feed Application

Features:
- TikTok-style mobile interface
- Multiple viewing modes (widget, embed, feed)
- Touch navigation and swipe controls
- Pragmatic Play replay integration
- Welcome bonus page
- Responsive design for all devices"

# Add GitHub remote
git branch -M main
git remote add origin https://github.com/zaaatakyrylo-rgb/feed.git

# Push to GitHub
git push -u origin main

echo "✅ Deployed successfully!"
echo "🌐 Your app will be live at: https://zaaatakyrylo-rgb.github.io/feed/"
echo "⚙️  Don't forget to enable GitHub Pages in your repository settings!"

