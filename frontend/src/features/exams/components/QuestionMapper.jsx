import { createQuestion, uploadQuestionPhoto } from '../../../api/services/exams';

/** سؤال الفورم المحلي → شكل الباك (single / multi / tf / essay) */
export const toApiQuestion = (q) => {
  const base = { body: q.text, points: Number(q.grade) || 1, difficulty: 'medium' };

  if (q.type === 'essay') return { ...base, type: 'essay', options: [] };

  if (q.type === 'tf') {
    const isTrue = q.tfCorrect === 'true';
    return {
      ...base,
      type: 'tf',
      options: [
        { text: 'صح', is_correct: isTrue },
        { text: 'خطأ', is_correct: !isTrue },
      ],
    };
  }

  const options = q.options
    .map((text, i) => ({ text: text.trim(), is_correct: q.correctAnswers.includes(i) }))
    .filter((o) => o.text !== '');

  return { ...base, type: q.multipleCorrect ? 'multi' : 'single', options };
};

/** exam_question من الباك → شكل الفورم المحلي */
export const fromApiExamQuestion = (eq) => {
  const qu = eq.question;
  const base = {
    id: `q-${qu.id}`,
    question_id: qu.id,
    text: qu.body,
    grade: Number(eq.points),
    required: true,
    image: qu.photos?.[0]?.url ?? null, // 👈 صورة السؤال من الباك
  };

  if (qu.type === 'essay') return { ...base, type: 'essay' };

  if (qu.type === 'tf') {
    const correct = qu.options?.find((o) => o.is_correct);
    return { ...base, type: 'tf', tfCorrect: correct?.text === 'صح' ? 'true' : 'false' };
  }

  return {
    ...base,
    type: 'mcq',
    multipleCorrect: qu.type === 'multi',
    options: (qu.options || []).map((o) => o.text),
    correctAnswers: (qu.options || []).reduce((acc, o, i) => (o.is_correct ? [...acc, i] : acc), []),
  };
};

/**
 * يحفظ الأسئلة الجديدة في الـ bank ويرجّع [{question_id, points}].
 * مبيرفعش الصور هنا: الـ policy بتحتاج السؤال يكون جوه امتحان الأول.
 * question_id بيتكتب على الكائن نفسه، فلو أعدت المحاولة مانكررش الأسئلة.
 */
export const persistQuestions = async (list) => {
  const rows = [];
  for (const q of list) {
    if (!q.question_id) {
      const created = await createQuestion(toApiQuestion(q));
      q.question_id = created.id;
    }
    rows.push({ question_id: q.question_id, points: Number(q.grade) || 1 });
  }
  return rows;
};

/**
 * يرفع صور الأسئلة بعد ما الامتحان اتحفظ.
 * بيتخطى اللي اترفع قبل كده. يرجّع عدد الصور اللي فشلت ورسالة أول خطأ.
 */
export const uploadPendingPhotos = async (list) => {
  let failed = 0;
  let message = '';
  for (const q of list) {
    if (!q.question_id || !q.imageFile || q.photoUploaded) continue;
    try {
      await uploadQuestionPhoto(q.question_id, q.imageFile);
      q.photoUploaded = true;
    } catch (err) {
      failed += 1;
      message ||=
        err.response?.data?.errors?.photo?.[0] ||
        err.response?.data?.message ||
        'فشل رفع الصورة';
    }
  }
  return { failed, message };
};