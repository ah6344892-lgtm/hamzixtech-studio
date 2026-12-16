# HamzixTech Studio — FREE Deploy Guide (Roman Urdu)

> **v5 Master Upgrade (v5.0.0):** 187 bilkul naye tools add hue hain
> (kul 410, koi duplicate nahi) — developer, image, PDF, audio/video,
> security, writing, business/maths aur web tools. Saath mein AOS
> scroll animations, Ctrl+K command palette (foran tool search),
> har tool ki apni share image, blog RSS feed, har tool page par
> "Report a problem" button, security headers, changelog page aur
> mobile header theek kar diya hai (ab ek hi row mein saaf dikhega).
> Roman Urdu chhati language bhi hai (/roman-urdu), PWA install/offline,
> accessibility toolbar aur embed widgets bhi shamil hain.
> Sab kuch ab bhi 100% free hai. Live update ke liye GitHub par files
> replace kar dein, Vercel khud redeploy kar dega.
>
> **UI v3 update (v3.2.0):** website ab aur zyada smooth aur tez hai —
> animations (scroll par cards ka ana, numbers ka count hona), design ki
> mazeed safai, aur speed ki bari behtari: pehle har tool page saare 223
> tools ka code load karta tha, ab sirf usi tool ka hissa load hota hai,
> is liye pages mobile par jaldi khulenge. Tools, pages, languages aur
> saare links bilkul waisay hi hain — kuch nahi toota, SEO bhi waisa hi
> hai. Live website update karne ke liye bas GitHub repository mein
> purani files is nayi version ki files se replace kar dein — Vercel
> khud-ba-khud dobara deploy kar dega, link bhi wahi rahega:
> https://hamzixtech-studio.vercel.app
>
> **UI v2 update:** website ka design full professional kar diya hai — dono
> themes (dark/light) premium hain, har language ka apna font hai (Urdu ke
> liye Noto Nastaliq Urdu), emoji ki jagah professional SVG icons hain, aur
> mobile par neeche navigation bar bhi hai. Live website update karne ke
> liye bas GitHub repository mein purani files is nayi version ki files se
> replace kar dein — Vercel khud-ba-khud dobara deploy kar dega. Tools,
> pages aur links sab waisay hi hain, kuch tootega nahi.

Boss, ye website **bilkul free** mein live hogi — **zero investment**.
Na domain khareedna hai, na hosting, na koi API key. Total time: **10–15 minute**.

## ✨ Is version mein kya hai?

- **461 tools + 461 complete blog guides**, **12 categories**
- **6 languages:** English, Urdu (RTL), Arabic (RTL), French, Spanish
- **Dark + light mode**, mobile-friendly professional UI/UX
- Media tools: **MP4 to MP3, WebM to MP4, MP4 to GIF, video trimmer/compressor**
- PDF tools: merge, split, rotate, sign, watermark, PDF to text waghera
- Professional pages: About, Contact, Privacy, Terms, Disclaimer, Cookie
  Policy, DMCA, FAQ, Sitemap
- Search, popular tools, favorites aur recently used tools

## 💸 Paisa kyun nahi lagega?

- **Saare tools visitor ke browser mein chalte hain.** Files (video, image,
  PDF) server par upload nahi hotin. Koi paid API ya API key nahi hai.
- Kuch lookup tools (currency, WHOIS, DNS, dictionary waghera) free public
  APIs use karte hain jin ki key nahi chahiye. Agar wo API kabhi band ho to
  tool saaf error dikhata hai; baqi website chalti rehti hai.
- Video converter ka free engine (ffmpeg.wasm) pehli dafa CDN se load hota
  hai, lekin video phir bhi visitor ke browser mein hi convert hoti hai.
- **GitHub** free code rakhega. **Vercel Hobby (free)** website host karega,
  free `aap-ka-project.vercel.app` address aur HTTPS ke saath.
- **Koi environment variable zaroori nahi.** Deploy karte hi site chalegi.
- Google Search Console bhi free hai.

> ⚠️ Sach ye hai: Vercel free plan personal/hobby websites ke liye hai aur is
> ki fair-use limits hain — nayi website ke liye bohat zyada hain. Jab traffic
> barh jaye tab chaaho to apna domain le sakte ho, lekin shuru mein zaroori nahi.

---

## Step 1 — GitHub par code upload karen (free)

