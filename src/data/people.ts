// 館長外觀與訪客
export const HAIRS = [
  { id: 'short', name: '清爽短髮' }, { id: 'bob', name: '圓圓鮑伯' }, { id: 'long', name: '姬式長髮' }, { id: 'ponytail', name: '高馬尾' }, { id: 'twintails', name: '雙馬尾' },
  { id: 'bun', name: '髮簪盤髮' }, { id: 'curly', name: '蓬蓬捲髮' }, { id: 'braid', name: '雙麻花辮' }, { id: 'spiky', name: '俏皮翹髮' },
];
export const OUTFITS = [
  { id: 'yukata', name: '花火浴衣' }, { id: 'haori', name: '小紋和服與羽織' }, { id: 'hakama', name: '袴與長靴' }, { id: 'furisode', name: '櫻花振袖' },
  { id: 'kinagashi', name: '縞紋著流' }, { id: 'samue', name: '茶染作務衣' }, { id: 'formal', name: '館長羽織袴' },
];
/** 潛水衣配色（換上潛水裝時使用） */
export const SUITS = [{ n: '海港藍', a: '#3f6fa8', b: '#f7d774' }, { n: '小丑魚橘', a: '#ee7f45', b: '#fff6ea' }, { n: '薄荷綠', a: '#4fa893', b: '#f9efdc' }, { n: '珊瑚粉', a: '#e5808e', b: '#fff1e6' }, { n: '虎鯨黑白', a: '#3b3f52', b: '#f6f4ef' }];
export const SKINS = ['#f8dcc4', '#f0c9a8', '#dda97f', '#b97f57', '#8a5a3c', '#5f3d2b'];
export const HAIR_COLORS = ['#3b2b29', '#5a4038', '#8a5a3c', '#c08440', '#e2c183', '#b0524f', '#d99aa5', '#7a86b0', '#7f9d8a', '#d8d3d0'];
export interface Visitor { id: string; name: string; hair?: string; hairColor?: string; lines: string[]; /** 有這項的用館長的身體換髮型和衣服，沒有的是專屬模型 */ look?: { hair: string; hairColor: string; skin: string; outfit: string } }
/** 售票亭的售票員，也是帶館長認識水族館的人 */
export const CLERK = { name: '小潮', look: { hair: 'bun', hairColor: '#3b2b29', skin: '#f0c9a8', outfit: 'haori' } };
export const VISITORS: Visitor[] = [
  { id: 'traveler', name: '旅人', hair: 'braid', hairColor: '#8a5a3c', lines: ['從海上看過來，這裡像一盞藍色的燈。', '我走過很多地方，這裡的水聲最溫柔。', '看著魚慢慢游，心也跟著慢下來了。', '下次我想帶朋友一起來。'] },
  { id: 'mailman', name: '郵差', hair: 'short', hairColor: '#3b2b29', lines: ['今天的信都送完了，剛好可以看魚。', '有人寄了一封信，只寫了「加油」。', '牠剛剛是不是看了我一眼？', '館長，辛苦了。'] },
  { id: 'photographer', name: '攝影師', hair: 'bob', hairColor: '#5a4038', lines: ['隔著玻璃拍，要等光剛好的時候。', '牠們從來不看鏡頭，所以才好看。', '傍晚的光最好，別錯過了。', '這個缸的佈置真好看。'] },
  { id: 'neighbor', name: '鎮上的人', look: { hair: 'curly', hairColor: '#8a5a3c', skin: '#dda97f', outfit: 'yukata' }, lines: ['下班以後，我都會繞過來看一眼。', '今天的水看起來特別清。', '家裡的孩子最喜歡這一缸了。', '慢慢蓋就好，我們會一直來的。'] },
  { id: 'student', name: '學生', look: { hair: 'spiky', hairColor: '#5a4038', skin: '#f8dcc4', outfit: 'kinagashi' }, lines: ['我把看到的魚都記在筆記本裡。', '原來牠真的長這樣，跟書上一樣。', '看完魚，就可以專心寫作業了。', '館長，你最喜歡哪一隻？'] },
];
