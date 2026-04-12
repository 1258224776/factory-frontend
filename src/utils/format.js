/**
 * 格式化日期时间字符串，将 ISO 格式的 'T' 替换为空格
 * @param {string|null} val - 原始时间字符串
 * @returns {string}
 */
export function formatDateTime(val) {
  if (!val) return '-'
  return String(val).replace('T', ' ').slice(0, 19)
}
