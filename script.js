// Configuration
const CONFIG = {
    // Base URL for Pragmatic Play replay - using working pplink URL
    baseReplayUrl: 'https://www.pplink.social/mgIKQqRHJR',
    
    // Fallback URLs to try if primary fails
    fallbackUrls: [
        'widget.html',
        'https://demo.pragmaticplay.net/gs2c/html5Game.do'
    ],
    
    // Additional parameters that might be needed for the replay
    defaultParams: {
        language: 'en',
        currency: 'USD',
        mode: 'demo'
    },
    
    // Multi-video settings
    maxVideos: 50,
    preloadCount: 3,
    transitionDuration: 400
};

// DOM elements
const roundIdInput = document.getElementById('roundId');
const loadReplayBtn = document.getElementById('loadReplay');
const replayFrame = document.getElementById('replayFrame') || document.getElementById('widgetFrame');
const placeholder = document.getElementById('placeholder');
const inputOverlay = document.getElementById('inputOverlay');
const menuBtn = document.getElementById('menuBtn');
const closeInputBtn = document.getElementById('closeInputBtn');
const reloadBtn = document.getElementById('reloadBtn');
const fullscreenBtn = document.getElementById('fullscreenBtn');
const newWindowBtn = document.getElementById('newWindowBtn');
const roundInfo = document.getElementById('roundInfo');
const navHint = document.getElementById('navHint');
const videoFeed = document.getElementById('videoFeed') || document.querySelector('.video-feed') || document.body;

// State management
let currentRoundId = '';
let isLoading = false;
let touchStartY = 0;
let touchStartX = 0;
let isScrolling = false;
let hasInteracted = false;

// Multi-video state
let videos = [];
let currentVideoIndex = 0;
let isTransitioning = false;
let preloadedFrames = new Map();

// Initialize the application
function init() {
    setupEventListeners();
    setupInputValidation();
    
    // Auto-load a demo replay to show the app working
    setTimeout(() => {
        loadDemoReplay();
    }, 1000);
}

// Load demo replays automatically
function loadDemoReplay() {
    const demoRoundIds = ['67228041019190', '67227603138190'];
    console.log('Auto-loading demo replays:', demoRoundIds);
    
    try {
        // Add pragmatic rounds
        demoRoundIds.forEach(roundId => {
            addVideoToPlaylist(roundId);
        });
        
        // Add welcome bonus video
        addWelcomeBonusToPlaylist();
        
        updateRoundInfo(demoRoundIds[0]);
        showSuccess('Feed loaded with 2 Pragmatic rounds + Welcome Bonus!');
    } catch (error) {
        console.error('Error loading demo replays:', error);
        // Still show the placeholder if demo fails
        showPlaceholder();
    }
}

// Setup event listeners
function setupEventListeners() {
    // Load replay button click
    loadReplayBtn.addEventListener('click', handleLoadReplay);
    
    // Enter key press in input
    roundIdInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            handleLoadReplay();
        }
    });
    
    // Input change for real-time validation
    roundIdInput.addEventListener('input', handleInputChange);
    
    // Iframe load events for the main frame
    if (replayFrame) {
        replayFrame.addEventListener('load', handleIframeLoad);
        replayFrame.addEventListener('error', handleIframeError);
    }
    
    // Mobile reels interface
    menuBtn.addEventListener('click', showInputOverlay);
    closeInputBtn.addEventListener('click', hideInputOverlay);
    placeholder.addEventListener('click', showInputOverlay);
    
    // Control buttons
    reloadBtn.addEventListener('click', handleReload);
    fullscreenBtn.addEventListener('click', handleFullscreen);
    newWindowBtn.addEventListener('click', handleNewWindow);
    
    // Touch events for swipe navigation
    setupTouchEvents();
    
    // Close overlay when clicking outside
    inputOverlay.addEventListener('click', (e) => {
        if (e.target === inputOverlay) {
            hideInputOverlay();
        }
    });
    
    // Hide nav hint after first interaction
    document.addEventListener('click', hideNavHint);
    document.addEventListener('touchstart', hideNavHint);
}

