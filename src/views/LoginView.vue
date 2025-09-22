<template>
  <div class="login-container">
    <!-- 背景遮罩 -->
    <div class="background-overlay"></div>
    
    <!-- 主容器 -->
    <div class="login-content">
      <!-- Logo和标题 -->
      <div class="text-center mb-8">
        <div class="logo-container">
          <div class="logo-icon">🌳</div>
        </div>
        <h1 class="login-title">抱抱树洞</h1>
        <p class="login-subtitle">一位永远在线的朋友</p>

<!--        开发环境调试信息-->
<!--        <div v-if="isDev" class="dev-info">-->
<!--          <p class="dev-text">-->
<!--            <strong>开发模式:</strong>-->
<!--            {{ isLogin ? '登录' : '注册' }} 接口:-->
<!--            <code class="dev-code">{{ isLogin ? '/auth/login' : '/auth/register' }}</code>-->
<!--          </p>-->
<!--        </div>-->
      </div>

      <!-- 登录注册卡片 -->
      <div class="login-card">
        <!-- 切换按钮 -->
        <div class="tab-container">
          <button
            @click="isLogin = true"
            :class="[
              'tab-button',
              isLogin ? 'tab-active' : 'tab-inactive'
            ]"
          >
            登录
          </button>
          <button
            @click="isLogin = false"
            :class="[
              'tab-button',
              !isLogin ? 'tab-active' : 'tab-inactive'
            ]"
          >
            注册
          </button>
        </div>

        <!-- 表单 -->
        <el-form
          ref="formRef"
          :model="form"
          :rules="rules"
          @submit.prevent="handleSubmit"
          label-position="top"
          class="login-form"
        >
          <!-- 昵称/邮箱 -->
          <el-form-item
            :label="isLogin ? '邮箱' : '昵称'"
            :prop="isLogin ? 'loginField' : 'username'"
            class="form-item"
          >
            <el-input
              v-if="isLogin"
              v-model="form.loginField"
              placeholder="请输入邮箱"
              type="email"
              class="custom-input"
            />
            <el-input
              v-else
              v-model="form.username"
              placeholder="请输入昵称"
              class="custom-input"
            />
          </el-form-item>

          <!-- 邮箱（仅注册时显示） -->
          <el-form-item
            v-if="!isLogin"
            label="邮箱"
            prop="email"
            class="form-item"
          >
            <el-input
              v-model="form.email"
              placeholder="请输入邮箱"
              class="custom-input"
            />
          </el-form-item>

          <!-- 密码 -->
          <el-form-item
            label="密码"
            prop="password"
            class="form-item"
          >
            <el-input
              v-model="form.password"
              type="password"
              placeholder="请输入密码"
              show-password
              class="custom-input"
            />
          </el-form-item>

          <!-- 确认密码（仅注册时显示） -->
          <el-form-item
            v-if="!isLogin"
            label="确认密码"
            prop="confirmPassword"
            class="form-item"
          >
            <el-input
              v-model="form.confirmPassword"
              type="password"
              placeholder="请再次输入密码"
              show-password
              class="custom-input"
            />
          </el-form-item>

          <!-- 记住我（仅登录时显示） -->
          <div v-if="isLogin" class="remember-container">
            <el-checkbox v-model="form.rememberMe" class="custom-checkbox">
              记住我
            </el-checkbox>
            <button type="button" class="forgot-password">
              忘记密码？
            </button>
          </div>

          <!-- 提交按钮 -->
          <el-button
            type="primary"
            :loading="loading"
            @click="handleSubmit"
            class="submit-button"
          >
            {{ isLogin ? '登录' : '注册' }}
          </el-button>
        </el-form>

        <!-- 底部提示 -->
        <div class="bottom-hint">
          {{ isLogin ? '还没有账号？' : '已有账号？' }}
          <button
            @click="isLogin = !isLogin"
            class="switch-button"
          >
            {{ isLogin ? '立即注册' : '立即登录' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { loginAPI, registerAPI, saveAuth } from '../utils/api.js'

const router = useRouter()

// 状态管理
const isLogin = ref(true)
const loading = ref(false)
const formRef = ref(null)
const isDev = ref(import.meta.env.DEV)

// 表单数据
const form = reactive({
  // 登录字段
  loginField: '', // 可以是邮箱或用户名
  // 注册字段
  username: '',
  email: '',
  password: '',
  confirmPassword: '',
  rememberMe: false
})

// 表单验证规则
const rules = reactive({
  loginField: [
    { required: true, message: '请输入邮箱', trigger: 'blur' },
    { type: 'email', message: '请输入正确的邮箱格式', trigger: 'blur' }
  ],
  username: [
    { required: true, message: '请输入昵称', trigger: 'blur' },
    { min: 2, max: 20, message: '昵称长度在 2 到 20 个字符', trigger: 'blur' },
    { pattern: /^[a-zA-Z0-9_\u4e00-\u9fa5]+$/, message: '昵称只能包含字母、数字、下划线和中文', trigger: 'blur' }
  ],
  email: [
    { required: true, message: '请输入邮箱', trigger: 'blur' },
    { type: 'email', message: '请输入正确的邮箱格式', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, max: 20, message: '密码长度在 6 到 20 个字符', trigger: 'blur' },
    { pattern: /^(?=.*[a-zA-Z])(?=.*\d)/, message: '密码必须包含字母和数字', trigger: 'blur' }
  ],
  confirmPassword: [
    { required: true, message: '请确认密码', trigger: 'blur' },
    {
      validator: (rule, value, callback) => {
        if (value !== form.password) {
          callback(new Error('两次输入的密码不一致'))
        } else {
          callback()
        }
      },
      trigger: 'blur'
    }
  ]
})

// 处理表单提交
const handleSubmit = async () => {
  if (!formRef.value) return

  try {
    await formRef.value.validate()
    loading.value = true

    if (isLogin.value) {
      // 登录逻辑
      try {
        const result = await loginAPI(form.loginField, form.password)

        if (result.success) {
          // 登录成功，处理响应数据
          const { token, userId } = result.data

          // 保存登录信息
          saveAuth(token, userId, { email: form.loginField })
          ElMessage.success('登录成功！')

          // 跳转到聊天页面
          router.push('/chat')
        } else {
          // 登录失败
          ElMessage.error(result.error || '登录失败')
        }

      } catch (networkError) {
        console.error('网络请求失败:', networkError)
        ElMessage.error('网络连接失败，请检查网络设置')
      }

    } else {
      // 注册逻辑
      try {
        const result = await registerAPI(form.username, form.email, form.password)

        if (result.success) {
          // 注册成功
          ElMessage.success('注册成功！请登录')

          // 注册成功后切换到登录模式，并预填邮箱
          isLogin.value = true
          form.loginField = form.email // 预填邮箱到登录字段
          form.username = ''
          form.email = ''
          form.password = ''
          form.confirmPassword = ''
        } else {
          // 注册失败
          ElMessage.error(result.error || '注册失败')
        }

      } catch (networkError) {
        console.error('网络请求失败:', networkError)
        ElMessage.error('网络连接失败，请检查网络设置')
      }
    }

  } catch (error) {
    console.error('表单验证失败:', error)
    ElMessage.error('请检查输入信息')
  } finally {
    loading.value = false
  }
}

// 重置表单
const resetForm = () => {
  if (formRef.value) {
    formRef.value.resetFields()
  }
  Object.assign(form, {
    loginField: '',
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    rememberMe: false
  })
}
</script>

<style scoped>
/* 登录页面容器 */
.login-container {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1rem;
  position: relative;
  background-image: url('/background.jpg');
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
}

/* 背景遮罩 */
.background-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.3);
  backdrop-filter: blur(2px);
}

