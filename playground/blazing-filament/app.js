// ========================================
// App State Management
// ========================================

const AppState = {
    currentUser: null,
    currentCategory: 'all',
    postsUnsubscribe: null,
    selectedImageFile: null
};

// ========================================
// Utility Functions
// ========================================

function getCategoryIcon(category) {
    const icons = {
        work: '💼',
        life: '🌱',
        hobby: '🎨',
        health: '💚',
        all: '🌐'
    };
    return icons[category] || '📝';
}

function getCategoryName(category) {
    const names = {
        work: '직장 스트레스',
        life: '일상 고민',
        hobby: '취미 공유',
        health: '정신 건강',
        all: '전체'
    };
    return names[category] || category;
}

function getTimeAgo(timestamp) {
    if (!timestamp) return '방금 전';

    const now = new Date();
    const postDate = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    const diffMs = now - postDate;
    const diffMins = Math.floor(diffMs / 60000);

    if (diffMins < 1) return '방금 전';
    if (diffMins < 60) return `${diffMins}분 전`;
    if (diffMins < 1440) return `${Math.floor(diffMins / 60)}시간 전`;
    return `${Math.floor(diffMins / 1440)}일 전`;
}

// ========================================
// Toast Notifications
// ========================================

function showToast(title, description, type = 'success') {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;

    const icons = {
        success: '✅',
        error: '❌',
        warning: '⚠️'
    };

    toast.innerHTML = `
        <div class="toast-content">
            <div class="toast-icon">${icons[type]}</div>
            <div class="toast-message">
                <div class="toast-title">${title}</div>
                <div class="toast-description">${description}</div>
            </div>
            <button class="toast-close">✕</button>
        </div>
    `;

    document.body.appendChild(toast);

    // Close button
    toast.querySelector('.toast-close').addEventListener('click', () => {
        toast.remove();
    });

    // Auto remove after 5 seconds
    setTimeout(() => {
        toast.remove();
    }, 5000);
}

// ========================================
// Loading Overlay
// ========================================

function showLoading(message = '로딩 중...') {
    const overlay = document.getElementById('loadingOverlay');
    if (overlay) {
        overlay.style.display = 'flex';
        const text = overlay.querySelector('p');
        if (text) text.textContent = message;
    }
}

function hideLoading() {
    const overlay = document.getElementById('loadingOverlay');
    if (overlay) {
        overlay.style.display = 'none';
    }
}

// ========================================
// Post Rendering
// ========================================

function renderPost(post) {
    const postCard = document.createElement('div');
    postCard.className = 'post-card';
    postCard.dataset.postId = post.id;
    postCard.dataset.category = post.category;

    const imageHtml = post.imageUrl ? `<img src="${post.imageUrl}" alt="Post image" class="post-image">` : '';

    postCard.innerHTML = `
        <div class="post-header">
            <div class="post-avatar">${getCategoryIcon(post.category)}</div>
            <div class="post-meta">
                <div class="post-author">익명 사용자</div>
                <div class="post-time">${getTimeAgo(post.createdAt)}</div>
            </div>
            <span class="post-category-badge ${post.category}">
                ${getCategoryIcon(post.category)} ${getCategoryName(post.category)}
            </span>
        </div>
        <div class="post-content">${post.content}</div>
        ${imageHtml}
        ${post.aiInsight ? `
            <div class="ai-insight-card" style="margin-top: var(--spacing-md);">
                <div class="ai-header">
                    <span class="ai-icon">🤖</span>
                    <h3>AI 인사이트</h3>
                </div>
                <p class="ai-insight-text">${post.aiInsight}</p>
            </div>
        ` : ''}
        <div class="post-actions-bar">
            <button class="action-btn upvote-btn ${post.userReactions?.upvote ? 'active' : ''}" data-action="upvote">
                <span class="icon">👍</span>
                <span class="count">${post.reactions?.upvote || 0}</span>
            </button>
            <button class="action-btn comment-btn ${post.userReactions?.comment ? 'active' : ''}" data-action="comment">
                <span class="icon">💬</span>
                <span class="count">${post.reactions?.comment || 0}</span>
            </button>
            <button class="action-btn share-btn ${post.userReactions?.share ? 'active' : ''}" data-action="share">
                <span class="icon">🔗</span>
                <span class="count">${post.reactions?.share || 0}</span>
            </button>
        </div>
    `;

    // Add event listeners for reactions
    const actionButtons = postCard.querySelectorAll('.action-btn');
    actionButtons.forEach(btn => {
        btn.addEventListener('click', async (e) => {
            e.preventDefault();
            await handleReaction(post.id, btn.dataset.action, btn);
        });
    });

    return postCard;
}

async function handleReaction(postId, action, button) {
    try {
        const isActive = button.classList.contains('active');

        // Update UI immediately for better UX
        button.classList.toggle('active');
        const countSpan = button.querySelector('.count');
        const currentCount = parseInt(countSpan.textContent);
        countSpan.textContent = isActive ? currentCount - 1 : currentCount + 1;

        // Update in Firebase
        await window.FirebaseServices.posts.updateReaction(postId, action, !isActive);

        // Add animation
        button.style.transform = 'scale(1.2)';
        setTimeout(() => {
            button.style.transform = '';
        }, 200);
    } catch (error) {
        console.error('Error updating reaction:', error);
        showToast('오류', '반응을 업데이트할 수 없습니다', 'error');
    }
}

