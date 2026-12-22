"use strict";
/* 十万个为什么 Why?: bundled original Q&A (facts checked, conservative
   wording) in Chinese + English, bundled narration clips in both languages
   (why-<i>-zh / why-<i>-en: question + answer + think prompt), displayed
   and read per the app-wide language mode. Card fields:
   [catZh, icon, qZh, aZh, thinkZh, qEn, aEn, thinkEn].
   Online 探索世界 Explore: Wikipedia summaries (CC BY-SA, attributed),
   zh/en/both following the same global language mode. */
var WHY_CARDS=[
 /* 天空 */
 ["天空","🌈","为什么天空是蓝色的？","太阳光看起来是白色的，其实里面藏着很多种颜色。蓝色的光最容易被空气里的小颗粒撞散，散得到处都是，所以我们抬头看到的天空是蓝色的。","傍晚的时候天空会变成什么颜色呢？","Why is the sky blue?","Sunlight looks white, but it hides many colours inside. Blue light is scattered most easily by tiny bits in the air, so it spreads everywhere. That is why the sky looks blue when we look up.","What colour does the sky turn in the evening?"],
 ["天空","🌈","彩虹是怎么来的？","下雨后空气里有很多小水滴。太阳光穿过小水滴的时候会被分开，变成红、橙、黄、绿、蓝、靛、紫七种颜色，挂在天上就成了彩虹。","彩虹有几种颜色？数一数！","How is a rainbow made?","After rain, the air is full of tiny water drops. When sunlight shines through the drops, it splits into red, orange, yellow, green, blue, indigo and violet. Together they make a rainbow in the sky.","How many colours are in a rainbow? Count them!"],
 ["天空","🌙","为什么月亮有时圆有时弯？","月亮自己不会发光，它反射太阳的光。我们从地球上看，看到的亮面大小不一样：全亮时是圆圆的满月，只亮一小条时就像弯弯的小船。","今晚的月亮是什么形状？","Why is the Moon sometimes round and sometimes curved?","The Moon does not make its own light. It reflects sunlight. From Earth we see different amounts of its bright side: all bright is a round full moon, and a thin bright strip looks like a little boat.","What shape is the Moon tonight?"],
 ["天空","⭐","为什么星星会一闪一闪？","星星的光要穿过厚厚的空气才能到我们眼睛里。空气一直在流动，把光晃来晃去，所以星星看起来一闪一闪的。","行星的光比较稳，不太闪哦。","Why do stars twinkle?","Starlight must travel through thick air to reach our eyes. The air keeps moving and wobbles the light, so stars look as if they are twinkling.","Planets shine more steadily and twinkle less."],
 ["天空","☀️","为什么太阳早上从东边升起？","其实不是太阳在跑，是地球在慢慢转动。我们住在地球上，跟着它转，所以看起来像太阳从东边升起来、从西边落下去。","你能找到家里哪个方向是东吗？","Why does the Sun rise in the east in the morning?","The Sun is not running around us. The Earth is slowly turning, and we turn with it. So it looks as if the Sun rises in the east and sets in the west.","Can you find which way is east at home?"],
 ["天空","☁️","云为什么会下雨？","云是很多很多小水滴聚在一起的。小水滴越聚越大、越来越重，重到空气托不住的时候，就掉下来变成雨。","雨滴落在手上是什么感觉？","Why does a cloud make rain?","A cloud is made of lots and lots of tiny water drops. The drops join and grow bigger and heavier. When they are too heavy for the air to hold, they fall down as rain.","How does a raindrop feel on your hand?"],
 ["天空","⛈️","为什么先看到闪电，后听到雷声？","光跑得比声音快得多得多。闪电和雷声同时发生，但光先跑到我们的眼睛里，声音慢慢地才到耳朵里，所以先闪电、后打雷。","数一数闪电和雷声之间隔了几秒。","Why do we see lightning before we hear thunder?","Light travels much, much faster than sound. Lightning and thunder happen at the same time, but the light reaches our eyes first. The sound arrives slowly, so we hear thunder after.","Count the seconds between the flash and the thunder."],
 ["天空","🍂","为什么有春夏秋冬？","地球一边绕着太阳转，一边斜着身子。有时我们这边更朝着太阳，就暖和（夏天）；有时背着太阳，就冷（冬天）。转一圈正好是一年。","你最喜欢哪个季节？为什么？","Why are there spring, summer, autumn and winter?","The Earth travels around the Sun while leaning to one side. Sometimes our side faces the Sun more and it is warm: summer. Sometimes it faces away and it is cold: winter. One whole trip takes one year.","Which season do you like best? Why?"],
 /* 动物 */
 ["动物","🐦","小鸟为什么会飞？","小鸟有翅膀，身体很轻，骨头是空心的。它们扇动翅膀把空气往下推，自己就被托起来飞上天了。","哪种鸟不会飞？（企鹅！）","Why can birds fly?","Birds have wings, light bodies and hollow bones. They flap their wings and push the air down, and the air lifts them up into the sky.","Which bird cannot fly? The penguin!"],
 ["动物","🐠","鱼为什么能在水里呼吸？","鱼用鳃呼吸。水流过鳃的时候，鳃能把水里的氧气取出来，就像我们用鼻子从空气里取氧气一样。","鱼睡觉的时候眼睛闭不闭？","Why can fish breathe in water?","Fish breathe with gills. When water flows over the gills, the gills take oxygen out of the water, just like we take oxygen from the air with our noses.","Do fish close their eyes when they sleep?"],
 ["动物","🦉","猫头鹰为什么晚上出来？","猫头鹰的眼睛特别大，在黑暗中也能看得很清楚，耳朵也很灵。它白天睡觉，晚上出来找吃的。","猫头鹰的头能转多远？","Why do owls come out at night?","Owls have very big eyes that can see well in the dark, and very good ears too. They sleep in the daytime and come out at night to find food.","How far can an owl turn its head?"],
 ["动物","🐝","蜜蜂为什么采蜜？","蜜蜂采花蜜带回蜂巢，酿成蜂蜜存起来当食物。它们采蜜的时候还顺便帮花传粉，花才能结出果实和种子。","你吃过蜂蜜吗？甜不甜？","Why do bees collect nectar?","Bees take nectar back to the hive and make honey to store as food. While they collect nectar, they also carry pollen for flowers, so flowers can make fruit and seeds.","Have you eaten honey? Is it sweet?"],
 ["动物","🕷️","蜘蛛为什么要织网？","蜘蛛网是它抓虫子的工具。虫子撞到网上会被粘住，蜘蛛就跑过去吃掉它。蜘蛛自己的脚上有油，所以不会被粘住。","你在家里见过蜘蛛网吗？","Why do spiders make webs?","A web is a spider's tool for catching insects. An insect that hits the web gets stuck, and the spider runs over to eat it. The spider's own feet are oily, so it does not get stuck.","Have you seen a spider web at home?"],
 ["动物","🐸","青蛙为什么跳得那么远？","青蛙的后腿又长又壮，像两根弹簧。用力一蹬，它就能跳出很远，还能躲开敌人。","你能像青蛙一样跳多远？","Why can frogs jump so far?","A frog's back legs are long and strong, like two springs. One big push sends it jumping far away, and helps it escape from enemies too.","How far can you jump like a frog?"],
 ["动物","🐌","蜗牛为什么背着壳？","壳是蜗牛的家，能保护它柔软的身体。遇到危险或者天气太干，它就缩进壳里躲起来。","蜗牛爬得快还是慢？","Why does a snail carry a shell?","The shell is the snail's home. It protects its soft body. When there is danger, or the weather is too dry, the snail hides inside its shell.","Does a snail crawl fast or slowly?"],
 ["动物","🐼","大熊猫为什么是黑白色的？","科学家认为，黑白相间的毛色可能帮助大熊猫在竹林和雪地里藏起来，不容易被敌人发现。","大熊猫最爱吃什么？","Why are giant pandas black and white?","Scientists think the black and white fur may help giant pandas hide among bamboo and snow, so enemies cannot find them easily.","What do giant pandas love to eat?"],
 /* 身体 */
 ["身体","❤️","心脏为什么会跳？","心脏像一个小泵，一下一下地把血液送到全身。血液把氧气和营养送给身体的每个地方，所以心脏一刻也不能停。","把手放在胸口，能感觉到心跳吗？","Why does the heart beat?","The heart is like a little pump. It pushes blood all around the body, beat after beat. Blood carries oxygen and food to every part of the body, so the heart can never stop.","Put your hand on your chest. Can you feel your heartbeat?"],
 ["身体","🦷","为什么要刷牙？","吃完东西，牙齿上会留下小残渣，细菌在上面安家，会把牙齿蛀出洞。刷牙能把细菌和残渣刷掉，保护牙齿。","你一天刷几次牙？","Why do we brush our teeth?","After eating, tiny bits of food stay on our teeth. Germs live on them and can make holes in teeth. Brushing sweeps the germs and bits away and keeps teeth safe.","How many times a day do you brush your teeth?"],
 ["身体","😴","人为什么要睡觉？","睡觉的时候，身体在修理自己，大脑在整理白天学到的东西。睡够了，第二天才有精神玩耍和学习。","你昨晚做了什么梦？","Why do people need sleep?","While we sleep, the body repairs itself and the brain tidies up what we learned in the day. After enough sleep, we have energy to play and learn.","What did you dream about last night?"],
 ["身体","😢","为什么哭的时候会流眼泪？","眼睛里有个小水龙头叫泪腺。难过或者眼睛进了灰尘时，它会放出眼泪，眼泪还能保护和清洗眼睛。","切洋葱的时候为什么也会流泪？","Why do tears come out when we cry?","Inside the eye there is a little tap called a tear gland. When we are sad, or dust gets in our eyes, it lets tears out. Tears also wash and protect our eyes.","Why do our eyes water when we cut an onion?"],
 ["身体","🦴","骨头有什么用？","骨头像房子的架子，撑起我们的身体，保护里面的器官。比如头骨保护大脑，肋骨保护心脏和肺。","摸一摸你的膝盖骨在哪里？","What are bones for?","Bones are like the frame of a house. They hold up our body and protect the organs inside. The skull protects the brain, and the ribs protect the heart and lungs.","Can you feel where your knee bone is?"],
 ["身体","🤧","为什么会打喷嚏？","鼻子闻到灰尘或花粉这些小东西，会觉得痒痒的。身体用力把气喷出来，把小东西赶走，这就是打喷嚏。","打喷嚏时要用纸巾捂住口鼻哦。","Why do we sneeze?","When dust or pollen gets into the nose, it feels tickly. The body blows air out hard to push the little bits away. That is a sneeze.","Use a tissue to cover your nose and mouth when you sneeze."],
 ["身体","🍽️","肚子为什么会饿？","身体像一辆小汽车，需要食物当燃料。燃料用完了，肚子就会咕咕叫，提醒我们该吃饭补充能量啦。","你最喜欢吃什么？","Why does the tummy feel hungry?","The body is like a little car and food is its fuel. When the fuel runs out, the tummy rumbles to remind us to eat and get more energy.","What is your favourite food?"],
 ["身体","👂","耳朵为什么能听见声音？","声音是空气的振动。振动传到耳朵里，敲动耳膜，大脑就知道我们听到了什么。","捂住耳朵，声音会变小吗？","Why can ears hear sounds?","Sound is air shaking. The shaking travels into the ear and knocks on the eardrum. Then the brain knows what we heard.","Cover your ears. Does the sound get smaller?"],
 /* 植物 */
 ["植物","🌿","叶子为什么是绿色的？","叶子里面有一种叫叶绿素的东西，它是绿色的。叶绿素能抓住阳光，帮植物自己做食物。","你见过不是绿色的叶子吗？","Why are leaves green?","Leaves have something green inside called chlorophyll. Chlorophyll catches sunlight and helps the plant make its own food.","Have you seen a leaf that is not green?"],
 ["植物","🌸","花为什么那么香？","花香是吸引蜜蜂和蝴蝶的广告。它们来采蜜的时候，会把花粉带到别的花上，花就能结出种子了。","哪种花是你最喜欢的？","Why do flowers smell sweet?","Flower smell is an advert for bees and butterflies. When they come for nectar, they carry pollen to other flowers, and then the flowers can make seeds.","Which flower do you like best?"],
 ["植物","🌰","种子怎么长成大树？","种子里藏着一个小宝宝和一点食物。有水、有阳光、温度合适的时候，小宝宝就钻出来，长出根和芽，慢慢长成大树。","种一颗豆子，看看它几天发芽。","How does a seed grow into a big tree?","Inside a seed there is a baby plant and a little food. With water, sunlight and warm weather, the baby plant pops out, grows roots and leaves, and slowly becomes a big tree.","Plant a bean and see how many days it takes to sprout."],
 ["植物","🌳","大树为什么能遮阴？","大树的叶子像一把大伞，挡住阳光。树下没有太阳直晒，还有叶子蒸发水汽带走热量，所以特别凉快。","夏天你喜欢在树下玩吗？","Why is it shady under a big tree?","The leaves of a big tree are like a big umbrella that blocks the sunlight. Under the tree there is no hot sun, and water from the leaves cools the air, so it feels lovely and cool.","Do you like playing under a tree in summer?"],
 ["植物","🌵","仙人掌为什么有刺？","仙人掌住在很干的沙漠里，刺能保护它不被动物吃掉，还能减少水分流失。它的茎胖胖的，里面存了很多水。","仙人掌的刺能不能摸？","Why does a cactus have spines?","A cactus lives in the dry desert. Its spines stop animals from eating it and help it keep its water. Its fat stem stores lots of water inside.","Should we touch a cactus spine?"],
 ["植物","🌻","向日葵为什么朝着太阳？","年轻的向日葵会跟着太阳转头，多晒太阳长得更好。等花开大了，它就大多朝着东方了。","向日葵的种子能吃吗？","Why does a sunflower face the Sun?","Young sunflowers turn their heads to follow the Sun, so they get more sunlight and grow better. When the flower is big and open, it mostly faces east.","Can we eat sunflower seeds?"],
 ["植物","🍂","秋天叶子为什么会掉？","秋天变冷、日照变短，树要省着用能量过冬，就把叶子放掉。叶子掉下来烂在土里，还能给大树当肥料。","捡一片落叶，看看它是什么形状。","Why do leaves fall in autumn?","In autumn it gets cold and the days get shorter. The tree saves energy for winter, so it lets its leaves go. Fallen leaves rot in the soil and feed the tree.","Pick up a fallen leaf. What shape is it?"],
 ["植物","🥕","胡萝卜为什么长在土里？","我们吃的胡萝卜是它的根。根在土里吸收水和营养，还把食物存起来，所以长得胖胖的。","还有哪些蔬菜长在土里？","Why do carrots grow in the soil?","The carrot we eat is its root. The root takes water and food from the soil and stores food inside, so it grows fat and orange.","Which other vegetables grow in the soil?"],
 /* 生活 */
 ["生活","🧊","冰为什么会化成水？","冰是冻住的水。温度升高的时候，冰慢慢变软、融化，就变回水了。把水放进冰箱冷冻，又会变回冰。","冰块放在手心是什么感觉？","Why does ice melt into water?","Ice is frozen water. When it gets warmer, ice slowly softens and melts back into water. Put water in the freezer, and it turns back into ice.","How does an ice cube feel in your hand?"],
 ["生活","🫧","肥皂泡为什么是圆的？","肥皂泡的薄膜会自己缩到最小，圆球形是包住同样空气时表面最小的形状，所以泡泡总是圆的。","吹一个大泡泡，看看它飞多高。","Why are soap bubbles round?","The skin of a soap bubble pulls itself as small as it can. A ball shape has the smallest skin for the same air inside, so bubbles are always round.","Blow a big bubble. How high can it fly?"],
 ["生活","🪞","镜子为什么能照出人？","镜子表面非常光滑，能把光整整齐齐地反射回来。光从我们身上弹到镜子、再弹进眼睛，我们就看到自己了。","镜子里的人举左手，你举的是哪只手？","Why can a mirror show us?","A mirror is very smooth and bounces light back neatly. Light bounces from us to the mirror and into our eyes, so we can see ourselves.","The person in the mirror lifts the left hand. Which hand do you lift?"],
 ["生活","🧲","磁铁为什么能吸铁？","磁铁周围有看不见的磁力，能把铁、镍这些金属吸过来。冰箱贴就是靠磁铁吸在冰箱门上的。","磁铁能吸住木头吗？试一试。","Why do magnets stick to iron?","Around a magnet there is invisible magnetic force. It can pull iron and some other metals. A fridge magnet sticks to the fridge door because of this force.","Can a magnet stick to wood? Try it!"],
 ["生活","👤","影子是怎么来的？","光是直直地走的。我们的身体挡住了光，身后没被照到的地方就成了影子。光越强，影子越清楚。","中午和傍晚的影子哪个更长？","How are shadows made?","Light travels in straight lines. Our body blocks the light, and the dark place behind us where light cannot reach is our shadow. Stronger light makes a clearer shadow.","Which shadow is longer, at lunchtime or in the evening?"],
 ["生活","🧼","为什么要用肥皂洗手？","手上有很多看不见的细菌。肥皂能把细菌和脏东西包起来，再用水冲走，手就干净了，不容易生病。","唱两遍生日歌，洗手时间就够啦。","Why do we wash hands with soap?","There are many tiny germs on our hands that we cannot see. Soap wraps up the germs and dirt, and water washes them away. Clean hands help us stay well.","Sing Happy Birthday twice. That is long enough for hand washing!"],
 ["生活","🧊","冰箱为什么能保鲜？","冰箱里面很冷，细菌在冷的地方活动得很慢，食物坏得就慢。所以牛奶、肉放进冰箱能多放几天。","冰箱里都放了什么？","Why does a fridge keep food fresh?","Inside a fridge it is very cold. Germs move very slowly in the cold, so food goes bad slowly. Milk and meat can stay in the fridge for a few more days.","What food is in your fridge?"],
 ["生活","🎈","气球为什么会飞上天？","气球里装的是氦气，比空气轻，所以会往上飘。我们吹的气球里面是普通空气，就飞不起来。","气球飞到天上会去哪里？","Why does a balloon fly up to the sky?","Some balloons are filled with helium gas, which is lighter than air, so they float up. A balloon we blow up ourselves has ordinary air inside, so it cannot fly up.","Where does a balloon go when it flies away?"],
 /* 交通与科技 */
 ["交通与科技","✈️","飞机为什么能飞？","飞机的翅膀形状很特别，飞机跑得很快时，翅膀下面的空气把飞机托起来。发动机推着飞机向前，翅膀负责把它抬上天。","你坐过飞机吗？","Why can aeroplanes fly?","An aeroplane wing has a special shape. When the plane moves very fast, the air under the wings lifts it up. The engines push it forwards, and the wings lift it into the sky.","Have you been on an aeroplane?"],
 ["交通与科技","🚢","大船那么重为什么不沉？","船的形状像一个大碗，里面有很多空气。船推开的水的重量能托住船，所以只要不漏水，大船也能浮在水面上。","把玩具船放进水盆试试。","Why does a big ship not sink?","A ship is shaped like a big bowl with lots of air inside. The water it pushes away can hold the ship up, so even a very big ship can float, as long as no water leaks in.","Put a toy boat in a bowl of water and see."],
 ["交通与科技","🚂","火车为什么要在轨道上跑？","火车又重又快，铁轨很光滑、方向固定，火车沿着轨道跑又稳又省力，也不会跑偏。","火车转弯的时候快还是慢？","Why do trains run on tracks?","Trains are heavy and fast. Rails are smooth and fixed in one direction, so the train runs steadily, uses less energy, and does not go the wrong way.","Do trains go fast or slow around bends?"],
 ["交通与科技","🚦","红绿灯为什么用红黄绿？","红色最醒目，用来表示停；绿色让人感觉安全，表示走；黄色提醒大家注意，马上要变灯了。","过马路时要看什么灯？","Why are traffic lights red, yellow and green?","Red is the easiest colour to see, so it means stop. Green feels safe, so it means go. Yellow tells us to be careful, because the light is about to change.","Which light do we look at when we cross the road?"],
 ["交通与科技","📱","手机为什么能打电话？","手机把我们的声音变成信号，飞到附近的基站，再通过网络传到对方的手机里，变回声音。整个过程快得几乎感觉不到。","你给谁打过电话？","Why can a phone make calls?","A phone turns our voice into signals. The signals fly to a nearby mast, travel through the network to the other phone, and turn back into a voice. It all happens so fast we hardly notice.","Who have you talked to on the phone?"],
 ["交通与科技","🤖","机器人会自己想事情吗？","机器人是按照人写好的程序工作的。它看起来很聪明，其实是在执行指令。真正的想法，还是人教给它的。","你想让机器人帮你做什么？","Can robots think by themselves?","Robots work by following programmes that people write. They look clever, but they are really following instructions. People teach them what to do.","What would you like a robot to help you with?"],
 ["交通与科技","🚀","火箭为什么能飞到太空？","火箭向下喷出高速的气体，气体反过来把火箭向上推。推力足够大，就能冲出地球，飞到太空。","你知道哪位宇航员？","Why can rockets fly into space?","A rocket blasts hot gas downwards very fast, and the gas pushes the rocket upwards. If the push is strong enough, the rocket can leave Earth and fly into space.","Which astronaut do you know?"],
 ["交通与科技","🌉","桥为什么不会塌？","桥的形状和材料经过仔细计算，能把重量分散到桥墩上。拱桥和斜拉桥都是很聪明的结构，能撑起很重的车。","你走过最长的桥是哪座？","Why do bridges not fall down?","Engineers work out the shape and materials of a bridge very carefully, so the weight spreads onto the piers. Arch bridges and cable bridges are clever shapes that can hold very heavy cars.","What is the longest bridge you have walked over?"]
];
/* v2.0 quiz: one two-option question per card, answer tied to card text.
   [qZh, correctZh, wrongZh, qEn, correctEn, wrongEn] */
