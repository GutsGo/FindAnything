export const pad2 = (n) => String(n).padStart(2, '0')

export const ymd = (d = new Date()) =>
  `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`

export const WEEK_CN = ['日', '一', '二', '三', '四', '五', '六']
export const WEEK_EN = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT']

/** ISO 周数：周四落在哪一年，这一周就算哪一年 */
export function isoWeek(date = new Date()) {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate())
  const day = (d.getDay() + 6) % 7
  d.setDate(d.getDate() - day + 3)
  const firstThu = new Date(d.getFullYear(), 0, 4)
  const shift = (firstThu.getDay() + 6) % 7
  firstThu.setDate(firstThu.getDate() - shift + 3)
  return 1 + Math.round((d - firstThu) / 604800000)
}

/** 本周一到周日，日期对象数组 */
export function weekDays(base = new Date()) {
  const d = new Date(base.getFullYear(), base.getMonth(), base.getDate())
  const shift = (d.getDay() + 6) % 7
  d.setDate(d.getDate() - shift)
  return Array.from({ length: 7 }, (_, i) => {
    const x = new Date(d)
    x.setDate(d.getDate() + i)
    return x
  })
}

/** 资讯条目上的时间：今天的给钟点，昨天给「昨天」，再往前给月日 */
export function relTime(ts, now = Date.now()) {
  if (!ts) return ''
  const d = new Date(ts)
  const today = ymd(new Date(now))
  const that = ymd(d)
  if (that === today) return `${pad2(d.getHours())}:${pad2(d.getMinutes())}`
  const y = new Date(now)
  y.setDate(y.getDate() - 1)
  if (that === ymd(y)) return '昨天'
  return `${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`
}

/** 距离今天几天：0 今天，正数未来，负数过去 */
export function dayDelta(dateStr, today = ymd()) {
  const a = new Date(`${dateStr}T00:00:00`)
  const b = new Date(`${today}T00:00:00`)
  return Math.round((a - b) / 86400000)
}
