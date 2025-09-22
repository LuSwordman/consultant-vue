<template>
  <div class="flex h-screen">
    <!-- 移动端遮罩层 -->
    <div
      v-if="sidebarOpen"
      @click="toggleSidebar"
      class="sidebar-overlay md:hidden"
    ></div>

    <!-- 左侧导航栏 -->
    <aside :class="['sidebar', sidebarOpen ? 'sidebar-open' : 'sidebar-closed']">
      <div class="sidebar-header">
        <h3 class="text-lg font-bold text-gray-800 mb-4 sidebar-title">Hug树洞</h3>
        <button
          @click="toggleSidebar"
          class="sidebar-toggle md:hidden"
        >
          <i :class="sidebarOpen ? 'fas fa-times' : 'fas fa-bars'"></i>
        </button>
      </div>

      <!-- 角色选择区域 -->
      <div class="nav-section">
        <h4 class="nav-section-title">角色选择</h4>
        <div class="nav-list">
          <div
            v-for="role in roles"
            :key="role.id"
            @click="selectRole(role)"
            :class="['nav-item', currentRole.id === role.id ? 'nav-item-active' : '']"
          >
            <div class="nav-item-icon" :class="{ 'has-image': role.icon.startsWith('/'), 'has-icon': !role.icon.startsWith('/') }">
              <img v-if="role.icon.startsWith('/')" :src="role.icon" :alt="role.name" class="nav-avatar-image">
              <i v-else :class="role.icon"></i>
            </div>
            <div class="nav-item-content">
              <div class="nav-item-title">{{ role.name }}</div>
              <div class="nav-item-desc">{{ role.description }}</div>
            </div>
          </div>
        </div>
      </div>

      <!-- 历史对话区域 -->
      <div class="nav-section">
        <div class="nav-section-header">
          <h4 class="nav-section-title">历史对话</h4>
          <button @click="loadHistoryList" class="nav-refresh-btn" title="刷新历史记录">
          </button>
        </div>

        <div class="nav-list">
          <div v-if="loadingHistory" class="nav-loading">
            <i class="fas fa-spinner fa-spin"></i>
            <span>加载中...</span>
          </div>

          <div v-else-if="historyList.length === 0" class="nav-empty">
            <i class="fas fa-comments"></i>
            <span>暂无历史记录</span>
          </div>

          <div
            v-else
            v-for="conversation in historyList"
            :key="conversation.memoryId"
            @click="loadHistoryConversation(conversation)"
            class="nav-item nav-history-item"
          >
            <div class="nav-item-icon">
              <i class="fas fa-comment"></i>
            </div>
            <div class="nav-item-content">
              <div class="nav-item-title">{{ conversation.message || '未命名对话' }}</div>
              <div class="nav-item-desc">
                <span class="role-badge" :class="getRoleBadgeClass(conversation.sessionRole)">
                  {{ getRoleName(conversation.sessionRole) }}
                </span>
                <span class="time-info">{{ formatTimeShort(conversation.createdAt) }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </aside>

    <!-- 主内容区域 -->
    <div class="flex flex-col flex-1 main-content">
      <!-- 顶部导航栏 -->
      <header class="bg-transparent shadow-sm py-3 px-4 md:px-4 flex items-center justify-between header-transparent w-full max-w-full mobile-header">
        <div class="flex items-center flex-1 min-w-0">
          <button
            @click="toggleSidebar"
            class="sidebar-toggle-btn md:hidden mr-3"
          >
            <i class="fas fa-bars"></i>
          </button>
          <div class="flex items-center">
            <div class="current-role-avatar mr-3" :class="{ 'has-image': currentRole.icon.startsWith('/'), 'has-icon': !currentRole.icon.startsWith('/') }">
              <img v-if="currentRole.icon.startsWith('/')" :src="currentRole.icon" :alt="currentRole.name" class="current-avatar-image">
              <i v-else :class="currentRole.icon"></i>
            </div>
            <div>
              <div class="text-lg md:text-xl font-bold text-blue-600 mobile-title">
                {{ currentRole.name }}
              </div>
              <div class="text-sm text-gray-600 hidden md:block">
                {{ currentRole.greeting }}
              </div>
            </div>
          </div>
        </div>
      <div class="flex items-center space-x-2 md:space-x-3 flex-shrink-0 relative">
        <button
          @click="startNewConversation"
          class="p-2 md:p-3 rounded-lg bg-green-500 hover:bg-green-600 text-white touch-target"
          style="min-width: 44px"
        >
          <i class="fas fa-plus text-sm md:text-base"></i>
        </button>
        <button
            @click="logout"
            class="p-2 md:p-3 rounded-lg bg-white text-gray-800 border border-gray-300 hover:bg-gray-100 transition"
            style="min-width: 44px"
            title="退出登录"
        >
          退出
        </button>
      </div>
    </header>

    <!-- 聊天内容区域 -->
    <main class="flex-1 overflow-y-auto p-4 md:p-4 space-y-4 md:space-y-6 w-full max-w-full mobile-chat chat-background" ref="chatContainer">
      <div v-for="(message, index) in messages" :key="index" class="max-w-3xl mx-auto">
        <div :class="['flex', message.role === 'user' ? 'justify-end' : 'justify-start']">
          <div :class="['flex items-start space-x-2 md:space-x-3', message.role === 'user' ? 'flex-row-reverse space-x-reverse' : '']">
            <div class="w-8 h-8 md:w-12 md:h-12 rounded-full flex items-center justify-center overflow-hidden flex-shrink-0"
                 :class="{
                   'bg-green-100 text-green-600': message.role === 'user',
                   'bg-gradient-to-br from-blue-500 to-indigo-600 text-white': message.role === 'assistant' && !currentRole.icon.startsWith('/'),
                   'bg-transparent': message.role === 'assistant' && currentRole.icon.startsWith('/')
                 }">
              <img v-if="message.role === 'assistant' && currentRole.icon.startsWith('/')" :src="currentRole.icon" :alt="currentRole.name" class="chat-avatar-image">
              <i v-else-if="message.role === 'assistant' && !currentRole.icon.startsWith('/')" :class="currentRole.icon" class="text-xs md:text-sm"></i>
              <i v-else :class="[message.role === 'user' ? 'fas fa-user' : 'fas fa-robot', 'text-xs md:text-sm']"></i>
            </div>
            <div :class="[
              'p-3 rounded-lg bubble-shadow message-animate mobile-message',
              message.role === 'user'
                ? 'bg-blue-500 text-white max-w-xs md:max-w-lg'
                : 'bg-white shadow border border-gray-100 max-w-xs md:max-w-lg'
            ]">
              <div v-if="message.role === 'assistant' && message.isLoading" class="flex space-x-2">
                <div class="w-2 h-2 rounded-full bg-gray-300 animate-pulse"></div>
                <div class="w-2 h-2 rounded-full bg-gray-300 animate-pulse delay-100"></div>
                <div class="w-2 h-2 rounded-full bg-gray-300 animate-pulse delay-200"></div>
              </div>
              <div v-else class="whitespace-pre-wrap">
                <span v-for="(char, charIndex) in message.content" :key="charIndex"
                      :class="{'opacity-0': charIndex >= message.visibleChars, 'fade-in': charIndex < message.visibleChars}">
                  {{ char }}
                </span>
                <span v-if="message.isStreaming" class="typing-cursor"></span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>

    <!-- 输入框区域 -->
    <footer class="border-t p-3 md:p-4 footer-shadow bg-white border-gray-200 mobile-footer">
      <div class="max-w-xl mx-auto relative w-full">
        <div class="flex items-end space-x-2 md:space-x-3">
          <textarea
            v-model="userInput"
            @keydown.enter.exact.prevent="sendMessage"
            @keydown.ctrl.enter.exact.prevent="sendMessage"
            @keydown.esc.exact="stopResponse"
            placeholder="倾听..."
            class="flex-1 border rounded-lg py-3 px-3 md:px-4 focus:outline-none focus:ring-2 transition-all duration-150 resize-none border-gray-300 focus:ring-blue-500 focus:border-transparent mobile-input"
            rows="1"
            ref="textarea"
            @input="adjustTextareaHeight"
          ></textarea>
          <button
            @click="isLoading ? stopResponse() : sendMessage()"
            :disabled="!userInput.trim() && !isLoading"
            :class="['p-3 rounded-lg button-press transition-transform duration-100 touch-target flex-shrink-0',
              isLoading
                ? 'bg-red-500 hover:bg-red-600 text-white'
                : 'bg-blue-500 hover:bg-blue-600 text-white',
              'disabled:opacity-50 disabled:cursor-not-allowed']"
          >
            <i
                :class="[isLoading ? 'fas fa-hourglass-half' : 'fas fa-paper-plane', 'text-sm md:text-base']"
            ></i>
          </button>
        </div>
      </div>
    </footer>
    </div>


  </div>
