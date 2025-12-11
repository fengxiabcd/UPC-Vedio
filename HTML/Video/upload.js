document.addEventListener('DOMContentLoaded', () => {
    // 获取DOM元素
    const form = document.getElementById('upload-form');
    const videoDropArea = document.getElementById('video-drop-area');
    const thumbnailDropArea = document.getElementById('thumbnail-drop-area');
    const videoInput = document.getElementById('video-file');
    const thumbnailInput = document.getElementById('thumbnail-file');
    const videoPreview = document.getElementById('video-preview');
    const thumbnailPreview = document.getElementById('thumbnail-preview');
    const previewVideo = document.getElementById('preview-video');
    const previewImage = document.getElementById('preview-image');
    const progressBar = document.querySelector('.upload-progress');
    const progressFill = document.querySelector('.progress-fill');
    const progressText = document.getElementById('progress-percentage');

    // 拖拽上传处理
    function handleDrop(e, type) {
        e.preventDefault();
        e.stopPropagation();

        const files = e.dataTransfer.files;
        if (files.length > 0) {
            const file = files[0];
            if (type === 'video' && file.type.startsWith('video/')) {
                videoInput.files = files;
                handleVideoFile(file);
            } else if (type === 'thumbnail' && file.type.startsWith('image/')) {
                thumbnailInput.files = files;
                handleThumbnailFile(file);
            }
        }
    }

    // 文件选择处理
    function handleFileSelect(e, type) {
        const file = e.target.files[0];
        if (type === 'video' && file) {
            handleVideoFile(file);
        } else if (type === 'thumbnail' && file) {
            handleThumbnailFile(file);
        }
    }

    // 视频文件处理
    function handleVideoFile(file) {
        const url = URL.createObjectURL(file);
        previewVideo.src = url;
        videoPreview.hidden = false;
        videoDropArea.querySelector('.upload-placeholder').style.display = 'none';
    }

    // 封面图片处理
    function handleThumbnailFile(file) {
        const url = URL.createObjectURL(file);
        previewImage.src = url;
        thumbnailPreview.hidden = false;
        thumbnailDropArea.querySelector('.upload-placeholder').style.display = 'none';
    }

    // 移除文件
    function removeFile(type) {
        if (type === 'video') {
            videoInput.value = '';
            previewVideo.src = '';
            videoPreview.hidden = true;
            videoDropArea.querySelector('.upload-placeholder').style.display = 'flex';
        } else if (type === 'thumbnail') {
            thumbnailInput.value = '';
            previewImage.src = '';
            thumbnailPreview.hidden = true;
            thumbnailDropArea.querySelector('.upload-placeholder').style.display = 'flex';
        }
    }

    // 表单提交处理
    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        // 表单验证
        const videoFile = videoInput.files[0];
        const thumbnailFile = thumbnailInput.files[0];
        const title = document.getElementById('video-title').value;
        const description = document.getElementById('video-description').value;

        if (!videoFile) {
            alert('请选择要上传的视频文件');
            return;
        }
        if (!thumbnailFile) {
            alert('请上传视频封面');
            return;
        }
        if (!title.trim()) {
            alert('请输入视频标题');
            return;
        }

        // 显示上传进度
        if (progressBar && progressFill && progressText) {
            progressBar.hidden = false;
            form.style.display = 'none';
        } else {
            console.error('上传进度条元素未找到');
            return;
        }

        // 模拟上传进度
        let progress = 0;
        const interval = setInterval(() => {
            progress += Math.random() * 10;
            if (progress > 100) progress = 100;
            
            progressFill.style.width = `${progress}%`;
            progressText.textContent = Math.round(progress);

            if (progress === 100) {
                clearInterval(interval);
                setTimeout(() => {
                    // 上传完成后跳转到视频页面
                    window.location.href = 'index.html';
                }, 1000);
            }
        }, 500);

        // 实际的文件上传逻辑
        const formData = new FormData();
        formData.append('video', videoFile);
        formData.append('cover', thumbnailFile);
        
        // 将title和description封装到json字段
        const jsonData = {
            title: title,
            description: description
        };
        formData.append('json', JSON.stringify(jsonData));

        try {
            const response = await fetch('/Upload', {
                method: 'POST',
                body: formData,
                headers: {
                    
                }
            });

            if (!response.ok) {
                throw new Error('网络请求失败');
            }

            const result = await response.json();
            if (result.status === 'success') {
                console.log('上传成功:', result);
                // 清除进度条定时器
                clearInterval(interval);
                // 显示100%进度
                progressFill.style.width = '100%';
                progressText.textContent = '100';
                // 显示成功提示
                alert('视频上传成功！');
                // 延迟跳转
                setTimeout(() => {
                    window.location.href = 'index.html';
                }, 1000);
            } else {
                throw new Error(result.error || '上传失败');
            }
        } catch (error) {
            console.error('上传出错:', error);
            // 清除进度条定时器
            clearInterval(interval);
            // 重置进度条和表单显示
            progressBar.hidden = true;
            form.style.display = 'block';
            // 显示具体错误信息
            alert(error.message || '上传失败，请重试');
            return;
        }
    });

    // 事件监听器绑定
    videoDropArea.addEventListener('click', () => {
        videoInput.click();
    });
    thumbnailDropArea.addEventListener('click', () => {
        thumbnailInput.click();
    });

    videoInput.addEventListener('change', (e) => handleFileSelect(e, 'video'));
    thumbnailInput.addEventListener('change', (e) => handleFileSelect(e, 'thumbnail'));

    document.getElementById('remove-video').addEventListener('click', () => removeFile('video'));
    document.getElementById('remove-thumbnail').addEventListener('click', () => removeFile('thumbnail'));

    document.querySelector('.cancel-btn').addEventListener('click', () => {
        if (confirm('确定要取消上传吗？已填写的内容将会丢失。')) {
            window.location.href = 'index.html';
        }
    });

    // 拖拽事件处理
    [videoDropArea, thumbnailDropArea].forEach(area => {
        area.addEventListener('dragover', (e) => {
            e.preventDefault();
            e.stopPropagation();
            area.style.borderColor = '#1a73e8';
            area.style.backgroundColor = '#f8f9fa';
        });

        area.addEventListener('dragleave', (e) => {
            e.preventDefault();
            e.stopPropagation();
            area.style.borderColor = '#ddd';
            area.style.backgroundColor = 'transparent';
        });
    });

    videoDropArea.addEventListener('drop', (e) => handleDrop(e, 'video'));
    thumbnailDropArea.addEventListener('drop', (e) => handleDrop(e, 'thumbnail'));
});