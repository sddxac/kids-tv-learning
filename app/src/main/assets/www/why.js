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
  var first=speakRaw(card[5]+" "+card[6],"en"),tok=speechToken;
  return first.then(function(){
   if(tok!==speechToken)return false;
   return speakRaw(card[2]+" "+card[3],"zh",tok);});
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
function buildWhyQuiz(panel,idx,onCorrect){
 var quiz=WHY_QUIZ[idx];if(!quiz)return;
 panel.innerHTML="";
 var q=el("div","question","🎯 "+LB(esc(quiz[0]),esc(quiz[3])));
 q.style.fontSize=langMode()==="both"?"2vw":"2.4vw";
 panel.appendChild(q);
 var opts=shuffle([
  {zh:quiz[1],en:quiz[4],correct:true,clip:"a"},
  {zh:quiz[2],en:quiz[5],correct:false,clip:"b"}]);
 var row=el("div","row");row.style.justifyContent="center";
 var fb=el("div","feedback","");fb.id="why-quiz-fb";
 var answered=false,tried=false;
 opts.forEach(function(o){
  var b=el("button","option focusable why-quiz-option");
  b.style.minHeight="9vh";b.style.fontSize="1.8vw";b.style.maxWidth="40vw";
  b.innerHTML="🔊 "+LB(esc(o.zh),esc(o.en));
  setOptionSpeech(b,o.zh,o.en,
   "whyquiz-"+idx+"-"+o.clip+"-zh","whyquiz-"+idx+"-"+o.clip+"-en");
  b.addEventListener("click",function(){
   if(answered)return;
   var firstTry=!tried;
   if(!tried){tried=true;recordResult("why:"+idx,o.correct);}
   if(o.correct){
    answered=true;b.classList.add("correct");sndCorrect();mascotReact("cheer");
    var star=firstTry?addStars(1,"why-quiz"):0;
    fb.textContent="🎉 "+L("答对啦！","Correct!")+(star?" ⭐ +1":"");
    var mode=langMode();
    playClipSeq(mode==="zh"?["whyquiz-"+idx+"-a-zh"]:
     mode==="en"?["whyquiz-"+idx+"-a-en"]:
     ["whyquiz-"+idx+"-a-en","whyquiz-"+idx+"-a-zh"],
     function(){return speakMode(quiz[1],quiz[4]);});
    if(onCorrect)advanceLater(onCorrect,2200);
   }else{
    b.classList.add("wrong");sndWrong();mascotReact("think");
    var card=WHY_CARDS[idx];
    var factZh=card?card[3].split("。")[0]+"。":"";
    var factEn=card?card[6].split(". ")[0]+".":"";
    fb.textContent="💡 "+L("想一想刚才卡片里说的话："+factZh,
     "Think about what the card told us: "+factEn);
    narrate(["hint-card-fact"],["hint-card-fact"],
     "想一想刚才卡片里说的话","Think about what the card told us");
   }
  });
  row.appendChild(b);
 });
 panel.appendChild(row);panel.appendChild(fb);
 var first=$(".why-quiz-option",panel);if(first)setFocus(first);
 var qmode=langMode();
 playClipSeq(qmode==="zh"?["whyquiz-"+idx+"-q-zh"]:
  qmode==="en"?["whyquiz-"+idx+"-q-en"]:
  ["whyquiz-"+idx+"-q-en","whyquiz-"+idx+"-q-zh"],
  function(){return speakMode(quiz[0],quiz[3]);});
}
/* Explore facts (v2.1): hand-written child sentence + think question
   per topic [factZh,thinkZh,factEn,thinkEn]; Wikipedia text only
   behind the grown-up toggle. */