</template>

<script setup>
// import @fortawesome/fontawesome-free/css/all.css
import { ref, nextTick, onMounted, onUnmounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { isAuthenticated, clearAuth, chatAPI, authenticatedFetch, getUserId, getToken } from '../utils/api.js'

// API基础地址
const API_BASE_URL = 'http://121.43.34.245:8080'

const router = useRouter()

const messages = ref([])
const userInput = ref('')
const isLoading = ref(false)
const chatContainer = ref(null)
const textarea = ref(null)
const sidebarOpen = ref(false)
const historyList = ref([])
const loadingHistory = ref(false)

const memoryId = ref(Date.now().toString())
let controller = null
let typingInterval = null

// 角色数据
const roles = ref([
  {
    id: "emotional_analyst",
    name: "心灵伴侣",
    description: "非临床情绪陪伴，专注倾听职场、人际及生活困扰，用温和视角帮你理清情绪（非心理咨询，严重心理问题请及时就医）",
    icon: "/avatar.jpg",
    greeting: "你好呀，我在这里听你说——无论是积压已久的烦恼，还是难以表达的情绪，都可以慢慢讲～",
    welcomeMessage: "不用急着“解决问题”，先试着把感受说出来。我会认真倾听你的职场压力、关系矛盾，或那些说不清的低落，陪你慢慢理清当下的心情。需要提醒的是，如果有持续失眠或情绪崩溃等情况，请一定寻求专业医生帮助 🌿"
  },
  {
    id: "fortune_teller",
    name: "指引者",
    description: "融合塔罗、易经、星座与数秘等多元占卜体系，结合现代心理学视角，帮助你多角度理清内心困惑与人生选择（非绝对预测，仅提供思考启发）",
    icon: "/zanpu.png",
    greeting: "你好～如果你在迷茫或纠结中，欢迎告诉我具体场景，我们一起从多种古今智慧符号中寻找新的视角和灵感",
    welcomeMessage: "这里不谈“注定的命运”，而是关注“当下的可能”。我将运用塔罗牌的象征画面、易经卦象、星座能量及数秘密码，结合心理学引导，帮助你发现内心隐藏的想法与顾虑，启发多维度的思考。最终决策，始终在你手中 ✨（注：结果仅具象征意义，不代表必然事实）"
  }
])


const currentRole = ref(roles.value[0]) // 默认选择情感分析师

// 检查登录状态
const checkAuth = () => {
  if (!isAuthenticated()) {
    router.push('/login')
    return false
  }
  return true
}

// 退出登录
const logout = async () => {
  try {
    await ElMessageBox.confirm('确定要退出登录吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })

    clearAuth()
    ElMessage.success('已退出登录')
    router.push('/login')
  } catch {
    // 用户取消
  }
}

// 切换侧边栏
const toggleSidebar = () => {
  sidebarOpen.value = !sidebarOpen.value
}

// 选择角色
const selectRole = (role) => {
  if (currentRole.value.id === role.id) return

  currentRole.value = role
  sidebarOpen.value = false // 移动端选择后关闭侧边栏

  // 开始新对话并显示新角色的欢迎消息
  startNewConversationWithRole()

  ElMessage.success(`已切换到${role.name}`)
}

// 使用指定角色开始新对话
const startNewConversationWithRole = () => {
  messages.value = []
  memoryId.value = Date.now().toString()

  messages.value.push({
    role: 'assistant',
    content: currentRole.value.welcomeMessage,
    isLoading: false,
    visibleChars: 0,
    isStreaming: false
  })

  messages.value[0].visibleChars = messages.value[0].content.length
  scrollToBottom()

  nextTick(() => {
    textarea.value.focus()
  })
}

// 加载历史对话列表
const loadHistoryList = async () => {
  loadingHistory.value = true
  try {
    const userId = getUserId()
    if (!userId) {
      throw new Error('用户未登录')
    }

    const token = getToken()
    const headers = {
      'Content-Type': 'application/json',
      'Accept': 'application/json'
    }
    
    if (token) {
      headers['Authorization'] = `Bearer ${token}`
    }

    const response = await fetch(`${API_BASE_URL}/chat/history?userId=${userId}`, {
      method: 'GET',
      headers,
      mode: 'cors'
    })

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }

    const data = await response.json()
    // 适配新的响应格式：memoryId、content、sessionRole字段
    historyList.value = data.map(session => ({
      id: session.memoryId,
      memoryId: session.memoryId,
      title: session.content,
      preview: session.content,
      createdAt: parseInt(session.memoryId), // memoryId是时间戳
      message: session.content,
      sessionRole: session.sessionRole // 保存会话角色信息
    })) || []
  } catch (error) {
    console.error('加载历史记录失败:', error)
    ElMessage.error('加载历史记录失败: ' + error.message)
    historyList.value = []
  } finally {
    loadingHistory.value = false
  }
}

// 加载历史对话内容
const loadHistoryConversation = async (conversation) => {
  try {
    ElMessage.info('正在加载历史对话记录...')

    const userId = getUserId()
    if (!userId) {
      throw new Error('用户未登录')
    }

    const token = getToken()
    const headers = {
      'Content-Type': 'application/json',
      'Accept': 'application/json'
    }
    
    if (token) {
      headers['Authorization'] = `Bearer ${token}`
    }

    // 调用新的获取聊天记录接口
    const response = await fetch(
      `${API_BASE_URL}/chat/getHistoryByMemoryAndUserId?memoryId=${conversation.memoryId}&userId=${userId}`,
      {
        method: 'GET',
        headers,
        mode: 'cors'
      }
    )

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }

    const chatHistory = await response.json()

    // 清空当前消息
    messages.value = []

    // 设置记忆ID为历史对话的memoryId
    memoryId.value = conversation.memoryId

    // 根据历史会话的角色类型自动切换角色
    if (conversation.sessionRole) {
      const targetRole = roles.value.find(role => {
        // 根据session_role映射到角色ID
        // 假设session_role: 1 = 情感分析师, 2 = 占卜师
        if (conversation.sessionRole == 1 && role.id === 'emotional_analyst') {
          return true
        }
        if (conversation.sessionRole == 2 && role.id === 'fortune_teller') {
          return true
        }
        return false
      })
      
      if (targetRole && targetRole.id !== currentRole.value.id) {
        currentRole.value = targetRole
        ElMessage.success(`已切换到${targetRole.name}角色`)
      }
    }

    // 加载历史消息，适配新的响应格式
    if (chatHistory && chatHistory.length > 0) {
      messages.value = chatHistory.map(msg => ({
        role: msg.type === 'USER' ? 'user' : 'assistant', // USER显示在右边，AI显示在左边
        content: msg.content, // 使用content字段
        isLoading: false,
        visibleChars: msg.content.length,
        isStreaming: false
      }))
    } else {
      // 如果没有历史记录，显示提示消息
      messages.value.push({
        role: 'assistant',
        content: `已切换到历史会话。这是您之前的对话："${conversation.message}"`,
        isLoading: false,
        visibleChars: 0,
        isStreaming: false
      })
      messages.value[0].visibleChars = messages.value[0].content.length
    }

    // 滚动到底部
    scrollToBottom()

    ElMessage.success('历史对话记录加载成功')
  } catch (error) {
    console.error('加载历史对话记录失败:', error)
    ElMessage.error('加载历史对话记录失败: ' + error.message)

    // 发生错误时的降级处理
    messages.value = []
    memoryId.value = conversation.memoryId
    messages.value.push({
      role: 'assistant',
      content: `已切换到历史会话，但无法加载历史记录。这是您之前的对话："${conversation.message}"`,
      isLoading: false,
      visibleChars: 0,
      isStreaming: false
    })
    messages.value[0].visibleChars = messages.value[0].content.length
    scrollToBottom()
  }
}

