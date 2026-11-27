# Project Frame — pf-rem-slick

jQuery 4၊ Slick slider၊ responsive header၊ hamburger menu၊ footer နဲ့ accordion ပါဝင်တဲ့ static HTML starter ဖြစ်ပါတယ်။

## အဓိကဖိုင်များ

- `index.html` / `about/index.html` — စာမျက်နှာများ
- `inc/` — စာမျက်နှာတိုင်းမှာ မျှဝေသုံးတဲ့ header နဲ့ footer
- `assets/css/import.css` — CSS ဖိုင်များကို စုစည်းခေါ်ယူတဲ့ဖိုင်
- `assets/css/style.css` — စာမျက်နှာအလိုက် CSS
- `assets/js/common.js` — header/footer ခေါ်ယူခြင်းနဲ့ interaction များ
- `scripts/convert-webp.mjs` — WebP ပြောင်းတဲ့ script

## Preview ကြည့်ရန်

VS Code ရဲ့ Live Server နဲ့ `index.html` ကိုဖွင့်ပါ။ Header/footer ကို Ajax နဲ့ခေါ်ထားတာကြောင့် HTML ဖိုင်ကို double-click လုပ်ပြီး `file://` နဲ့ မဖွင့်ပါနဲ့။

## WebP ပြောင်းနည်း — အဆင့်လိုက်

### 1. Project folder ထဲဝင်ပါ

Node.js 22 နှင့်အထက် လိုအပ်ပါတယ်။ Git Bash မှာ `package.json` ရှိတဲ့ `pf-px-slick` folder ထဲကနေ command တွေ run ပါ။ Parent folder မှာရောက်နေရင်—

```bash
cd pf-px-slick
```

`Could not read package.json` / `ENOENT` error တက်ရင် folder မှန်မမှန် အရင်စစ်ပါ။

### 2. Package များ install လုပ်ပါ

Project ကို ပထမဆုံးယူသုံးချိန်မှာ တစ်ကြိမ်လုပ်ပါ။

```bash
npm install
```

### 3. ပြောင်းမယ့် image တွေကို ရွေးပါ

ဥပမာ `assets/images/common/` ထဲက PNG နှစ်ပုံကိုပဲ ပြောင်းဖို့—

```bash
npm run images:webp -- assets/images/common/dummy_img_one.png assets/images/common/dummy_img_two.png
```

`dummy_img_one.webp` နဲ့ `dummy_img_two.webp` ကို မူရင်း image တွေနဲ့ **folder တူတူမှာ** ထုတ်ပေးပါတယ်။ ကိုယ့် image နာမည်တွေနဲ့ အစားထိုးသုံးပါ။ Path မှာ space ပါရင် `"..."` နဲ့ပိတ်ရေးပါ။

### 4. Quality နဲ့ ပြန်အစားထိုးမှုကို သတ်မှတ်ပါ

- Default quality က **90** ဖြစ်လို့ ပုံမှန်ဆို `--quality` ထည့်စရာမလိုပါဘူး။
- ရှိပြီးသား WebP ကို **skip** လုပ်ပါတယ်။ ပြန်ထုတ်ချင်မှ `--overwrite` ထည့်ပါ။
- Quality ကို ပြောင်းချင်ရင် `--quality 95` လို **1–100** အတွင်း သတ်မှတ်နိုင်ပါတယ်။

```bash
npm run images:webp -- assets/images/common/dummy_img_one.png --quality 95 --overwrite
```

Logo၊ စာသားပါပုံ၊ UI screenshot တို့ကို pixel quality မဆုံးရှုံးစေချင်ရင် `--lossless` သုံးပါ။ ဖိုင်ဆိုဒ် ပိုကြီးနိုင်ပါတယ်။

```bash
npm run images:webp -- assets/images/common/dummy_img_two.png --lossless --overwrite
```

**Quality 90 နဲ့ lossless ဘာကွာလဲ?**

`--quality 90` က မျက်စိနဲ့ သိသာမှုနည်းအောင် image အသေးစိတ်တချို့ကို လျှော့ပြီး ဖိုင်ဆိုဒ်သေးအောင် ချုံ့ပါတယ်။ မူရင်း quality ရဲ့ 90% လို့ တိုက်ရိုက်မဆိုလိုပါဘူး။

`--lossless` က image pixel အချက်အလက် မဆုံးရှုံးအောင် ချုံ့ပါတယ်။ Quality 90 ထက် ဖိုင်ဆိုဒ်ပိုကြီးတတ်ပါတယ်။ မူရင်းပုံဝါးနေရင်တော့ ပြန်ကြည်အောင် မလုပ်ပေးပါဘူး။