var EXPLORE_FACTS={"云":["云是由很多很小很小的水滴组成的。","你觉得云摸起来是什么感觉？","Clouds are made of many tiny drops of water.","What do you think a cloud would feel like to touch?"],"仙人掌":["仙人掌的叶子变成了刺，能帮它省水。","你觉得仙人掌在沙漠里渴不渴？","A cactus has spines instead of leaves, which helps it save water.","What do you think a cactus feels in the hot desert?"],"企鹅":["企鹅是鸟，但它不会飞，却很会游泳。","你觉得企鹅走路为什么摇摇摆摆？","A penguin is a bird that cannot fly, but it swims very well.","What do you think makes penguins waddle when they walk?"],"兔子":["兔子的耳朵很长，能听到很远的声音。","你觉得兔子为什么喜欢跳来跳去？","A rabbit has long ears that help it hear sounds far away.","What do you think a rabbit is listening for?"],"冬天":["冬天天气冷，有时还会下雪。","你觉得冬天动物怎样保暖？","In winter, the weather is cold and it sometimes snows.","What do you think animals do to stay warm in winter?"],"冰川":["冰川是慢慢移动的大冰块。","你觉得冰川移动得快还是慢？","A glacier is a huge piece of ice that moves very slowly.","What do you think a glacier would say if it could talk?"],"冰淇淋":["冰淇淋是用牛奶或奶油冻成的，天气热时化得快。","你觉得冰淇淋为什么会化？","Ice cream is made by freezing milk or cream, and it melts quickly on hot days.","What do you think makes ice cream melt?"],"刺猬":["刺猬身上有很多刺，遇到危险会缩成一个球。","你觉得刺猬的刺摸起来是什么感觉？","A hedgehog has many spines and can curl into a ball when it feels unsafe.","What do you think a hedgehog's spines feel like?"],"北极熊":["北极熊的毛看起来是白色的，皮肤其实是黑色的。","你觉得北极熊在雪地里冷不冷？","A polar bear's fur looks white, but its skin is black.","What do you think a polar bear feels in the snow?"],"南瓜":["南瓜的藤很长，花开过以后慢慢长出大南瓜。","你觉得南瓜能长到多大？","A pumpkin grows slowly on a long vine after its flower opens.","What do you think the biggest pumpkin would look like?"],"台风":["台风是海上来的大风暴，风很强，雨也很大。","你觉得台风来时我们应该待在哪里？","A typhoon is a big storm from the sea with strong wind and heavy rain.","What do you think we should do to stay safe in a big storm?"],"吉他":["吉他有弦，用手指拨一拨就会响。","你觉得吉他能弹出什么声音？","A guitar has strings that make sounds when you pluck them with your fingers.","What do you think a song played on a guitar should sound like?"],"向日葵":["向日葵的花盘很大，里面有很多小种子。","你觉得向日葵为什么喜欢太阳？","A sunflower has a big flower head with many little seeds inside.","What do you think a sunflower likes about the sun?"],"土星":["土星周围有一圈漂亮的环，是冰和石头组成的。","你觉得土星的环像不像呼啦圈？","Saturn has pretty rings around it made of ice and rock.","What do you think Saturn's rings look like?"],"地球":["地球是我们住的星球，上面有海洋和陆地。","你觉得从太空看地球是什么样子？","Earth is the planet we live on, with oceans and land.","What do you think Earth looks like from space?"],"地震":["地震是大地突然摇晃起来。","你觉得地震时我们应该怎样保护自己？","An earthquake is when the ground suddenly shakes.","What do you think we should do to stay safe if the ground shakes?"],"埃菲尔铁塔":["埃菲尔铁塔在巴黎，是用铁建成的塔。","你觉得站在铁塔顶上能看到什么？","The Eiffel Tower is in Paris and is made of iron.","What do you think you could see from the top of the Eiffel Tower?"],"夏天":["夏天天气热，白天比较长。","你觉得夏天最适合做什么？","In summer, the weather is warm and the days are longer.","What do you think is the best thing to do in summer?"],"大本钟":["大本钟在伦敦，钟声很响。","你觉得大本钟的钟声像什么？","Big Ben is in London and its bell makes a loud sound.","What do you think Big Ben's bell sounds like?"],"大熊猫":["大熊猫最喜欢吃竹子。","你觉得大熊猫为什么是黑白色的？","Giant pandas love to eat bamboo.","What do you think makes pandas black and white?"],"大脑":["大脑在头里面，帮我们想事情和记住东西。","你觉得大脑睡觉时在做什么？","Your brain is inside your head and helps you think and remember.","What do you think your brain does while you sleep?"],"太阳":["太阳是一颗恒星，它的光和热来到地球。","你觉得太阳每天早上醒来时会说什么？","The Sun is a star, and its light and heat reach Earth.","What do you think the Sun would say in the morning?"],"太阳能":["太阳能板能把阳光变成电。","你觉得阴天时太阳能板还能工作吗？","Solar panels can turn sunlight into electricity.","What do you think solar panels do on a cloudy day?"],"奶酪":["奶酪是用牛奶做成的，有的软，有的硬。","你觉得奶酪上的小洞是怎样来的？","Cheese is made from milk, and some cheeses are soft while others are hard.","What do you think makes holes in some cheese?"],"家猫":["猫咪开心的时候，常常会发出呼噜呼噜的声音。","你觉得猫咪为什么喜欢睡觉？","Cats often purr when they feel happy and safe.","What do you think cats dream about when they sleep?"],"小提琴":["小提琴用弓拉弦，就会发出歌唱一样的声音。","你觉得小提琴的声音像谁在唱歌？","A violin makes a singing sound when a bow moves across its strings.","What do you think a violin song about a bird would sound like?"],"巧克力":["巧克力是用可可豆做成的。","你觉得可可豆本来是甜的还是苦的？","Chocolate is made from cacao beans.","What do you think cacao beans taste like before they become chocolate?"],"帆船":["帆船靠风吹着帆，在水上前进。","你觉得没有风时帆船怎么办？","A sailing boat moves on water when wind pushes its sail.","What do you think a sailing boat does when there is no wind?"],"彗星":["彗星靠近太阳时，身后会拖着一条发光的尾巴。","你觉得彗星的尾巴像什么？","When a comet comes near the Sun, it grows a glowing tail behind it.","What do you think a comet's tail looks like?"],"彩虹":["阳光穿过雨滴时，天空中有时会出现彩虹。","你觉得彩虹的尽头有什么？","A rainbow can appear when sunlight shines through raindrops.","What do you think is at the end of a rainbow?"],"心脏":["心脏在胸口里跳动，把血液送到全身。","你觉得跑步后心脏为什么跳得快？","Your heart beats in your chest and sends blood around your body.","What do you think makes your heart beat faster when you run?"],"恒星":["恒星会自己发光，太阳就是一颗恒星。","你觉得星星白天去哪里了？","Stars make their own light, and the Sun is a star.","What do you think happens to stars in the daytime?"],"悉尼歌剧院":["悉尼歌剧院的屋顶像一片片白色的帆。","你觉得它的屋顶还像什么？","The Sydney Opera House has a roof that looks like white sails.","What do you think the Sydney Opera House roof looks like?"],"手机":["手机能让我们和很远的人说话和发消息。","你觉得手机是怎样把声音送到远方的？","A phone lets us talk and send messages to people far away.","What do you think happens to your voice when you use a phone?"],"披萨":["披萨是圆圆的饼，上面常常有奶酪和番茄。","你觉得披萨上放什么最好吃？","A pizza is a round flat bread often topped with cheese and tomato.","What do you think is the tastiest pizza topping?"],"挖掘机":["挖掘机有大大的铲斗，能挖土和搬石头。","你觉得挖掘机能挖多深的洞？","A digger has a big bucket that can dig soil and move rocks.","What do you think a digger could build?"],"救护车":["救护车把生病或受伤的人送到医院。","你觉得救护车为什么要鸣笛？","An ambulance takes people who are ill or hurt to hospital.","What do you think the ambulance siren is telling other cars?"],"斑马":["每匹斑马身上的条纹都不一样。","你觉得斑马是白底黑纹还是黑底白纹？","Every zebra has its own pattern of stripes.","What do you think: is a zebra white with black stripes or black with white stripes?"],"春天":["春天很多花开了，树长出新叶子。","你觉得春天第一朵花会是什么颜色？","In spring, many flowers open and trees grow new leaves.","What do you think the first spring flower looks like?"],"显微镜":["显微镜能把很小的东西放大，让我们看清楚。","你觉得一滴水里藏着什么小东西？","A microscope makes very small things look big so we can see them.","What do you think tiny things hide in a drop of water?"],"月球":["月球绕着地球转，我们看到它的形状会慢慢变化。","你觉得月亮为什么有时圆有时弯？","The Moon goes around Earth, and the shape we see slowly changes.","What do you think makes the Moon look round or curved?"],"望远镜":["望远镜能让我们看清很远的星星和月亮。","你觉得用望远镜看月亮会看到什么？","A telescope helps us see faraway stars and the Moon clearly.","What do you think you would see looking at the Moon through a telescope?"],"木星":["木星是很大的行星，上面有一个大大的风暴。","你觉得木星上的大风暴会停下来吗？","Jupiter is a very big planet with a huge storm on it.","What do you think the big storm on Jupiter sounds like?"],"机器人":["机器人是人做出来的机器，能按指令做事情。","你觉得机器人能帮我们做什么？","A robot is a machine made by people that can follow instructions.","What do you think a robot could help us do?"],"松树":["松树的叶子像细细的针，冬天也不掉光。","你觉得松树为什么不怕冬天？","A pine tree has leaves like thin needles and keeps many of them in winter.","What do you think a pine tree feels in winter?"],"松鼠":["松鼠会把坚果藏起来，留着以后吃。","你觉得松鼠能记住藏坚果的地方吗？","A squirrel hides nuts to eat later.","What do you think a squirrel does if it forgets where it hid a nut?"],"枫树":["枫树的叶子秋天常常变成红色和橙色。","你觉得枫叶为什么会变色？","Maple leaves often turn red and orange in autumn.","What do you think makes maple leaves change colour?"],"棕熊":["棕熊冬天会睡很久，叫做冬眠。","你觉得棕熊冬眠时会梦见什么？","A brown bear sleeps for a long time in winter, which is called hibernation.","What do you think a brown bear dreams about in winter?"],"森林":["森林里有很多树，是许多动物的家。","你觉得森林里最安静的时候是什么时候？","A forest has many trees and is home to many animals.","What do you think a forest sounds like at night?"],"樱花":["樱花开得很美，但花期很短。","你觉得樱花落下来的时候像什么？","Cherry blossom is very pretty, but it only flowers for a short time.","What do you think falling cherry blossom looks like?"],"水母":["水母没有骨头，身体软软的，像一把小伞。","你觉得水母在海里漂来漂去开不开心？","A jellyfish has no bones and its soft body looks like a little umbrella.","What do you think a jellyfish feels as it drifts in the sea?"],"沙漠":["沙漠很干，雨下得很少。","你觉得沙漠里的动物怎样找水喝？","A desert is very dry and gets very little rain.","What do you think desert animals do to find water?"],"河马":["河马白天喜欢泡在水里，晚上出来吃草。","你觉得河马为什么喜欢泡在水里？","A hippo likes to stay in water in the day and eat grass at night.","What do you think a hippo likes about being in the water?"],"泰晤士河":["泰晤士河流过伦敦，上面有很多桥。","你觉得泰晤士河里住着什么动物？","The River Thames flows through London and has many bridges over it.","What do you think lives in the River Thames?"],"海星":["海星断了一条胳膊，有时还能再长出来。","你觉得海星像不像天上的星星？","If a starfish loses an arm, it can sometimes grow a new one.","What do you think a starfish looks like?"],"海洋":["海洋很大很深，里面住着很多动物。","你觉得海洋深处黑不黑？","The ocean is very big and deep, and many animals live in it.","What do you think animals see deep in the ocean?"],"海豚":["海豚会跳出水面，还会发出哨子一样的声音。","你觉得海豚在和朋友说什么？","Dolphins jump out of the water and make whistling sounds.","What do you think dolphins say to their friends?"],"海龟":["海龟用像桨一样的鳍在海里游泳。","你觉得海龟背着壳游泳累不累？","A sea turtle swims in the sea with flippers like paddles.","What do you think it feels like to swim with a shell on your back?"],"消防车":["消防车载着水和梯子，帮助消防员灭火。","你觉得消防员还需要带什么工具？","A fire engine carries water and ladders to help firefighters put out fires.","What do you think firefighters need to take with them?"],"游泳":["游泳时手和脚一起动，身体就能在水里前进。","你觉得游泳时为什么要戴泳镜？","When you swim, your arms and legs move together to push you through the water.","What do you think swimming feels like?"],"潜水艇":["潜水艇能在水下面走，像一条大鱼。","你觉得潜水艇在水下能看到什么？","A submarine can travel under water like a big fish.","What do you think you would see under the sea in a submarine?"],"瀑布":["瀑布是河水从高处哗哗流下来的地方。","你觉得瀑布的声音像什么？","A waterfall is where river water rushes down from a high place.","What do you think a waterfall sounds like?"],"火山":["火山喷发时，热热的岩浆会从山里流出来。","你觉得火山里面是什么样子的？","When a volcano erupts, hot melted rock can flow out of the mountain.","What do you think it looks like inside a volcano?"],"火星":["火星看起来有点红，因为它的土里有铁锈一样的颜色。","你觉得火星上冷不冷？","Mars looks a bit red because its soil has a rusty colour.","What do you think it would feel like to stand on Mars?"],"火箭":["火箭能把宇航员和卫星送到太空。","你觉得坐火箭去太空会看到什么？","A rocket can carry astronauts and satellites into space.","What do you think you would see on a rocket trip to space?"],"火车":["火车沿着铁轨走，能载很多很多人。","你觉得火车为什么要沿着铁轨走？","A train travels on rails and can carry many people.","What do you think a train journey sounds like?"],"热气球":["热气球里的热空气帮它慢慢升上天空。","你觉得坐在热气球里安静吗？","Hot air inside a balloon helps it rise slowly into the sky.","What do you think it feels like to float in a hot air balloon?"],"照相机":["照相机能把看到的画面变成照片留下来。","你觉得第一张照片拍的是什么？","A camera can turn what it sees into a photo to keep.","What do you think you would take a photo of first?"],"爆米花":["玉米粒加热后会砰地爆开，变成爆米花。","你觉得玉米粒爆开时在想什么？","When corn kernels get hot, they pop open and become popcorn.","What do you think popcorn sounds like as it pops?"],"牙齿":["牙齿帮我们咬碎食物，所以要每天刷牙。","你觉得牙齿为什么会掉下来换新的？","Your teeth help you bite and chew food, so we brush them every day.","What do you think happens when a tooth falls out?"],"牛":["牛有四个胃，能慢慢消化吃下去的草。","你觉得牛为什么总是慢慢嚼东西？","A cow has four stomachs to help it digest grass slowly.","What do you think a cow is thinking while it chews slowly?"],"牛奶":["牛奶来自奶牛，里面有钙，能帮骨头长结实。","你觉得小牛为什么要喝牛奶？","Milk comes from cows and has calcium to help bones grow strong.","What do you think a calf likes about milk?"],"狐狸":["狐狸的耳朵很灵，能听到雪下面的小动物。","你觉得狐狸为什么跳起来扑向雪地？","A fox has very good ears and can hear small animals under snow.","What do you think a fox is listening for in the snow?"],"狗":["狗的鼻子很灵，能闻到很多我们闻不到的味道。","你觉得狗最喜欢闻什么味道？","A dog's nose is very good and can smell things we cannot.","What do you think is a dog's favourite smell?"],"狮子":["公狮子的头周围有一圈毛，叫做鬃毛。","你觉得狮子的吼声能传多远？","A male lion has a ring of hair around its head called a mane.","What do you think a lion's roar sounds like up close?"],"狼":["狼常常和家人一起生活，一起找食物。","你觉得狼对着月亮叫是在说什么？","Wolves often live with their family and look for food together.","What do you think a wolf is saying when it howls?"],"猫头鹰":["猫头鹰的眼睛很大，能在夜里看东西。","你觉得猫头鹰白天会做什么？","An owl has big eyes that help it see at night.","What do you think an owl does during the day?"],"猴子":["猴子用长长的尾巴帮自己在树上保持平衡。","你觉得猴子在树上荡来荡去好玩吗？","A monkey uses its long tail to help it balance in trees.","What do you think it feels like to swing through the trees?"],"珠穆朗玛峰":["珠穆朗玛峰是很高很高的山，山顶有雪。","你觉得爬到山顶会看到什么？","Mount Everest is a very high mountain with snow on top.","What do you think you would see from the top of Mount Everest?"],"直升机":["直升机头顶的螺旋桨转起来，就能飞上天。","你觉得直升机为什么能停在空中？","A helicopter flies when the big blades on top spin round.","What do you think helps a helicopter stay in the air?"],"眼睛":["眼睛帮我们看颜色、形状和光。","你觉得闭上眼睛时还能看到什么？","Your eyes help you see colours, shapes and light.","What do you think you can see with your eyes closed?"],"秋天":["秋天很多树叶变成黄色和红色，然后落下来。","你觉得落叶踩上去是什么声音？","In autumn, many leaves turn yellow and red, then fall down.","What do you think fallen leaves sound like under your feet?"],"章鱼":["章鱼有八条胳膊，上面有很多小吸盘。","你觉得章鱼用八条胳膊能同时做什么？","An octopus has eight arms with many little suckers on them.","What do you think an octopus could do with eight arms at once?"],"竹子":["竹子长得很快，有时一天就能长高很多。","你觉得竹子为什么长得这么快？","Bamboo grows very fast and can grow a lot in one day.","What do you think bamboo would say if it could talk?"],"绵羊":["绵羊身上的毛又厚又软，可以做成毛线。","你觉得绵羊夏天穿着厚毛衣热不热？","A sheep's wool is thick and soft, and people can make yarn from it.","What do you think a sheep feels like in its thick wool in summer?"],"老虎":["每只老虎身上的条纹都不一样。","你觉得老虎的条纹能帮它做什么？","Every tiger has its own pattern of stripes.","What do you think a tiger's stripes help it do?"],"耳朵":["耳朵帮我们听声音，还帮我们保持平衡。","你觉得耳朵能听到多小的声音？","Your ears help you hear sounds and keep your balance.","What do you think is the quietest sound you can hear?"],"胡萝卜":["我们吃的胡萝卜是长在土里的根。","你觉得胡萝卜在土里能看到什么？","The carrot we eat is a root that grows under the soil.","What do you think a carrot sees under the soil?"],"自由女神像":["自由女神像在纽约，手里举着火炬。","你觉得自由女神像为什么举着火炬？","The Statue of Liberty is in New York and holds a torch up high.","What do you think the Statue of Liberty's torch means?"],"自行车":["骑自行车时，脚踩踏板，轮子就会转。","你觉得骑自行车时怎样保持平衡？","When you ride a bicycle, your feet push the pedals and the wheels turn.","What do you think helps you balance on a bicycle?"],"芭蕾舞":["芭蕾舞者能踮起脚尖，轻轻地转圈。","你觉得芭蕾舞者为什么穿特别的鞋子？","Ballet dancers can stand on their toes and turn gently.","What do you think it feels like to dance on your toes?"],"苹果":["苹果树开花以后，才会慢慢长出苹果。","你觉得苹果最喜欢什么颜色？","Apples grow slowly after the apple tree has flowers.","What do you think is the tastiest colour of apple?"],"草莓":["草莓的种子长在果实的外面。","你觉得草莓身上的小点点是什么？","A strawberry's seeds are on the outside of the fruit.","What do you think the little dots on a strawberry are?"],"荷花":["荷花的叶子很大，水珠在上面会滚来滚去。","你觉得荷叶为什么不怕水？","A lotus leaf is big, and water drops roll around on it.","What do you think a water drop feels like rolling on a lotus leaf?"],"葡萄":["葡萄一串一串地长在藤上。","你觉得葡萄为什么要挤在一起长？","Grapes grow in bunches on a vine.","What do you think grapes like about growing together?"],"蓝鲸":["蓝鲸是很大的动物，它的心脏也很大。","你觉得蓝鲸在海里唱歌给谁听？","A blue whale is a very big animal with a very big heart.","What do you think a blue whale sings to in the sea?"],"蘑菇":["蘑菇不是植物，它是真菌。","你觉得蘑菇为什么喜欢潮湿的地方？","A mushroom is not a plant; it is a fungus.","What do you think a mushroom likes about damp places?"],"蜂蜜":["蜂蜜是蜜蜂用花蜜做成的，甜甜的。","你觉得蜜蜂要飞多少朵花才能做蜂蜜？","Honey is made by bees from nectar in flowers and tastes sweet.","What do you think bees do to make honey?"],"蜘蛛":["蜘蛛用丝织网，用来捉小虫子。","你觉得蜘蛛织网要花多长时间？","A spider makes a web from silk to catch small insects.","What do you think a spider thinks about while it makes its web?"],"蜜蜂":["蜜蜂在花丛中飞来飞去，帮花朵传粉。","你觉得蜜蜂是怎样找到回家的路的？","Bees fly from flower to flower and help flowers make seeds.","What do you think helps a bee find its way home?"],"蝙蝠":["蝙蝠是会飞的哺乳动物，晚上出来找虫子吃。","你觉得蝙蝠倒挂着睡觉晕不晕？","A bat is a mammal that can fly and looks for insects at night.","What do you think it feels like to sleep upside down?"],"蝴蝶":["蝴蝶小时候是毛毛虫，长大后才有翅膀。","你觉得毛毛虫变成蝴蝶时会梦见什么？","A butterfly starts as a caterpillar and grows wings later.","What do you think a caterpillar dreams about before it becomes a butterfly?"],"螃蟹":["螃蟹走路的时候常常横着走。","你觉得螃蟹为什么横着走？","Crabs often walk sideways.","What do you think it feels like to walk sideways all the time?"],"血液":["血液在身体里流动，把氧气送到各个地方。","你觉得血液为什么是红色的？","Blood flows around your body and carries oxygen to every part.","What do you think makes blood red?"],"袋鼠":["袋鼠妈妈肚子上有个口袋，小宝宝住在里面。","你觉得小袋鼠在口袋里舒服吗？","A mother kangaroo has a pouch on her tummy where her baby lives.","What do you think it feels like inside a kangaroo's pouch?"],"西瓜":["西瓜里面有很多水，吃起来甜甜的。","你觉得西瓜为什么这么大？","A watermelon has lots of water inside and tastes sweet.","What do you think a watermelon needs to grow so big?"],"计算机":["计算机能很快地算数，还能记住很多东西。","你觉得计算机最擅长做什么？","A computer can count very quickly and remember lots of things.","What do you think computers are best at?"],"足球":["踢足球时，球员用脚把球踢进球门。","你觉得守门员为什么要戴手套？","In football, players kick the ball with their feet to score a goal.","What do you think a goalkeeper watches most carefully?"],"轮船":["大轮船能在海上走，载人和货物。","你觉得轮船为什么不会沉下去？","A big ship can travel on the sea carrying people and things.","What do you think helps a big ship float?"],"金字塔":["埃及的金字塔是古代人用大石头建成的。","你觉得古人怎样把大石头搬上去？","The pyramids in Egypt were built long ago from big stones.","What do you think people long ago used to move the big stones?"],"钢琴":["钢琴有很多黑白琴键，按下去就会发出声音。","你觉得钢琴为什么有黑键也有白键？","A piano has many black and white keys, and pressing them makes sounds.","What do you think a piano song about rain would sound like?"],"银河系":["银河系里有很多很多恒星，我们的太阳也在里面。","你觉得银河系像不像一条发光的河？","The Milky Way has very many stars, and our Sun is one of them.","What do you think the Milky Way looks like?"],"长城":["长城很长很长，是古代人修建的墙。","你觉得走完长城要走多久？","The Great Wall is very long and was built by people long ago.","What do you think it would feel like to walk along the Great Wall?"],"长江":["长江是中国很长的一条河，流进大海。","你觉得长江的水要流多久才能到大海？","The Yangtze is a very long river in China that flows to the sea.","What do you think a drop of water sees on its way down the Yangtze?"],"长颈鹿":["长颈鹿的脖子很长，能吃到高高树上的叶子。","你觉得长颈鹿睡觉时会把脖子放在哪里？","A giraffe has a very long neck to reach leaves high in trees.","What do you think a giraffe does with its neck when it sleeps?"],"闪电":["闪电是云里很强的电放出来的光。","你觉得为什么先看到闪电，后听到雷声？","Lightning is a bright flash of electricity from clouds.","What do you think comes first, lightning or thunder?"],"雨":["雨是从云里落下来的水滴。","你觉得雨滴落到地上后去哪里了？","Rain is drops of water falling from clouds.","What do you think happens to raindrops after they land?"],"雪":["雪花有很多种形状，常常有六个角。","你觉得雪花落在手上为什么会化？","Snowflakes have many shapes and often have six points.","What do you think happens to a snowflake on your hand?"],"雾":["雾是贴近地面的小水滴，让我们看不清远处。","你觉得雾里走路是什么感觉？","Fog is made of tiny water drops near the ground that make it hard to see far away.","What do you think it feels like to walk in fog?"],"青蛙":["青蛙小时候是蝌蚪，长大后会跳也会游泳。","你觉得青蛙的叫声像什么？","A frog starts as a tadpole, then learns to jump and swim.","What do you think a frog's croak sounds like?"],"非洲象":["非洲象的耳朵很大，像两把大扇子。","你觉得大象用长鼻子还能做什么？","An African elephant has big ears like two large fans.","What do you think an elephant can do with its long trunk?"],"面包":["面包是用面粉做的，烤的时候会慢慢变大。","你觉得面包烤好时是什么味道？","Bread is made from flour and grows bigger as it bakes.","What do you think fresh bread smells like?"],"面条":["面条是用面粉做的，长长细细的。","你觉得面条为什么这么长？","Noodles are made from flour and are long and thin.","What do you think is the best way to eat long noodles?"],"风":["风是流动的空气，我们能感觉到它吹过脸。","你觉得风能把什么吹起来？","Wind is moving air that we can feel blowing on our faces.","What do you think the wind can lift into the air?"],"风力发电":["风吹动大风车转动，就能发电。","你觉得风力发电的大风车为什么这么高？","Wind turns big turbines to make electricity.","What do you think big wind turbines look like spinning?"],"风筝":["风筝靠风飞上天，手里的线拉着它。","你觉得风筝在天上能看到什么？","A kite flies in the wind while a string in your hand holds it.","What do you think a kite sees from high in the sky?"],"飞机":["飞机有翅膀，能在天上飞得很远。","你觉得坐在飞机上看云是什么感觉？","An aeroplane has wings and can fly a long way through the sky.","What do you think clouds look like from an aeroplane?"],"香蕉":["香蕉长在很大的植物上，一串一串地挂着。","你觉得香蕉为什么弯弯的？","Bananas grow in bunches on a very big plant.","What do you think makes a banana curved?"],"马":["马站着也能睡觉。","你觉得马跑起来的时候开不开心？","A horse can sleep while it is standing up.","What do you think a horse feels when it runs?"],"骨骼":["骨头撑起我们的身体，保护里面的器官。","你觉得没有骨头我们会是什么样子？","Your bones hold up your body and protect the parts inside.","What do you think we would look like without bones?"],"鲨鱼":["鲨鱼的牙齿掉了以后，还会长出新的。","你觉得鲨鱼为什么要一直游泳？","When a shark loses a tooth, a new one can grow.","What do you think a shark sees as it swims?"],"鳄鱼":["鳄鱼的牙齿掉了以后，还会长出新的。","你觉得鳄鱼张着大嘴是在笑吗？","When a crocodile loses a tooth, a new one can grow.","What do you think a crocodile is doing when it opens its big mouth?"],"鸡":["母鸡会下蛋，小鸡从蛋里孵出来。","你觉得小鸡在蛋壳里能听到外面的声音吗？","A hen lays eggs, and chicks hatch out of the eggs.","What do you think a chick can hear inside its egg?"],"鸡蛋":["鸡蛋的壳很硬，里面有蛋黄和蛋白。","你觉得鸡蛋为什么是圆圆的？","An egg has a hard shell with a yolk and white inside.","What do you think an egg's shell is for?"],"鸭":["鸭子的脚像小桨，帮它在水里游泳。","你觉得鸭子为什么不怕水？","A duck's feet are like little paddles that help it swim.","What do you think a duck likes about the water?"],"鹿":["公鹿头上的角每年会掉下来，再长出新的。","你觉得鹿的角像不像树枝？","A male deer loses its antlers each year and grows new ones.","What do you think a deer's antlers look like?"],"黄河":["黄河的水带着黄色的泥沙，所以看起来黄黄的。","你觉得黄河为什么叫黄河？","The Yellow River carries yellow soil in its water, so it looks yellow.","What do you think makes the Yellow River yellow?"],"鼓":["敲鼓时鼓面会震动，发出咚咚的声音。","你觉得鼓声像什么动物的脚步？","When you hit a drum, its top shakes and makes a deep sound.","What do you think drum beats sound like?"],"鼻子":["鼻子帮我们闻味道，也帮我们呼吸。","你觉得什么味道最好闻？","Your nose helps you smell and breathe.","What do you think is the nicest smell?"]};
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
/* Explore bundled-audio index (v2.2) — DETERMINISTIC, audio generation
   must use exactly this order: exploreTopicsFlat() is EXPLORE_TOPICS
   flattened category by category in declaration order (animals 40,
   plants 15, sky/earth 20, body 8, transport 12, food 10, places 10,
   music/sport 8, technology 8, weather/seasons 8 = 139 topics),
   topics in array order within each category. idx is 0-based:
   0=大熊猫, 39=螃蟹, 40=向日葵, 138=风. Clips are
   explore-<idx>-en.mp3 / explore-<idx>-zh.mp3, each reading
   "<fun fact> <think question>" in that language (title shown on screen). */