// 格式化时间
const formatTime = (timestamp) => {
  if (!timestamp) return '未知时间'

  const date = new Date(timestamp)
  const now = new Date()
  const diff = now - date

  // 小于1分钟
  if (diff < 60000) {
    return '刚刚'
  }

  // 小于1小时
  if (diff < 3600000) {
    return `${Math.floor(diff / 60000)}分钟前`
  }

  // 小于1天
  if (diff < 86400000) {
    return `${Math.floor(diff / 3600000)}小时前`
  }

  // 小于7天
  if (diff < 604800000) {
    return `${Math.floor(diff / 86400000)}天前`
  }

  // 超过7天显示具体日期
  return date.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

// 简短时间格式化（用于下拉面板）
const formatTimeShort = (timestamp) => {
  if (!timestamp) return ''

  const date = new Date(timestamp)
  const now = new Date()
  const diff = now - date

  // 小于1小时
  if (diff < 3600000) {
    return `${Math.floor(diff / 60000)}分钟前`
  }

  // 小于1天
  if (diff < 86400000) {
    return `${Math.floor(diff / 3600000)}小时前`
  }

  // 小于7天
  if (diff < 604800000) {
    return `${Math.floor(diff / 86400000)}天前`
  }

  // 超过7天显示月日
  return date.toLocaleDateString('zh-CN', {
    month: 'short',
    day: 'numeric'
  })
}

// 获取角色徽章类
const getRoleBadgeClass = (sessionRole) => {
  if (sessionRole === 1) {
    return 'bg-green-100 text-green-800'
  } else if (sessionRole === 2) {
    return 'bg-purple-100 text-purple-800'
  }
  return 'bg-gray-100 text-gray-800'
}

// 获取角色名称
const getRoleName = (sessionRole) => {
  if (sessionRole === 1) {
    return '心灵伴侣'
  } else if (sessionRole === 2) {
    return '指引者'
  }
  return '未知角色'
}

// 调整文本区域高度
const adjustTextareaHeight = () => {
  const textareaEl = textarea.value
  textareaEl.style.height = 'auto'
  textareaEl.style.height = `${Math.min(textareaEl.scrollHeight, 200)}px`
}

// 滚动到底部
const scrollToBottom = () => {
  nextTick(() => {
    if (chatContainer.value) {
      chatContainer.value.scrollTop = chatContainer.value.scrollHeight
    }
  })
}

// 新建会话
const startNewConversation = () => {
  startNewConversationWithRole()
}

// 模拟逐字打印效果
const startTypingEffect = (messageIndex) => {
  const message = messages.value[messageIndex]
  if (!message || message.visibleChars >= message.content.length) {
    clearInterval(typingInterval)
    typingInterval = null
    messages.value[messageIndex].isStreaming = false
    return
  }
  messages.value[messageIndex].visibleChars++
  scrollToBottom()
}

// 发送消息
const sendMessage = async () => {
  if (!userInput.value.trim() || isLoading.value) return

  if (controller) {
    controller.abort()
  }
  controller = new AbortController()

  const userMessage = {
    role: 'user',
    content: userInput.value.trim(),
    isLoading: false,
    visibleChars: userInput.value.trim().length,
    isStreaming: false
  }

  messages.value.push(userMessage)

  const assistantMessage = {
    role: 'assistant',
    content: '',
    isLoading: true,
    visibleChars: 0,
    isStreaming: true
  }

  messages.value.push(assistantMessage)

  userInput.value = ''
  adjustTextareaHeight()
  scrollToBottom()
  isLoading.value = true

  try {
    const userId = getUserId()
    if (!userId) {
      throw new Error('用户未登录')
    }

    // 根据角色类型调用不同的API
    const response = await chatAPI(
      userMessage.content, 
      memoryId.value,
      userId, 
      controller.signal,
      currentRole.value.id
    )

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }

    const reader = response.body.getReader()
    const decoder = new TextDecoder('utf-8')
    let buffer = ''
    let messageIndex = messages.value.length - 1

    if (typingInterval) {
      clearInterval(typingInterval)
      typingInterval = null
    }

    while (true) {
      const { done, value } = await reader.read()
      if (done) break

      const chunk = decoder.decode(value, { stream: true })
      buffer += chunk

      messages.value[messageIndex].content = buffer
      messages.value[messageIndex].isLoading = false

      if (!typingInterval) {
        typingInterval = setInterval(() => {
          startTypingEffect(messageIndex)
        }, 20)
      }

      scrollToBottom()
    }
  } catch (error) {
    if (error.name === 'AbortError') {
      console.log('请求被用户中止')
    } else {
      console.error('请求出错:', error)
      const lastMessage = messages.value[messages.value.length - 1]
      lastMessage.content = '抱歉，请求过程中出现错误: ' + error.message
      lastMessage.visibleChars = lastMessage.content.length
    }
  } finally {
    const lastMessage = messages.value[messages.value.length - 1]
    lastMessage.isLoading = false
    lastMessage.isStreaming = false

    if (lastMessage.visibleChars < lastMessage.content.length) {
      lastMessage.visibleChars = lastMessage.content.length
    }

    isLoading.value = false
    controller = null

    if (typingInterval) {
      clearInterval(typingInterval)
      typingInterval = null
    }

    scrollToBottom()
  }
}

