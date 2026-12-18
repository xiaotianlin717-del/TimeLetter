"use client";

import { useEffect, useRef, useState } from "react";
import {
  addCalendarDays,
  addCalendarMonths,
  addCalendarYears,
  isLetterReady,
  parseLocalDate,
  toLocalDateString,
  validateLetter,
  type LetterDraft,
} from "@/lib/letter-rules";

import { parseStoredDrafts, upsertDraft, removeDraft } from "@/lib/local-drafts";

const STORAGE_KEY = "timeletter.local-drafts.v1";

const themes = [
  { name: "经典书信", label: "CLASSIC LETTER", className: "theme-classic", mark: "01" },
  { name: "月光来信", label: "MOONLIGHT", className: "theme-moonlight", mark: "02" },
  { name: "春日记忆", label: "SPRING MEMORY", className: "theme-spring", mark: "03" },
  { name: "玫瑰约定", label: "ROSE PROMISE", className: "theme-rose", mark: "04" },
  { name: "旧时光", label: "VINTAGE TIME", className: "theme-vintage", mark: "05" },
  { name: "极简未来", label: "MINIMAL FUTURE", className: "theme-future", mark: "06" },
];

const prompts = [
  { title: "写给一年后的自己", cue: "一年以后，希望你已经……", days: 365 },
  { title: "写给毕业后的自己", cue: "离开校园的那一天，想对你说……", days: 180 },
  { title: "写给十年后的自己", cue: "如果十年后的你读到这封信……", days: 3650 },
  { title: "写给未来的我们", cue: "希望未来的我们，还记得……", days: 365 },
  { title: "写给下一个生日的自己", cue: "新的一岁，想认真许下……", days: 365 },
  { title: "自由写信", cue: "此刻最想记住的一件事是……", days: 30 },
];

const faqs = [
  {
    question: "现在写下的内容会被上传吗？",
    answer: "不会。当前版本是本地交互演示，草稿仅保存在这台设备的浏览器中。它没有账号、云端备份或真正的服务器时间锁，请勿在演示中填写真实隐私。",
  },
  {
    question: "换一台设备还能看到草稿吗？",
    answer: "暂时不能。本地草稿不会同步到其他设备，清除浏览器数据也会一并清除草稿。云端账号与跨设备同步需要后续接入认证和数据库。",
  },
  {
    question: "到了开启日期，系统会自动寄信吗？",
    answer: "当前版本没有后台调度器或邮件服务。只有接入并验证服务端身份、数据库时间锁、持久化任务队列和邮件供应商后，才能提供可靠的到期提醒。",
  },
  {
    question: "正式上线前还需要做什么？",
    answer: "至少需要配置认证、数据库与行级权限、私有文件存储、邮件与长期运行的 Worker，完成安全和恢复测试，并补充真实运营主体、隐私政策及适用的合规信息。",
  },
];

function readLocalDrafts(): LetterDraft[] {
  return parseStoredDrafts(window.localStorage.getItem(STORAGE_KEY));
}