| အသုံးပြုမယ့် image | သင့်တော်တဲ့ option |
|---|---|
| ဓာတ်ပုံ၊ banner၊ background | `--quality 90` |
| Logo၊ စာသားပါပုံ၊ UI screenshot | `--lossless` |

`--lossless` နဲ့ `--quality` နှစ်ခုလုံးပါရင် `--lossless` ကို ဦးစားပေးပါတယ်။ Quality 100 က lossless နဲ့ မတူပါဘူး။

### 5. HTML မှာ WebP ကို သုံးပါ

Original image တွေကို မဖျက်ပါဘူး။ ပြောင်းပြီးတဲ့ပုံကို စစ်ကြည့်ပြီး HTML ရဲ့ image path ကို ကိုယ်တိုင်ပြင်ပါ။

```html
<img src="./assets/images/common/dummy_img_one.webp" alt="ပုံအကြောင်းဖော်ပြချက်">
```

## Folder လိုက်ပြောင်းချင်ရင်

```bash
npm run images:webp
```

`assets/images/` ထဲက JPG/JPEG/PNG တွေကို subfolder အပါအဝင် `assets/images/webp/` ထဲ ထုတ်ပေးပါတယ်။ Image ရွေးပြောင်းတဲ့နည်းနဲ့ output နေရာ မတူပါဘူး။

Input/output folder ကို ကိုယ်တိုင်သတ်မှတ်ဖို့—

```bash
npm run images:webp -- assets/images/common assets/images/common/webp
```

Folder mode မှာ GIF၊ SVG၊ WebP တွေကို ကျော်ပါတယ်။ PNG transparency ကို ထိန်းထားပါတယ်။ နာမည်တူ `photo.jpg` နဲ့ `photo.png` က WebP တစ်ဖိုင်တည်းဖြစ်သွားမယ့်အခြေအနေကို error ပြပြီး ကာကွယ်ထားပါတယ်။

## အဖွဲ့လိုက်သုံးရာတွင်

ကိုယ်ထည့်တဲ့ image တွေကိုပဲ ရွေးပြောင်းပြီး original နဲ့ WebP ကို commit တစ်ခုတည်းမှာ ထည့်ပါ။ ရှိပြီးသားဖိုင်ကို ပြန်အစားထိုးမယ်ဆို သက်ဆိုင်သူနဲ့ ညှိနှိုင်းပါ။ Skip လုပ်ပေးတာက Git branch မတူဘဲ image တစ်ပုံတည်းပြင်တဲ့ conflict ကိုတော့ မဖြေရှင်းပေးပါဘူး။

## Code ပြင်ရာတွင်

Page CSS ကို `style.css` မှာ `p-home-` လို သီးသန့် prefix နဲ့ရေးပြီး shared JavaScript ကို `common.js` မှာရေးပါ။ `foundation/reset.css` ကို မပြင်ပါနဲ့၊ CSS variables မသုံးပါနဲ့။  

Node.js က image ပြောင်းခြင်းနဲ့ build လုပ်ခြင်းအတွက်ပဲ လိုပါတယ်။ ဒီ frame က install လုပ်လို့ရတဲ့ WordPress theme မဟုတ်သေးပါဘူး။

## Server တင်ရာတွင်

**တင်ရန်** — HTML စာမျက်နှာများ၊ `inc/`၊ အသုံးပြုထားတဲ့ CSS/JS၊ Slick ရဲ့ runtime ဖိုင်များ၊ font နဲ့ image ဖိုင်များ။ မူရင်း folder ဖွဲ့စည်းပုံအတိုင်း တင်ပါ။ Header/footer ကို Ajax နဲ့ခေါ်ထားလို့ `inc/` ကို မချန်ပါနဲ့။

**မတင်ရန်** — `node_modules/`၊ `scripts/`၊ `package.json`၊ `package-lock.json`၊ `README.md`၊ `.git/`၊ `.gitignore` နဲ့ test/log ဖိုင်များ။ ဒီ static website run ဖို့ မလိုပါဘူး။

Development ဖိုင်နဲ့ original image တွေကို local/Git ထဲမှာ ဆက်သိမ်းထားပါ။ `node_modules/` ကိုတော့ Git မတင်ပါနဲ့။ Original JPG/PNG ကို server မတင်တော့ဘူးဆိုရင် HTML/CSS/JS နဲ့ fallback တွေမှာ သုံးထားခြင်းမရှိတော့ကြောင်း အရင်စစ်ပါ။