// 停止响应
const stopResponse = () => {
  if (controller) {
    controller.abort()
    const lastMessage = messages.value[messages.value.length - 1]
    lastMessage.isLoading = false
    lastMessage.isStreaming = false

    if (lastMessage.visibleChars < lastMessage.content.length) {
      lastMessage.visibleChars = lastMessage.content.length
    }

    isLoading.value = false
    controller = null

    if (typingInterval) {
      clearInterval(typingInterval)
      typingInterval = null
    }
  }
}

// 键盘事件处理
const handleKeydown = (event) => {
  // 移除历史下拉面板相关的键盘事件处理
}

// 点击外部关闭下拉面板
const handleClickOutside = (event) => {
  // 移除历史下拉面板相关的点击外部关闭处理
}

// 初始化
onMounted(() => {
  // 检查登录状态
  if (!checkAuth()) return

  // 使用当前角色的欢迎消息初始化
  startNewConversationWithRole()

  // 自动加载历史记录
  loadHistoryList()

  // 添加事件监听
  document.addEventListener('keydown', handleKeydown)
  document.addEventListener('click', handleClickOutside)
})

// 移除事件监听
onUnmounted(() => {
  document.removeEventListener('keydown', handleKeydown)
  document.removeEventListener('click', handleClickOutside)
})