// Setup input validation
function setupInputValidation() {
    roundIdInput.addEventListener('blur', validateInput);
}

// Handle load replay action
function handleLoadReplay() {
    const roundId = roundIdInput.value.trim();
    
    console.log('handleLoadReplay called with roundId:', roundId);
    
    if (!roundId) {
        showError('Please enter a round ID');
        roundIdInput.focus();
        return;
    }
    
    if (!validateRoundId(roundId)) {
        showError('Please enter a valid round ID');
        roundIdInput.focus();
        return;
    }
    
    console.log('Validation passed, calling loadReplay');
    addVideoToPlaylist(roundId);
    hideInputOverlay();
}

// Handle input changes
function handleInputChange() {
    clearError();
    updateButtonState();
}

// Validate round ID format
function validateRoundId(roundId) {
    // Basic validation - adjust pattern according to your requirements
    const pattern = /^[a-zA-Z0-9\-_]+$/;
    return pattern.test(roundId) && roundId.length >= 3;
}

// Validate input field
function validateInput() {
    const roundId = roundIdInput.value.trim();
    if (roundId && !validateRoundId(roundId)) {
        showError('Invalid round ID format');
    }
}

// Load replay in iframe or new window
function loadReplay(roundId) {
    if (isLoading) return;
    
    setLoadingState(true);
    currentRoundId = roundId;
    
    try {
        const replayUrl = buildReplayUrl(roundId);
        console.log('Loading replay URL:', replayUrl);
        
        // Try iframe first, but also provide option to open in new window
        showReplayOptions(replayUrl);
        
    } catch (error) {
        console.error('Error loading replay:', error);
        showError('Failed to load replay. Please check the round ID and try again.');
        setLoadingState(false);
    }
}

// Show replay options (iframe + new window)
function showReplayOptions(replayUrl) {
    // Hide placeholder and show iframe
    placeholder.classList.add('hidden');
    replayFrame.style.display = 'block';
    
    // Try to load in iframe
    replayFrame.src = replayUrl;
    
    // Update round info
    updateRoundInfo(currentRoundId);
    
    // Add loading class to iframe container
    const iframeContainer = replayFrame.parentElement;
    iframeContainer.classList.add('loading');
    
    // Store URL for controls
    replayFrame.dataset.replayUrl = replayUrl;
    
    // Set a timeout to detect if iframe fails to load
    setTimeout(() => {
        checkIframeLoad(replayUrl);
    }, 3000);
}

// Mobile reels interface functions
function showInputOverlay() {
    inputOverlay.classList.add('active');
    roundIdInput.focus();
    document.body.style.overflow = 'hidden';
}

function hideInputOverlay() {
    inputOverlay.classList.remove('active');
    document.body.style.overflow = '';
}

function updateRoundInfo(roundId) {
    const roundTitle = document.querySelector('.round-title');
    const roundDescription = document.querySelector('.round-description');
    
    if (roundId) {
        if (roundId === 'welcome-bonus') {
            roundTitle.textContent = 'Welcome Bonus';
            roundDescription.textContent = '200% + 100 Free Spins';
        } else {
            roundTitle.textContent = `Round ${roundId}`;
            roundDescription.textContent = 'Pragmatic Play Replay';
        }
    } else {
        roundTitle.textContent = 'Ready to play';
        roundDescription.textContent = 'Swipe to browse the feed';
    }
}

function hideNavHint() {
    if (!hasInteracted) {
        hasInteracted = true;
        navHint.classList.add('hidden');
    }
}

// Control button handlers
function handleReload() {
    const replayUrl = replayFrame.dataset.replayUrl || replayFrame.src;
    if (replayUrl) {
        setLoadingState(true);
        replayFrame.src = replayUrl;
        showSuccess('Replay reloading...');
    } else {
        showError('No replay URL available to reload');
    }
}