function exploreTopicsFlat(){return allTopics();}
function exploreTopicIndex(title){
 var flat=exploreTopicsFlat();
 for(var i=0;i<flat.length;i++)
  if(flat[i].title===title)return i;
 return -1;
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
 var fact=EXPLORE_FACTS[title]||["","","",""];
 var factText={zh:fact[0],en:fact[2]};
 var thinkText={zh:fact[1],en:fact[3]};
 var wikiTexts={},thumb=null,showFull=false,wikiState="loading";
 function cleanExtract(j){
  var e=(j.extract||"").replace(/\s+/g," ").trim();
  var max=(mode==="both")?300:420;
  if(e.length>max)e=e.slice(0,max)+"…";
  return e;
 }
 var wrap=el("div","row");wrap.style.alignItems="center";
 wrap.style.gap="3vw";wrap.style.flexWrap="nowrap";
 var media=el("div","center");
 media.appendChild(el("div","page-emoji","🌍"));
 wrap.appendChild(media);
 var right=el("div","");right.style.maxWidth="56vw";
 wrap.appendChild(right);
 body.appendChild(wrap);
 function renderText(){
  right.innerHTML="";
  if(!showFull){
   right.appendChild(el("div","badge","💡 "+L("趣味小知识","Fun fact")));
   langs.forEach(function(lang){
    var t=el("div","",'<span id="why-answer">'+esc(factText[lang])+"</span>");
    t.style.fontSize=(mode==="both"?"2.1vw":"2.7vw");
    right.appendChild(t);
   });
   var prompt=el("div","speech","🤔 "+
    LB(esc(thinkText.zh),esc(thinkText.en)));
   prompt.style.marginTop="1.6vh";
   right.appendChild(prompt);
  }else{
   right.appendChild(el("div","badge","👨‍👩‍👧 "+
    L("和大人一起读（维基百科）","Read with a grown-up (Wikipedia)")));
   if(wikiState==="loading")
    right.appendChild(el("div","footer-note","📡 "+
     L("正在打开维基百科…","Opening Wikipedia…")));
   else if(wikiState==="offline")
    right.appendChild(el("div","footer-note","📡 "+
     L("现在连不上网，维基百科打不开。趣味小知识离线也能看哦！",
       "No internet right now, so Wikipedia will not open. The fun fact works offline!")));
   langs.forEach(function(lang){
    if(wikiTexts[lang]){
     var block=el("div","");
     if(mode==="both")block.appendChild(el("div","badge",lang==="en"?"English":"中文"));
     var t=el("div","",'<span id="why-answer">'+esc(wikiTexts[lang])+"</span>");
     t.style.fontSize=(mode==="both"?"1.5vw":"2vw");
     block.appendChild(t);
     right.appendChild(block);
    }
   });
  }
 }
 renderText();
 function readAll(){
  if(showFull){
   var seq=langs.filter(function(l){return wikiTexts[l];});
   if(!seq.length)return;
   var first=seq[0];
   var wikiFirst=speak((first==="en"?(EXPLORE_EN[title]||title):title)+". "+
    wikiTexts[first],first),wikiTok=speechToken;
   wikiFirst.then(function(){
     if(seq.length>1&&currentScreen==="explore-topic"&&
        wikiTok===speechToken)
      speakRaw(title+"。"+wikiTexts[seq[1]],seq[1],wikiTok);
    });
   return;
  }
  var zh=title+"。"+factText.zh+" "+thinkText.zh;
  var en=(EXPLORE_EN[title]||title)+". "+factText.en+" "+thinkText.en;
  var idx=exploreTopicIndex(title);
  function readLang(lang){
   var text=(lang==="zh")?zh:en;
   if(idx<0)return speak(text,lang);
   return playClip("explore-"+idx+"-"+lang,function(){
    /* clip missing/failed: online TTS, then device voice */
    return speakRaw(text,lang);
   });
  }
  if(mode==="zh")readLang("zh");
  else if(mode==="en")readLang("en");
  else{
   var enRead=readLang("en"),enTok=clipToken;
   enRead.then(function(){
    if(currentScreen==="explore-topic"&&enTok===clipToken)
     readLang("zh");
   });
  }
 }
 var row=el("div","row");row.style.justifyContent="center";
 row.style.marginTop="2vh";
 row.appendChild(makeBtn("🔊 "+L("读给我听","Read to me"),"purple",readAll));
 var moreBtn=makeBtn("👨‍👩‍👧 "+L("和大人一起读","Read more with a grown-up"),"blue",
  function(){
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
  return (l==="en"?"English Wikipedia":"中文维基百科")+"《"+esc(t)+"》· "+
   l+".wikipedia.org/wiki/"+esc(t);
 }).join(" · ");
 body.appendChild(el("div","footer-note",
  L("趣味小知识为本应用原创；和大人一起读来源：",
    "Fun fact written for this app; grown-up text from: ")+
  src+" · CC BY-SA 3.0"));
 var first=$(".focusable",row);if(first)setFocus(first);
 setTimeout(function(){
  if(currentScreen==="explore-topic")readAll();
 },500);
 /* Wikipedia loads in the background for the photo + grown-up text;
    the hand-written fact above never waits for the network. */
 Promise.all(langs.map(function(l){
  return fetchWiki(title,l).then(function(j){return {lang:l,data:j};},
   function(){return {lang:l,data:null};});
 })).then(function(results){
  if(currentScreen!=="explore-topic")return;
  var any=false;
  results.forEach(function(r){
   if(r.data){any=true;wikiTexts[r.lang]=cleanExtract(r.data);
    if(!thumb&&r.data.thumbnail)thumb=r.data.thumbnail.source;}
  });
  wikiState=any?"ready":"offline";
  if(thumb){
   media.innerHTML="";
   var img=el("img","");img.id="reader-img";img.src=thumb;img.alt=title;
   img.style.maxHeight="52vh";
   media.appendChild(img);
  }
  if(showFull)renderText();
 });
}