// 监听消息变化自动滚动
watch(messages, scrollToBottom, { deep: true })
</script>

<style scoped>
body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  background-color: #f5f5f5;
  -webkit-overflow-scrolling: touch;
}

/* 侧边栏样式 */
.sidebar {
  width: 280px;
  background: linear-gradient(to bottom, #f8fafc 0%, #f1f5f9 100%);
  color: #374151;
  padding: 1.5rem;
  overflow-y: auto;
  transition: all 0.3s ease;
  position: relative;
  z-index: 10;
  border-right: 1px solid #e2e8f0;
  box-shadow: 2px 0 12px rgba(0, 0, 0, 0.08);
}

.sidebar-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
  padding-bottom: 1rem;
  border-bottom: 2px solid #e2e8f0;
}

.sidebar-title {
  color: #1e293b !important;
  font-size: 1.25rem;
  font-weight: 700;
  letter-spacing: -0.025em;
}

.sidebar-toggle {
  background: rgba(59, 130, 246, 0.1);
  border: none;
  color: #3b82f6;
  padding: 0.5rem;
  border-radius: 0.5rem;
  cursor: pointer;
  transition: all 0.2s;
}

.sidebar-toggle:hover {
  background: rgba(59, 130, 246, 0.2);
  color: #2563eb;
  transform: scale(1.05);
}