/* 登录内容容器 */
.login-content {
  width: 100%;
  max-width: 420px;
  position: relative;
  z-index: 10;
  animation: fadeInUp 0.6s ease-out;
}

/* Logo容器 */
.logo-container {
  margin-bottom: 1.5rem;
  display: flex;
  justify-content: center;
}

.logo-icon {
  font-size: 3rem;
  color: #667eea;
  filter: drop-shadow(0 4px 8px rgba(0, 0, 0, 0.1));
}

/* 标题样式 */
.login-title {
  font-size: 2.25rem;
  font-weight: 700;
  color: white;
  margin-bottom: 0.5rem;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
  letter-spacing: 0.05em;
}

.login-subtitle {
  color: rgba(255, 255, 255, 0.9);
  font-size: 1.1rem;
  margin-bottom: 2rem;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.2);
}

/* 开发信息样式 */
.dev-info {
  margin-top: 1rem;
  padding: 0.75rem;
  background: rgba(255, 193, 7, 0.1);
  border: 1px solid rgba(255, 193, 7, 0.3);
  border-radius: 0.5rem;
  backdrop-filter: blur(10px);
}

.dev-text {
  color: #fbbf24;
  font-size: 0.875rem;
  margin: 0;
}

.dev-code {
  background: rgba(255, 193, 7, 0.2);
  padding: 0.25rem 0.5rem;
  border-radius: 0.25rem;
  font-family: 'Courier New', monospace;
}

/* 登录卡片 */
.login-card {
  background: rgba(255, 255, 255, 0.95);
  border-radius: 1rem;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.1);
  padding: 2rem;
  border: 1px solid rgba(255, 255, 255, 0.2);
  backdrop-filter: blur(20px);
  transition: transform 0.3s ease, box-shadow 0.3s ease;
}

