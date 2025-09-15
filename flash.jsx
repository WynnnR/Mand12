import React, { useState, useEffect, useMemo } from 'react';
import { initializeApp } from 'firebase/app';
import { getAuth, signInAnonymously, onAuthStateChanged } from 'firebase/auth';
import { getFirestore, collection, doc, addDoc, setDoc, onSnapshot, query, where, Timestamp, getDocs, deleteDoc, writeBatch, updateDoc, orderBy, limit } from 'firebase/firestore';

// --- User IDs ---
const userIds = [
    "mand381924", "mand827461", "mand193284", "mand746201",
    "mand392810", "mand482913", "mand573829", "mand619382", "mand938271",
    "mand102938", "mand283746", "mand593827", "mand462810", "mand739281",
    "mand810293", "mand372819", "mand629381", "mand502938", "mand481029",
    "mand392817", "mand601928", "mand382910", "mand472818", "mand563827",
    "mand192837", "mand827364", "mand593820", "mand172839", "mand482910",
    "mand693827", "mand472910", "mand382917", "mand692817", "mand583920",
    "mand182937", "mand493827", "mand602938", "mand583927", "mand482917",
    "mand583928", "mand691827"
];

// --- HSK 2 Data ---
const hsk2Vocabulary = [
    { ch: "吧", pi: "ba", en: "particle" },
    { ch: "白", pi: "bái", en: "white" },
    { ch: "百", pi: "bǎi", en: "hundred" },
    { ch: "帮助", pi: "bāngzhù", en: "help" },
    { ch: "报纸", pi: "bàozhǐ", en: "newspaper" },
    { ch: "比", pi: "bǐ", en: "than" },
    { ch: "别", pi: "bié", en: "don't" },
    { ch: "长", pi: "cháng", en: "long" },
    { ch: "唱歌", pi: "chànggē", en: "sing" },
    { ch: "出", pi: "chū", en: "out" },
    { ch: "穿", pi: "chuān", en: "wear" },
    { ch: "次", pi: "cì", en: "time" },
    { ch: "从", pi: "cóng", en: "from" },
    { ch: "错", pi: "cuò", en: "wrong" },
    { ch: "打篮球", pi: "dǎlánqiú", en: "play basketball" },
    { ch: "大家", pi: "dàjiā", en: "everyone" },
    { ch: "到", pi: "dào", en: "to arrive" },
    { ch: "得", pi: "de", en: "particle" },
    { ch: "等", pi: "děng", en: "wait" },
    { ch: "弟弟", pi: "dìdi", en: "younger brother" },
    { ch: "第一", pi: "dìyī", en: "first" },
    { ch: "懂", pi: "dǒng", en: "understand" },
    { ch: "对", pi: "duì", en: "correct, right" },
    { ch: "房间", pi: "fángjiān", en: "room" },
    { ch: "非常", pi: "fēicháng", en: "very" },
    { ch: "服务员", pi: "fúwùyuán", en: "waiter" },
    { ch: "高", pi: "gāo", en: "tall" },
    { ch: "告诉", pi: "gàosu", en: "tell" },
    { ch: "哥哥", pi: "gēge", en: "older brother" },
    { ch: "给", pi: "gěi", en: "give" },
    { ch: "公共汽车", pi: "gōnggòngqìchē", en: "bus" },
    { ch: "公司", pi: "gōngsī", en: "company" },
    { ch: "贵", pi: "guì", en: "expensive" },
    { ch: "过", pi: "guò", en: "particle" },
    { ch: "还", pi: "hái", en: "still, also" },
    { ch: "孩子", pi: "háizi", en: "child" },
    { ch: "好吃", pi: "hǎochī", en: "delicious" },
    { ch: "黑", pi: "hēi", en: "black" },
    { ch: "红", pi: "hóng", en: "red" },
    { ch: "欢迎", pi: "huānyíng", en: "welcome" },
    { ch: "回答", pi: "huídá", en: "answer" },
    { ch: "火车站", pi: "huǒchēzhàn", en: "train station" },
    { ch: "机场", pi: "jīchǎng", en: "airport" },
    { ch: "鸡蛋", pi: "jīdàn", en: "egg" },
    { ch: "件", pi: "jiàn", en: "measure word" },
    { ch: "教室", pi: "jiàoshì", en: "classroom" },
    { ch: "姐姐", pi: "jiějie", en: "older sister" },
    { ch: "介绍", pi: "jièshào", en: "introduce" },
    { ch: "进", pi: "jìn", en: "enter" },
    { ch: "近", pi: "jìn", en: "near" },
    { ch: "就", pi: "jiù", en: "then, right away" },
    { ch: "觉得", pi: "juéde", en: "feel, think" },
    { ch: "咖啡", pi: "kāfēi", en: "coffee" },
    { ch: "开始", pi: "kāishǐ", en: "start" },
    { ch: "考试", pi: "kǎoshì", en: "exam" },
    { ch: "可能", pi: "kěnéng", en: "maybe" },
    { ch: "可以", pi: "kěyǐ", en: "can, may" },
    { ch: "课", pi: "kè", en: "lesson" },
    { ch: "快", pi: "kuài", en: "fast" },
    { ch: "快乐", pi: "kuàilè", en: "happy" },
    { ch: "累", pi: "lèi", en: "tired" },
    { ch: "离", pi: "lí", en: "from" },
    { ch: "两", pi: "liǎng", en: "two" },
    { ch: "路", pi: "lù", en: "road" },
    { ch: "旅游", pi: "lǚyóu", en: "travel" },
    { ch: "卖", pi: "mài", en: "sell" },
    { ch: "慢", pi: "màn", en: "slow" },
    { ch: "忙", pi: "máng", en: "busy" },
    { ch: "每", pi: "měi", en: "every" },
    { ch: "妹妹", pi: "mèimei", en: "younger sister" },
    { ch: "门", pi: "mén", en: "door" },
    { ch: "男人", pi: "nánrén", en: "man" },
    { ch: "您", pi: "nín", en: "you (polite)" },
    { ch: "牛奶", pi: "niúnǎi", en: "milk" },
    { ch: "女人", pi: "nǚrén", en: "woman" },
    { ch: "旁边", pi: "pángbiān", en: "beside" },
    { ch: "跑步", pi: "pǎobù", en: "run" },
    { ch: "便宜", pi: "piányi", en: "cheap" },
    { ch: "票", pi: "piào", en: "ticket" },
    { ch: "妻子", pi: "qīzi", en: "wife" },
    { ch: "起床", pi: "qǐchuáng", en: "get up" },
    { ch: "千", pi: "qiān", en: "thousand" },
    { ch: "铅笔", pi: "qiānbǐ", en: "pencil" },
    { ch: "晴", pi: "qíng", en: "sunny" },
    { ch: "去年", pi: "qùnián", en: "last year" },
    { ch: "让", pi: "ràng", en: "let, allow" },
    { ch: "日", pi: "rì", en: "day, sun" },
    { ch: "上班", pi: "shàngbān", en: "go to work" },
    { ch: "身体", pi: "shēntǐ", en: "body" },
    { ch: "生病", pi: "shēngbìng", en: "get sick" },
    { ch: "生日", pi: "shēngrì", en: "birthday" },
    { ch: "时间", pi: "shíjiān", en: "time" },
    { ch: "事情", pi: "shìqing", en: "matter, affair" },
    { ch: "手表", pi: "shǒubiǎo", en: "watch" },
    { ch: "手机", pi: "shǒujī", en: "mobile phone" },
    { ch: "送", pi: "sòng", en: "give as a gift" },
    { ch: "虽然", pi: "suīrán", en: "although" },
    { ch: "它", pi: "tā", en: "it" },
    { ch: "踢足球", pi: "tīzúqiú", en: "play football" },
    { ch: "题", pi: "tí", en: "question, problem" },
    { ch: "跳舞", pi: "tiàowǔ", en: "dance" },
    { ch: "外", pi: "wài", en: "outside" },
    { ch: "完", pi: "wán", en: "finish" },
    { ch: "玩", pi: "wán", en: "play" },
    { ch: "晚上", pi: "wǎnshang", en: "evening" },
    { ch: "为什么", pi: "wèishénme", en: "why" },
    { ch: "问", pi: "wèn", en: "ask" },
    { ch: "问题", pi: "wèntí", en: "question" },
    { ch: "西瓜", pi: "xīguā", en: "watermelon" },
    { ch: "希望", pi: "xīwàng", en: "hope" },
    { ch: "洗", pi: "xǐ", en: "wash" },
    { ch: "小时", pi: "xiǎoshí", en: "hour" },
    { ch: "笑", pi: "xiào", en: "laugh" },
    { ch: "新", pi: "xīn", en: "new" },
    { ch: "姓", pi: "xìng", en: "surname" },
    { ch: "休息", pi: "xiūxi", en: "rest" },
    { ch: "雪", pi: "xuě", en: "snow" },
    { ch: "颜色", pi: "yánsè", en: "color" },
    { ch: "眼睛", pi: "yǎnjing", en: "eye" },
    { ch: "羊肉", pi: "yángròu", en: "mutton" },
    { ch: "药", pi: "yào", en: "medicine" },
    { ch: "要", pi: "yào", en: "want, will" },
    { ch: "也", pi: "yě", en: "also" },
    { ch: "已经", pi: "yǐjīng", en: "already" },
    { ch: "一起", pi: "yìqǐ", en: "together" },
    { ch: "意思", pi: "yìsi", en: "meaning" },
    { ch: "因为", pi: "yīnwèi", en: "because" },
    { ch: "所以", pi: "suǒyǐ", en: "so" },
    { ch: "阴", pi: "yīn", en: "overcast" },
    { ch: "游泳", pi: "yóuyǒng", en: "swim" },
    { ch: "右边", pi: "yòubian", en: "right side" },
    { ch: "鱼", pi: "yú", en: "fish" },
    { ch: "远", pi: "yuǎn", en: "far" },
    { ch: "运动", pi: "yùndòng", en: "sports" },
    { ch: "再", pi: "zài", en: "again" },
    { ch: "早上", pi: "zǎoshang", en: "morning" },
    { ch: "丈夫", pi: "zhàngfu", en: "husband" },
    { ch: "找", pi: "zhǎo", en: "look for" },
    { ch: "着", pi: "zhe", en: "particle" },
    { ch: "真", pi: "zhēn", en: "really" },
    { ch: "正在", pi: "zhèngzài", en: "in the middle of" },
    { ch: "知道", pi: "zhīdào", en: "know" },
    { ch: "准备", pi: "zhǔnbèi", en: "prepare" },
    { ch: "自行车", pi: "zìxíngchē", en: "bicycle" },
    { ch: "走", pi: "zǒu", en: "walk" },
    { ch: "最", pi: "zuì", en: "most" },
    { ch: "左边", pi: "zuǒbian", en: "left side" },
];