function handleFullscreen() {
    const element = replayFrame || document.documentElement;
    try {
        if (element.requestFullscreen) {
            element.requestFullscreen();
        } else if (element.webkitRequestFullscreen) {
            element.webkitRequestFullscreen();
        } else if (element.msRequestFullscreen) {
            element.msRequestFullscreen();
        } else if (element.mozRequestFullScreen) {
            element.mozRequestFullScreen();
        } else {
            showError('Fullscreen not supported by this browser');
        }
    } catch (error) {
        console.error('Fullscreen error:', error);
        showError('Unable to enter fullscreen mode');
    }
}

function handleNewWindow() {
    const replayUrl = replayFrame.dataset.replayUrl || replayFrame.src;
    if (replayUrl) {
        try {
            window.open(replayUrl, '_blank', 'width=1200,height=800,scrollbars=yes,resizable=yes');
            showSuccess('Replay opened in new window!');
        } catch (error) {
            console.error('New window error:', error);
            showError('Unable to open new window');
        }
    } else {
        showError('No replay URL available to open');
    }
}

// Check if iframe loaded successfully
function checkIframeLoad(replayUrl) {
    try {
        // If iframe is still loading or empty, suggest new window
        if (!replayFrame.contentDocument || replayFrame.contentDocument.body.children.length === 0) {
            showError('Iframe loading failed. Try opening in a new window instead.');
        }
    } catch (error) {
        // Cross-origin error means the iframe can't be accessed (security restriction)
        showError('This URL cannot be displayed in iframe due to security restrictions. Use "Open in New Window" button.');
    }
}

// Build replay URL with parameters
function buildReplayUrl(roundId) {
    try {
        // For welcome bonus, return the local page
        if (roundId === 'welcome-bonus') {
            return 'welcome-bonus.html';
        }
        
        // For pplink.social URLs - use directly for Pragmatic rounds
        if (CONFIG.baseReplayUrl.includes('pplink.social')) {
            console.log('Using pplink.social URL for round:', roundId);
            return CONFIG.baseReplayUrl;
        }
        
        // For local widget URLs, add parameters
        if (CONFIG.baseReplayUrl.includes('widget.html')) {
            const url = new URL(CONFIG.baseReplayUrl, window.location.origin);
            
            // Add round ID
            if (roundId) {
                url.searchParams.set('roundId', roundId);
            }
            
            // Add default parameters
            Object.entries(CONFIG.defaultParams).forEach(([key, value]) => {
                url.searchParams.set(key, value);
            });
            
            return url.toString();
        }
        
        // For Pragmatic Play demo server
        if (CONFIG.baseReplayUrl.includes('pragmaticplay.net')) {
            const url = new URL(CONFIG.baseReplayUrl);
            
            // Add required Pragmatic Play parameters
            url.searchParams.set('extGame', '1');
            url.searchParams.set('gameSymbol', 'vs20doghouse'); // Dog House as default game
            url.searchParams.set('jurisdictionID', 'REPLAY');
            url.searchParams.set('mode', 'REPLAY');
            url.searchParams.set('lang', 'en');
            url.searchParams.set('cur', 'USD');
            
            // Add round ID for replay
            if (roundId) {
                url.searchParams.set('roundID', roundId);
            }
            
            return url.toString();
        }
        
        // Default fallback
        return 'widget.html?roundId=' + encodeURIComponent(roundId);
        
    } catch (error) {
        console.error('Error building URL:', error);
        // Fallback to local widget
        return 'widget.html?demo=true&roundId=' + encodeURIComponent(roundId);
    }
}

// Handle iframe load success
function handleIframeLoad() {
    console.log('Replay loaded successfully');
    
    // Clear any pending timeout
    const iframe = document.getElementById('widgetFrame');
    if (iframe && iframe.dataset.timeoutId) {
        clearTimeout(iframe.dataset.timeoutId);
        delete iframe.dataset.timeoutId;
    }
    
    setLoadingState(false);
    
    // Hide loading overlay
    const loadingOverlay = document.getElementById('loadingOverlay');
    if (loadingOverlay) {
        loadingOverlay.style.display = 'none';
    }
    
    // Remove loading class
    const iframeContainer = replayFrame.parentElement;
    if (iframeContainer) {
        iframeContainer.classList.remove('loading');
    }
    
    // Add loaded class to iframe
    if (replayFrame) {
        replayFrame.classList.add('loaded');
    }
    
    // Mark current video as loaded
    if (videos[currentVideoIndex]) {
        videos[currentVideoIndex].loaded = true;
    }
    
    const video = videos[currentVideoIndex];
    if (video && video.roundId === 'welcome-bonus') {
        showSuccess('Welcome Bonus loaded!');
    } else {
        showSuccess(`Pragmatic Round ${currentRoundId} loaded!`);
    }
}