.nav-section {
  margin-bottom: 2rem;
}

.nav-section-title {
  font-size: 0.875rem;
  font-weight: 600;
  color: #475569;
  margin-bottom: 1rem;
  padding: 0.5rem 0.75rem;
  background: rgba(255, 255, 255, 0.7);
  border-radius: 0.5rem;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
}

.nav-list {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.nav-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 1.75rem;
  border-radius: 1.5rem;
  cursor: pointer;
  transition: all 0.3s ease;
  background: rgba(255, 255, 255, 0.6);
  border: 1px solid rgba(226, 232, 240, 0.8);
  backdrop-filter: blur(10px);
  text-align: center;
}

.nav-item:hover {
  background: rgba(255, 255, 255, 0.9);
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(59, 130, 246, 0.15);
  border-color: #93c5fd;
}

.nav-item-active {
  background: linear-gradient(135deg, #dbeafe 0%, #bfdbfe 100%) !important;
  border-color: #3b82f6;
  box-shadow: 0 8px 25px rgba(59, 130, 246, 0.25);
  transform: translateY(-1px);
}

.nav-item-icon {
  width: 6rem;
  height: 6rem;
  border-radius: 50%;
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 1.5rem;
  font-size: 2.25rem;
  transition: all 0.3s ease;
  overflow: hidden;
  flex-shrink: 0;
}

/* Font Awesome图标的样式 */
.nav-item-icon.has-icon {
  background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%);
  box-shadow: 0 4px 12px rgba(59, 130, 246, 0.4);
}

/* 图片类型的角色图标样式 */
.nav-item-icon.has-image {
  background: transparent;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  border: none;
  padding: 0;
}

/* 导航栏头像图片样式 */
.nav-avatar-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 50%;
  object-position: center;
}

/* 当前角色头像图片样式 */
.current-avatar-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 50%;
  object-position: center;
}

/* 聊天消息中的头像图片样式 */
.chat-avatar-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 50%;
  object-position: center;
}

.nav-item:hover .nav-item-icon.has-icon {
  transform: scale(1.1);
  box-shadow: 0 6px 20px rgba(59, 130, 246, 0.5);
}

.nav-item:hover .nav-item-icon.has-image {
  transform: scale(1.1);
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.2);
  border-color: rgba(255, 255, 255, 1);
}

.nav-item-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-end;
  width: 100%;
}

.nav-item-title {
  font-weight: 600;
  font-size: 1.25rem;
  margin-bottom: 0.5rem;
  color: #1e293b;
  line-height: 1.3;
}

.nav-item-desc {
  font-size: 1rem;
  color: #64748b;
  line-height: 1.4;
  display: -webkit-box;
  -webkit-line-clamp: 4;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.nav-section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}