// --- HSK 3 Data ---
const hsk3Vocabulary = [
    { ch: '阿姨', pi: 'āyí', en: 'aunt' },
    { ch: '啊', pi: 'a', en: 'ah, oh' },
    { ch: '矮', pi: 'ǎi', en: 'short' },
    { ch: '爱好', pi: 'àihào', en: 'hobby' },
    { ch: '安静', pi: 'ānjìng', en: 'quiet' },
    { ch: '把', pi: 'bǎ', en: 'measure word for bunches of things, and chairs' },
    { ch: '班', pi: 'bān', en: 'class' },
    { ch: '搬', pi: 'bān', en: 'to move' },
    { ch: '办法', pi: 'bànfǎ', en: 'method, way' },
    { ch: '办公室', pi: 'bàngōngshì', en: 'office' },
    { ch: '半', pi: 'bàn', en: 'half, half an hour' },
    { ch: '帮忙', pi: 'bāngmáng', en: 'to help' },
    { ch: '包', pi: 'bāo', en: 'bag, package' },
    { ch: '饱', pi: 'bǎo', en: 'full' },
    { ch: '北方', pi: 'běifāng', en: 'north' },
    { ch: '被', pi: 'bèi', en: 'by (indicates passive-voice)' },
    { ch: '鼻子', pi: 'bízi', en: 'nose' },
    { ch: '比较', pi: 'bǐjiào', en: 'relatively, comparatively' },
    { ch: '比赛', pi: 'bǐsài', en: 'match, competition' },
    { ch: '必须', pi: 'bìxū', en: 'must, have to' },
    { ch: '变化', pi: 'biànhuà', en: 'change' },
    { ch: '表示', pi: 'biǎoshì', en: 'to express, to show' },
    { ch: '表演', pi: 'biǎoyǎn', en: 'performance, to perform' },
    { ch: '别人', pi: 'biérén', en: 'other people' },
    { ch: '宾馆', pi: 'bīnguǎn', en: 'hotel' },
    { ch: '冰箱', pi: 'bīngxiāng', en: 'refrigerator' },
    { ch: '不但而且', pi: 'búdàn érqiě', en: 'not only... but also...' },
    { ch: '才', pi: 'cái', en: 'not until, only then' },
    { ch: '菜单', pi: 'càidān', en: 'menu' },
    { ch: '参加', pi: 'cānjiā', en: 'to participate, to join' },
    { ch: '草', pi: 'cǎo', en: 'grass' },
    { ch: '层', pi: 'céng', en: 'measure word for floors' },
    { ch: '差', pi: 'chà', en: 'difference, to lack' },
    { ch: '超市', pi: 'chāoshì', en: 'supermarket' },
    { ch: '衬衫', pi: 'chènshān', en: 'shirt' },
    { ch: '成绩', pi: 'chéngjì', en: 'grade, score, achievement' },
    { ch: '城市', pi: 'chéngshì', en: 'city' },
    { ch: '迟到', pi: 'chídào', en: 'to arrive late' },
    { ch: '除了', pi: 'chúle', en: 'besides, apart from' },
    { ch: '船', pi: 'chuán', en: 'boat, ship' },
    { ch: '春', pi: 'chūn', en: 'spring' },
    { ch: '词典', pi: 'cídiǎn', en: 'dictionary' },
    { ch: '聪明', pi: 'cōngming', en: 'intelligent, clever' },
    { ch: '打扫', pi: 'dǎsǎo', en: 'to clean, to sweep' },
    { ch: '打算', pi: 'dǎsuàn', en: 'to plan' },
    { ch: '带', pi: 'dài', en: 'to bring' },
    { ch: '担心', pi: 'dānxīn', en: 'to worry' },
    { ch: '蛋糕', pi: 'dàngāo', en: 'cake' },
    { ch: '当然', pi: 'dāngrán', en: 'of course' },
    { ch: '地', pi: 'de', en: 'particle to link adverbial and verb' },
    { ch: '灯', pi: 'dēng', en: 'light, lamp' },
    { ch: '地方', pi: 'dìfang', en: 'place' },
    { ch: '地铁', pi: 'dìtiě', en: 'subway' },
    { ch: '地图', pi: 'dìtú', en: 'map' },
    { ch: '电梯', pi: 'diàntī', en: 'elevator' },
    { ch: '电子邮件', pi: 'diànzǐ yóujiàn', en: 'email' },
    { ch: '东', pi: 'dōng', en: 'east' },
    { ch: '冬', pi: 'dōng', en: 'winter' },
    { ch: '动物', pi: 'dòngwù', en: 'animal' },
    { ch: '短', pi: 'duǎn', en: 'short' },
    { ch: '段', pi: 'duàn', en: 'section, paragraph' },
    { ch: '锻炼', pi: 'duànliàn', en: 'to exercise' },
    { ch: '多么', pi: 'duōme', en: 'how (wonderful, etc.)' },
    { ch: '饿', pi: 'è', en: 'hungry' },
    { ch: '耳朵', pi: 'ěrduo', en: 'ear' },
    { ch: '发', pi: 'fā', en: 'to send' },
    { ch: '发烧', pi: 'fāshāo', en: 'to have a fever' },
    { ch: '发现', pi: 'fāxiàn', en: 'to find, to discover' },
    { ch: '方便', pi: 'fāngbiàn', en: 'convenient' },
    { ch: '放', pi: 'fàng', en: 'to put, to place' },
    { ch: '放心', pi: 'fàngxīn', en: 'to set one\'s mind at rest' },
    { ch: '分', pi: 'fēn', en: 'minute' },
    { ch: '附近', pi: 'fùjìn', en: 'nearby' },
    { ch: '复习', pi: 'fùxí', en: 'to review' },
    { ch: '干净', pi: 'gānjìng', en: 'clean' },
    { ch: '感冒', pi: 'gǎnmào', en: 'to have a cold' },
    { ch: '感兴趣', pi: 'gǎn xìngqù', en: 'to be interested in' },
    { ch: '刚才', pi: 'gāngcái', en: 'just now' },
    { ch: '个子', pi: 'gèzi', en: 'height' },
    { ch: '根据', pi: 'gēnjù', en: 'according to' },
    { ch: '跟', pi: 'gēn', en: 'with' },
    { ch: '更', pi: 'gèng', en: 'even more' },
    { ch: '公斤', pi: 'gōngjīn', en: 'kilogram' },
    { ch: '公园', pi: 'gōngyuán', en: 'park' },
    { ch: '故事', pi: 'gùshi', en: 'story' },
    { ch: '刮风', pi: 'guāfēng', en: 'to be windy' },
    { ch: '关', pi: 'guān', en: 'to close, to turn off' },
    { ch: '关系', pi: 'guānxì', en: 'relation, relationship' },
    { ch: '关心', pi: 'guānxīn', en: 'to care for' },
    { ch: '关于', pi: 'guānyú', en: 'about, with regard to' },
    { ch: '国家', pi: 'guójiā', en: 'country' },
    { ch: '果汁', pi: 'guǒzhī', en: 'fruit juice' },
    { ch: '过去', pi: 'guòqù', en: 'the past' },
    { ch: '还是', pi: 'háishì', en: 'or' },
    { ch: '害怕', pi: 'hàipà', en: 'to be afraid, to be scared' },
    { ch: '黑板', pi: 'hēibǎn', en: 'blackboard' },
    { ch: '后来', pi: 'hòulái', en: 'later' },
    { ch: '护照', pi: 'hùzhào', en: 'passport' },
    { ch: '花', pi: 'huā', en: 'to spend' },
    { ch: '花', pi: 'huā', en: 'flower' },
    { ch: '画', pi: 'huà', en: 'to draw, to paint' },
    { ch: '坏', pi: 'huài', en: 'bad' },
    { ch: '欢迎', pi: 'huānyíng', en: 'to welcome' },
    { ch: '还', pi: 'huán', en: 'to return' },
    { ch: '环境', pi: 'huánjìng', en: 'environment, surroundings' },
    { ch: '换', pi: 'huàn', en: 'to change, to exchange' },
    { ch: '黄河', pi: 'Huánghé', en: 'the Yellow River' },
    { ch: '回答', pi: 'huídá', en: 'to answer' },
    { ch: '会议', pi: 'huìyì', en: 'meeting' },
    { ch: '或者', pi: 'huòzhě', en: 'or' },
    { ch: '几乎', pi: 'jīhū', en: 'almost, nearly' },
    { ch: '机会', pi: 'jīhuì', en: 'opportunity' },
    { ch: '极', pi: 'jí', en: 'extremely' },
    { ch: '记得', pi: 'jìde', en: 'to remember' },
    { ch: '季节', pi: 'jìjié', en: 'season' },
    { ch: '检查', pi: 'jiǎnchá', en: 'to check' },
    { ch: '简单', pi: 'jiǎndān', en: 'simple' },
    { ch: '见面', pi: 'jiànmiàn', en: 'to meet' },
    { ch: '健康', pi: 'jiànkāng', en: 'health, healthy' },
    { ch: '讲', pi: 'jiǎng', en: 'to speak' },
    { ch: '教', pi: 'jiāo', en: 'to teach' },
    { ch: '角', pi: 'jiǎo', en: 'corner' },
    { ch: '脚', pi: 'jiǎo', en: 'foot' },
    { ch: '接', pi: 'jiē', en: 'to pick up somebody' },
    { ch: '街道', pi: 'jiēdào', en: 'street' },
    { ch: '节目', pi: 'jiémù', en: 'program' },
    { ch: '节日', pi: 'jiérì', en: 'festival' },
    { ch: '结婚', pi: 'jiéhūn', en: 'to get married' },
    { ch: '结束', pi: 'jiéshù', en: 'to finish' },
    { ch: '解决', pi: 'jiějué', en: 'to solve, to resolve' },
    { ch: '借', pi: 'jiè', en: 'to borrow, to lend' },
    { ch: '经常', pi: 'jīngcháng', en: 'often' },
    { ch: '经过', pi: 'jīngguò', en: 'to pass, to go through' },
    { ch: '经理', pi: 'jīnglǐ', en: 'manager' },
    { ch: '久', pi: 'jiǔ', en: 'long' },
    { ch: '旧', pi: 'jiù', en: 'old' },
    { ch: '句子', pi: 'jùzi', en: 'sentence' },
    { ch: '决定', pi: 'juédìng', en: 'to decide' },
    { ch: '可爱', pi: 'kě\'ài', en: 'cute' },
    { ch: '渴', pi: 'kě', en: 'thirsty' },
    { ch: '刻', pi: 'kè', en: 'a quarter (of an hour)' },
    { ch: '客人', pi: 'kèrén', en: 'guest, visitor' },
    { ch: '空调', pi: 'kōngtiáo', en: 'air conditioner' },
    { ch: '口', pi: 'kǒu', en: 'mouth, measure word for family members' },
    { ch: '哭', pi: 'kū', en: 'to cry' },
    { ch: '裤子', pi: 'kùzi', en: 'trousers' },
    { ch: '筷子', pi: 'kuàizi', en: 'chopsticks' },
    { ch: '蓝', pi: 'lán', en: 'blue' },
    { ch: '老', pi: 'lǎo', en: 'old' },
    { ch: '离开', pi: 'líkāi', en: 'to leave' },
    { ch: '礼物', pi: 'lǐwù', en: 'gift, present' },
    { ch: '历史', pi: 'lìshǐ', en: 'history' },
    { ch: '脸', pi: 'liǎn', en: 'face' },
    { ch: '练习', pi: 'liànxí', en: 'to practice' },
    { ch: '辆', pi: 'liàng', en: 'measure word for vehicles' },
    { ch: '聊天', pi: 'liáotiān', en: 'to chat' },
    { ch: '了解', pi: 'liǎojiě', en: 'to understand' },
    { ch: '邻居', pi: 'línjū', en: 'neighbor' },
    { ch: '楼', pi: 'lóu', en: 'floor, multi-storey building' },
    { ch: '绿', pi: 'lǜ', en: 'green' },
    { ch: '马', pi: 'mǎ', en: 'horse' },
    { ch: '马上', pi: 'mǎshàng', en: 'immediately' },
    { ch: '满意', pi: 'mǎnyì', en: 'satisfied' },
    { ch: '帽子', pi: 'màozi', en: 'hat' },
    { ch: '米', pi: 'mǐ', en: 'meter' },
    { ch: '面包', pi: 'miànbāo', en: 'bread' },
    { ch: '明白', pi: 'míngbai', en: 'to understand' },
    { ch: '拿', pi: 'ná', en: 'to take, to get' },
    { ch: '奶奶', pi: 'nǎinai', en: 'grandmother (father\'s side)' },
    { ch: '南', pi: 'nán', en: 'south' },
    { ch: '难', pi: 'nán', en: 'difficult' },
    { ch: '难过', pi: 'nánguò', en: 'sad' },
    { ch: '年级', pi: 'niánjí', en: 'grade in school' },
    { ch: '年轻', pi: 'niánqīng', en: 'young' },
    { ch: '鸟', pi: 'niǎo', en: 'bird' },
    { ch: '努力', pi: 'nǔlì', en: 'hardworking, effort' },
    { ch: '爬山', pi: 'páshān', en: 'to climb a mountain' },
    { ch: '盘子', pi: 'pánzi', en: 'plate' },
    { ch: '胖', pi: 'pàng', en: 'fat' },
    { ch: '皮鞋', pi: 'píxié', en: 'leather shoes' },
    { ch: '啤酒', pi: 'píjiǔ', en: 'beer' },
    { ch: '普通话', pi: 'pǔtōnghuà', en: 'Mandarin Chinese' },
    { ch: '其实', pi: 'qíshí', en: 'actually, in fact' },
    { ch: '其他', pi: 'qítā', en: 'other' },
    { ch: '奇怪', pi: 'qíguài', en: 'strange' },
    { ch: '骑', pi: 'qí', en: 'to ride' },
    { ch: '起飞', pi: 'qǐfēi', en: 'to take off' },
    { ch: '清楚', pi: 'qīngchu', en: 'clear, to understand' },
    { ch: '请假', pi: 'qǐngjià', en: 'to ask for leave' },
    { ch: '秋', pi: 'qiū', en: 'autumn' },
    { ch: '裙子', pi: 'qúnzi', en: 'skirt' },
    { ch: '然后', pi: 'ránhòu', en: 'then, after that' },
    { ch: '热情', pi: 'rèqíng', en: 'enthusiastic' },
    { ch: '认为', pi: 'rènwéi', en: 'to think, to believe' },
    { ch: '认真', pi: 'rènzhēn', en: 'serious, to take seriously' },
    { ch: '容易', pi: 'róngyì', en: 'easy' },
    { ch: '如果', pi: 'rúguǒ', en: 'if' },
    { ch: '伞', pi: 'sǎn', en: 'umbrella' },
    { ch: '上网', pi: 'shàngwǎng', en: 'to go on the internet' },
    { ch: '生气', pi: 'shēngqì', en: 'angry' },
    { ch: '声音', pi: 'shēngyīn', en: 'sound, voice' },
    { ch: '世界', pi: 'shìjiè', en: 'world' },
    { ch: '试', pi: 'shì', en: 'to try' },
    { ch: '瘦', pi: 'shòu', en: 'thin' },
    { ch: '叔叔', pi: 'shūshu', en: 'uncle' },
    { ch: '舒服', pi: 'shūfu', en: 'comfortable' },
    { ch: '树', pi: 'shù', en: 'tree' },
    { ch: '数学', pi: 'shùxué', en: 'math' },
    { ch: '刷牙', pi: 'shuāyá', en: 'to brush teeth' },
    { ch: '双', pi: 'shuāng', en: 'pair' },
    { ch: '水平', pi: 'shuǐpíng', en: 'level, standard' },
    { ch: '司机', pi: 'sījī', en: 'driver' },
    { ch: '太阳', pi: 'tàiyáng', en: 'sun' },
    { ch: '特别', pi: 'tèbié', en: 'especially' },
    { ch: '疼', pi: 'téng', en: 'pain, ache' },
    { ch: '提高', pi: 'tígāo', en: 'to improve, to raise' },
    { ch: '体育', pi: 'tǐyù', en: 'physical education' },
    { ch: '甜', pi: 'tián', en: 'sweet' },
    { ch: '条', pi: 'tiáo', en: 'measure word for pants and long, thin objects' },
    { ch: '同事', pi: 'tóngshì', en: 'colleague' },
    { ch: '同意', pi: 'tóngyì', en: 'to agree' },
    { ch: '头发', pi: 'tóufa', en: 'hair' },
    { ch: '突然', pi: 'tūrán', en: 'suddenly' },
    { ch: '图书馆', pi: 'túshūguǎn', en: 'library' },
    { ch: '腿', pi: 'tuǐ', en: 'leg' },
    { ch: '完成', pi: 'wánchéng', en: 'to complete, to finish' },
    { ch: '碗', pi: 'wǎn', en: 'bowl' },
    { ch: '万', pi: 'wàn', en: 'ten thousand' },
    { ch: '忘记', pi: 'wàngjì', en: 'to forget' },
    { ch: '为', pi: 'wèi', en: 'for' },
    { ch: '为了', pi: 'wèile', en: 'in order to' },
    { ch: '位', pi: 'wèi', en: 'measure word for people (polite)' },
    { ch: '文化', pi: 'wénhuà', en: 'culture' },
    { ch: '西', pi: 'xī', en: 'west' },
    { ch: '习惯', pi: 'xíguàn', en: 'habit, to be accustomed to' },
    { ch: '洗手间', pi: 'xǐshǒujiān', en: 'bathroom' },
    { ch: '洗澡', pi: 'xǐzǎo', en: 'to take a bath/shower' },
    { ch: '夏', pi: 'xià', en: 'summer' },
    { ch: '先', pi: 'xiān', en: 'first' },
    { ch: '相信', pi: 'xiāngxìn', en: 'to believe, to trust' },
    { ch: '香蕉', pi: 'xiāngjiāo', en: 'banana' },
    { ch: '向', pi: 'xiàng', en: 'towards' },
    { ch: '像', pi: 'xiàng', en: 'to be like, to look like' },
    { ch: '小心', pi: 'xiǎoxīn', en: 'to be careful' },
    { ch: '校长', pi: 'xiàozhǎng', en: 'headmaster, principal' },
    { ch: '新闻', pi: 'xīnwén', en: 'news' },
    { ch: '新鲜', pi: 'xīnxiān', en: 'fresh' },
    { ch: '信用卡', pi: 'xìnyòngkǎ', en: 'credit card' },
    { ch: '行李箱', pi: 'xínglixiāng', en: 'suitcase' },
    { ch: '熊猫', pi: 'xióngmāo', en: 'panda' },
    { ch: '需要', pi: 'xūyào', en: 'to need' },
    { ch: '选择', pi: 'xuǎnzé', en: 'choice, to choose' },
    { ch: '要求', pi: 'yāoqiú', en: 'to request, to require' },
    { ch: '爷爷', pi: 'yéye', en: 'grandfather (father\'s side)' },
    { ch: '一般', pi: 'yìbān', en: 'normally, generally' },
    { ch: '一边', pi: 'yìbiān', en: 'at the same time' },
    { ch: '一定', pi: 'yídìng', en: 'certainly, surely' },
    { ch: '一共', pi: 'yígòng', en: 'altogether' },
    { ch: '一会儿', pi: 'yíhuìr', en: 'a little while' },
    { ch: '一样', pi: 'yíyàng', en: 'same, alike' },
    { ch: '以后', pi: 'yǐhòu', en: 'after' },
    { ch: '以前', pi: 'yǐqián', en: 'before' },
    { ch: '以为', pi: 'yǐwéi', en: 'to assume erroneously' },
    { ch: '已经', pi: 'yǐjīng', en: 'already' },
    { ch: '椅子', pi: 'yǐzi', en: 'chair' },
    { ch: '银行', pi: 'yínháng', en: 'bank' },
    { ch: '饮料', pi: 'yǐnliào', en: 'beverage' },
    { ch: '应该', pi: 'yīnggāi', en: 'should' },
    { ch: '影响', pi: 'yǐngxiǎng', en: 'to influence, to have an effect on' },
    { ch: '用', pi: 'yòng', en: 'to use' },
    { ch: '游戏', pi: 'yóuxì', en: 'game' },
    { ch: '有名', pi: 'yǒumíng', en: 'famous' },
    { ch: '又', pi: 'yòu', en: 'again' },
    { ch: '遇到', pi: 'yùdào', en: 'to meet, to run into' },
    { ch: '元', pi: 'yuán', en: 'yuan (Chinese currency)' },
    { ch: '愿意', pi: 'yuànyì', en: 'to be willing' },
    { ch: '月亮', pi: 'yuèliang', en: 'moon' },
    { ch: '越', pi: 'yuè', en: 'the more...' },
    { ch: '站', pi: 'zhàn', en: 'station' },
    { ch: '张', pi: 'zhāng', en: 'measure word for flat objects' },
    { ch: '着急', pi: 'zháojí', en: 'to worry, to feel anxious' },
    { ch: '照顾', pi: 'zhàogù', en: 'to look after' },
    { ch: '照片', pi: 'zhàopiàn', en: 'picture, photo' },
    { ch: '照相机', pi: 'zhàoxiàngjī', en: 'camera' },
    { ch: '只', pi: 'zhǐ', en: 'only' },
    { ch: '只', pi: 'zhī', en: 'measure word for one of a pair' },
    { ch: '中间', pi: 'zhōngjiān', en: 'middle' },
    { ch: '中文', pi: 'Zhōngwén', en: 'Chinese language' },
    { ch: '终于', pi: 'zhōngyú', en: 'finally' },
    { ch: '种', pi: 'zhǒng', en: 'kind, type' },
    { ch: '重要', pi: 'zhòngyào', en: 'important' },
    { ch: '周末', pi: 'zhōumò', en: 'weekend' },
    { ch: '主要', pi: 'zhǔyào', en: 'main, principal' },
    { ch: '注意', pi: 'zhùyì', en: 'to pay attention to' },
    { ch: '自己', pi: 'zìjǐ', en: 'oneself' },
    { ch: '自行车', pi: 'zìxíngchē', en: 'bicycle' },
    { ch: '总是', pi: 'zǒngshì', en: 'always' },
    { ch: '嘴', pi: 'zuǐ', en: 'mouth' },
    { ch: '最后', pi: 'zuìhòu', en: 'final, last' },
    { ch: '最近', pi: 'zuìjìn', en: 'recently' },
    { ch: '作业', pi: 'zuòyè', en: 'homework' }
];

