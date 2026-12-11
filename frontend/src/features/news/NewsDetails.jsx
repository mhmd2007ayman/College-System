import React, { useState, useEffect, useMemo } from "react";
import { useParams, Link } from "react-router-dom";
import toast from "react-hot-toast";
import api from "../../api/axios";
import {
  FaRegNewspaper, FaChevronLeft, FaRegCalendarAlt,
  FaRegUser, FaRegEye, FaRegClock, FaShareAlt,
  FaFacebookF, FaTwitter, FaLinkedinIn, FaWhatsapp,
  FaRegCopy, FaCheck
} from "react-icons/fa";
import "../../styles/News/News.css";
import { BASE_URL } from '../../config/env';

const sanitizeHtml = (html) => {
  if (!html) return "";
  const div = document.createElement("div");
  div.innerHTML = html;
  div.querySelectorAll("script, iframe").forEach(el => el.remove());
  div.querySelectorAll("*").forEach(el => {
    for (const attr of el.attributes) {
      if (attr.name.startsWith("on")) el.removeAttribute(attr.name);
    }
  });
  return div.innerHTML;
};

const calculateReadingTime = (html) => {
  const text = html.replace(/<[^>]*>/g, "");
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
};

const safeCopy = async (text) => {
  try {
    if (navigator?.clipboard?.writeText && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {}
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

const ArticleSkeleton = () => (
  <div className="bsu-news-article-card">
    <div className="bsu-news-skeleton bsu-news-skeleton-line" style={{ width: 100 }} />
    <div className="bsu-news-skeleton bsu-news-skeleton-line bsu-news-skeleton-lg" />
    <div className="bsu-news-skeleton bsu-news-skeleton-line bsu-news-skeleton-lg" />
    <div className="bsu-news-skeleton bsu-news-skeleton-img" style={{ height: 300, borderRadius: 24, marginBottom: 20 }} />
    <div className="bsu-news-skeleton bsu-news-skeleton-line" />
    <div className="bsu-news-skeleton bsu-news-skeleton-line" />
  </div>
);

const NewsDetails = () => {
  const { slug } = useParams();
  const [news, setNews] = useState(null);
  const [loading, setLoading] = useState(true);
  const [copySuccess, setCopySuccess] = useState(false);
  const [imageError, setImageError] = useState(false);
  const [readingProgress, setReadingProgress] = useState(0);

  useEffect(() => {
    let cancelled = false;
    const fetchNews = async () => {
      setLoading(true);
      try {
        const res = await api.get(`/news/${encodeURIComponent(slug)}`);
        if (!cancelled && res?.data?.news) setNews(res.data.news);
      } catch (err) {
        if (!cancelled) console.error(err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    fetchNews();
    return () => { cancelled = true; };
  }, [slug]);

  useEffect(() => {
    const onScroll = () => {
      const h = document.documentElement;
      const scrolled = h.scrollTop;
      const total = h.scrollHeight - h.clientHeight;
      setReadingProgress(total > 0 ? (scrolled / total) * 100 : 0);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const sanitizedContent = useMemo(() => {
    if (!news?.content) return "";
    return sanitizeHtml(String(news.content));
  }, [news?.content]);

  const readingTime = useMemo(() => {
    if (!news?.content) return 1;
    return calculateReadingTime(news.content);
  }, [news?.content]);

  const share = (platform) => {
    if (!news) return;
    const url = encodeURIComponent(window.location.href);
    const title = encodeURIComponent(news.title || "");
    const links = {
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${url}`,
      twitter: `https://twitter.com/intent/tweet?url=${url}&text=${title}`,
      linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${url}`,
      whatsapp: `https://wa.me/?text=${title}%20-%20${url}`,
    };
    const win = window.open(links[platform], "_blank", "noopener,noreferrer");
    if (win) win.opener = null;
  };

  const copyLink = async () => {
    const ok = await safeCopy(window.location.href);
    if (ok) {
      setCopySuccess(true);
      toast.success("تم نسخ الرابط");
      setTimeout(() => setCopySuccess(false), 2000);
    } else {
      toast.error("تعذّر نسخ الرابط");
    }
  };

  if (loading) {
    return (
      <div className="bsu-news-article-container" dir="rtl">
        <ArticleSkeleton />
      </div>
    );
  }

  if (!news) {
    return (
      <div className="bsu-news-article-container" dir="rtl">
        <div className="bsu-news-empty">
          <FaRegNewspaper />
          <h3>الخبر غير موجود</h3>
          <p>ربما تم حذف هذا الخبر أو الرابط غير صحيح.</p>
          <Link to="/news" className="bsu-news-empty-link">العودة إلى الأخبار</Link>
        </div>
      </div>
    );
  }

  const imgSrc = `${BASE_URL}/storage/${news.featured_image}`;

  return (
    <>
      <div className="bsu-news-reading-progress" style={{ width: `${readingProgress}%` }}></div>
      <main className="bsu-news-article-container" dir="rtl">
        <nav className="bsu-news-breadcrumb">
          <Link to="/">الرئيسية</Link> <FaChevronLeft />
          <Link to="/news">الأخبار</Link> <FaChevronLeft />
          <span>{news.category}</span>
        </nav>
        
        <article className="bsu-news-article-card">
          {news.category && <span className="bsu-news-article-category">{news.category}</span>}
          <h1 className="bsu-news-article-title">{news.title}</h1>
          
          <div className="bsu-news-article-meta">
            <div className="bsu-news-meta-item">
              <FaRegCalendarAlt /> {news.published_at ? new Date(news.published_at).toLocaleDateString("ar-EG") : "—"}
            </div>
            <div className="bsu-news-meta-item">
              <FaRegUser /> {news.author?.name || "الجامعة"}
            </div>
            <div className="bsu-news-meta-item">
              <FaRegEye /> {Number(news.views || 0).toLocaleString("ar-EG")} مشاهدة
            </div>
            <div className="bsu-news-meta-item">
              <FaRegClock /> {readingTime} دقيقة قراءة
            </div>
          </div>
          
          <div className="bsu-news-article-image-wrap">
            <img 
              className="bsu-news-article-image" 
              src={imgSrc} 
              alt={news.title} 
              onError={() => setImageError(true)} 
            />
          </div>
          
          <div 
            className="bsu-news-article-body" 
            dangerouslySetInnerHTML={{ __html: sanitizedContent }} 
          />
          
          <div className="bsu-news-share-section">
            <div className="bsu-news-share-label">
              <FaShareAlt /> شارك هذا الخبر
            </div>
            <div className="bsu-news-share-buttons">
              <button className="bsu-news-share-platform fb" onClick={() => share("facebook")}>
                <FaFacebookF />
              </button>
              <button className="bsu-news-share-platform tw" onClick={() => share("twitter")}>
                <FaTwitter />
              </button>
              <button className="bsu-news-share-platform li" onClick={() => share("linkedin")}>
                <FaLinkedinIn />
              </button>
              <button className="bsu-news-share-platform wa" onClick={() => share("whatsapp")}>
                <FaWhatsapp />
              </button>
              <button className="bsu-news-share-platform" onClick={copyLink}>
                {copySuccess ? <FaCheck /> : <FaRegCopy />}
              </button>
            </div>
            {copySuccess && <span className="bsu-news-copy-success">تم نسخ الرابط!</span>}
          </div>
        </article>
      </main>
    </>
  );
};

export default NewsDetails;