export const STATUS_MAP = {
    draft:     { label: 'مسودة', cls: 'bg-info' },
    upcoming:  { label: 'قادم',  cls: 'bg-warning text-dark' },
    active:    { label: 'نشط',   cls: 'bg-success' },
    completed: { label: 'منتهي', cls: 'bg-secondary' },
  };
  
  /** حالة نشر واحد (في فصل واحد) حسب الوقت */
  export const getPublicationStatus = (pub, now = new Date()) => {
    if (now < new Date(pub.start_at)) return 'upcoming';
    if (now > new Date(pub.end_at)) return 'completed';
    return 'active';
  };
  
  /**
   * حالة الامتحان كله:
   * - مش منشور في أي فصل           → draft
   * - فيه نشر شغال دلوقتي          → active
   * - فيه نشر جاي                   → upcoming
   * - كل النشرات deadline بتاعها عدّى → completed
   */
  export const getExamStatus = (exam, now = new Date()) => {
    const pubs = exam.publications || [];
    if (pubs.length === 0) return 'draft';
    const states = pubs.map((p) => getPublicationStatus(p, now));
    if (states.includes('active')) return 'active';
    if (states.includes('upcoming')) return 'upcoming';
    return 'completed';
  };