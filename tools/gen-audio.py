#!/usr/bin/env python3
"""Generate bundled audio clips (v1.1 phonics + v1.2 offline-book EN/ZH narration + v1.3 why-card EN/ZH narration + v1.4 maths/thinking phrase+number clips + v1.8 gg/sticker clips) with /opt/hatch/bin/tts,
British friendly voice avocado_v2:paloma, en_GB, speed 90, then transcode
with ffmpeg to small mono mp3 (32kbps, silence-trimmed, loudness-normalised)
into app/src/main/assets/www/audio/.

Clips:
  sound-<grapheme>.mp3  49 sound cards: "<sound>. <sound>, <example>."
  pure-<grapheme>.mp3   49 pure sounds: "<sound>. <sound>." (listen/blending)
  word-<word>.mp3       60 CVC words: "<Word>."
  tricky-<word>.mp3     12 tricky words: "<Word>. <Word>."
  phrase clips: yes / try-again / great-blending / super-listening
"""
import os, subprocess, sys
from concurrent.futures import ThreadPoolExecutor

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "app/src/main/assets/www/audio")
RAW = "/tmp/kids-audio-raw"
os.makedirs(OUT, exist_ok=True)
os.makedirs(RAW, exist_ok=True)

# grapheme -> (spoken pure sound, example word)
SOUNDS = [
    ("s","Sss","sun"),("a","Ah","apple"),("t","Tuh","tiger"),("p","Puh","pig"),
    ("i","Ih","insect"),("n","Nnn","nose"),("m","Mmm","moon"),("d","Duh","dog"),
    ("g","Guh","goat"),("o","Aw","orange"),("c","Kuh","cat"),("k","Kuh","kite"),
    ("ck","Kuh","duck"),("e","Eh","egg"),("u","Uh","umbrella"),("r","Rrr","rabbit"),
    ("h","Huh","hat"),("b","Buh","bear"),("f","Fff","fish"),("ff","Fff","puff"),
    ("l","Lll","leg"),("ll","Lll","bell"),("ss","Sss","dress"),
    ("j","Juh","jam"),("v","Vvv","van"),("w","Wuh","web"),("x","Kss","fox"),
    ("y","Yuh","yo-yo"),("z","Zzz","zebra"),("zz","Zzz","buzz"),("qu","Kwuh","queen"),
    ("ch","Chuh","chip"),("sh","Shh","ship"),("th","Thuh","thumb"),("ng","Ung","ring"),
    ("ai","Aye","rain"),("ee","Ee","bee"),("igh","Eye","night"),("oa","Oh","boat"),
    ("oo","Ooo","moon"),("ar","Ar","car"),("or","Or","fork"),("ur","Er","fur"),
    ("ow","Ow","cow"),("oi","Oy","coin"),("ear","Eer","ear"),("air","Air","hair"),
    ("ure","Yoor","cure"),("er","Er","sister"),
]
CVC = ("cat dog pig hen sun bus bed cup hat fox box jam leg net pot van web bag bat bug "
       "cap cod dad dig dot egg fan fin hot hug jet kid lip log man map mum mug nap nut "
       "pan pen pet pin rat red rug run sad sit six tap ten tin tub wet win yam zip zoo sat pat sap").split()
TRICKY = ["the","to","I","no","go","into","he","she","we","me","be","was"]
PHRASES = {
    "yes": "Yes!",
    "try-again": "Try again!",
    "great-blending": "Great blending!",
    "super-listening": "Super listening!",
}

jobs = {}  # filename -> (prompt, voice, language)
for g, snd, ex in SOUNDS:
    jobs[f"sound-{g}.mp3"] = (f"{snd}. {snd}, {ex}.", "avocado_v2:paloma", "en_GB")
    jobs[f"pure-{g}.mp3"] = (f"{snd}. {snd}.", "avocado_v2:paloma", "en_GB")
for w in CVC:
    jobs[f"word-{w}.mp3"] = (w.capitalize() + ".", "avocado_v2:paloma", "en_GB")
for w in TRICKY:
    jobs[f"tricky-{w.lower()}.mp3"] = (f"{w.capitalize()}. {w.capitalize()}.", "avocado_v2:paloma", "en_GB")
for name, text in PHRASES.items():
    jobs[f"{name}.mp3"] = (text, "avocado_v2:paloma", "en_GB")