function formatDate(value: string) {
  const date = /^\d{4}-\d{2}-\d{2}$/.test(value) ? parseLocalDate(value) : new Date(value);
  if (!date || Number.isNaN(date.getTime())) return "尚未设置";
  return new Intl.DateTimeFormat("zh-CN", {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(date);
}

function SealMark() {
  return (
    <span className="brand-mark" aria-hidden="true">
      <svg viewBox="0 0 42 42" fill="none">
        <path d="M21 5v32M5 21h32M9.7 9.7l22.6 22.6m0-22.6L9.7 32.3" />
        <circle cx="21" cy="21" r="13.2" />
        <circle cx="21" cy="21" r="3.1" />
      </svg>
    </span>
  );
}

export default function TimeLetterHome() {
  const [drafts, setDrafts] = useState<LetterDraft[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [storageMessage, setStorageMessage] = useState("");
  const [writing, setWriting] = useState(false);
  const [letter, setLetter] = useState<LetterDraft | null>(null);
  const [saveMessage, setSaveMessage] = useState("");
  const [fieldErrors, setFieldErrors] = useState<string[]>([]);
  const storageTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastSavedContent = useRef("");

  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        setDrafts(readLocalDrafts());
      } catch {
        setStorageMessage("无法读取本地草稿。请先导出重要内容，再清理浏览器中的演示数据。");
      }
      setHydrated(true);
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!hydrated || !writing || !letter) return;
    if (!letter.title.trim() && !letter.body.trim()) return;
    const content = JSON.stringify({
      id: letter.id,
      title: letter.title,
      senderName: letter.senderName,
      recipientName: letter.recipientName,
      body: letter.body,
      unlockAt: letter.unlockAt,
    });
    if (content === lastSavedContent.current) return;

    if (storageTimer.current) clearTimeout(storageTimer.current);
    setSaveMessage("正在保存到这台设备…");
    storageTimer.current = setTimeout(() => {
      const updated = { ...letter, updatedAt: new Date().toISOString() };
      try {
        const nextDrafts = upsertDraft(readLocalDrafts(), updated);
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextDrafts));
        lastSavedContent.current = content;
        setDrafts(nextDrafts);
        setSaveMessage("已保存在这台设备");
      } catch {
        setSaveMessage("保存失败：请检查浏览器存储空间与草稿数据格式");
      }
    }, 650);

    const flushOnPageHide = () => {
      if (content === lastSavedContent.current) return;
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(
          upsertDraft(readLocalDrafts(), { ...letter, updatedAt: new Date().toISOString() })
        ));
      } catch {
        // Preserve the original store if reading or writing fails.
      }
    };
    window.addEventListener("pagehide", flushOnPageHide);
    return () => {
      if (storageTimer.current) clearTimeout(storageTimer.current);
      window.removeEventListener("pagehide", flushOnPageHide);
    };
  }, [hydrated, letter, writing]);

  function startWriting(prompt?: (typeof prompts)[number]) {
    setLetter({
      id: crypto.randomUUID(),
      title: prompt?.title ?? "",
      senderName: "",
      recipientName: "未来的自己",
      body: prompt ? `${prompt.cue}\n\n` : "",
      unlockAt: toLocalDateString(
        !prompt || prompt.days === 365 ? addCalendarYears(new Date(), 1)
          : prompt.days === 3650 ? addCalendarYears(new Date(), 10)
          : addCalendarDays(new Date(), prompt.days)
      ),
      updatedAt: new Date().toISOString(),
    });
    setSaveMessage("");
    setFieldErrors([]);
    setWriting(true);
  }

  function resumeDraft(draft: LetterDraft) {
    setLetter({ ...draft });
    setSaveMessage("已载入本地草稿");
    setFieldErrors([]);
    setWriting(true);
    document.getElementById("write")?.scrollIntoView({ behavior: "smooth" });
  }

  function updateLetter<K extends keyof LetterDraft>(key: K, value: LetterDraft[K]) {
    setLetter((current) => (current ? { ...current, [key]: value } : current));
  }

  function saveDraft() {
    if (!letter) return;
    const errors = validateLetter(letter);
    if (errors.length > 0) {
      setFieldErrors(errors);
      setSaveMessage("");
      return;
    }
    const updated = { ...letter, updatedAt: new Date().toISOString() };
    try {
      const nextDrafts = upsertDraft(readLocalDrafts(), updated);
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextDrafts));
      lastSavedContent.current = JSON.stringify({
        id: letter.id,
        title: letter.title,
        senderName: letter.senderName,
        recipientName: letter.recipientName,
        body: letter.body,
        unlockAt: letter.unlockAt,
      });
      setDrafts(nextDrafts);
      setLetter(updated);
      setFieldErrors([]);
      setSaveMessage("草稿已保存在这台设备");
    } catch {
      setSaveMessage("保存失败：请检查浏览器存储空间与草稿数据格式");
    }
  }

  function deleteDraft(id: string) {
    try {
      const nextDrafts = removeDraft(readLocalDrafts(), id);
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextDrafts));
      setDrafts(nextDrafts);
    } catch {
      setStorageMessage("删除未能保存，请检查浏览器存储设置。");
    }
  }

  function selectTime(days: number, unit: "days" | "months" | "years") {
    if (!letter) return;
    const now = new Date();
    const date =
      unit === "years"
        ? addCalendarYears(now, days)
        : unit === "months"
          ? addCalendarMonths(now, days)
          : addCalendarDays(now, days);
    updateLetter("unlockAt", toLocalDateString(date));
  }

  function closeComposer() {
    // The close action must not discard changes still waiting for the debounce.
    if (letter && (letter.title.trim() || letter.body.trim())) {
      try {
        const updated = { ...letter, updatedAt: new Date().toISOString() };
        const nextDrafts = upsertDraft(readLocalDrafts(), updated);
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextDrafts));
        setDrafts(nextDrafts);
      } catch {
        setSaveMessage("保存失败：请复制当前内容并检查浏览器存储设置。");
        return;
      }
    }
    if (storageTimer.current) clearTimeout(storageTimer.current);
    setWriting(false);
    setFieldErrors([]);
    setLetter(null);
  }

  return (
    <main>
      <div className="announcement">
        <span className="announcement-dot" />
        一个关于时间与记忆的本地体验
        <a href="#how-it-works">了解它如何工作 <span aria-hidden="true">↗</span></a>
      </div>

      <header className="site-header">
        <a className="wordmark" href="#" aria-label="TimeLetter 首页">
          <SealMark />
          <span>
            <strong>TimeLetter</strong>
            <small>给未来的一封信</small>
          </span>
        </a>
        <nav className="main-nav" aria-label="主要导航">
          <a href="#how-it-works">如何使用</a>
          <a href="#moments">写信灵感</a>
          <a href="#themes">信纸主题</a>
          <a href="#faq">常见问题</a>
        </nav>
        <button className="button button-small button-outline nav-cta" onClick={() => startWriting()}>
          开始写信 <span aria-hidden="true">↗</span>
        </button>
        <a className="mobile-nav-cta" href="#moments" aria-label="跳转到写信灵感">开始写信 ↗</a>
      </header>

      {storageMessage && (
        <div className="notice-bar" role="status">
          <span>{storageMessage}</span>
          <button onClick={() => setStorageMessage("")} aria-label="关闭提示">×</button>
        </div>
      )}

      <section className="hero page-wrap" aria-labelledby="hero-title">
        <div className="hero-copy">
          <p className="eyebrow"><span className="eyebrow-rule" /> A NOTE TO YOUR FUTURE SELF</p>
          <h1 id="hero-title">写一封信，<br />寄给<span className="accent-word">未来的自己。</span></h1>
          <p className="hero-description">
            把今天的心事、梦想与期待，留给未来某一天的你。
            让时间替你保存这份温柔的约定。
          </p>
          <div className="hero-actions">
            <button className="button button-primary" onClick={() => startWriting()}>
              写下第一封信 <span aria-hidden="true">↗</span>
            </button>
            <a className="text-link" href="#how-it-works">了解 TimeLetter <span aria-hidden="true">↓</span></a>
          </div>
          <div className="hero-footnote">
            <span className="footnote-stamp" aria-hidden="true">✳</span>
            <span>先在此刻落笔。<br /><em>其余的，交给时间。</em></span>
          </div>
        </div>
        <div className="hero-visual" aria-label="一封写给未来的信的原创插画">
          <div className="visual-orbit orbit-one" />
          <div className="visual-orbit orbit-two" />
          <div className="visual-caption caption-top"><span>一封写给未来的信</span><i>NO. 001</i></div>
          <div className="postcard">
            <div className="postcard-top"><span>TIME CAPSULE</span><span className="postmark">t.</span></div>
            <div className="postcard-rule" />
            <p>To the person<br />I will become,</p>
            <div className="postcard-flower" aria-hidden="true">✳</div>
            <div className="postcard-bottom"><span>— from who I am today</span><span>2026</span></div>
          </div>
          <div className="envelope">
            <div className="envelope-flap" />
            <div className="envelope-lines" />
            <div className="wax-seal"><SealMark /></div>
          </div>
          <div className="visual-caption caption-bottom"><span>TAKE YOUR TIME</span><span className="caption-line" /><i>EST. TODAY</i></div>
          <span className="float-note note-left">today, with love</span>
          <span className="float-note note-right">open when ready</span>
        </div>
      </section>

      <div className="trust-strip">
        <div className="page-wrap trust-inner">
          <span className="trust-title">TimeLetter 的小小约定</span>
          <span><i className="trust-icon">✳</i> 慢下来，好好写</span>
          <span><i className="trust-icon">◷</i> 给未来留一点期待</span>
          <span><i className="trust-icon">♡</i> 这一刻只属于你</span>
          <span className="prototype-chip">本地体验 · 尚无云端服务</span>
        </div>
      </div>

      <section className="section page-wrap" id="how-it-works">
        <div className="section-heading">
          <div>
            <p className="eyebrow"><span className="eyebrow-rule" /> A SMALL RITUAL</p>
            <h2>把此刻，交给<span className="accent-word">时间。</span></h2>
          </div>
          <p>不必写得完美。<br />只要是真实的你，就很好。</p>
        </div>
        <div className="steps-grid">
          {[
            ["01", "落笔此刻", "写下你现在的心情、梦想，或一句只想留给未来的话。", "✎"],
            ["02", "选一个日子", "为这份心意挑选一个未来日期，让期待有了方向。", "◷"],
            ["03", "妥善珍藏", "把这段记忆好好收起，等待那个约定好的日子。", "⌑"],
            ["04", "与自己重逢", "在未来某天，再读一次今天的自己写下的话。", "↗"],
          ].map(([number, title, description, symbol]) => (
            <article className="step-card" key={number}>
              <div className="step-top"><span>{number}</span><span className="step-symbol" aria-hidden="true">{symbol}</span></div>
              <h3>{title}</h3>
              <p>{description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="moments-section" id="moments">
        <div className="page-wrap">
          <div className="section-heading">
            <div>
              <p className="eyebrow"><span className="eyebrow-rule" /> WHERE TO BEGIN</p>
              <h2>想写些什么？<span className="accent-word">从一个念头开始。</span></h2>
            </div>
            <p>选一个小小的开头，<br />剩下的让你的心意慢慢长出来。</p>
          </div>
          <div className="prompts-grid">
            {prompts.map((prompt, index) => (
              <button
                className={`prompt-card prompt-${index + 1}`}
                key={prompt.title}
                onClick={() => startWriting(prompt)}
              >
                <span className="prompt-number">0{index + 1} / A LETTER FOR</span>
                <span className="prompt-title">{prompt.title}</span>
                <span className="prompt-arrow" aria-hidden="true">↗</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="section page-wrap themes-section" id="themes">
        <div className="section-heading">
          <div>
            <p className="eyebrow"><span className="eyebrow-rule" /> PAPER & ENVELOPE</p>
            <h2>一封信，也有它的<span className="accent-word">模样。</span></h2>
          </div>
          <p>六种原创主题的视觉方向。<br />为你的故事，挑一张信纸。</p>
        </div>
        <div className="themes-grid">
          {themes.map((theme) => (
            <article className="theme-card" key={theme.name}>
              <div className={`theme-art ${theme.className}`}>
                <span className="theme-stamp">{theme.mark}</span>
                <span className="theme-envelope" aria-hidden="true"><i /></span>
                <span className="theme-flower" aria-hidden="true">✳</span>
              </div>
              <div className="theme-meta"><h3>{theme.name}</h3><span>{theme.label}</span></div>
            </article>
          ))}
        </div>
        <p className="theme-note">主题插画为 CSS 原创构成；选择主题的完整编辑流程正在开发中。</p>
      </section>

      <section className="drafts-section" id="drafts">
        <div className="page-wrap drafts-layout">
          <div>
            <p className="eyebrow"><span className="eyebrow-rule" /> YOUR WORDS, YOUR DEVICE</p>
            <h2>写下的每个字，<br />都值得<span className="accent-word">被好好珍藏。</span></h2>
            <p className="drafts-copy">在这台设备上继续你的故事。当前演示仅使用本机浏览器存储，不会上传内容；请勿填写真实隐私或把它当作云端备份。</p>
            <button className="button button-primary" onClick={() => startWriting()}>开始写一封信 <span aria-hidden="true">↗</span></button>
          </div>
          <div className="draft-list-card">
            <div className="draft-list-heading">
              <div><span className="draft-list-kicker">SAVED ON THIS DEVICE</span><h3>你的信笺</h3></div>
              <span className="draft-count">{drafts.length.toString().padStart(2, "0")}</span>
            </div>
            {!hydrated ? (
              <p className="empty-drafts">正在读取这台设备上的草稿…</p>
            ) : drafts.length === 0 ? (
              <div className="empty-drafts"><span className="empty-icon">✳</span><p>还没有落笔的信。</p><span>第一封信，会从一句话开始。</span></div>
            ) : (
              <ul className="draft-list">
                {drafts.map((draft) => (
                  <li className="draft-row" key={draft.id}>
                    <button className="draft-open" onClick={() => resumeDraft(draft)}>
                      <span className="draft-envelope-icon" aria-hidden="true">✉</span>
                      <span className="draft-info"><strong>{draft.title || "未命名的信"}</strong><small>更新于 {formatDate(draft.updatedAt)}</small></span>
                    </button>
                    <button className="draft-delete" onClick={() => deleteDraft(draft.id)} aria-label={`删除草稿：${draft.title || "未命名的信"}`}>×</button>
                  </li>
                ))}
              </ul>
            )}
            <div className="draft-list-footer">草稿只保存在当前浏览器 · <a href="#faq">了解更多</a></div>
          </div>
        </div>
      </section>

      <section className="faq-section page-wrap" id="faq">
        <div className="faq-heading">
          <p className="eyebrow"><span className="eyebrow-rule" /> BEFORE YOU BEGIN</p>
          <h2>关于这段<span className="accent-word">时间。</span></h2>
          <p>先说清楚，再放心落笔。</p>
        </div>
        <div className="faq-list">
          {faqs.map((item, index) => (
            <details className="faq-item" key={item.question} open={index === 0}>
              <summary><span className="faq-index">0{index + 1}</span><span>{item.question}</span><span className="faq-plus">+</span></summary>
              <p>{item.answer}</p>
            </details>
          ))}
        </div>
      </section>

      <footer className="site-footer">
        <div className="page-wrap footer-main">
          <a className="wordmark footer-brand" href="#">
            <SealMark />
            <span><strong>TimeLetter</strong><small>给未来的一封信</small></span>
          </a>
          <p>时间会改变很多事情，<br />也会替你保存一些事情。</p>
          <div className="footer-links"><a href="#how-it-works">如何使用</a><a href="#themes">信纸主题</a><a href="#faq">常见问题</a></div>
          <a className="footer-back" href="#">回到此刻 ↑</a>
        </div>
        <div className="page-wrap footer-legal"><span>© 2026 TimeLetter · 独立原型，品牌名称使用前需完成商标检索</span><span>尚未上线 · 无真实邮件、账号或云端服务</span></div>
      </footer>

      {writing && letter && (
        <div className="composer-backdrop" role="presentation" onMouseDown={(event) => {
          if (event.target === event.currentTarget) closeComposer();
        }}>
          <section className="composer" role="dialog" aria-modal="true" aria-labelledby="composer-title">
            <div className="composer-header">
              <div><p className="eyebrow"><span className="eyebrow-rule" /> A LETTER TO THE FUTURE</p><h2 id="composer-title">此刻，写给未来。</h2></div>
              <button className="composer-close" onClick={closeComposer} aria-label="关闭写信窗口">×</button>
            </div>
            <p className="composer-disclaimer">本地演示：内容只保存在此设备的浏览器中，没有真实服务器时间锁。请勿填写敏感信息。</p>
            <label className="field-label" htmlFor="letter-title">给这封信一个名字</label>
            <input id="letter-title" className="letter-input" maxLength={100} placeholder="例如：写给一年后的我" value={letter.title} onChange={(event) => updateLetter("title", event.target.value)} />
            <div className="two-fields">
              <div><label className="field-label" htmlFor="sender-name">寄信人</label><input id="sender-name" className="letter-input" maxLength={80} placeholder="此刻的你" value={letter.senderName} onChange={(event) => updateLetter("senderName", event.target.value)} /></div>
              <div><label className="field-label" htmlFor="recipient-name">收信人</label><input id="recipient-name" className="letter-input" maxLength={80} placeholder="未来的自己" value={letter.recipientName} onChange={(event) => updateLetter("recipientName", event.target.value)} /></div>
            </div>
            <label className="field-label" htmlFor="letter-body">想对未来说些什么？ <span>{letter.body.length} / 30000</span></label>
            <textarea id="letter-body" className="letter-textarea" maxLength={30000} placeholder="亲爱的未来的我，&#10;&#10;此刻的我，想把这些话留给你……" value={letter.body} onChange={(event) => updateLetter("body", event.target.value)} />
            <div className="date-picker-row">
              <div><label className="field-label" htmlFor="unlock-date">希望在什么时候读到这封信？</label><input id="unlock-date" className="letter-input date-input" type="date" min={toLocalDateString(addCalendarDays(new Date(), 1))} value={letter.unlockAt} onChange={(event) => updateLetter("unlockAt", event.target.value)} /></div>
              <div className="quick-dates" aria-label="快捷开启时间">
                <button onClick={() => selectTime(1, "months")}>一个月后</button>
                <button onClick={() => selectTime(1, "years")}>一年后</button>
                <button onClick={() => selectTime(10, "years")}>十年后</button>
              </div>
            </div>
            {fieldErrors.length > 0 && <p className="form-error" role="alert">{fieldErrors[0]}</p>}
            <div className="composer-footer">
              <span className="save-status" role="status">{saveMessage || "输入内容将自动保存在这台设备"}</span>
              <button className="button button-primary" onClick={saveDraft}>保存本地草稿 <span aria-hidden="true">↗</span></button>
            </div>
            <p className="composer-lock-note">{isLetterReady(letter.unlockAt) ? "日期已到，但本演示不会自动解锁或发送邮件。" : `心意的日期：${formatDate(letter.unlockAt)} · 此日期仅作本机记录，不构成真实时间锁。`}</p>
          </section>
        </div>
      )}
    </main>
  );
}