function renderPosts(posts) {
    const container = document.getElementById('postsContainer');
    container.innerHTML = '';

    if (posts.length === 0) {
        container.innerHTML = `
            <div class="post-card" style="text-align: center; padding: 3rem;">
                <div style="font-size: 3rem; margin-bottom: 1rem;">📭</div>
                <h3 style="color: var(--color-text-secondary);">아직 포스트가 없어요</h3>
                <p style="color: var(--color-text-tertiary); margin-top: 0.5rem;">
                    첫 번째 포스트를 작성해보세요!
                </p>
            </div>
        `;
        return;
    }

    posts.forEach(post => {
        container.appendChild(renderPost(post));
    });
}

// ========================================
// Post Creation
// ========================================

async function handlePostSubmit() {
    const input = document.getElementById('postInput');
    const category = document.getElementById('postCategory').value;
    const content = input.value.trim();

    if (!content) {
        input.style.animation = 'shake 0.5s';
        setTimeout(() => {
            input.style.animation = '';
        }, 500);
        return;
    }

    try {
        showLoading('포스트 업로드 중...');

        // Create post with Firebase
        const postId = await window.FirebaseServices.posts.createPost(
            content,
            category,
            AppState.selectedImageFile
        );

        // Clear input
        input.value = '';
        AppState.selectedImageFile = null;
        updateCharCount();
        clearImagePreview();

        // Success feedback
        const submitBtn = document.getElementById('submitPost');
        const originalText = submitBtn.innerHTML;
        submitBtn.innerHTML = '<span class="icon">✓</span> 게시 완료!';
        submitBtn.style.background = 'var(--gradient-success)';

        setTimeout(() => {
            submitBtn.innerHTML = originalText;
            submitBtn.style.background = '';
        }, 2000);

        showToast('성공', '포스트가 게시되었습니다!', 'success');

        // Wait for AI insight
        setTimeout(() => {
            showToast('AI 분석 중', 'AI가 포스트를 분석하고 있습니다...', 'success');
        }, 1000);

    } catch (error) {
        console.error('Error creating post:', error);
        showToast('오류', '포스트를 게시할 수 없습니다', 'error');
    } finally {
        hideLoading();
    }
}

// ========================================
// Image Upload
// ========================================

function handleImageSelect(event) {
    const file = event.target.files[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
        showToast('오류', '이미지 파일만 업로드할 수 있습니다', 'error');
        return;
    }

    // Validate file size (5MB)
    if (file.size > 5 * 1024 * 1024) {
        showToast('오류', '이미지 크기는 5MB 이하여야 합니다', 'error');
        return;
    }

    AppState.selectedImageFile = file;

    // Show preview
    const reader = new FileReader();
    reader.onload = (e) => {
        const preview = document.getElementById('imagePreview');
        const img = document.getElementById('previewImg');
        img.src = e.target.result;
        preview.style.display = 'block';
    };
    reader.readAsDataURL(file);
}

function clearImagePreview() {
    const preview = document.getElementById('imagePreview');
    const img = document.getElementById('previewImg');
    const input = document.getElementById('imageUpload');

    preview.style.display = 'none';
    img.src = '';
    input.value = '';
    AppState.selectedImageFile = null;
}

// ========================================
// Category Filtering
// ========================================

function setCategory(category) {
    AppState.currentCategory = category;

    // Update active state
    document.querySelectorAll('.category-btn').forEach(btn => {
        btn.classList.remove('active');
    });

    const activeBtn = document.querySelector(`[data-category="${category}"]`);
    if (activeBtn) {
        activeBtn.classList.add('active');
    }

    // Unsubscribe from previous listener
    if (AppState.postsUnsubscribe) {
        AppState.postsUnsubscribe();
    }

    // Subscribe to new category
    AppState.postsUnsubscribe = window.FirebaseServices.posts.subscribeToPosts(
        category,
        renderPosts
    );
}

// ========================================
// Stats Update
// ========================================

async function updateStats() {
    try {
        const stats = await window.FirebaseServices.analytics.getCommunityStats();

        document.getElementById('statActiveUsers').textContent = stats.activeUsers.toLocaleString();
        document.getElementById('statTodayPosts').textContent = stats.todayPosts.toLocaleString();
        document.getElementById('statAIInsights').textContent = stats.aiInsights.toLocaleString();
    } catch (error) {
        console.error('Error updating stats:', error);
    }
}

// ========================================
// Character Counter
// ========================================

function updateCharCount() {
    const input = document.getElementById('postInput');
    const charCount = document.getElementById('charCount');
    charCount.textContent = input.value.length;

    if (input.value.length > 450) {
        charCount.style.color = 'var(--color-error)';
    } else if (input.value.length > 400) {
        charCount.style.color = 'var(--color-warning)';
    } else {
        charCount.style.color = 'var(--color-accent-primary)';
    }
}