# Short nonsense prompts sometimes trip TTS language detection; these
# variants (exclamation / repetition / doubled word) pass as English.
jobs.update({
    "pure-p.mp3": ("Per. Per.", "avocado_v2:paloma", "en_GB"),
    "sound-p.mp3": ("Per. Per, pig.", "avocado_v2:paloma", "en_GB"),
    "pure-u.mp3": ("Ugh. Ugh.", "avocado_v2:paloma", "en_GB"),
    "pure-w.mp3": ("Wer. Wer.", "avocado_v2:paloma", "en_GB"),
    "sound-w.mp3": ("Wer. Wer, web.", "avocado_v2:paloma", "en_GB"),
    "word-tin.mp3": ("A tin.", "avocado_v2:paloma", "en_GB"),
})


# --- v1.2: offline picture-book narration (5 books x 6 pages, EN + ZH) ---
# Page texts must match OFFLINE_BOOKS in app/src/main/assets/www/books.js
BOOK_PAGES = [
 [("Mia has a little red kite.","米娅有一只小红风筝。"),
  ("The wind blows. Whoosh! Whoosh!","风吹起来了，呼——呼——"),
  ("Up, up, up goes the kite.","风筝飞呀飞，飞得好高。"),
  ("A little bird says hello.","一只小鸟来打招呼。"),
  ("The kite dances by the rainbow.","风筝在彩虹旁边跳舞。"),
  ("Mia smiles. What a happy day!","米娅笑了，今天真开心！")],
 [("Ben is a little seed in the dark soil.","本是一颗小种子，躺在黑黑的泥土里。"),
  ("Rain falls. Drip, drop, drip.","雨落下来，滴答，滴答。"),
  ("The sun shines warm and bright.","太阳照得暖暖的。"),
  ("Pop! A tiny green leaf comes out.","啵！一片小绿叶钻出来了。"),
  ("Ben grows tall, tall, tall.","本长得越来越高。"),
  ("Now Ben is a big sunflower. Hello, bee!","本变成大向日葵啦。你好呀，小蜜蜂！")],
 [("Pip is a little penguin.","皮普是一只小企鹅。"),
  ("Pip lives where the snow is white.","皮普住在白雪皑皑的地方。"),
  ("Pip can swim fast in the sea.","皮普在海里游得可快了。"),
  ("Pip slides on the ice. Whee!","皮普在冰上滑行，哇——"),
  ("Mum and Dad give Pip a warm hug.","爸爸妈妈给皮普一个温暖的拥抱。"),
  ("Good night, Pip. Sleep tight.","晚安，皮普，睡个好觉。")],
 [("Sam sees a big red bus.","山姆看见一辆红色大巴士。"),
  ("The bus stops. Ding! Ding!","巴士停下来，叮！叮！"),
  ("Sam waves to the driver.","山姆向司机挥挥手。"),
  ("The bus goes past shops and trees.","巴士开过商店和大树。"),
  ("Now the bus crosses a bridge.","巴士开过大桥。"),
  ("Sam is home. Bye-bye, bus!","山姆到家啦，再见，大巴士！")],
 [("Lily has a garden with many flowers.","莉莉的花园里有好多花。"),
  ("A butterfly visits the pink flower.","蝴蝶来拜访粉红色的花。"),
  ("A bee hums a busy song.","蜜蜂嗡嗡地唱着忙碌的歌。"),
  ("Lily gives the flowers some water.","莉莉给花儿浇水。"),
  ("Look! Red strawberries are growing.","看！红红的草莓长出来了。"),
  ("Yum! Lily eats a sweet strawberry.","真甜！莉莉吃了一颗草莓。")],
]
ZH_VOICE = "avocado_v2:MAI_01_zh_cn_2dcea7d1"  # warm friendly female, Chinese (China)
for bi, pages in enumerate(BOOK_PAGES):
    assert len(pages) == 6
    for pi, (en, zh) in enumerate(pages):
        jobs[f"book-{bi}-{pi}-en.mp3"] = (en, "avocado_v2:paloma", "en_GB")
        jobs[f"book-{bi}-{pi}-zh.mp3"] = (zh, ZH_VOICE, "zh")

# --- v1.3: why-card narration (48 cards x EN/ZH, question+answer+think) ---
import json as _json
with open(os.path.join(ROOT, "tools/why-cards.json"), encoding="utf-8") as _f:
    WHY = _json.load(_f)
