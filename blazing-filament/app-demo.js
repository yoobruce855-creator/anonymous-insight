// ========================================
// Local Storage Demo Mode with Real AI
// ========================================

const DemoApp = {
    posts: [],
    currentCategory: 'all',
    postIdCounter: 0,
    apiKey: localStorage.getItem('openai_api_key') || '',
    aiModel: localStorage.getItem('ai_model') || 'gpt-4o-mini',

    // Initialize
    init() {
        const saved = localStorage.getItem('anonymousInsightPosts');
        if (saved) {
            this.posts = JSON.parse(saved);
            this.postIdCounter = this.posts.length > 0 ? Math.max(...this.posts.map(p => p.id)) + 1 : 0;
        } else {
            this.loadDemoData();
        }

        this.setupSettings();
    },

    // Setup Settings Modal
    setupSettings() {
        const modal = document.getElementById('settingsModal');
        const btn = document.getElementById('themeToggle'); // Using theme toggle area for now or add new button
        const closeBtn = document.querySelector('.close-modal');
        const saveBtn = document.getElementById('saveSettings');
        const apiKeyInput = document.getElementById('openaiApiKey');
        const modelSelect = document.getElementById('aiModel');

        // Add a settings button to header if not exists
        if (!document.getElementById('settingsBtn')) {
            const settingsBtn = document.createElement('button');
            settingsBtn.id = 'settingsBtn';
            settingsBtn.className = 'btn-icon';
            settingsBtn.innerHTML = '<span class="icon">⚙️</span>';
            settingsBtn.style.marginRight = '0.5rem';
            settingsBtn.onclick = () => {
                apiKeyInput.value = this.apiKey;
                modelSelect.value = this.aiModel;
                modal.style.display = 'flex';
            };

            const headerActions = document.querySelector('.header-actions');
            headerActions.insertBefore(settingsBtn, headerActions.firstChild);
        }

        closeBtn.onclick = () => modal.style.display = 'none';

        saveBtn.onclick = () => {
            this.apiKey = apiKeyInput.value.trim();
            this.aiModel = modelSelect.value;
            localStorage.setItem('openai_api_key', this.apiKey);
            localStorage.setItem('ai_model', this.aiModel);
            modal.style.display = 'none';
            showToast('설정 저장됨', 'API 키와 모델 설정이 저장되었습니다.', 'success');
        };
    },

    // Save to localStorage
    save() {
        localStorage.setItem('anonymousInsightPosts', JSON.stringify(this.posts));
    },

    // Load demo data
    loadDemoData() {
        const demoPosts = [
            {
                id: 1,
                category: 'work',
                content: '오늘 팀 미팅에서 제 아이디어가 채택됐어요! 6개월 동안 준비한 프로젝트인데, 드디어 인정받은 것 같아 기뻐요.',
                createdAt: new Date(Date.now() - 5 * 60000),
                reactions: { upvote: 24, comment: 8, share: 3 },
                aiInsight: '당신의 노력이 결실을 맺었네요! 이런 성취는 자신감을 높이고 더 큰 도전을 할 수 있는 발판이 됩니다.'
            }
        ];
        this.posts = demoPosts;
        this.postIdCounter = 2;
        this.save();
    },

    // Create new post
    async createPost(content, category) {
        const post = {
            id: this.postIdCounter++,
            content,
            category,
            createdAt: new Date(),
            reactions: { upvote: 0, comment: 0, share: 0 },
            aiInsight: null, // Will be filled async
            isAnalyzing: true
        };

        this.posts.unshift(post);
        this.save();
        renderPosts(); // Show post immediately

        // Generate AI Insight
        try {
            const insight = await this.generateRealAIInsight(content, category);
            post.aiInsight = insight;
        } catch (error) {
            console.error('AI Generation Error:', error);
            post.aiInsight = "AI 인사이트를 생성하는 도중 오류가 발생했습니다. (API 키를 확인해주세요)";
        } finally {
            post.isAnalyzing = false;
            this.save();
            renderPosts(); // Update with insight

            if (post.aiInsight) {
                showToast('AI 인사이트 도착', '당신의 고민에 대한 AI의 답변이 도착했습니다.', 'success');
            }
        }

        return post;
    },

    // Call OpenAI API
    async generateRealAIInsight(content, category) {
        if (!this.apiKey) {
            return "API 키가 설정되지 않았습니다. 우측 상단 ⚙️ 설정 버튼을 눌러 OpenAI API 키를 입력해주세요.";
        }

        const systemPrompt = `
당신은 'Anonymous Insight'라는 익명 소셜 플랫폼의 AI 멘토입니다. 
사용자의 고민이나 생각에 대해 깊은 공감과 통찰력 있는 조언을 제공해야 합니다.
말투는 따뜻하고 지지적이며, 전문적인 심리 상담사의 느낌을 주되 친구처럼 친근하게 다가가세요.
답변은 3-4문장으로 간결하지만 핵심을 찌르는 내용이어야 합니다.
카테고리: ${getCategoryName(category)}
`;

        try {
            const response = await fetch('https://api.openai.com/v1/chat/completions', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${this.apiKey}`
                },
                body: JSON.stringify({
                    model: this.aiModel,
                    messages: [
                        { role: "system", content: systemPrompt },
                        { role: "user", content: content }
                    ],
                    max_tokens: 150,
                    temperature: 0.7
                })
            });

            const data = await response.json();

            if (data.error) {
                throw new Error(data.error.message);
            }

            return data.choices[0].message.content.trim();
        } catch (error) {
            throw error;
        }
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
            aiInsights: this.posts.filter(p => p.aiInsight && !p.isAnalyzing).length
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
            <div class="toast-message">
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

    let insightContent = '';
    if (post.isAnalyzing) {
        insightContent = `
            <div class="ai-insight-card analyzing">
                <div class="ai-header">
                    <span class="ai-icon spin">🤖</span>
                    <h3>AI가 고민을 분석하고 있습니다...</h3>
                </div>
                <div class="loading-bar"></div>
            </div>
        `;
    } else if (post.aiInsight) {
        insightContent = `
            <div class="ai-insight-card">
                <div class="ai-header">
                    <span class="ai-icon">🤖</span>
                    <h3>AI 인사이트</h3>
                </div>
                <p class="ai-insight-text">${post.aiInsight}</p>
            </div>
        `;
    }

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
        ${insightContent}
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

    // Create post (async)
    DemoApp.createPost(content, category);

    input.value = '';
    updateCharCount();

    const submitBtn = document.getElementById('submitPost');
    const originalText = submitBtn.innerHTML;
    submitBtn.innerHTML = '<span class="icon">✓</span> 게시 완료!';
    submitBtn.style.background = 'var(--gradient-success)';

    setTimeout(() => {
        submitBtn.innerHTML = originalText;
        submitBtn.style.background = '';
    }, 2000);

    showToast('성공', '포스트가 게시되었습니다! AI가 분석 중입니다...', 'success');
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
// Initialize App
// ========================================

function initializeApp() {
    console.log('🎭 Anonymous Insight (Real AI Mode) 초기화 중...');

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

    // Check for API Key
    if (!DemoApp.apiKey) {
        setTimeout(() => {
            showToast('설정 필요', 'AI 기능을 사용하려면 설정(⚙️)에서 API 키를 입력해주세요.', 'warning');
        }, 1000);
    }

    console.log('✅ Anonymous Insight 초기화 완료!');
}

// Add animations CSS
const style = document.createElement('style');
style.textContent = `
    @keyframes shake {
        0%, 100% { transform: translateX(0); }
        10%, 30%, 50%, 70%, 90% { transform: translateX(-5px); }
        20%, 40%, 60%, 80% { transform: translateX(5px); }
    }
    .spin {
        display: inline-block;
        animation: spin 2s linear infinite;
    }
    @keyframes spin {
        0% { transform: rotate(0deg); }
        100% { transform: rotate(360deg); }
    }
`;
document.head.appendChild(style);

// Start the app
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeApp);
} else {
    initializeApp();
}
