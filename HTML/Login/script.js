document.addEventListener('DOMContentLoaded', function () {
    // 获取DOM元素
    const loginBtn = document.getElementById('login-btn');
    const usernameInput = document.getElementById('username');
    const passwordInput = document.getElementById('password');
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

        return true;
    }

    // 登录请求函数
    function sendLoginRequest(loginData) {
        // 显示加载状态
        loginBtn.textContent = '登录中...';
        loginBtn.disabled = true;

        // 发送真实的API请求
        fetch('/Login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(loginData)
        })
          .then(response => response.json())
          .then(data => handleLoginResponse(data))
          .catch(error => {
                showNotification('登录请求失败，请稍后再试', 'error');
                resetLoginButton();
            });
    }

    // 添加登录按钮点击事件
    loginBtn.addEventListener('click', function (e) {
        e.preventDefault();

        // 验证表单
        if (!validateForm()) return;

        // 准备登录数据
        const loginData = {
            username: usernameInput.value.trim(),
            password: passwordInput.value.trim(),
            type: "Login"
        };

        sendLoginRequest(loginData);
    });

    // 处理登录响应
    function handleLoginResponse(response) {
        console.log('Received response:', response);
        if (response.status === 'success') {
            showNotification(`登录成功！欢迎回来，${response.username}`, 'success');
            // 存储用户信息和密码到本地存储
            const userData = {
                username: response.username,
                password: passwordInput.value.trim(),
                type: "Login"
            };
            localStorage.setItem('user', JSON.stringify(userData));
            setTimeout(function () {
                window.location.href = '/Main';
                showNotification('即将跳转到首页...', 'success');
            }, 2000);
        } else {
            showNotification(response.error || '登录失败，请检查您的凭据', 'error');
        }

        resetLoginButton();
    }

    // 重置登录按钮
    function resetLoginButton() {
        loginBtn.textContent = '登录';
        loginBtn.disabled = false;
    }

    const inputFields = document.querySelectorAll('.input-group input, .input-group select');

    inputFields.forEach(input => {
        input.addEventListener('focus', function () {
            this.parentElement.style.transform = 'translateY(-5px)';
            this.parentElement.style.transition = 'transform 0.3s ease';
        });

        input.addEventListener('blur', function () {
            this.parentElement.style.transform = 'translateY(0)';
        });
    });

    // 添加键盘事件，按Enter键登录
    document.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') {
            loginBtn.click();
        }
    });


});