assert len(WHY) == 48
for i, c in enumerate(WHY):
    jobs[f"why-{i}-en.mp3"] = (f"{c['qEn']} {c['aEn']} Think: {c['tEn']}",
                               "avocado_v2:paloma", "en_GB")
    jobs[f"why-{i}-zh.mp3"] = (f"{c['qZh']}{c['aZh']}想一想：{c['tZh']}",
                               ZH_VOICE, "zh")


# --- v1.4: maths + maths-thinking phrase/number clips ---
# Phrase list is canonical in narration.js MATHS_PHRASES {key: [zh, en]};
# empty text means that language does not need the word (no clip).
import re as _re
_narr = open(os.path.join(ROOT, "app/src/main/assets/www/narration.js"), encoding="utf-8").read()
_m = _re.search(r"/\*MATHS_PHRASES_START\*/.*?var MATHS_PHRASES = (\{.*?\});\s*/\*MATHS_PHRASES_END\*/", _narr, _re.S)
assert _m, "MATHS_PHRASES not found in narration.js"
MATHS_PHRASES = _json.loads(_m.group(1))
for key, (zh, en) in MATHS_PHRASES.items():
    if zh:
        jobs[f"m-{key}-zh.mp3"] = (zh, ZH_VOICE, "zh")
    if en:
        jobs[f"m-{key}-en.mp3"] = (en, "avocado_v2:paloma", "en_GB")
NUM_EN = ("zero one two three four five six seven eight nine ten eleven twelve "
          "thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty").split()
for i, w in enumerate(NUM_EN):
    jobs[f"num-en-{i}.mp3"] = (w.capitalize() + ".", "avocado_v2:paloma", "en_GB")
for n, w in [(30,"Thirty"),(40,"Forty"),(50,"Fifty"),(60,"Sixty"),(70,"Seventy"),
             (80,"Eighty"),(90,"Ninety")]:
    jobs[f"num-en-{n}.mp3"] = (w + ".", "avocado_v2:paloma", "en_GB")
jobs["num-en-hundred.mp3"] = ("Hundred.", "avocado_v2:paloma", "en_GB")
NUM_ZH = ["零","一","二","三","四","五","六","七","八","九","十"]
for i, w in enumerate(NUM_ZH):
    jobs[f"num-zh-{i}.mp3"] = (w + "。", ZH_VOICE, "zh")
for n, w in [(20,"二十"),(30,"三十"),(40,"四十"),(50,"五十"),(60,"六十"),
             (70,"七十"),(80,"八十"),(90,"九十")]:
    jobs[f"num-zh-{n}.mp3"] = (w + "。", ZH_VOICE, "zh")
jobs["num-zh-bai.mp3"] = ("百。", ZH_VOICE, "zh")

# --- v1.8: blending unit gg (egg = e + gg) + sticker unlock lines ---
jobs["pure-gg.mp3"] = ("Guh. Guh.", "avocado_v2:paloma", "en_GB")

# --- v1.9: break reminder + adventure complete ---
jobs["break-en.mp3"] = ("Time to rest your eyes! Look far away.",
                        "avocado_v2:paloma", "en_GB")
jobs["break-zh.mp3"] = ("眼睛休息一下吧！看看远处。", ZH_VOICE, "zh")
jobs["adventure-done-en.mp3"] = (
    "The treasure chest is open! Adventure complete!",
    "avocado_v2:paloma", "en_GB")
jobs["adventure-done-zh.mp3"] = ("宝箱打开啦！你完成了今日冒险！", ZH_VOICE, "zh")


# --- v2.0: Phase 4 clusters, blending words, sentences, 30 stickers ---
PHASE4 = [
    ("st","Stuh","star"),("tr","Truh","tree"),("bl","Bluh","block"),
    ("br","Bruh","bread"),("cl","Kluh","clock"),("cr","Kruh","crab"),
    ("dr","Druh","drum"),("fl","Fluh","flag"),("fr","Fruh","frog"),
    ("gl","Gluh","glass"),("gr","Gruh","grapes"),("pl","Pluh","plane"),
    ("pr","Pruh","present"),("sc","Sskuh","scarf"),("sk","Sskuh","skate"),
    ("sl","Sluh","slide"),("sm","Smuh","smile"),("sn","Snuh","snake"),
    ("sp","Spuh","spoon"),("sw","Swuh","swim"),("tw","Twuh","twin"),
    ("nd","Und","hand"),("mp","Ump","lamp"),("nk","Unk","pink"),
    ("ft","Uft","gift"),("lt","Ult","belt"),("lp","Ulp","help"),
    ("lk","Ulk, like milk","milk"),
]
for g, snd, ex in PHASE4:
    jobs[f"sound-{g}.mp3"] = (f"{snd}. {snd}, {ex}.", "avocado_v2:paloma", "en_GB")
    jobs[f"pure-{g}.mp3"] = (f"{snd}. {snd}.", "avocado_v2:paloma", "en_GB")