// ========================================
// Theme Toggle
// ========================================

function toggleTheme() {
    const themeBtn = document.getElementById('themeToggle');
    const icon = themeBtn.querySelector('.icon');

    if (icon.textContent === '🌙') {
        icon.textContent = '☀️';
    } else {
        icon.textContent = '🌙';
    }

    themeBtn.style.transform = 'rotate(360deg)';
    setTimeout(() => {
        themeBtn.style.transform = '';
    }, 300);
}

// ========================================
// AI Insight Display
// ========================================

function showAIInsight(insight) {
    const insightCard = document.getElementById('aiInsightCard');
    const insightText = document.getElementById('aiInsightText');

    insightText.textContent = insight;
    insightCard.style.display = 'block';
    insightCard.style.animation = 'slideIn 0.5s ease-out';

    setTimeout(() => {
        hideAIInsight();
    }, 10000);
}

function hideAIInsight() {
    const insightCard = document.getElementById('aiInsightCard');
    insightCard.style.animation = 'slideOut 0.3s ease-out';
    setTimeout(() => {
        insightCard.style.display = 'none';
    }, 300);
}

// ========================================
// Initialization
// ========================================

async function initializeApp() {
    try {
        console.log('🎭 Anonymous Insight 초기화 중...');

        // Initialize Firebase
        const firebaseInitialized = window.FirebaseServices.initialize();
        if (!firebaseInitialized) {
            showToast('경고', 'Firebase 설정이 필요합니다. README.md를 참고하세요.', 'warning');
            return;
        }

        // Sign in anonymously
        showLoading('로그인 중...');
        const user = await window.FirebaseServices.auth.signInAnonymously();
        AppState.currentUser = user;
        console.log('✅ 익명 로그인 성공:', user.uid);

        // Subscribe to posts
        AppState.postsUnsubscribe = window.FirebaseServices.posts.subscribeToPosts(
            AppState.currentCategory,
            renderPosts
        );

        // Update stats
        await updateStats();

        // Update stats every 30 seconds
        setInterval(updateStats, 30000);

        hideLoading();
        showToast('환영합니다!', 'Anonymous Insight에 오신 것을 환영합니다', 'success');

    } catch (error) {
        console.error('❌ 초기화 오류:', error);
        hideLoading();
        showToast('오류', '앱을 초기화할 수 없습니다. 콘솔을 확인하세요.', 'error');
    }
}

// ========================================
// Event Listeners Setup
// ========================================

function setupEventListeners() {
    // Post submission
    const submitBtn = document.getElementById('submitPost');
    submitBtn.addEventListener('click', handlePostSubmit);

    // Post input
    const postInput = document.getElementById('postInput');
    postInput.addEventListener('input', updateCharCount);
    postInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && e.ctrlKey) {
            handlePostSubmit();
        }
    });

    // Image upload (if elements exist)
    const imageUploadBtn = document.getElementById('imageUploadBtn');
    const imageUpload = document.getElementById('imageUpload');
    const removeImage = document.getElementById('removeImage');

    if (imageUploadBtn && imageUpload) {
        imageUploadBtn.addEventListener('click', () => {
            imageUpload.click();
        });

        imageUpload.addEventListener('change', handleImageSelect);
    }

    if (removeImage) {
        removeImage.addEventListener('click', clearImagePreview);
    }

    // Category buttons
    document.querySelectorAll('.category-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            setCategory(btn.dataset.category);
        });
    });

    // AI Insight close button
    const closeInsightBtn = document.getElementById('closeInsight');
    if (closeInsightBtn) {
        closeInsightBtn.addEventListener('click', hideAIInsight);
    }

    // Theme toggle
    const themeToggle = document.getElementById('themeToggle');
    if (themeToggle) {
        themeToggle.addEventListener('click', toggleTheme);
    }

    // Premium buttons
    document.querySelectorAll('.btn-premium, .btn-premium-upgrade').forEach(btn => {
        btn.addEventListener('click', () => {
            showToast(
                'Premium 기능',
                'Premium 구독은 곧 출시됩니다! 고급 AI 인사이트, 프라이빗 채팅룸 등을 이용하실 수 있습니다.',
                'success'
            );
        });
    });
}

// ========================================
// Start the App
// ========================================

// Add animations CSS
const style = document.createElement('style');
style.textContent = `
    @keyframes shake {
        0%, 100% { transform: translateX(0); }
        10%, 30%, 50%, 70%, 90% { transform: translateX(-5px); }
        20%, 40%, 60%, 80% { transform: translateX(5px); }
    }
    
    @keyframes slideOut {
        from {
            opacity: 1;
            transform: translateY(0);
        }
        to {
            opacity: 0;
            transform: translateY(-20px);
        }
    }
`;
document.head.appendChild(style);

// Wait for DOM and Firebase to be ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        setupEventListeners();
        // Wait a bit for Firebase SDK to load
        setTimeout(initializeApp, 500);
    });
} else {
    setupEventListeners();
    setTimeout(initializeApp, 500);
}

console.log('🎭 Anonymous Insight 스크립트 로드 완료');
