# API接口更新总结

## 更新概述

根据最新的API接口文档，已更新前端代码以适配新的接口规范。主要变化包括：

1. **情感咨询聊天接口**：从 `/chat` 改为 `/emotion/chat`
2. **新增占卜聊天接口**：`/divination/chat`
3. **历史会话接口**：响应格式更新，字段名规范化
4. **聊天记录接口**：响应格式更新，使用新的消息类型标识
5. **聊天位置规范**：AI消息显示在左边，用户消息显示在右边

## 主要更改

### 1. API工具函数更新 (`src/utils/api.js`)

#### 新增接口
- `emotionChatAPI()`: 情感咨询聊天接口
- `divinationChatAPI()`: 占卜聊天接口
- 更新 `chatAPI()`: 根据角色类型自动选择对应的API

#### 接口参数变化
- 情感咨询：`/emotion/chat?memoryId={memoryId}&userId={userId}&message={message}`
- 占卜咨询：`/divination/chat?memoryId={memoryId}&userId={userId}&message={message}` (统一参数格式)

### 2. 聊天界面更新 (`src/views/ChatView.vue`)

#### 角色切换功能
- 根据当前选择的角色自动调用对应的API接口
- 情感分析师 (`emotional_analyst`) → `/emotion/chat`
- 占卜师 (`fortune_teller`) → `/divination/chat`

#### 历史记录功能增强
- 自动根据历史会话的角色类型切换当前角色
- 在历史记录中显示角色类型徽章
- 支持 `sessionRole` 字段映射：
  - `1` = 情感分析师 (心灵伴侣)
  - `2` = 占卜师 (指引者)

#### 聊天位置规范
- **AI消息（assistant）**：显示在**左边**（`justify-start`）
- **用户消息（user）**：显示在**右边**（`justify-end`）
- 确保与后端数据格式一致：`type: "AI"` → 左边，`type: "USER"` → 右边

#### UI改进
- 历史记录项显示角色类型徽章
- 响应式设计，支持移动端显示
- 角色徽章颜色区分：
  - 心灵伴侣：绿色徽章
  - 指引者：紫色徽章

### 3. 接口响应格式适配

#### 历史会话接口 (`/chat/history`)
```json
[
  {
    "memoryId": "memory_001",
    "content": "会话内容摘要",
    "sessionRole": 1
  }
]
```

#### 聊天记录接口 (`/chat/getHistoryByMemoryAndUserId`)
```json
[
  {
    "memoryId": "memory_001",
    "content": "用户: 你好，我想咨询情感问题",
    "type": "USER"
  },
  {
    "memoryId": "memory_001",
    "content": "AI助手: 您好！我很乐意帮助您解决情感问题，请详细描述一下您的情况。",
    "type": "AI"
  }
]
```

### 4. 字段映射更新

#### 历史会话接口字段变化
| 旧字段名 | 新字段名 | 说明 |
|----------|----------|------|
| `text` | `content` | 会话内容摘要 |
| `session_role` | `sessionRole` | 会话角色标识 |

#### 聊天记录接口字段变化
| 旧字段名 | 新字段名 | 说明 |
|----------|----------|------|
| `text` | `content` | 聊天内容 |
| `type` 值 | 新值 | 消息类型标识 |
| - | `USER` | 用户输入（显示在右边） |
| - | `AI` | AI回复（显示在左边） |

### 5. 聊天位置逻辑

#### 前端布局逻辑
```vue
<div :class="['flex', message.role === 'user' ? 'justify-end' : 'justify-start']">
  <!-- user: justify-end (右边) -->
  <!-- assistant: justify-start (左边) -->
</div>
```

#### 后端数据映射
```javascript
role: msg.type === 'USER' ? 'user' : 'assistant'
// USER → user → 右边显示
// AI → assistant → 左边显示
```

## 兼容性说明

1. **向后兼容**：新的API接口保持了与现有功能的兼容性
2. **角色映射**：自动处理角色类型与API接口的映射关系
3. **错误处理**：保持了原有的错误处理机制
4. **用户体验**：无缝的角色切换和历史记录加载
5. **字段统一**：所有接口使用统一的字段命名规范
6. **位置一致**：前端显示位置与后端数据类型完全对应

## 测试建议

1. **角色切换测试**：验证不同角色调用对应的API接口
2. **历史记录测试**：验证历史会话的角色类型显示和自动切换
3. **流式响应测试**：验证两个新接口的流式响应功能
4. **错误处理测试**：验证网络错误和API错误的处理
5. **字段映射测试**：验证新字段名的正确解析和显示
6. **位置验证测试**：验证AI消息在左边，用户消息在右边的显示效果

## 注意事项

1. 占卜接口现在也使用 `memoryId` 参数，与情感咨询接口保持一致的参数格式
2. 情感咨询接口需要 `memoryId` 参数来维护会话上下文
3. 历史记录中的 `sessionRole` 字段用于标识会话类型，便于角色自动切换
4. 所有接口都支持JWT认证，通过 `Authorization` 头部传递token
5. 新的字段命名更加规范和直观，便于前端开发和维护
6. 聊天位置严格按照规范：AI在左，用户在右，确保与后端数据格式完全一致 