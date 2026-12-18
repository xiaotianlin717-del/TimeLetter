"""Run against npm run start on localhost; optional Python Playwright 1.62.0."""
import os
from datetime import datetime
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

URL = os.environ.get("TIMELETTER_TEST_URL", "http://127.0.0.1:3456")
KEY = "timeletter.local-drafts.v1"
screens = Path(__file__).resolve().parents[1] / "docs" / "screenshots"
screens.mkdir(parents=True, exist_ok=True)

def passed(name):
    print("PASS", name, flush=True)

with sync_playwright() as p:
    executable = os.environ.get("CHROMIUM_EXECUTABLE")
    browser = p.chromium.launch(executable_path=executable or None,
                                args=["--no-sandbox", "--disable-dev-shm-usage"] if executable else [])
    context = browser.new_context(viewport={"width":1440,"height":1000}, timezone_id="Asia/Shanghai")
    page = context.new_page()
    errors, external = [], []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("request", lambda r: external.append(r.url) if r.url.startswith(("https://","http://")) and not r.url.startswith(URL+"/") else None)
    response = page.goto(URL+"/")
    assert response and response.status == 200
    expect(page.locator("h1")).to_contain_text("未来的自己")
    page.screenshot(path=str(screens/"home.png"), full_page=True, animations="disabled")
    passed("homepage HTTP 200 and screenshot")
    headers = response.headers
    assert headers.get("x-content-type-options") == "nosniff"
    assert headers.get("x-frame-options") == "DENY"
    assert headers.get("referrer-policy") == "no-referrer"
    assert "frame-ancestors 'none'" in headers.get("content-security-policy", "")
    assert "camera=()" in headers.get("permissions-policy", "")
    assert "x-powered-by" not in headers
    passed("security response headers")
    page.get_by_role("button", name="写下第一封信").click()
    page.get_by_role("button", name="保存本地草稿").click()
    expect(page.get_by_role("dialog").get_by_role("alert")).to_contain_text("标题")
    passed("required input validation")
    page.locator("#letter-title").fill("合成测试信件")
    page.locator("#sender-name").fill("测试者")
    page.locator("#letter-body").fill("这是一段专用于功能验收的虚构文字。")
    page.get_by_role("button", name="一年后", exact=True).click()
    expect(page.get_by_role("dialog").get_by_role("status")).to_contain_text("已保存在这台设备")
    passed("autosave and calendar shortcut")
    page.get_by_role("button", name="保存本地草稿").click()
    expect(page.get_by_role("dialog").get_by_role("status")).to_contain_text("草稿已保存在这台设备")
    page.screenshot(path=str(screens/"composer.png"), animations="disabled")
    passed("manual save and screenshot")
    page.locator("#letter-body").fill("快速关闭测试：合成文字")
    page.get_by_role("button",name="关闭写信窗口").click()
    page.reload()
    page.locator(".draft-open").filter(has_text="合成测试信件").click()
    expect(page.locator("#letter-body")).to_have_value("快速关闭测试：合成文字")
    passed("close flush, reload and recovery")
    page.locator("#letter-title").fill("<img src=x onerror=alert(1)>")
    page.get_by_role("button",name="关闭写信窗口").click()
    expect(page.locator(".draft-info strong")).to_have_text("<img src=x onerror=alert(1)>")
    assert page.locator(".draft-info img").count() == 0
    passed("markup rendered as text")
    page.get_by_role("button",name="删除草稿：<img src=x onerror=alert(1)>").click()
    page.reload()
    expect(page.get_by_text("还没有落笔的信。")).to_be_visible()
    passed("delete persists")
    # Store more than four synthetic drafts and ensure every item is accessible.
    page.evaluate("""key => localStorage.setItem(key, JSON.stringify(Array.from({length:6}, (_,i)=>({
        id:String(i), title:'合成记录'+i, senderName:'', recipientName:'', body:'合成测试',
        unlockAt:'2030-01-01', updatedAt:'2026-12-18T00:00:00Z'
    }))))""", KEY)
    page.reload()
    expect(page.locator(".draft-row")).to_have_count(6)
    passed("all six drafts accessible")
    # Corrupt store must be retained rather than silently replaced.
    page.evaluate("(key) => localStorage.setItem(key, '{broken')", KEY)
    page.reload()
    page.get_by_role("button", name="写下第一封信").click()
    page.locator("#letter-title").fill("合成异常测试")
    page.locator("#letter-body").fill("合成数据")
    page.get_by_role("button",name="保存本地草稿").click()
    expect(page.get_by_role("dialog").get_by_role("status")).to_contain_text("保存失败")
    assert page.evaluate("(key)=>localStorage.getItem(key)",KEY) == "{broken"
    passed("corrupt storage protected")
    page.evaluate("(key)=>localStorage.removeItem(key)",KEY)
    page.get_by_role("button",name="关闭写信窗口").click()
    page.evaluate("(key)=>localStorage.removeItem(key)",KEY)
    page.reload()
    expect(page.get_by_text("还没有落笔的信。")).to_be_visible()
    for width in [360,390,768,1440]:
        page.set_viewport_size({"width":width,"height":844 if width<768 else 1000})
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), f"horizontal overflow {width}"
        if width==390:
            page.screenshot(path=str(screens/"mobile.png"), full_page=True, animations="disabled")
    passed("responsive 360/390/768/1440 and mobile screenshot")
    page.clock.install(time=datetime.fromisoformat("2026-12-18T00:30:00+08:00"))
    page.get_by_role("button",name="写下第一封信").click()
    expect(page.locator("#unlock-date")).to_have_attribute("min","2026-12-19")
    expect(page.locator("#unlock-date")).to_have_value("2027-12-18")
    passed("UTC+8 midnight date boundary")
    assert not errors, errors
    assert not external, external
    passed("no page exceptions or external HTTP requests")
    assert context.request.get(URL+"/missing-route").status == 404
    passed("unknown route returns 404")
    browser.close()
