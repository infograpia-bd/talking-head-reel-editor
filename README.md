# Talking-Head Reel Editor: a skill for Claude

কথা বলার সাধারণ ভিডিও দিন, Claude সেটাকে সুন্দর রিল বানিয়ে দেবে: কিছুক্ষণ আপনি, কিছুক্ষণ অ্যানিমেটেড গ্রাফিক্স, সাথে হলুদ হাইলাইট করা ক্যাপশন, 3D ইমোজি আর সাউন্ড ইফেক্ট।

*Give Claude a plain video of someone talking and get back a 9:16 reel that alternates the speaker with animated graphics, timed to the voice.*

![Preview](preview.jpg)

<sub>ছবির মানুষটি আঁকা, উদাহরণের জন্য। The speaker in the preview is a drawing.</sub>

## ইনস্টল (Install)

**Claude অ্যাপ বা claude.ai**
1. [`talking-head-reel-editor.zip`](https://github.com/infograpia-bd/talking-head-reel-editor/raw/main/talking-head-reel-editor.zip) ডাউনলোড করুন।
2. Claude-এর Skills সেটিংসে গিয়ে zip ফাইলটি আপলোড করুন, তারপর স্কিলটি চালু করুন। (Upload the zip in Claude's Skills settings and turn it on.)

**Claude Code**
```
/plugin marketplace add infograpia-bd/talking-head-reel-editor
/plugin install talking-head-reel-editor@reel-skills
```

## ব্যবহার (Use)

নতুন চ্যাটে ভিডিও দিয়ে লিখুন:

> এই ভিডিওটা talking-head-reel-editor স্কিল দিয়ে এডিট করে দাও। আমার নাম ..., ওয়েবসাইট ...

নাম, ব্র্যান্ড, দাম, তারিখ আর ওয়েবসাইটের বানান লিখে দিলে ভুল কম হয়। লোগো বা ছবি দেখাতে চাইলে সাথে দিন।

*Attach a video and ask Claude to edit it with this skill. Include the exact spelling of names, prices, dates and links.*

## যা মনে রাখবেন (Good to know)

- **ফুটেজ:** একজন মানুষ ক্যামেরার দিকে কথা বলছেন, আগে থেকে লেখা বসানো নেই, এমন ভিডিওতে সবচেয়ে ভালো ফল আসে।
- **যাচাই:** Claude অডিও কানে শোনে না, সফটওয়্যার দিয়ে লেখা বের করে। প্রকাশের আগে সাউন্ডসহ একবার দেখে নিন।
- **ইন্টারনেট:** প্রথমবার npm, PyPI আর GitHub থেকে ফ্রি ফন্ট, ইমোজি ও স্পিচ মডেল নামে। Claude-এর নেটওয়ার্ক সেটিংসে এগুলোর অনুমতি লাগতে পারে।
- **নিজের কম্পিউটারে (Claude Code):** ffmpeg, Node.js, Python 3 আর Chrome লাগবে।
- **গোপনীয়তা:** স্কিলটি আপনার ভিডিও কোথাও আপলোড করে না; Claude যেখানে চলছে সেখানেই কাজ হয়।

## নির্মাতা (Made by)

Shaiek Ahmed

## License

MIT for everything in this repository. Setup downloads third-party parts under their own terms: GSAP (standard no-charge license), Microsoft Fluent Emoji (MIT), Hind Siliguri and Inter (SIL OFL), and speech models from the sherpa-onnx project. Not affiliated with Anthropic.