// Handle iframe load error
function handleIframeError() {
    console.error('Error loading iframe');
    setLoadingState(false);
    
    // Remove loading class
    const iframeContainer = replayFrame.parentElement;
    if (iframeContainer) {
        iframeContainer.classList.remove('loading');
    }
    
    const video = videos[currentVideoIndex];
    if (video && video.roundId === 'welcome-bonus') {
        showError('Failed to load welcome bonus');
    } else {
        showError(`Failed to load Pragmatic Round ${currentRoundId}`);
    }
}

// Set loading state
function setLoadingState(loading) {
    isLoading = loading;
    loadReplayBtn.disabled = loading;
    loadReplayBtn.textContent = loading ? 'Loading...' : 'Load Replay';
    roundIdInput.disabled = loading;
    
    if (loading) {
        loadReplayBtn.classList.add('loading');
    } else {
        loadReplayBtn.classList.remove('loading');
    }
}

// Update button state based on input
function updateButtonState() {
    const roundId = roundIdInput.value.trim();
    const isValid = roundId && validateRoundId(roundId);
    
    loadReplayBtn.disabled = !isValid || isLoading;
}

// Show error message
function showError(message) {
    clearMessages();
    const errorDiv = createMessage(message, 'error');
    insertMessage(errorDiv);
}

// Show success message
function showSuccess(message) {
    clearMessages();
    const successDiv = createMessage(message, 'success');
    insertMessage(successDiv);
}

