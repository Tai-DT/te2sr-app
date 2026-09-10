#!/usr/bin/env python3
"""
TE2SR SEO Keyword Harvester & Analyzer
=======================================
Hệ thống thu thập và phân tích từ khoá tự động:
- Khai thác Google Autocomplete (Alphabet Soup & Semantic modifiers)
- Phân loại Search Intent (Transactional, Commercial, Informational)
- Phân cụm chủ đề (Topic Clustering) theo dịch vụ của TE2SR
- Đề xuất trang đích (Target Page Mapping) & ý tưởng bài viết Blog
"""

import json
import os
import sys
import time
import urllib.parse
import urllib.request
from collections import defaultdict
from typing import Dict, List, Set

# Danh sách từ khoá hạt nhân (Seed Keywords) chiến lược cho TE2SR
DEFAULT_SEEDS = [
    # Nhóm 1: Google Play Closed Testing (Core Offering)
    {"seed": "closed testing google play", "lang": "vi", "gl": "vn", "category": "Closed Testing"},
    {"seed": "google play 12 tester", "lang": "vi", "gl": "vn", "category": "Closed Testing"},
    {"seed": "google play 20 tester 14 days", "lang": "en", "gl": "us", "category": "Closed Testing"},
    {"seed": "thuê tester google play", "lang": "vi", "gl": "vn", "category": "Closed Testing"},
    {"seed": "kiểm thử app 14 ngày", "lang": "vi", "gl": "vn", "category": "Closed Testing"},
    
    # Nhóm 2: Đăng tải Store & Phê duyệt ứng dụng
    {"seed": "đăng app lên google play", "lang": "vi", "gl": "vn", "category": "Store Publishing"},
    {"seed": "đăng app lên app store", "lang": "vi", "gl": "vn", "category": "Store Publishing"},
    {"seed": "dịch vụ publish app", "lang": "vi", "gl": "vn", "category": "Store Publishing"},
    {"seed": "app store review guidelines rejection", "lang": "en", "gl": "us", "category": "Store Publishing"},
    
    # Nhóm 3: Khắc phục lỗi và từ chối duyệt
    {"seed": "app bị từ chối google play", "lang": "vi", "gl": "vn", "category": "Rejection & Policy"},
    {"seed": "app bị reject app store", "lang": "vi", "gl": "vn", "category": "Rejection & Policy"},
    {"seed": "google play 14 days testing rejected", "lang": "en", "gl": "us", "category": "Rejection & Policy"},
    
    # Nhóm 4: ASO & Đánh giá 5 sao
    {"seed": "aso app store google play", "lang": "vi", "gl": "vn", "category": "ASO & Reviews"},
    {"seed": "tăng đánh giá 5 sao app", "lang": "vi", "gl": "vn", "category": "ASO & Reviews"},
    {"seed": "app store screenshot size", "lang": "en", "gl": "us", "category": "ASO & Reviews"},
]

# Modifiers để mở rộng nhánh từ khoá (Alphabet Soup + Intention prefixes)
VN_MODIFIERS = [
    "", "a", "b", "c", "d", "g", "h", "k", "l", "m", "n", "p", "q", "r", "s", "t", "v",
    "là gì", "cách", "hướng dẫn", "giá", "dịch vụ", "thuê", "uy tín", "ở đâu", "mới nhất",
    "bị từ chối", "không duyệt", "chi phí", "kinh nghiệm"
]

EN_MODIFIERS = [
    "", "a", "b", "c", "d", "e", "f", "g", "h", "i", "k", "l", "m", "n", "p", "r", "s", "t", "v", "w",
    "how to", "service", "cost", "requirements", "checklist", "rejected", "pass", "best", "fast", "guide"
]

HEADERS = {
    "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36"
}


def fetch_google_suggest(query: str, lang: str = "vi", gl: str = "vn") -> List[str]:
    """Truy vấn Google Autocomplete Suggestion API"""
    encoded = urllib.parse.quote(query.strip())
    url = f"https://suggestqueries.google.com/complete/search?client=chrome&hl={lang}&gl={gl}&q={encoded}"
    try:
        req = urllib.request.Request(url, headers=HEADERS)
        with urllib.request.urlopen(req, timeout=5) as response:
            data = json.loads(response.read().decode("utf-8", errors="ignore"))
            if isinstance(data, list) and len(data) > 1:
                return [s for s in data[1] if isinstance(s, str)]
    except Exception as e:
        # Im lặng vượt qua lỗi timeout/network ngẫu nhiên
        pass
    return []


