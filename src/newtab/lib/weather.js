import { computed, reactive, watch } from 'vue'
import { load, save } from './store'
import { WEEK_CN } from './time'

/**
 * 天气走 Open-Meteo：不要 key、允许跨域、能返回中文地名。
 *
 * 定位只在用户点「定位」时才要——新标签页每开一次就弹一次权限，
 * 是最快让人卸掉一个扩展的办法。默认给一个城市，坐标存本地。
 */

const KEY = 'weather.v1'
const TTL = 20 * 60 * 1000

/* WMO 天气代码 → 中文。只翻用得上的那些，剩下的原样给个「—」 */
const WMO = {
  0: '晴',
  1: '少云',
  2: '多云',
  3: '阴',
  45: '雾',
  48: '雾凇',
  51: '小毛雨',
  53: '毛毛雨',
  55: '大毛雨',
  56: '冻毛雨',
  57: '冻毛雨',
  61: '小雨',
  63: '中雨',
  65: '大雨',
  66: '冻雨',
  67: '冻雨',
  71: '小雪',
  73: '中雪',
  75: '大雪',
  77: '雪粒',
  80: '阵雨',
  81: '强阵雨',
  82: '暴雨',
  85: '阵雪',
  86: '强阵雪',
  95: '雷阵雨',
  96: '雷暴冰雹',
  99: '雷暴冰雹',
}

const cached = load(KEY, null)

export const wx = reactive(
  cached ?? {
    city: '杭州',
    lat: 30.2741,
    lon: 120.1551,
    temp: null,
    feels: null,
    code: 0,
    hi: null,
    lo: null,
    wind: null,
    aqi: null,
    days: [],
    at: 0,
    state: 'idle', // idle | loading | ok | error
    error: '',
  },
)

watch(
  wx,
  (v) => save(KEY, v),
  { deep: true },
)

export const cond = computed(() => WMO[wx.code] ?? '—')

export const place = computed(() => wx.city || '未设城市')

/**
 * 七天。原来这里画一条折线，问题是它没有刻度也没有数字标注——
 * 七个点散在一根看不见的轴上，读者只能看出「有起伏」，看不出任何一件具体的事。
 * 改成柱状：七根柱子共用一个基线（全周最低再低一度），
 * 「哪天热」是比出来的；数字补上绝对值，表头补上星期。
 */
export const week = computed(() => {
  const ds = wx.days
  if (!ds.length) return []
  const base = Math.min(...ds.map((d) => d.lo)) - 1
  const top = Math.max(...ds.map((d) => d.hi))
  const span = top - base || 1
  return ds.map((d, i) => ({
    key: d.d,
    label: i === 0 ? '今天' : `周${WEEK_CN[new Date(`${d.d}T00:00:00`).getDay()]}`,
    now: i === 0,
    hi: d.hi,
    lo: d.lo,
    code: d.code,
    pct: Math.max(6, ((d.hi - base) / span) * 100),
  }))
})

async function fetchJson(url) {
  const r = await fetch(url, { cache: 'no-store' })
  if (!r.ok) throw new Error(`HTTP ${r.status}`)
  return r.json()
}

export async function loadWeather(force = false) {
  if (!force && wx.state === 'ok' && wx.at && Date.now() - wx.at < TTL) return
  wx.state = 'loading'
  try {
    const q = new URLSearchParams({
      latitude: wx.lat,
      longitude: wx.lon,
      current: 'temperature_2m,apparent_temperature,weather_code,wind_speed_10m',
      daily: 'weather_code,temperature_2m_max,temperature_2m_min',
      timezone: 'auto',
      forecast_days: '7',
    })
    const j = await fetchJson(`https://api.open-meteo.com/v1/forecast?${q}`)
    wx.temp = Math.round(j.current.temperature_2m)
    wx.feels = Math.round(j.current.apparent_temperature)
    wx.code = j.current.weather_code
    wx.wind = Math.round(j.current.wind_speed_10m)
    wx.hi = Math.round(j.daily.temperature_2m_max[0])
    wx.lo = Math.round(j.daily.temperature_2m_min[0])
    wx.days = j.daily.time.map((d, i) => ({
      d,
      hi: Math.round(j.daily.temperature_2m_max[i]),
      lo: Math.round(j.daily.temperature_2m_min[i]),
      code: j.daily.weather_code[i],
    }))
    wx.at = Date.now()
    wx.state = 'ok'
    wx.error = ''

    /* 空气质量是另一个接口，挂了也不该把温度拖下水 */
    const aq = new URLSearchParams({
      latitude: wx.lat,
      longitude: wx.lon,
      current: 'european_aqi',
      timezone: 'auto',
    })
    fetchJson(`https://air-quality-api.open-meteo.com/v1/air-quality?${aq}`)
      .then((a) => {
        wx.aqi = Math.round(a.current.european_aqi)
      })
      .catch(() => {})
  } catch (e) {
    /* 断网时保留上一次的读数，别把已显示的温度换成一行报错 */
    wx.state = wx.temp == null ? 'error' : 'ok'
    wx.error = String(e.message || e)
  }
}

async function geocode(name) {
  const q = new URLSearchParams({ name, count: '1', language: 'zh', format: 'json' })
  const j = await fetchJson(`https://geocoding-api.open-meteo.com/v1/search?${q}`)
  return j.results?.[0] ?? null
}

export async function setCity(name) {
  const v = name.trim()
  if (!v) return false
  try {
    const g = await geocode(v)
    if (!g) {
      wx.error = `找不到「${v}」`
      return false
    }
    wx.city = g.name
    wx.lat = g.latitude
    wx.lon = g.longitude
    wx.at = 0
    await loadWeather(true)
    return true
  } catch (e) {
    wx.error = String(e.message || e)
    return false
  }
}

export function locate() {
  if (!navigator.geolocation) return Promise.resolve(false)
  wx.state = 'loading'
  return new Promise((resolve) => {
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        wx.lat = Math.round(pos.coords.latitude * 10000) / 10000
        wx.lon = Math.round(pos.coords.longitude * 10000) / 10000
        wx.at = 0
        /* 反查地名只是为了让页眉好看；查不到就叫「当前位置」，不影响读数 */
        try {
          const j = await fetchJson(
            `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${wx.lat}&longitude=${wx.lon}&localityLanguage=zh`,
          )
          wx.city = j.city || j.locality || j.principalSubdivision || '当前位置'
        } catch {
          wx.city = '当前位置'
        }
        await loadWeather(true)
        resolve(true)
      },
      () => {
        wx.state = wx.temp == null ? 'error' : 'ok'
        wx.error = '定位被拒绝'
        resolve(false)
      },
      { timeout: 8000, maximumAge: 600000 },
    )
  })
}