// Create message element
function createMessage(text, type) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message message-${type}`;
    messageDiv.textContent = text;
    
    return messageDiv;
}

// Touch event handling for swipe navigation
function setupTouchEvents() {
    let startY = 0;
    let startX = 0;
    let currentY = 0;
    let currentX = 0;
    let isDragging = false;
    
    videoFeed.addEventListener('touchstart', (e) => {
        startY = e.touches[0].clientY;
        startX = e.touches[0].clientX;
        isDragging = true;
    }, { passive: true });
    
    videoFeed.addEventListener('touchmove', (e) => {
        if (!isDragging) return;
        
        currentY = e.touches[0].clientY;
        currentX = e.touches[0].clientX;
        
        const diffY = startY - currentY;
        const diffX = Math.abs(startX - currentX);
        
        // Only handle vertical swipes (ignore horizontal)
        if (diffX < 50 && Math.abs(diffY) > 20) {
            e.preventDefault();
        }
    }, { passive: false });
    
    videoFeed.addEventListener('touchend', (e) => {
        if (!isDragging) return;
        isDragging = false;
        
        const diffY = startY - currentY;
        const diffX = Math.abs(startX - currentX);
        
        // Swipe up detected (next video)
        if (diffY > 50 && diffX < 100) {
            handleSwipeUp();
        }
        // Swipe down detected (previous video)
        else if (diffY < -50 && diffX < 100) {
            handleSwipeDown();
        }
    });
}

function handleSwipeUp() {
    console.log('Swipe up detected - next video');
    hideNavHint();
    navigateToNextVideo();
}

function handleSwipeDown() {
    console.log('Swipe down detected - previous video');
    hideNavHint();
    navigateToPreviousVideo();
}

// Insert message into DOM
function insertMessage(messageElement) {
    // Remove any existing messages first
    clearMessages();
    
    // Add to body for mobile overlay
    document.body.appendChild(messageElement);
    
    // Auto remove after 3 seconds
    setTimeout(() => {
        if (messageElement.parentNode) {
            messageElement.remove();
        }
    }, 3000);
}

// Clear all messages
function clearMessages() {
    const messages = document.querySelectorAll('.message');
    messages.forEach(msg => msg.remove());
}

// Clear error (alias for clearMessages)
function clearError() {
    clearMessages();
}

// Utility: Log configuration for debugging
function logConfig() {
    console.log('Pragmatic Replay Configuration:', CONFIG);
}

// Multi-video playlist management
function addVideoToPlaylist(roundId) {
    // Check if video already exists
    const existingIndex = videos.findIndex(video => video.roundId === roundId);
    if (existingIndex !== -1) {
        // Navigate to existing video
        currentVideoIndex = existingIndex;
        loadCurrentVideo();
        showSuccess(`Switched to existing replay: ${roundId}`);
        return;
    }
    
    // Add new video to playlist
    const video = {
        roundId: roundId,
        url: buildReplayUrl(roundId),
        loaded: false,
        timestamp: Date.now()
    };
    
    videos.push(video);
    
    // Limit playlist size
    if (videos.length > CONFIG.maxVideos) {
        const removedVideo = videos.shift();
        if (removedVideo.iframe) {
            removedVideo.iframe.remove();
        }
        if (currentVideoIndex > 0) {
            currentVideoIndex--;
        }
    }
    
    // Set as current video
    currentVideoIndex = videos.length - 1;
    loadCurrentVideo();
    updateVideoCounter();
    preloadNearbyVideos();
}

function loadCurrentVideo() {
    if (isTransitioning || videos.length === 0) return;
    
    const video = videos[currentVideoIndex];
    if (!video) return;
    
    setLoadingState(true);
    currentRoundId = video.roundId;
    
    // Use the main iframe and update its src
    const mainFrame = document.getElementById('widgetFrame');
    if (mainFrame) {
        // Show loading overlay
        const loadingOverlay = document.getElementById('loadingOverlay');
        if (loadingOverlay) {
            loadingOverlay.style.display = 'flex';
        }
        
        // Try loading with timeout and fallback
        loadVideoWithFallback(mainFrame, video);
        
        // Hide placeholder
        if (placeholder) {
            placeholder.classList.add('hidden');
        }
        
        // Show iframe
        mainFrame.style.display = 'block';
    }
    
    updateRoundInfo(video.roundId);
    updateVideoCounter();
}

function loadVideoWithFallback(iframe, video, urlIndex = 0) {
    const urls = [video.url, ...CONFIG.fallbackUrls.map(url => 
        url.includes('widget.html') ? `${url}?roundId=${video.roundId}` : url
    )];
    
    if (urlIndex >= urls.length) {
        handleVideoLoadError(video);
        return;
    }
    
    const currentUrl = urls[urlIndex];
    console.log(`Trying URL ${urlIndex + 1}/${urls.length}:`, currentUrl);
    
    iframe.src = currentUrl;
    
    // Set timeout for this URL attempt
    const timeoutId = setTimeout(() => {
        console.log(`URL ${urlIndex + 1} timed out, trying next...`);
        loadVideoWithFallback(iframe, video, urlIndex + 1);
    }, 8000); // 8 second timeout
    
    // Store timeout ID to clear it if load succeeds
    iframe.dataset.timeoutId = timeoutId;
}

// This function is no longer needed since we use a single iframe

// This function is no longer needed since we use a single iframe

function handleVideoLoadError(video) {
    setLoadingState(false);
    
    // Hide loading overlay
    const loadingOverlay = document.getElementById('loadingOverlay');
    if (loadingOverlay) {
        loadingOverlay.style.display = 'none';
    }
    
    console.error(`All URLs failed for video: ${video.roundId}`);
    
    if (video.roundId === 'welcome-bonus') {
        showError('Failed to load welcome bonus');
    } else {
        showError(`Failed to load Pragmatic Round ${video.roundId} - trying local widget`);
        
        // As last resort, try local widget
        const iframe = document.getElementById('widgetFrame');
        if (iframe) {
            iframe.src = `widget.html?roundId=${video.roundId}&demo=true`;
        }
    }
}

function navigateToNextVideo() {
    if (isTransitioning || videos.length === 0) return;
    
    if (currentVideoIndex < videos.length - 1) {
        isTransitioning = true;
        currentVideoIndex++;
        
        // Add transition effect
        addTransitionEffect(() => {
            loadCurrentVideo();
            isTransitioning = false;
        });
        
        showSuccess(`Next replay (${currentVideoIndex + 1}/${videos.length})`);
    } else {
        showSuccess('This is the last replay');
        // Optionally, you could loop back to first video
        // currentVideoIndex = 0;
        // loadCurrentVideo();
    }
    
    preloadNearbyVideos();
}

function navigateToPreviousVideo() {
    if (isTransitioning || videos.length === 0) return;
    
    if (currentVideoIndex > 0) {
        isTransitioning = true;
        currentVideoIndex--;
        
        // Add transition effect
        addTransitionEffect(() => {
            loadCurrentVideo();
            isTransitioning = false;
        });
        
        showSuccess(`Previous replay (${currentVideoIndex + 1}/${videos.length})`);
    } else {
        showSuccess('This is the first replay');
        // Optionally, you could loop to last video
        // currentVideoIndex = videos.length - 1;
        // loadCurrentVideo();
    }
    
    preloadNearbyVideos();
}

function addTransitionEffect(callback) {
    const container = document.querySelector('.widget-container');
    container.style.opacity = '0.5';
    container.style.transform = 'scale(0.98)';
    
    setTimeout(() => {
        callback();
        container.style.opacity = '1';
        container.style.transform = 'scale(1)';
    }, CONFIG.transitionDuration / 2);
}

function preloadNearbyVideos() {
    // Since we're using a single iframe, we don't need to preload
    // The URLs are built on-demand when switching videos
    console.log('Preloading not needed with single iframe approach');
}

function updateVideoCounter() {
    const counterElement = document.querySelector('.video-counter');
    if (counterElement && videos.length > 0) {
        counterElement.textContent = `${currentVideoIndex + 1} / ${videos.length}`;
        counterElement.style.display = 'block';
    } else if (counterElement) {
        counterElement.style.display = 'none';
    }
    
    // Update swipe indicators
    updateSwipeIndicators();
}

function updateSwipeIndicators() {
    const indicators = document.querySelectorAll('.swipe-indicator');
    indicators.forEach((indicator, index) => {
        if (index === currentVideoIndex) {
            indicator.classList.add('active');
        } else {
            indicator.classList.remove('active');
        }
    });
}

function showPlaceholder() {
    placeholder.classList.remove('hidden');
    const frames = document.querySelectorAll('.widget-frame');
    frames.forEach(frame => frame.style.display = 'none');
    updateRoundInfo('');
}

function clearPlaylist() {
    videos.forEach(video => {
        if (video.iframe) {
            video.iframe.remove();
        }
    });
    videos = [];
    preloadedFrames.clear();
    currentVideoIndex = 0;
    showPlaceholder();
    updateVideoCounter();
    showSuccess('Playlist cleared');
}

// Bulk add videos function
function addMultipleVideos(roundIds) {
    if (!Array.isArray(roundIds)) return;
    
    roundIds.forEach(roundId => {
        if (validateRoundId(roundId)) {
            addVideoToPlaylist(roundId);
        }
    });
}

// Add welcome bonus video to playlist
function addWelcomeBonusToPlaylist() {
    const welcomeBonusVideo = {
        roundId: 'welcome-bonus',
        url: 'welcome-bonus.html',
        loaded: false,
        timestamp: Date.now(),
        isWelcomeBonus: true
    };
    
    videos.push(welcomeBonusVideo);
    console.log('Welcome bonus video added to playlist');
}

// Export functions for potential external use
window.PragmaticReplay = {
    loadReplay,
    validateRoundId,
    buildReplayUrl,
    addVideoToPlaylist,
    addMultipleVideos,
    navigateToNextVideo,
    navigateToPreviousVideo,
    clearPlaylist,
    CONFIG,
    videos,
    currentVideoIndex
};

// Initialize when DOM is loaded
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}

// Script loaded successfully
console.log('🎰 Casino Replay Script Loaded Successfully!');

// Log configuration on load for debugging
logConfig();
