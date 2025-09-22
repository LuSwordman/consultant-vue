// API 工具函数

// API基础地址
const API_BASE_URL = 'http://121.43.34.245:8080'

// 获取token
export const getToken = () => {
  return localStorage.getItem('token')
}

// 获取用户ID
export const getUserId = () => {
  return localStorage.getItem('userId')
}

// 获取用户信息
export const getUserInfo = () => {
  const userInfo = localStorage.getItem('userInfo')
  return userInfo ? JSON.parse(userInfo) : null
}

// 检查是否已登录
export const isAuthenticated = () => {
  const token = getToken()
  const isLoggedIn = localStorage.getItem('isLoggedIn')
  return !!(token && isLoggedIn)
}

// 清除登录信息
export const clearAuth = () => {
  localStorage.removeItem('token')
  localStorage.removeItem('userId')
  localStorage.removeItem('isLoggedIn')
  localStorage.removeItem('userInfo')
}

// 保存登录信息
export const saveAuth = (token, userId, additionalUserInfo = {}) => {
  localStorage.setItem('token', token)
  localStorage.setItem('userId', userId.toString())
  localStorage.setItem('isLoggedIn', 'true')
  localStorage.setItem('userInfo', JSON.stringify({
    userId: userId,
    ...additionalUserInfo,
    loginTime: new Date().toISOString()
  }))
}

// 创建带有认证头的fetch请求
export const authenticatedFetch = (url, options = {}) => {
  const token = getToken()
  
  const defaultHeaders = {
    'Content-Type': 'application/json',
    'Accept': 'application/json'
  }
  
  if (token) {
    defaultHeaders['Authorization'] = `Bearer ${token}`
  }
  
  // 确保请求包含正确的CORS设置
  const fetchOptions = {
    ...options,
    headers: {
      ...defaultHeaders,
      ...options.headers
    },
    mode: 'cors' // 明确指定CORS模式，但不包含credentials
  }
  
  return fetch(url, fetchOptions)
}

// 登录API
export const loginAPI = async (email, password) => {
  try {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify({ email, password }),
      mode: 'cors'
    })

    if (response.ok) {
      const data = await response.json()
      return { success: true, data }
    } else {
      const errorMessage = await response.text()
      return { success: false, error: errorMessage }
    }
  } catch (error) {
    console.error('登录请求失败:', error)
    return { success: false, error: '网络连接失败，请检查网络设置' }
  }
}

// 注册API
export const registerAPI = async (nickname, email, password) => {
  try {
    const response = await fetch(`${API_BASE_URL}/auth/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify({ nickname, email, password }),
      mode: 'cors'
    })

    if (response.ok) {
      return { success: true }
    } else {
      let errorMessage = '注册失败'

      // 根据状态码处理不同的错误
      if (response.status === 409) {
        errorMessage = '邮箱已被注册'
      } else if (response.status === 500) {
        errorMessage = '注册失败'
      } else {
        // 尝试获取服务器返回的错误信息
        try {
          errorMessage = await response.text()
        } catch (e) {
          // 如果无法获取错误信息，使用默认信息
        }
      }

      return { success: false, error: errorMessage }
    }
  } catch (error) {
    console.error('注册请求失败:', error)
    return { success: false, error: '网络连接失败，请检查网络设置' }
  }
}
// 情感咨询聊天API
export const emotionChatAPI = async (message, memoryId, userId, signal) => {
  try {
    const token = getToken()

    const headers = {
      'Accept': 'text/html;charset=UTF-8'
    }

    if (token) {
      headers['Authorization'] = `Bearer ${token}`
    }

    const response = await fetch(
        `${API_BASE_URL}/emotion/chat?memoryId=${memoryId}&userId=${userId}&message=${encodeURIComponent(message)}`,
        {
          method: 'GET',
          headers,
          signal,
          mode: 'cors'
        }
    )

    return response
  } catch (error) {
    console.error('情感咨询聊天API请求失败:', error)
    throw error
  }
}

// 占卜聊天API（与情感API格式统一）
export const divinationChatAPI = async (message, memoryId, userId, signal) => {
  try {
    const token = getToken()

    const headers = {
      'Accept': 'text/html;charset=UTF-8'
    }

    if (token) {
      headers['Authorization'] = `Bearer ${token}`
    }

    // 统一参数拼接逻辑，与情感API保持一致（包含memoryId参数）
    let url = `${API_BASE_URL}/divination/chat?memoryId=${memoryId}&userId=${userId}`
    // 处理message参数（若有值则拼接，保持与情感API的参数命名一致）
    if (message && message.trim()) {
      url += `&message=${encodeURIComponent(message.trim())}`
    }

    const response = await fetch(url, {
      method: 'GET',
      headers,
      signal,
      mode: 'cors'
    })

    return response
  } catch (error) {
    console.error('占卜聊天API请求失败:', error)
    throw error
  }
}

// 通用聊天API - 根据角色类型选择对应的API
export const chatAPI = async (message, memoryId, userId, signal, roleType = 'emotional_analyst') => {
  if (roleType === 'fortune_teller') {
    // 占卜角色使用占卜API
    return await divinationChatAPI(message, memoryId,userId, signal)
  } else {
    // 情感分析师使用情感咨询API
    return await emotionChatAPI(message, memoryId, userId, signal)
  }
}