var WHY_QUIZ=[["天空为什么是蓝色的？", "蓝色的光被空气散得到处都是", "天空被涂成了蓝色", "Why is the sky blue?", "Blue light is scattered everywhere by the air", "The sky is painted blue"], ["彩虹是怎么来的？", "阳光被小水滴分成七种颜色", "彩虹是一座桥", "How is a rainbow made?", "Sunlight splits into seven colours in water drops", "A rainbow is a bridge"], ["月亮为什么有时圆有时弯？", "我们看到的亮面大小不一样", "月亮自己会变形状", "Why does the Moon change shape?", "We see different amounts of its bright side", "The Moon changes its own shape"], ["星星为什么一闪一闪？", "流动的空气把星光晃来晃去", "星星在眨眼睛", "Why do stars twinkle?", "Moving air wobbles the starlight", "Stars are blinking"], ["太阳为什么从东边升起？", "是地球在慢慢转动", "太阳绕着地球跑", "Why does the Sun rise in the east?", "The Earth is slowly turning", "The Sun runs around the Earth"], ["云为什么会下雨？", "小水滴太重，空气托不住", "云伤心哭了", "Why does a cloud make rain?", "The drops get too heavy to float", "The cloud is crying"], ["为什么先闪电后打雷？", "光比声音跑得快得多", "雷声迷路了", "Why lightning before thunder?", "Light travels much faster than sound", "The thunder got lost"], ["为什么有春夏秋冬？", "地球斜着身子绕太阳转", "太阳冬天去睡觉", "Why are there seasons?", "Earth leans as it travels around the Sun", "The Sun sleeps in winter"], ["小鸟为什么会飞？", "翅膀推空气，身体又轻", "小鸟有魔法", "Why can birds fly?", "Wings push air and bodies are light", "Birds have magic"], ["鱼怎么在水里呼吸？", "鳃能从水里取出氧气", "鱼一直憋着气", "How do fish breathe in water?", "Gills take oxygen out of the water", "Fish hold their breath"], ["猫头鹰为什么晚上出来？", "大眼睛在黑暗中看得清", "猫头鹰白天睁不开眼", "Why do owls come out at night?", "Big eyes see well in the dark", "Owls cannot open their eyes in daytime"], ["蜜蜂为什么采蜜？", "酿蜂蜜当食物，还帮花传粉", "蜜蜂喜欢吃花瓣", "Why do bees collect nectar?", "To make honey and carry pollen", "Bees love eating petals"], ["蜘蛛为什么织网？", "网能粘住虫子当食物", "网是蜘蛛的床", "Why do spiders make webs?", "The web traps insects for food", "The web is the spider's bed"], ["青蛙为什么跳得远？", "后腿又长又壮像弹簧", "青蛙会飞", "Why can frogs jump far?", "Long strong back legs act like springs", "Frogs can fly"], ["蜗牛为什么背着壳？", "壳是保护身体的家", "壳是蜗牛的帽子", "Why does a snail carry a shell?", "It is a home that protects its body", "It is the snail's hat"], ["大熊猫为什么黑白相间？", "可能帮助它在竹林和雪地里藏起来", "大熊猫穿了黑白衣服", "Why are pandas black and white?", "It may help them hide in bamboo and snow", "Pandas wear black and white clothes"], ["心脏为什么会跳？", "把血液泵到全身", "心脏在唱歌", "Why does the heart beat?", "It pumps blood around the body", "The heart is singing"], ["为什么要刷牙？", "刷掉细菌和残渣，防蛀牙", "牙膏是甜甜的糖", "Why brush our teeth?", "To sweep away germs and stop holes", "Toothpaste is sweet sugar"], ["人为什么要睡觉？", "身体修理自己，大脑整理学习", "睡觉时不用吃饭", "Why do we sleep?", "The body repairs and the brain tidies learning", "Sleeping means no food is needed"], ["哭的时候为什么流眼泪？", "泪腺放出眼泪，还能清洗眼睛", "眼睛漏水了", "Why do tears come out?", "Tear glands let tears out to wash eyes", "The eyes are leaking"], ["骨头有什么用？", "撑起身体，保护里面的器官", "骨头是小石头", "What are bones for?", "They hold us up and protect organs", "Bones are little stones"], ["为什么会打喷嚏？", "把鼻子里的灰尘赶出去", "鼻子在笑", "Why do we sneeze?", "To blow dust out of the nose", "The nose is laughing"], ["肚子为什么会饿？", "食物燃料用完，提醒我们吃饭", "肚子想唱歌", "Why do we feel hungry?", "Food fuel runs out and reminds us to eat", "The tummy wants to sing"], ["耳朵怎么听见声音？", "空气振动敲动耳膜", "耳朵里住着小人", "How do ears hear?", "Shaking air knocks on the eardrum", "Tiny people live in ears"], ["叶子为什么是绿色的？", "叶绿素是绿色的，能抓阳光", "叶子涂了绿油漆", "Why are leaves green?", "Chlorophyll is green and catches sunlight", "Leaves are painted green"], ["花为什么那么香？", "吸引蜜蜂来传粉", "花想洗香香的澡", "Why do flowers smell sweet?", "To attract bees to carry pollen", "Flowers want a sweet bath"], ["种子怎么长成大树？", "有水和阳光，长出根和芽慢慢长大", "种子一夜就变大树", "How does a seed become a tree?", "With water and sun it grows roots and leaves", "A seed becomes a tree in one night"], ["大树下为什么凉快？", "叶子挡住阳光，水汽带走热量", "树下装了空调", "Why is it cool under a tree?", "Leaves block sun and water cools the air", "There is air conditioning under trees"], ["仙人掌为什么有刺？", "防动物吃它，还减少水分流失", "刺是仙人掌的头发", "Why does a cactus have spines?", "To stop animals eating it and save water", "Spines are the cactus's hair"], ["向日葵为什么朝着太阳？", "年轻时跟着太阳转，多晒太阳", "向日葵怕黑", "Why does a sunflower face the Sun?", "Young ones turn to get more sunlight", "Sunflowers are afraid of the dark"], ["秋天叶子为什么掉？", "树省着能量过冬", "叶子想去旅行", "Why do leaves fall in autumn?", "The tree saves energy for winter", "Leaves want to travel"], ["胡萝卜为什么长在土里？", "我们吃的是它的根，存着食物", "胡萝卜在躲猫猫", "Why do carrots grow in soil?", "We eat the root, which stores food", "Carrots are playing hide and seek"], ["冰为什么化成水？", "温度升高，冰融化了", "冰被太阳吃掉了", "Why does ice melt?", "It warms up and melts into water", "The Sun eats the ice"], ["肥皂泡为什么是圆的？", "薄膜缩到最小，球形表面最小", "泡泡最喜欢圆形", "Why are bubbles round?", "The skin pulls smallest as a ball", "Bubbles like circles best"], ["镜子为什么能照出人？", "光滑的镜面把光反射回来", "镜子里住着另一个人", "Why does a mirror show us?", "Its smooth surface bounces light back", "Another person lives in the mirror"], ["磁铁为什么能吸铁？", "磁铁周围有看不见的磁力", "磁铁上涂了胶水", "Why do magnets stick to iron?", "Invisible magnetic force pulls iron", "Magnets are covered in glue"], ["影子是怎么来的？", "身体挡住了直直走的光", "影子是黑色的衣服", "How are shadows made?", "Our body blocks light travelling straight", "A shadow is black clothing"], ["为什么用肥皂洗手？", "肥皂包住细菌，再用水冲走", "肥皂是香水", "Why wash hands with soap?", "Soap wraps germs so water washes them away", "Soap is perfume"], ["冰箱为什么能保鲜？", "里面冷，细菌活动慢，食物坏得慢", "冰箱让食物睡觉", "Why does a fridge keep food fresh?", "Cold slows germs, so food spoils slowly", "The fridge puts food to sleep"], ["气球为什么飞上天？", "里面氦气比空气轻", "气球长了翅膀", "Why does a balloon fly up?", "Helium inside is lighter than air", "The balloon grows wings"], ["飞机为什么能飞？", "翅膀被空气托起，发动机向前推", "飞机被大风吹上天", "Why can aeroplanes fly?", "Air lifts the wings and engines push forwards", "Wind blows planes into the sky"], ["大船为什么不沉？", "船推开的水能托住船", "船不怕水", "Why does a big ship float?", "The water it pushes away holds it up", "Ships are not afraid of water"], ["火车为什么在轨道上跑？", "轨道光滑固定，又稳又省力", "火车不会在路上走", "Why do trains run on tracks?", "Rails are smooth, steady and save energy", "Trains cannot walk on roads"], ["红绿灯为什么是红黄绿？", "红最醒目表示停，绿表示走", "随便选的三种颜色", "Why red, yellow and green lights?", "Red is clearest for stop, green means go", "Any three colours were picked"], ["手机怎么打电话？", "声音变信号，经基站和网络传过去", "声音直接飞到对方耳朵", "How do phones make calls?", "Voice becomes signals sent via masts and network", "The voice flies straight to the other ear"], ["机器人会自己想事情吗？", "它按人写的程序做事", "机器人会自己做梦", "Can robots think by themselves?", "They follow programmes people write", "Robots dream by themselves"], ["火箭怎么飞到太空？", "向下喷气，反过来把火箭推上去", "火箭被风吹上天", "How do rockets reach space?", "Gas blasts down and pushes the rocket up", "Wind blows rockets into space"], ["桥为什么不会塌？", "结构把重量分散到桥墩上", "桥下面有魔法", "Why do bridges not fall down?", "The shape spreads weight onto the piers", "There is magic under bridges"]];
var WHY_CATS=["全部","天空","动物","身体","植物","生活","交通与科技"];
var CAT_EN={"全部":"All","天空":"Sky","动物":"Animals","身体":"Body","植物":"Plants","生活":"Everyday Life","交通与科技":"Transport & Tech"};
var CAT_ICON={"天空":"🌈","动物":"🐼","身体":"❤️","植物":"🌻","生活":"🧲","交通与科技":"🚀"};


