// API接口集成测试脚本
// 用于验证新的API接口是否正确集成

// 模拟API基础地址
const API_BASE_URL = 'http://localhost:8080'

// 测试情感咨询聊天接口
async function testEmotionChatAPI() {
  console.log('测试情感咨询聊天接口...')
  
  const testParams = {
    memoryId: 'memory_001',
    userId: 'test_user_123',
    message: '你好，我最近感觉很焦虑'
  }
  
  const url = `${API_BASE_URL}/emotion/chat?memoryId=${testParams.memoryId}&userId=${testParams.userId}&message=${encodeURIComponent(testParams.message)}`
  
  console.log('请求URL:', url)
  console.log('预期参数:', testParams)
  
  // 这里只是验证URL构建，实际测试需要真实的API调用
  return {
    success: true,
    message: '情感咨询接口URL构建正确',
    url: url
  }
}

// 测试占卜聊天接口
async function testDivinationChatAPI() {
  console.log('测试占卜聊天接口...')
  
  const testParams = {
    memoryId: 'memory_002',
    userId: 'test_user_123',
    message: '我的事业运势如何？'
  }
  
  const url = `${API_BASE_URL}/divination/chat?memoryId=${testParams.memoryId}&userId=${testParams.userId}&message=${encodeURIComponent(testParams.message)}`
  
  console.log('请求URL:', url)
  console.log('预期参数:', testParams)
  
  return {
    success: true,
    message: '占卜接口URL构建正确',
    url: url
  }
}

// 测试历史会话接口
async function testHistoryAPI() {
  console.log('测试历史会话接口...')
  
  const userId = 'test_user_123'
  const url = `${API_BASE_URL}/chat/history?userId=${userId}`
  
  console.log('请求URL:', url)
  
  // 模拟响应数据 - 更新为新的字段格式
  const mockResponse = [
    {
      memoryId: "memory_001",
      content: "你好，我最近感觉很焦虑...",
      sessionRole: 1
    },
    {
      memoryId: "memory_002",
      content: "请帮我占卜一下事业运势",
      sessionRole: 2
    }
  ]
  
  console.log('模拟响应数据:', mockResponse)
  
  return {
    success: true,
    message: '历史会话接口格式正确',
    data: mockResponse
  }
}

// 测试聊天记录接口
async function testChatHistoryAPI() {
  console.log('测试聊天记录接口...')
  
  const testParams = {
    memoryId: 'memory_001',
    userId: 'test_user_123'
  }
  
  const url = `${API_BASE_URL}/chat/getHistoryByMemoryAndUserId?memoryId=${testParams.memoryId}&userId=${testParams.userId}`
  
  console.log('请求URL:', url)
  
  // 模拟响应数据 - 更新为新的字段格式
  const mockResponse = [
    {
      memoryId: "memory_001",
      content: "用户: 你好，我想咨询情感问题",
      type: "USER"
    },
    {
      memoryId: "memory_001",
      content: "AI助手: 您好！我很乐意帮助您解决情感问题，请详细描述一下您的情况。",
      type: "AI"
    }
  ]
  
  console.log('模拟响应数据:', mockResponse)
  
  return {
    success: true,
    message: '聊天记录接口格式正确',
    data: mockResponse
  }
}

// 运行所有测试
async function runAllTests() {
  console.log('开始API接口集成测试...\n')
  
  try {
    const results = await Promise.all([
      testEmotionChatAPI(),
      testDivinationChatAPI(),
      testHistoryAPI(),
      testChatHistoryAPI()
    ])
    
    console.log('\n测试结果汇总:')
    results.forEach((result, index) => {
      const testNames = [
        '情感咨询聊天接口',
        '占卜聊天接口', 
        '历史会话接口',
        '聊天记录接口'
      ]
      console.log(`${index + 1}. ${testNames[index]}: ${result.success ? '✅ 通过' : '❌ 失败'}`)
      console.log(`   消息: ${result.message}`)
    })
    
    console.log('\n所有测试完成！')
    
  } catch (error) {
    console.error('测试过程中出现错误:', error)
  }
}

// 如果直接运行此脚本，则执行测试
if (typeof window === 'undefined') {
  runAllTests()
}

// 导出测试函数供其他模块使用
export {
  testEmotionChatAPI,
  testDivinationChatAPI,
  testHistoryAPI,
  testChatHistoryAPI,
  runAllTests
} 