# final st card reuses sound-st/pure-st (star); nest is in word clips below
PHASE4_WORDS = ("stop step trip trap flag flat frog drum drop clock clap crab "
  "plan plug swim swan twin twig spin spot snap black block brush hand sand "
  "lamp camp jump pink sink nest best left gift belt melt help milk desk").split()
for w in PHASE4_WORDS:
    jobs[f"word-{w}.mp3"] = (w.capitalize() + ".", "avocado_v2:paloma", "en_GB")
SENTENCES = [
 "The cat sat on a mat.","I can see a red bus.","The dog is in the mud.",
 "The hen sat on ten eggs.","The ship is big.","We can jump and swim.",
 "The frog sat on a log.","A crab is in the sand.","The flag is red and pink.",
 "I can clap and stamp.","The milk is in a cup.","Ben has ten pens.",
 "The sun is hot.","A duck is in the pond.","I see a train.",
 "The queen has a ring.","I see the moon at night.","The bee is on a tree.",
 "I see a snail.","We sing a song.",
]
for i, text in enumerate(SENTENCES):
    jobs[f"sentence-{i}.mp3"] = (text, "avocado_v2:paloma", "en_GB")
STICKERS30 = [
 ("seed","小种子","Little Seed"),("chick","小鸡","Chick"),
 ("butterfly","蝴蝶","Butterfly"),("bunny","小兔子","Bunny"),
 ("lion","小狮子","Lion"),("panda","大熊猫","Panda"),
 ("rocket","小火箭","Rocket"),("rainbow","彩虹","Rainbow"),
 ("fox","小狐狸","Fox"),("owl","猫头鹰","Owl"),
 ("bus","大巴士","Bus"),("frog","小青蛙","Frog"),
 ("penguin","企鹅","Penguin"),("sunflower","向日葵","Sunflower"),
 ("train","小火车","Train"),("plane","小飞机","Aeroplane"),
 ("boat","小帆船","Sailboat"),("elephant","大象","Elephant"),
 ("moon","月亮","Moon"),("star","星星","Star"),
 ("tree","大树","Tree"),("bicycle","自行车","Bicycle"),
 ("fire-engine","消防车","Fire Engine"),("planet","小行星","Planet"),
 ("snowflake","雪花","Snowflake"),("leaf","小叶子","Leaf"),
 ("cup","冠军杯","Champion Cup"),("unicorn","独角兽","Unicorn"),
 ("gem","小宝石","Gem"),("king","学习小国王","Learning King"),
]
assert len(STICKERS30) == 30 and len(SENTENCES) == 20
for slug, zh, en in STICKERS30:
    jobs[f"sticker-{slug}-en.mp3"] = (f"You got the {en} sticker!",
                                      "avocado_v2:paloma", "en_GB")
    jobs[f"sticker-{slug}-zh.mp3"] = (f"你得到了{zh}贴纸！", ZH_VOICE, "zh")

# --- v2.1: why-quiz bundled clips (question + both options, EN/ZH) ---
with open(os.path.join(ROOT, "tools/why-quiz.json"), encoding="utf-8") as _f:
    WHY_QUIZ = _json.load(_f)
assert len(WHY_QUIZ) == 48
for i, q in enumerate(WHY_QUIZ):
    jobs[f"whyquiz-{i}-q-zh.mp3"] = (q[0], ZH_VOICE, "zh")
    jobs[f"whyquiz-{i}-a-zh.mp3"] = (q[1], ZH_VOICE, "zh")
    jobs[f"whyquiz-{i}-b-zh.mp3"] = (q[2], ZH_VOICE, "zh")
    jobs[f"whyquiz-{i}-q-en.mp3"] = (q[3], "avocado_v2:paloma", "en_GB")
    jobs[f"whyquiz-{i}-a-en.mp3"] = (q[4], "avocado_v2:paloma", "en_GB")
    jobs[f"whyquiz-{i}-b-en.mp3"] = (q[5], "avocado_v2:paloma", "en_GB")


