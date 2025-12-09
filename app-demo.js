// ========================================
// Local Storage Demo Mode
// ========================================

// This is a simplified version that works without Firebase
// Perfect for local testing and demonstrations

const DemoApp = {
    posts: [],
    currentCategory: 'all',
    postIdCounter: 0,

    // Initialize with demo data
    init() {
        // Load from localStorage or use demo data
        const saved = localStorage.getItem('anonymousInsightPosts');
        if (saved) {
            this.posts = JSON.parse(saved);
            this.postIdCounter = this.posts.length;
        } else {
            this.loadDemoData();
        }
    },

    // Save to localStorage
    save() {
        localStorage.setItem('anonymousInsightPosts', JSON.stringify(this.posts));
    },

    // Load demo data
    loadDemoData() {
        const demoPosts = [
            {
                id: this.postIdCounter++,
                category: 'work',
                content: '오늘 팀 미팅에서 제 아이디어가 채택됐어요! 6개월 동안 준비한 프로젝트인데, 드디어 인정받은 것 같아 기뻐요.',
                createdAt: new Date(Date.now() - 5 * 60000),
                reactions: { upvote: 24, comment: 8, share: 3 },
                aiInsight: '당신의 노력이 결실을 맺었네요! 이런 성취는 자신감을 높이고 더 큰 도전을 할 수 있는 발판이 됩니다.'
            },
            {
                id: this.postIdCounter++,
                category: 'health',
                content: '요즘 명상을 시작했어요. 처음엔 5분도 집중하기 힘들었는데, 이제 15분씩 할 수 있게 됐어요.',
                createdAt: new Date(Date.now() - 12 * 60000),
                reactions: { upvote: 42, comment: 15, share: 7 },
                aiInsight: '꾸준한 실천이 변화를 만들어내고 있네요. 작은 진전도 큰 의미가 있습니다.'
            },
            {
                id: this.postIdCounter++,
                category: 'life',
                content: '이직을 고민 중이에요. 현재 회사는 안정적이지만 성장이 없는 것 같고, 새로운 곳은 도전적이지만 불확실해요.',
                createdAt: new Date(Date.now() - 23 * 60000),
                reactions: { upvote: 67, comment: 31, share: 12 },
                aiInsight: '중요한 결정 앞에서 고민하는 것은 자연스러운 일입니다. 장단점을 정리하고 자신의 가치관에 맞는 선택을 하세요.'
            }
        ];

        this.posts = demoPosts;
        this.save();
    },

    // Create new post
    createPost(content, category) {
        const post = {
            id: this.postIdCounter++,
            content,
            category,
            createdAt: new Date(),
            reactions: { upvote: 0, comment: 0, share: 0 },
            aiInsight: this.generateAIInsight(content)
        };

        this.posts.unshift(post);
        this.save();
        return post;
    },

    // Generate AI insight
    generateAIInsight(content) {
        const insights = [
            "당신의 경험은 많은 사람들에게 공감을 줄 수 있어요. 비슷한 상황을 겪은 사람들과 연결되면 도움이 될 거예요.",
            "긍정적인 변화를 위한 첫 걸음을 내딛고 계시네요. 작은 시작이 큰 변화를 만들어요.",
            "당신의 감정은 충분히 타당해요. 자신의 감정을 인정하는 것이 중요합니다.",
            "이런 고민은 혼자가 아니에요. 많은 분들이 비슷한 경험을 하고 있어요.",
            "자기 성찰은 성장의 시작이에요. 계속해서 자신을 돌아보는 시간을 가져보세요."
        ];
        return insights[Math.floor(Math.random() * insights.length)];
    },

    // Get filtered posts
    getPosts(category = 'all') {
        if (category === 'all') {
            return this.posts;
        }
        return this.posts.filter(p => p.category === category);
    },

    // Update reaction
    updateReaction(postId, reactionType, increment) {
        const post = this.posts.find(p => p.id === postId);
        if (post) {
            post.reactions[reactionType] += increment ? 1 : -1;
            post.reactions[reactionType] = Math.max(0, post.reactions[reactionType]);
            this.save();
        }
    },

    // Get stats
    getStats() {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const todayPosts = this.posts.filter(p => {
            const postDate = new Date(p.createdAt);
            postDate.setHours(0, 0, 0, 0);
            return postDate.getTime() === today.getTime();
        });

        return {
            activeUsers: Math.floor(Math.random() * 1000) + 500,
            todayPosts: todayPosts.length,
            aiInsights: this.posts.filter(p => p.aiInsight).length
        };
    }
};

// ========================================
// UI Functions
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
    const now = new Date();
    const postDate = new Date(timestamp);
    const diffMs = now - postDate;
    const diffMins = Math.floor(diffMs / 60000);

    if (diffMins < 1) return '방금 전';
    if (diffMins < 60) return `${diffMins}분 전`;
    if (diffMins < 1440) return `${Math.floor(diffMins / 60)}시간 전`;
    return `${Math.floor(diffMins / 1440)}일 전`;
}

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
            <div class.blade.php="toast-message">
                <div class="toast-title">${title}</div>
                <div class="toast-description">${description}</div>
            </div>
            <button class="toast-close">✕</button>
        </div>
    `;

    document.body.appendChild(toast);

    toast.querySelector('.toast-close').addEventListener('click', () => {
        toast.remove();
    });

    setTimeout(() => {
        toast.remove();
    }, 5000);
}

function renderPost(post) {
    const postCard = document.createElement('div');
    postCard.className = 'post-card';
    postCard.dataset.postId = post.id;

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
            <button class="action-btn upvote-btn" data-action="upvote">
                <span class="icon">👍</span>
                <span class="count">${post.reactions.upvote}</span>
            </button>
            <button class="action-btn comment-btn" data-action="comment">
                <span class="icon">💬</span>
                <span class="count">${post.reactions.comment}</span>
            </button>
            <button class="action-btn share-btn" data-action="share">
                <span class="icon">🔗</span>
                <span class="count">${post.reactions.share}</span>
            </button>
        </div>
    `;

    // Add reaction handlers
    postCard.querySelectorAll('.action-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const isActive = btn.classList.contains('active');
            btn.classList.toggle('active');

            const countSpan = btn.querySelector('.count');
            const currentCount = parseInt(countSpan.textContent);
            countSpan.textContent = isActive ? currentCount - 1 : currentCount + 1;

            DemoApp.updateReaction(post.id, btn.dataset.action, !isActive);

            btn.style.transform = 'scale(1.2)';
            setTimeout(() => {
                btn.style.transform = '';
            }, 200);
        });
    });

    return postCard;
}

