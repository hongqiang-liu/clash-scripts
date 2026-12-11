// Clash Verge 全局扩展脚本，对所有订阅生效=========================

// -------------------------------------------------------------
// 1. 自定义规则组
// customGroup(组名, 节点名正则, 域名数组, 可选参数)
//   组名         ：新建的 url-test 组名（若订阅里已有同名组则复用）
//   节点名正则   ：从当前订阅节点名里筛选成员，如 /日本|JP/
//   域名数组     ：纯域名会生成 DOMAIN-SUFFIX 规则；含逗号的字符串按原始规则使用，如 "DOMAIN,foo.com"
//   可选参数     ：{ type, url, interval, tolerance, lazy }
// 注意：每个域名请写成数组里的独立元素，例如:["google.com", "openai.com"],不要写成 ["google.com,openai.com"]
function customGroup(group, pattern, domains, options) {
  return {
    group: group,
    pattern: pattern,
    domains: domains || [],
    options: options || {},
  };
}

// -------------------------------------------------------------
// 2. 内部实现
function safeTest(name, pattern) {
  if (pattern instanceof RegExp) {
    // 重置 lastIndex，避免带 g/y 标志的正则在多次调用间漏匹配
    pattern.lastIndex = 0;
    const hit = pattern.test(name);
    pattern.lastIndex = 0;
    return hit;
  }
  return String(name).indexOf(String(pattern)) !== -1;
}

function toRule(domain, group) {
  const text = String(domain).trim();
  // 已经包含逗号的视为完整规则，原样保留
  if (text.indexOf(",") !== -1) return text;
  return "DOMAIN-SUFFIX," + text + "," + group;
}

function applyCustomGroups(config, customGroups) {
  const proxies = config.proxies || [];
  const groups = config["proxy-groups"] || (config["proxy-groups"] = []);
  const rules = [];

  for (const def of customGroups) {
    const names = proxies
      .map((p) => p && p.name)
      .filter((name) => name && safeTest(name, def.pattern));

    // 该订阅没有匹配的节点：跳过，避免生成空组导致配置报错
    if (names.length === 0) continue;

    const opts = def.options || {};

    // 订阅里已有同名组就直接复用
    if (!groups.some((g) => g && g.name === def.group)) {
      groups.unshift({
        name: def.group,
        type: opts.type || "url-test",
        proxies: names,
        url: opts.url || "https://www.gstatic.com/generate_204",
        interval: opts.interval || 300,
        tolerance: opts.tolerance != null ? opts.tolerance : 50,
        lazy: opts.lazy != null ? opts.lazy : true,
      });
    }

    for (const domain of def.domains) {
      rules.push(toRule(domain, def.group));
    }
  }

  return rules;
}

// -------------------------------------------------------------
// 3. 自定义规则 直连规则 和 规则组
const DIRECT_RULES = [
  "DOMAIN-KEYWORD,feishu,DIRECT",
  "DOMAIN-SUFFIX,dingtalk.com,DIRECT",
  "DOMAIN-SUFFIX,dingtalkapps.com,DIRECT",
  "DOMAIN-SUFFIX,linkdoc.com,DIRECT",
  "DOMAIN-SUFFIX,youdao.com,DIRECT",
  "DOMAIN-SUFFIX,bing.com,DIRECT",
];
const CUSTOM_GROUPS = [
  // 日本：InfiniCLOUD 服务器在日本
  customGroup("🇯🇵 日本自动", /日本|JP/i, ["infini-cloud.net"]),

  // 美国（示例：取消注释即可启用）
  customGroup("🇺🇸 美国自动", /美国|US/i, ["google.com"]),

  // 新加坡（示例）
  // customGroup("🇸🇬 新加坡自动", /新加坡|SG/i, ["example.com"]),
];

// ------------------------------------------------------------
// 4. 入口
function main(config, profileName) {
  const customRules = applyCustomGroups(config, CUSTOM_GROUPS);
  config.rules = [...customRules, ...DIRECT_RULES, ...(config.rules || [])];
  return config;
}
