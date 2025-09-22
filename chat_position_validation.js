// 聊天位置验证脚本
// 验证AI消息在左边，用户消息在右边的逻辑

console.log('=== 聊天位置验证 ===\n')

// 模拟后端数据
const mockChatHistory = [
  {
    memoryId: "memory_001",
    content: "用户: 你好，我最近感觉很焦虑",
    type: "USER"
  },
  {
    memoryId: "memory_001", 
    content: "AI助手: 您好！我很乐意帮助您解决情感问题，请详细描述一下您的情况。",
    type: "AI"
  },
  {
    memoryId: "memory_001",
    content: "用户: 工作压力很大，经常失眠",
    type: "USER"
  },
  {
    memoryId: "memory_001",
    content: "AI助手: 我理解您的情况，工作压力确实会影响睡眠质量。让我们一起来分析一下...",
    type: "AI"
  }
]

// 前端映射逻辑
function mapMessageRole(backendType) {
  return backendType === 'USER' ? 'user' : 'assistant'
}

// 前端布局逻辑
function getMessagePosition(role) {
  return role === 'user' ? 'justify-end (右边)' : 'justify-start (左边)'
}

// 验证逻辑
console.log('后端数据类型 → 前端角色 → 显示位置:')
console.log('----------------------------------------')

mockChatHistory.forEach((msg, index) => {
  const frontendRole = mapMessageRole(msg.type)
  const position = getMessagePosition(frontendRole)
  
  console.log(`${index + 1}. ${msg.type} → ${frontendRole} → ${position}`)
  console.log(`   内容: ${msg.content.substring(0, 30)}...`)
  console.log('')
})

// 验证结果
console.log('=== 验证结果 ===')
const userMessages = mockChatHistory.filter(msg => msg.type === 'USER')
const aiMessages = mockChatHistory.filter(msg => msg.type === 'AI')

console.log(`✅ 用户消息数量: ${userMessages.length} (应显示在右边)`)
console.log(`✅ AI消息数量: ${aiMessages.length} (应显示在左边)`)

// 验证位置逻辑
const userPositions = userMessages.map(msg => getMessagePosition(mapMessageRole(msg.type)))
const aiPositions = aiMessages.map(msg => getMessagePosition(mapMessageRole(msg.type)))

console.log('\n用户消息位置:', userPositions)
console.log('AI消息位置:', aiPositions)

// 最终验证
const allUserRight = userPositions.every(pos => pos.includes('右边'))
const allAiLeft = aiPositions.every(pos => pos.includes('左边'))

console.log('\n=== 最终验证 ===')
console.log(`用户消息全部在右边: ${allUserRight ? '✅ 通过' : '❌ 失败'}`)
console.log(`AI消息全部在左边: ${allAiLeft ? '✅ 通过' : '❌ 失败'}`)

if (allUserRight && allAiLeft) {
  console.log('\n🎉 聊天位置逻辑验证通过！')
  console.log('   - AI消息显示在左边')
  console.log('   - 用户消息显示在右边')
} else {
  console.log('\n⚠️  聊天位置逻辑存在问题，请检查代码！')
}

// 导出验证函数供其他模块使用
export {
  mapMessageRole,
  getMessagePosition,
  mockChatHistory
} 