def classify_intent(kw: str) -> str:
    """Xác định ý định tìm kiếm (Search Intent)"""
    kw_lower = kw.lower()
    
    # Transactional (Có ý định mua hoặc thuê dịch vụ ngay)
    transactional_cues = [
        "mua", "thuê", "giá", "dịch vụ", "bảng giá", "chi phí", "bao nhiêu", "đơn vị", 
        "buy", "hire", "pricing", "cost", "service", "agency", "provider", "package"
    ]
    if any(cue in kw_lower for cue in transactional_cues):
        return "Transactional (Thương mại - Chuyển đổi cao)"
    
    # Commercial Investigation (Đang so sánh, tìm giải pháp tối ưu)
    commercial_cues = [
        "tốt nhất", "uy tín", "so sánh", "đánh giá", "review", "chuyên nghiệp", "top",
        "best", "top", "review", "vs", "comparison", "alternative", "reputable"
    ]
    if any(cue in kw_lower for cue in commercial_cues):
        return "Commercial (Nghiên cứu cân nhắc)"
    
    # Informational (Tìm hiểu kiến thức, cách khắc phục)
    return "Informational (Thông tin - Giải đáp thắc mắc)"


def suggest_target_mapping(kw: str, category: str, intent: str) -> str:
    """Gợi ý ánh xạ URL trang đích hoặc bài viết tối ưu nhất trên TE2SR"""
    kw_lower = kw.lower()
    
    if "closed testing" in kw_lower or "tester" in kw_lower or "kiểm thử" in kw_lower:
        if "Transactional" in intent or "thuê" in kw_lower or "dịch vụ" in kw_lower or "service" in kw_lower:
            return "Trang Dịch Vụ: https://te2sr.com/services/testing (Landing Page Chốt Đơn)"
        else:
            return "Blog Kiến Thức: /blog/google-play-12-tester-14-ngay hoặc /blog/how-to-pass-google-play-14-days-closed-testing"
            
    if "đăng app" in kw_lower or "publish" in kw_lower or "app store" in kw_lower:
        if "Transactional" in intent:
            return "Trang Dịch Vụ: https://te2sr.com/services/publishing"
        else:
            return "Blog Hướng Dẫn: /blog/chuan-bi-ho-so-dua-app-len-app-store"
            
    if "từ chối" in kw_lower or "reject" in kw_lower or "policy" in kw_lower:
        return "Blog Chuyên Sâu: /blog/app-rejected-what-to-do hoặc /blog/vi-sao-app-bi-tu-choi-duyet"
        
    if "aso" in kw_lower or "5 sao" in kw_lower or "đánh giá" in kw_lower or "review" in kw_lower:
        return "Trang Dịch Vụ / Blog: https://te2sr.com/services/promotion hoặc /blog/aso-co-ban-dat-ten-va-mo-ta-app"
        
    return "Trang Chủ: https://te2sr.com"


