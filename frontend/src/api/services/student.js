import { listAllClassrooms } from './classrooms';
import { listClassroomAssignments, getMySubmission } from './assignments';
import { listMyAttempts } from './attempts';
import api from '../axios';

// الباك مفيهوش /student/* endpoints، فبنجمّع البيانات من endpoints الفصول.
// فصول الطالب في joined_classrooms (classrooms = اللي بيملكها).
export const listJoinedClassrooms = async () => (await listAllClassrooms()).joined;

export const PASS_PERCENT = 50; // الباك مفيهوش درجة نجاح، فده افتراض

export const percentOf = (attempt) =>
  attempt.total_points > 0 ? Math.round((Number(attempt.score) / attempt.total_points) * 100) : 0;

// واجبات لسه مفتوحة ومتسلّمتش (publications)
export const listUpcomingAssignments = async () => {
  const classrooms = await listJoinedClassrooms();
  const pages = await Promise.all(
    classrooms.map((c) => listClassroomAssignments(c.id).catch(() => ({ data: [] })))
  );
  const now = Date.now();
  const open = pages
    .flatMap((p) => p.data || [])
    .filter((p) => !p.due_at || new Date(p.due_at).getTime() > now);
  const withSub = await Promise.all(
    open.map(async (p) => ({ p, sub: await getMySubmission(p.id).catch(() => null) }))
  );
  return withSub
    .filter((x) => !x.sub)
    .map(({ p }) => ({
      id: p.id, // id الـ publication
      title: p.assignment?.title,
      description: p.assignment?.description,
      due_date: p.due_at,
      classroom: p.classroom,
    }));
};

// امتحانات الفصول اللي الطالب منضم لها (sittings)
export const listClassroomExamsForStudent = async () => {
  const classrooms = await listJoinedClassrooms();
  const lists = await Promise.all(
    classrooms.map((c) =>
      api
        .get(`/classrooms/${c.id}/exams`)
        .then((r) => (r.data.exams || []).map((e) => ({ ...e, classroom: c })))
        .catch(() => [])
    )
  );
  return lists.flat();
};

/**
 * available: امتحانات deadline بتاعها لسه ماعدّاش ومتسلّمتش (مفتوحة دلوقتي أو جاية)
 * past:      المحاولات المسلّمة
 */
export const buildExamBuckets = (sittings, attempts, now = Date.now()) => {
  const byPublication = new Map(attempts.map((a) => [a.classroom_exam_id, a]));
  const available = sittings
    .filter((s) => new Date(s.end_at).getTime() > now)
    .map((s) => ({
      ...s,
      attempt: byPublication.get(s.id) || null,
      isOpen: new Date(s.start_at).getTime() <= now,
    }))
    .filter((s) => !s.attempt?.submitted_at)
    .sort((a, b) => new Date(a.start_at) - new Date(b.start_at));
  const past = attempts.filter((a) => a.submitted_at);
  return { available, past };
};

export const loadStudentExams = async () => {
  const [sittings, attempts] = await Promise.all([listClassroomExamsForStudent(), listMyAttempts()]);
  return { ...buildExamBuckets(sittings, attempts), attempts };
};