function renderPosts() {
    const container = document.getElementById('postsContainer');
    container.innerHTML = '';

    const posts = DemoApp.getPosts(DemoApp.currentCategory);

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

function updateStats() {
    const stats = DemoApp.getStats();
    document.getElementById('statActiveUsers').textContent = stats.activeUsers.toLocaleString();
    document.getElementById('statTodayPosts').textContent = stats.todayPosts.toLocaleString();
    document.getElementById('statAIInsights').textContent = stats.aiInsights.toLocaleString();
}

function handlePostSubmit() {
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

    const post = DemoApp.createPost(content, category);

    input.value = '';
    updateCharCount();

    renderPosts();
    updateStats();

    const submitBtn = document.getElementById('submitPost');
    const originalText = submitBtn.innerHTML;
    submitBtn.innerHTML = '<span class="icon">✓</span> 게시 완료!';
    submitBtn.style.background = 'var(--gradient-success)';

    setTimeout(() => {
        submitBtn.innerHTML = originalText;
        submitBtn.style.background = '';
    }, 2000);

    showToast('성공', '포스트가 게시되었습니다!', 'success');

    if (post.aiInsight) {
        setTimeout(() => {
            showToast('AI 인사이트', post.aiInsight, 'success');
        }, 1000);
    }
}

function setCategory(category) {
    DemoApp.currentCategory = category;

    document.querySelectorAll('.category-btn').forEach(btn => {
        btn.classList.remove('active');
    });

    const activeBtn = document.querySelector(`[data-category="${category}"]`);
    if (activeBtn) {
        activeBtn.classList.add('active');
    }

    renderPosts();
}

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

function toggleTheme() {
    document.body.classList.toggle('light-theme');

    const isLightTheme = document.body.classList.contains('light-theme');
    localStorage.setItem('anonymousInsightTheme', isLightTheme ? 'light' : 'dark');

    const themeBtn = document.getElementById('themeToggle');
    const icon = themeBtn.querySelector('.icon');
    icon.textContent = isLightTheme ? '🌙' : '☀️';

    themeBtn.style.transform = 'rotate(360deg)';
    setTimeout(() => {
        themeBtn.style.transform = '';
    }, 300);
}

// ========================================
// Initialize App
// ========================================

function initializeApp() {
    console.log('🎭 Anonymous Insight (Demo Mode) 초기화 중...');

    // Load saved theme
    const savedTheme = localStorage.getItem('anonymousInsightTheme');
    if (savedTheme === 'light') {
        document.body.classList.add('light-theme');
        const themeBtn = document.getElementById('themeToggle');
        const icon = themeBtn.querySelector('.icon');
        icon.textContent = '🌙';
    } else {
        const themeBtn = document.getElementById('themeToggle');
        const icon = themeBtn.querySelector('.icon');
        icon.textContent = '☀️';
    }

    // Hide loading overlay
    const loadingOverlay = document.getElementById('loadingOverlay');
    if (loadingOverlay) {
        loadingOverlay.style.display = 'none';
    }

    // Initialize demo app
    DemoApp.init();

    // Render initial posts
    renderPosts();
    updateStats();

    // Set up event listeners
    const submitBtn = document.getElementById('submitPost');
    submitBtn.addEventListener('click', handlePostSubmit);

    const postInput = document.getElementById('postInput');
    postInput.addEventListener('input', updateCharCount);
    postInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && e.ctrlKey) {
            handlePostSubmit();
        }
    });

    document.querySelectorAll('.category-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            setCategory(btn.dataset.category);
        });
    });

    const themeToggle = document.getElementById('themeToggle');
    if (themeToggle) {
        themeToggle.addEventListener('click', toggleTheme);
    }

    document.querySelectorAll('.btn-premium, .btn-premium-upgrade').forEach(btn => {
        btn.addEventListener('click', () => {
            showToast(
                'Premium 기능',
                'Premium 구독은 곧 출시됩니다! 고급 AI 인사이트, 프라이빗 채팅룸 등을 이용하실 수 있습니다.',
                'success'
            );
        });
    });

    console.log('✅ Anonymous Insight 초기화 완료!');
    console.log(`📊 ${DemoApp.posts.length}개의 포스트가 로드되었습니다.`);

    showToast('환영합니다!', 'Anonymous Insight 데모 버전입니다', 'success');
}

// Add animations CSS
const style = document.createElement('style');
style.textContent = `
    @keyframes shake {
        0%, 100% { transform: translateX(0); }
        10%, 30%, 50%, 70%, 90% { transform: translateX(-5px); }
        20%, 40%, 60%, 80% { transform: translateX(5px); }
    }
`;
document.head.appendChild(style);

// Start the app
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeApp);
} else {
    initializeApp();
}

console.log('🎭 Anonymous Insight (Demo Mode) 스크립트 로드 완료');
