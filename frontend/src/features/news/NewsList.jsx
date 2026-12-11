import React, { useState, useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import api from "../../api/axios";
import { 
  FaBolt, FaSearch, FaTimes, FaNewspaper, 
  FaRegFolderOpen, FaRegCalendarAlt, FaRegEye, 
  FaArrowLeft, FaShareAlt 
} from "react-icons/fa";
import "../../styles/News/News.css";
import { BASE_URL } from '../../config/env';

const CATEGORIES = ["الكل", "أكاديمية", "فعاليات", "إعلانات", "ابتكار", "رياضية"];

const stripHtml = (html) => {
  if (!html) return "";
  const tmp = document.createElement("div");
  tmp.innerHTML = html;
  return tmp.textContent || tmp.innerText || "";
};

const NewsCard = ({ item, onCopy }) => {
  const [imgError, setImgError] = useState(false);
  const imgSrc = `${BASE_URL}/storage/${item.featured_image}`;
  
  const excerpt = useMemo(() => {
    if (item.excerpt) return item.excerpt;
    if (!item.content) return "";
    const text = stripHtml(item.content).trim();
    return text.length > 140 ? text.slice(0, 140) + "…" : text;
  }, [item.excerpt, item.content]);

  const formattedDate = useMemo(() => {
    if (!item.published_at) return "";
    try {
      return new Date(item.published_at).toLocaleDateString("ar-EG", {
        year: "numeric",
        month: "long",
        day: "numeric",
      });
    } catch {
      return "";
    }
  }, [item.published_at]);

  return (
    <article className="bsu-news-card">
      <Link to={`/news/${item.slug}`} className="bsu-news-card-img-link">
        <div className="bsu-news-card-img-wrap">
          <img
            className="bsu-news-card-img"
            src={imgSrc}
            alt={item.title || "صورة الخبر"}
            loading="lazy"
            onError={() => setImgError(true)}
          />
          {item.category && <span className="bsu-news-card-category">{item.category}</span>}
        </div>
      </Link>
      <div className="bsu-news-card-body">
        <div className="bsu-news-card-meta">
          <span><FaRegCalendarAlt /> {formattedDate}</span>
          <span><FaRegEye /> {Number(item.views || 0).toLocaleString("ar-EG")} مشاهدة</span>
        </div>
        <h3 className="bsu-news-card-title">
          <Link to={`/news/${item.slug}`}>{item.title}</Link>
        </h3>
        {excerpt && <p className="bsu-news-card-excerpt">{excerpt}</p>}
        <div className="bsu-news-card-footer">
          <Link to={`/news/${item.slug}`} className="bsu-news-read-more">
            قراءة المزيد <FaArrowLeft />
          </Link>
          <button type="button" className="bsu-news-share-btn" onClick={() => onCopy(item.slug)}>
            <FaShareAlt />
          </button>
        </div>
      </div>
    </article>
  );
};

const NewsCardSkeleton = () => (
  <div className="bsu-news-card bsu-news-skeleton-card">
    <div className="bsu-news-skeleton bsu-news-skeleton-img" />
    <div className="bsu-news-card-body">
      <div className="bsu-news-skeleton bsu-news-skeleton-line bsu-news-skeleton-sm" />
      <div className="bsu-news-skeleton bsu-news-skeleton-line bsu-news-skeleton-lg" />
      <div className="bsu-news-skeleton bsu-news-skeleton-line" />
      <div className="bsu-news-skeleton bsu-news-skeleton-line" />
    </div>
  </div>
);

const safeCopy = async (text) => {
  try {
    if (navigator?.clipboard?.writeText && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch { /* fallback */ }
  try {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
};

const NewsList = () => {
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState("الكل");
  const [query, setQuery] = useState("");

  useEffect(() => {
    let cancelled = false;
    const fetchNews = async () => {
      setLoading(true);
      try {
        const res = await api.get(`/news?category=${category === "الكل" ? "" : encodeURIComponent(category)}`);
        if (!cancelled) {
          const data = res?.data?.news?.data || res?.data?.news || [];
          setNews(Array.isArray(data) ? data : []);
        }
      } catch (err) {
        if (!cancelled) {
          console.error(err);
          toast.error("فشل تحميل الأخبار");
          setNews([]);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    fetchNews();
    return () => { cancelled = true; };
  }, [category]);

  const handleCopy = async (slug) => {
    const url = `${window.location.origin}/news/${encodeURIComponent(slug)}`;
    const ok = await safeCopy(url);
    if (ok) toast.success("تم نسخ الرابط");
    else toast.error("تعذّر نسخ الرابط");
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return news;
    return news.filter((n) =>
      [n.title, n.excerpt, n.category].filter(Boolean).some(v => String(v).toLowerCase().includes(q))
    );
  }, [news, query]);

  return (
    <main className="bsu-news-page" dir="rtl">
      <section className="bsu-news-hero">
        <div className="bsu-news-hero-inner">
          <span className="bsu-news-hero-badge"><FaBolt /> آخر الأخبار</span>
          <h1 className="bsu-news-hero-title">أخبار وفعاليات الجامعة</h1>
          <p className="bsu-news-hero-sub">تابع أحدث الإعلانات الأكاديمية، الفعاليات، وإنجازات المجتمع الجامعي.</p>
          <div className="bsu-news-search">
            <FaSearch className="bsu-news-search-icon" />
            <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="ابحث في الأخبار..." />
            {query && (
              <button className="bsu-news-search-clear" onClick={() => setQuery("")}>
                <FaTimes />
              </button>
            )}
          </div>
        </div>
      </section>

      <nav className="bsu-news-categories">
        {CATEGORIES.map(cat => (
          <button 
            key={cat} 
            className={`bsu-news-cat-btn ${category === cat ? "active" : ""}`} 
            onClick={() => setCategory(cat)}
          >
            {cat}
          </button>
        ))}
      </nav>

      <div className="bsu-news-section-header">
        <div className="bsu-news-section-title">
          <FaNewspaper />
          <h2>آخر الأخبار والتحديثات</h2>
        </div>
      </div>

      <div className="bsu-news-grid">
        {loading ? (
          Array.from({ length: 6 }).map((_, i) => <NewsCardSkeleton key={i} />)
        ) : filtered.length === 0 ? (
          <div className="bsu-news-empty bsu-news-full-span">
            <FaRegFolderOpen />
            <h3>لا توجد أخبار</h3>
            <p>لم نعثر على أي خبر مطابق في هذا القسم.</p>
          </div>
        ) : (
          filtered.map(item => <NewsCard key={item.id || item.slug} item={item} onCopy={handleCopy} />)
        )}
      </div>
    </main>
  );
};

export default NewsList;