1. [github.com](https://github.com) par free account banayen / login karen.
2. Upar right side **+** → **New repository**.
3. Name likhen, maslan `hamzixtech-studio`. **Public** rakhen. "Add a README"
   **off** rakhen. **Create repository** dabayen.
4. ZIP extract karen. Repository page par **uploading an existing file** link
   par click karen.
5. Extract ki hui **saari files aur folders** drag karke upload karen
   (`app`, `components`, `lib`, `public`, `package.json` waghera).
   - ❌ `node_modules` aur `.next` upload **nahi** karne (ZIP mein hain bhi nahi).
6. **Commit changes** dabayen.

## Step 2 — Vercel par deploy karen (free)

1. [vercel.com](https://vercel.com) → **Sign Up** → **Continue with GitHub**
   (Free Hobby plan; card nahi manga jayega).
2. **Add New… → Project** dabayen.
3. Apni repository ke saamne **Import** dabayen.
4. Koi setting change **nahi** karni. Environment variables bhi **koi nahi**
   dalne. Bas **Deploy** dabayen.
5. 1–2 minute mein site live: `https://hamzixtech-studio.vercel.app`
   (ya jo naam Vercel de) 🎉

## Step 3 — Apna asal address set karen (optional, SEO ke liye behtar)

1. Vercel project → **Settings → Environment Variables**.
2. Variable add karen:
   - Name: `NEXT_PUBLIC_SITE_URL`
   - Value: aap ka asal address, maslan `https://hamzixtech-studio.vercel.app`
     (aakhir mein `/` na lagayen)
3. **Deployments** → latest deployment ke **⋯** menu → **Redeploy**.

> Ye step na bhi karen to website chalegi — bas Google/canonical URLs ke liye
> ye behtar hai. Custom domain lagao to value domain se badal dena.

## Step 4 — Google ko bataen (free, zaroori SEO step)

1. [search.google.com/search-console](https://search.google.com/search-console)
   par Google account se login karen.
2. **Add property → URL prefix** mein website address dalen aur verify karen.
3. Left menu **Sitemaps** → `sitemap.xml` likh kar **Submit** karen.
4. Google ab saare tool + guide pages (6 languages mein) index karna shuru
   karega. Index/rank hone mein kuch haftay se kuch mahinay lag sakte hain —
   ye normal hai, koi ranking ki guarantee nahi de sakta.

## Step 5 — Contact email badlen (1 minute)

Website par abhi placeholder email hai: `ah9596685@gmail.com`

1. GitHub par `lib/site.js` kholen → pencil (edit) icon dabayen.
2. `email:` wali line mein apna asal email likhen → **Commit changes**.
3. Vercel khud-ba-khud nayi version deploy kar dega.

## Optional cheezen (sirf jab chaaho, zaroori nahi)

Vercel → Settings → Environment Variables mein ye optional variables hain:

| Variable | Kaam |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | Asal website address (SEO/canonical/sitemap ke liye) |
| `NEXT_PUBLIC_GA_ID` | Google Analytics ID, maslan `G-XXXXXXX` (traffic dekhne ke liye) |
| `NEXT_PUBLIC_ADSENSE_ID` | AdSense ID, maslan `ca-pub-XXXX` (sirf AdSense approval ke baad) |

Variable add karne ke baad **Redeploy** lazmi karen. Koi paid API key kabhi
`NEXT_PUBLIC_` variable mein na dalen — wo har visitor ko nazar aati hai.

---

## ❓ Aam maslay

- **Deploy fail:** Vercel error parhen. Aksar koi file upload reh gayi hoti hai —
  GitHub mein check karen `app`, `components`, `lib`, `public`, `package.json`
  maujood hain.
- **Purani website nazar aa rahi hai:** Ctrl + Shift + R se hard refresh karen.
- **Video converter pehli dafa slow hai:** Normal hai — free converter engine
  pehli dafa load hota hai. Bari/lambi videos browser mein slow ya fail ho
  sakti hain; chhoti clips best hain. File upload nahi hoti.
- **Currency/WHOIS/DNS tool error de raha hai:** Wo free public API waqti tor
  par band ho sakti hai ya internet masla ho sakta hai. Thodi dair baad try karen.
- **Google par site nahi mil rahi:** Sitemap submit ke baad intezaar karen.
  Facebook page par tools share karne se pehle visitors jaldi aayenge.

## 📈 Aage ka plan (sab free, jab chaaho)

1. Har haftay kuch naye quality tools/guides add karen.
2. HamzixTech Facebook page par roz ek tool share karen.
3. Traffic aane par **Google AdSense** apply karen — ads se kamai shuru hogi.
4. Kamai aane par apna `.com` domain Vercel se connect kar dein.

**Yaad rakhen boss: shuru karne ke liye ek rupiya bhi nahi chahiye. 🎉**
