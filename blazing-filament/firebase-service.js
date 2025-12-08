// ========================================
// Firebase Configuration
// ========================================

// Firebase configuration object
// Replace these values with your actual Firebase project credentials
const firebaseConfig = {
    apiKey: "AIzaSyDEMO_KEY_REPLACE_WITH_YOUR_ACTUAL_KEY",
    authDomain: "anonymous-insight-demo.firebaseapp.com",
    projectId: "anonymous-insight-demo",
    storageBucket: "anonymous-insight-demo.appspot.com",
    messagingSenderId: "123456789012",
    appId: "1:123456789012:web:abcdef123456"
};

// Initialize Firebase
let app, auth, db, storage;

function initializeFirebase() {
    try {
        // Initialize Firebase App
        app = firebase.initializeApp(firebaseConfig);

        // Initialize services
        auth = firebase.auth();
        db = firebase.firestore();
        storage = firebase.storage();

        // Enable offline persistence
        db.enablePersistence()
            .catch((err) => {
                if (err.code === 'failed-precondition') {
                    console.warn('Multiple tabs open, persistence can only be enabled in one tab at a time.');
                } else if (err.code === 'unimplemented') {
                    console.warn('The current browser does not support persistence.');
                }
            });

        console.log('✅ Firebase initialized successfully');
        return true;
    } catch (error) {
        console.error('❌ Firebase initialization error:', error);
        return false;
    }
}

// ========================================
// Authentication Service
// ========================================

const AuthService = {
    // Sign in anonymously
    async signInAnonymously() {
        try {
            const result = await auth.signInAnonymously();
            console.log('✅ Signed in anonymously:', result.user.uid);

            // Create user document if it doesn't exist
            await this.createUserDocument(result.user.uid);

            return result.user;
        } catch (error) {
            console.error('❌ Anonymous sign-in error:', error);
            throw error;
        }
    },

    // Create user document
    async createUserDocument(userId) {
        const userRef = db.collection('users').doc(userId);
        const userDoc = await userRef.get();

        if (!userDoc.exists) {
            await userRef.set({
                sessionId: userId,
                isPremium: false,
                premiumUntil: null,
                postsCount: 0,
                createdAt: firebase.firestore.FieldValue.serverTimestamp()
            });
            console.log('✅ User document created');
        }
    },

    // Get current user
    getCurrentUser() {
        return auth.currentUser;
    },

    // Check if user is premium
    async isPremiumUser() {
        const user = this.getCurrentUser();
        if (!user) return false;

        const userDoc = await db.collection('users').doc(user.uid).get();
        if (!userDoc.exists) return false;

        const userData = userDoc.data();
        if (!userData.isPremium) return false;

        // Check if premium is still valid
        if (userData.premiumUntil && userData.premiumUntil.toDate() > new Date()) {
            return true;
        }

        return false;
    },

    // Listen to auth state changes
    onAuthStateChanged(callback) {
        return auth.onAuthStateChanged(callback);
    }
};

// ========================================
// Posts Service
// ========================================

