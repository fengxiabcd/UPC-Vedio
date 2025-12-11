// 当前页码状态
let currentPage = 1;

// 页面加载完成后执行初始化
document.addEventListener('DOMContentLoaded', () => {
    initializePage();
    setupEventListeners();
});

// 初始化页面
async function initializePage() {
    try {
        const response = await fetch('/Main', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                type: '初始化'
            })
        });

        const data = await response.json();
        if (data.user_avatar) {
            document.getElementById('avatar-img').src = data.user_avatar;
        }
        renderVideoList(data.vedio_list);
        if (!data.vedio_list || data.vedio_list.length === 0) {
            currentPage = Math.max(1, currentPage - 1);
            updatePageDisplay();
        }
    } catch (error) {
        console.error('初始化失败:', error);
    }
}

// 设置事件监听器
function setupEventListeners() {
    // 搜索按钮点击事件
    document.getElementById('search-btn').addEventListener('click', handleSearch);
    
    // 搜索输入框回车事件
    document.getElementById('search-input').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            handleSearch();
        }
    });

    // 排序选择事件
    document.getElementById('sort-select').addEventListener('change', (e) => {
        const sortMethod = e.target.value;
        handleSearch(sortMethod);
    });

    // 头像点击事件
    const avatarImg = document.getElementById('avatar-img');
    if (avatarImg) {
        avatarImg.addEventListener('click', () => {
            window.location.href = '/User';
        });
    }

    // 上传按钮点击事件
    document.getElementById('upload-btn').addEventListener('click', () => {
        window.location.href = '/Upload';
    });

    // 分页按钮事件
    document.getElementById('prev-page').addEventListener('click', () => {
        if (currentPage > 1) {
            currentPage--;
            handleSearch(document.getElementById('sort-select').value);
            updatePageDisplay();
        }
    });

    document.getElementById('next-page').addEventListener('click', () => {
        currentPage++;
        handleSearch(document.getElementById('sort-select').value);
        updatePageDisplay();
    });
}

// 处理搜索请求
async function handleSearch(sortMethod = 'time') {
    const searchInput = document.getElementById('search-input');
    const searchText = searchInput.value.trim();
    const prevButton = document.getElementById('prev-page');
    prevButton.disabled = currentPage <= 1;

    try {
        const response = await fetch('/Main', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                type: '搜索',
                sort_method: sortMethod === 'time' ? 'time' : 'memory',
                search_message: searchText,
                page: currentPage
            })
        });

        const data = await response.json();
        renderVideoList(data.vedio_list);
        if (!data.vedio_list || data.vedio_list.length === 0) {
            currentPage = Math.max(1, currentPage - 1);
            updatePageDisplay();
        }
    } catch (error) {
        console.error('搜索失败:', error);
    }
}

// 渲染视频列表
// 更新页码显示
function updatePageDisplay() {
    document.getElementById('current-page').textContent = `第 ${currentPage} 页`;
    document.getElementById('prev-page').disabled = currentPage <= 1;
}

function renderVideoList(videoList) {
    const videoGrid = document.getElementById('video-grid');
    const template = document.getElementById('video-card-template');
    
    // 清空现有内容前保存搜索按钮
    const searchBtn = document.getElementById('search-btn');
    const searchIcon = searchBtn ? searchBtn.innerHTML : '<i class="fas fa-search"></i>';
    
    // 清空现有内容
    videoGrid.innerHTML = '';

    if (!videoList || videoList.length === 0) {
        videoGrid.innerHTML = '<p class="no-videos">暂无视频</p>';
        // 确保搜索按钮图标重新添加
        document.getElementById('search-btn').innerHTML = searchIcon;
        return;
    }

    videoList.forEach(video => {
        const videoCard = template.content.cloneNode(true);
        
        // 设置视频封面
        const thumbnail = videoCard.querySelector('.video-thumbnail img');
        thumbnail.src = video.vedio_cover;
        thumbnail.alt = video.vedio_title;

        // 设置视频标题
        videoCard.querySelector('.video-title').textContent = video.vedio_title;
        
        // 设置作者
        videoCard.querySelector('.video-author').textContent = video.vedio_author;
        
        // 设置播放量和发布时间
        const stats = videoCard.querySelector('.video-stats');
        stats.querySelector('.video-views').textContent = `${video.vedio_views} 次观看`;
        stats.querySelector('.video-time').textContent = video.vedio_time;

        // 添加点击事件
        const card = videoCard.querySelector('.video-card');
        card.addEventListener('click', () => {
            window.location.href =video.vedio_url;
        });

        videoGrid.appendChild(videoCard);
    });

    // 确保搜索按钮图标重新添加
    document.getElementById('search-btn').innerHTML = searchIcon;
}