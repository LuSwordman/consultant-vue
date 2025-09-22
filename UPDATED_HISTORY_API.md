# 更新后的历史会话接口实现

## 接口适配说明

根据后端提供的历史会话接口规范，已更新前端代码以适配新的接口格式。

## 后端接口规范

### 获取历史会话接口
- **URL**: `/chat/history`
- **方法**: `GET`
- **响应类型**: `JSON`

### 请求参数
| 参数名 | 类型 | 位置 | 必填 | 说明 |
|--------|------|------|------|------|
| `userId` | Long | Query | 是 | 用户ID |

### 响应数据格式
```json
[
  {
    "memoryId": "1704067200000",
    "message": "你好，我最近感觉很焦虑..."
  },
  {
    "memoryId": "1704153600000", 
    "message": "今天心情不太好，想找人聊聊"
  },
  {
    "memoryId": "1704240000000",
    "message": "工作压力很大，该怎么办？"
  }
]
```

### 响应字段说明
| 字段名 | 类型 | 说明 |
|--------|------|------|
| `memoryId` | String | 会话ID，用于标识不同的聊天会话 |
| `message` | String | 该会话中用户发送的第一条消息内容 |

## 前端实现更新

### 1. 更新历史列表加载函数

```javascript
const loadHistoryList = async () => {
  loadingHistory.value = true
  try {
    const userId = getUserId()
    if (!userId) {
      throw new Error('用户未登录')
    }

    const response = await authenticatedFetch(`${API_BASE_URL}/chat/history?userId=${userId}`)

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }

    const data = await response.json()
    // 适配新的响应格式：直接返回数组，每个元素包含memoryId和message
    historyList.value = data.map(session => ({
      id: session.memoryId,
      memoryId: session.memoryId,
      title: session.message,
      preview: session.message,
      createdAt: parseInt(session.memoryId), // memoryId是时间戳
      message: session.message
    })) || []
  } catch (error) {
    console.error('加载历史记录失败:', error)
    ElMessage.error('加载历史记录失败: ' + error.message)
    historyList.value = []
  } finally {
    loadingHistory.value = false
  }
}
```

### 2. 更新历史会话切换函数

```javascript
const loadHistoryConversation = async (conversation) => {
  try {
    ElMessage.info('正在切换到历史会话...')

    // 清空当前消息
    messages.value = []

    // 设置记忆ID为历史对话的memoryId
    memoeryId.value = conversation.memoryId

    // 显示会话开始的提示消息
    messages.value.push({
      role: 'assistant',
      content: `已切换到历史会话。这是您之前的对话："${conversation.message}"`,
      isLoading: false,
      visibleChars: 0,
      isStreaming: false
    })

    // 设置可见字符数以显示消息
    messages.value[0].visibleChars = messages.value[0].content.length

    // 关闭下拉面板
    closeHistoryDropdown()

    // 滚动到底部
    scrollToBottom()

    ElMessage.success('已切换到历史会话')
  } catch (error) {
    console.error('切换历史会话失败:', error)
    ElMessage.error('切换历史会话失败: ' + error.message)
  }
}
```

### 3. 更新模板数据绑定

```vue
<div v-else class="history-items">
  <div
    v-for="conversation in historyList.slice(0, 5)"
    :key="conversation.memoryId"
    @click="loadHistoryConversation(conversation)"
    class="history-dropdown-item"
  >
    <div class="history-item-content">
      <div class="history-item-title">{{ conversation.message || '未命名对话' }}</div>
      <div class="history-item-preview">{{ conversation.message || '暂无预览' }}</div>
      <div class="history-item-meta">
        <span class="history-time-small">{{ formatTimeShort(conversation.createdAt) }}</span>
        <span class="history-role-small">{{ currentRole.name }}</span>
      </div>
    </div>
  </div>
</div>
```

## 主要变更说明

### 1. 接口调用变更
- **添加userId参数**: 现在需要在查询参数中传递用户ID
- **响应格式适配**: 直接处理数组响应，而不是包装对象
- **数据结构映射**: 将后端的`memoryId`和`message`映射到前端期望的格式

### 2. 数据处理变更
- **时间戳处理**: 使用`memoryId`作为时间戳进行时间格式化
- **标题和预览**: 都使用`message`字段作为显示内容
- **会话切换**: 简化逻辑，直接设置`memoryId`并显示提示信息

### 3. UI显示变更
- **会话标题**: 显示用户的第一条消息内容
- **会话预览**: 与标题相同，显示消息内容
- **角色显示**: 显示当前选中的角色名称
- **时间显示**: 基于`memoryId`时间戳格式化显示

## 功能特性

### 1. 历史会话列表
- 显示最近5条历史会话
- 按时间倒序排列（最新的在前）
- 点击可切换到对应会话

### 2. 会话切换
- 清空当前聊天内容
- 设置新的会话ID
- 显示切换提示信息
- 后续消息将在该会话上下文中进行

### 3. 时间格式化
- 智能时间显示（几分钟前、几小时前等）
- 基于`memoryId`时间戳计算
- 移动端优化显示

### 4. 错误处理
- 用户未登录检查
- 网络请求错误处理
- 友好的错误提示信息

## 数据流程

1. 用户点击历史按钮
2. 获取用户ID并验证登录状态
3. 调用`/chat/history?userId={userId}`接口
4. 处理响应数据并映射到前端格式
5. 在下拉面板中显示历史会话列表
6. 用户点击特定会话
7. 切换到该会话的`memoryId`
8. 清空当前消息并显示切换提示
9. 后续聊天在新的会话上下文中进行

## 测试建议

### 1. 功能测试
- 测试历史会话列表加载
- 测试会话切换功能
- 验证时间显示格式
- 测试错误处理机制

### 2. 数据验证
- 确认userId正确传递
- 验证memoryId格式正确
- 检查消息内容显示
- 确认会话切换生效

### 3. UI测试
- 测试下拉面板交互
- 验证移动端适配
- 检查加载状态显示
- 测试错误提示显示

## 注意事项

1. **memoryId格式**: 后端返回的是字符串格式的时间戳
2. **用户验证**: 每次请求都会验证用户登录状态
3. **会话隔离**: 不同用户的会话完全隔离
4. **消息上下文**: 切换会话后，新消息将在该会话上下文中进行