// --- HSK 4 Data ---
const hsk4Vocabulary = [
    { ch: "爱情", pi: "àiqíng", en: "love (between man and woman)" },
    { ch: "安排", pi: "ānpái", en: "to arrange, to plan" },
    { ch: "安全", pi: "ānquán", en: "safe, safety" },
    { ch: "按时", pi: "ànshí", en: "on time, on schedule" },
    { ch: "按照", pi: "ànzhào", en: "according to" },
    { ch: "百分之", pi: "bǎifēnzhī", en: "percent" },
    { ch: "棒", pi: "bàng", en: "great, wonderful" },
    { ch: "包子", pi: "bāozi", en: "steamed stuffed bun" },
    { ch: "保护", pi: "bǎohù", en: "to protect" },
    { ch: "保证", pi: "bǎozhèng", en: "to guarantee, to ensure" },
    { ch: "报名", pi: "bàomíng", en: "to sign up, to register" },
    { ch: "抱", pi: "bào", en: "to hold, to carry" },
    { ch: "抱歉", pi: "bàoqiàn", en: "sorry, to regret" },
    { ch: "倍", pi: "bèi", en: "times (multiplier)" },
    { ch: "本来", pi: "běnlái", en: "originally, at first" },
    { ch: "笨", pi: "bèn", en: "stupid, foolish" },
    { ch: "比如", pi: "bǐrú", en: "for example" },
    { ch: "毕业", pi: "bìyè", en: "to graduate" },
    { ch: "遍", pi: "biàn", en: "measure word for actions" },
    { ch: "标准", pi: "biāozhǔn", en: "standard, criterion" },
    { ch: "表格", pi: "biǎogé", en: "form, table" },
    { ch: "表示", pi: "biǎoshì", en: "to express, to show" },
    { ch: "表演", pi: "biǎoyǎn", en: "to perform, performance" },
    { ch: "表扬", pi: "biǎoyáng", en: "to praise, to commend" },
    { ch: "饼干", pi: "bǐnggān", en: "biscuit, cracker" },
    { ch: "并且", pi: "bìngqiě", en: "and, besides, moreover" },
    { ch: "博士", pi: "bóshì", en: "doctorate, Ph.D." },
    { ch: "不过", pi: "búguò", en: "but, however" },
    { ch: "不得不", pi: "bùdébù", en: "have to, have no choice but to" },
    { ch: "不管", pi: "bùguǎn", en: "no matter (what, how, etc.)" },
    { ch: "不仅", pi: "bùjǐn", en: "not only" },
    { ch: "部分", pi: "bùfen", en: "part, section" },
    { ch: "擦", pi: "cā", en: "to wipe, to rub" },
    { ch: "猜", pi: "cāi", en: "to guess" },
    { ch: "材料", pi: "cáiliào", en: "material, data" },
    { ch: "参观", pi: "cānguān", en: "to visit, to look around" },
    { ch: "餐厅", pi: "cāntīng", en: "dining hall, restaurant" },
    { ch: "厕所", pi: "cèsuǒ", en: "toilet, lavatory" },
    { ch: "差不多", pi: "chàbuduō", en: "almost, nearly" },
    { ch: "长城", pi: "Chángchéng", en: "the Great Wall" },
    { ch: "长江", pi: "Chángjiāng", en: "the Yangtze River" },
    { ch: "尝", pi: "cháng", en: "to taste" },
    { ch: "场", pi: "chǎng", en: "measure word for sports or recreational activities" },
    { ch: "超过", pi: "chāoguò", en: "to surpass, to exceed" },
    { ch: "成功", pi: "chénggōng", en: "to succeed, successful" },
    { ch: "成为", pi: "chéngwéi", en: "to become, to turn into" },
    { ch: "诚实", pi: "chéngshí", en: "honest" },
    { ch: "乘坐", pi: "chéngzuò", en: "to ride (in a vehicle)" },
    { ch: "吃惊", pi: "chījīng", en: "to be surprised, to be shocked" },
    { ch: "重新", pi: "chóngxīn", en: "again, once more" },
    { ch: "抽烟", pi: "chōuyān", en: "to smoke (a cigarette, etc.)" },
    { ch: "出差", pi: "chūchāi", en: "to be on a business trip" },
    { ch: "出发", pi: "chūfā", en: "to set out, to start a journey" },
    { ch: "出生", pi: "chūshēng", en: "to be born" },
    { ch: "出现", pi: "chūxiàn", en: "to appear, to arise" },
    { ch: "厨房", pi: "chúfáng", en: "kitchen" },
    { ch: "传真", pi: "chuánzhēn", en: "fax" },
    { ch: "窗户", pi: "chuānghu", en: "window" },
    { ch: "词语", pi: "cíyǔ", en: "word, term" },
    { ch: "从来", pi: "cónglái", en: "always, at all times (in negative sentences)" },
    { ch: "粗心", pi: "cūxīn", en: "careless, thoughtless" },
    { ch: "存", pi: "cún", en: "to deposit, to store" },
    { ch: "错误", pi: "cuòwù", en: "mistake, error" },
    { ch: "答案", pi: "dá\'àn", en: "answer, solution" },
    { ch: "打扮", pi: "dǎban", en: "to dress up, to make up" },
    { ch: "打扰", pi: "dǎrǎo", en: "to disturb, to trouble" },
    { ch: "打印", pi: "dǎyìn", en: "to print" },
    { ch: "打招呼", pi: "dǎzhāohu", en: "to greet" },
    { ch: "打折", pi: "dǎzhé", en: "to give a discount" },
    { ch: "打针", pi: "dǎzhēn", en: "to give or have an injection" },
    { ch: "大概", pi: "dàgài", en: "probably, roughly" },
    { ch: "大使馆", pi: "dàshǐguǎn", en: "embassy" },
    { ch: "大约", pi: "dàyuē", en: "approximately, about" },
    { ch: "大夫", pi: "dàifu", en: "doctor" },
    { ch: "戴", pi: "dài", en: "to wear (accessories)" },
    { ch: "当时", pi: "dāngshí", en: "at that time, then" },
    { ch: "刀", pi: "dāo", en: "knife" },
    { ch: "导游", pi: "dǎoyóu", en: "tour guide" },
    { ch: "到处", pi: "dàochù", en: "everywhere" },
    { ch: "到底", pi: "dàodǐ", en: "in the end, after all" },
    { ch: "倒", pi: "dǎo", en: "to fall, to topple" },
    { ch: "道歉", pi: "dàoqiàn", en: "to apologize" },
    { ch: "得意", pi: "déyì", en: "proud of oneself, complacent" },
    { ch: "得", pi: "děi", en: "must, have to" },
    { ch: "登机牌", pi: "dēngjīpái", en: "boarding pass" },
    { ch: "等", pi: "děng", en: "etc., and so on" },
    { ch: "低", pi: "dī", en: "low" },
    { ch: "底", pi: "dǐ", en: "bottom, end" },
    { ch: "地点", pi: "dìdiǎn", en: "place, location" },
    { ch: "地球", pi: "dìqiú", en: "the Earth, the globe" },
    { ch: "地址", pi: "dìzhǐ", en: "address" },
    { ch: "调查", pi: "diàochá", en: "to investigate, investigation" },
    { ch: "掉", pi: "diào", en: "to fall, to drop" },
    { ch: "丢", pi: "diū", en: "to lose" },
    { ch: "动作", pi: "dòngzuò", en: "action, movement" },
    { ch: "堵车", pi: "dǔchē", en: "traffic jam" },
    { ch: "肚子", pi: "dùzi", en: "belly, abdomen" },
    { ch: "短信", pi: "duǎnxìn", en: "text message" },
    { ch: "对话", pi: "duìhuà", en: "dialogue, conversation" },
    { ch: "对面", pi: "duìmiàn", en: "opposite" },
    { ch: "对于", pi: "duìyú", en: "for, regarding" },
    { ch: "儿童", pi: "értóng", en: "children" },
    { ch: "而", pi: "ér", en: "and, but, yet" },
    { ch: "发生", pi: "fāshēng", en: "to happen, to occur" },
    { ch: "发展", pi: "fāzhǎn", en: "to develop, development" },
    { ch: "法律", pi: "fǎlǜ", en: "law" },
    { ch: "翻译", pi: "fānyì", en: "to translate, translation" },
    { ch: "烦恼", pi: "fánnǎo", en: "trouble, agony, annoyance" },
    { ch: "反对", pi: "fǎnduì", en: "to oppose, to object to" },
    { ch: "方法", pi: "fāngfǎ", en: "method, way" },
    { ch: "方面", pi: "fāngmiàn", en: "aspect, side" },
    { ch: "方向", pi: "fāngxiàng", en: "direction" },
    { ch: "房东", pi: "fángdōng", en: "landlord" },
    { ch: "放弃", pi: "fàngqì", en: "to give up" },
    { ch: "放暑假", pi: "fàngshǔjià", en: "to have a summer vacation" },
    { ch: "放松", pi: "fàngsōng", en: "to relax" },
    { ch: "份", pi: "fèn", en: "measure word for meal order, job" },
    { ch: "丰富", pi: "fēngfù", en: "rich, abundant" },
    { ch: "否则", pi: "fǒuzé", en: "otherwise, or else" },
    { ch: "符合", pi: "fúhé", en: "to accord with, to conform to" },
    { ch: "父亲", pi: "fùqīn", en: "father" },
    { ch: "付款", pi: "fùkuǎn", en: "to pay" },
    { ch: "负责", pi: "fùzé", en: "to be responsible for" },
    { ch: "复印", pi: "fùyìn", en: "to photocopy" },
    { ch: "复杂", pi: "fùzá", en: "complicated" },
    { ch: "富", pi: "fù", en: "rich, wealthy" },
    { ch: "改变", pi: "gǎibiàn", en: "to change, to alter" },
    { ch: "干杯", pi: "gānbēi", en: "to drink a toast, cheers!" },
    { ch: "赶", pi: "gǎn", en: "to catch up with" },
    { ch: "敢", pi: "gǎn", en: "to dare" },
    { ch: "感动", pi: "gǎndòng", en: "to move, to touch (emotionally)" },
    { ch: "感觉", pi: "gǎnjué", en: "feeling, to feel" },
    { ch: "感情", pi: "gǎnqíng", en: "emotion, feeling, affection" },
    { ch: "感谢", pi: "gǎnxiè", en: "to thank, to be grateful" },
    { ch: "干", pi: "gàn", en: "to do, to work" },
    { ch: "刚", pi: "gāng", en: "just" },
    { ch: "高速公路", pi: "gāosùgōnglù", en: "highway" },
    { ch: "胳膊", pi: "gēbo", en: "arm" },
    { ch: "各", pi: "gè", en: "each, every" },
    { ch: "工资", pi: "gōngzī", en: "salary, wage" },
    { ch: "公里", pi: "gōnglǐ", en: "kilometer" },
    { ch: "功夫", pi: "gōngfu", en: "Kung Fu, skill" },
    { ch: "共同", pi: "gòngtóng", en: "common, shared" },
    { ch: "购物", pi: "gòuwù", en: "to go shopping" },
    { ch: "够", pi: "gòu", en: "enough" },
    { ch: "估计", pi: "gūjì", en: "to estimate, to reckon" },
    { ch: "鼓励", pi: "gǔlì", en: "to encourage" },
    { ch: "故意", pi: "gùyì", en: "on purpose" },
    { ch: "顾客", pi: "gùkè", en: "customer" },
    { ch: "挂", pi: "guà", en: "to hang" },
    { ch: "关键", pi: "guānjiàn", en: "crucial, key" },
    { ch: "观众", pi: "guānzhòng", en: "audience, spectator" },
    { ch: "管理", pi: "guǎnlǐ", en: "to manage, management" },
    { ch: "光", pi: "guāng", en: "light" },
    { ch: "广播", pi: "guǎngbō", en: "broadcast" },
    { ch: "广告", pi: "guǎnggào", en: "advertisement" },
    { ch: "逛", pi: "guàng", en: "to stroll, to wander" },
    { ch: "规定", pi: "guīdìng", en: "rule, regulation" },
    { ch: "国籍", pi: "guójí", en: "nationality" },
    { ch: "国际", pi: "guójì", en: "international" },
    { ch: "果汁", pi: "guǒzhī", en: "fruit juice" },
    { ch: "过程", pi: "guòchéng", en: "process" },
    { ch: "海洋", pi: "hǎiyáng", en: "ocean" },
    { ch: "害羞", pi: "hàixiū", en: "shy" },
    { ch: "寒假", pi: "hánjià", en: "winter vacation" },
    { ch: "汗", pi: "hàn", en: "sweat" },
    { ch: "好处", pi: "hǎochu", en: "advantage, benefit" },
    { ch: "好像", pi: "hǎoxiàng", en: "to seem, to be like" },
    { ch: "号码", pi: "hàomǎ", en: "number" },
    { ch: "合格", pi: "hégé", en: "qualified, up to standard" },
    { ch: "合适", pi: "héshì", en: "suitable, appropriate" },
    { ch: "盒子", pi: "hézi", en: "box" },
    { ch: "后悔", pi: "hòuhuǐ", en: "to regret" },
    { ch: "厚", pi: "hòu", en: "thick" },
    { ch: "互联网", pi: "hùliánwǎng", en: "the internet" },
    { ch: "互相", pi: "hùxiāng", en: "mutually, each other" },
    { ch: "护士", pi: "hùshi", en: "nurse" },
    { ch: "怀疑", pi: "huáiyí", en: "to doubt, to suspect" },
    { ch: "回忆", pi: "huíyì", en: "to recall, to reminisce" },
    { ch: "活动", pi: "huódòng", en: "activity, to exercise" },
    { ch: "活泼", pi: "huópō", en: "lively, vivacious" },
    { ch: "火", pi: "huǒ", en: "fire" },
    { ch: "获得", pi: "huòdé", en: "to obtain, to gain" },
    { ch: "积极", pi: "jījí", en: "positive, active" },
    { ch: "积累", pi: "jīlěi", en: "to accumulate" },
    { ch: "基础", pi: "jīchǔ", en: "foundation, basis" },
    { ch: "激动", pi: "jīdòng", en: "excited" },
    { ch: "及时", pi: "jíshí", en: "timely, in time" },
    { ch: "即使", pi: "jíshǐ", en: "even if" },
    { ch: "寄", pi: "jì", en: "to mail" },
    { ch: "计划", pi: "jìhuà", en: "plan, to plan" },
    { ch: "记者", pi: "jìzhě", en: "journalist" },
    { ch: "技术", pi: "jìshù", en: "technology, skill" },
    { ch: "既然", pi: "jìrán", en: "since, as" },
    { ch: "继续", pi: "jìxù", en: "to continue" },
    { ch: "加班", pi: "jiābān", en: "to work overtime" },
    { ch: "加油站", pi: "jiāyóuzhàn", en: "gas station" },
    { ch: "家具", pi: "jiājù", en: "furniture" },
    { ch: "假", pi: "jiǎ", en: "fake, false" },
    { ch: "价格", pi: "jiàgé", en: "price" },
    { ch: "坚持", pi: "jiānchí", en: "to persist in, to insist on" },
    { ch: "减肥", pi: "jiǎnféi", en: "to lose weight" },
    { ch: "减少", pi: "jiǎnshǎo", en: "to reduce, to decrease" },
    { ch: "建议", pi: "jiànyì", en: "to suggest, suggestion" },
    { ch: "将来", pi: "jiānglái", en: "future" },
    { ch: "奖金", pi: "jiǎngjīn", en: "bonus" },
    { ch: "降低", pi: "jiàngdī", en: "to lower, to reduce" },
    { ch: "交", pi: "jiāo", en: "to hand over, to make friends" },
    { ch: "交流", pi: "jiāoliú", en: "to communicate, communication" },
    { ch: "交通", pi: "jiāotōng", en: "traffic" },
    { ch: "郊区", pi: "jiāoqū", en: "suburb, outskirts" },
    { ch: "骄傲", pi: "jiāo\'ào", en: "proud, arrogant" },
    { ch: "饺子", pi: "jiǎozi", en: "dumpling" },
    { ch: "教授", pi: "jiàoshòu", en: "professor" },
    { ch: "教育", pi: "jiàoyù", en: "education" },
    { ch: "接受", pi: "jiēshòu", en: "to accept" },
    { ch: "接着", pi: "jiēzhe", en: "to continue, to follow" },
    { ch: "节", pi: "jié", en: "festival, holiday" },
    { ch: "节约", pi: "jiéyuē", en: "to save, to economize" },
    { ch: "结果", pi: "jiéguǒ", en: "result, outcome" },
    { ch: "解释", pi: "jiěshì", en: "to explain, explanation" },
    { ch: "尽管", pi: "jǐnguǎn", en: "although, even though" },
    { ch: "紧张", pi: "jǐnzhāng", en: "nervous, tense" },
    { ch: "进行", pi: "jìnxíng", en: "to carry out, to conduct" },
    { ch: "禁止", pi: "jìnzhǐ", en: "to prohibit, to forbid" },
    { ch: "京剧", pi: "jīngjù", en: "Beijing opera" },
    { ch: "经济", pi: "jīngjì", en: "economy" },
    { ch: "经历", pi: "jīnglì", en: "to experience, experience" },
    { ch: "经验", pi: "jīngyàn", en: "experience" },
    { ch: "精彩", pi: "jīngcǎi", en: "wonderful, brilliant" },
    { ch: "景色", pi: "jǐngsè", en: "scenery, view" },
    { ch: "警察", pi: "jǐngchá", en: "police" },
    { ch: "竞争", pi: "jìngzhēng", en: "to compete, competition" },
    { ch: "竟然", pi: "jìngrán", en: "unexpectedly, to one's surprise" },
    { ch: "镜子", pi: "jìngzi", en: "mirror" },
    { ch: "究竟", pi: "jiūjìng", en: "after all, in the end" },
    { ch: "举", pi: "jǔ", en: "to lift, to raise" },
    { ch: "举办", pi: "jǔbàn", en: "to hold (a meeting, etc.)" },
    { ch: "举行", pi: "jǔxíng", en: "to hold (a meeting, etc.)" },
    { ch: "拒绝", pi: "jùjué", en: "to refuse" },
    { ch: "距离", pi: "jùlí", en: "distance" },
    { ch: "聚会", pi: "jùhuì", en: "party, gathering" },
    { ch: "开玩笑", pi: "kāiwánxiào", en: "to joke, to make fun of" },
    { ch: "开心", pi: "kāixīn", en: "happy" },
    { ch: "看法", pi: "kànfǎ", en: "opinion, point of view" },
    { ch: "考虑", pi: "kǎolǜ", en: "to consider" },
    { ch: "烤鸭", pi: "kǎoyā", en: "roast duck" },
    { ch: "科学", pi: "kēxué", en: "science" },
    { ch: "棵", pi: "kē", en: "measure word for plants" },
    { ch: "咳嗽", pi: "késou", en: "to cough" },
    { ch: "可怜", pi: "kělián", en: "pitiful, poor" },
    { ch: "可是", pi: "kěshì", en: "but, however" },
    { ch: "可惜", pi: "kěxī", en: "it\'s a pity, what a shame" },
    { ch: "客厅", pi: "kètīng", en: "living room" },
    { ch: "肯定", pi: "kěndìng", en: "definitely" },
    { ch: "空", pi: "kōng", en: "empty" },
    { ch: "空气", pi: "kōngqì", en: "air" },
    { ch: "恐怕", pi: "kǒngpà", en: "I\'m afraid that, perhaps" },
    { ch: "苦", pi: "kǔ", en: "bitter" },
    { ch: "矿泉水", pi: "kuàngquánshuǐ", en: "mineral water" },
    { ch: "困", pi: "kùn", en: "sleepy" },
    { ch: "困难", pi: "kùnnan", en: "difficulty" },
    { ch: "垃圾桶", pi: "lājītǒng", en: "trash can" },
    { ch: "拉", pi: "lā", en: "to pull" },
    { ch: "辣", pi: "là", en: "spicy" },
    { ch: "来不及", pi: "láibují", en: "there\'s not enough time" },
    { ch: "来得及", pi: "láidejí", en: "there\'s still time" },
    { ch: "来自", pi: "láizì", en: "to come from" },
    { ch: "懒", pi: "lǎn", en: "lazy" },
    { ch: "浪费", pi: "làngfèi", en: "to waste" },
    { ch: "浪漫", pi: "làngmàn", en: "romantic" },
    { ch: "老虎", pi: "lǎohǔ", en: "tiger" },
    { ch: "冷静", pi: "lěngjìng", en: "calm, cool" },
    { ch: "离婚", pi: "líhūn", en: "to divorce" },
    { ch: "礼拜天", pi: "lǐbàitiān", en: "Sunday" },
    { ch: "礼貌", pi: "lǐmào", en: "polite, courtesy" },
    { ch: "理发", pi: "lǐfà", en: "to have a haircut" },
    { ch: "理解", pi: "lǐjiě", en: "to understand" },
    { ch: "理想", pi: "lǐxiǎng", en: "ideal" },
    { ch: "力气", pi: "lìqi", en: "strength, effort" },
    { ch: "厉害", pi: "lìhai", en: "awesome, severe" },
    { ch: "俩", pi: "liǎ", en: "two (people)" },
    { ch: "连", pi: "lián", en: "even" },
    { ch: "联系", pi: "liánxì", en: "to contact, connection" },
    { ch: "凉快", pi: "liángkuai", en: "cool" },
    { ch: "零钱", pi: "língqián", en: "change (money)" },
    { ch: "另外", pi: "lìngwài", en: "in addition, besides" },
    { ch: "留", pi: "liú", en: "to stay, to leave (a message)" },
    { ch: "流利", pi: "liúlì", en: "fluent" },
    { ch: "流行", pi: "liúxíng", en: "popular" },
    { ch: "旅行", pi: "lǚxíng", en: "to travel" },
    { ch: "律师", pi: "lǜshī", en: "lawyer" },
    { ch: "乱", pi: "luàn", en: "messy, chaotic" },
    { ch: "麻烦", pi: "máfan", en: "troublesome, to trouble" },
    { ch: "马虎", pi: "mǎhu", en: "careless" },
    { ch: "满", pi: "mǎn", en: "full, filled" },
    { ch: "毛", pi: "máo", en: "hair, fur" },
    { ch: "毛巾", pi: "máojīn", en: "towel" },
    { ch: "美", pi: "měi", en: "beautiful" },
    { ch: "梦", pi: "mèng", en: "dream" },
    { ch: "密码", pi: "mìmǎ", en: "password" },
    { ch: "免费", pi: "miǎnfèi", en: "free (of charge)" },
    { ch: "秒", pi: "miǎo", en: "second" },
    { ch: "民族", pi: "mínzú", en: "ethnic group, nationality" },
    { ch: "母亲", pi: "mǔqīn", en: "mother" },
    { ch: "目的", pi: "mùdì", en: "purpose, aim" },
    { ch: "耐心", pi: "nàixīn", en: "patience" },
    { ch: "难道", pi: "nándào", en: "could it be that..." },
    { ch: "难受", pi: "nánshòu", en: "uncomfortable, sad" },
    { ch: "内", pi: "nèi", en: "inside" },
    { ch: "内容", pi: "nèiróng", en: "content" },
    { ch: "能力", pi: "nénglì", en: "ability, capability" },
    { ch: "年龄", pi: "niánlíng", en: "age" },
    { ch: "弄", pi: "nòng", en: "to do, to make" },
    { ch: "暖和", pi: "nuǎnhuo", en: "warm" },
    { ch: "偶尔", pi: "ǒu\'ěr", en: "occasionally" },
    { ch: "排队", pi: "páiduì", en: "to line up" },
    { ch: "排列", pi: "páiliè", en: "to arrange in order" },
    { ch: "判断", pi: "pànduàn", en: "to judge, judgment" },
    { ch: "陪", pi: "péi", en: "to accompany" },
    { ch: "批评", pi: "pīpíng", en: "to criticize, criticism" },
    { ch: "皮肤", pi: "pífū", en: "skin" },
    { ch: "脾气", pi: "píqi", en: "temper" },
    { ch: "篇", pi: "piān", en: "measure word for essays, articles" },
    { ch: "骗", pi: "piàn", en: "to cheat, to deceive" },
    { ch: "乒乓球", pi: "pīngpāngqiú", en: "table tennis" },
    { ch: "平时", pi: "píngshí", en: "normally" },
    { ch: "瓶子", pi: "píngzi", en: "bottle" },
    { ch: "破", pi: "pò", en: "broken, to break" },
    { ch: "葡萄", pi: "pútao", en: "grape" },
    { ch: "普遍", pi: "pǔbiàn", en: "universal, general" },
    { ch: "其次", pi: "qícì", en: "secondly" },
    { ch: "其中", pi: "qízhōng", en: "among, in" },
    { ch: "气候", pi: "qìhòu", en: "climate" },
    { ch: "千万", pi: "qiānwàn", en: "by all means, absolutely must" },
    { ch: "签证", pi: "qiānzhèng", en: "visa" },
    { ch: "敲", pi: "qiāo", en: "to knock" },
    { ch: "桥", pi: "qiáo", en: "bridge" },
    { ch: "巧克力", pi: "qiǎokèlì", en: "chocolate" },
    { ch: "亲戚", pi: "qīnqi", en: "relative" },
    { ch: "轻", pi: "qīng", en: "light" },
    { ch: "轻松", pi: "qīngsōng", en: "relaxed, easy" },
    { ch: "情况", pi: "qíngkuàng", en: "situation, circumstances" },
    { ch: "穷", pi: "qióng", en: "poor" },
    { ch: "区别", pi: "qūbié", en: "difference" },
    { ch: "取", pi: "qǔ", en: "to take, to get" },
    { ch: "全部", pi: "quánbù", en: "all, whole" },
    { ch: "缺点", pi: "quēdiǎn", en: "shortcoming, weakness" },
    { ch: "缺少", pi: "quēshǎo", en: "to lack, to be short of" },
    { ch: "却", pi: "què", en: "but, yet" },
    { ch: "确实", pi: "quèshí", en: "indeed, really" },
    { ch: "然而", pi: "rán\'ér", en: "however" },
    { ch: "热闹", pi: "rènao", en: "lively, bustling" },
    { ch: "任何", pi: "rènhé", en: "any, whatever" },
    { ch: "任务", pi: "rènwu", en: "task, mission" },
    { ch: "扔", pi: "rēng", en: "to throw" },
    { ch: "仍然", pi: "réngrán", en: "still, yet" },
    { ch: "日记", pi: "rìjì", en: "diary" },
    { ch: "入口", pi: "rùkǒu", en: "entrance" },
    { ch: "散步", pi: "sànbù", en: "to take a walk" },
    { ch: "森林", pi: "sēnlín", en: "forest" },
    { ch: "沙发", pi: "shāfā", en: "sofa" },
    { ch: "伤心", pi: "shāngxīn", en: "sad, grieved" },
    { ch: "商量", pi: "shāngliang", en: "to discuss, to consult" },
    { ch: "稍微", pi: "shāowēi", en: "a little, slightly" },
    { ch: "勺子", pi: "sháozi", en: "spoon" },
    { ch: "社会", pi: "shèhuì", en: "society" },
    { ch: "申请", pi: "shēnqǐng", en: "to apply for, application" },
    { ch: "深", pi: "shēn", en: "deep" },
    { ch: "甚至", pi: "shènzhì", en: "even" },
    { ch: "生活", pi: "shēnghuó", en: "life, to live" },
    { ch: "生命", pi: "shēngmìng", en: "life" },
    { ch: "生意", pi: "shēngyi", en: "business" },
    { ch: "省", pi: "shěng", en: "province, to save" },
    { ch: "剩", pi: "shèng", en: "to be left over, to remain" },
    { ch: "失败", pi: "shībài", en: "to fail, failure" },
    { ch: "失望", pi: "shīwàng", en: "disappointed" },
    { ch: "师傅", pi: "shīfu", en: "master worker" },
    { ch: "十分", pi: "shífēn", en: "very, fully" },
    { ch: "实际", pi: "shíjì", en: "actual, reality" },
    { ch: "实在", pi: "shízài", en: "really, honestly" },
    { ch: "使", pi: "shǐ", en: "to make, to cause" },
    { ch: "使用", pi: "shǐyòng", en: "to use" },
    { ch: "世纪", pi: "shìjì", en: "century" },
    { ch: "是否", pi: "shìfǒu", en: "whether, if" },
    { ch: "适合", pi: "shìhé", en: "to suit, to fit" },
    { ch: "适应", pi: "shìyìng", en: "to adapt, to get used to" },
    { ch: "收", pi: "shōu", en: "to receive, to accept" },
    { ch: "收入", pi: "shōurù", en: "income" },
    { ch: "收拾", pi: "shōushi", en: "to put in order, to tidy up" },
    { ch: "首都", pi: "shǒudū", en: "capital city" },
    { ch: "首先", pi: "shǒuxiān", en: "first of all" },
    { ch: "受不了", pi: "shòubuliǎo", en: "cannot bear, unbearable" },
    { ch: "受到", pi: "shòudào", en: "to receive" },
    { ch: "售货员", pi: "shòuhuòyuán", en: "shop assistant, salesclerk" },
    { ch: "输", pi: "shū", en: "to lose" },
    { ch: "熟悉", pi: "shúxī", en: "to be familiar with" },
    { ch: "数量", pi: "shùliàng", en: "quantity, amount" },
    { ch: "数字", pi: "shùzì", en: "number, digit" },
    { ch: "帅", pi: "shuài", en: "handsome" },
    { ch: "顺便", pi: "shùnbiàn", en: "conveniently, in passing" },
    { ch: "顺利", pi: "shùnlì", en: "smoothly, successfully" },
    { ch: "顺序", pi: "shùnxù", en: "order, sequence" },
    { ch: "说明", pi: "shuōmíng", en: "to explain, explanation" },
    { ch: "硕士", pi: "shuòshì", en: "Master\'s degree" },
    { ch: "死", pi: "sǐ", en: "to die" },
    { ch: "速度", pi: "sùdù", en: "speed" },
    { ch: "塑料袋", pi: "sùliàodài", en: "plastic bag" },
    { ch: "酸", pi: "suān", en: "sour" },
    { ch: "随便", pi: "suíbiàn", en: "casual, as one wishes" },
    { ch: "随着", pi: "suízhe", en: "along with, following" },
    { ch: "孙子", pi: "sūnzi", en: "grandson" },
    { ch: "所有", pi: "suǒyǒu", en: "all" },
    { ch: "台", pi: "tái", en: "measure word for machines" },
    { ch: "抬", pi: "tái", en: "to lift, to raise" },
    { ch: "态度", pi: "tàidu", en: "attitude" },
    { ch: "谈", pi: "tán", en: "to talk, to chat" },
    { ch: "弹钢琴", pi: "tángāngqín", en: "to play the piano" },
    { ch: "汤", pi: "tāng", en: "soup" },
    { ch: "糖", pi: "táng", en: "sugar, candy" },
    { ch: "躺", pi: "tǎng", en: "to lie down" },
    { ch: "趟", pi: "tàng", en: "measure word for trips" },
    { ch: "讨论", pi: "tǎolùn", en: "to discuss" },
    { ch: "讨厌", pi: "tǎoyàn", en: "to dislike, disgusting" },
    { ch: "特点", pi: "tèdiǎn", en: "characteristic, feature" },
    { ch: "提", pi: "tí", en: "to mention, to lift" },
    { ch: "提供", pi: "tígōng", en: "to provide, to supply" },
    { ch: "提前", pi: "tíqián", en: "in advance, ahead of time" },
    { ch: "提醒", pi: "tíxǐng", en: "to remind" },
    { ch: "填空", pi: "tiánkòng", en: "to fill in the blanks" },
    { ch: "条件", pi: "tiáojiàn", en: "condition, requirement" },
    { ch: "停", pi: "tíng", en: "to stop" },
    { ch: "挺", pi: "tǐng", en: "very, rather" },
    { ch: "通过", pi: "tōngguò", en: "to pass through, by means of" },
    { ch: "通知", pi: "tōngzhī", en: "to notify, notice" },
    { ch: "同情", pi: "tóngqíng", en: "to sympathize, sympathy" },
    { ch: "同时", pi: "tóngshí", en: "at the same time" },
    { ch: "推", pi: "tuī", en: "to push" },
    { ch: "推迟", pi: "tuīchí", en: "to postpone" },
    { ch: "脱", pi: "tuō", en: "to take off" },
    { ch: "袜子", pi: "wàzi", en: "socks" },
    { ch: "完全", pi: "wánquán", en: "completely, wholly" },
    { ch: "网球", pi: "wǎngqiú", en: "tennis" },
    { ch: "网站", pi: "wǎngzhàn", en: "website" },
    { ch: "往往", pi: "wǎngwǎng", en: "often, frequently" },
    { ch: "危险", pi: "wēixiǎn", en: "dangerous" },
    { ch: "味道", pi: "wèidào", en: "taste, flavor" },
    { ch: "温度", pi: "wēndù", en: "temperature" },
    { ch: "文章", pi: "wénzhāng", en: "article, essay" },
    { ch: "污染", pi: "wūrǎn", en: "pollution, to pollute" },
    { ch: "无", pi: "wú", en: "without, -less" },
    { ch: "无聊", pi: "wúliáo", en: "bored, boring" },
    { ch: "无论", pi: "wúlùn", en: "regardless of, no matter what" },
    { ch: "误会", pi: "wùhuì", en: "to misunderstand, misunderstanding" },
    { ch: "西红柿", pi: "xīhóngshì", en: "tomato" },
    { ch: "吸引", pi: "xīyǐn", en: "to attract" },
    { ch: "咸", pi: "xián", en: "salty" },
    { ch: "现金", pi: "xiànjīn", en: "cash" },
    { ch: "羡慕", pi: "xiànmù", en: "to envy, to admire" },
    { ch: "相反", pi: "xiāngfǎn", en: "opposite, contrary" },
    { ch: "相同", pi: "xiāngtóng", en: "same" },
    { ch: "香", pi: "xiāng", en: "fragrant" },
    { ch: "详细", pi: "xiángxì", en: "detailed" },
    { ch: "响", pi: "xiǎng", en: "to make a sound, loud" },
    { ch: "橡皮", pi: "xiàngpí", en: "eraser" },
    { ch: "消息", pi: "xiāoxi", en: "news, information" },
    { ch: "小吃", pi: "xiǎochī", en: "snack" },
    { ch: "小伙子", pi: "xiǎohuǒzi", en: "young man" },
    { ch: "小说", pi: "xiǎoshuō", en: "novel" },
    { ch: "效果", pi: "xiàoguǒ", en: "effect, result" },
    { ch: "笑话", pi: "xiàohua", en: "joke" },
    { ch: "心情", pi: "xīnqíng", en: "mood" },
    { ch: "辛苦", pi: "xīnkǔ", en: "hard, toilsome" },
    { ch: "信封", pi: "xìnfēng", en: "envelope" },
    { ch: "信息", pi: "xìnxī", en: "information, message" },
    { ch: "信心", pi: "xìnxīn", en: "confidence" },
    { ch: "兴奋", pi: "xīngfèn", en: "excited" },
    { ch: "行", pi: "xíng", en: "OK" },
    { ch: "醒", pi: "xǐng", en: "to wake up" },
    { ch: "幸福", pi: "xìngfú", en: "happy, happiness" },
    { ch: "性别", pi: "xìngbié", en: "gender" },
    { ch: "性格", pi: "xìnggé", en: "personality, character" },
    { ch: "修理", pi: "xiūlǐ", en: "to repair, to fix" },
    { ch: "许多", pi: "xǔduō", en: "many" },
    { ch: "学期", pi: "xuéqī", en: "semester" },
    { ch: "压力", pi: "yālì", en: "pressure, stress" },
    { ch: "牙膏", pi: "yágāo", en: "toothpaste" },
    { ch: "亚洲", pi: "Yàzhōu", en: "Asia" },
    { ch: "呀", pi: "ya", en: "ah, oh" },
    { ch: "严格", pi: "yángé", en: "strict" },
    { ch: "严重", pi: "yánzhòng", en: "serious, severe" },
    { ch: "研究", pi: "yánjiū", en: "to research, research" },
    { ch: "盐", pi: "yán", en: "salt" },
    { ch: "眼镜", pi: "yǎnjìng", en: "glasses" },
    { ch: "演出", pi: "yǎnchū", en: "performance, to perform" },
    { ch: "演员", pi: "yǎnyuán", en: "actor, actress" },
    { ch: "阳光", pi: "yángguāng", en: "sunlight" },
    { ch: "养成", pi: "yǎngchéng", en: "to cultivate, to form a habit" },
    { ch: "样子", pi: "yàngzi", en: "appearance, look" },
    { ch: "邀请", pi: "yāoqǐng", en: "to invite, invitation" },
    { ch: "要是", pi: "yàoshi", en: "if" },
    { ch: "钥匙", pi: "yàoshi", en: "key" },
    { ch: "也许", pi: "yěxǔ", en: "perhaps, maybe" },
    { ch: "叶子", pi: "yèzi", en: "leaf" },
    { ch: "页", pi: "yè", en: "page" },
    { ch: "一切", pi: "yíqiè", en: "all, everything" },
    { ch: "以", pi: "yǐ", en: "with, by" },
    { ch: "以为", pi: "yǐwéi", en: "to think, to believe (erroneously)" },
    { ch: "艺术", pi: "yìshù", en: "art" },
    { ch: "意见", pi: "yìjiàn", en: "opinion, suggestion" },
    { ch: "因此", pi: "yīncǐ", en: "therefore, so" },
    { ch: "引起", pi: "yǐnqǐ", en: "to cause, to lead to" },
    { ch: "印象", pi: "yìnxiàng", en: "impression" },
    { ch: "赢", pi: "yíng", en: "to win" },
    { ch: "应聘", pi: "yìngpìn", en: "to apply for a job" },
    { ch: "永远", pi: "yǒngyuǎn", en: "forever" },
    { ch: "勇敢", pi: "yǒnggǎn", en: "brave" },
    { ch: "优点", pi: "yōudiǎn", en: "advantage, merit" },
    { ch: "优秀", pi: "yōuxiù", en: "excellent, outstanding" },
    { ch: "幽默", pi: "yōumò", en: "humorous" },
    { ch: "尤其", pi: "yóuqí", en: "especially" },
    { ch: "由", pi: "yóu", en: "by, from" },
    { ch: "由于", pi: "yóuyú", en: "due to, because of" },
    { ch: "邮局", pi: "yóujú", en: "post office" },
    { ch: "友好", pi: "yǒuhǎo", en: "friendly" },
    { ch: "友谊", pi: "yǒuyì", en: "friendship" },
    { ch: "有趣", pi: "yǒuqù", en: "interesting" },
    { ch: "于是", pi: "yúshì", en: "so, therefore" },
    { ch: "愉快", pi: "yúkuài", en: "happy, cheerful" },
    { ch: "与", pi: "yǔ", en: "and, with" },
    { ch: "羽毛球", pi: "yǔmáoqiú", en: "badminton" },
    { ch: "语法", pi: "yǔfǎ", en: "grammar" },
    { ch: "语言", pi: "yǔyán", en: "language" },
    { ch: "预习", pi: "yùxí", en: "to preview (a lesson)" },
    { ch: "原来", pi: "yuánlái", en: "original, former" },
    { ch: "原谅", pi: "yuánliàng", en: "to forgive" },
    { ch: "原因", pi: "yuányīn", en: "reason, cause" },
    { ch: "约会", pi: "yuēhuì", en: "appointment, date" },
    { ch: "阅读", pi: "yuèdú", en: "to read" },
    { ch: "云", pi: "yún", en: "cloud" },
    { ch: "允许", pi: "yǔnxǔ", en: "to permit, to allow" },
    { ch: "杂志", pi: "zázhì", en: "magazine" },
    { ch: "咱们", pi: "zánmen", en: "we, us" },
    { ch: "暂时", pi: "zànshí", en: "temporary" },
    { ch: "脏", pi: "zāng", en: "dirty" },
    { ch: "责任", pi: "zérèn", en: "responsibility" },
    { ch: "增加", pi: "zēngjiā", en: "to increase" },
    { ch: "占线", pi: "zhànxiàn", en: "the line is busy" },
    { ch: "招聘", pi: "zhāopìn", en: "to recruit" },
    { ch: "照", pi: "zhào", en: "to look at (in a mirror), to take a photo" },
    { ch: "真正", pi: "zhēnzhèng", en: "real, genuine" },
    { ch: "整理", pi: "zhěnglǐ", en: "to tidy up" },
    { ch: "正常", pi: "zhèngcháng", en: "normal" },
    { ch: "正好", pi: "zhènghǎo", en: "just in time, just right" },
    { ch: "正确", pi: "zhèngquè", en: "correct, right" },
    { ch: "正式", pi: "zhèngshì", en: "formal, official" },
    { ch: "证明", pi: "zhèngmíng", en: "to prove, proof" },
    { ch: "之", pi: "zhī", en: "of (possessive particle)" },
    { ch: "支持", pi: "zhīchí", en: "to support" },
    { ch: "知识", pi: "zhīshi", en: "knowledge" },
    { ch: "直接", pi: "zhíjiē", en: "direct" },
    { ch: "值得", pi: "zhídé", en: "to be worth" },
    { ch: "职业", pi: "zhíyè", en: "occupation, profession" },
    { ch: "植物", pi: "zhíwù", en: "plant" },
    { ch: "只好", pi: "zhǐhǎo", en: "to have to, to have no choice but" },
    { ch: "只要", pi: "zhǐyào", en: "as long as" },
    { ch: "指", pi: "zhǐ", en: "to point at, to point to" },
    { ch: "至少", pi: "zhìshǎo", en: "at least" },
    { ch: "质量", pi: "zhìliàng", en: "quality" },
    { ch: "重", pi: "zhòng", en: "heavy" },
    { ch: "重点", pi: "zhòngdiǎn", en: "key point, emphasis" },
    { ch: "重视", pi: "zhòngshì", en: "to attach importance to" },
    { ch: "周围", pi: "zhōuwéi", en: "surroundings" },
    { ch: "主意", pi: "zhǔyi", en: "idea" },
    { ch: "祝贺", pi: "zhùhè", en: "to congratulate" },
    { ch: "著名", pi: "zhùmíng", en: "famous" },
    { ch: "专门", pi: "zhuānmén", en: "specialized" },
    { ch: "专业", pi: "zhuānyè", en: "major, specialty" },
    { ch: "转", pi: "zhuǎn", en: "to turn" },
    { ch: "赚", pi: "zhuàn", en: "to earn (money)" },
    { ch: "准确", pi: "zhǔnquè", en: "accurate, precise" },
    { ch: "准时", pi: "zhǔnshí", en: "on time, punctual" },
    { ch: "仔细", pi: "zǐxì", en: "careful" },
    { ch: "自然", pi: "zìrán", en: "nature, natural" },
    { ch: "自信", pi: "zìxìn", en: "self-confidence" },
    { ch: "总结", pi: "zǒngjié", en: "to sum up, summary" },
    { ch: "租", pi: "zū", en: "to rent" },
    { ch: "最好", pi: "zuìhǎo", en: "had better" },
    { ch: "尊重", pi: "zūnzhòng", en: "to respect" },
    { ch: "左右", pi: "zuǒyòu", en: "around, approximately" },
    { ch: "作家", pi: "zuòjiā", en: "writer" },
    { ch: "作用", pi: "zuòyòng", en: "effect, function" },
    { ch: "作者", pi: "zuòzhě", en: "author" },
    { ch: "座", pi: "zuò", en: "measure word for mountains, buildings" },
    { ch: "座位", pi: "zuòwèi", en: "seat" }
];

