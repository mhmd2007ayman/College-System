<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0"/>
<title>إشعار جديد - منصة BSU</title>
<style>
  @import url('https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;800&display=swap');
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body {
    font-family: 'Cairo', Arial, sans-serif;
    background: #f0f4f8;
    direction: rtl;
    -webkit-font-smoothing: antialiased;
  }
  .wrapper {
    max-width: 600px;
    margin: 32px auto;
    background: white;
    border-radius: 24px;
    overflow: hidden;
    box-shadow: 0 20px 60px rgba(10,46,92,0.12);
  }
 
  /* ── Header ─────────────────────────── */
  .header {
    background: linear-gradient(135deg, #0A2E5C 0%, #1a4a8a 50%, #0A2E5C 100%);
    padding: 40px 32px 32px;
    text-align: center;
    position: relative;
    overflow: hidden;
  }
  .header::before {
    content: '';
    position: absolute;
    top: -50%;
    left: -20%;
    width: 60%;
    height: 200%;
    background: rgba(201,160,61,0.06);
    transform: rotate(-25deg);
  }
  .header::after {
    content: '';
    position: absolute;
    bottom: -30%;
    right: -10%;
    width: 50%;
    height: 150%;
    background: rgba(255,255,255,0.03);
    transform: rotate(15deg);
  }
  .logo-wrap {
    position: relative;
    z-index: 1;
    margin-bottom: 16px;
  }
  .logo-wrap img {
    height: 56px;
    width: auto;
  }
  .header-title {
    position: relative;
    z-index: 1;
    color: #C9A03D;
    font-size: 13px;
    font-weight: 700;
    letter-spacing: 2px;
    text-transform: uppercase;
    background: rgba(201,160,61,0.12);
    display: inline-block;
    padding: 4px 16px;
    border-radius: 20px;
    border: 1px solid rgba(201,160,61,0.3);
  }
 
  /* ── Type Badge ─────────────────────── */
  .type-section {
    padding: 28px 32px 0;
    text-align: center;
  }
  .type-badge {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 10px 24px;
    border-radius: 50px;
    font-size: 15px;
    font-weight: 700;
    margin-bottom: 8px;
  }
  .type-badge.assignment { background: #eff6ff; color: #1d4ed8; border: 1.5px solid #bfdbfe; }
  .type-badge.exam       { background: #fdf4ff; color: #7e22ce; border: 1.5px solid #e9d5ff; }
  .type-badge.regular    { background: #f0fdf4; color: #15803d; border: 1.5px solid #bbf7d0; }
 
  /* ── Sender Card ────────────────────── */
  .sender-section {
    padding: 20px 32px 0;
  }
  .sender-card {
    display: flex;
    align-items: center;
    gap: 14px;
    background: #f8fafc;
    border: 1px solid #e2e8f0;
    border-radius: 16px;
    padding: 16px 20px;
  }
  .sender-avatar {
    width: 52px;
    height: 52px;
    border-radius: 14px;
    object-fit: cover;
    border: 2px solid #C9A03D;
    flex-shrink: 0;
  }
  .sender-avatar-placeholder {
    width: 52px;
    height: 52px;
    border-radius: 14px;
    background: linear-gradient(135deg, #0A2E5C, #1a4a8a);
    display: flex;
    align-items: center;
    justify-content: center;
    color: white;
    font-size: 20px;
    font-weight: 800;
    flex-shrink: 0;
    border: 2px solid #C9A03D;
  }
  .sender-info { flex: 1; }
  .sender-name {
    font-weight: 800;
    color: #0A2E5C;
    font-size: 16px;
    line-height: 1.3;
  }
  .sender-role {
    color: #64748b;
    font-size: 12px;
    font-weight: 600;
    margin-top: 2px;
  }
  .sender-time {
    color: #94a3b8;
    font-size: 11px;
    margin-top: 4px;
  }
 
  /* ── Content Box ────────────────────── */
  .content-section {
    padding: 20px 32px;
  }
  .content-box {
    background: linear-gradient(135deg, #fafbff 0%, #f5f8ff 100%);
    border: 1px solid #e8eef7;
    border-right: 4px solid #0A2E5C;
    border-radius: 16px;
    padding: 20px 22px;
  }
  .content-label {
    font-size: 11px;
    font-weight: 700;
    color: #94a3b8;
    text-transform: uppercase;
    letter-spacing: 1.5px;
    margin-bottom: 10px;
  }
  .content-text {
    color: #1e293b;
    font-size: 15px;
    line-height: 1.8;
    font-weight: 500;
  }
 
  /* ── Reference Link (Assignment/Exam) ─ */
  .reference-section {
    padding: 0 32px 20px;
  }
  .reference-card {
    display: flex;
    align-items: center;
    gap: 14px;
    background: linear-gradient(135deg, #0A2E5C, #1a4a8a);
    border-radius: 16px;
    padding: 16px 20px;
    text-decoration: none;
  }
  .reference-icon {
    width: 44px;
    height: 44px;
    background: rgba(201,160,61,0.2);
    border-radius: 12px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 22px;
    flex-shrink: 0;
  }
  .reference-info { flex: 1; }
  .reference-title {
    color: white;
    font-weight: 700;
    font-size: 14px;
  }
  .reference-sub {
    color: rgba(255,255,255,0.65);
    font-size: 12px;
    margin-top: 2px;
  }
  .reference-arrow {
    color: #C9A03D;
    font-size: 18px;
    font-weight: 800;
  }
 
  /* ── CTA Button ─────────────────────── */
  .cta-section {
    padding: 0 32px 28px;
    text-align: center;
  }
  .cta-btn {
    display: inline-block;
    background: linear-gradient(135deg, #C9A03D, #e8b84b);
    color: #0A2E5C !important;
    text-decoration: none;
    font-weight: 800;
    font-size: 15px;
    padding: 14px 40px;
    border-radius: 50px;
    box-shadow: 0 8px 24px rgba(201,160,61,0.35);
    letter-spacing: 0.3px;
  }
 
  /* ── Divider ────────────────────────── */
  .divider {
    height: 1px;
    background: linear-gradient(90deg, transparent, #e2e8f0, transparent);
    margin: 0 32px;
  }
 
  /* ── Footer ─────────────────────────── */
  .footer {
    padding: 24px 32px 32px;
    text-align: center;
    background: #f8fafc;
  }
  .footer-logo { height: 32px; margin-bottom: 12px; opacity: 0.6; }
  .footer-text {
    color: #94a3b8;
    font-size: 12px;
    line-height: 1.7;
  }
  .footer-text a { color: #0A2E5C; font-weight: 600; text-decoration: none; }
  .footer-links {
    margin-top: 12px;
    display: flex;
    justify-content: center;
    gap: 20px;
  }
  .footer-links a {
    color: #64748b;
    font-size: 12px;
    text-decoration: none;
    font-weight: 600;
  }
 
  /* ── Responsive ─────────────────────── */
  @media (max-width: 600px) {
    .wrapper { margin: 0; border-radius: 0; }
    .header  { padding: 28px 20px 24px; }
    .type-section, .sender-section, .content-section,
    .reference-section, .cta-section { padding-left: 20px; padding-right: 20px; }
    .divider { margin: 0 20px; }
    .footer  { padding: 20px; }
  }
</style>
</head>
<body>
<div class="wrapper">
 
  <!-- Header -->
  <div class="header">
    <div class="logo-wrap">
      <!-- استبدل الـ src بالمسار الحقيقي للوجو -->
      <img src="{{ config('app.url') }}/images/logo.png" alt="BSU" />
    </div>
    <div class="header-title">منصة بني سويف الجامعية</div>
  </div>
 
  <!-- Type Badge -->
  <div class="type-section" style="margin-top: 28px;">
    @if($typeText === 'واجب')
      <div class="type-badge assignment">📘 واجب جديد</div>
    @elseif($typeText === 'امتحان')
      <div class="type-badge exam">📝 امتحان جديد</div>
    @else
      <div class="type-badge regular">📢 منشور جديد</div>
    @endif
    <p style="color:#64748b; font-size:14px; margin-top:8px; font-weight:600;">
      مرحباً {{ $userName }}، لديك تحديث جديد في فصلك الدراسي
    </p>
  </div>
 
  <!-- Sender Card -->
  <div class="sender-section" style="margin-top:16px;">
    <div class="sender-card">
      @if(isset($senderAvatar) && $senderAvatar)
        <img src="{{ $senderAvatar }}" alt="{{ $senderName }}" class="sender-avatar" />
      @else
        <div class="sender-avatar-placeholder">
          {{ mb_substr($senderName ?? 'م', 0, 1) }}
        </div>
      @endif
      <div class="sender-info">
        <div class="sender-name">{{ $senderName ?? 'أحد المعلمين' }}</div>
        <div class="sender-role">
          @if(isset($senderRole) && $senderRole === 'doctor') 🎓 دكتور @else 👤 عضو @endif
        </div>
        <div class="sender-time">🕐 {{ $sentAt ?? now()->locale('ar')->diffForHumans() }}</div>
      </div>
    </div>
  </div>
 
  <!-- Content Box -->
  <div class="content-section" style="margin-top:16px;">
    <div class="content-box">
      <div class="content-label">محتوى المنشور</div>
      <div class="content-text">{{ $contentText }}</div>
    </div>
  </div>
 
  <!-- Reference Link (Assignment or Exam) -->
  @if(isset($referenceLink) && $referenceLink)
  <div class="reference-section">
    <a href="{{ $referenceLink }}" class="reference-card" target="_blank">
      <div class="reference-icon">
        @if($typeText === 'واجب') 📘 @else 📝 @endif
      </div>
      <div class="reference-info">
        <div class="reference-title">
          @if($typeText === 'واجب') فتح صفحة الواجب @else فتح صفحة الامتحان @endif
        </div>
        <div class="reference-sub">انقر للانتقال مباشرة</div>
      </div>
      <div class="reference-arrow">←</div>
    </a>
  </div>
  @endif
 
  <!-- CTA Button -->
  <div class="cta-section" style="margin-top:{{ isset($referenceLink) ? '12px' : '0' }};">
    <a href="{{ config('app.frontend_url') }}/notification" class="cta-btn">
      عرض جميع الإشعارات →
    </a>
  </div>
 
  <div class="divider"></div>
 
  <!-- Footer -->
  <div class="footer">
    <img src="{{ config('app.url') }}/images/logo.png" alt="BSU" class="footer-logo" />
    <p class="footer-text">
      هذا البريد أُرسل تلقائياً من منصة بني سويف الجامعية.<br/>
      إذا لم تكن تتوقع هذا البريد، يمكنك تجاهله بأمان.
    </p>
    <div class="footer-links">
      <a href="{{ config('app.frontend_url') }}">الرئيسية</a>
      <a href="{{ config('app.frontend_url') }}/profile">ملفي</a>
      <a href="{{ config('app.frontend_url') }}/notification">الإشعارات</a>
    </div>
    <p style="color:#cbd5e1; font-size:11px; margin-top:16px;">
      © {{ date('Y') }} جامعة بني سويف — جميع الحقوق محفوظة
    </p>
  </div>
 
</div>
</body>
</html>