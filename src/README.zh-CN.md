# 斩雨 · RAINBREAK

在未来东港的三座屋顶上，以枪、刀和反弹炮火击退机械兵团。适合电脑上的 Chrome 或 Edge，需 WebGL 2。成品 Rainbreak.html 已包含画面、代码和音轨，可直接本地打开。支持全屏，单人离线，战斗中切换窗口自动暂停。最高分和设置随浏览器本地存储。刷新会结束当前行动。

## 第一次入场

选「突入东港」体验九战闯关，或选「猎龙行动」直接带四项强化和满能量挑战烛龙。第一战可以先等正面的炮弹接近，看到提示时按右键，尝试在第一次开火前完成弹反。

- WASD 移动，鼠标瞄准。按住 Q 自动追敌，R 快速转身。没有锁定鼠标时还可按左右方向键转向。
- 按住鼠标左键或 J 射击，右键或 F 闪斩、弹反。1、2、3 或滚轮切换枪械。
- 空格二段跳，Shift 向移动方向冲刺，E 在蓄能完成后释放千刃。
- 按 P 暂停或继续，Esc 暂停，M 静音。强化页面可用数字键 1、2、3 选择。
- 完美弹反会反击、回血并召唤影分身。每五次连破也会召唤影分身。蓝色弹板能跳得更高。向红罐开火可引爆它。
- 地面出现红色轨道时可以侧移、跳跃，或者引诱敌人被列车撞击。龙锁或浮游眼出现后优先击破它们。

## 构建与修改

在源码目录运行 npm install 和 npm run build，输出 Rainbreak.html。使用 Node.js 及 npm，首次安装构建依赖需联网。游戏运行时不联网。所有 JS 源文件以 build.cjs 中的顺序在同一作用域打包。

- core.js、mesh.js、world.js 和 models.js 管理渲染、场景、角色与武器建模。
- combat.js、director.js 和 fx.js 管理战斗、关卡、敌人和特效。
- menu.js、style.css 和 overlay.js 包含菜单、强化、界面与提示。
- main.js 处理输入、时间步长和运行状态。
- audio.js 根据战斗事件合成音效并混合配乐。

## 素材说明

3D 模型和场景由程序生成。Three.js 的 MIT 许可见 LICENSE-THREE.txt。音轨 rain.mp3 来自 Sound 生成的 76.8 秒原创器乐音频，经过 MP3 编码。封面原图 cover.png 由内置 ImageGen 生成，title.jpg 为网页内嵌版本。封面生成提示词如下。

Use case: stylized-concept
Asset type: 16:9 landscape key art for an original first person cyberpunk shooter video game title screen, 2048x1152.
Highly graphic, exquisitely crafted cinematic anime graphic novel cover. In a rainstorm on a futuristic Chinese city's rooftop at midnight, the storm is a vibrant ultramarine and teal-blue ink wash. At RIGHT occupying the right half of the frame is the dramatic close upper body silhouette of an original athletic adult cybernetic swordswoman in sleek black layered tactical street armor with orange fabric accents and a streaming vibrant vermilion scarf, drenched short spiky ivory white hair blown to one side, in back three-quarter view turning her head to look down to the LEFT with an angular red and black mechanical half mask covering nose and mouth, piercing amber eyes. Her right arm gripping a single glowing cyan plasma katana drawn and angled upward to top right corner. Looming in the upper middle distance is a colossal sinuous eastern mechanical dragon with antlers, metallic armored scales and long luminous vermilion whiskers, burning amber eyes. A dense city of neon skyscrapers, misty rain and light trails far below. Massive graphic red sun behind the dragon. Strong compositional diagonal strokes, moody vivid electric cyan rim light and rich dark ink shadows. Art direction premium Japanese action illustration with precise graphic hard-edged cel shading, intricate hand inked armor, scattered slashes of warm orange sparks, fine film grain. Restrained color blocking with bold blue-black, icy turquoise and scarlet-orange.
Composition: large heroic figure and action on RIGHT, keep left third mostly dark navy negative space filled with rainy atmospheric city silhouettes for my later title overlay. Full bleed. NO writing, text, logos or typography. No UI, no border, no watermarks. Original character.
