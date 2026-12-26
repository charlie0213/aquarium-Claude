// Made by Claude — 只存在這台裝置的偏好：音量、畫質、看過的動畫、科目
const KEY = 'aquarium-claude/prefs';
export interface Prefs { music: number; sfx: number; amb: number; quality: 'auto' | 'low' | 'high'; reduce: boolean; /** 每秒 30 張，省電 */ half: boolean; /** 看過放到主畫面的教學 */ home: boolean; notify: boolean; /** 看過的完整演出，之後改播短版 */ seen: string[]; /** 每次都播完整動畫 */ full: boolean; subjects: string[]; subject: string; min: number }
export const prefs: Prefs = { music: .5, sfx: .7, amb: .5, quality: 'auto', reduce: matchMedia('(prefers-reduced-motion: reduce)').matches, half: false, home: false, notify: false, seen: [], full: false, subjects: ['國文', '數學', '英文'], subject: '', min: 25 };
try { Object.assign(prefs, JSON.parse(localStorage.getItem(KEY) ?? '{}')); } catch { /* 沒有存過，或無痕模式 */ }
export const setPref = (p: Partial<Prefs>) => { Object.assign(prefs, p); try { localStorage.setItem(KEY, JSON.stringify(prefs)); } catch { /* 無痕模式 */ } };
/** 第一次看播完整版；之後預設播短版 */
export const short = (id: string) => { const s = prefs.seen.includes(id) && !prefs.full; if (!prefs.seen.includes(id)) setPref({ seen: [...prefs.seen, id] }); return s; };