const PostsService = {
    // Create a new post
    async createPost(content, category, imageFile = null) {
        try {
            const user = AuthService.getCurrentUser();
            if (!user) {
                throw new Error('User must be authenticated');
            }

            let imageUrl = null;

            // Upload image if provided
            if (imageFile) {
                imageUrl = await this.uploadImage(imageFile);
            }

            // Create post document
            const postData = {
                content,
                category,
                userId: user.uid,
                imageUrl,
                reactions: {
                    upvote: 0,
                    comment: 0,
                    share: 0
                },
                aiInsight: null,
                sentiment: null,
                isModerated: false,
                createdAt: firebase.firestore.FieldValue.serverTimestamp(),
                updatedAt: firebase.firestore.FieldValue.serverTimestamp()
            };

            const docRef = await db.collection('posts').add(postData);
            console.log('✅ Post created:', docRef.id);

            // Trigger AI moderation (Cloud Function will handle this)
            // In production, this would be a Cloud Function trigger
            await this.requestAIInsight(docRef.id, content);

            // Update user's post count
            await db.collection('users').doc(user.uid).update({
                postsCount: firebase.firestore.FieldValue.increment(1)
            });

            return docRef.id;
        } catch (error) {
            console.error('❌ Error creating post:', error);
            throw error;
        }
    },

    // Upload image to Firebase Storage
    async uploadImage(file) {
        try {
            const user = AuthService.getCurrentUser();
            const timestamp = Date.now();
            const fileName = `${timestamp}_${file.name}`;
            const storageRef = storage.ref(`posts/${user.uid}/${fileName}`);

            // Upload file
            const snapshot = await storageRef.put(file);

            // Get download URL
            const downloadURL = await snapshot.ref.getDownloadURL();
            console.log('✅ Image uploaded:', downloadURL);

            return downloadURL;
        } catch (error) {
            console.error('❌ Error uploading image:', error);
            throw error;
        }
    },

    // Request AI insight (simulated - in production this would be a Cloud Function)
    async requestAIInsight(postId, content) {
        // Simulate AI processing delay
        setTimeout(async () => {
            const insights = [
                "당신의 경험은 많은 사람들에게 공감을 줄 수 있어요. 비슷한 상황을 겪은 사람들과 연결되면 도움이 될 거예요.",
                "긍정적인 변화를 위한 첫 걸음을 내딛고 계시네요. 작은 시작이 큰 변화를 만들어요.",
                "당신의 감정은 충분히 타당해요. 자신의 감정을 인정하는 것이 중요합니다.",
                "이런 고민은 혼자가 아니에요. 커뮤니티에서 많은 분들이 비슷한 경험을 공유하고 있어요."
            ];

            const randomInsight = insights[Math.floor(Math.random() * insights.length)];

            try {
                await db.collection('posts').doc(postId).update({
                    aiInsight: randomInsight,
                    sentiment: 'neutral',
                    isModerated: true
                });
                console.log('✅ AI insight added to post:', postId);
            } catch (error) {
                console.error('❌ Error adding AI insight:', error);
            }
        }, 2000);
    },

    // Get posts with real-time updates
    subscribeToPosts(category, callback) {
        let query = db.collection('posts')
            .where('isModerated', '==', true)
            .orderBy('createdAt', 'desc')
            .limit(50);

        if (category && category !== 'all') {
            query = query.where('category', '==', category);
        }

        return query.onSnapshot((snapshot) => {
            const posts = [];
            snapshot.forEach((doc) => {
                posts.push({
                    id: doc.id,
                    ...doc.data(),
                    createdAt: doc.data().createdAt?.toDate()
                });
            });
            callback(posts);
        }, (error) => {
            console.error('❌ Error subscribing to posts:', error);
        });
    },

    // Update post reactions
    async updateReaction(postId, reactionType, increment) {
        try {
            const user = AuthService.getCurrentUser();
            if (!user) {
                throw new Error('User must be authenticated');
            }

            const updateData = {};
            updateData[`reactions.${reactionType}`] = firebase.firestore.FieldValue.increment(increment ? 1 : -1);

            await db.collection('posts').doc(postId).update(updateData);
            console.log('✅ Reaction updated:', postId, reactionType);
        } catch (error) {
            console.error('❌ Error updating reaction:', error);
            throw error;
        }
    },

    // Delete post
    async deletePost(postId) {
        try {
            const user = AuthService.getCurrentUser();
            if (!user) {
                throw new Error('User must be authenticated');
            }

            await db.collection('posts').doc(postId).delete();
            console.log('✅ Post deleted:', postId);
        } catch (error) {
            console.error('❌ Error deleting post:', error);
            throw error;
        }
    }
};

// ========================================
// Analytics Service
// ========================================

const AnalyticsService = {
    // Get community stats
    async getCommunityStats() {
        try {
            const postsSnapshot = await db.collection('posts')
                .where('isModerated', '==', true)
                .get();

            const usersSnapshot = await db.collection('users').get();

            const today = new Date();
            today.setHours(0, 0, 0, 0);

            const todayPostsSnapshot = await db.collection('posts')
                .where('createdAt', '>=', today)
                .get();

            return {
                totalPosts: postsSnapshot.size,
                activeUsers: usersSnapshot.size,
                todayPosts: todayPostsSnapshot.size,
                aiInsights: postsSnapshot.docs.filter(doc => doc.data().aiInsight).length
            };
        } catch (error) {
            console.error('❌ Error getting stats:', error);
            return {
                totalPosts: 0,
                activeUsers: 0,
                todayPosts: 0,
                aiInsights: 0
            };
        }
    }
};

// Export services
window.FirebaseServices = {
    initialize: initializeFirebase,
    auth: AuthService,
    posts: PostsService,
    analytics: AnalyticsService
};
