#!/usr/bin/env python3
"""
Te2sr Multilingual Storyboard Definitions
Contains multi-language scripts, scene timings, visual cues, voiceovers,
and optimized hashtags for short-form vertical videos (TikTok, Reels, Shorts).
"""

from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parent.parent.parent
BANG_CHUNG_DIR = ROOT_DIR / "assets-social" / "bang-chung"
TIKTOK_ASSETS = ROOT_DIR / "assets-social" / "tiktok"
PUBLIC_BLOG = ROOT_DIR / "public" / "blog"

# Voice mappings for macOS `say`
VOICE_MAP = {
    "vi": {"voice": "Linh", "rate": 185, "lang_name": "Tiếng Việt"},
    "en": {"voice": "Samantha", "rate": 180, "lang_name": "English"},
    "de": {"voice": "Anna", "rate": 175, "lang_name": "Deutsch"},
    "ja": {"voice": "Kyoko", "rate": 190, "lang_name": "日本語"},
    "fr": {"voice": "Thomas", "rate": 175, "lang_name": "Français"},
    "es": {"voice": "Mónica", "rate": 180, "lang_name": "Español"},
}

STORYBOARDS = {
    # ── STORY 1: APP SHOWCASE & REAL PROOF ──────────────────────────────────────
    "showcase": {
        "title": "Google Play Production Approved Showcase",
        "description": "Real proof of passing 14-day closed testing with 16 physical devices",
        "hashtags": {
            "vi": "#laptrinh #developer #android #googleplay #flutter #reactnative #indiehacker #te2sr #kiemthu",
            "en": "#androiddev #googleplay #closedtesting #flutter #reactnative #indiedev #mobileapp #te2sr #appdev",
            "de": "#appentwicklung #androiddev #googleplay #geschlossenertest #flutterdev #programmieren #te2sr",
            "ja": "#アプリ開発 #個人開発 #プログラミング #android開発 #googleplay #flutter #te2sr",
            "fr": "#developpeur #androiddev #googleplay #flutter #reactnative #tech #application #te2sr",
            "es": "#desarrollodesoftware #androiddev #googleplay #programacion #flutter #apps #te2sr",
        },
        "scenes": [
            {
                "id": "scene_1_hook",
                "image": str(BANG_CHUNG_DIR / "phone-playstore-live-tiktok-mockup.jpg"),
                "badge": {
                    "vi": "🚨 APP CHÍNH THỨC LIVE!",
                    "en": "🚨 APP OFFICIALLY LIVE!",
                    "de": "🚨 APP OFFIZIELL LIVE!",
                    "ja": "🚨 Google Play リリース成功！",
                    "fr": "🚨 APP OFFICIELLEMENT EN LIGNE!",
                    "es": "🚨 ¡APP OFICIALMENTE EN VIVO!",
                },
                "title": {
                    "vi": "VƯỢT 14 NGÀY CLOSED TESTING",
                    "en": "PASSED 14-DAY CLOSED TESTING",
                    "de": "14-TAGE-TEST BESTANDEN",
                    "ja": "14日間クローズドテスト突破",
                    "fr": "TEST DE 14 JOURS VALIDÉ",
                    "es": "PRUEBA DE 14 DÍAS SUPERADA",
                },
                "subtitle": {
                    "vi": "Google Play Store • Đã duyệt 100%",
                    "en": "Google Play Store • 100% Approved",
                    "de": "Google Play Store • 100% Genehmigt",
                    "ja": "Google Playストア • 100% 承認済み",
                    "fr": "Google Play Store • 100% Approuvé",
                    "es": "Google Play Store • 100% Aprobado",
                },
                "voiceover": {
                    "vi": "Đừng tin ai bảo 14 ngày closed testing của Google Play là nhiệm vụ bất khả thi!",
                    "en": "Don't believe anyone saying Google Play's 14-day closed testing is impossible to pass!",
                    "de": "Glauben Sie niemandem, der behauptet, der 14-Tage-Test von Google Play sei unmöglich!",
                    "ja": "Google Playの14日間クローズドテストは不可能だなんて信じないでください！",
                    "fr": "Ne croyez personne disant que le test fermé de 14 jours sur Google Play est impossible!",
                    "es": "¡No creas a nadie que diga que la prueba cerrada de 14 días de Google Play es imposible!",
                },
                "zoom_mode": "center",
            },
            {
                "id": "scene_2_console_proof",
                "image": str(BANG_CHUNG_DIR / "playconsole-production-approved-mockup.jpg"),
                "badge": {
                    "vi": "📊 KẾT QUẢ GOOGLE PLAY CONSOLE",
                    "en": "📊 GOOGLE PLAY CONSOLE PROOF",
                    "de": "📊 GOOGLE PLAY CONSOLE NACHWEIS",
                    "ja": "📊 Google Play Console の実績",
                    "fr": "📊 PREUVE GOOGLE PLAY CONSOLE",
                    "es": "📊 PRUEBA EN GOOGLE PLAY CONSOLE",
                },
                "title": {
                    "vi": "14/14 NGÀY • 16 THIẾT BỊ THẬT",
                    "en": "14/14 DAYS • 16 REAL DEVICES",
                    "de": "14/14 TAGE • 16 ECHTE GERÄTE",
                    "ja": "14/14 日間 • 実機16台稼働",
                    "fr": "14/14 JOURS • 16 APPAREILS RÉELS",
                    "es": "14/14 DÍAS • 16 DISPOSITIVOS REALES",
                },
                "subtitle": {
                    "vi": "0 Crash • Duyệt Production ngay lần đầu",
                    "en": "0 Crashes • Production access granted instantly",
                    "de": "0 Abstürze • Sofortige Produktionsfreigabe",
                    "ja": "クラッシュゼロ • 一発で本番リリース承認",
                    "fr": "0 Crash • Accès production accordé immédiatement",
                    "es": "0 Fallos • Acceso a producción concedido al primer intento",
                },
                "voiceover": {
                    "vi": "Đây là kết quả thực tế: 16 thiết bị vật lý thật test liên tục 14 ngày, tỷ lệ hoàn thành 100%, không dính một lỗi crash nào.",
                    "en": "Here is the real proof: 16 real physical devices tested continuously for 14 days, 100% completion rate, zero crashes.",
                    "de": "Hier ist das echte Ergebnis: 16 physische Geräte 14 Tage lang im Dauertest, 100 % Abschlussrate, null Abstürze.",
                    "ja": "これが実際の結果です。16台の実機で14日間連続テストし、完了率100%、クラッシュはゼロでした。",
                    "fr": "Voici le résultat réel: 16 appareils physiques testés pendant 14 jours, 100% de réussite et aucun crash.",
                    "es": "Este es el resultado real: 16 dispositivos físicos reales probados durante 14 días continuos, 100% de éxito, cero fallos.",
                },
                "zoom_mode": "pan_up",
            },
            {
                "id": "scene_3_comparison",
                "image": str(BANG_CHUNG_DIR / "duoc-cap-quyen-vuong.png"),
                "badge": {
                    "vi": "⚠️ CẢNH BÁO BẪY THUÊ BOT",
                    "en": "⚠️ WARNING: AVOID CHEAP BOTS",
                    "de": "⚠️ WARNUNG: KEINE BILLIG-BOTS",
                    "ja": "⚠️ 警告：安価なボットは禁止",
                    "fr": "⚠️ ATTENTION: ÉVITEZ LES BOTS",
                    "es": "⚠️ AVISO: EVITA BOTS BARATOS",
                },
                "title": {
                    "vi": "THIẾT BỊ THẬT VS BOT MÁY ẢO",
                    "en": "REAL DEVICES VS EMULATOR BOTS",
                    "de": "ECHTE GERÄTE VS BOT-EMULATOREN",
                    "ja": "実機検証 vs 仮想エミュレータ",
                    "fr": "VRAIS APPAREILS VS BOTS VIRTUELS",
                    "es": "DISPOSITIVOS REALES VS EMULADORES",
                },
                "subtitle": {
                    "vi": "Bot rẻ tiền bị Google ban • Máy thật an toàn 100%",
                    "en": "Cheap bots trigger bans • Real devices are 100% safe",
                    "de": "Billig-Bots führen zur Sperrung • Echte Geräte sind sicher",
                    "ja": "安易なボットは即BAN • 実機テストなら安心",
                    "fr": "Les faux bots sont bannis • Les vrais appareils sont sûrs",
                    "es": "Bots baratos causan cierre de cuenta • Dispositivos reales seguros",
                },
                "voiceover": {
                    "vi": "Thuê bot máy ảo giá rẻ sẽ bị Play Integrity quét cảm biến con quay hồi chuyển và khóa tài khoản. Muốn app lên store, bắt buộc phải dùng người thật máy thật!",
                    "en": "Cheap bot emulators get flagged instantly by Play Integrity sensor telemetry, risking permanent account bans. You need real humans and real devices!",
                    "de": "Billige Emulatoren werden von der Play Integrity-Prüfung erkannt und riskieren Kontosperrungen. Sie brauchen echte Menschen und echte Hardware!",
                    "ja": "安価な仮想ボットはPlay Integrityに検知され、アカウントBANのリスクがあります。本物のユーザーと本物の実機が必要です！",
                    "fr": "Les bots virtuels bon marché sont détectés par Play Integrity et risquent le bannissement. Il vous faut de vrais appareils avec de vrais testeurs!",
                    "es": "Los emuladores baratos son detectados por Play Integrity arriesgando el cierre de cuenta. ¡Necesitas personas y teléfonos reales!",
                },
                "zoom_mode": "center",
            },
            {
                "id": "scene_4_cta",
                "image": str(TIKTOK_ASSETS / "bia-video-1080x1920.png"),
                "badge": {
                    "vi": "🚀 GIẢI PHÁP TRỌN GÓI",
                    "en": "🚀 COMPLETE SOLUTION",
                    "de": "🚀 DIE KOMPLETTLÖSUNG",
                    "ja": "🚀 完全サポートソリューション",
                    "fr": "🚀 SOLUTION CLÉ EN MAIN",
                    "es": "🚀 SOLUCIÓN COMPLETA",
                },
                "title": {
                    "vi": "TE2SR.COM • AN TOÀN 100%",
                    "en": "TE2SR.COM • 100% GUARANTEED",
                    "de": "TE2SR.COM • 100% SICHER",
                    "ja": "TE2SR.COM • 100% 安心保証",
                    "fr": "TE2SR.COM • 100% GARANTI",
                    "es": "TE2SR.COM • 100% GARANTIZADO",
                },
                "subtitle": {
                    "vi": "12-20 Testers x 14 Days • Link trên Bio!",
                    "en": "12-20 Testers x 14 Days • Link in Bio!",
                    "de": "12-20 Tester x 14 Tage • Link in der Bio!",
                    "ja": "テスター12〜20名 x 14日間 • プロフィールから！",
                    "fr": "12-20 Testeurs x 14 Jours • Lien en Bio!",
                    "es": "12-20 Testers x 14 Días • ¡Enlace en Bio!",
                },
                "voiceover": {
                    "vi": "Đang kẹt vòng 14 ngày closed testing? Lưu video lại và ghé TE2SR chấm com tại bio để được hỗ trợ trọn gói nhé!",
                    "en": "Stuck in the 14-day closed testing loop? Save this video and visit TE2SR dot com in bio for guaranteed testing!",
                    "de": "Stecken Sie im 14-Tage-Test fest? Speichern Sie das Video und besuchen Sie TE2SR Punkt com im Bio-Link!",
                    "ja": "14日間のクローズドテストでお困りですか？この動画を保存してプロフィールのTE2SR.comをチェックしてください！",
                    "fr": "Bloqué dans les 14 jours de test? Enregistrez la vidéo et rendez-vous sur TE2SR point com dans la bio!",
                    "es": "¿Atascado en la prueba de 14 días? Guarda este video y visita TE2SR punto com en el enlace de la bio.",
                },
                "zoom_mode": "center",
            },
        ],
    },
    
    # ── STORY 2: THE 14-DAY CLOCK TRAP ──────────────────────────────────────────
    "clock_trap": {
        "title": "The 14-Day Google Play Testing Trap",
        "description": "Why 90% of indie devs get their 14-day timer reset",
        "hashtags": {
            "vi": "#googleplay #androidtips #laptrinhvien #kiemthuphanmem #te2sr #appdevelopment",
            "en": "#androiddev #googleplaypolicy #closedtesting #indiedev #mobiledev #te2sr",
            "de": "#androidtipps #appentwickler #googleplay #programmieren #te2sr",
            "ja": "#アプリ審査 #個人開発 #googleplay規約 #エンジニア #te2sr",
            "fr": "#astucedev #androidfrance #googleplay #programmation #te2sr",
            "es": "#consejosdev #androidhacks #googleplay #desarrolloapp #te2sr",
        },
        "scenes": [
            {
                "id": "trap_1_hook",
                "image": str(PUBLIC_BLOG / "01-playconsole-du-3-dieu-kien.jpg"),
                "badge": {
                    "vi": "⚠️ BẪY ĐỒNG HỒ 14 NGÀY",
                    "en": "⚠️ THE 14-DAY CLOCK TRAP",
                    "de": "⚠️ DIE 14-TAGE-FALLE",
                    "ja": "⚠️ 14日間の落とし穴",
                    "fr": "⚠️ LE PIÈGE DES 14 JOURS",
                    "es": "⚠️ LA TRAMPA DE LOS 14 DÍAS",
                },
                "title": {
                    "vi": "90% DEV BỊ RESET ĐỒNG HỒ!",
                    "en": "90% DEVS GET TIMER RESET!",
                    "de": "90% HABEN TIMER-RESET!",
                    "ja": "90%の開発者がリセットされる理由",
                    "fr": "90% DES DEVS VOIENT LE TIMER RESET!",
                    "es": "¡EL 90% SUFRE UN REINICIO!",
                },
                "subtitle": {
                    "vi": "Đồng hồ không chạy khi vừa tải app",
                    "en": "Timer doesn't start on app upload",
                    "de": "Timer startet nicht beim Upload",
                    "ja": "アップロード日からはカウントされません",
                    "fr": "Le décompte ne démarre pas à l'envoi",
                    "es": "El temporizador no inicia al subir el app",
                },
                "voiceover": {
                    "vi": "Bạn vừa upload bản test lên Closed Testing và đếm đủ 14 ngày? Dừng lại ngay, 90% anh em dev dính bẫy này!",
                    "en": "Did you just upload a build to closed testing and count 14 days? Stop right now, 90% of devs fall into this trap!",
                    "de": "Haben Sie gerade einen Build hochgeladen und 14 Tage gezählt? Stopp, 90 % aller Entwickler tappen in diese Falle!",
                    "ja": "アプリをクローズドテストにアップロードして14日を数えていませんか？90%の開発者がこの罠にはまっています！",
                    "fr": "Vous venez d'uploader votre build et vous comptez 14 jours? Arrêtez tout, 90% des développeurs tombent dans ce piège!",
                    "es": "¿Acabas de subir tu versión de prueba y cuentas 14 días? ¡Espera! El 90% de los desarrolladores cae en esta trampa.",
                },
                "zoom_mode": "center",
            },
            {
                "id": "trap_2_rule",
                "image": str(BANG_CHUNG_DIR / "du-3-dieu-kien-vuong.png"),
                "badge": {
                    "vi": "⏱️ QUY TẮC GOOGLE PLAY",
                    "en": "⏱️ GOOGLE PLAY RULES",
                    "de": "⏱️ DIE REGEL VON GOOGLE",
                    "ja": "⏱️ Google Playのルール",
                    "fr": "⏱️ RÈGLE GOOGLE PLAY",
                    "es": "⏱️ REGLA DE GOOGLE PLAY",
                },
                "title": {
                    "vi": "ĐỒNG HỒ CHỈ CHẠY KHI ĐỦ 12 MÁY",
                    "en": "TIMER STARTS ONLY AT 12 TESTERS",
                    "de": "TIMER STARTET ERST BEI 12 TESTERN",
                    "ja": "12人揃って初めてタイマー開始",
                    "fr": "DÉCOMPTE DÈS 12 TESTEURS ACTIFS",
                    "es": "EL TIEMPO CORRE CON 12 TESTERS",
                },
                "subtitle": {
                    "vi": "Tụt 1 máy là reset hoặc đóng băng đồng hồ",
                    "en": "Losing 1 tester freezes or resets the timer",
                    "de": "Fehlt 1 Tester, stoppt die Zählung",
                    "ja": "1人でも脱落するとタイマーが停止・リセット",
                    "fr": "Un testeur de moins et le timer gèle",
                    "es": "Si 1 persona desinstala, el reloj se congela",
                },
                "voiceover": {
                    "vi": "Đồng hồ chỉ bắt đầu khi tester thứ 12 tham gia. Nếu đến ngày 13 mà có 1 người gỡ app, Google sẽ đóng băng đồng hồ ngay lập tức.",
                    "en": "The clock only starts when the 12th tester joins. If anyone uninstalls on day 13, Google freezes the counter immediately.",
                    "de": "Die Zählung beginnt erst, wenn der 12. Tester beitritt. Wenn an Tag 13 jemand deinstalliert, friert Google den Zähler ein.",
                    "ja": "タイマーは12人目のテスターが参加して初めて進みます。13日目に1人でもアンインストールすると即座に停止します。",
                    "fr": "Le chronomètre démarre seulement au 12ème testeur. Si l'un d'eux désinstalle au 13ème jour, Google gèle tout.",
                    "es": "El reloj solo empieza cuando se une el tester 12. Si alguien desinstala el día 13, Google congelará el conteo de inmediato.",
                },
                "zoom_mode": "pan_up",
            },
            {
                "id": "trap_3_solution",
                "image": str(BANG_CHUNG_DIR / "phone-playstore-live-tiktok-mockup.jpg"),
                "badge": {
                    "vi": "🛡️ GIẢI PHÁP AN TOÀN",
                    "en": "🛡️ SAFE BACKUP POOL",
                    "de": "🛡️ SICHERER TESTER-POOL",
                    "ja": "🛡️ 確実な安全対策",
                    "fr": "🛡️ PROTECTION TOTALE",
                    "es": "🛡️ RESPALDO SEGURO",
                },
                "title": {
                    "vi": "CHUẨN BỊ 16 - 20 MÁY DỰ PHÒNG",
                    "en": "USE 16 - 20 BACKUP DEVICES",
                    "de": "16 - 20 GERÄTE ALS RESERVE",
                    "ja": "16〜20台の予備端末を常備",
                    "fr": "16 À 20 APPAREILS EN RÉSERVE",
                    "es": "USA DE 16 A 20 DISPOSITIVOS",
                },
                "subtitle": {
                    "vi": "Duyệt 100% tại TE2SR.com • Check Bio",
                    "en": "100% Pass Rate at TE2SR.com • Check Bio",
                    "de": "100% Erfolgsrate bei TE2SR.com • Link in Bio",
                    "ja": "合格率100%の TE2SR.com • プロフをチェック",
                    "fr": "100% de réussite sur TE2SR.com • Voir la Bio",
                    "es": "100% de éxito en TE2SR.com • Ver enlace en Bio",
                },
                "voiceover": {
                    "vi": "Luôn chuẩn bị từ 16 đến 20 máy thật để làm quỹ dự phòng. Cần vượt 14 ngày an toàn 100%, ghé TE2SR tại bio nhé anh em!",
                    "en": "Always prepare 16 to 20 real devices as a safety pool. Visit TE2SR dot com in bio to pass closed testing hassle-free!",
                    "de": "Halten Sie immer 16 bis 20 Geräte als Puffer bereit. Für 100% Bestehen besuchen Sie TE2SR im Bio-Link!",
                    "ja": "常に16〜20台の実機を予備として確保しましょう。確実に合格したい方はバイオのTE2SR.comへ！",
                    "fr": "Prévoyez toujours 16 à 20 appareils réels en sécurité. Pour réussir à coup sûr, visitez TE2SR dans la bio!",
                    "es": "Mantén siempre de 16 a 20 dispositivos como respaldo. Para pasar la prueba sin riesgos, ¡visita TE2SR en bio!",
                },
                "zoom_mode": "center",
            },
        ],
    },
}

def get_storyboard(story_key="showcase"):
    return STORYBOARDS.get(story_key, STORYBOARDS["showcase"])

def get_available_languages():
    return list(VOICE_MAP.keys())