function whyCatLabel(c){return (CAT_ICON[c]||"📚")+" "+L(c,CAT_EN[c]||c);}
function whyCardButton(x){
 var b=el("button","why-card focusable");
 b.innerHTML='<span class="cat">'+x.card[1]+" "+esc(L(x.card[0],CAT_EN[x.card[0]]||x.card[0]))+'</span>'+
  '<span class="q">'+LB(esc(x.card[2]),esc(x.card[5]))+"</span>";
 b.addEventListener("click",function(){
  sndPop();
  go("why-card",function(s){buildWhyCard(s,x.i);});
 });
 return b;
}
function buildWhyMenu(scr){
 topBar(scr,"❓ "+L("十万个为什么","Why?"));
 var row=el("div","row");row.style.marginBottom="1.6vh";
 row.appendChild(makeBtn("🌍 "+L("探索世界（在线）","Explore the World (online)"),"green",function(){go("explore",buildExploreCats);}));
 row.appendChild(makeBtn("🎲 "+L("随机一个问题","Random question"),"pink",function(){
   var i=rand(WHY_CARDS.length);
   go("why-card",function(s){buildWhyCard(s,i);});
 }));
 scr.appendChild(row);
 var cats=el("div","row");cats.style.marginBottom="1.8vh";
 WHY_CATS.forEach(function(c){
  var b=el("button","topic-chip focusable",whyCatLabel(c));
  b.addEventListener("click",function(){sndPop();renderCards(c);});
  cats.appendChild(b);
 });
 scr.appendChild(cats);
 var grid=el("div","grid");scr.appendChild(grid);
 function renderCards(cat){
  grid.innerHTML="";
  var all=WHY_CARDS.map(function(card,i){return {card:card,i:i};})
   .filter(function(x){return cat==="全部"||x.card[0]===cat;});
  var list=(cat==="全部")?all.slice(0,8):sample(all,Math.min(7,all.length));
  list.forEach(function(x){grid.appendChild(whyCardButton(x));});
  if(cat!=="全部"){
   grid.appendChild(makeBtn("🔀 "+L("换一批问题","More questions"),"blue small",function(){renderCards(cat);}));
  }
  var first=$(".why-card",grid);if(first)setFocus(first);
 }
 renderCards("全部");
}
function whyClips(idx){
 var m=langMode();
 if(m==="zh")return ["why-"+idx+"-zh"];
 if(m==="en")return ["why-"+idx+"-en"];
 return ["why-"+idx+"-en","why-"+idx+"-zh"];
}
function readWhyCard(idx){
 var card=WHY_CARDS[idx];
 return playClipSeq(whyClips(idx),function(){
  /* fallback only if bundled clip fails: online/device TTS per mode */
  if(langMode()==="zh")return speakRaw(card[2]+" "+card[3],"zh");
  if(langMode()==="en")return speakRaw(card[5]+" "+card[6],"en");
  return speakRaw(card[5]+" "+card[6],"en").then(function(){
   return speakRaw(card[2]+" "+card[3],"zh",speechToken);});
 }).then(function(ok){
  /* v1.8: listening to the end earns 1 star per card per day. */
  if(ok)awardWhyStar(idx);
  return ok;
 });
}
function awardWhyStar(idx){
 var today=starToday();
 if(progress.whyDays.date!==today)
  progress.whyDays={date:today,cards:[]};
 if(progress.whyDays.cards.indexOf(idx)>=0)return 0;
 progress.whyDays.cards.push(idx);
 var awarded=addStars(1,"why");
 saveProgress();
 if(awarded>0){
  sndCorrect();
  var note=document.getElementById("why-star-note");
  if(note)note.textContent="⭐ +1 "+L("听完啦，得一颗星星！",
   "You listened to the end. One star!");
 }
 return awarded;
}
var whyAutoToken=0;
function buildWhyCard(scr,idx){
 var card=WHY_CARDS[idx];
 topBar(scr,card[1]+" "+L(card[0],CAT_EN[card[0]]||card[0]));
 var wrap=el("div","row grow");wrap.style.alignItems="center";wrap.style.gap="3vw";wrap.style.flexWrap="nowrap";
 var left=el("div","center");left.appendChild(el("div","page-emoji",card[1]));
 var right=el("div","");right.style.maxWidth="62vw";
 var q=el("div","question",LB(esc(card[2]),esc(card[5])));
 q.style.textAlign="left";q.style.fontSize=(langMode()==="both"?"2.5vw":"3vw");
 right.appendChild(q);
 var ans=el("div","",'<span id="why-answer">'+LB(esc(card[3]),esc(card[6]))+"</span>");
 if(langMode()==="both")ans.style.fontSize="1.55vw";
 right.appendChild(ans);
 var think=el("div","speech","🤔 "+LB(esc("想一想："+card[4]),esc("Think: "+card[7])));
 think.style.marginTop="1.6vh";
 right.appendChild(think);
 wrap.appendChild(left);wrap.appendChild(right);
 scr.appendChild(wrap);
 var starNote=el("div","feedback","");starNote.id="why-star-note";
 scr.appendChild(starNote);
 var quizPanel=el("div","");quizPanel.id="why-quiz";
 scr.appendChild(quizPanel);
 var row=el("div","row");row.style.justifyContent="center";
 row.appendChild(makeBtn("🔊 "+L("读给我听","Read to me"),"purple",function(){readWhyCard(idx);}));
 row.appendChild(makeBtn("🎯 "+L("小测验","Quiz"),"pink",function(){
  buildWhyQuiz(quizPanel,idx);
 }));
 row.appendChild(makeBtn("🎲 "+L("下一个问题","Next question"),"green",function(){
   var i=rand(WHY_CARDS.length);
   showScreen("why-card",function(s){buildWhyCard(s,i);});
 }));
 row.appendChild(makeBtn("⬅ "+L("返回","Back"),"ghost",function(){goBack();}));
 scr.appendChild(row);
 var tok=++whyAutoToken;
 setTimeout(function(){
  if(tok===whyAutoToken&&currentScreen==="why-card")readWhyCard(idx);
 },500);
}
function buildWhyQuiz(panel,idx){
 var quiz=WHY_QUIZ[idx];if(!quiz)return;
 panel.innerHTML="";
 var q=el("div","question","🎯 "+LB(esc(quiz[0]),esc(quiz[3])));
 q.style.fontSize=langMode()==="both"?"2vw":"2.4vw";
 panel.appendChild(q);
 var opts=shuffle([
  {zh:quiz[1],en:quiz[4],correct:true},
  {zh:quiz[2],en:quiz[5],correct:false}]);
 var row=el("div","row");row.style.justifyContent="center";
 var fb=el("div","feedback","");fb.id="why-quiz-fb";
 var answered=false,tried=false;
 opts.forEach(function(o){
  var b=el("button","option focusable why-quiz-option");
  b.style.minHeight="9vh";b.style.fontSize="1.8vw";b.style.maxWidth="40vw";
  b.innerHTML=LB(esc(o.zh),esc(o.en));
  b.addEventListener("click",function(){
   if(answered)return;
   var firstTry=!tried;
   if(!tried){tried=true;recordResult("why:"+idx,o.correct);}
   if(o.correct){
    answered=true;b.classList.add("correct");sndCorrect();mascotReact("cheer");
    var star=firstTry?addStars(1,"why-quiz"):0;
    fb.textContent="🎉 "+L("答对啦！","Correct!")+(star?" ⭐ +1":"");
    speakMode("答对啦！"+quiz[1],"Correct! "+quiz[4]);
   }else{
    b.classList.add("wrong");sndWrong();mascotReact("think");
    fb.textContent=L("再想一想 💪","Try again 💪");
    speakMode("再想一想","Try again");
   }
  });
  row.appendChild(b);
 });
 panel.appendChild(row);panel.appendChild(fb);
 var first=$(".why-quiz-option",panel);if(first)setFocus(first);
 speakMode(quiz[0],quiz[3]);
}
/* Explore kid-friendly (v2.0): first sentence as a fun fact. */
function funFact(text){
 var t=String(text||"").replace(/\([^)]*\)/g," ").replace(/\s+/g," ").trim();
 var m=t.match(/^[^.!?。！？]+[.!?。！？]/);
 var fact=m?m[0].trim():t;
 if(fact.length>220)fact=fact.slice(0,220)+"…";
 return fact;
}
/* ---------- online explore (Wikipedia zh/en/both per global mode) ---------- */
var EXPLORE_TOPICS={
 "🐼 动物":["大熊猫","长颈鹿","非洲象","狮子","老虎","企鹅","猫头鹰","蜜蜂","蝴蝶","海豚",
  "蓝鲸","章鱼","海龟","青蛙","袋鼠","北极熊","斑马","河马","鳄鱼","蜘蛛",
  "家猫","狗","马","牛","绵羊","鸡","鸭","兔子","猴子","棕熊",
  "狼","狐狸","鹿","松鼠","刺猬","蝙蝠","鲨鱼","水母","海星","螃蟹"],
 "🌻 植物与自然":["向日葵","竹子","仙人掌","苹果","香蕉","草莓","蘑菇","松树","荷花","樱花",
  "西瓜","葡萄","胡萝卜","南瓜","枫树"],
 "☀️ 天空与地球":["太阳","月球","地球","火星","木星","土星","彗星","彩虹","云","雪",
  "闪电","火山","海洋","沙漠","森林","冰川","瀑布","地震","恒星","银河系"],
 "❤️ 身体":["心脏","大脑","眼睛","牙齿","骨骼","血液","耳朵","鼻子"],
 "🚀 交通":["飞机","火车","轮船","自行车","火箭","潜水艇","热气球","消防车","救护车","挖掘机","直升机","帆船"],
 "🍞 食物":["面包","牛奶","鸡蛋","蜂蜜","巧克力","冰淇淋","披萨","面条","奶酪","爆米花"],
 "🗼 世界各地":["长城","金字塔","埃菲尔铁塔","大本钟","泰晤士河","长江","黄河","珠穆朗玛峰","自由女神像","悉尼歌剧院"],
 "🎹 音乐与运动":["钢琴","小提琴","吉他","足球","游泳","芭蕾舞","鼓","风筝"],
 "🤖 科技":["机器人","计算机","手机","望远镜","显微镜","风力发电","太阳能","照相机"],
 "🌦️ 天气与季节":["春天","夏天","秋天","冬天","台风","雾","雨","风"]
};
var EXPLORE_EN={"云": "Cloud", "仙人掌": "Cactus", "企鹅": "Penguin", "兔子": "Rabbit", "冬天": "Winter", "冰川": "Glacier", "冰淇淋": "Ice cream", "刺猬": "Hedgehog", "北极熊": "Polar bear", "南瓜": "Pumpkin", "台风": "Typhoon", "吉他": "Guitar", "向日葵": "Sunflower", "土星": "Saturn", "地球": "Earth", "地震": "Earthquake", "埃菲尔铁塔": "Eiffel Tower", "夏天": "Summer", "大本钟": "Big Ben", "大熊猫": "Giant panda", "大脑": "Brain", "太阳": "Sun", "太阳能": "Solar energy", "奶酪": "Cheese", "家猫": "Cat", "小提琴": "Violin", "巧克力": "Chocolate", "帆船": "Sailboat", "彗星": "Comet", "彩虹": "Rainbow", "心脏": "Heart", "恒星": "Star", "悉尼歌剧院": "Sydney Opera House", "手机": "Mobile phone", "披萨": "Pizza", "挖掘机": "Excavator", "救护车": "Ambulance", "斑马": "Zebra", "春天": "Spring (season)", "显微镜": "Microscope", "月球": "Moon", "望远镜": "Telescope", "木星": "Jupiter", "机器人": "Robot", "松树": "Pine", "松鼠": "Squirrel", "枫树": "Maple", "棕熊": "Brown bear", "森林": "Forest", "樱花": "Cherry blossom", "水母": "Jellyfish", "沙漠": "Desert", "河马": "Hippopotamus", "泰晤士河": "River Thames", "海星": "Starfish", "海洋": "Ocean", "海豚": "Dolphin", "海龟": "Sea turtle", "消防车": "Fire engine", "游泳": "Swimming", "潜水艇": "Submarine", "瀑布": "Waterfall", "火山": "Volcano", "火星": "Mars", "火箭": "Rocket", "火车": "Train", "热气球": "Hot air balloon", "照相机": "Camera", "爆米花": "Popcorn", "牙齿": "Tooth", "牛": "Cattle", "牛奶": "Milk", "狐狸": "Fox", "狗": "Dog", "狮子": "Lion", "狼": "Wolf", "猫头鹰": "Owl", "猴子": "Monkey", "珠穆朗玛峰": "Mount Everest", "直升机": "Helicopter", "眼睛": "Eye", "秋天": "Autumn", "章鱼": "Octopus", "竹子": "Bamboo", "绵羊": "Sheep", "老虎": "Tiger", "耳朵": "Ear", "胡萝卜": "Carrot", "自由女神像": "Statue of Liberty", "自行车": "Bicycle", "芭蕾舞": "Ballet", "苹果": "Apple", "草莓": "Strawberry", "荷花": "Nelumbo nucifera", "葡萄": "Grape", "蓝鲸": "Blue whale", "蘑菇": "Mushroom", "蜂蜜": "Honey", "蜘蛛": "Spider", "蜜蜂": "Bee", "蝙蝠": "Bat", "蝴蝶": "Butterfly", "螃蟹": "Crab", "血液": "Blood", "袋鼠": "Kangaroo", "西瓜": "Watermelon", "计算机": "Computer", "足球": "Association football", "轮船": "Ship", "金字塔": "Pyramid", "钢琴": "Piano", "银河系": "Milky Way", "长城": "Great Wall of China", "长江": "Yangtze", "长颈鹿": "Giraffe", "闪电": "Lightning", "雨": "Rain", "雪": "Snow", "雾": "Fog", "青蛙": "Frog", "非洲象": "African elephant", "面包": "Bread", "面条": "Noodle", "风": "Wind", "风力发电": "Wind power", "风筝": "Kite", "飞机": "Airplane", "香蕉": "Banana", "马": "Horse", "骨骼": "Skeleton", "鲨鱼": "Shark", "鳄鱼": "Crocodile", "鸡": "Chicken", "鸡蛋": "Egg as food", "鸭": "Duck", "鹿": "Deer", "黄河": "Yellow River", "鼓": "Drum", "鼻子": "Nose"};
var EXPLORE_CAT_EN={"🐼 动物":"Animals","🌻 植物与自然":"Plants & Nature","☀️ 天空与地球":"Sky & Earth","❤️ 身体":"Body","🚀 交通":"Transport","🍞 食物":"Food","🗼 世界各地":"Places","🎹 音乐与运动":"Music & Sport","🤖 科技":"Technology","🌦️ 天气与季节":"Weather & Seasons"};
function topicLabel(zh){return L(zh,EXPLORE_EN[zh]||zh);}
function exploreUrl(title,lang){var t=(lang==="en")?(EXPLORE_EN[title]||title):title;return "https://"+lang+".wikipedia.org/api/rest_v1/page/summary/"+encodeURIComponent(t);}