## Server အတွက် build ထုတ်ရန်

`package.json` ရှိတဲ့ `pf-px-slick` folder ထဲကနေ run ပါ။ Package များ install မလုပ်ရသေးရင် `npm install` အရင်လုပ်ပါ။

```bash
npm run build
```

HTML စာမျက်နှာများ၊ shared header/footer နဲ့ HTML/CSS က ခေါ်သုံးထားတဲ့ CSS၊ JS၊ font၊ image ဖိုင်တွေကို မူရင်း folder ဖွဲ့စည်းပုံအတိုင်း `dist/` ထဲ ထုတ်ပေးပါတယ်။ Development ဖိုင်နဲ့ မသုံးထားတဲ့ image တွေ မပါပါဘူး။

1. Image conversion နဲ့ HTML image path ပြင်ခြင်းကို အရင်လုပ်ပါ။ Build က WebP အလိုအလျောက် မပြောင်းပါဘူး။
2. `npm run build` လုပ်ပြီး `dist/index.html` ကို Live Server နဲ့ စမ်းကြည့်ပါ။
3. Server ရဲ့ website root ထဲကို **dist အတွင်းက ဖိုင်/ဖိုလ်ဒါများ** တင်ပါ။

Build ပြန်လုပ်တိုင်း `dist/` အဟောင်းကို ဖျက်ပြီး အသစ်ပြန်ထုတ်ပါတယ်။ `dist/` ထဲမှာ တိုက်ရိုက် မပြင်ပါနဲ့။ Source ကိုပြင်ပြီး build ပြန်လုပ်ပါ။

JavaScript ကနေ သီးသန့်ခေါ်တဲ့ image/data ဖိုင်အသစ်တွေရှိရင် `scripts/build.mjs` ရဲ့ `extraFiles` စာရင်းမှာ project-relative path ထည့်ပါ။ Header/footer ကိုတော့ ထည့်ပေးပြီးသားပါ။

## Static / WordPress build modes

`npm run build` detects the project type automatically. You can also choose explicitly:

```bash
npm run build -- --mode static
npm run build -- --mode wordpress
```

- **Static:** requires `index.html`, `inc/header.html`, and `inc/footer.html`. Validates linked HTML/CSS assets and copies runtime files into `dist/`. Shared partial links are resolved from the project root.
- **WordPress:** detected by root `style.css` containing `Theme Name:` plus `index.php` (classic theme) or `templates/index.html` (block theme). Copies PHP templates, assets, theme JSON, template parts, translations, and other runtime files while excluding development tooling. It does not require `inc/*.html` or `index.html`, execute PHP, or interpret PHP-generated URLs. Because PHP can load files dynamically, all runtime assets are included, even if no HTML/CSS references them.

The script packages an existing theme; it does not convert HTML into a WordPress theme. For a classic theme, use `get_header()` / `get_footer()` and generate asset/navigation URLs with WordPress functions. Keep `id="site-header"`, `id="site-footer"`, and the existing component classes around their rendered markup if you use `common.js`. It initializes populated header/footer containers directly and only fetches HTML partials for empty static placeholders. PHP-generated links remain unchanged.

Upload the **contents** of WordPress `dist/` into `wp-content/themes/your-theme/`. Preview it through WordPress, not Live Server. Rebuild after source changes.


## WordPress ပြောင်းသုံးရာတွင်

`assets/js/load.js` က static header/footer HTML ကိုသာ ခေါ်ပေးပါတယ်။ WordPress မှာ ဒီ script ကို မခေါ်တော့ဘဲ header/footer markup ကို `header.php` / `footer.php` ကနေ ထုတ်ပါ။ `site-header` နဲ့ `site-footer` ID များ၊ menu/button class များကို ဆက်ထားပါ။ `common.js` က menu၊ accordion နဲ့ slider interaction တွေအတွက် ဆက်လိုပါတယ်။ `inc/header.html` နဲ့ `inc/footer.html` မသုံးတော့ရင် build script ရဲ့ `extraFiles` စာရင်းကိုလည်း ပြင်ပါ။

wordpress theme မှာ project ကိုဆက်ပြီး develop လုပ်ရမယ်ဆိုလျှင် custom theme folder ထဲမှာ project-frameက အောက်ပါ filesတွေရှိနေပါစေ။ 
- scripts folder
- package.json
- package-lock.json
- README