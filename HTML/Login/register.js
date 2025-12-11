document.addEventListener('DOMContentLoaded', function () {
    // 获取DOM元素
    const registerBtn = document.getElementById('register-btn');
    const usernameInput = document.getElementById('username');
    const passwordInput = document.getElementById('password');
    const confirmPasswordInput = document.getElementById('confirm-password');
    const notification = document.getElementById('notification');
    const notificationMessage = document.getElementById('notification-message');
    const closeNotification = document.querySelector('.close-notification');

    // 关闭通知
    closeNotification.addEventListener('click', function () {
        notification.classList.remove('success', 'error');
    });

    // 显示通知函数
    function showNotification(message, type) {
        notificationMessage.textContent = message;
        notification.classList.remove('success', 'error');
        notification.classList.add(type);

        // 5秒后自动关闭
        setTimeout(function () {
            notification.classList.remove('success', 'error');
        }, 5000);
    }

    // 表单验证函数
    function validateForm() {
        if (!usernameInput.value.trim()) {
            showNotification('请输入用户名', 'error');
            return false;
        }

        if (!passwordInput.value.trim()) {
            showNotification('请输入密码', 'error');
            return false;
        }

        if (!confirmPasswordInput.value.trim()) {
            showNotification('请确认密码', 'error');
            return false;
        }

        if (passwordInput.value !== confirmPasswordInput.value) {
            showNotification('两次输入的密码不一致', 'error');
            return false;
        }

        return true;
    }

    // 注册请求函数
    function sendRegisterRequest(registerData) {
        // 显示加载状态
        registerBtn.textContent = '注册中...';
        registerBtn.disabled = true;

        // 发送注册请求
        fetch('/Register', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(registerData)
        })
        .then(response => response.json())
        .then(data => handleRegisterResponse(data))
        .catch(error => {
            showNotification('注册请求失败，请稍后再试', 'error');
            resetRegisterButton();
        });
    }

    // 添加注册按钮点击事件
    registerBtn.addEventListener('click', function (e) {
        e.preventDefault();

        // 验证表单
        if (!validateForm()) return;

        // 准备注册数据
        const registerData = {
            username: usernameInput.value.trim(),
            password: passwordInput.value.trim(),
            type: "Register"
        };

        sendRegisterRequest(registerData);
    });

    // 处理注册响应
    function handleRegisterResponse(response) {
        console.log('Received response:', response);
        if (response.status === 'success') {
            showNotification('注册成功！即将跳转到登录页面...', 'success');
            setTimeout(function () {
                window.location.href = '/Login';
            }, 2000);
        } else {
            showNotification(response.error || '注册失败，请稍后重试', 'error');
        }

        resetRegisterButton();
    }

    // 重置注册按钮
    function resetRegisterButton() {
        registerBtn.textContent = '注册';
        registerBtn.disabled = false;
    }

    // 输入框动画效果
    const inputFields = document.querySelectorAll('.input-group input');

    inputFields.forEach(input => {
        input.addEventListener('focus', function () {
            this.parentElement.style.transform = 'translateY(-5px)';
            this.parentElement.style.transition = 'transform 0.3s ease';
        });

        input.addEventListener('blur', function () {
            this.parentElement.style.transform = 'translateY(0)';
        });
    });

    // 添加键盘事件，按Enter键注册
    document.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') {
            registerBtn.click();
        }
    });
});;