// Made by Claude — 資料庫存取：Cloudflare D1（SQLite）。測試時換成 Node 內建的 SQLite，執行同一份 SQL
import type { Rpc } from './core';

export interface Stmt { bind(...a: unknown[]): Stmt; first<T = any>(): Promise<T | null>; all<T = any>(): Promise<{ results: T[] }>; run(): Promise<{ meta: { changes: number } }> }
export interface DB { prepare(sql: string): Stmt; batch(l: Stmt[]): Promise<{ meta: { changes: number } }[]> }

const ABC = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const friendCode = () => [...crypto.getRandomValues(new Uint8Array(8))].map(b => ABC[b % 32]).join('');
const PAIR = '((a = ?1 and b = ?2) or (a = ?2 and b = ?1))';

interface Card { id: string; name: string; level: number; at: number; open: boolean }
/** shared 是和貓咪小鎮共用的資料庫：好友關係放在那裡，兩個遊戲看到同一份名單；進度、名片、參觀與印章都在自己的 db */
export function rpcOf(db: DB, now: () => number, shared: DB = db): Rpc {
  const q = (sql: string, ...a: unknown[]) => db.prepare(sql).bind(...a), Q = (sql: string, ...a: unknown[]) => shared.prepare(sql).bind(...a), apart = shared !== db;
  /** 好友的名片；還沒來過水族館的好友，先用貓咪小鎮的名字，等級是 0 */
  const cards = async (ids: string[]) => {
    const m = new Map<string, Card>(), read = async (f: typeof q, l: string[], here: boolean) => { for (let i = 0; i < l.length; i += 50) { const c = l.slice(i, i + 50); for (const r of (await f(`select user_id as id, name, level, saved_at as at, visit_enabled as open from profiles where user_id in (${c.map(() => '?').join()})`, ...c).all()).results) m.set(r.id, here ? { ...r, open: !!r.open } : { id: r.id, name: r.name, level: 0, at: 0, open: false }); } };
    await read(q, ids, true); if (apart) await read(Q, ids.filter(x => !m.has(x)), false); return m;
  };
  const load = async (u: string) => { const r = await q('select data, ver from saves where user_id = ?', u).first(); return r ? { data: JSON.parse(r.data), ver: r.ver } : null; };
  const friends = async (x: string, y: string) => !!await Q(`select 1 as v from friendships where accepted = 1 and ${PAIR}`, x, y).first();
  const fn: Record<string, (p: any) => Promise<any>> = {
    game_load: p => load(p.p_user),
    async game_create({ p_user, p_data }) {
      await q('insert into saves (user_id, data, updated_at) values (?, ?, ?) on conflict (user_id) do nothing', p_user, JSON.stringify(p_data), now()).run();
      for (let i = 0; i < 6; i++) { // 好友代碼撞到別人時換一組
        await q('insert or ignore into profiles (user_id, friend_code, saved_at) values (?, ?, ?)', p_user, friendCode(), now()).run();
        if (await q('select 1 as v from profiles where user_id = ?', p_user).first()) break;
      }
      return load(p_user);
    },
    /** 版本相符才寫入；兩個裝置同時送出時，後到的會收到 null 並重新計算 */
    async game_commit({ p_user, p_ver, p_data, p_name, p_level, p_visit }) {
      const tag = crypto.randomUUID(), r = await db.batch([
        q('update saves set data = ?, ver = ver + 1, tag = ?, updated_at = ? where user_id = ? and ver = ?', JSON.stringify(p_data), tag, now(), p_user, p_ver),
        q('update profiles set name = ?, level = ?, visit_enabled = ?, saved_at = ? where user_id = ? and exists (select 1 from saves where user_id = ? and tag = ?)', [...String(p_name)].slice(0, 12).join(''), p_level, p_visit ? 1 : 0, now(), p_user, p_user, tag),
      ]); return r[0].meta.changes ? p_ver + 1 : null;
    },
    async game_friends({ p_user: u }) {
      const [me, l, st] = await Promise.all([
        q('select friend_code from profiles where user_id = ?', u).first(),
        Q('select case when a = ?1 then b else a end as id, a, accepted from friendships where ?1 in (a, b) order by created_at', u).all(),
        q('select p.name, s.kind, s.at from stamps s join profiles p on p.user_id = s.visitor where s.owner = ? order by s.at desc limit 30', u).all(),
      ]); const who = await cards(l.results.map(f => f.id)), pick = (ok: (f: any) => boolean) => l.results.filter(f => ok(f) && who.has(f.id)).map(f => who.get(f.id)!), plain = (f: Card) => ({ id: f.id, name: f.name });
      return { code: me?.friend_code ?? '', friends: pick(f => !!f.accepted).sort((x, y) => y.at - x.at), incoming: pick(f => !f.accepted && f.a !== u).map(plain), outgoing: pick(f => !f.accepted && f.a === u).map(plain), stamps: st.results };
    },
    async game_friend_add({ p_user: u, p_code }) {
      const code = String(p_code).toUpperCase().replace(/[^A-Z0-9]/g, ''), find = 'select user_id from profiles where friend_code = ?', t = (await q(find, code).first())?.user_id ?? (apart ? (await Q(find, code).first())?.user_id : null); if (!t) return '找不到這個好友代碼'; if (t === u) return '這是你自己的代碼';
      const r = await Q(`select a, b, accepted from friendships where ${PAIR}`, u, t).first();
      if (r) { if (r.accepted) return '你們已經是好友了'; if (r.b !== u) return '已經送出邀請，等對方同意'; await Q('update friendships set accepted = 1 where a = ? and b = ?', r.a, r.b).run(); return null; }
      if ((await Q('select count(*) as n from friendships where ?1 in (a, b)', u).first()).n >= 60) return '好友名單滿了';
      await Q('insert or ignore into friendships (a, b, created_at) values (?, ?, ?)', u, t, now()).run(); return null;
    },
    game_friend_accept: async ({ p_user, p_id }) => (await Q('update friendships set accepted = 1 where a = ? and b = ?', p_id, p_user).run()).meta.changes ? null : '這個邀請已經不在了',
    async game_friend_remove({ p_user, p_id }) { await Q(`delete from friendships where ${PAIR}`, p_user, p_id).run(); await q('delete from stamps where (owner = ?1 and visitor = ?2) or (owner = ?2 and visitor = ?1)', p_user, p_id).run(); return null; },
    /** 只有雙方同意、且對方開放參觀時，才會回傳存檔；公開欄位再由 core 過濾 */
    async game_visit({ p_user, p_id }) { if (!await friends(p_user, p_id)) return null; const r = await q('select s.data, p.name, s.updated_at as at from saves s join profiles p on p.user_id = s.user_id where s.user_id = ? and p.visit_enabled = 1', p_id).first(); return r ? { data: JSON.parse(r.data), name: r.name, at: r.at } : null; },
    async game_stamp({ p_user, p_id, p_kind }) {
      if (!(p_kind >= 0 && p_kind <= 3)) return '沒有這種印章'; if (!await friends(p_user, p_id) || !await q('select 1 as v from profiles where user_id = ? and visit_enabled = 1', p_id).first()) return '目前不能參觀這座水族館';
      await q('insert into stamps (owner, visitor, day, kind, at) values (?, ?, ?, ?, ?) on conflict (owner, visitor, day) do update set kind = excluded.kind, at = excluded.at', p_id, p_user, new Date(now()).toISOString().slice(0, 10), p_kind, now()).run(); return null;
    },
  };
  return (name, args) => { if (!Object.hasOwn(fn, name)) throw new Error('沒有這個資料庫函式：' + name); return fn[name](args); };
}
/** 刪除帳號：所有資料表一起清掉 */
export const removeUser = async (db: DB, id: string) => { const d = (sql: string) => db.prepare(sql).bind(id); await db.batch([d('delete from stamps where ?1 in (owner, visitor)'), d('delete from friendships where ?1 in (a, b)'), d('delete from profiles where user_id = ?'), d('delete from saves where user_id = ?'), d('delete from sessions where user_id = ?'), d('delete from users where id = ?')]); };