.login-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 25px 50px rgba(0, 0, 0, 0.15);
}

/* 标签页容器 */
.tab-container {
  display: flex;
  border-bottom: 2px solid #e5e7eb;
  margin-bottom: 1.5rem;
  background: rgba(249, 250, 251, 0.5);
  border-radius: 0.5rem;
  padding: 0.25rem;
}

/* 标签按钮 */
.tab-button {
  flex: 1;
  padding: 0.75rem 1rem;
  font-size: 0.875rem;
  font-weight: 500;
  border: none;
  background: transparent;
  border-radius: 0.375rem;
  transition: all 0.3s ease;
  cursor: pointer;
  position: relative;
  overflow: hidden;
}

.tab-button::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: #667eea;
  opacity: 0;
  transition: opacity 0.3s ease;
  z-index: -1;
}

.tab-active {
  color: white;
  background: #667eea;
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
}

.tab-inactive {
  color: #6b7280;
}

.tab-inactive:hover {
  color: #374151;
  background: rgba(255, 255, 255, 0.8);
}

/* 表单样式 */
.login-form {
  margin-bottom: 1rem;
}

.form-item {
  margin-bottom: 1.25rem;
}

.form-item :deep(.el-form-item__label) {
  color: #374151;
  font-weight: 500;
  font-size: 0.875rem;
  margin-bottom: 0.5rem;
}

/* 自定义输入框 */
.custom-input :deep(.el-input__wrapper) {
  background: rgba(255, 255, 255, 0.8);
  border: 1px solid rgba(209, 213, 219, 0.5);
  border-radius: 0.5rem;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
  transition: all 0.3s ease;
}

.custom-input :deep(.el-input__wrapper:hover) {
  border-color: #667eea;
  box-shadow: 0 4px 8px rgba(102, 126, 234, 0.1);
}

.custom-input :deep(.el-input__wrapper.is-focus) {
  border-color: #667eea;
  box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
}

.custom-input :deep(.el-input__inner) {
  color: #374151;
  font-size: 0.875rem;
}

.custom-input :deep(.el-input__inner::placeholder) {
  color: #9ca3af;
}

/* 记住我容器 */
.remember-container {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 1.5rem;
}

.custom-checkbox :deep(.el-checkbox__label) {
  color: #6b7280;
  font-size: 0.875rem;
}

.forgot-password {
  color: #667eea;
  font-size: 0.875rem;
  background: none;
  border: none;
  cursor: pointer;
  transition: color 0.3s ease;
}

.forgot-password:hover {
  color: #5a67d8;
  text-decoration: underline;
}

/* 提交按钮 */
.submit-button {
  width: 100%;
  height: 2.75rem;
  background: #667eea;
  border: none;
  border-radius: 0.5rem;
  color: white;
  font-weight: 600;
  font-size: 0.875rem;
  transition: all 0.3s ease;
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
}

.submit-button:hover {
  transform: translateY(-1px);
  background: #5a67d8;
  box-shadow: 0 6px 16px rgba(102, 126, 234, 0.5);
}

.submit-button:active {
  transform: translateY(0);
}

/* 底部提示 */
.bottom-hint {
  text-align: center;
  margin-top: 1.5rem;
  color: #6b7280;
  font-size: 0.875rem;
}

.switch-button {
  color: #667eea;
  background: none;
  border: none;
  cursor: pointer;
  font-weight: 500;
  margin-left: 0.25rem;
  transition: color 0.3s ease;
}

.switch-button:hover {
  color: #5a67d8;
  text-decoration: underline;
}

/* 动画效果 */
@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* 响应式设计 */
@media (max-width: 640px) {
  .login-content {
    max-width: 100%;
    margin: 0 1rem;
  }
  
  .login-card {
    padding: 1.5rem;
  }
  
  .login-title {
    font-size: 1.875rem;
  }
  
  .logo-icon {
    font-size: 2.5rem;
  }
}

/* 深色模式支持 */
@media (prefers-color-scheme: dark) {
  .login-card {
    background: rgba(31, 41, 55, 0.95);
    border-color: rgba(75, 85, 99, 0.3);
  }
  
  .form-item :deep(.el-form-item__label) {
    color: #e5e7eb;
  }
  
  .custom-input :deep(.el-input__wrapper) {
    background: rgba(55, 65, 81, 0.8);
    border-color: rgba(75, 85, 99, 0.5);
  }
  
  .custom-input :deep(.el-input__inner) {
    color: #e5e7eb;
  }
  
  .custom-checkbox :deep(.el-checkbox__label) {
    color: #d1d5db;
  }
  
  .bottom-hint {
    color: #d1d5db;
  }
}
</style>
