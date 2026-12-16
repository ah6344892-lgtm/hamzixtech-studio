// Guide content for master upgrade batch B: who each tool is for, a
// worked example, pro tips and common mistakes. Rendered on each
// tool's guide page.
export const guidesG = {
  "audio-waveform-viewer": {
    audience: "Podcasters, video editors, musicians and anyone who wants to see the shape of a recording — where it is loud, quiet or clipping — before opening a full editor.",
    example: {
      title: "Checking a voice note before sending it to a client",
      input: "A 40-second M4A voice note dropped into the viewer, bar style selected.",
      output: "A waveform showing a long flat gap at the start, healthy speech peaks in the middle, and a peak level of -3.2 dB — so the note is loud enough, just worth trimming at the front.",
      note: "Decoding happens locally with the Web Audio API; the voice note is never uploaded, and the PNG export matches the current light or dark theme.",
    },
    tips: [
      "Long flat sections at the top and bottom edges mean clipping — the recording distorted while it was captured and no volume fix will repair it.",
      "Use the mirrored style for thumbnails and presentations; it reads clearly even at small sizes.",
      "Press play and watch the red playhead to connect what you hear with what you see — coughs, clicks and gaps become obvious.",
    ],
    mistakes: [
      "Judging loudness by waveform height alone across different files; compare the peak and RMS figures instead.",
      "Expecting the waveform to show stereo width — the two lanes show left and right levels, not phase or width.",
      "Opening a huge multi-hour file on a phone; decoding uses memory, so trim long recordings first.",
    ],
  },
  "audio-volume-normalizer": {
    audience: "Teachers uploading lectures, podcasters, and anyone whose recordings are too quiet to hear or inconsistent from file to file.",
    example: {
      title: "Fixing a quiet lecture recording",
      input: "A WAV lecture peaking at -18 dB with RMS around -34 dB, peak normalization to -1 dBFS selected.",
      output: "A normalized WAV with +17 dB of gain, peaking at -1 dBFS, previewable in the browser before download — now clearly audible on phone speakers.",
      note: "The download is lossless WAV written locally; convert it to MP3 afterwards if file size matters.",
    },
    tips: [
      "For speech that must sound consistently loud, try RMS mode at -16 dB; for music, peak mode preserves the original dynamics.",
      "Normalize a whole series of recordings to the same target so listeners never reach for the volume knob between episodes.",
      "If one loud click limits your gain, remove the click first — peak normalization is governed by the single loudest sample.",
    ],
    mistakes: [
      "Expecting normalization to repair clipping or distortion that happened during recording.",
      "Choosing -0.3 dBFS for files that will be converted to MP3; encoding can push peaks over, so -1 dBFS is safer.",
      "Normalizing already-mastered music louder and wondering why it sounds harsh — there is no headroom left to gain.",
    ],
  },
  "audio-silence-detector": {
    audience: "Podcast and lecture editors, voiceover artists and students who need to find dead air in a recording without listening to all of it.",
    example: {
      title: "Finding pauses in a 30-minute lecture",
      input: "The lecture MP3 scanned at -45 dB threshold with a 1-second minimum gap.",
      output: "Fourteen silent segments listed with timestamps, including 6 seconds of leading silence and a 9-second mid-lecture pause — 4.1% of the file is silence.",
      note: "Clicking Play beside a segment starts playback half a second before the gap so you can hear the context; the CSV export drops straight into editing notes.",
    },
    tips: [
      "Start at -45 dB, then raise the threshold if room tone or fan noise hides real gaps.",
      "Set the minimum gap to 2 seconds when hunting for edit points; shorter pauses are natural speech rhythm.",
      "Leading and trailing silence are labelled separately — trimming just those two often fixes an unprofessional-sounding start.",
    ],
    mistakes: [
      "Setting the threshold too high and flagging soft-spoken words as silence.",
      "Expecting the tool to delete the silence; it reports timestamps for your editor, it does not cut audio.",
      "Scanning mastered music and concluding the detector is broken — compressed music rarely contains true silence.",
    ],
  },
  "audio-channel-analyzer": {
    audience: "Music producers, podcasters with stereo mics, and anyone who suspects one ear is louder or a mix will collapse on a phone speaker.",
    example: {
      title: "Diagnosing a lopsided interview recording",
      input: "A stereo WAV from a two-mic interview dropped into the analyzer.",
      output: "Left RMS -19 dB, right RMS -25 dB — a 6 dB imbalance toward the left, with healthy correlation of 0.62. One mic was clearly closer or set hotter.",
      note: "Correlation near +1 means mono-safe, near 0 means very wide, and below 0 warns of phase cancellation on mono speakers.",
    },
    tips: [
      "Check correlation before publishing anything with stereo widening effects; negative values vanish on mono playback.",
      "A balance difference under 1 dB is inaudible to most listeners — do not chase decimal places.",
      "Watch the clipped-sample count per channel; one side clipping while the other is clean points to a gain-staging problem.",
    ],
    mistakes: [
      "Assuming a stereo file contains stereo content — correlation above 0.95 means it is effectively mono.",
      "Ignoring DC offset on cheap-interface recordings; large offsets waste headroom and cause edit clicks.",
      "Comparing peak values instead of RMS when judging which side sounds louder.",
    ],
  },
  "audio-frequency-analyzer": {
    audience: "Producers, audio students and curious listeners who want to see why a track sounds muddy, harsh, thin or boomy.",
    example: {
      title: "Why does this voice recording sound muddy?",
      input: "A podcast voice WAV analyzed across its full length.",
      output: "Low-mid band (250–500 Hz) holds 38% of the energy and presence (4–6 kHz) only 4% — a classic muddy balance that a gentle low-mid cut and presence lift would fix.",
      note: "The graph averages frames from across the whole file, giving a stable tonal picture rather than a dancing live display.",
    },
    tips: [
      "Compare the spectral centroid of two recordings to match their brightness quickly.",
      "Excess sub-bass below 60 Hz in speech is usually mic handling noise or room rumble — a high-pass filter cleans it.",
      "Download the spectrum PNG to include in mix notes or send to a collaborator.",
    ],
    mistakes: [
      "Reading the graph as loudness over time; it shows frequency balance, not when sounds happen.",
      "Worrying about missing energy above 16 kHz in MP3s — encoders discard it deliberately and it is usually inaudible.",
      "Analyzing a two-second clip and generalizing; use a representative section of the track.",
    ],
  },
  "audio-format-information-viewer": {
    audience: "Anyone verifying what an audio file really is — its container, sample rate, bit depth and bitrate — before converting, uploading or archiving it.",
    example: {
      title: "Is this 'lossless' file really lossless?",
      input: "A file named song.flac dropped into the viewer.",
      output: "Header sniffing shows an MP3 signature with an ID3 tag despite the .flac name, decoded at 44.1 kHz with an estimated 192 kbps bitrate — a renamed MP3, not lossless audio.",
      note: "The container is identified from header bytes, not the file extension, and WAV/FLAC headers are parsed for bit depth and stored sample rate.",
    },
    tips: [
      "Check the estimated bitrate against the claimed quality; a '320 kbps' file measuring 128 kbps was transcoded or mislabelled.",
      "For WAV files, read the chunk list — extra chunks like LIST or bext reveal metadata and broadcast markers.",
      "Copy the JSON report into support tickets instead of describing the file from memory.",
    ],
    mistakes: [
      "Trusting the file extension; extensions are just names and are often wrong after downloads or conversions.",
      "Confusing decoded sample rate with the file's stored rate — browsers may resample to the output device, which the tool labels clearly.",
      "Expecting ID3 title/artist details; this viewer reports format properties and only notes that a tag exists.",
    ],
  },
  "video-resolution-analyzer": {
    audience: "Creators checking upload quality, students submitting video assignments, and anyone verifying whether a clip is really 1080p or 4K.",
    example: {
      title: "Checking a clip before a YouTube upload",
      input: "An MP4 exported from a phone editor dropped into the analyzer.",
      output: "1280×720 (720p HD), landscape, 0.92 megapixels per frame, estimated 6.4 Mbps — the export preset was 720p, not the 1080p the creator intended.",
      note: "Dimensions are what the browser decodes and displays, with phone rotation metadata already applied.",
    },
    tips: [
      "Check the estimated bitrate alongside resolution; a 4K file under 5 Mbps is heavily compressed and may look worse than clean 1080p.",
      "Vertical 1080×1920 is the full-quality tier for Reels, Shorts and TikTok — anything smaller gets upscaled by the platform.",
      "Verify the original file, not a WhatsApp-forwarded copy, which is usually downscaled.",
    ],
    mistakes: [
      "Assuming the camera setting equals the file; editors and sharing apps frequently export or forward lower resolutions.",
      "Confusing display size on screen with stored pixels — a small player window does not mean a small video.",
      "Ignoring orientation: 1920×1080 and 1080×1920 have identical pixel counts but opposite uses.",
    ],
  },
  "video-frame-rate-analyzer": {
    audience: "Editors, gamers capturing footage, and creators who need to know whether a clip is 24, 30 or 60 fps before mixing it into a timeline.",
    example: {
      title: "Is this screen recording really 60 fps?",
      input: "A gameplay MP4 measured for ten seconds of muted playback.",
      output: "Median 29.97 fps with ±1.2 ms jitter — a constant 29.97 fps file despite the recorder's '60 fps' setting, likely capped by the source display.",
      note: "Browsers expose no direct fps property, so frames are timed during playback; the result is an estimate and the median is the trustworthy figure.",
    },
    tips: [
      "Measure a busy, moving section — a static scene may present fewer distinct frames in some recordings.",
      "29.97 and 59.94 are the real broadcast rates behind menu labels '30' and '60'; seeing them means the measurement is working.",
      "Close heavy tabs during measurement so the device does not drop frames and skew the mean.",
    ],
    mistakes: [
      "Treating the estimate as a header value; on a struggling device, dropped frames lower the mean while the median stays honest.",
      "Measuring only one or two seconds, where startup stutter dominates the statistics.",
      "Ignoring a variable-rate verdict — VFR clips often drift out of audio sync in editors and should be converted to constant rate.",
    ],
  },
  "video-aspect-ratio-analyzer": {
    audience: "Social-media creators repurposing video between YouTube, Reels, Shorts and TikTok, and editors planning crops.",
    example: {
      title: "Turning a landscape tutorial into a Reel",
      input: "A 1920×1080 tutorial video dropped into the analyzer.",
      output: "16:9 landscape; cropping to 9:16 yields 608×1080 and keeps only 32% of the frame — a warning that the subject must be centred, or blurred padding is the better choice.",
      note: "Crop sizes keep one dimension full and trim the other; the 'frame kept' percentage shows how much survives each target format.",
    },
    tips: [
      "If a crop keeps under 40% of the frame, consider blurred-background padding instead of a hard crop.",
      "4:5 portrait is the tallest ratio most feeds display without cropping — a good middle ground for repurposed landscape clips.",
      "Copy the report into your editing notes so crop dimensions are exact, not eyeballed.",
    ],
    mistakes: [
      "Stretching video to fill a new ratio instead of cropping or padding, which distorts faces noticeably.",
      "Cropping from the centre when the subject stands at the edge of the original frame.",
      "Assuming 191:100-style reduced fractions are errors; the decimal and closest-standard rows translate them.",
    ],
  },
  "video-screenshot-generator": {
    audience: "Creators needing thumbnails, teachers grabbing frames for slides, and anyone who needs a still image from a video moment.",
    example: {
      title: "Grabbing a thumbnail frame",
      input: "A product video scrubbed to 12.5 seconds where the presenter holds the product to camera, PNG selected.",
      output: "A 1920×1080 PNG capture at native resolution, listed with its timestamp and file size, ready to design a thumbnail around.",
      note: "Captures are drawn from the video element with canvas at full stored resolution — not a screenshot of your screen.",
    },
    tips: [
      "Pause on a still moment; frames mid-motion carry blur that no sharpening removes.",
      "Capture several candidate frames and compare them side by side before choosing.",
      "Use JPG for documents and chat sharing, PNG for thumbnails and further editing.",
    ],
    mistakes: [
      "Expecting a capture sharper than the source video — compression and low resolution carry over exactly.",
      "Trying to capture from a streaming link; only files on your device are supported, for privacy and copyright reasons.",
      "Forgetting the exact-time field exists and scrubbing imprecisely for a frame you already know.",
    ],
  },
  "video-frame-sequence-exporter": {
    audience: "Editors building storyboards, analysts comparing frames, and creators making timelapse previews or contact sheets.",
    example: {
      title: "Storyboarding a 30-second advert",
      input: "The advert MP4 with start 0s, end 30s and a 3-second interval.",
      output: "Eleven timestamped PNG frames forming a visual storyboard of every shot, downloadable individually or all together.",
      note: "Each frame is sought and captured at native resolution; the 60-frame cap protects browser memory on phones.",
    },
    tips: [
      "Use a 0.5-second interval over a short action to study movement frame by frame.",
      "For long videos, export in segments rather than raising the interval until shots are missed.",
      "Filenames include sequence number and timestamp, so frames sort correctly in any folder.",
    ],
    mistakes: [
      "Requesting hundreds of frames at once; split long ranges into runs of 60 or fewer.",
      "Being surprised by the browser's multiple-download permission prompt — allow it once for this site.",
      "Expecting scene detection; frames are taken at fixed intervals whether or not the shot changed.",
    ],
  },
  "video-metadata-inspector": {
    audience: "Editors troubleshooting files that will not import, support staff diagnosing playback problems, and creators verifying codecs before delivery.",
    example: {
      title: "Why won't this clip import into the editor?",
      input: "A phone MP4 dropped into the inspector.",
      output: "MP4 container with an hev1 (H.265) video track and mp4a (AAC) audio at 3840×2160 — the editor version in use lacks HEVC support, which explains the failed import.",
      note: "MP4/MOV box structure is parsed locally for track types and codec codes; browsers do not expose camera or GPS metadata, so none is shown or guessed.",
    },
    tips: [
      "avc1 (H.264) is the most compatible delivery codec; hev1 and av01 save space but fail on older software.",
      "Copy the JSON report into a bug report — it answers most 'what file is this?' questions at once.",
      "If the moov box sits at the end, web players must download more before starting; 'fast-start' exports move it to the front.",
    ],
    mistakes: [
      "Expecting location or camera details; browsers do not expose them for video files.",
      "Judging quality by container name — an MP4 can hold anything from pristine H.264 to a heavily compressed mess; check bitrate too.",
      "Assuming a missing track list means a broken file; for WebM/MKV the box parser does not apply and playback properties are reported instead.",
    ],
  },
  "hmac-generator": {
    audience: "Developers integrating webhooks and signed APIs who need to generate or verify HMAC signatures while debugging.",
    example: {
      title: "Verifying a payment webhook signature",
      input: "The raw JSON payload pasted exactly as received, the test secret entered, HMAC-SHA-256 with hex output, and the provider's signature pasted into the verify box.",
      output: "A match verdict confirming the payload and secret are correct — so the bug is elsewhere in the handler, not the signature check.",
      note: "Signing uses the Web Crypto API locally; the secret never leaves the tab, but test keys are still the right choice for debugging.",
    },
    tips: [
      "Sign the exact raw bytes the provider sent; re-serializing JSON changes key order and whitespace and breaks the signature.",
      "Check whether the provider prefixes the payload with a timestamp (like 't=…,v1=…') before signing.",
      "Confirm whether the secret should be used as raw text or hex-decoded — a classic mismatch cause.",
    ],
    mistakes: [
      "Pasting a production secret into random websites; use test keys and rotate any secret you have exposed.",
      "Comparing signatures with normal string equality in production code instead of a constant-time comparison.",
      "Choosing SHA-1 for a new integration because an old tutorial did; SHA-256 is the current standard.",
    ],
  },
  "uuid-validator": {
    audience: "Developers and data analysts cleaning ID columns, debugging imports, and checking whether identifiers are well-formed UUIDs.",
    example: {
      title: "Cleaning a spreadsheet of user IDs",
      input: "A column of IDs pasted one per line, mixed uppercase, braced GUIDs and a few truncated values.",
      output: "Most rows validate as v4 with notes about braces and uppercase; two truncated rows are flagged with the exact digit count problem, and the normalized valid list copies out cleanly.",
      note: "Validation is structural — it confirms format, version and variant, not that an ID was genuinely generated or is unique.",
    },
    tips: [
      "Normalize to lowercase hyphenated form before joining tables; case and braces silently break matches.",
      "v7 UUIDs are time-ordered and index-friendly — worth preferring for new database primary keys.",
      "A flood of v1 UUIDs in logs leaks MAC addresses and timestamps; check what your generator emits.",
    ],
    mistakes: [
      "Assuming any 36-character string with hyphens is a UUID; version and variant digits matter.",
      "Treating the nil UUID (all zeros) as a real record instead of a placeholder.",
      "Validating one ID at a time when the whole column can be pasted at once.",
    ],
  },
  "secure-random-string-generator": {
    audience: "Developers and admins who need API keys, session tokens, invite codes or strong random passwords without installing anything.",
    example: {
      title: "Generating API keys for a new service",
      input: "Length 40, lowercase + uppercase + digits, five strings requested.",
      output: "Five 40-character keys with about 238 bits of entropy each — far beyond brute-force reach — ready to copy into the service configuration.",
      note: "Randomness comes from crypto.getRandomValues with rejection sampling, so every character is unbiased; strings exist only in the tab.",
    },
    tips: [
      "Aim for at least 128 bits of entropy for API keys and session tokens; the readout updates as you adjust settings.",
      "Exclude look-alike characters (0/O, 1/l/I) for codes humans must type or read aloud.",
      "Generate a fresh string per environment — never reuse a production key in staging.",
    ],
    mistakes: [
      "Using Math.random-based generators for tokens; its output is predictable.",
      "Shortening keys for convenience below 80 bits of entropy.",
      "Closing the tab before copying — generated strings are not stored anywhere and cannot be recovered.",
    ],
  },
  "text-fingerprint-generator": {
    audience: "Anyone who needs to prove two texts are identical, detect a change, or share a short reference to a document without sharing it.",
    example: {
      title: "Confirming a contract copy is unchanged",
      input: "The full contract text pasted in, fingerprint noted; a week later the received copy is pasted again.",
      output: "Identical short fingerprints (for example 9F2A-41BC-…) confirm byte-for-byte sameness; a single edited word would produce a completely different fingerprint.",
      note: "SHA-256 is one-way, but short predictable texts can be guessed — never publish a fingerprint of a password or PIN.",
    },
    tips: [
      "Share the short fingerprint in chat or print for human comparison; use full SHA-256 when software verifies.",
      "Agree on exact text first — trailing spaces and line-ending differences change the fingerprint.",
      "FNV checksums are for quick non-security comparisons like cache keys, not tamper evidence.",
    ],
    mistakes: [
      "Fingerprinting a password and posting it, assuming one-way means safe for short inputs.",
      "Comparing fingerprints of texts that differ only in whitespace and concluding the content changed.",
      "Using SHA-1 for new integrity checks when SHA-256 costs nothing extra.",
    ],
  },
  "file-checksum-calculator": {
    audience: "Anyone downloading installers, ISOs, firmware or backups who wants to verify the file is intact and untampered.",
    example: {
      title: "Verifying a Linux ISO download",
      input: "The 2 GB ISO selected, SHA-256 ticked, and the publisher's official checksum pasted into the expected box.",
      output: "A green match verdict for SHA-256 — the download is bit-for-bit the publisher's copy and safe to install from.",
      note: "Hashing runs locally with the Web Crypto API; even private files are never uploaded, though very large files need a desktop browser's memory.",
    },
    tips: [
      "Get the expected checksum from the publisher's official page over HTTPS, not from the same mirror that served the file.",
      "A mismatch means stop: re-download from the official source and check again before running anything.",
      "Tick SHA-512 as well when the publisher provides both, for a second independent confirmation.",
    ],
    mistakes: [
      "Looking for MD5; it is broken for security use and intentionally not offered.",
      "Comparing only the first few characters of the hash by eye.",
      "Hashing a file while it is still downloading and panicking at the mismatch.",
    ],
  },
  "pem-certificate-viewer": {
    audience: "Developers and sysadmins sanity-checking certificate and key files during deployment, renewal or debugging.",
    example: {
      title: "Checking a renewed certificate bundle",
      input: "A fullchain.pem file opened in the viewer.",
      output: "Three CERTIFICATE blocks listed with decoded sizes and clean DER structure — the leaf plus two intermediates — confirming the bundle is complete and untruncated before deployment.",
      note: "This is structural inspection only: signatures, chains, expiry and trust are not verified, and key material never leaves the browser.",
    },
    tips: [
      "A bundle with only one block where three are expected is a common cause of 'incomplete chain' browser errors.",
      "Base64 lines longer than 64 characters are legal in some parsers and rejected by others — worth normalizing.",
      "Use a test key when checking format; avoid pasting production private keys anywhere unnecessary.",
    ],
    mistakes: [
      "Treating a well-formed structure as proof a certificate is valid, unexpired or trusted.",
      "Pasting a DER binary file and expecting PEM parsing; convert it to PEM text first.",
      "Ignoring a DER length mismatch warning — it usually means the file was truncated in copy-paste.",
    ],
  },
  "speaking-time-calculator": {
    audience: "Speakers, presenters, teachers and video creators who must fit words into a fixed time slot.",
    example: {
      title: "Timing a five-minute wedding toast",
      input: "A 900-word toast draft pasted in, presentation pace (140 wpm) selected, target set to 5 minutes.",
      output: "About 6 minutes 40 seconds including pauses — roughly 200 words too long, with a word budget of about 700 for the slot.",
      note: "Estimates include natural pauses for sentences and commas; live laughter and applause add time on top.",
    },
    tips: [
      "Rehearse at the fast-pace estimate too — nerves speed most speakers up by 10–20%.",
      "For 60-second reels, budget about 140–150 words and cut ruthlessly.",
      "Use the target-duration box before writing to set a word budget, not after drafting.",
    ],
    mistakes: [
      "Timing a speech by reading it silently; silent reading is nearly twice speaking speed.",
      "Forgetting pauses, slide changes and audience reaction in the estimate.",
      "Writing to the exact limit with no buffer for a slower-than-planned delivery.",
    ],
  },
  "text-similarity-checker": {
    audience: "Writers comparing drafts, teachers checking paraphrases, and developers measuring how much a text actually changed.",
    example: {
      title: "Did the rewrite actually change anything?",
      input: "The original product description in Text A and the 'rewritten' version in Text B.",
      output: "87% overall similarity with a long shared-words list — the rewrite mostly rearranged sentences, which may not be enough for duplicate-content concerns.",
      note: "Four measures are shown because each sees something different: word sets, word frequency, character pairs and edit distance.",
    },
    tips: [
      "High cosine with lower Jaccard means the same vocabulary in different proportions — typical of a light edit.",
      "Check the shared-words list for distinctive phrases that survive a rewrite.",
      "For plagiarism suspicions, compare the suspect passage against the suspected source directly.",
    ],
    mistakes: [
      "Treating one score as a verdict; read the spread across all four measures.",
      "Expecting web-wide plagiarism detection — only the two texts you provide are compared.",
      "Comparing texts of wildly different lengths and expecting a high score; length difference alone lowers similarity.",
    ],
  },
  "text-repetition-analyzer": {
    audience: "Writers, students and marketers polishing drafts who suspect they overuse favourite words and phrases.",
    example: {
      title: "Finding crutch words in a blog draft",
      input: "A 600-word draft pasted in with stop-word filtering on.",
      output: "'Simple' appears 14 times (3.1% of counted words), the phrase 'simple design' repeats five times, and one sentence is duplicated verbatim — a clear edit list.",
      note: "Repetition score counts every repeat beyond the first use, so it rises quickly when a few words dominate.",
    },
    tips: [
      "A non-essential word above roughly 2–3% of the text is where readers start noticing.",
      "Repeated phrases matter more than single words; vary or cut the top phrase first.",
      "Names and technical terms repeat legitimately — judge the list, do not blindly synonym-swap.",
    ],
    mistakes: [
      "Leaving stop-word filtering off and concluding 'the' is your biggest problem.",
      "Replacing every repeat with a thesaurus word until the text sounds unnatural.",
      "Forgetting deliberate repetition is a valid rhetorical device in speeches and slogans.",
    ],
  },
  "paragraph-statistics-analyzer": {
    audience: "Essay writers, bloggers and report authors checking document structure and readability paragraph by paragraph.",
    example: {
      title: "Structuring a 1,200-word article",
      input: "The article pasted with blank lines between paragraphs.",
      output: "Nine paragraphs averaging 133 words, but paragraph 4 runs to 310 words with 28-word average sentences — flagged as the section to split.",
      note: "Paragraphs are detected by blank lines, matching how editors and word processors store them.",
    },
    tips: [
      "Web paragraphs of 40–80 words scan best on phones; save 150+ word paragraphs for print-style writing.",
      "A one-line paragraph after long ones creates emphasis — use it deliberately, not accidentally.",
      "Download the CSV across revisions to watch structure improve draft by draft.",
    ],
    mistakes: [
      "Pasting text where every line break is a paragraph and misreading the statistics.",
      "Making every paragraph the same length; rhythm comes from variation.",
      "Ignoring average sentence length inside a paragraph that 'feels' dense — the number usually confirms it.",
    ],
  },
  "sentence-structure-analyzer": {
    audience: "Writers and students who want tighter sentences, and editors scanning for run-ons, fragments and monotony.",
    example: {
      title: "Tightening an essay paragraph",
      input: "A paragraph pasted in, sorted longest first.",
      output: "One 47-word sentence flagged as over-long, two fragments, average length 19 words, and one possible passive construction to re-read.",
      note: "Passive detection is a pattern heuristic and is labelled as such — it prompts a re-read rather than issuing a verdict.",
    },
    tips: [
      "Aim for varied lengths: short sentences land points, longer ones carry explanation.",
      "A question sentence every few paragraphs re-engages readers in instructional writing.",
      "Split flagged long sentences at 'and', 'but' or 'which' — the natural joints are usually there.",
    ],
    mistakes: [
      "Deleting every fragment; short fragments are a legitimate emphasis tool outside formal writing.",
      "Treating the passive heuristic as certain — it misses some and flags innocent sentences.",
      "Shortening every sentence until the writing sounds like a telegram.",
    ],
  },
  "filename-sanitizer": {
    audience: "Anyone uploading files to websites, sharing archives, or cleaning downloads so names work on every operating system.",
    example: {
      title: "Cleaning client uploads for a website",
      input: "A list including 'My Résumé (Final) v2!!.PDF', 'CON.txt' and a WhatsApp image name.",
      output: "my-resume-final-v2.pdf, con-file.txt and whatsapp-image-2026-12-16-at-10-30-45-am.jpeg — safe for URLs, Windows and zip files alike.",
      note: "Windows reserved names, illegal characters, accents and length are all handled; the extension is preserved while the base name is cleaned.",
    },
    tips: [
      "Hyphenated lowercase names are the safest choice for anything that becomes a URL.",
      "Keep Unicode letters for personal archives on modern systems; strip them for web uploads and older tools.",
      "Cap names around 100 characters so deep folder paths and zips never hit limits.",
    ],
    mistakes: [
      "Renaming only the extension's case and leaving spaces and brackets that break links.",
      "Creating CON.txt, AUX.pdf and similar names that Windows refuses to handle.",
      "Sanitizing after sharing links — renaming breaks every URL that pointed at the old name.",
    ],
  },
  "list-difference-checker": {
    audience: "Teachers comparing class lists, shop owners reconciling orders, and anyone diffing two columns of names, emails or SKUs.",
    example: {
      title: "Who has not submitted the assignment?",
      input: "The full class list in A and the submitted-names list in B, case-insensitive matching on.",
      output: "Only-in-A shows the four students who have not submitted; only-in-B reveals one name that is not on the class list at all — probably a spelling variant.",
      note: "Lists are compared locally, so student names and customer emails are never uploaded.",
    },
    tips: [
      "Turn on duplicate counting when quantities matter, like stock counts versus order lines.",
      "Case-insensitive matching prevents 'Fatima' versus 'fatima' false differences.",
      "Copy each section separately — only-in-A is usually the action list.",
    ],
    mistakes: [
      "Pasting comma-separated data and getting one giant item; use one item per line.",
      "Forgetting trailing spaces in source data — trimming is automatic here, but other tools may differ.",
      "Comparing lists where one uses full names and the other uses first names only.",
    ],
  },
  "list-intersection-tool": {
    audience: "Recruiters matching skills, marketers finding overlapping customers, and anyone asking 'what do these two lists share?'",
    example: {
      title: "Matching candidate skills to a job",
      input: "The job's required skills in A and a candidate's skills in B.",
      output: "Laravel, Tailwind and Git in common — a 50% overlap of the smaller list, with the shared items ready to copy into interview notes.",
      note: "Duplicate-aware mode respects quantities: three copies in A and two in B intersect as two.",
    },
    tips: [
      "Normalize spellings first ('JS' versus 'JavaScript') or real matches will be missed.",
      "Overlap percentage of the smaller list is the fairest single number for uneven lists.",
      "For the full picture including what is unique to each side, use the list difference checker.",
    ],
    mistakes: [
      "Expecting fuzzy matching; items must match exactly apart from case and trimming.",
      "Leaving duplicates in when each person should count once.",
      "Pasting two columns including their headers, which then 'match' each other.",
    ],
  },
  "random-list-shuffler": {
    audience: "Teachers picking students, hosts drawing giveaway winners, and anyone who needs a provably fair random order.",
    example: {
      title: "Drawing three giveaway winners",
      input: "Eighty entrant names pasted in, duplicates removed, pick-top set to 3.",
      output: "Three numbered winners drawn by a cryptographic Fisher–Yates shuffle, ready to screenshot and announce.",
      note: "Randomness comes from crypto.getRandomValues, not predictable Math.random, so every ordering is equally likely.",
    },
    tips: [
      "Screen-record the shuffle for public draws; the tool stores nothing, so the recording is your evidence.",
      "Remove duplicates unless multiple entries were intentionally allowed.",
      "Shuffle the full list and take winners in order — the next names are natural reserves if a winner does not respond.",
    ],
    mistakes: [
      "Re-shuffling until a favourite wins; decide the rules before the first shuffle.",
      "Leaving blank lines or numbering in the pasted list, which become 'items' themselves.",
      "Using sort-by-random spreadsheet tricks, which bias results compared with a proper shuffle.",
    ],
  },
  "text-frequency-analyzer": {
    audience: "Writers checking keyword density, SEO editors, language learners, and puzzle fans studying letter frequencies.",
    example: {
      title: "Checking keyword density in an article",
      input: "A 900-word article pasted in, word mode with stop words ignored.",
      output: "'Website' appears 11 times (1.2% of counted words) — natural density — while 'business' at 2.8% is worth varying with synonyms.",
      note: "Counting is Unicode-aware, so Urdu, Arabic and Hindi texts tally correctly in both word and letter modes.",
    },
    tips: [
      "Natural main-keyword density usually lands around 0.5–1.5%; much higher reads as stuffing.",
      "Letter mode on English text should show 'e' near 12% — a quick sanity check for typical prose.",
      "Export the CSV to compare drafts or build vocabulary lists for language study.",
    ],
    mistakes: [
      "Chasing an exact density percentage instead of writing naturally for readers.",
      "Forgetting stop-word filtering and analysing 'the' and 'and' instead of content words.",
      "Drawing conclusions from a very short text where percentages swing wildly.",
    ],
  },
  "word-frequency-visualizer": {
    audience: "Presenters, teachers and social-media creators who want an instant visual summary of what a text is about.",
    example: {
      title: "Visualizing customer reviews",
      input: "Two hundred product reviews pasted in, stop words ignored, minimum length three.",
      output: "A word cloud where 'quality', 'delivery' and 'price' dominate — the three themes customers actually mention — exported as a PNG for the team meeting.",
      note: "Word size scales with the square root of frequency, so the biggest words are genuinely the most used, not decoration.",
    },
    tips: [
      "Raise the minimum word length to hide fragments and initials in messy text.",
      "Cap the word count around 40–60 for slides; more becomes unreadable texture.",
      "Export in the theme your slides use — the PNG matches current light or dark mode.",
    ],
    mistakes: [
      "Leaving stop words on and presenting a cloud dominated by 'the' and 'and'.",
      "Treating cloud size as sentiment; frequent words can be complaints as easily as praise.",
      "Using a tiny text sample where one repeated word distorts the whole picture.",
    ],
  },
  "csv-column-extractor": {
    audience: "Office workers, marketers and developers who receive wide spreadsheet exports but only need a few columns.",
    example: {
      title: "Extracting emails from a CRM export",
      input: "A 40-column customer CSV opened, header row confirmed, only 'name' and 'email' ticked.",
      output: "A clean two-column CSV previewed in the table and downloaded — ready for the mailing tool, with quoted names like 'Usman, Jr.' intact.",
      note: "Delimiter detection handles comma, semicolon, tab and pipe files, and parsing follows CSV quoting rules; data never leaves the browser.",
    },
    tips: [
      "Semicolon-delimited files from European locales are detected automatically — no manual fixing in a text editor.",
      "Watch the ragged-row warning; it usually means an unquoted comma inside a field in the source data.",
      "Select a single column and copy as a plain list for pasting into email or chat tools.",
    ],
    mistakes: [
      "Opening the CSV in a spreadsheet and letting it mangle phone numbers and leading zeros before extraction.",
      "Forgetting the header toggle, so the header row ends up in your extracted data.",
      "Uploading customer lists to random websites when extraction can happen locally.",
    ],
  },
};
