import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import api from '../../../api/axios';

import {
  FaArrowRight, FaTrophy, FaChartLine, FaUser,
  FaPercentage, FaClock, FaSpinner, FaEye
} from 'react-icons/fa';
import '../../../styles/Exams/ExamResults.css';
import { BASE_URL } from '../../../config/env';
 
/**
 * صفحة نتائج الامتحان (للمدرس)
 * Route: /exam-results/:id
 * تعرض قائمة الطلاب مع رابط لمراجعة إجابات كل طالب
 */
const ExamResultsPage = () => {
  const { id } = useParams();
  const [results, setResults] = useState([]);
  const [quiz, setQuiz] = useState(null);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
 
  useEffect(() => {
    const fetchResults = async () => {
      try {
        const res = await api.get(`/quizzes/${id}/results`);
        setQuiz(res.data.quiz);
        setResults(res.data.results);
        setStats(res.data.stats);
      } catch (err) {
        toast.error(err.response?.data?.message || 'فشل تحميل النتائج');
      } finally {
        setLoading(false);
      }
    };
    fetchResults();
  }, [id]);
 
  if (loading) return (
    <div className="bsu-results-page">
   
      <div className="bsu-results-loading">
        <FaSpinner className="spin-icon" />
        <p>جاري تحميل النتائج...</p>
      </div>
    </div>
  );
 
  return (
    <div className="bsu-results-page">

      <ToastContainer position="top-center" rtl />
      <main className="bsu-results-main">
        <div className="bsu-results-container">
 
          <div className="bsu-results-header">
            <Link to="/Exams" className="bsu-results-back">
              <FaArrowRight /> العودة للامتحانات
            </Link>
            <h1><FaChartLine /> نتائج الامتحان</h1>
            <p className="bsu-results-subtitle">{quiz?.title} — {quiz?.subject}</p>
          </div>
 
          {stats && (
            <div className="bsu-stats-grid">
              <div className="bsu-stat-card">
                <FaUser />
                <span className="bsu-stat-value">{stats.total_students}</span>
                <span className="bsu-stat-label">عدد الطلاب</span>
              </div>
              <div className="bsu-stat-card">
                <FaChartLine />
                <span className="bsu-stat-value">{stats.average_score?.toFixed(1)}</span>
                <span className="bsu-stat-label">المعدل</span>
              </div>
              <div className="bsu-stat-card">
                <FaTrophy />
                <span className="bsu-stat-value">{stats.highest_score}</span>
                <span className="bsu-stat-label">أعلى درجة</span>
              </div>
              <div className="bsu-stat-card">
                <FaPercentage />
                <span className="bsu-stat-value">{stats.pass_rate?.toFixed(0)}%</span>
                <span className="bsu-stat-label">نسبة النجاح</span>
              </div>
            </div>
          )}
 
          <div className="bsu-results-table-wrap">
            <table className="bsu-results-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>الطالب</th>
                  <th>البريد</th>
                  <th>الدرجة</th>
                  <th>النسبة</th>
                  <th>الحالة</th>
                  <th>تاريخ التسليم</th>
                  <th>الإجراءات</th>
                </tr>
              </thead>
              <tbody>
                {results.length === 0 ? (
                  <tr>
                    <td colSpan="8" className="bsu-results-empty">لا توجد نتائج بعد</td>
                  </tr>
                ) : (
                  results.map((result, idx) => (
                    <tr key={result.id} className={idx < 3 ? 'bsu-results-top' : ''}>
                      <td>{idx + 1}</td>
                      <td>
                        <div className="bsu-results-student">
                          <img
                            src={result.student?.avatar
                              ? `${BASE_URL}/storage/${result.student.avatar}`
                              : '/default-avatar.png'}
                            alt={result.student?.name}
                            onError={(e) => e.target.src = '/default-avatar.png'}
                          />
                          <span>{result.student?.name}</span>
                        </div>
                      </td>
                      <td>{result.student?.email}</td>
                      <td className="bsu-results-score">{result.score} / {result.total_marks}</td>
                      <td>
                        <div className="bsu-results-percentage">
                          <div className="bsu-results-bar" style={{ width: `${result.percentage}%` }} />
                          <span>{result.percentage}%</span>
                        </div>
                      </td>
                      <td>
                        <span className={`bsu-results-status ${result.percentage >= 50 ? 'pass' : 'fail'}`}>
                          {result.percentage >= 50 ? '✅ ناجح' : '❌ راسب'}
                        </span>
                      </td>
                      <td>
                        <FaClock /> {result.submitted_at
                          ? new Date(result.submitted_at).toLocaleString('ar-EG')
                          : '—'}
                      </td>
                      <td>
                        {/* ✅ رابط لصفحة مراجعة إجابات الطالب */}
                        <Link
                          to={`/exam/${id}/student/${result.student?.id}`}
                          className="btn btn-sm btn-outline-info"
                          title="مراجعة الإجابات"
                        >
                          <FaEye /> مراجعة
                        </Link>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
};
 
export default ExamResultsPage;