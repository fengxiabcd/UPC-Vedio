document.addEventListener('DOMContentLoaded', function() {
    // 获取DOM元素
    const video = document.getElementById('main-video');
    const commentForm = document.querySelector('.comment-form');
    const commentTextarea = commentForm.querySelector('textarea');
    const submitCommentBtn = commentForm.querySelector('.submit-comment');

    // 初始化页面数据
    async function initializeVideoPage() {
        try {
            const videoId = window.location.pathname.split('/').pop();
            
            if (!videoId) {
                console.error('未找到视频ID');
                return;
            }

            const response = await fetch('/Vedio/', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    type: 'Get',
                    id: videoId
                })
            });
            const videoInfo = await response.json();
            console.log('获取视频信息返回数据:', videoInfo);
            
            // 设置视频信息
            document.querySelector('.video-title').textContent = videoInfo.title || '无标题';
            document.querySelector('.views').textContent = `观看次数：${videoInfo.views || 0}次`;
            document.querySelector('.date').textContent = `发布时间：${videoInfo.updated_at || '未知'}`;
            
            // 设置作者信息
            const authorAvatar = document.querySelector('.author-avatar');
            authorAvatar.src = videoInfo.author_avatar || '/default-avatar.jpg';
            document.querySelector('.author-name').textContent = `作者 ${videoInfo.author || '未知'}`;
            
            // 设置视频描述
            document.querySelector('.video-description p').textContent = videoInfo.description || '暂无描述';
            
            // 渲染评论列表
            renderComments(videoInfo.comments || []);
            
            // 最后设置视频源
            video.src =('/'+videoInfo.url) || '';
        } catch (error) {
            console.error('加载视频信息失败:', error);
        }
    }

    // 初始化页面
    initializeVideoPage();

    // 视频播放相关功能
    video.addEventListener('play', function() {
        console.log('视频开始播放');
    });

    video.addEventListener('pause', function() {
        console.log('视频暂停');
    });

    // 渲染评论列表
    function renderComments(comments) {
        const commentsList = document.querySelector('.comments-list');
        commentsList.innerHTML = '';
        
        if (!comments || comments.length === 0) {
            commentsList.innerHTML = '<p class="no-comments">暂无评论</p>';
            return;
        }

        comments.forEach(comment => {
            const commentElement = document.createElement('div');
            commentElement.className = 'comment-item';
            commentElement.innerHTML = `
                <img src="${comment.author_avatar || '/default-avatar.jpg'}" alt="${comment.author || '未知用户'}的头像" class="commenter-avatar">
                <div class="comment-content">
                    <div class="commenter-info">
                        <span class="commenter-name">${comment.author || '未知用户'}</span>
                          
                    </div>
                    <p class="comment-text">${comment.text || ''}</p>
                </div>
            `;
            commentsList.appendChild(commentElement);
        });

        // 更新评论数
        const commentCount = document.querySelector('.comment-count');
        commentCount.textContent = `(${comments.length})`;
    }

    // 评论功能
    submitCommentBtn.addEventListener('click', async function() {
        const commentText = commentTextarea.value.trim();
        if (commentText) {
            try {
                const response = await fetch('/Vedio/', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        type: 'Commit',
                        id: window.location.pathname.split('/').pop(),
                        Commit: commentText
                    })
                });

                const result = await response.json();
                // 显示评论提交返回的数据
                console.log('评论提交返回数据:', result);
                if (result.status === 'success') {
                    // 重新加载评论列表
                    initializeVideoPage();
                    // 清空输入框
                    commentTextarea.value = '';
                } else {
                    console.error('发表评论失败:', result.status);
                }
            } catch (error) {
                console.error('发表评论失败:', error);
            }
        }
    });

    // 为推荐视频添加点击事件
    const recommendationItems = document.querySelectorAll('.recommendation-item');
    recommendationItems.forEach(item => {
        item.addEventListener('click', function() {
            // 模拟视频切换
            console.log('切换到推荐视频');
        });
    });
});