function allTopics(){
 var out=[];
 Object.keys(EXPLORE_TOPICS).forEach(function(c){
  EXPLORE_TOPICS[c].forEach(function(t){out.push({cat:c,title:t});});
 });
 return out;
}
function buildExploreCats(scr){
 topBar(scr,"🌍 "+L("探索世界","Explore the World"));
 scr.appendChild(el("p","subtitle",LB("选一个类别，看看世界上有趣的东西！（内容来自维基百科，建议家长陪读）",
  "Pick a topic and explore the world! (From Wikipedia — best read with a grown-up.)")));
 var row=el("div","row");row.style.marginBottom="1.8vh";
 row.appendChild(makeBtn("🎲 "+L("随机探索","Random explore"),"pink",function(){
   var t=pick(allTopics());
   go("explore-topic",function(s){buildExploreTopic(s,t.title);});
 }));
 var today=allTopics()[Math.floor(Date.now()/86400000)%allTopics().length];
 row.appendChild(makeBtn("📅 "+L("今日探索：","Today: ")+topicLabel(today.title),"green",function(){
   go("explore-topic",function(s){buildExploreTopic(s,today.title);});
 }));
 scr.appendChild(row);
 var grid=el("div","grid");
 var colors=["#3d8bfd","#2fbf71","#ef5da8","#8b5cf6","#ff8c42","#06b6d4"];
 Object.keys(EXPLORE_TOPICS).forEach(function(c,ci){
  var b=el("button","menu-tile focusable");
  b.style.background=colors[ci%colors.length];
  b.style.width="21.8vw";b.style.height="22vh";
  var icon=c.split(" ")[0],nameZh=c.substring(icon.length+1);
  b.innerHTML='<div class="icon" style="font-size:3vw">'+icon+'</div><div class="name" style="font-size:1.7vw">'+
   LB(esc(nameZh),esc(EXPLORE_CAT_EN[c]||nameZh))+'</div><div class="desc">'+
   EXPLORE_TOPICS[c].length+" "+L("个主题","topics")+"</div>";
  b.addEventListener("click",function(){
   sndPop();
   go("explore-list",function(s){buildExploreList(s,c);});
  });
  grid.appendChild(b);
 });
 scr.appendChild(grid);
}
function buildExploreList(scr,cat){
 var icon=cat.split(" ")[0],nameZh=cat.substring(icon.length+1);
 topBar(scr,"🌍 "+L(nameZh,EXPLORE_CAT_EN[cat]||nameZh));
 var grid=el("div","grid");
 EXPLORE_TOPICS[cat].forEach(function(t){
  var b=el("button","topic-chip focusable",esc(topicLabel(t)));
  b.style.fontSize="1.7vw";b.style.padding="1.6vh 2vw";
  b.addEventListener("click",function(){
   sndPop();
   go("explore-topic",function(s){buildExploreTopic(s,t);});
  });
  grid.appendChild(b);
 });
 scr.appendChild(grid);
}
var wikiCache={};
function fetchWiki(title,lang){
 var key=lang+":"+title;
 if(wikiCache[key])return Promise.resolve(wikiCache[key]);
 return nativeFetch(exploreUrl(title,lang)).then(function(j){
  if(!j||!j.extract)throw new Error("no extract");
  wikiCache[key]=j;return j;
 });
}
function buildExploreTopic(scr,title){
 topBar(scr,"🌍 "+topicLabel(title));
 var body=el("div","grow");scr.appendChild(body);
 var mode=langMode();
 var langs=(mode==="both")?["en","zh"]:[mode];
 function cleanExtract(j){
  var e=(j.extract||"").replace(/\s+/g," ").trim();
  var max=(mode==="both")?300:420;
  if(e.length>max)e=e.slice(0,max)+"…";
  return e;
 }
 function render(results){
  body.innerHTML="";
  var wrap=el("div","row");wrap.style.alignItems="center";wrap.style.gap="3vw";wrap.style.flexWrap="nowrap";
  var thumb=null;
  results.forEach(function(r){if(!thumb&&r.data&&r.data.thumbnail)thumb=r.data.thumbnail.source;});
  if(thumb){
   var img=el("img","");img.id="reader-img";img.src=thumb;img.alt=title;
   img.style.maxHeight="52vh";
   wrap.appendChild(img);
  }else{
   var left=el("div","center");left.appendChild(el("div","page-emoji","🌍"));
   wrap.appendChild(left);
  }
  var right=el("div","");right.style.maxWidth="56vw";
  var texts={},facts={},showFull=false;
  results.forEach(function(r){
   if(r.data){texts[r.lang]=cleanExtract(r.data);facts[r.lang]=funFact(r.data.extract);}
  });
  function renderText(){
   right.innerHTML="";
   right.appendChild(el("div","badge","💡 "+L("趣味小知识","Fun fact")));
   langs.forEach(function(lang){
    if(texts[lang]){
     var block=el("div","");
     if(mode==="both")block.appendChild(el("div","badge",lang==="en"?"English":"中文"));
     var shown=showFull?texts[lang]:facts[lang];
     var t=el("div","",'<span id="why-answer">'+esc(shown)+"</span>");
     t.style.fontSize=showFull?(mode==="both"?"1.5vw":"2vw"):
       (mode==="both"?"2vw":"2.6vw");
     block.appendChild(t);
     right.appendChild(block);
    }else{
     right.appendChild(el("div","footer-note",
      "📡 "+(lang==="en"?"English version unavailable right now.":"中文版暂时打不开。")));
    }
   });
   if(!showFull){
    var prompt=el("div","speech","🤔 "+
     LB("你发现了什么？和大人说一说吧！","What did you notice? Tell a grown-up!"));
    prompt.style.marginTop="1.6vh";
    right.appendChild(prompt);
   }
  }
  renderText();
  wrap.appendChild(right);
  body.appendChild(wrap);
  function readAll(){
   var seq=langs.filter(function(l){return texts[l];});
   if(!seq.length)return;
   var first=seq[0];
   var readTexts=showFull?texts:facts;
   var firstPromise=speak((first==="en"?(EXPLORE_EN[title]||title):title)+". "+readTexts[first],first);
   if(seq.length>1){
    firstPromise.then(function(){
     if(currentScreen==="explore-topic")
      speakRaw(title+"。"+readTexts[seq[1]],seq[1],speechToken);
    });
   }
  }
  var row=el("div","row");row.style.justifyContent="center";row.style.marginTop="2vh";
  row.appendChild(makeBtn("🔊 "+L("读给我听","Read to me"),"purple",readAll));
  var moreBtn=makeBtn("👨‍👩‍👧 "+L("和大人一起读","Read more with a grown-up"),"blue",function(){
   showFull=!showFull;
   moreBtn.textContent=showFull?
    "💡 "+L("只看趣味小知识","Fun fact only"):
    "👨‍👩‍👧 "+L("和大人一起读","Read more with a grown-up");
   renderText();
  });
  moreBtn.id="explore-more";
  row.appendChild(moreBtn);
  row.appendChild(makeBtn("🎲 "+L("再探索一个","Explore another"),"green",function(){
   var t=pick(allTopics());
   showScreen("explore-topic",function(s){buildExploreTopic(s,t.title);});
  }));
  row.appendChild(makeBtn("⬅ "+L("返回","Back"),"ghost",function(){goBack();}));
  body.appendChild(row);
  var src=langs.map(function(l){
   var t=(l==="en")?(EXPLORE_EN[title]||title):title;
   return (l==="en"?"English Wikipedia":"中文维基百科")+"《"+esc(t)+"》· "+l+".wikipedia.org/wiki/"+esc(t);
  }).join(" · ");
  body.appendChild(el("div","footer-note",
   L("内容来源：","Source: ")+src+" · CC BY-SA 3.0 · "+L("建议家长陪读","Best read with a grown-up")));
  var first=$(".focusable",row);if(first)setFocus(first);
  setTimeout(function(){
   if(currentScreen!=="explore-topic")return;
   var l=langs[0];
   if(facts[l])speak((l==="en"?(EXPLORE_EN[title]||title):title)+". "+facts[l],l);
   else speak(l==="en"?(EXPLORE_EN[title]||title):title,l);
  },500);
 }
 body.appendChild(el("div","loading",'<span class="spin">🌍</span><br>'+
  L("正在探索「"+esc(title)+"」…","Exploring "+esc(EXPLORE_EN[title]||title)+"…")));
 Promise.all(langs.map(function(l){
  return fetchWiki(title,l).then(function(j){return {lang:l,data:j};},
   function(){return {lang:l,data:null};});
 })).then(function(results){
  if(results.every(function(r){return !r.data;}))throw new Error("offline");
  if(currentScreen==="explore-topic")render(results);
 }).catch(function(){
  if(currentScreen!=="explore-topic")return;
  body.innerHTML="";
  var c=el("div","center grow");
  c.innerHTML='<div class="big-emoji">📡</div><div class="question">'+
   LB("现在连不上网，探索不了「"+esc(title)+"」。先看离线的十万个为什么吧！",
      "No internet right now. Try the offline Why? cards!")+"</div>";
  var row=el("div","row");
  row.appendChild(makeBtn(L("重试","Retry"),"green",function(){showScreen("explore-topic",function(s){buildExploreTopic(s,title);});}));
  row.appendChild(makeBtn(L("看离线问答","Offline Why?"),"blue",function(){goBack();goBack();}));
  c.appendChild(row);body.appendChild(c);
  var first=$(".focusable",c);if(first)setFocus(first);
 });
}
