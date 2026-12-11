# Clash Verge 全局扩展脚本说明
记录自定义的clash规则脚本

## 添加自定义规则

```js
customGroup(组名, 节点名正则, 域名数组, 可选参数)
```

例如：让`infini-cloud.net`走日本节点，让 `google.com`、`openai.com` 走美国节点

```js
const CUSTOM_GROUPS = [
  customGroup("🇯🇵 日本自动", /日本|JP/i, ["infini-cloud.net"]),
  customGroup("🇺🇸 美国自动", /美国|US/i, ["google.com", "openai.com"]),
];
```


## 参数说明

| 参数 | 必填 | 说明 |
|---|---|---|
| `组名` | 是 | 新建的策略组名称。若订阅里已有同名组，则**复用已有组**，不重复创建 |
| `节点名正则` | 是 | 用节点名筛选成员，如 `/日本\|JP/i`。也可以传普通字符串（按子串匹配），根据你实际订阅规则中的节点名称确定 |
| `域名数组` | 是 | 纯域名 → 生成 `DOMAIN-SUFFIX,域名,组名`，自动覆盖子域名；<br>含逗号的字符串 → 当作完整规则原样使用，如 `"DOMAIN,foo.com"` |
| `可选参数` | 否 | `{ type, url, interval, tolerance, lazy }` |

### 可选参数默认值

| 键 | 默认值 | 说明 |
|---|---|---|
| `type` | `url-test` | 自动测速选最快；也可设 `select` 手动选、`fallback` 故障转移 |
| `url` | `https://www.gstatic.com/generate_204` | 测速地址，需返回 204 |
| `interval` | `300` | 复测间隔（秒） |
| `tolerance` | `50` | 新节点快 50ms 以上才切换，防止抖动 |
| `lazy` | `true` | 不使用时不做测速；想立即测速可设 `false` |

示例：手动选择的组

```js
customGroup("🇺🇸 美国手动", /美国|US\b/i, ["google.com"], { type: "select" })
```