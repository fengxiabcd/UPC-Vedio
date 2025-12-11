// 页面加载完成后执行初始化
document.addEventListener('DOMContentLoaded', () => {
    initializePage();
    setupEventListeners();
});

// 初始化页面
async function initializePage() {
    try {
        const formData = new FormData();
        formData.append('json', JSON.stringify({
            type: 'GET'
        }));
        
        const response = await fetch('/User', {
            method: 'POST',
            body: formData
        });

        const data = await response.json();
        if (data.avatar) {
            document.getElementById('user-avatar').src = data.avatar;
        }
        document.getElementById('user-nickname').textContent = data.pet_name || '未设置昵称';
        document.getElementById('user-bio').textContent = data.content || '这个人很懒，什么都没写~';
        
        renderVideoList(data.vedios);
    } catch (error) {
        console.error('初始化失败:', error);
    }
}

// 设置事件监听器
function setupEventListeners() {
    // 头像上传事件
    document.getElementById('change-avatar').addEventListener('click', () => {
        document.getElementById('avatar-input').click();
    });

    document.getElementById('avatar-input').addEventListener('change', handleAvatarUpload);


}

// 处理头像上传
async function handleAvatarUpload(event) {
    const file = event.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('avatar', file);
    formData.append('json', JSON.stringify({
        type: 'UPDATE',
        update_type: 'avatar'
    }));

    try {
        const response = await fetch('/User', {
            method: 'POST',
            body: formData
        });

        const data = await response.json();
        if (data.status === 'success') {
            document.getElementById('user-avatar').src = `/avatar/${data.id}.jpg`;
        } else {
            alert('头像上传失败，请重试');
        }
    } catch (error) {
        console.error('头像上传失败:', error);
        alert('头像上传失败，请重试');
    }
}

// 编辑昵称
async function editNickname() {
    const currentNickname = document.getElementById('user-nickname').textContent;
    const newNickname = prompt('请输入新的昵称', currentNickname);

    if (newNickname && newNickname !== currentNickname) {
        try {
            const formData = new FormData();
            formData.append('json', JSON.stringify({
                type: 'UPDATE',
                update_type: 'pet_name',
                content: newNickname
            }));

            const response = await fetch('/User', {
                method: 'POST',
                body: formData
            });

            const data = await response.json();
            if (data.status === 'success') {
                document.getElementById('user-nickname').textContent = newNickname;
            } else {
                alert('昵称修改失败，请重试');
            }
        } catch (error) {
            console.error('昵称修改失败:', error);
            alert('昵称修改失败，请重试');
        }
    }
}

// 编辑简介
async function editBio() {
    const currentBio = document.getElementById('user-bio').textContent;
    const newBio = prompt('请输入新的简介', currentBio);

    if (newBio && newBio !== currentBio) {
        try {
            const formData = new FormData();
            formData.append('json', JSON.stringify({
                type: 'UPDATE',
                update_type: 'content',
                content: newBio
            }));

            const response = await fetch('/User', {
                method: 'POST',
                body: formData
            });

            const data = await response.json();
            if (data.status === 'success') {
                document.getElementById('user-bio').textContent = newBio;
            } else {
                alert('简介修改失败，请重试');
            }
        } catch (error) {
            console.error('简介修改失败:', error);
            alert('简介修改失败，请重试');
        }
    }
}

// 渲染视频列表
function renderVideoList(videoList) {
    const videoGrid = document.getElementById('video-grid');
    const template = document.getElementById('video-card-template');
    
    // 清空现有内容
    videoGrid.innerHTML = '';

    if (!videoList || videoList.length === 0) {
        videoGrid.innerHTML = '<p class="no-videos">暂无视频</p>';
        return;
    }

    videoList.forEach(video => {
        const videoCard = template.content.cloneNode(true);
        
        // 设置视频封面
        const thumbnail = videoCard.querySelector('.video-thumbnail img');
        thumbnail.src = video.avatar;
        thumbnail.alt = video.video_title;

        // 设置视频标题
        videoCard.querySelector('.video-title').textContent = video.video_title;
        
        // 设置标题和发布时间
        const stats = videoCard.querySelector('.video-stats');
        stats.querySelector('.video-views').textContent = video.title;
        stats.querySelector('.video-time').textContent = video.video_time;

        // 添加编辑事件
        videoCard.querySelector('.edit-video').addEventListener('click', (e) => {
            e.stopPropagation();
            handleEditVideo(video.id);
        });

        // 添加删除事件
        videoCard.querySelector('.delete-video').addEventListener('click', (e) => {
            e.stopPropagation();
            handleDeleteVideo(video.id);
        });

        // 添加点击事件
        const card = videoCard.querySelector('.video-card');
        card.addEventListener('click', () => {
            window.location.href = `/Vedio/${video.id}`;
        });


        videoGrid.appendChild(videoCard);
    });
}

// 处理视频编辑
async function handleEditVideo(videoId) {
    // 跳转到视频编辑页面
    window.location.href = `/Edit?id=${videoId}`;
}

// 处理视频删除
async function handleDeleteVideo(videoId) {
    if (confirm('确定要删除这个视频吗？此操作不可撤销。')) {
        try {
            const formData = new FormData();
            formData.append('json', JSON.stringify({
                type: 'DELETE',
                id: videoId
            }));
            
            const response = await fetch('/User', {
                method: 'POST',
                body: formData
            });

            const data = await response.json();
            if (data.success) {
                initializePage(); // 重新加载视频列表
            } else {
                alert('视频删除失败，请重试');
            }
        } catch (error) {
            console.error('视频删除失败:', error);
            alert('视频删除失败，请重试');
        }
    }
}