def run_mining():
    print("🚀 Bắt đầu quá trình thu thập & khai phá từ khoá cho TE2SR...")
    discovered_keywords: Dict[str, Dict] = {}
    
    for item in DEFAULT_SEEDS:
        seed = item["seed"]
        lang = item["lang"]
        gl = item["gl"]
        cat = item["category"]
        modifiers = VN_MODIFIERS if lang == "vi" else EN_MODIFIERS
        
        print(f"🔍 Đang quét seed: '{seed}' ({lang.upper()})...")
        
        # 1. Quét từ khoá gốc
        base_results = fetch_google_suggest(seed, lang=lang, gl=gl)
        for r in base_results:
            clean = r.strip()
            if clean and clean not in discovered_keywords:
                discovered_keywords[clean] = {
                    "keyword": clean,
                    "seed": seed,
                    "category": cat,
                    "lang": lang,
                    "intent": classify_intent(clean),
                }
        
        # 2. Quét mở rộng theo modifiers (Alphabet Soup)
        for mod in modifiers:
            query = f"{seed} {mod}".strip() if mod else seed
            results = fetch_google_suggest(query, lang=lang, gl=gl)
            for r in results:
                clean = r.strip()
                if clean and clean not in discovered_keywords:
                    discovered_keywords[clean] = {
                        "keyword": clean,
                        "seed": seed,
                        "category": cat,
                        "lang": lang,
                        "intent": classify_intent(clean),
                    }
            time.sleep(0.05)  # Tránh rate limit nhẹ nhàng
    
    total_found = len(discovered_keywords)
    print(f"✅ Đã thu thập thành công {total_found} từ khoá duy nhất từ người dùng thực tế!")
    
    # Phân nhóm theo Category và Intent
    by_category = defaultdict(list)
    by_intent = defaultdict(list)
    
    for kw, meta in discovered_keywords.items():
        meta["target_url"] = suggest_target_mapping(kw, meta["category"], meta["intent"])
        by_category[meta["category"]].append(meta)
        by_intent[meta["intent"]].append(meta)
        
    # Tạo thư mục output
    output_dir = os.path.join(os.path.dirname(__file__), "output")
    os.makedirs(output_dir, exist_ok=True)
    
    json_path = os.path.join(output_dir, "keywords_data.json")
    with open(json_path, "w", encoding="utf-8") as f:
        json.dump(list(discovered_keywords.values()), f, ensure_ascii=False, indent=2)
    print(f"📁 Đã lưu dữ liệu JSON thô tại: {json_path}")
    
    # Tạo báo cáo Markdown chiến lược
    report_path = os.path.join(output_dir, "keyword_strategy_report.md")
    with open(report_path, "w", encoding="utf-8") as f:
        f.write("# BÁO CÁO CHIẾN LƯỢC TỪ KHOÁ & SEO ROADMAP CHO TE2SR\n\n")
        f.write(f"- **Thời gian phân tích:** {time.strftime('%Y-%m-%d %H:%M:%S')}\n")
        f.write(f"- **Tổng số từ khoá thu thập được:** {total_found} từ khoá thực tế\n")
        f.write("- **Nguồn thu thập:** Google Realtime Search Autocomplete Intelligence (Kỹ thuật Alphabet Soup VN & Global)\n\n")
        
        f.write("## 1. PHÂN BỔ Ý ĐỊNH TÌM KIẾM (SEARCH INTENT)\n\n")
        for intent_name, kw_list in sorted(by_intent.items(), key=lambda x: len(x[1]), reverse=True):
            f.write(f"- **{intent_name}:** {len(kw_list)} từ khoá ({len(kw_list)*100//total_found}%)\n")
        f.write("\n---\n\n")
        
        f.write("## 2. NHÓM TỪ KHOÁ THƯƠNG MẠI CHUYỂN ĐỔI CAO (TRANSACTIONAL - ƯU TIÊN SỐ 1)\n")
        f.write("> Đây là nhóm người dùng sẵn sàng chi tiền đặt dịch vụ ngay (thuê tester, đăng tải app, dịch vụ ASO). Cần tập trung tối ưu Landing Page và CTA.\n\n")
        f.write("| Từ khoá | Danh mục | Trang đích tối ưu (Target Mapping) |\n")
        f.write("|---------|----------|-----------------------------------|\n")
        trans_keywords = by_intent.get("Transactional (Thương mại - Chuyển đổi cao)", [])
        for item in trans_keywords[:30]:
            f.write(f"| `{item['keyword']}` | {item['category']} | {item['target_url']} |\n")
        f.write("\n---\n\n")
        
        f.write("## 3. CÁC CỤM CHỦ ĐỀ CHI TIẾT (TOPIC CLUSTERS CHO CONTENT & BLOG)\n\n")
        for cat_name, kw_list in by_category.items():
            f.write(f"### Cụm chủ đề: {cat_name} ({len(kw_list)} từ khoá)\n\n")
            f.write("| STT | Từ khoá tìm kiếm | Ý định tìm kiếm | Gợi ý xử lý nội dung |\n")
            f.write("|-----|------------------|-----------------|---------------------|\n")
            for idx, item in enumerate(kw_list[:15], 1):
                f.write(f"| {idx} | **{item['keyword']}** | {item['intent'].split(' ')[0]} | {item['target_url']} |\n")
            f.write("\n")
            
        f.write("---\n\n")
        f.write("## 4. KẾ HOẠCH HÀNH ĐỘNG SEO THỰC THI (ACTION PLAN)\n\n")
        f.write("1. **On-Page Optimization:** Chèn bộ từ khoá Transactional vào các thẻ Title, H1, H2 của `/services/testing` và `/services/publishing`.\n")
        f.write("2. **Content Production:** Viết các bài blog giải đáp các câu hỏi Informational (Ví dụ: 'tại sao google play từ chối 14 ngày', 'hướng dẫn vượt closed testing').\n")
        f.write("3. **Internal Linking:** Trỏ link từ các bài viết blog về trang thanh toán / đặt đơn `/services/testing`.\n")
        f.write("4. **AI/GEO Optimization:** Cung cấp thông tin trực diện cho LLM thông qua `llms.txt` và Schema JSON-LD.\n")

    print(f"📊 Đã tạo báo cáo chiến lược SEO hoàn chỉnh tại: {report_path}")


if __name__ == "__main__":
    run_mining()