// --- Helper Functions ---
const getVancouverDateString = () => {
    const today = new Date();
    return today.toLocaleDateString('en-CA', { timeZone: 'America/Vancouver' });
};

const addDays = (date, days) => {
    const result = new Date(date);
    result.setDate(result.getDate() + days);
    return result;
};

const shuffleArray = (array) => {
  let currentIndex = array.length,  randomIndex;
  while (currentIndex !== 0) {
    randomIndex = Math.floor(Math.random() * currentIndex);
    currentIndex--;
    [array[currentIndex], array[randomIndex]] = [array[randomIndex], array[currentIndex]];
  }
  return array;
}

// --- SVG Icons ---
const PlusIcon = () => ( <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"/><path d="M12 5v14"/></svg> );
const ArrowLeftIcon = () => ( <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m12 19-7-7 7-7"/><path d="M19 12H5"/></svg> );
const LayersIcon = () => ( <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.84l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.84Z"/><path d="m22 17.65-8.58 3.9a2 2 0 0 1-1.66 0L3.2 17.65"/><path d="m22 12.65-8.58 3.9a2 2 0 0 1-1.66 0L3.2 12.65"/></svg> );
const CheckIcon = () => ( <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 9 17l-5-5"/></svg> );
const EditIcon = () => ( <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg> );
const TrashIcon = () => ( <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><path d="M10 11v6"/><path d="M14 11v6"/></svg> );
const RepeatIcon = () => ( <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 2.1l4 4-4 4"/><path d="M3 12.6l4-4-4-4"/><path d="M21 6.1H3"/><path d="M21 17.9H3"/><path d="M7 21.9l-4-4 4-4"/></svg> );
const BarChartIcon = () => ( <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="20" x2="12" y2="10"/><line x1="18" y1="20" x2="18" y2="4"/><line x1="6" y1="20" x2="6" y2="16"/></svg> );
const LogoutIcon = () => ( <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg> );

// --- Main App Component ---
export default function App() {
    // --- State Management ---
    const [currentUser, setCurrentUser] = useState(null);
    const [view, setView] = useState('decks');
    const [decks, setDecks] = useState([]);
    const [cards, setCards] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    const [currentDeckId, setCurrentDeckId] = useState(null);
    const [deckSessions, setDeckSessions] = useState([]);
    
    const [reviewQueue, setReviewQueue] = useState([]);
    const [currentCardIndex, setCurrentCardIndex] = useState(0);
    const [isFlipped, setIsFlipped] = useState(false);
    const [progressCount, setProgressCount] = useState(0);
    const [initialQueueSize, setInitialQueueSize] = useState(0);
    const [isPracticeMode, setIsPracticeMode] = useState(false);
    const [sessionStartTime, setSessionStartTime] = useState(null);

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isDeleteDeckModalOpen, setIsDeleteDeckModalOpen] = useState(false);
    const [deckToDelete, setDeckToDelete] = useState(null);
    
    const [newDeckName, setNewDeckName] = useState('');
    const [newWordsPerDay, setNewWordsPerDay] = useState(20);
    const [reviewWordsPerDay, setReviewWordsPerDay] = useState(50);

    const [frontCard, setFrontCard] = useState('');
    const [backCard, setBackCard] = useState('');
    
    const [toastMessage, setToastMessage] = useState('');

    // Firebase state
    const [db, setDb] = useState(null);
    const [authUserId, setAuthUserId] = useState(null);
    
    // --- Firebase Initialization and Auth ---
    useEffect(() => {
        try {
            const firebaseConfig = JSON.parse(typeof __firebase_config !== 'undefined' ? __firebase_config : '{}');
            if (!firebaseConfig.apiKey) { console.error("Firebase config not found."); return; }
            const app = initializeApp(firebaseConfig);
            const firestore = getFirestore(app);
            const auth = getAuth(app);
            setDb(firestore);
            
            onAuthStateChanged(auth, async (user) => {
                if (user) {
                    setAuthUserId(user.uid);
                } else {
                    await signInAnonymously(auth);
                }
                setIsLoading(false);
            });
        } catch (error) {
            console.error("Error initializing Firebase:", error);
            setIsLoading(false);
        }
    }, []);

    // --- Data Fetching & User Provisioning ---
    useEffect(() => {
        if (!db || !authUserId || !currentUser) return;
        
        const appId = typeof __app_id !== 'undefined' ? __app_id : 'default-app-id';

        const decksQuery = collection(db, 'artifacts', appId, 'users', authUserId, 'decks');
        const cardsQuery = collection(db, 'artifacts', appId, 'users', authUserId, 'cards');

        const provisionNewUser = async (existingDecks) => {
             const deckSettings = { 
                 "HSK 2": { new: 25, review: 25, vocab: hsk2Vocabulary }, 
                 "HSK 3": { new: 15, review: 30, vocab: hsk3Vocabulary }, 
                 "HSK 4": { new: 20, review: 50, vocab: hsk4Vocabulary },
                 "Complete": { new: 20, review: 50, vocab: [] } 
             };
             
             const batch = writeBatch(db);

             for(const name of Object.keys(deckSettings)) {
                 const deckExists = existingDecks.some(d => d.name === name);
                 if (!deckExists) {
                     const settings = deckSettings[name];
                     const newDeckRef = doc(decksQuery);
                     batch.set(newDeckRef, { name, createdAt: Timestamp.now(), newWordsPerDay: settings.new, reviewWordsPerDay: settings.review, lastStudied: null, sessionState: null });
                    
                     const vocab = settings.vocab;
                     vocab.forEach(word => {
                         const cardData = { deckId: newDeckRef.id, front: word.ch, back: `${word.pi}\n${word.en}`, isNew: true, difficulty: 0.5, stability: 0, lapseDates: [], dueDate: Timestamp.fromDate(new Date()), createdAt: Timestamp.now() };
                         const newCardRef = doc(cardsQuery);
                         batch.set(newCardRef, cardData);
                     });
                 }
             }
             await batch.commit();
        };

        const unsubscribeDecks = onSnapshot(decksQuery, async (snapshot) => {
            const currentDecks = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            if (snapshot.docs.length < 4) {
                await provisionNewUser(currentDecks);
            }
            setDecks(currentDecks);
            setIsLoading(false);
        });

        const unsubscribeCards = onSnapshot(cardsQuery, (snapshot) => {
            setCards(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
        });

        return () => {
            unsubscribeDecks();
            unsubscribeCards();
        };
    }, [db, authUserId, currentUser]);


    // --- Memoized Deck Counts ---
    const deckCounts = useMemo(() => {
        const counts = {};
        const todayVancouverStr = getVancouverDateString();

        decks.forEach(deck => {
            counts[deck.id] = { new: 0, due: 0, studiedToday: deck.lastStudied === todayVancouverStr, sessionInProgress: deck.sessionState && deck.sessionState.date === todayVancouverStr };
        });

        cards.forEach(card => {
            if (card.deckId && counts[card.deckId]) {
                 if (card.isNew) {
                    counts[card.deckId].new++;
                } else if (card.dueDate?.toDate) {
                    const dueDateStr = card.dueDate.toDate().toLocaleDateString('en-CA', { timeZone: 'America/Vancouver' });
                    if (dueDateStr <= todayVancouverStr) {
                       counts[card.deckId].due++;
                    }
                }
            }
        });
        return counts;
    }, [cards, decks]);
    
    // --- Core Functions ---
    const handleLogin = (user) => {
        setCurrentUser(user);
    }
    const handleLogout = () => {
        setCurrentUser(null);
    }

    const handleAddDeck = async () => {
        if (newDeckName.trim() === '' || !db || !authUserId) return;
        const appId = typeof __app_id !== 'undefined' ? __app_id : 'default-app-id';
        try {
            await addDoc(collection(db, 'artifacts', appId, 'users', authUserId, 'decks'), {
                name: newDeckName, createdAt: Timestamp.now(), newWordsPerDay: parseInt(newWordsPerDay, 10) || 20,
                reviewWordsPerDay: parseInt(reviewWordsPerDay, 10) || 50, lastStudied: null, sessionState: null
            });
            setNewDeckName(''); setNewWordsPerDay(20); setReviewWordsPerDay(50); setIsModalOpen(false);
        } catch (error) { console.error("Error adding deck: ", error); }
    };

    const handleDeleteDeck = async () => {
        if (!db || !authUserId || !deckToDelete) return;
        const appId = typeof __app_id !== 'undefined' ? __app_id : 'default-app-id';
        try {
            const cardsRef = collection(db, 'artifacts', appId, 'users', authUserId, 'cards');
            const q = query(cardsRef, where("deckId", "==", deckToDelete.id));
            const cardsSnapshot = await getDocs(q);
            const batch = writeBatch(db);
            cardsSnapshot.forEach((doc) => { batch.delete(doc.ref); });
            const deckRef = doc(db, 'artifacts', appId, 'users', authUserId, 'decks', deckToDelete.id);
            batch.delete(deckRef);
            await batch.commit();
            setToastMessage(`Deck "${deckToDelete.name}" deleted.`);
            setTimeout(() => setToastMessage(''), 3000);
            setDeckToDelete(null); setIsDeleteDeckModalOpen(false); setView('decks');
        } catch (error) { console.error("Error deleting deck: ", error); }
    };

    const handleDeleteCard = async (cardId) => {
        if (!db || !authUserId || !cardId) return;
        const appId = typeof __app_id !== 'undefined' ? __app_id : 'default-app-id';
        try {
            await deleteDoc(doc(db, 'artifacts', appId, 'users', authUserId, 'cards', cardId));
            setToastMessage("Card deleted!");
            setTimeout(() => setToastMessage(''), 2000);
        } catch (error) { console.error("Error deleting card: ", error); }
    };
    
    const startReview = async (deckId) => {
        const deck = decks.find(d => d.id === deckId);
        if (!deck) return;
        
        const todayVancouverStr = getVancouverDateString();

        if (deck.sessionState && deck.sessionState.date === todayVancouverStr) {
            // Resume session
            setReviewQueue(deck.sessionState.queue.map(c => ({...c, dueDate: c.dueDate.toDate(), createdAt: c.createdAt.toDate()})));
            setInitialQueueSize(deck.sessionState.initialSize);
            setProgressCount(deck.sessionState.progress);
            setCurrentCardIndex(deck.sessionState.index);
            setSessionStartTime(Date.now() - (deck.sessionState.timeElapsed || 0));
        } else {
             if (deck.lastStudied === todayVancouverStr) {
                 setToastMessage("You've already studied this deck today.");
                 setTimeout(() => setToastMessage(''), 3000);
                 return;
             }
            const { newWordsPerDay = 20, reviewWordsPerDay = 50 } = deck;
            const dueCards = cards.filter(c => c.deckId === deckId && !c.isNew && c.dueDate?.toDate && c.dueDate.toDate().toLocaleDateString('en-CA', { timeZone: 'America/Vancouver' }) <= todayVancouverStr).sort((a,b) => a.dueDate.seconds - b.dueDate.seconds);
            const newCards = cards.filter(c => c.deckId === deckId && c.isNew).sort((a,b) => a.createdAt.seconds - b.createdAt.seconds);
            const finalQueue = shuffleArray([...dueCards.slice(0, reviewWordsPerDay), ...newCards.slice(0, newWordsPerDay)]);

            if (finalQueue.length === 0) {
                setToastMessage("No new or due cards in this deck today!");
                setTimeout(() => setToastMessage(''), 3000);
                return;
            }

            setReviewQueue(finalQueue);
            setInitialQueueSize(finalQueue.length);
            setProgressCount(0);
            setCurrentCardIndex(0);
            setSessionStartTime(Date.now());
        }

        setIsPracticeMode(false);
        setCurrentDeckId(deckId);
        setIsFlipped(false);
        setView('review');
    };

    const startPractice = (deckId) => {
        const learnedCards = cards.filter(c => c.deckId === deckId && !c.isNew);
        if (learnedCards.length > 0) {
            setSessionStartTime(Date.now());
            setIsPracticeMode(true); setReviewQueue(shuffleArray(learnedCards)); setInitialQueueSize(0); setProgressCount(0);
            setCurrentDeckId(deckId); setCurrentCardIndex(0); setIsFlipped(false); setView('review');
        } else {
            setToastMessage("No learned cards to practice yet.");
            setTimeout(() => setToastMessage(''), 3000);
        }
    };
    
    const recordSession = async (wasCompleted) => {
        if (!db || !authUserId || !currentDeckId || !sessionStartTime ) return;
    
        const timeSpentInSeconds = Math.round((Date.now() - sessionStartTime) / 1000);
        
        if (timeSpentInSeconds < 3 && !isPracticeMode) { setSessionStartTime(null); return; }
    
        const appId = typeof __app_id !== 'undefined' ? __app_id : 'default-app-id';
        const sessionsRef = collection(db, 'artifacts', appId, 'users', authUserId, 'decks', currentDeckId, 'studySessions');
    
        await addDoc(sessionsRef, {
            date: Timestamp.now(), durationSeconds: timeSpentInSeconds, 
            cardsReviewed: isPracticeMode ? reviewQueue.length : progressCount,
            newCards: isPracticeMode ? 0 : reviewQueue.slice(0, initialQueueSize).filter(c => c.isNew).length, 
            wasCompleted,
            type: isPracticeMode ? 'practice' : 'study'
        });
    
        setSessionStartTime(null);
    };

    useEffect(() => {
        if (view !== 'review' && sessionStartTime) {
            recordSession(false);
        }
    }, [view]);

    useEffect(() => {
        const endSession = async () => {
            if (!db || !authUserId || !currentDeckId) return;
            const appId = typeof __app_id !== 'undefined' ? __app_id : 'default-app-id';
            const deckRef = doc(db, 'artifacts', appId, 'users', authUserId, 'decks', currentDeckId);
            
            await updateDoc(deckRef, { 
                lastStudied: getVancouverDateString(),
                sessionState: null 
            });
            
            if (sessionStartTime) recordSession(true);
        };
        if (reviewQueue.length > 0 && currentCardIndex >= reviewQueue.length) {
           if(sessionStartTime) recordSession(true);
           if(!isPracticeMode) endSession();
        }
    }, [currentCardIndex, reviewQueue.length]);

     useEffect(() => {
        if (view === 'review' && !isPracticeMode && sessionStartTime && currentDeckId && db && authUserId) {
            const persistState = async () => {
                const timeElapsed = Date.now() - sessionStartTime;
                const sessionState = {
                    queue: reviewQueue,
                    index: currentCardIndex,
                    progress: progressCount,
                    initialSize: initialQueueSize,
                    date: getVancouverDateString(),
                    timeElapsed
                };
                const appId = typeof __app_id !== 'undefined' ? __app_id : 'default-app-id';
                const deckRef = doc(db, 'artifacts', appId, 'users', authUserId, 'decks', currentDeckId);
                await updateDoc(deckRef, { sessionState });
            };
            persistState();
        }
    }, [currentCardIndex, progressCount, reviewQueue]);


    const processAnswer = (rating) => {
        if (!db || !authUserId) return;

        setIsFlipped(false);

        setTimeout(async () => {
            const card = reviewQueue[currentCardIndex];
            let updatedCardData = { ...card };
    
            if (rating === 'good' || rating === 'easy') {
                 if (!isPracticeMode) {
                    setProgressCount(prev => prev + 1);
                    let { isNew, stability = 0, difficulty = 0.5 } = card;
                    let newStability, newDifficulty;
                    if (isNew) {
                        newDifficulty = difficulty + (0.15 - ({'good': 0, 'easy': -0.1}[rating]));
                        newStability = {'good': 4, 'easy': 7}[rating];
                    } else {
                        const easeFactor = Math.max(1.3, 2.5 - difficulty);
                        const performanceMultiplier = {'good': 1.5, 'easy': 2}[rating];
                        newStability = stability * (1 + (easeFactor - 1) * performanceMultiplier);
                        newDifficulty = difficulty + ({'good': 0, 'easy': -0.08}[rating]);
                    }
                    
                    updatedCardData.difficulty = Math.max(0, Math.min(1, newDifficulty));
                    updatedCardData.stability = newStability;
                    updatedCardData.dueDate = Timestamp.fromDate(addDays(new Date(), Math.max(1, Math.round(newStability))));
                    updatedCardData.isNew = false;
    
                    const appId = typeof __app_id !== 'undefined' ? __app_id : 'default-app-id';
                    await setDoc(doc(db, 'artifacts', appId, 'users', authUserId, 'cards', card.id), updatedCardData, { merge: true });
                }
                setCurrentCardIndex(currentCardIndex + 1);
            } else { // 'again' or 'hard'
                if (rating === 'again' && !card.isNew && !isPracticeMode) {
                    const newLapseDates = [...(card.lapseDates || []), Timestamp.now()];
                    updatedCardData.lapseDates = newLapseDates;
                    const appId = typeof __app_id !== 'undefined' ? __app_id : 'default-app-id';
                    await setDoc(doc(db, 'artifacts', appId, 'users', authUserId, 'cards', card.id), { lapseDates: newLapseDates }, { merge: true });
                }
    
                const tempQueue = reviewQueue.filter((_, index) => index !== currentCardIndex);
                const remainingCardsCount = tempQueue.length - currentCardIndex;
                let randomOffset = (rating === 'again') ? Math.floor(Math.random() * 4) + 1 : Math.floor(Math.random() * 5) + 4;
                const insertionIndex = currentCardIndex + Math.min(randomOffset, remainingCardsCount + 1);
                tempQueue.splice(insertionIndex, 0, card);
                setReviewQueue(tempQueue);
            }
        }, 350);
    };

    const showDeckStats = async (deckId) => {
        if (!db || !authUserId) return;
        const appId = typeof __app_id !== 'undefined' ? __app_id : 'default-app-id';
        const sessionsQuery = query(collection(db, 'artifacts', appId, 'users', authUserId, 'decks', deckId, 'studySessions'), orderBy('date', 'desc'), limit(30));
        const snapshot = await getDocs(sessionsQuery);
        const sessions = snapshot.docs.map(doc => ({id: doc.id, ...doc.data()}));
        setDeckSessions(sessions);
        setCurrentDeckId(deckId);
        setView('deckStats');
    };

    // --- Render Logic ---
    if (isLoading || !authUserId) {
        return <div className="bg-gray-900 text-gray-500 min-h-screen flex items-center justify-center">Initializing...</div>;
    }

    if (!currentUser) {
        return <LoginScreen onLogin={handleLogin} />;
    }

    const renderDecks = () => {
        const deckOrder = ["HSK 2", "HSK 3", "HSK 4", "Complete"];
        const sortedDecks = [...decks].sort((a, b) => {
            const indexA = deckOrder.indexOf(a.name);
            const indexB = deckOrder.indexOf(b.name);
            if (indexA !== -1 && indexB !== -1) return indexA - indexB;
            if (indexA !== -1) return -1; if (indexB !== -1) return 1;
            if (a.createdAt && b.createdAt) return a.createdAt.seconds - b.createdAt.seconds;
            return 0;
        });
        
        return (
            <div className="p-4 md:p-8">
                <div className="flex justify-between items-center mb-6">
                    <h1 className="text-3xl font-bold text-gray-100">Decks</h1>
                    <div className="flex items-center gap-4">
                        <button onClick={() => setIsModalOpen(true)} className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg flex items-center transition-colors shadow-lg">
                            <PlusIcon /> <span className="ml-2 hidden sm:inline">New Deck</span>
                        </button>
                         <button onClick={handleLogout} className="p-2 text-gray-400 hover:text-white hover:bg-gray-700 rounded-full" aria-label="Logout"><LogoutIcon /></button>
                    </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    {sortedDecks.map(deck => {
                        const counts = deckCounts[deck.id] || {};
                        const isStudiedToday = counts.studiedToday;
                        const sessionInProgress = counts.sessionInProgress;
                        return (
                            <div key={deck.id} className={`bg-gray-800 p-6 rounded-2xl shadow-lg transition-all relative border border-gray-700 ${isStudiedToday && !sessionInProgress ? 'opacity-50' : 'hover:shadow-blue-500/20 hover:border-blue-500/50'}`}>
                                <div onClick={isStudiedToday && !sessionInProgress ? undefined : () => startReview(deck.id)} className={isStudiedToday && !sessionInProgress ? 'cursor-default' : 'cursor-pointer'}>
                                    <div className="flex items-center mb-4"><LayersIcon /> <h2 className="text-xl font-semibold text-white ml-3">{deck.name}</h2></div>
                                    <div className="flex justify-around text-gray-400">
                                        <div className="text-center"><p className="text-2xl font-bold text-blue-400">{isStudiedToday && !sessionInProgress ? '-' : (counts.new || 0)}</p><p className="text-sm">New</p></div>
                                        <div className="text-center"><p className="text-2xl font-bold text-green-400">{isStudiedToday && !sessionInProgress ? '-' : (counts.due || 0)}</p><p className="text-sm">Due</p></div>
                                    </div>
                                    {sessionInProgress && <div className="text-center text-yellow-400 font-semibold mt-3">Session in progress...</div>}
                                     {isStudiedToday && !sessionInProgress && <div className="text-center text-green-400 font-semibold mt-3">Completed for today!</div>}
                                </div>
                                 <div className="mt-4 flex gap-2">
                                    {sessionInProgress ? (
                                        <button onClick={() => startReview(deck.id)} className="w-full bg-yellow-500 hover:bg-yellow-600 text-white font-bold py-2 rounded-lg transition-colors">Resume</button>
                                    ) : (
                                        <button onClick={() => startPractice(deck.id)} className="w-full bg-gray-600 hover:bg-gray-700 text-white font-bold py-2 rounded-lg transition-colors flex items-center justify-center gap-2"> <RepeatIcon /> Practice</button>
                                    )}
                                </div>
                                <div className="absolute top-3 right-3 flex gap-2">
                                     <button onClick={() => showDeckStats(deck.id)} className="p-2 text-gray-500 hover:text-white rounded-full hover:bg-gray-700 transition-colors" aria-label={`Stats for ${deck.name}`}><BarChartIcon /></button>
                                    <button onClick={() => { setCurrentDeckId(deck.id); setFrontCard(''); setBackCard(''); setView('editDeck'); }} className="p-2 text-gray-500 hover:text-white rounded-full hover:bg-gray-700 transition-colors" aria-label={`Edit ${deck.name} deck`}><EditIcon /></button>
                                </div>
                            </div>
                        )
                    })}
                    {decks.length === 0 && <div className="col-span-full text-center py-10 bg-gray-800 rounded-2xl border border-gray-700"><p className="text-gray-500">No decks yet. Create one to get started!</p></div>}
                </div>
            </div>
        );
    };
    
    const renderReview = () => {
        if (reviewQueue.length === 0 || currentCardIndex >= reviewQueue.length) {
            return (
                <div className="flex flex-col items-center justify-center h-full p-4 text-center">
                    <CheckIcon /> <h2 className="text-2xl font-bold mt-4 text-white">All done!</h2>
                    <p className="text-gray-400 mt-2">You've completed all cards for this session.</p>
                    <button onClick={() => setView('decks')} className="mt-6 bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-6 rounded-lg transition-colors">Back to Decks</button>
                </div>
            );
        }
        const card = reviewQueue[currentCardIndex];
        const deckName = decks.find(d => d.id === currentDeckId)?.name || '...';
        const remainingCards = reviewQueue.slice(currentCardIndex);
        const remainingNew = remainingCards.filter(c => c.isNew).length;
        const remainingDue = remainingCards.length - remainingNew;
        const progressPercent = initialQueueSize > 0 ? (progressCount / initialQueueSize) * 100 : 0;

        return (
            <div className="p-4 md:p-8 flex flex-col h-full">
                <div className="flex items-center mb-4 text-gray-400">
                    <button onClick={() => setView('decks')} className="p-2 rounded-full hover:bg-gray-800 mr-2"><ArrowLeftIcon /></button>
                    <h1 className="text-xl font-bold">{deckName} {isPracticeMode && <span className="text-yellow-400">(Practice)</span>}</h1>
                </div>
                {!isPracticeMode && <div className="w-full bg-gray-700 rounded-full h-2 mb-4"><div className="bg-blue-600 h-2 rounded-full" style={{ width: `${progressPercent}%` }}></div></div>}
                <div className="flex justify-center gap-6 mb-4 text-sm">
                    <span className="text-blue-400 font-semibold">New: {remainingNew}</span> <span className="text-green-400 font-semibold">Review: {remainingDue}</span> <span className="text-gray-400">Total: {remainingCards.length}</span>
                </div>
                <div className="flex-grow flex flex-col justify-center items-center pb-28">
                    <div onClick={() => setIsFlipped(!isFlipped)} className="w-full max-w-2xl aspect-[3/2] bg-gray-800 rounded-2xl shadow-2xl p-8 flex justify-center items-center cursor-pointer perspective-1000 border border-gray-700">
                       <div className={`relative w-full h-full transition-transform duration-700 transform-style-preserve-3d ${isFlipped ? 'rotate-y-180' : ''}`}>
                            <div className="absolute w-full h-full backface-hidden flex justify-center items-center"><p className="text-5xl md:text-6xl text-center font-semibold text-white">{card.front}</p></div>
                            <div className="absolute w-full h-full backface-hidden rotate-y-180 flex justify-center items-center"><p className="text-2xl md:text-3xl text-center font-medium text-gray-200 whitespace-pre-line">{card.back}</p></div>
                       </div>
                    </div>
                    {!isFlipped && <button onClick={() => setIsFlipped(true)} className="mt-8 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-8 rounded-lg transition-colors shadow-lg">Show Answer</button>}
                </div>
                {isFlipped && (
                    <div className="fixed bottom-0 left-0 right-0 bg-gray-900/80 backdrop-blur-sm border-t border-gray-700 p-4">
                        <div className="grid grid-cols-4 gap-2 md:gap-4 max-w-xl mx-auto">
                           <button onClick={() => processAnswer('again')} className="bg-red-600 hover:bg-red-700 text-white font-bold py-3 px-4 rounded-lg transition-colors shadow-md">Again</button>
                           <button onClick={() => processAnswer('hard')} className="bg-orange-500 hover:bg-orange-600 text-white font-bold py-3 px-4 rounded-lg transition-colors shadow-md">Hard</button>
                           <button onClick={() => processAnswer('good')} className="bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-4 rounded-lg transition-colors shadow-md">Good</button>
                           <button onClick={() => processAnswer('easy')} className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-lg transition-colors shadow-md">Easy</button>
                        </div>
                    </div>
                )}
            </div>
        );
    };

    const EditDeckView = () => {
        const deck = decks.find(d => d.id === currentDeckId);
        const [currentNewWords, setCurrentNewWords] = useState(deck?.newWordsPerDay || 20);
        const [currentReviewWords, setCurrentReviewWords] = useState(deck?.reviewWordsPerDay || 50);
        useEffect(() => { if (deck) { setCurrentNewWords(deck.newWordsPerDay || 20); setCurrentReviewWords(deck.reviewWordsPerDay || 50); } }, [deck]);
        if (!deck) return <div className="flex h-full items-center justify-center text-gray-400"><p>Loading deck...</p></div>;
        const deckCards = cards.filter(card => card.deckId === currentDeckId);

        const handleQuickAddCard = async (e) => {
            e.preventDefault();
            if (frontCard.trim() === '' || backCard.trim() === '' || !currentDeckId || !db || !authUserId) return;
            const appId = typeof __app_id !== 'undefined' ? __app_id : 'default-app-id';
            try {
                await addDoc(collection(db, 'artifacts', appId, 'users', authUserId, 'cards'), {
                    deckId: currentDeckId, front: frontCard, back: backCard, isNew: true, difficulty: 0.5, stability: 0,
                    lapseDates: [], dueDate: Timestamp.fromDate(new Date()), createdAt: Timestamp.now()
                });
                setFrontCard(''); setBackCard(''); setToastMessage("Card added!"); setTimeout(() => setToastMessage(''), 2000);
            } catch(error) { console.error("Error adding card in edit mode: ", error); }
        };
        const handleUpdateDeckSettings = async (e) => {
            e.preventDefault();
            if (!db || !authUserId || !currentDeckId) return;
            const appId = typeof __app_id !== 'undefined' ? __app_id : 'default-app-id';
            try {
                await updateDoc(doc(db, 'artifacts', appId, 'users', authUserId, 'decks', currentDeckId), {
                    newWordsPerDay: parseInt(currentNewWords, 10), reviewWordsPerDay: parseInt(currentReviewWords, 10)
                });
                setToastMessage("Deck settings saved!"); setTimeout(() => setToastMessage(''), 2000);
            } catch (error) { console.error("Error updating deck settings: ", error); }
        };

        return (
            <div className="p-4 md:p-8">
                <div className="flex items-center mb-6"><button onClick={() => setView('decks')} className="p-2 rounded-full hover:bg-gray-800 mr-2"><ArrowLeftIcon /></button><h1 className="text-3xl font-bold text-gray-100">Edit: {deck.name}</h1></div>
                <div className="mb-8">
                    <h2 className="text-xl font-semibold text-white mb-4">Deck Settings</h2>
                    <form onSubmit={handleUpdateDeckSettings} className="bg-gray-800 p-6 rounded-xl shadow-lg flex flex-col sm:flex-row gap-4 items-end border border-gray-700">
                         <div className="flex-1 w-full"><label htmlFor="new-words" className="block text-gray-400 text-sm font-bold mb-2">New Words Per Day</label><input id="new-words" type="number" value={currentNewWords} onChange={e => setCurrentNewWords(e.target.value)} className="w-full bg-gray-900 text-white rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-500"/></div>
                        <div className="flex-1 w-full"><label htmlFor="review-words" className="block text-gray-400 text-sm font-bold mb-2">Review Words Per Day</label><input id="review-words" type="number" value={currentReviewWords} onChange={e => setCurrentReviewWords(e.target.value)} className="w-full bg-gray-900 text-white rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-500"/></div>
                        <button type="submit" className="w-full sm:w-auto bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-6 rounded-lg transition-colors">Save</button>
                    </form>
                </div>
                <div className="mb-8">
                    <h2 className="text-xl font-semibold text-white mb-4">Add a New Card</h2>
                    <form onSubmit={handleQuickAddCard} className="bg-gray-800 p-6 rounded-xl shadow-lg flex flex-col sm:flex-row gap-4 items-end border border-gray-700">
                        <div className="flex-1 w-full"><label htmlFor="edit-front" className="block text-gray-400 text-sm font-bold mb-2">Front</label><textarea id="edit-front" value={frontCard} onChange={e => setFrontCard(e.target.value)} className="w-full bg-gray-900 text-white rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-500 h-24 resize-none" placeholder="Add front text..."/></div>
                        <div className="flex-1 w-full"><label htmlFor="edit-back" className="block text-gray-400 text-sm font-bold mb-2">Back</label><textarea id="edit-back" value={backCard} onChange={e => setBackCard(e.target.value)} className="w-full bg-gray-900 text-white rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-500 h-24 resize-none" placeholder="Add back text..."/></div>
                        <button type="submit" className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-lg transition-colors">Add</button>
                    </form>
                </div>
                <div className="mb-8">
                    <h2 className="text-xl font-semibold text-white mb-4">Cards in this Deck ({deckCards.length})</h2>
                    <div className="space-y-3 max-h-[40vh] overflow-y-auto pr-2">
                        {deckCards.length > 0 ? deckCards.map(card => (
                            <div key={card.id} className="bg-gray-800 border border-gray-700 p-4 rounded-lg flex justify-between items-center animate-fade-in">
                                <div className="flex-1 mr-4 overflow-hidden"><p className="text-white truncate">{card.front}</p><p className="text-gray-400 text-sm truncate">{card.back}</p></div>
                                <button onClick={() => handleDeleteCard(card.id)} className="p-2 text-gray-500 hover:text-red-500 rounded-full hover:bg-gray-700 transition-colors" aria-label={`Delete card ${card.front}`}><TrashIcon /></button>
                            </div>
                        )) : <div className="text-center text-gray-500 py-6 bg-gray-800 rounded-lg border border-gray-700"><p>No cards in this deck yet. Add one above!</p></div>}
                    </div>
                </div>
                <div className="mt-12 pt-8 border-t border-red-500/30">
                    <h2 className="text-xl font-semibold text-red-400 mb-4">Danger Zone</h2>
                    <div className="bg-gray-800 p-6 rounded-xl border border-red-500/30 flex justify-between items-center">
                        <div><h3 className="font-bold text-white">Delete this deck</h3><p className="text-gray-400 text-sm">Once you delete a deck, there is no going back.</p></div>
                        <button onClick={() => { setDeckToDelete(deck); setIsDeleteDeckModalOpen(true); }} className="bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded-lg transition-colors">Delete Deck</button>
                    </div>
                </div>
            </div>
        );
    };

    const renderModal = () => (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center p-4 z-50 transition-opacity">
            <div className="bg-gray-800 p-8 rounded-xl shadow-2xl w-full max-w-md border border-gray-700">
                <h2 className="text-2xl font-bold text-white mb-6">Create New Deck</h2>
                <div className="space-y-4">
                     <div><label htmlFor="deck-name" className="block text-gray-400 text-sm font-bold mb-2">Deck Name</label><input id="deck-name" type="text" value={newDeckName} onChange={(e) => setNewDeckName(e.target.value)} className="w-full bg-gray-900 text-white rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="e.g., Spanish Vocabulary"/></div>
                    <div><label htmlFor="new-words-modal" className="block text-gray-400 text-sm font-bold mb-2">New Words Per Day</label><input id="new-words-modal" type="number" value={newWordsPerDay} onChange={(e) => setNewWordsPerDay(e.target.value)} className="w-full bg-gray-900 text-white rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-500"/></div>
                    <div><label htmlFor="review-words-modal" className="block text-gray-400 text-sm font-bold mb-2">Review Words Per Day</label><input id="review-words-modal" type="number" value={reviewWordsPerDay} onChange={(e) => setReviewWordsPerDay(e.target.value)} className="w-full bg-gray-900 text-white rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-500"/></div>
                </div>
                <div className="flex justify-end gap-4 mt-8"><button onClick={() => setIsModalOpen(false)} className="bg-gray-600 hover:bg-gray-700 text-white font-bold py-2 px-6 rounded-lg transition-colors">Cancel</button><button onClick={handleAddDeck} className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-6 rounded-lg transition-colors">Create</button></div>
            </div>
        </div>
    );
    
    const renderDeleteDeckModal = () => (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center p-4 z-50">
            <div className="bg-gray-800 p-8 rounded-xl shadow-2xl w-full max-w-md border border-gray-700">
                <h2 className="text-2xl font-bold text-white mb-4">Delete Deck</h2>
                <p className="text-gray-400 mb-6">Are you sure you want to delete the deck "{deckToDelete?.name}"? All cards within this deck will be permanently removed. This action cannot be undone.</p>
                <div className="flex justify-end gap-4"><button onClick={() => setIsDeleteDeckModalOpen(false)} className="bg-gray-600 hover:bg-gray-700 text-white font-bold py-2 px-6 rounded-lg transition-colors">Cancel</button><button onClick={handleDeleteDeck} className="bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-6 rounded-lg transition-colors">Delete</button></div>
            </div>
        </div>
    );
    
    const renderStudentContent = () => {
         switch(view) {
            case 'review': return renderReview();
            case 'editDeck': return <EditDeckView />;
            case 'deckStats': return <DeckStatsView deck={decks.find(d => d.id === currentDeckId)} cards={cards.filter(c=>c.deckId === currentDeckId)} sessions={deckSessions} onBack={() => setView('decks')} />;
            case 'decks': default: return renderDecks();
        }
    };
    
    return (
        <>
            <style>{`.perspective-1000 { perspective: 1000px; } .transform-style-preserve-3d { transform-style: preserve-3d; } .rotate-y-180 { transform: rotateY(180deg); } .backface-hidden { backface-visibility: hidden; -webkit-backface-visibility: hidden; } @keyframes fadeIn { from { opacity: 0; transform: translateY(-10px); } to { opacity: 1; transform: translateY(0); } } .animate-fade-in { animation: fadeIn 0.3s ease-out forwards; }`}</style>
            <div className="bg-gray-900 text-gray-200 font-sans min-h-screen">
                <main className="max-w-4xl mx-auto h-screen flex flex-col">
                    <div className="flex-grow overflow-y-auto">{renderStudentContent()}</div>
                </main>
                {isModalOpen && renderModal()}
                {isDeleteDeckModalOpen && renderDeleteDeckModal()}
                {toastMessage && <div className="fixed bottom-24 left-1/2 -translate-x-1/2 bg-gray-800 text-white py-2 px-6 rounded-full shadow-lg z-50 animate-fade-in-out border border-gray-700">{toastMessage}</div>}
            </div>
             <style>{`@keyframes fadeInOut { 0%, 100% { opacity: 0; transform: translateY(20px) translateX(-50%); } 10%, 90% { opacity: 1; transform: translateY(0) translateX(-50%); } } .animate-fade-in-out { animation: fadeInOut 3s ease-in-out forwards; }`}</style>
        </>
    );
}

// --- Login Screen Component ---
const LoginScreen = ({ onLogin }) => {
    const [enteredCode, setEnteredCode] = useState('');
    const [error, setError] = useState('');

    const handleSubmit = (e) => {
        e.preventDefault();
        if (userIds.includes(enteredCode.toLowerCase())) {
            setError('');
            onLogin(enteredCode.toLowerCase());
        } else {
            setError('Invalid user ID. Please try again.');
        }
    };

    return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-gray-900 p-4">
            <div className="w-full max-w-sm">
                <div className="text-center mb-8">
                    <LayersIcon className="mx-auto h-12 w-12 text-blue-500" />
                    <h1 className="text-4xl font-bold text-white mt-4">Anki Clone</h1>
                    <p className="text-gray-400 mt-2">Please enter your user ID to begin.</p>
                </div>
                <form onSubmit={handleSubmit} className="bg-gray-800 shadow-2xl rounded-2xl px-8 pt-6 pb-8 mb-4 border border-gray-700">
                    <div className="mb-4">
                        <label htmlFor="user-code" className="block text-gray-400 text-sm font-bold mb-2">
                            User ID
                        </label>
                        <input
                            id="user-code"
                            type="text"
                            value={enteredCode}
                            onChange={(e) => setEnteredCode(e.target.value)}
                            className="block appearance-none w-full bg-gray-700 border border-gray-600 text-white py-3 px-4 rounded-lg leading-tight focus:outline-none focus:bg-gray-600 focus:border-gray-500"
                            placeholder="e.g., mand######"
                        />
                    </div>
                    {error && <p className="text-red-500 text-xs italic mb-4">{error}</p>}
                    <div className="flex items-center justify-center">
                        <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-lg focus:outline-none focus:shadow-outline transition-colors">
                            Login
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};


// --- Deck Stats View Component ---
const DeckStatsView = ({ deck, cards, sessions, onBack }) => {
    const stats = useMemo(() => {
        if (!deck || !cards) return {};
        const learnedCards = cards.filter(c => !c.isNew);
        
        const threeDaysAgo = new Date();
        threeDaysAgo.setDate(threeDaysAgo.getDate() - 3);

        const recentLapses = learnedCards.reduce((sum, c) => {
            const recent = (c.lapseDates || []).filter(ts => ts.toDate() > threeDaysAgo);
            return sum + recent.length;
        }, 0);

        const avgDifficulty = learnedCards.length > 0 ? learnedCards.reduce((sum, c) => sum + (c.difficulty || 0.5), 0) / learnedCards.length : 0;
        
        const studySessions = sessions.filter(s => s.type === 'study');
        const totalTimeStudied = studySessions.reduce((sum, s) => sum + s.durationSeconds, 0);
        const totalCardsReviewed = studySessions.reduce((sum, s) => sum + s.cardsReviewed, 0);
        const avgTimePerCard = totalCardsReviewed > 0 ? totalTimeStudied / totalCardsReviewed : 0;

        return {
            cardCount: cards.length,
            learnedCount: learnedCards.length,
            unseenCount: cards.length - learnedCards.length,
            recentLapses,
            avgDifficulty: (avgDifficulty * 9) + 1, // Convert 0-1 scale to 1-10
            avgTimePerCard,
        };
    }, [deck, cards, sessions]);

    const statItems = [
        { label: 'Total Cards', value: stats.cardCount },
        { label: 'Cards Learned', value: stats.learnedCount },
        { label: 'Unseen Cards', value: stats.unseenCount },
        { label: 'Avg. Difficulty (1-10)', value: stats.avgDifficulty?.toFixed(1) || 'N/A' },
        { label: 'Lapses (Last 3 Days)', value: stats.recentLapses },
        { label: 'Avg. Time / Card (s)', value: stats.avgTimePerCard?.toFixed(1) || 'N/A' },
    ];

    return (
        <div className="p-4 md:p-8">
            <div className="flex items-center mb-6">
                <button onClick={onBack} className="p-2 rounded-full hover:bg-gray-800 mr-2"><ArrowLeftIcon /></button>
                <h1 className="text-3xl font-bold text-gray-100">{deck?.name} Stats</h1>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-3 gap-6 mb-8">
                {statItems.map(item => (
                    <div key={item.label} className="bg-gray-800 p-6 rounded-2xl shadow-lg border border-gray-700 text-center">
                        <p className="text-4xl font-bold text-blue-400">{item.value}</p>
                        <p className="text-gray-400 mt-2 text-sm">{item.label}</p>
                    </div>
                ))}
            </div>

            <div className="bg-gray-800 p-6 rounded-2xl shadow-lg border border-gray-700">
                 <h2 className="text-xl font-semibold text-white mb-4">Recent Sessions</h2>
                 <div className="space-y-3 max-h-[40vh] overflow-y-auto pr-2">
                    {sessions && sessions.length > 0 ? sessions.map(session => (
                        <div key={session.id} className="bg-gray-700/50 p-4 rounded-lg flex justify-between items-center text-sm">
                           <div>
                                <p className="font-semibold text-white">{session.date.toDate().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
                                <p className="text-gray-400">{session.type === 'practice' ? 'Practice Session' : (session.wasCompleted ? 'Study Session (Completed)' : 'Study Session (Partial)')}</p>
                           </div>
                           <div className="text-right">
                               <p className="font-bold text-green-400">{session.cardsReviewed} cards reviewed</p>
                               <p className="text-gray-400">{Math.floor(session.durationSeconds / 60)} min {session.durationSeconds % 60} sec</p>
                           </div>
                        </div>
                    )) : <p className="text-gray-500 text-center py-4">No study sessions recorded for this deck yet.</p>}
                 </div>
            </div>
        </div>
    );
};