.nav-refresh-btn {
  background: linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%);
  border: 1px solid #bae6fd;
  color: #0369a1;
  padding: 0.375rem;
  border-radius: 0.375rem;
  cursor: pointer;
  transition: all 0.2s;
  box-shadow: 0 2px 4px rgba(3, 105, 161, 0.1);
}

.nav-refresh-btn:hover {
  background: linear-gradient(135deg, #e0f2fe 0%, #bae6fd 100%);
  transform: rotate(180deg) scale(1.1);
  box-shadow: 0 4px 8px rgba(3, 105, 161, 0.2);
}

.nav-loading {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1.5rem;
  color: #64748b;
  background: rgba(255, 255, 255, 0.5);
  border-radius: 0.75rem;
  border: 1px dashed #cbd5e1;
}

.nav-loading i {
  margin-right: 0.5rem;
  color: #3b82f6;
}

.nav-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 1.5rem;
  color: #94a3b8;
  background: rgba(255, 255, 255, 0.5);
  border-radius: 0.75rem;
  border: 1px dashed #cbd5e1;
}

.nav-empty i {
  font-size: 1.75rem;
  margin-bottom: 0.75rem;
  color: #cbd5e1;
}

.nav-empty span {
  font-size: 0.875rem;
  font-weight: 500;
}

.nav-history-item {
  display: flex;
  align-items: flex-start;
  padding: 0.75rem 0.875rem;
  border-radius: 0.5rem;
  cursor: pointer;
  transition: all 0.2s ease;
  margin-bottom: 0.25rem;
  background: rgba(255, 255, 255, 0.4);
  border: 1px solid rgba(226, 232, 240, 0.6);
  backdrop-filter: blur(5px);
}

.nav-history-item:hover {
  background: rgba(255, 255, 255, 0.8);
  border-color: #3b82f6;
  transform: translateX(4px);
  box-shadow: 0 4px 12px rgba(59, 130, 246, 0.15);
}

.nav-history-item:active {
  transform: translateX(2px);
  box-shadow: 0 2px 6px rgba(59, 130, 246, 0.1);
}

.nav-history-item .nav-item-icon {
  width: 2.25rem;
  height: 2.25rem;
  background: linear-gradient(135deg, #f1f5f9 0%, #e2e8f0 100%);
  color: #64748b;
  box-shadow: 0 2px 6px rgba(100, 116, 139, 0.2);
  font-size: 0.875rem;
}

.nav-history-item:hover .nav-item-icon {
  background: linear-gradient(135deg, #dbeafe 0%, #bfdbfe 100%);
  color: #3b82f6;
  transform: scale(1.05);
  box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3);
}

.nav-history-item .nav-item-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  min-width: 0;
}