# --- v2.2: explore fact+question bundled clips (139 topics x EN/ZH) ---
with open(os.path.join(ROOT, "tools/explore-facts.json"), encoding="utf-8") as _f:
    _explore = _json.load(_f)
assert len(_explore["order"]) == 139
for i, title in enumerate(_explore["order"]):
    zh_fact, zh_q, en_fact, en_q = _explore["facts"][title]
    jobs[f"explore-{i}-zh.mp3"] = (zh_fact + zh_q, ZH_VOICE, "zh")
    jobs[f"explore-{i}-en.mp3"] = (en_fact + " " + en_q, "avocado_v2:paloma", "en_GB")

# --- v2.2: 8 decodable books narration (books 5-12, 6 pages, EN/ZH) ---
with open(os.path.join(ROOT, "tools/decodable-books.json"), encoding="utf-8") as _f:
    _dbooks = _json.load(_f)
assert len(_dbooks) == 8
for bi, book in enumerate(_dbooks):
    assert len(book["pages"]) == 6
    for pi, page in enumerate(book["pages"]):
        jobs[f"book-{bi+5}-{pi}-en.mp3"] = (page[1], "avocado_v2:paloma", "en_GB")
        jobs[f"book-{bi+5}-{pi}-zh.mp3"] = (page[2], ZH_VOICE, "zh")

# --- v2.2: new tricky words is/has/his/as (s = /z/) ---
for w in ["is", "has", "his", "as"]:
    jobs[f"tricky-{w}.mp3"] = (f"{w.capitalize()}. {w.capitalize()}.", "avocado_v2:paloma", "en_GB")


jobs["book-5-5-en.mp3"] = ("Everyone is sleepy now. It is time to have a little nap.", "avocado_v2:paloma", "en_GB")
jobs["book-8-5-en.mp3"] = ("Mum gives Ned a hug.", "avocado_v2:paloma", "en_GB")

assert len(SOUNDS) == 49 and len(CVC) == 63 and len(TRICKY) == 12, (len(SOUNDS), len(CVC), len(TRICKY))
print(f"{len(jobs)} clips to generate")

def gen(item):
    name, (prompt, voice, language) = item
    raw = os.path.join(RAW, name)
    final = os.path.join(OUT, name)
    if os.path.exists(final) and os.path.getsize(final) > 2000:
        return (name, "skip-existing")
    for attempt in range(3):
        r = subprocess.run(
            ["/opt/hatch/bin/tts", "speak", "--voice", voice,
             "--language", language, "--speed", "90",
             "--output", raw, "--text", prompt],
            capture_output=True, text=True, timeout=180)
        if r.returncode == 0 and os.path.exists(raw) and os.path.getsize(raw) > 5000:
            break
    else:
        return (name, f"TTS FAILED: {r.stdout[-200:]} {r.stderr[-200:]}")
    # trim leading/trailing silence, loudness-normalise, mono 32kbps
    af = ("silenceremove=start_periods=1:start_silence=0.04:start_threshold=-45dB,"
          "areverse,silenceremove=start_periods=1:start_silence=0.04:start_threshold=-45dB,"
          "areverse,loudnorm=I=-16:TP=-1.5:LRA=11")
    r = subprocess.run(
        ["ffmpeg", "-y", "-v", "error", "-i", raw, "-af", af,
         "-ac", "1", "-ar", "22050", "-b:a", "32k", final],
        capture_output=True, text=True, timeout=120)
    if r.returncode != 0 or not os.path.exists(final) or os.path.getsize(final) < 1000:
        return (name, f"FFMPEG FAILED: {r.stderr[-300:]}")
    return (name, f"ok {os.path.getsize(final)}B")

fails = []
with ThreadPoolExecutor(max_workers=8) as ex:
    for name, status in ex.map(gen, sorted(jobs.items())):
        if not status.startswith(("ok", "skip")):
            fails.append((name, status))
            print("FAIL", name, status, flush=True)
print(f"done: {len(jobs)-len(fails)}/{len(jobs)} ok, fails={len(fails)}")
total = sum(os.path.getsize(os.path.join(OUT, f)) for f in os.listdir(OUT) if f.endswith(".mp3"))
print(f"total audio size: {total} bytes ({total/1048576:.2f} MB), files={len(os.listdir(OUT))}")
sys.exit(1 if fails else 0)
