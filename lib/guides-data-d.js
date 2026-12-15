// Guide content for the tools in lib/tools-data-c.js, -d, -e, -f and -g
// (69 tools): who each tool is for, a worked example, pro tips and common
// mistakes. Rendered on each tool's guide page.

export const guidesD = {
  "mp4-to-mp3-converter": {
    audience: "Students, podcast listeners and anyone who wants just the audio from a lecture, song or voice note video without installing software.",
    example: {
      title: "Saving a recorded lecture as listenable audio",
      input: "A 12-minute MP4 class recording, converted at 128 kbps because it is speech only.",
      output: "An MP3 of roughly 11 MB that plays on any phone and is small enough to share with classmates.",
      note: "Speech rarely needs 320 kbps; reserving the top quality for music keeps files small with no audible loss for voices. Conversion runs in your browser, so the video is never uploaded.",
    },
    tips: [
      "Match bitrate to content: 128 kbps for speech, 192 kbps for everyday music, 320 kbps only when the source audio is high quality.",
      "If you only need part of a long video, trim it first so the MP3 is not padded with silence or unrelated sections.",
      "Rename the downloaded MP3 right away with the topic and date — a folder of files called “video.mp3” becomes unsearchable within a week.",
    ],
    mistakes: [
      "Expecting separate tracks for voice and background music; the tool extracts the single mixed audio track exactly as it sounds in the video.",
      "Trying to convert a several-hundred-megabyte recording on a phone, where browser memory limits can make the conversion fail — trim it or use a computer.",
      "Re-uploading extracted copyrighted music as your own; extracting audio for personal listening is different from having rights to publish it.",
    ],
  },
  "wav-to-mp3-converter": {
    audience: "Musicians, podcasters and voice recordists whose WAV exports are too large to email, message or upload.",
    example: {
      title: "Shrinking a voice-over take for a client",
      input: "A 3-minute stereo WAV voice-over of about 31 MB, converted at 192 kbps.",
      output: "An MP3 of roughly 4.3 MB that attaches to an email easily and still sounds clean on headphones.",
      note: "Keep the original WAV as your master; the MP3 is the shareable copy, not a replacement for the lossless file.",
    },
    tips: [
      "Use 320 kbps when sending music for approval, and 128–192 kbps for speech, demos and reference mixes.",
      "Listen to the preview before sharing, especially around cymbals, reverb tails and quiet intros where MP3 artifacts show first.",
      "Archive the WAV with your project files so you can re-export at any quality later without stacking compression losses.",
    ],
    mistakes: [
      "Deleting the WAV after converting, then discovering the MP3 cannot be edited or mastered to the same standard.",
      "Choosing 128 kbps for a full stereo mix and wondering why the high frequencies sound watery.",
      "Converting a WAV that was itself made from an MP3 and expecting the quality of the original recording back.",
    ],
  },
  "mp3-to-wav-converter": {
    audience: "Audio editors, video creators and DAW users who need uncompressed WAV because their software handles it more reliably than MP3.",
    example: {
      title: "Preparing a music bed for a video edit",
      input: "A 4-minute MP3 background track of about 5.5 MB dropped into the converter.",
      output: "A standard 16-bit PCM WAV of roughly 42 MB that imports cleanly into Audacity, Premiere or FL Studio.",
      note: "The WAV is bigger because it stores every sample uncompressed; it will not sound better than the MP3 it came from.",
    },
    tips: [
      "Convert once at the start of a project so all your edits happen on the WAV instead of repeatedly re-encoding an MP3.",
      "Check the sample rate shown after loading and match your project settings (usually 44.1 or 48 kHz) to avoid pitch or sync surprises.",
      "Keep the small MP3 as the sharing copy and treat the WAV as a working file, since WAVs fill drives and inboxes quickly.",
    ],
    mistakes: [
      "Expecting WAV conversion to restore detail the MP3 already threw away — it only repackages the decoded audio.",
      "Emailing the WAV to a client when the original MP3 would have sounded identical at a tenth of the size.",
      "Assuming a bigger file means a better master and deleting the only copy of the source recording.",
    ],
  },
  "audio-trimmer": {
    audience: "Anyone making a ringtone, clipping a quote from a lecture or cutting silence from a voice note.",
    example: {
      title: "Cutting a ringtone from a favourite song",
      input: "A full MP3 with the start set to 1:12 and the end to 1:38, where the chorus hook plays.",
      output: "A 26-second MP3 clip containing just the hook, ready to set as a ringtone.",
      note: "Preview the selection before exporting; starting half a beat early usually sounds far better than clipping the first note.",
    },
    tips: [
      "Use the tenth-of-a-second precision to start just before a breath or drum hit rather than exactly on it.",
      "Export WAV if you plan further editing, and MP3 when the clip is finished and needs to stay small.",
      "You can load a video file too — the trimmer works on its audio track, which is handy for quoting a talk.",
    ],
    mistakes: [
      "Exporting without previewing and discovering the last word or note is cut off mid-sound.",
      "Repeatedly trimming and re-saving as MP3, stacking compression artifacts each generation.",
      "Cutting so tightly that natural reverb tails and breaths disappear, making speech sound abruptly chopped.",
    ],
  },
  "voice-recorder": {
    audience: "Students practising pronunciation, professionals capturing meeting memos and creators recording quick voice notes without an app.",
    example: {
      title: "Recording a two-minute project update",
      input: "Pressing record, allowing microphone access, and speaking the update in a quiet room.",
      output: "A downloadable MP3 you can listen back to immediately and attach to a message or email.",
      note: "Your voice is recorded and encoded on your own device — nothing is uploaded — but always get consent before recording other people.",
    },
    tips: [
      "Record a five-second test and play it back to check volume and background noise before the real take.",
      "Keep the microphone a hand's width from your mouth and slightly to the side to avoid harsh “p” and “b” pops.",
      "Soft furnishings help: a room with curtains and a rug echoes far less than a tiled kitchen or empty office.",
    ],
    mistakes: [
      "Closing the tab before downloading, since the recording lives only in the page until you save it.",
      "Recording next to a fan, traffic or keyboard and expecting the result to sound studio-clean.",
      "Holding the phone or headset mic too far away, which makes your voice thin and the room noise dominant.",
    ],
  },
  "mp4-to-gif-converter": {
    audience: "Social media users, bloggers and support teams who want a short looping clip for chats, docs and posts.",
    example: {
      title: "Turning a product demo moment into a GIF",
      input: "A screen recording with start time 0:08, a 4-second length, 10 FPS and 480 px width.",
      output: "A looping GIF of the key action, small enough to paste into a help article or chat.",
      note: "The preview shows the file size before you download — if it is several megabytes, shorten the clip or drop the frame rate first.",
    },
    tips: [
      "Keep GIFs to 2–5 seconds; every extra second, frame and pixel multiplies the file size.",
      "Choose the start point so the last frame flows back into the first for a seamless loop.",
      "Use 320 px width and 5–10 FPS for chat stickers, reserving 640 px for documentation where detail matters.",
    ],
    mistakes: [
      "Converting the full 15 seconds at 640 px and 15 FPS, then wondering why the GIF is too large to send.",
      "Expecting sound — GIFs are silent, so captions or visual context must carry the meaning.",
      "Shrinking a video with small on-screen text until the words become unreadable mush.",
    ],
  },
  "webm-to-mp4-converter": {
    audience: "Anyone whose WebM screen recording or download will not play on a phone, in an editor or in a messaging app.",
    example: {
      title: "Making a screen recording playable on an iPhone",
      input: "A 2-minute WebM tutorial recording converted at 720p with balanced quality.",
      output: "An H.264 MP4 with AAC audio that plays on phones, in WhatsApp and in most editors.",
      note: "The free ffmpeg engine downloads on first use, so the first conversion takes longer to start; after that it runs entirely in your browser with no upload.",
    },
    tips: [
      "Pick 720p for screen recordings with text, since 360p makes menus and code hard to read.",
      "Keep the tab open and the device awake during conversion — closing the page cancels the job.",
      "For very long recordings, trim to the section you need first to keep conversion time and memory use down.",
    ],
    mistakes: [
      "Assuming the first-load pause means it is stuck and refreshing mid-download of the converter engine.",
      "Choosing a resolution higher than the source and expecting extra sharpness that was never recorded.",
      "Converting a huge file on a low-memory phone instead of moving it to a computer first.",
    ],
  },
  "mp4-to-webm-converter": {
    audience: "Website owners and developers who want smaller video files so pages load faster without visible quality loss.",
    example: {
      title: "Shrinking a homepage hero video",
      input: "An 18 MB MP4 background loop converted to WebM at 720p with balanced quality.",
      output: "A WebM often well under half the original size, so the hero section appears noticeably sooner on mobile data.",
      note: "Keep the MP4 as a fallback source in your page for older browsers, and add a poster image so something shows while the video loads.",
    },
    tips: [
      "Muted background loops compress beautifully — shorten the loop and lower the resolution before chasing quality settings.",
      "Test the result at the size it will actually display; artifacts invisible in a hero banner may matter in a full-screen player.",
      "Name files clearly (hero-loop.webm beside hero-loop.mp4) so future site updates keep the pair together.",
    ],
    mistakes: [
      "Sending WebM to clients or family who may not have a player for it — MP4 is still the safer format for sharing.",
      "Using maximum quality and ending up with a file larger than the MP4 you started with.",
      "Removing the MP4 fallback and leaving some visitors with a blank video area.",
    ],
  },
  "video-converter": {
    audience: "Anyone stuck with an MOV, MKV, AVI or WebM clip that their phone, editor or upload form refuses to accept.",
    example: {
      title: "Converting a camera MOV for easy sharing",
      input: "A 90-second MOV clip from a camera, converted to MP4 at 720p.",
      output: "A widely compatible MP4 that uploads to social platforms and plays on virtually any device.",
      note: "Choose MP4 when compatibility matters and WebM when file size for a website matters; conversion happens privately in your browser.",
    },
    tips: [
      "Decide the destination first — the right output format and resolution depend on where the video is going.",
      "Never upscale beyond the source resolution; it only inflates the file without adding detail.",
      "If the first conversion is slow to begin, that is the free ffmpeg engine loading once; later conversions start faster.",
    ],
    mistakes: [
      "Re-converting a video that is already MP4, losing a little quality each generation for no benefit.",
      "Assuming subtitles, extra audio tracks or chapters survive conversion — always check the output before deleting the original.",
      "Feeding a feature-length file into a browser tab and expecting desktop-software speed and memory headroom.",
    ],
  },
  "gif-to-mp4-converter": {
    audience: "Creators and web publishers who want GIF-style loops at a fraction of the file size, with smoother playback.",
    example: {
      title: "Replacing a heavy GIF on a landing page",
      input: "An 8 MB animated GIF converted to MP4 at balanced quality.",
      output: "An MP4 loop typically under 1 MB that autoplays muted and inline like a GIF, but loads far faster.",
      note: "Set the video to autoplay, loop, muted and playsinline in your page so it behaves like the GIF it replaces.",
    },
    tips: [
      "Keep the original dimensions unless the GIF is huge — upscaling a small GIF just makes a blurry, bigger MP4.",
      "Check the before-and-after sizes; for very short, simple GIFs the saving may be small and not worth changing.",
      "Add a poster frame or alt text equivalent so the content still makes sense if the video cannot load.",
    ],
    mistakes: [
      "Expecting transparency to survive — MP4 has no alpha channel, so transparent GIF backgrounds become solid.",
      "Forgetting that some chat apps and email clients still treat MP4 as a video attachment rather than an inline loop.",
      "Reusing someone else's GIF commercially just because you converted the format; the rights situation does not change.",
    ],
  },
  "video-trimmer": {
    audience: "Creators, teachers and anyone who needs only the best seconds of a longer clip for sharing or uploading.",
    example: {
      title: "Isolating the key moment from a match clip",
      input: "A 3-minute recording trimmed from 0:42 to 1:05, exported as MP4.",
      output: "A tight 23-second clip of the goal and celebration, ready to post.",
      note: "Note the exact seconds while watching the original first — trimming is far faster when you already know your in and out points.",
    },
    tips: [
      "Leave a half-second of breathing room before and after the action so the clip does not feel abruptly cut.",
      "Set quality and resolution during the same export instead of trimming first and compressing later, avoiding a second quality loss.",
      "Export WebM for website embedding and MP4 for phones and social uploads.",
    ],
    mistakes: [
      "Cutting mid-sentence or mid-gesture because the end time was guessed instead of checked.",
      "Expecting the trimmer to also crop a horizontal video into vertical — it cuts time, not the frame.",
      "Deleting the original recording before confirming the trimmed export plays correctly.",
    ],
  },
  "mute-video": {
    audience: "Designers and creators preparing silent background videos, screen recordings and GIF-style loops.",
    example: {
      title: "Silencing a screen recording with notification sounds",
      input: "A product walkthrough MP4 whose audio contains keyboard clicks and message pings.",
      output: "A silent MP4 with the audio track removed entirely, ready to loop on a website or in a presentation.",
      note: "Muting removes the track rather than just turning volume down, which also makes the file a little smaller.",
    },
    tips: [
      "Mute before adding your own music or voice-over in an editor, so the original noise never leaks under your track.",
      "For website hero videos, a muted WebM export gives you the smallest, fastest-loading result.",
      "Keep an unmuted master copy in case you later need the original sound for a different version.",
    ],
    mistakes: [
      "Assuming muting also hides sensitive visuals — names, notifications and documents on screen remain fully visible.",
      "Expecting to restore the audio later from the muted file; once removed, only your original copy has it.",
      "Forgetting that burned-in captions and on-screen text stay, even though the spoken audio is gone.",
    ],
  },
  "compress-video": {
    audience: "Anyone whose video is too large to email, message or upload within a platform's size limit.",
    example: {
      title: "Fitting a family video into a message limit",
      input: "A 240 MB 1080p phone video compressed with the 720p balanced preset.",
      output: "A much smaller file — often a quarter of the size or less — that still looks sharp on phone screens.",
      note: "The before-and-after sizes are shown, so you can re-run at 480p if the first attempt is still over your limit.",
    },
    tips: [
      "Compress for the screen it will be watched on: 720p for phones and social feeds, 480p or 360p only when size is critical.",
      "Shorten the clip before compressing — cutting ten seconds saves more size than any quality slider.",
      "Always keep the original; compression is a one-way door for detail.",
    ],
    mistakes: [
      "Compressing an already-compressed video again and again until faces and text turn blocky.",
      "Choosing 360p for a tutorial or screen recording, where small text becomes unreadable.",
      "Expecting an exact target size like “exactly 25 MB” — presets control quality and resolution, so results vary by content.",
    ],
  },
  "image-to-pdf-converter": {
    audience: "Students submitting photographed assignments and anyone bundling scans, receipts or screenshots into one tidy document.",
    example: {
      title: "Submitting a handwritten assignment as one PDF",
      input: "Six phone photos of notebook pages, added in page order.",
      output: "A single six-page PDF, one page per photo, ready to upload to the class portal.",
      note: "Images are combined in your browser and never uploaded, which matters when pages contain personal details.",
    },
    tips: [
      "Photograph pages flat, in even light, filling the frame — the PDF can only be as readable as the photos you feed it.",
      "Rename or sort images (page-01, page-02…) before adding them so the order is right first time.",
      "Rotate sideways photos before converting, since each image becomes a page exactly as provided.",
    ],
    mistakes: [
      "Including a blurry or shadow-covered page and expecting the PDF step to sharpen it.",
      "Adding huge original photos when a slightly smaller image would make a far more emailable PDF.",
      "Bundling an ID card or bank document into a PDF and then sharing it more widely than intended.",
    ],
  },
  "merge-pdf": {
    audience: "Professionals combining reports, invoices or scanned chapters into a single document for sending or archiving.",
    example: {
      title: "Combining monthly invoices for an accountant",
      input: "Twelve one-page invoice PDFs selected in month order.",
      output: "One 12-page PDF with every invoice in sequence and original quality untouched.",
      note: "Merging happens locally in your browser with no upload and no page limit, so financial documents stay on your device.",
    },
    tips: [
      "Name files with sortable prefixes (01-jan, 02-feb) so they merge in the right order without manual shuffling.",
      "Open the merged file and flip through it once to confirm no chapter is duplicated or missing.",
      "Merge first, then compress or split the combined file if a portal has size or page limits.",
    ],
    mistakes: [
      "Merging in the wrong order because files were selected alphabetically by vague names like “scan-final2”.",
      "Trying to merge a password-protected PDF without unlocking it first, which most tools cannot process.",
      "Sending the merged bundle without checking whether a private page slipped in between the intended ones.",
    ],
  },
  "split-pdf": {
    audience: "Readers and professionals who need only certain pages or a chapter from a long PDF, not the whole document.",
    example: {
      title: "Extracting one chapter from a textbook PDF",
      input: "A 300-page PDF with the range 45-62 entered for the chapter being studied.",
      output: "A new 18-page PDF containing just that chapter, at original quality.",
      note: "The page count is shown before you split, and ranges and single pages can be mixed, like 2,5,7-10.",
    },
    tips: [
      "Check whether the printed page numbers match the PDF page positions — covers and contents pages often shift everything by a few.",
      "Split out signature or form pages separately when only those need printing or signing.",
      "Keep the full original archived; the extracted file is a convenience copy, not a replacement.",
    ],
    mistakes: [
      "Typing a range beyond the document's page count and assuming the tool will guess what was meant.",
      "Confusing split with delete: splitting creates a new file with the chosen pages and leaves the original untouched.",
      "Sharing an extracted section without noticing it references appendices or tables that were left behind.",
    ],
  },
  "png-to-jpg-converter": {
    audience: "Website owners, sellers and anyone whose PNG photos or screenshots are too heavy for email and uploads.",
    example: {
      title: "Shrinking a product photo for a listing",
      input: "A 4.8 MB PNG product photo converted at 80% quality.",
      output: "A JPG of roughly 650 KB that looks virtually identical in the listing but loads far faster.",
      note: "The before-and-after sizes are shown, so you can nudge quality until the balance of size and sharpness suits the page.",
    },
    tips: [
      "Quality 75–85% is the sweet spot for photographs; going to 100% mostly adds megabytes, not visible detail.",
      "Keep PNG for logos, icons and screenshots with crisp text, where JPG smudges edges.",
      "Convert a copy and keep the PNG master if you might edit the image again later.",
    ],
    mistakes: [
      "Converting a transparent logo and getting an unexpected white box, because JPG has no transparency.",
      "Re-saving the same JPG repeatedly at low quality, compounding artifacts each time.",
      "Assuming 100% quality means lossless — JPG always discards some detail, even at the top setting.",
    ],
  },
  "jpg-to-png-converter": {
    audience: "Designers and editors who need a lossless PNG for design software, documents or further editing.",
    example: {
      title: "Preparing a photo for a presentation graphic",
      input: "A JPG photo that needs text and shapes layered over it in a design tool.",
      output: "A full-resolution PNG that can be edited and re-exported without fresh compression damage each save.",
      note: "The PNG will be noticeably larger than the JPG; that size buys editability, not extra quality.",
    },
    tips: [
      "Convert to PNG before a round of editing, then export the finished design back to JPG or WebP for sharing.",
      "Use PNG when a form, document or platform specifically asks for it, even if the source was a JPG.",
      "Check the size readout so a multi-megabyte PNG does not surprise you at upload time.",
    ],
    mistakes: [
      "Expecting the conversion to restore detail or remove artifacts the JPG already baked in.",
      "Expecting a transparent background to appear — the photo's background stays exactly as it was.",
      "Emailing the huge PNG when the original JPG would have looked the same to the recipient.",
    ],
  },
  "webp-converter": {
    audience: "Web publishers who want faster-loading images, and anyone who downloaded a WebP that their software will not open.",
    example: {
      title: "Speeding up a blog's images",
      input: "A 900 KB JPG header photo converted to WebP at 80% quality.",
      output: "A WebP of roughly 620 KB with no visible difference on the page, improving load time on mobile.",
      note: "The same tool converts WebP back to PNG or JPG when an older app, printer or upload form rejects the format.",
    },
    tips: [
      "Convert photos and banners to WebP, but keep a JPG or PNG original in case a platform does not accept WebP.",
      "Compare sizes before downloading — for some already-optimized images the saving is too small to bother.",
      "Use PNG as the output when converting a WebP that has transparency you need to preserve.",
    ],
    mistakes: [
      "Sending WebP files to a print shop or office software that cannot open them.",
      "Converting text-heavy PNG screenshots to lossy WebP and blurring the crisp edges that made PNG the right choice.",
      "Chaining lossy conversions (JPG to WebP to JPG) and losing quality at every hop.",
    ],
  },
  "svg-to-png-converter": {
    audience: "Designers and marketers who have a vector logo or icon but need a PNG for documents, slides or social posts.",
    example: {
      title: "Getting a logo ready for a slide deck",
      input: "An SVG company logo rendered at 1024 px wide.",
      output: "A crisp PNG with transparency preserved, sharp on slides at any placement size up to that width.",
      note: "Because SVG is vector, rendering bigger is free quality — choose 2048 px if the logo might ever be printed or shown full-screen.",
    },
    tips: [
      "Render at least twice the size you plan to display so the logo stays sharp on high-density screens.",
      "Check the preview for missing fonts or linked images, which some SVGs reference externally instead of embedding.",
      "Keep the SVG as the master file; PNGs can always be re-rendered, but the reverse is not true.",
    ],
    mistakes: [
      "Rendering at 256 px for a banner and then stretching the blurry result across a page.",
      "Expecting editable layers in the PNG — it is a flat picture of the vector artwork.",
      "Placing a dark logo PNG on a dark background because the transparent preview looked fine on white.",
    ],
  },
  "add-watermark-to-image": {
    audience: "Photographers, artists and sellers who share previews online and want their name or brand visibly attached.",
    example: {
      title: "Protecting portfolio previews",
      input: "A portfolio photo with “© YourStudio” tiled across it at moderate opacity.",
      output: "A shareable preview that still shows the work clearly but is awkward to pass off as someone else's.",
      note: "Watermarking happens in your browser, so the clean original never leaves your device — keep it that way and only share the marked copy.",
    },
    tips: [
      "A tiled or centre watermark resists cropping far better than a small corner signature.",
      "Aim for opacity around 25–40%: visible at a glance, but not so strong it ruins the preview.",
      "Match watermark size to where the image will be seen; what reads well full-screen may vanish as a thumbnail.",
    ],
    mistakes: [
      "Posting the unwatermarked original elsewhere and undoing the protection entirely.",
      "Making the mark so faint it disappears on bright areas of the photo.",
      "Treating a watermark as complete legal protection — it deters casual reuse, but determined misuse needs proper licensing and records.",
    ],
  },
  "meme-generator": {
    audience: "Anyone who wants a classic top-and-bottom-text meme for a group chat, post or presentation slide.",
    example: {
      title: "Captioning a reaction photo for a team chat",
      input: "A funny office photo with “WHEN THE MEETING” on top and “COULD HAVE BEEN AN EMAIL” at the bottom.",
      output: "A bold, outlined-text meme image ready to drop into the chat.",
      note: "Short text hits harder: if the joke needs three lines, the image is probably doing too little of the work.",
    },
    tips: [
      "Increase text size until it reads clearly at the small size chats and feeds actually display.",
      "Pick an image with calmer areas at the top and bottom so the text sits on a readable background.",
      "Proofread before sharing — a typo in giant outlined letters is the one thing everyone will notice.",
    ],
    mistakes: [
      "Cramming a full sentence into each line until the text covers the picture it is joking about.",
      "Using a busy, bright image where even outlined text fights to be read.",
      "Using copyrighted photos or brand imagery in ads or merchandise without permission, just because it is “only a meme”.",
    ],
  },
  "favicon-generator": {
    audience: "Website owners and developers who need a proper favicon set instead of the default browser globe icon.",
    example: {
      title: "Adding a favicon to a new business site",
      input: "A square version of the company logo uploaded to the generator.",
      output: "PNG favicons at 16, 32, 48, 180, 192 and 512 px, plus a ready HTML snippet to paste into the site head.",
      note: "The 180 px size covers Apple touch icons and 192/512 px cover Android and PWA install icons, so one upload covers every surface.",
    },
    tips: [
      "Use a simple, bold mark — fine detail in a full logo turns to mush at 16 px in a browser tab.",
      "Upload a square image with a little padding so the icon is not clipped at the edges.",
      "After adding the files, hard-refresh or check in a private window, since browsers cache old favicons stubbornly.",
    ],
    mistakes: [
      "Using a detailed photograph or wordmark that is unrecognisable at tab size.",
      "Pasting the HTML snippet but uploading the icon files to a different folder than the paths expect.",
      "Adding only the 512 px file and leaving browsers to guess, which gives blurry or missing icons in some places.",
    ],
  },
  "color-picker-from-image": {
    audience: "Designers, developers and brand builders who spotted the perfect colour in a photo or screenshot and need its code.",
    example: {
      title: "Matching a website accent to a product photo",
      input: "Uploading the product photo and clicking the deep teal of the packaging.",
      output: "The exact HEX, RGB and HSL values of that pixel, ready to copy into CSS or a design tool.",
      note: "Sample a few nearby pixels and pick the representative one — shadows and highlights make single pixels misleading.",
    },
    tips: [
      "Click a flat, evenly lit area of the colour rather than an edge, reflection or shadow.",
      "Copy HSL when you need lighter or darker variants of the same hue for hover states and backgrounds.",
      "Build a small palette from one image (main, accent, neutral) so your design colours naturally harmonise.",
    ],
    mistakes: [
      "Sampling a JPEG-compressed area and treating the noisy pixel value as the designer's intended brand colour.",
      "Forgetting that screens differ — a colour matched on your monitor may shift on a client's display or in print.",
      "Using the picked colour for text without checking contrast against its background for readability.",
    ],
  },
  "pdf-to-text-converter": {
    audience: "Students, researchers and office workers who need the words out of a PDF without retyping them.",
    example: {
      title: "Pulling quotes from a research report",
      input: "A 20-page report PDF loaded into the converter.",
      output: "Plain text extracted page by page, ready to copy into notes or download as a text file.",
      note: "Extraction runs in your browser, so confidential documents are never uploaded to a server.",
    },
    tips: [
      "Extract first, then search the text for keywords — far faster than scrolling the PDF visually.",
      "Expect to tidy line breaks and hyphenated words when pasting into a document; plain text carries no layout.",
      "For multi-column layouts, check the reading order and rearrange sections that interleaved.",
    ],
    mistakes: [
      "Expecting text from a scanned, image-only PDF — with no text layer, there is nothing to extract and OCR software is needed instead.",
      "Assuming tables, footnotes and captions keep their positions in plain text output.",
      "Quoting extracted text in formal work without verifying numbers and symbols against the original page.",
    ],
  },
  "rotate-pdf": {
    audience: "Anyone whose scanned document or exported PDF opens sideways or upside down.",
    example: {
      title: "Fixing a sideways scanned form",
      input: "A four-page scan that displays rotated 90 degrees, corrected with one rotation setting.",
      output: "A PDF with every page upright, text and quality preserved, ready to send.",
      note: "Rotation is applied to all pages together and processed locally, so private scans stay on your device.",
    },
    tips: [
      "Determine the needed direction first: if text runs bottom-to-top, a 90-degree turn one way fixes it; the wrong way makes it 180 out.",
      "For a document where only some pages are sideways, split those pages out, rotate them, and merge everything back.",
      "Rotate before printing or signing so page orientation matches the paper.",
    ],
    mistakes: [
      "Rotating a mixed document where half the pages were already correct, fixing one half and breaking the other.",
      "Expecting rotation to also straighten a crooked scan — it turns pages in exact 90-degree steps, it does not deskew.",
      "Sending the original sideways file by habit after carefully creating the corrected copy.",
    ],
  },
  "delete-pdf-pages": {
    audience: "Professionals removing blank pages, covers or private sections before sharing a PDF.",
    example: {
      title: "Removing a cover and blank pages from a report",
      input: "A 15-page PDF with pages 1 and 4-5 marked for deletion.",
      output: "A clean 12-page PDF with the remaining pages untouched and in order.",
      note: "Deletion happens in your browser; still, verify the output page count before sending anything sensitive.",
    },
    tips: [
      "Note the total page count shown first, and double-check ranges against it before deleting.",
      "Remember printed page numbers may not match PDF positions when a cover or contents page is included.",
      "Keep the complete original archived separately in case the removed pages are needed later.",
    ],
    mistakes: [
      "A range typo like 2,5-7 versus 2-5,7 quietly removing the wrong pages.",
      "Deleting pages from the only copy of an important document with no backup.",
      "Assuming removed pages are the only sensitive part — check headers, footers and remaining pages before sharing.",
    ],
  },
  "diff-checker": {
    audience: "Developers reviewing config changes, writers comparing drafts and anyone asking “what exactly changed between these two versions?”",
    example: {
      title: "Reviewing a colleague's edits to a policy document",
      input: "The original policy text on the left and the revised version on the right.",
      output: "Added lines highlighted in one colour, removed lines in another, with change counts at a glance.",
      note: "Comparison is line-by-line and runs locally, so sensitive drafts never leave your browser.",
    },
    tips: [
      "Normalize trailing spaces and blank lines first if the diff lights up everywhere over invisible differences.",
      "Paste code and config files too — a one-character change in a settings file stands out immediately.",
      "Read removed lines as carefully as added ones; deletions are where meaning quietly changes.",
    ],
    mistakes: [
      "Expecting word-level highlighting inside a changed line — a moved paragraph shows as a deletion plus an addition.",
      "Comparing documents where one version was re-wrapped to different line lengths, drowning real changes in noise.",
      "Pasting binary or heavily formatted content and expecting a meaningful comparison.",
    ],
  },
  "text-encrypt-decrypt": {
    audience: "Anyone who needs to send a sensitive note, password or key through an ordinary channel with password protection.",
    example: {
      title: "Sharing a Wi-Fi and admin password safely",
      input: "The message “Router admin: …” encrypted with a strong passphrase agreed in person.",
      output: "A block of encrypted text that can travel by email or chat, readable only after entering the same password here.",
      note: "Encryption uses AES-GCM with a random salt and IV in your browser; share the password through a different channel than the ciphertext.",
    },
    tips: [
      "Use a long passphrase you have not used elsewhere — the encryption is strong, but a guessable password is still guessable.",
      "Copy the entire encrypted block exactly, including every character, or decryption will fail.",
      "Test-decrypt your own message once before sending, so you know the password and copy are correct.",
    ],
    mistakes: [
      "Sending the password in the same message as the encrypted text, which defeats the purpose.",
      "Losing or mistyping the password — there is no recovery, by design.",
      "Treating this as a vault for huge files or long-term storage; it is built for messages and notes.",
    ],
  },
  "password-strength-checker": {
    audience: "Anyone creating a new account password who wants honest feedback before committing to it.",
    example: {
      title: "Testing a passphrase before using it",
      input: "A candidate passphrase made of several unrelated words plus a number and symbol.",
      output: "A strength score, entropy estimate and crack-time indication, with specific tips for improving it.",
      note: "Checking happens locally and nothing is sent anywhere, but as a habit, test a pattern like your real password rather than typing an actual banking password into any website.",
    },
    tips: [
      "Length beats cleverness: four random words usually outscore a short password stuffed with symbols.",
      "Use a unique password per account with a password manager, so one site's breach cannot unlock the rest.",
      "Turn on two-factor authentication wherever offered; it protects you even if a password leaks.",
    ],
    mistakes: [
      "Using the example passphrase from any article or guide verbatim — published examples are in attackers' wordlists.",
      "Treating a crack-time estimate as a guarantee; it models guessing speed, not phishing or reuse.",
      "Making a strong password, then reusing it everywhere, which cancels most of its strength.",
    ],
  },
  "font-style-generator": {
    audience: "Social media users who want standout bios, usernames and posts without installing fonts.",
    example: {
      title: "Styling an Instagram bio name",
      input: "Typing a shop name like “HamzixTech Studio” into the generator.",
      output: "Dozens of copy-ready versions in bold, script, gothic, bubble and other Unicode styles.",
      note: "These are Unicode characters, not real fonts, so they paste almost anywhere — but check how they render on the target platform.",
    },
    tips: [
      "Keep the plain-text version of your name somewhere in the profile so people can still search for you.",
      "Test a style in the actual app before committing; some platforms strip or misrender certain characters.",
      "Use fancy styles for headings and names, and plain text for the information people need to read quickly.",
    ],
    mistakes: [
      "Styling a whole bio so screen readers and search engines cannot make sense of it.",
      "Assuming a styled username is available just because it looks different — platforms may treat it as taken or invalid.",
      "Mixing many styles in one post, which looks chaotic rather than creative.",
    ],
  },
  "xml-to-json-converter": {
    audience: "Developers and integrators moving data from legacy XML feeds and APIs into modern JSON-based apps.",
    example: {
      title: "Converting a product feed for a web app",
      input: "An XML catalogue with repeated product elements, each carrying an id attribute and price child.",
      output: "Pretty-printed JSON where repeated products become an array and attributes are preserved in the structure.",
      note: "Conversion runs locally, which is handy when feeds contain internal or customer data.",
    },
    tips: [
      "Inspect how attributes and text content are represented in the output before writing code against it.",
      "Check whether numbers and booleans arrive as strings in JSON and convert types in your app if needed.",
      "Validate the XML first if conversion fails — one unclosed tag stops the whole document parsing.",
    ],
    mistakes: [
      "Assuming a single repeated element will still be an array when it appears only once in a smaller feed.",
      "Expecting comments, processing instructions or exact formatting to survive into JSON.",
      "Pasting a huge multi-megabyte feed into a browser tab when a script would handle it more reliably.",
    ],
  },
  "sql-formatter": {
    audience: "Developers and analysts who inherit one-line SQL tangles and need them readable for debugging or review.",
    example: {
      title: "Untangling a reporting query",
      input: "A single-line SELECT with joins, a WHERE clause and GROUP BY pasted as one block.",
      output: "The same query with each clause on its own line, indented conditions and uppercase keywords.",
      note: "Formatting changes readability only — it never alters what the query does, and it runs privately in your browser.",
    },
    tips: [
      "Format before code review or documentation so reviewers spend attention on logic, not layout.",
      "After formatting, scan the JOIN and WHERE sections first; that is where accidental cross joins and missing filters hide.",
      "Keep a consistent house style so formatted queries across a project look alike.",
    ],
    mistakes: [
      "Assuming a beautifully formatted query is a correct or fast one — formatting fixes neither logic nor performance.",
      "Pasting production queries containing real customer values into random websites; here formatting is local, but the habit is worth keeping.",
      "Expecting dialect-specific syntax from every database engine to be understood perfectly.",
    ],
  },
  "css-button-generator": {
    audience: "Web designers and developers who want a polished button style without trial-and-error CSS tweaking.",
    example: {
      title: "Designing a call-to-action button",
      input: "Choosing a brand colour, generous padding, rounded corners and a soft shadow in the visual controls.",
      output: "Clean, copy-ready CSS including a hover state, matching the live preview exactly.",
      note: "Paste the CSS into your stylesheet and apply the class to your button or link element.",
    },
    tips: [
      "Check text contrast on the chosen background, and add a visible focus style for keyboard users alongside the hover state.",
      "Keep padding generous enough for a comfortable tap target on phones — around 44 px tall is a good minimum.",
      "Rename the generated class to something meaningful in your project to avoid collisions with existing styles.",
    ],
    mistakes: [
      "Designing a gorgeous button whose label is low-contrast and hard to read in sunlight.",
      "Copying the CSS but forgetting the hover rules, then wondering why the button feels dead.",
      "Making every button on the page a loud primary style, so nothing stands out as the main action.",
    ],
  },
  "aspect-ratio-calculator": {
    audience: "Creators, designers and developers resizing images, videos and embeds without stretching them.",
    example: {
      title: "Resizing a video thumbnail",
      input: "An original 1920×1080 frame with a target width of 1280 px.",
      output: "A matching height of 720 px, preserving the 16:9 ratio exactly.",
      note: "Presets cover 16:9, 4:3, 1:1 and 9:16, and custom sizes solve for whichever dimension you leave blank.",
    },
    tips: [
      "For vertical Shorts and Reels, design at 1080×1920 (9:16) from the start rather than cropping later.",
      "Prefer even pixel dimensions for video, since many codecs dislike odd widths and heights.",
      "Use the simplified ratio display to communicate sizes to clients without listing every resolution.",
    ],
    mistakes: [
      "Forcing an image into a new ratio by stretching instead of cropping or padding, which distorts faces and logos.",
      "Confusing aspect ratio with resolution — 16:9 describes shape, not sharpness.",
      "Rounding both dimensions independently and slowly drifting away from the true ratio.",
    ],
  },
  "px-to-rem-converter": {
    audience: "Front-end developers building responsive layouts that respect users' font-size settings.",
    example: {
      title: "Converting heading sizes to rem",
      input: "24 px with the default 16 px root font size.",
      output: "1.5 rem, ready to paste into a stylesheet, with a table of common sizes alongside.",
      note: "If your project sets a different root size — like the 62.5% trick making 1 rem equal 10 px — enter that value so conversions match your CSS.",
    },
    tips: [
      "Use rem for typography and spacing so layouts scale gracefully when users enlarge browser text.",
      "Convert in the other direction to sanity-check a rem value from a design file against the pixel mockup.",
      "Keep a small conversion table in your project notes for the sizes your design system uses most.",
    ],
    mistakes: [
      "Assuming 1 rem is always 16 px after changing the root font size in CSS.",
      "Converting hairline borders to rem and getting inconsistent lines across zoom levels; 1 px borders are usually fine as-is.",
      "Forgetting that rem in media queries follows the browser's initial font size, not your page's root setting.",
    ],
  },
  "attendance-calculator": {
    audience: "Students under a minimum-attendance rule who need to know exactly where they stand before skipping a class.",
    example: {
      title: "Checking whether a day off is safe",
      input: "72 classes attended out of 90 held, with a 75% minimum requirement.",
      output: "80% current attendance, and room to miss 6 more classes before dropping to exactly 75%.",
      note: "If you are below target instead, the calculator shows how many upcoming classes you must attend to recover.",
    },
    tips: [
      "Recheck weekly rather than at term end, when recovery may need more classes than remain.",
      "Confirm how your institution treats medical leave, holidays and cancelled classes before trusting the count.",
      "Keep a small buffer above the minimum instead of planning to land exactly on it.",
    ],
    mistakes: [
      "Counting classes that were cancelled or not yet held in the total.",
      "Assuming rounding will save a 74.6% — many institutions do not round attendance up.",
      "Planning bunks from today's total while forgetting the timetable will add more classes to the denominator.",
    ],
  },
  "cgpa-calculator": {
    audience: "University students tracking their cumulative GPA across semesters with different credit loads.",
    example: {
      title: "Combining two semesters correctly",
      input: "Semester 1 GPA 3.5 over 15 credit hours, semester 2 GPA 3.8 over 18 credit hours.",
      output: "A CGPA of about 3.66, weighted by credits rather than a plain average of 3.65.",
      note: "Add as many semesters as you need; the result updates live as you type.",
    },
    tips: [
      "Enter credit hours carefully — a heavy semester rightly pulls the CGPA more than a light one.",
      "Use the calculator to model “what if I score 3.9 next term?” before choosing course loads.",
      "Check your university's policy on repeated courses, since some replace grades and others average them.",
    ],
    mistakes: [
      "Averaging semester GPAs directly, which misstates the result whenever credit hours differ.",
      "Mixing GPA scales, such as entering a percentage or a 5.0-scale GPA into a 4.0 calculation.",
      "Treating the estimate as official when transfer credits or grade replacements follow special rules.",
    ],
  },
  "marks-percentage-calculator": {
    audience: "Students and parents converting exam marks into a percentage and grade the moment results arrive.",
    example: {
      title: "Working out an overall result",
      input: "437 marks obtained out of 550 total across all subjects.",
      output: "79.45%, with the corresponding grade band shown in a clear summary.",
      note: "The same calculation works for a single subject or a full result card — just enter the right totals.",
    },
    tips: [
      "Add all subjects first for an overall percentage instead of averaging subject percentages, which skews the result.",
      "Note the exact percentage before rounding; cut-offs for admissions and scholarships often turn on decimals.",
      "Compare subject percentages to spot which paper dragged the total down most.",
    ],
    mistakes: [
      "Dividing by the wrong total when a subject has different maximum marks or practical components.",
      "Assuming grade bands are universal — boards and universities set their own thresholds.",
      "Forgetting grace marks or moderation that the official result may include.",
    ],
  },
  "electricity-bill-calculator": {
    audience: "Households and shopkeepers who want to estimate a bill from meter units before it arrives, in any country.",
    example: {
      title: "Estimating a month's bill from the meter",
      input: "320 units (kWh) consumed at a rate of 35 per unit, plus 500 in fixed charges.",
      output: "A breakdown showing 11,200 for energy plus fixed charges, totalling 11,700 before any tax you add.",
      note: "Rates are fully editable, so enter your own slab rate; actual bills may add taxes, fuel adjustments and slab differences this estimate cannot know.",
    },
    tips: [
      "Read the meter on the same date each month and subtract last month's reading to get true units.",
      "Use the appliance helper — watts × hours ÷ 1000 — to find which device is eating your budget.",
      "If your tariff has slabs, estimate with the rate of the slab your usage falls into, not the cheapest one.",
    ],
    mistakes: [
      "Using a single flat rate when the real bill charges higher slabs, taxes and surcharges on top.",
      "Confusing watts with units: a 1000 W heater run for one hour uses exactly 1 unit.",
      "Treating the estimate as the payable amount instead of checking the official bill for arrears and adjustments.",
    ],
  },
  "sleep-calculator": {
    audience: "Anyone who wakes up groggy despite “enough” sleep and wants bedtimes aligned to natural sleep cycles.",
    example: {
      title: "Planning bedtime before an early start",
      input: "A required wake-up time of 6:30 AM.",
      output: "Suggested bedtimes around 11:00 PM for five full 90-minute cycles, with earlier and later options for six or four cycles.",
      note: "A fall-asleep buffer is included, so get into bed a little before the suggested time rather than at it.",
    },
    tips: [
      "Aim for five or six complete cycles most nights; four is a short night even if you wake between cycles.",
      "Keep wake time consistent, including weekends, so cycle timing stays predictable.",
      "Dim lights and screens in the last half hour to make the planned bedtime actually achievable.",
    ],
    mistakes: [
      "Treating 90 minutes as exact for every person and night — cycles vary, so use suggestions as a guide, not a guarantee.",
      "Using the calculator to justify chronic short sleep with clever timing.",
      "Ignoring persistent insomnia, snoring or daytime exhaustion, which deserve a doctor rather than a calculator.",
    ],
  },
  "love-calculator": {
    audience: "Friends and couples looking for a light-hearted compatibility percentage to laugh about and share.",
    example: {
      title: "Testing two names for fun",
      input: "Entering two first names and pressing calculate.",
      output: "A playful percentage with a verdict message — the same names always produce the same score.",
      note: "It is pure entertainment based on the names themselves; real compatibility comes from communication, not arithmetic.",
    },
    tips: [
      "Try full names versus nicknames to see how the score changes — spelling is what the result depends on.",
      "Share the result as a screenshot in group chats, where the verdict line gets the laughs.",
      "Use it as an icebreaker, not a decision tool.",
    ],
    mistakes: [
      "Taking a low score seriously or letting it start a real argument.",
      "Entering names in different spellings and expecting identical results.",
      "Assuming a high score says anything about an actual relationship's health.",
    ],
  },
  "invoice-generator": {
    audience: "Freelancers and small businesses who need a clean, professional invoice without accounting software.",
    example: {
      title: "Billing a client for design work",
      input: "Logo design 15,000 plus revisions 5,000, with 5% tax added.",
      output: "A print-ready invoice showing a 20,000 subtotal, 1,000 tax and a 21,000 total, ready to save as PDF.",
      note: "Your details stay in your browser; still, double-check bank details on every invoice you send, since payment-detail fraud targets exactly this document.",
    },
    tips: [
      "Use a consistent invoice numbering scheme and include the issue date and payment due date on every invoice.",
      "Describe each line item specifically (“Homepage design — March”) so clients approve payment without follow-up questions.",
      "Save a PDF copy of every sent invoice for your own records and tax filing.",
    ],
    mistakes: [
      "Forgetting tax registration details or charging a tax rate your jurisdiction does not require — or missing one it does.",
      "Sending an invoice with a typo in the account number, delaying payment by days.",
      "Leaving payment terms vague (“pay soon”) instead of a clear due date and accepted methods.",
    ],
  },
  "whatsapp-link-generator": {
    audience: "Shopkeepers, freelancers and businesses who want customers to start a WhatsApp chat in one tap.",
    example: {
      title: "Adding a chat link to a shop's Instagram profile",
      input: "A WhatsApp number with country code and the pre-filled message “Assalamualaikum, I want to ask about prices.”",
      output: "A wa.me link that opens a chat with the message already typed, plus a QR code for the shop counter.",
      note: "Test the link on your own phone before printing or publishing it anywhere.",
    },
    tips: [
      "Enter the full international format without the plus sign, spaces or a leading zero after the country code.",
      "Keep the pre-filled message short and specific so customers just press send.",
      "Print the QR code large, with strong contrast and quiet margins, so phone cameras scan it first try.",
    ],
    mistakes: [
      "Including the trunk zero (like 0300…) after the country code, which breaks the link.",
      "Publishing a personal number publicly without considering spam and privacy — a separate business number is safer.",
      "Printing a tiny or low-contrast QR code that customers cannot scan.",
    ],
  },
  "utm-builder": {
    audience: "Marketers and creators who want Google Analytics to show exactly which post, ad or newsletter brought each visit.",
    example: {
      title: "Tagging a sale announcement post",
      input: "A product page URL with source “instagram”, medium “social” and campaign “spring-sale”.",
      output: "A correctly encoded campaign URL ready to paste into the post, with the parameters visible in Analytics reports.",
      note: "All five UTM parameters are supported and the link updates live as you type, so encoding mistakes are handled for you.",
    },
    tips: [
      "Adopt a naming convention — lowercase, hyphens, no spaces — and stick to it, or reports fragment into near-duplicates.",
      "Use utm_content to tell apart two links in the same campaign, such as a banner versus a text link.",
      "Keep a simple spreadsheet of tagged links so campaigns stay consistent across the team.",
    ],
    mistakes: [
      "Adding UTM parameters to internal links between your own pages, which overwrites the original traffic source in Analytics.",
      "Mixing cases like “Instagram” and “instagram”, splitting one channel into two report rows.",
      "Sharing the long tagged URL where a clean link matters, such as in print, instead of using a redirect or QR code.",
    ],
  },
  "youtube-thumbnail-downloader": {
    audience: "Creators studying what works in their niche, and presenters who need a video's thumbnail image.",
    example: {
      title: "Reviewing competitor thumbnails in your niche",
      input: "Pasting a YouTube watch, Shorts or youtu.be link into the tool.",
      output: "The thumbnail previewed in maximum, high, medium and default resolutions, ready to download at the size you need.",
      note: "Downloading your own video's thumbnail for records is fine; reusing another creator's thumbnail as your own can infringe their copyright.",
    },
    tips: [
      "Grab the maximum-resolution version for presentations and analysis, where text readability matters.",
      "Study patterns across several top videos — faces, contrast, three-word titles — rather than copying one thumbnail.",
      "If maximum resolution is missing, the high-quality version is usually still plenty for reference.",
    ],
    mistakes: [
      "Re-uploading someone else's thumbnail on your own video and risking a copyright claim.",
      "Expecting a crisp maxres image for very old or low-resolution uploads that never had one.",
      "Using a downloaded thumbnail in ads or merchandise without the owner's permission.",
    ],
  },
  "currency-converter": {
    audience: "Travellers, freelancers paid from abroad and online shoppers comparing prices across currencies.",
    example: {
      title: "Checking what a foreign payment is worth",
      input: "250 USD converted to PKR.",
      output: "The equivalent amount at the current daily European Central Bank reference rate, with the rate date displayed beside it.",
      note: "Rates come from the free Frankfurter API and update daily, so weekend conversions use the last published rate — check the date shown.",
    },
    tips: [
      "Use the swap button to flip direction instantly when comparing prices both ways.",
      "For budgeting, convert with a small safety margin, since the rate you actually receive will differ.",
      "Note the rate date when recording conversions for invoices or expense reports.",
    ],
    mistakes: [
      "Expecting the ECB reference rate at a bank, card or money changer — they add a spread and fees on top.",
      "Treating a Friday rate as live on Sunday, when markets have not published a new one.",
      "Assuming every world currency is covered; the tool lists 30+ major currencies including PKR, USD, EUR and GBP.",
    ],
  },
  "signature-generator": {
    audience: "Anyone who needs to sign a PDF or form digitally without printing, signing and scanning.",
    example: {
      title: "Signing a freelance contract",
      input: "Drawing a signature with mouse or finger, adjusting pen thickness to look natural.",
      output: "A transparent PNG that drops cleanly onto the contract's signature line in any PDF editor.",
      note: "A drawn signature image is convenient, but its legal acceptance varies by document and country — for high-stakes agreements, check what form of signature is required.",
    },
    tips: [
      "Draw large and slow; the PNG scales down smoothly, while a small cramped scribble looks shaky when enlarged.",
      "Choose dark blue or black ink colour to mimic a real pen on the document.",
      "Store the PNG somewhere private, like a password — anyone with the file can paste your signature.",
    ],
    mistakes: [
      "Emailing the signature PNG around casually, where it can be copied onto documents you never saw.",
      "Confusing a signature image with a cryptographic digital signature, which also proves the document was not altered.",
      "Signing with a trackpad in one rushed stroke and producing something that looks nothing like your real signature.",
    ],
  },
  "certificate-generator": {
    audience: "Teachers, course creators and event organisers recognising completion or achievement.",
    example: {
      title: "Awarding course completion certificates",
      input: "A student's name, the course title, date and issuer, with a colour theme selected.",
      output: "A polished certificate PNG with an elegant border and seal, ready to print or send digitally.",
      note: "Certificates are generated in your browser, so student names are never uploaded anywhere.",
    },
    tips: [
      "Proofread every name letter by letter — a misspelled name is the one error recipients always notice.",
      "Keep a list of issued certificates with dates, in case a recipient later asks for verification or a reissue.",
      "Pick a theme whose colours print well on your printer, not just on screen.",
    ],
    mistakes: [
      "Implying accreditation or official recognition the certificate does not carry.",
      "Cramming long course titles and descriptions until the design looks cluttered.",
      "Sending the PNG without checking it at full size for alignment and spelling.",
    ],
  },
  "ai-prompt-generator": {
    audience: "Professionals, students and creators who get vague answers from AI assistants because their requests are vague.",
    example: {
      title: "Drafting a marketing email with AI help",
      input: "Category “business”, goal “promotional email”, topic “Eid sale for a clothing shop”, audience “past customers”, tone “friendly”.",
      output: "A structured prompt assigning a role, context, task and output format, ready to paste into ChatGPT or any AI assistant.",
      note: "This tool builds the prompt locally and uses no AI itself — the quality jump comes from structure, not magic.",
    },
    tips: [
      "Add one concrete example of the style you want; examples steer AI output more reliably than adjectives.",
      "Specify length, format and what to avoid, then iterate: ask for a shorter, bolder or simpler second version.",
      "Edit the generated prompt with your real details before sending — specifics beat templates.",
    ],
    mistakes: [
      "Pasting passwords, customer data or confidential documents into an AI chat as part of a prompt.",
      "Accepting AI facts, prices or citations without verifying them, however confident the wording sounds.",
      "Expecting one perfect prompt instead of treating the first answer as a draft to refine.",
    ],
  },
  "instagram-bio-generator": {
    audience: "Creators, shops and professionals whose profile has three seconds to convince a visitor to follow.",
    example: {
      title: "Writing a bakery's bio",
      input: "Niche “home bakery”, personality “warm”, call to action “DM to order”.",
      output: "Several bio options with emojis and clean line breaks, each showing its character count against Instagram's 150-character limit.",
      note: "Generated bios also adapt well to TikTok and X, where the same short, scannable style works.",
    },
    tips: [
      "Say what you do, who it is for and one clear next step — in that order.",
      "Put searchable keywords in your profile name field, since bio text itself is barely indexed.",
      "Keep one call to action and make the link match it, instead of asking for follows, orders and sign-ups at once.",
    ],
    mistakes: [
      "Filling the bio with emojis and vague quotes that never say what the account offers.",
      "Making claims you cannot back up, like “best in the city”, which invite distrust and complaints.",
      "Forgetting to update the bio when offers, locations or links change.",
    ],
  },
  "cover-letter-generator": {
    audience: "Job seekers who freeze at a blank page and need a professional structure to start from.",
    example: {
      title: "Applying for a junior developer role",
      input: "The role, company, two years of experience and strengths in React and teamwork, in a formal tone.",
      output: "A polished three-to-four-paragraph letter weaving those strengths into the body, ready to copy or download.",
      note: "The letter is composed locally in your browser, so your application details stay private.",
    },
    tips: [
      "Add one specific detail about the company — a product, value or recent launch — to prove the letter is not mass-sent.",
      "Mirror two or three key phrases from the job description where they honestly match your experience.",
      "Quantify a result (“cut page load time 40%”) instead of listing duties.",
    ],
    mistakes: [
      "Sending the generated letter unchanged, with generic lines any applicant could claim.",
      "Inventing experience or skills you do not have; interviews expose this quickly.",
      "Addressing the wrong company or role because a previous letter was reused carelessly.",
    ],
  },
  "resume-builder": {
    audience: "Job seekers who want a clean one-page resume without wrestling Word templates.",
    example: {
      title: "Building a first professional resume",
      input: "Contact details, a two-line summary, work experience, education and skills entered in the form.",
      output: "A live-previewed, print-ready resume you can save as PDF from the print dialog.",
      note: "Everything stays in your browser — your personal details are never uploaded.",
    },
    tips: [
      "Start bullet points with action verbs and numbers: “Served 80+ customers daily” beats “Responsible for customers”.",
      "Tailor the summary and skills order to each job posting, using its keywords where they truthfully apply.",
      "Save the PDF with a clear filename like “YourName-Resume.pdf” before sending.",
    ],
    mistakes: [
      "Cramming a whole career onto one page in tiny text instead of cutting older, irrelevant roles.",
      "Listing duties instead of achievements, leaving employers to guess your impact.",
      "Forgetting to proofread phone number and email — the two lines that matter most.",
    ],
  },
  "link-in-bio-generator": {
    audience: "Creators and small businesses who want one link for everything without a monthly subscription.",
    example: {
      title: "Collecting a creator's links on one page",
      input: "A name, emoji avatar, theme colour and links to videos, shop and contact page.",
      output: "A complete standalone HTML page to download and host free on GitHub Pages, Vercel or Netlify.",
      note: "No account or coding is needed, and the page has no dependencies — it is one self-contained file.",
    },
    tips: [
      "Order links by what you most want clicked, and keep the list short enough to scan on a phone.",
      "Test every link on mobile after hosting, since that is where nearly all bio traffic arrives.",
      "Regenerate and re-upload the file whenever links change; the URL stays the same for your profiles.",
    ],
    mistakes: [
      "Adding private or personal links to a page designed to be public.",
      "Letting old campaign links linger for months after they stop working.",
      "Forgetting which free host the page lives on, then being unable to update it.",
    ],
  },
  "marla-kanal-converter": {
    audience: "Buyers, sellers and property agents in Pakistan converting between marla, kanal and other land units.",
    example: {
      title: "Checking a plot size in square feet",
      input: "10 marla entered into the converter.",
      output: "0.5 kanal, 2,722.5 square feet and 302.5 square yards, with all equivalents shown together.",
      note: "The standard relation is 1 kanal = 20 marla = 5,445 sq ft, so 1 marla equals 272.25 sq ft.",
    },
    tips: [
      "Convert the seller's quoted size into square feet and compare price per square foot across plots.",
      "Remember 1 acre equals 8 kanal or 160 marla when comparing agricultural listings.",
      "Verify dimensions against the registry documents and site measurement, not the advertisement alone.",
    ],
    mistakes: [
      "Assuming every region historically used the same marla — some areas used different sizes, so confirm which standard a deal uses.",
      "Confusing area with dimensions: a 10-marla plot can be long and narrow or nearly square, which affects usability.",
      "Rounding early in a chain of conversions and ending up with a noticeably wrong final figure.",
    ],
  },
  "gold-price-calculator": {
    audience: "Families buying or selling gold jewellery who want to check the metal value against a jeweller's quote.",
    example: {
      title: "Valuing a 22K bangle set",
      input: "2 tola of 22K gold with today's 24K rate entered as 240,000 per tola.",
      output: "A metal value of about 440,000 — the full 480,000 adjusted by 22K purity (22/24) — with the pure-gold content broken down.",
      note: "Enter the current local rate yourself, since gold prices change daily; the result is an estimate, not a jeweller's valuation.",
    },
    tips: [
      "Weigh in tola or grams as you prefer — 1 tola equals 11.664 grams — and confirm the purity stamp on the piece.",
      "Ask jewellers to separate metal value, making charges and stone value so quotes are comparable.",
      "Check the day's rate from a couple of sources before a large purchase or sale.",
    ],
    mistakes: [
      "Expecting the full calculated value when selling: jewellers deduct making charges and may discount for refining.",
      "Valuing 18K or 21K pieces at the 24K rate without the purity adjustment.",
      "Forgetting that gemstones and enamel add weight that is not gold.",
    ],
  },
  "pakistan-income-tax-calculator": {
    audience: "Salaried employees in Pakistan estimating their income tax and monthly take-home pay.",
    example: {
      title: "Estimating tax on a monthly salary",
      input: "A monthly salary of 200,000 entered into the calculator.",
      output: "Annual income of 2,400,000 with a slab-wise tax breakdown, annual tax and estimated monthly take-home under the editable default slabs.",
      note: "Slabs change with budgets, so confirm current rates with the FBR; this is a planning estimate, not tax advice.",
    },
    tips: [
      "Compare the estimate with the tax your employer actually withholds each month and ask about any gap.",
      "Update the editable slabs when a new budget changes rates, rather than relying on old defaults.",
      "Keep salary slips and withholding certificates for your annual return reconciliation.",
    ],
    mistakes: [
      "Assuming salary tax covers everything — business, rental and other income follow separate rules.",
      "Forgetting allowances, bonuses and benefits that may count toward taxable salary.",
      "Filing based on an online estimate without confirming current FBR slabs and your filer status.",
    ],
  },
  "passport-photo-maker": {
    audience: "Applicants who need standard passport or ID photos at home without a studio visit.",
    example: {
      title: "Making photos for a passport renewal",
      input: "A clear front-facing photo positioned in the guide frame at 35×45 mm.",
      output: "A printable sheet with multiple correctly sized copies, ready to cut out.",
      note: "Cropping happens locally and your photo is never uploaded — important for identity documents.",
    },
    tips: [
      "Use a plain light background, even lighting and a neutral expression, with your face centred in the frame.",
      "Print the sheet at 100% scale, never “fit to page”, or the photo dimensions will be wrong.",
      "Check your country's current rules on glasses, head coverings and background colour before printing.",
    ],
    mistakes: [
      "Using a filtered, shadowy or angled selfie that officials will reject despite correct dimensions.",
      "Assuming correct size guarantees acceptance — authorities also judge pose, background and recency.",
      "Printing on ordinary paper when the application expects photo paper quality.",
    ],
  },
  "period-calculator": {
    audience: "Anyone tracking their menstrual cycle who wants predicted period, ovulation and fertile-window dates.",
    example: {
      title: "Predicting the next cycle",
      input: "First day of the last period on 1 March with an average 28-day cycle.",
      output: "A predicted next period around 29 March, ovulation near mid-cycle, and predictions for the following months.",
      note: "Dates are estimates based on your average cycle and stay on your device; real cycles vary with stress, health and age.",
    },
    tips: [
      "Enter your true average cycle length from the last few months rather than assuming 28 days.",
      "Update the start date each month so predictions recalibrate to your actual pattern.",
      "Use the fertile window as a planning guide when trying to conceive, alongside other signs your clinician suggests.",
    ],
    mistakes: [
      "Relying on predicted fertile days alone for contraception — this is not a contraceptive method.",
      "Panicking over a few days' variation, which is normal for most people.",
      "Ignoring persistently irregular, very painful or missed periods instead of seeing a healthcare professional.",
    ],
  },
  "pregnancy-calculator": {
    audience: "Expecting parents who want an estimated due date, current week and trimester from their last period.",
    example: {
      title: "Estimating a due date",
      input: "First day of the last period on 1 January.",
      output: "An estimated due date around 8 October (280 days later), with week-by-week progress and trimester milestones.",
      note: "Only about 5% of babies arrive on the exact due date, and an early ultrasound may revise it — follow your doctor or midwife for personal care.",
    },
    tips: [
      "Use the conception-date option instead if you know it, for a slightly tighter estimate.",
      "Track which week you are in to time screening tests and appointments your provider recommends.",
      "Treat the due date as the middle of a window when planning leave and family travel.",
    ],
    mistakes: [
      "Treating the calculator as medical advice for symptoms or concerns during pregnancy.",
      "Entering the last day of the period instead of the first, shifting the estimate by several days.",
      "Worrying if a scan gives a different date — ultrasound dating is often more accurate.",
    ],
  },
  "typing-speed-test": {
    audience: "Students, job seekers and office workers measuring and improving their keyboard speed.",
    example: {
      title: "Benchmarking before a data-entry application",
      input: "Typing the sample paragraph against the clock for one minute.",
      output: "A result such as 52 words per minute at 96% accuracy, with mistakes highlighted.",
      note: "WPM counts correct characters divided by five per minute, the standard measure employers use.",
    },
    tips: [
      "Chase accuracy first — fixing errors costs more time than typing slightly slower.",
      "Sit with wrists level and eyes on the screen, not the keys, to build touch-typing habits.",
      "Retest with a fresh paragraph; repeating the same text inflates your score through memorisation.",
    ],
    mistakes: [
      "Comparing scores across different tests with different timing and scoring rules.",
      "Sacrificing posture for speed and developing wrist or shoulder strain.",
      "Assuming 40 WPM is slow — it is around average, 60+ is fast and 80+ is professional level.",
    ],
  },
  "reaction-time-test": {
    audience: "Gamers, athletes and the simply curious who want to measure reflex speed in milliseconds.",
    example: {
      title: "Testing reflexes over several attempts",
      input: "Waiting for the box to turn green, then clicking as fast as possible, five times in a row.",
      output: "Individual times with an average and best score — for example an average near 230 ms.",
      note: "Around 250 ms is typical and under 200 ms is excellent, though screen and mouse latency add a few milliseconds.",
    },
    tips: [
      "Judge yourself by the average of several attempts, not one lucky click.",
      "Use the same device and mouse when comparing scores over time, since hardware latency differs.",
      "Relax your hand and watch the box, not the cursor, for your fastest honest reactions.",
    ],
    mistakes: [
      "Clicking early in anticipation, which the anti-cheat detection flags as “too soon”.",
      "Comparing a phone touchscreen score directly with a gaming mouse score.",
      "Treating the result as a medical or driving-fitness measure — it is a fun benchmark, not a diagnosis.",
    ],
  },
  "sudoku-generator": {
    audience: "Puzzle lovers who want fresh Sudoku grids at their level, with a checker instead of an answer key.",
    example: {
      title: "A medium puzzle with a coffee break",
      input: "Selecting medium difficulty and generating a new grid.",
      output: "A puzzle with a guaranteed unique solution, helpful highlighting and a check button that marks mistakes.",
      note: "Reveal answers only when truly stuck; the checker lets you verify progress without spoiling the whole grid.",
    },
    tips: [
      "Scan rows, columns and boxes for numbers that can only fit in one cell before guessing anything.",
      "Use candidate thinking: note which digits a cell could hold and eliminate as neighbours fill in.",
      "Move up a difficulty when you finish without using the checker — that is the sign you are ready.",
    ],
    mistakes: [
      "Guessing early and building a whole chain of entries on an unchecked assumption.",
      "Forgetting the 3×3 box rule and duplicating a digit that rows and columns allowed.",
      "Checking after every move, which turns solving into trial and error.",
    ],
  },
  "baby-name-generator": {
    audience: "Expecting parents and families exploring Muslim and English baby names with their meanings.",
    example: {
      title: "Shortlisting names for a baby girl",
      input: "Browsing Muslim girls' names and generating fresh suggestions.",
      output: "Name ideas with commonly accepted meanings, plus a favourites shortlist to discuss with family.",
      note: "Meanings shown are the commonly accepted ones — verify religious names with a trusted source before deciding.",
    },
    tips: [
      "Say each favourite aloud with the family surname to check rhythm and pronunciation.",
      "Consider spelling variants and how easily teachers and officials will read the name.",
      "Check initials and possible nicknames now, rather than discovering an awkward one later.",
    ],
    mistakes: [
      "Choosing purely on sound without confirming the meaning, especially for names with religious significance.",
      "Picking a spelling so unusual the child must correct it on every form for life.",
      "Forgetting to check whether a close family member already uses the name, if that matters to you.",
    ],
  },
  "image-upscaler": {
    audience: "Anyone with a small image that needs to appear larger in a document, slide or listing.",
    example: {
      title: "Enlarging a small logo for a presentation",
      input: "A 400×400 px logo upscaled 4x.",
      output: "A 1600×1600 px version with smooth edges that fills a slide without obvious pixel blocks.",
      note: "Honest limitation: this is high-quality interpolation, not AI reconstruction, so very small or blurry sources will still look soft — it cannot invent detail that was never there.",
    },
    tips: [
      "Always start from the largest original you have; upscaling a thumbnail of a thumbnail compounds softness.",
      "Logos, icons and screenshots upscale most cleanly; detailed photos show the limits sooner.",
      "Upscale before adding text or design elements, so those stay crisp at final size.",
    ],
    mistakes: [
      "Expecting AI-style detail recovery from a tiny, compressed image.",
      "Upscaling a JPEG repeatedly and amplifying its compression artifacts.",
      "Forgetting print needs: a bigger pixel count still must match the physical size and DPI your printer expects.",
    ],
  },
  "blur-image-tool": {
    audience: "Anyone sharing screenshots or photos who must hide faces, plates, addresses or document details first.",
    example: {
      title: "Hiding a license plate in a sale listing photo",
      input: "Dragging a selection over the plate and applying strong pixelation.",
      output: "A downloadable image where the plate is unreadable but the rest of the car photo stays sharp.",
      note: "Processing is local and the image is never uploaded; keep your unblurred original private.",
    },
    tips: [
      "Use high-strength pixelation for faces and plates — it is safer than a light blur.",
      "Zoom into the result at full size to confirm nothing readable survives at the edges of your selection.",
      "Check reflections, mirrors and background signs for details you did not intend to share.",
    ],
    mistakes: [
      "Applying a weak blur that still lets text or faces be recognised.",
      "Forgetting that photo metadata such as location may travel with files — strip EXIF separately when it matters.",
      "Blurring one copy but posting the original elsewhere in the same album.",
    ],
  },
  "totp-generator": {
    audience: "Developers and testers building or verifying two-factor authentication with authenticator apps.",
    example: {
      title: "Testing a 2FA enrolment flow",
      input: "Generating a fresh secret and scanning the QR code with Google Authenticator or Authy.",
      output: "A live 6-digit code with a 30-second countdown that matches the app, confirming your implementation.",
      note: "Secrets are generated locally with WebCrypto and never transmitted — but treat any real secret like a password and never share its QR screenshot.",
    },
    tips: [
      "Make sure device clocks are synced; TOTP codes depend on accurate time and drift causes mysterious failures.",
      "Store backup or recovery codes separately whenever you enrol a real account in 2FA.",
      "Use fresh secrets per user and per environment in production systems, managed through proper secret storage.",
    ],
    mistakes: [
      "Screenshotting the QR code into chat or docs, where anyone can clone the second factor.",
      "Reusing one test secret across real accounts.",
      "Debugging code mismatches for hours before checking the device clock.",
    ],
  },
  "qr-menu-generator": {
    audience: "Restaurant and café owners who want a modern QR menu without monthly subscription fees.",
    example: {
      title: "Creating a café table menu",
      input: "Categories like Breakfast and Drinks with items and prices entered into the generator.",
      output: "A QR code PNG plus a printable, standalone menu page you can host free on GitHub Pages, Vercel or Netlify.",
      note: "Point the QR at the hosted page URL; updating prices means regenerating and re-uploading the page, while the printed QR stays valid.",
    },
    tips: [
      "Print QR codes at a size guests can scan from a normal seated distance, with strong contrast.",
      "Test the full flow with a phone camera before printing table cards.",
      "Keep item names and prices identical between the QR menu and any printed menu to avoid disputes.",
    ],
    mistakes: [
      "Printing QR codes before the menu page is actually hosted and reachable.",
      "Changing the page URL later and silently breaking every printed code.",
      "Forgetting allergen or tax notes that local rules require on menus.",
    ],
  },
  "business-card-generator": {
    audience: "Freelancers and small business owners who need a sharp, professional card without design software.",
    example: {
      title: "Designing a card for a new consultancy",
      input: "Name, title, phone, email and company entered with a colour theme selected.",
      output: "A high-resolution 1050×600 px PNG that prints crisply at the standard 3.5×2 inch card size.",
      note: "The design is drawn locally in your browser, so your contact details are never uploaded.",
    },
    tips: [
      "Proofread phone and email character by character — a card with a wrong digit is expensive confetti.",
      "Keep text away from the very edges, since print shops trim cards and may clip tight margins.",
      "Ask the print shop about bleed requirements and paper stock before ordering in bulk.",
    ],
    mistakes: [
      "Cramming every service and social handle onto the card until nothing is readable.",
      "Expecting screen colours to match print exactly; CMYK printing shifts bright colours.",
      "Ordering hundreds of cards before printing a single proof to check size and spelling.",
    ],
  },
};