.nav-history-item .nav-item-title {
  font-weight: 500;
  font-size: 0.875rem;
  color: #374151;
  margin-bottom: 0.125rem;
  text-align: left;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.nav-history-item .nav-item-desc {
  font-size: 0.75rem;
  color: #94a3b8;
  text-align: right;
  font-weight: 500;
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.role-badge {
  display: inline-block;
  padding: 0.125rem 0.375rem;
  border-radius: 0.25rem;
  font-size: 0.625rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.025em;
}

.time-info {
  font-size: 0.625rem;
  color: #94a3b8;
  font-weight: 400;
}


/* 移动端适配 */
@media (max-width: 768px) {
  .sidebar {
    position: fixed;
    top: 0;
    left: 0;
    height: 100vh;
    z-index: 1000;
    transform: translateX(-100%);
    width: 280px;
    background: linear-gradient(to bottom, #f8fafc 0%, #f1f5f9 100%);
  }

  .sidebar-open {
    transform: translateX(0);
  }

  .sidebar-closed {
    transform: translateX(-100%);
  }

  .main-content {
    width: 100%;
  }

  .mobile-header {
    padding: 0.75rem 1rem;
  }

  .mobile-title {
    font-size: 1rem;
    line-height: 1.2;
  }

  .mobile-chat {
    padding: 1rem 0.75rem;
  }

  .mobile-message {
    max-width: 85%;
  }

  .mobile-footer {
    padding: 0.75rem;
  }

  .mobile-input {
    font-size: 16px;
  }

  .chat-background::before {
    width: 120px;
    height: 120px;
    opacity: 0.2;
  }

  .header-transparent {
    background-color: rgba(255, 255, 255, 0.9);
  }

  .current-role-avatar {
    width: 2rem;
    height: 2rem;
    font-size: 0.875rem;
  }

  .nav-section {
    margin-bottom: 1.5rem;
  }

  .nav-section-title {
    font-size: 0.8rem;
    margin-bottom: 0.75rem;
    padding: 0.375rem 0.625rem;
  }

  .nav-item {
    padding: 1.5rem;
    flex-direction: column;
    align-items: center;
    text-align: center;
  }

  .nav-item-icon {
    width: 4.5rem;
    height: 4.5rem;
    font-size: 2rem;
    margin-bottom: 1.25rem;
  }

  .nav-item-title {
    font-size: 1.125rem;
  }

  .nav-item-desc {
    font-size: 0.9rem;
    display: -webkit-box;
    -webkit-line-clamp: 3;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }

  .nav-history-item {
    padding: 0.625rem 0.75rem;
  }

  .nav-history-item .nav-item-icon {
    width: 2rem;
    height: 2rem;
    font-size: 0.8rem;
    margin-right: 0.625rem;
  }

  .nav-history-item .nav-item-title {
    font-size: 0.8rem;
  }

  .nav-history-item .nav-item-desc {
    font-size: 0.7rem;
  }

  .role-badge {
    font-size: 0.5rem;
    padding: 0.1rem 0.25rem;
  }

  .time-info {
    font-size: 0.5rem;
  }

  .nav-loading, .nav-empty {
    padding: 1rem;
  }

  .nav-refresh-btn {
    padding: 0.3rem;
  }
}

/* 桌面端侧边栏 */
@media (min-width: 769px) {
  .sidebar-open,
  .sidebar-closed {
    transform: translateX(0);
  }

  .sidebar-toggle-btn {
    display: none;
  }
}

.touch-target {
  min-height: 44px;
  min-width: 44px;
}

::-webkit-scrollbar {
  width: 6px;
}

::-webkit-scrollbar-track {
  background: #f1f1f1;
}

::-webkit-scrollbar-thumb {
  background: #c1c1c1;
  border-radius: 3px;
}

::-webkit-scrollbar-thumb:hover {
  background: #a8a8a8;
}

.fade-in {
  animation: fadeIn 0.1s ease-in;
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

.typing-cursor {
  display: inline-block;
  width: 2px;
  height: 1em;
  background-color: #333;
  animation: blink 1s infinite;
  margin-left: 2px;
}

@keyframes blink {
  0%, 50% { opacity: 1; }
  51%, 100% { opacity: 0; }
}

.button-press:active {
  transform: scale(0.95);
}

.message-animate {
  animation: slideIn 0.3s ease-out;
}

@keyframes slideIn {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.bubble-shadow {
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.header-shadow {
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.footer-shadow {
  box-shadow: 0 -1px 3px rgba(0, 0, 0, 0.1);
}

.chat-background {
  position: relative;
}

.chat-background::before {
  content: '';
  position: fixed;
  bottom: 0;
  right: 0;
  width: 50%;
  height: 150%;
  background-image: url('/preview.png');
  background-repeat: no-repeat;
  background-position: bottom right;
  background-size: contain;
  opacity: 0.6;
  pointer-events: none;
  z-index: 0;
}

.chat-background > * {
  position: relative;
  z-index: 1;
}

.header-transparent {
  background-color: rgba(255, 255, 255, 0.8);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.logout-button {
  transition: all 0.2s ease;
  position: relative;
  overflow: hidden;
}

.logout-button:hover {
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(239, 68, 68, 0.4);
}

.logout-button:active {
  transform: translateY(0);
}

.logout-button i {
  transition: transform 0.2s ease;
}

.logout-button:hover i {
  transform: rotate(90deg);
}

/* 主内容区域 */
.main-content {
  min-width: 0;
}

/* 顶部导航栏中的角色显示 */
.current-role-avatar {
  width: 2.5rem;
  height: 2.5rem;
  border-radius: 50%;
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1rem;
  overflow: hidden;
}

.current-role-avatar.has-icon {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.current-role-avatar.has-image {
  background: transparent;
  border: 2px solid rgba(255, 255, 255, 0.8);
}

.sidebar-toggle-btn {
  background: rgba(102, 126, 234, 0.1);
  border: none;
  color: #667eea;
  padding: 0.5rem;
  border-radius: 0.5rem;
  cursor: pointer;
  transition: all 0.2s;
}

.sidebar-toggle-btn:hover {
  background: rgba(102, 126, 234, 0.2);
}

/* 移动端遮罩层 */
.sidebar-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  background: rgba(0, 0, 0, 0.5);
  z-index: 999;
}

</style>
