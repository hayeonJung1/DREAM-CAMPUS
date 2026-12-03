import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight, ArrowUpRight, CalendarCheck, ChevronRight,
  Clock3, FileText, Lock, LogOut, MessageSquarePlus, RefreshCw, Send, Trash2,
  UserRound, X, Camera, CheckCircle2,
} from 'lucide-react';
import api from '../../api/axios.js';
import * as serverStudyApi from '../../api/studyApi.js';
import * as guestStudyApi from '../../api/guestStudyApi.js';
import { resizeImageFile } from '../../utils/appUtils.js';
import { formatDuration, formatTimeOfDay, toDateString } from '../../utils/formatTime.js';
import StudentIdCard from '../../components/common/StudentIdCard.jsx';
import './MyPage.css';

const universityOptions = [
  '서울대학교', '연세대학교', '고려대학교', '성균관대학교', '한양대학교',
  '서강대학교', '중앙대학교', '경희대학교', '한국외국어대학교', '서울시립대학교',
  '건국대학교', '동국대학교', '홍익대학교', '국민대학교', '숭실대학교',
  '세종대학교', '단국대학교', '인하대학교', '아주대학교', '가천대학교',
  '경기대학교', '동양미래대학교',
];

const FEEDBACK_STORAGE_KEY = 'dream_campus_feedback_list';
const ACCOUNT_OVERRIDE_KEY = 'dream_campus_account_override';
const EXAM_RECORDS_STORAGE_KEY = 'dream_campus_exam_records';

function readFeedbackStorage() {
  try {
    const saved = localStorage.getItem(FEEDBACK_STORAGE_KEY);
    if (!saved) return [];
    const parsed = JSON.parse(saved);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeFeedbackStorage(items) {
  try {
    localStorage.setItem(FEEDBACK_STORAGE_KEY, JSON.stringify(items));
  } catch {}
}

function readLocalExamRecords() {
  try {
    const saved = localStorage.getItem(EXAM_RECORDS_STORAGE_KEY);
    if (!saved) return [];
    const parsed = JSON.parse(saved);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeLocalExamRecords(items) {
  try {
    localStorage.setItem(EXAM_RECORDS_STORAGE_KEY, JSON.stringify(items));
  } catch {}
}

function normalizeExamRecord(raw, idx) {
  return {
    id: raw?.id ?? raw?.recordId ?? `exam-rec-${idx}`,
    title:
      raw?.examTitle ||
      raw?.title ||
      raw?.subjectName ||
      raw?.name ||
      '모의고사 채점 기록',
    subject: raw?.subjectName || raw?.subject || raw?.category || '',
    score:
      raw?.score ??
      raw?.totalScore ??
      raw?.earnedPoints ??
      raw?.gradeScore ??
      null,
    maxScore: raw?.maxScore ?? raw?.totalPoints ?? null,
    summaryText: raw?.summary || raw?.resultSummary || raw?.correctSummary || '',
    date:
      raw?.gradedAt ||
      raw?.submittedAt ||
      raw?.createdAt ||
      raw?.date ||
      '',
    source: raw?._source || 'api',
  };
}

function formatRecordDate(value) {
  if (!value) return '';
  const text = String(value).replace('T', ' ');
  return text.length > 16 ? text.slice(0, 16) : text;
}

export default function MyPage({ profile, onProfileChange, authUser, onNavigate, onLogout }) {
  // 1. 학생증 · 목표 설정 모달 상태
  const [isCardModalOpen, setIsCardModalOpen] = useState(false);
  const [draft, setDraft] = useState(profile || {});
  const [notice, setNotice] = useState('');
  const [photoLoading, setPhotoLoading] = useState(false);

  // 2. 개인정보 수정 모달 상태
  const [isAccountModalOpen, setIsAccountModalOpen] = useState(false);
  const [accountOverride, setAccountOverride] = useState(() => {
    try {
      const saved = localStorage.getItem(ACCOUNT_OVERRIDE_KEY);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });
  const [accountForm, setAccountForm] = useState({
    name: '',
    email: '',
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
    university: '',
  });
  const [accountNotice, setAccountNotice] = useState('');

  // 3. 고객센터(건의사항) 모달 상태
  const [isSupportOpen, setIsSupportOpen] = useState(false);
  const [feedbackTitle, setFeedbackTitle] = useState('');
  const [feedbackContent, setFeedbackContent] = useState('');
  const [feedbackNotice, setFeedbackNotice] = useState('');
  const [feedbackList, setFeedbackList] = useState(() => readFeedbackStorage());

  // 4. 최근 채점 기록 모달 상태
  const [isExamRecordsOpen, setIsExamRecordsOpen] = useState(false);
  const [examRecords, setExamRecords] = useState([]);
  const [examRecordsLoading, setExamRecordsLoading] = useState(false);
  const [examRecordsNotice, setExamRecordsNotice] = useState('');

  // 5. 공부 기록 모달 상태
  const [isStudyRecordsOpen, setIsStudyRecordsOpen] = useState(false);
  const [studyDate, setStudyDate] = useState(() => toDateString(new Date()));
  const [studyRecords, setStudyRecords] = useState([]);
  const [studyApiClient, setStudyApiClient] = useState(serverStudyApi);
  const [studyRecordsLoading, setStudyRecordsLoading] = useState(false);
  const [studyRecordsNotice, setStudyRecordsNotice] = useState('');

  const displayName =
    accountOverride?.name?.trim() || profile?.name?.trim() || authUser?.name || '회원';
  const displayEmail =
    accountOverride?.email?.trim() || authUser?.email || '가입 회원 정보';

  const goalText = useMemo(() => {
    const univ = profile?.university?.trim();
    const major = profile?.major?.trim();
    if (univ && major) return `${univ} · ${major}`;
    if (univ) return univ;
    return '목표 미설정';
  }, [profile]);

  // 2027학년도 수능(2027-11-18) 기준 D-Day 계산
  const dDayLabel = useMemo(() => {
    const target = new Date('2027-11-18T00:00:00');
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const diff = Math.ceil((target - today) / (1000 * 60 * 60 * 24));
    if (diff > 0) return `D-${diff}`;
    if (diff === 0) return 'D-DAY';
    return `D+${Math.abs(diff)}`;
  }, []);

  const refreshFeedbackList = () => {
    setFeedbackList(readFeedbackStorage());
  };

  useEffect(() => {
    if (isSupportOpen) {
      refreshFeedbackList();
    }
  }, [isSupportOpen]);

  const loadExamRecords = async () => {
    setExamRecordsLoading(true);
    setExamRecordsNotice('');
    const localRows = readLocalExamRecords().map((item, idx) =>
      normalizeExamRecord({ ...item, _source: 'local' }, `local-${idx}`)
    );

    try {
      const response = await api.get('/exams/records');
      const payload = response?.data?.data ?? response?.data ?? [];
      const apiRows = Array.isArray(payload)
        ? payload.map((item, idx) => normalizeExamRecord({ ...item, _source: 'api' }, `api-${idx}`))
        : [];
      setExamRecords([...localRows, ...apiRows]);
    } catch {
      setExamRecords(localRows);
      if (localRows.length === 0) {
        setExamRecordsNotice('아직 불러올 채점 기록이 없어요. 모의고사 채점 후 기록이 쌓입니다.');
      }
    } finally {
      setExamRecordsLoading(false);
    }
  };

  const openExamRecordsModal = () => {
    setIsExamRecordsOpen(true);
    loadExamRecords();
  };

  const handleDeleteExamRecord = (record) => {
    if (record.source === 'local') {
      const nextLocal = readLocalExamRecords().filter(
        (item, idx) => (item?.id ?? item?.recordId ?? `local-${idx}`) !== record.id
      );
      writeLocalExamRecords(nextLocal);
    }
    setExamRecords((prev) => prev.filter((item) => item.id !== record.id));
    setExamRecordsNotice('채점 기록이 목록에서 제거되었습니다.');
  };

  const loadStudyRecords = async (targetDate = studyDate) => {
    setStudyRecordsLoading(true);
    setStudyRecordsNotice('');

    try {
      let activeClient = serverStudyApi;
      let sessions = [];
      try {
        sessions = await serverStudyApi.getSessions(targetDate, targetDate);
      } catch (err) {
        if (err?.status !== 401) throw err;
        activeClient = guestStudyApi;
        sessions = await guestStudyApi.getSessions(targetDate, targetDate);
      }

      setStudyApiClient(activeClient);
      setStudyRecords(Array.isArray(sessions) ? sessions : []);
    } catch (err) {
      setStudyRecords([]);
      setStudyRecordsNotice(err?.message || '공부 기록을 불러오지 못했어요.');
    } finally {
      setStudyRecordsLoading(false);
    }
  };

  const openStudyRecordsModal = () => {
    const todayStr = toDateString(new Date());
    setStudyDate(todayStr);
    setIsStudyRecordsOpen(true);
    loadStudyRecords(todayStr);
  };

  const handleDeleteStudyRecord = async (record) => {
    const name = record.studySubjectName ?? '자유 공부';
    if (!window.confirm(`${name} ${formatDuration(record.elapsedSeconds)} 기록을 삭제할까요?\n삭제하면 통계에서도 빠져요.`)) {
      return;
    }

    try {
      await studyApiClient.deleteSession(record.sessionId);
      setStudyRecordsNotice('공부 기록이 삭제되었습니다.');
      await loadStudyRecords(studyDate);
    } catch (err) {
      setStudyRecordsNotice(err?.message || '삭제 중 오류가 발생했어요.');
      await loadStudyRecords(studyDate);
    }
  };

  const studyTotalSeconds = studyRecords.reduce(
    (sum, item) => sum + (Number(item.elapsedSeconds) || 0),
    0
  );

  const openCardEditor = () => {
    setDraft({ ...(profile || {}), name: profile?.name ?? displayName });
    setNotice('');
    setIsCardModalOpen(true);
  };

  const openAccountEditor = () => {
    setAccountForm({
      name: displayName === '회원' ? '' : displayName,
      email: authUser?.email || accountOverride?.email || '',
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
      university: profile?.university || '',
    });
    setAccountNotice('');
    setIsAccountModalOpen(true);
  };

  const updateDraft = (field, value) => {
    setDraft((previous) => ({ ...previous, [field]: value }));
  };

  const handlePhotoChange = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setPhotoLoading(true);
    setNotice('사진을 처리하고 있어...');
    try {
      const photo = await resizeImageFile(file);
      updateDraft('photo', photo);
      setNotice('프로필 사진을 등록했어.');
    } catch (error) {
      setNotice(error.message || '사진을 등록하지 못했어. 다른 파일을 선택해 줘.');
    } finally {
      setPhotoLoading(false);
      event.target.value = '';
    }
  };

  const saveCardProfile = (event) => {
    event.preventDefault();
    onProfileChange?.(draft);
    if (draft.name?.trim()) {
      const nextOverride = { ...accountOverride, name: draft.name.trim() };
      setAccountOverride(nextOverride);
      try {
        localStorage.setItem(ACCOUNT_OVERRIDE_KEY, JSON.stringify(nextOverride));
      } catch {}
    }
    setIsCardModalOpen(false);
  };

  const saveAccountInfo = (event) => {
    event.preventDefault();
    const trimmedName = accountForm.name.trim();
    const trimmedEmail = accountForm.email.trim();

    if (!trimmedName) {
      setAccountNotice('이름을 입력해 주세요.');
      return;
    }
    if (!trimmedEmail) {
      setAccountNotice('아이디(이메일)를 입력해 주세요.');
      return;
    }
    if (accountForm.newPassword || accountForm.confirmPassword) {
      if (accountForm.newPassword.length < 4) {
        setAccountNotice('새 비밀번호는 4자 이상으로 입력해 주세요.');
        return;
      }
      if (accountForm.newPassword !== accountForm.confirmPassword) {
        setAccountNotice('새 비밀번호와 비밀번호 확인이 일치하지 않습니다.');
        return;
      }
    }

    const nextOverride = {
      ...accountOverride,
      name: trimmedName,
      email: trimmedEmail,
    };
    setAccountOverride(nextOverride);
    try {
      localStorage.setItem(ACCOUNT_OVERRIDE_KEY, JSON.stringify(nextOverride));
    } catch {}

    onProfileChange?.({
      ...(profile || {}),
      name: trimmedName,
      university: accountForm.university.trim(),
    });

    setAccountNotice('개인정보가 저장되었습니다!');
    setTimeout(() => {
      setIsAccountModalOpen(false);
    }, 500);
  };

  const handleSubmitFeedback = (event) => {
    event.preventDefault();
    if (!feedbackTitle.trim() || !feedbackContent.trim()) {
      setFeedbackNotice('제목과 건의 내용을 모두 입력해 주세요.');
      return;
    }

    const currentList = readFeedbackStorage();
    const newItem = {
      id: Date.now(),
      category: '일반 문의',
      title: feedbackTitle.trim(),
      content: feedbackContent.trim(),
      author: displayName,
      email: displayEmail,
      date: new Date().toLocaleDateString('ko-KR'),
      createdAt: new Date().toISOString(),
      status: '접수됨',
      reply: '',
    };

    const nextList = [newItem, ...currentList];
    setFeedbackList(nextList);
    writeFeedbackStorage(nextList);

    setFeedbackTitle('');
    setFeedbackContent('');
    setFeedbackNotice('건의사항이 정상적으로 접수되었습니다!');
  };

  const handleDeleteFeedback = (targetId) => {
    const nextList = readFeedbackStorage().filter((item) => item.id !== targetId);
    setFeedbackList(nextList);
    writeFeedbackStorage(nextList);
    setFeedbackNotice('건의사항이 삭제되었습니다.');
  };

  const openPage = (page) => {
    if (typeof onNavigate === 'function') onNavigate(page);
  };

  return (
    <div className="page-content subpage-content dc-mypage dc-mypage-v2">
      <header className="dc-mypage-heading" style={{ marginBottom: '26px' }}>
        <span>DREAM CAMPUS · MY PAGE</span>
        <h1>나의 마이페이지</h1>
        <p>{displayName}님, 오늘도 목표를 향해 한 걸음!</p>
      </header>

      {/* 1. 상단 프로필 카드 */}
      <section className="dc-account-summary" aria-label="회원 정보" style={{ marginBottom: '34px' }}>
        <div className="dc-account-main" style={{ paddingTop: '24px', paddingBottom: '24px' }}>
          <div className="dc-account-avatar">
            {profile?.photo ? <img src={profile.photo} alt="프로필 사진" /> : <UserRound size={43} strokeWidth={1.9} />}
          </div>
          <div className="dc-account-identity">
            <h2>{displayName}님</h2>
            <p>{displayEmail}</p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '8px' }}>
              <span className="dc-learning-badge">{goalText}</span>
              <span className="dc-learning-badge">수능 {dDayLabel}</span>
            </div>
          </div>
          <button type="button" className="dc-account-edit-button" onClick={openCardEditor}>
            학생증 · 목표 설정 <ArrowRight size={17} />
          </button>
        </div>
      </section>

      {/* 2. 나의 학습 현황 (가로 3개, 여백 확대) */}
      <section className="dc-learning-section" style={{ marginBottom: '38px' }}>
        <h2 style={{ marginBottom: '16px' }}>나의 학습 현황</h2>
        <div
          className="dc-learning-grid"
          style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: '18px' }}
        >
          <button
            type="button"
            className="dc-learning-card"
            onClick={openExamRecordsModal}
            style={{ padding: '24px 22px', minHeight: '154px', gap: '10px' }}
          >
            <div className="dc-learning-card-top">
              <FileText className="dc-learning-icon" size={38} strokeWidth={2} />
            </div>
            <span className="dc-learning-title">모의고사 성적</span>
            <span className="dc-learning-description">최근 채점 기록 확인</span>
            <ArrowUpRight className="dc-learning-arrow" size={22} />
          </button>

          <button
            type="button"
            className="dc-learning-card"
            onClick={() => openPage('notes')}
            style={{ padding: '24px 22px', minHeight: '154px', gap: '10px' }}
          >
            <div className="dc-learning-card-top">
              <CalendarCheck className="dc-learning-icon" size={38} strokeWidth={2} />
            </div>
            <span className="dc-learning-title">오답노트</span>
            <span className="dc-learning-description">작성한 오답노트 확인</span>
            <ArrowUpRight className="dc-learning-arrow" size={22} />
          </button>

          <button
            type="button"
            className="dc-learning-card"
            onClick={openStudyRecordsModal}
            style={{ padding: '24px 22px', minHeight: '154px', gap: '10px' }}
          >
            <div className="dc-learning-card-top">
              <Clock3 className="dc-learning-icon" size={38} strokeWidth={2} />
            </div>
            <span className="dc-learning-title">학습 기록</span>
            <span className="dc-learning-description">공부 기록 확인</span>
            <ArrowUpRight className="dc-learning-arrow" size={22} />
          </button>
        </div>
      </section>

      {/* 3. 계정 관리 */}
      <section className="dc-account-management" style={{ marginBottom: '34px' }}>
        <h2 style={{ marginBottom: '16px' }}>계정 관리</h2>
        <div className="dc-account-menu">
          <button type="button" className="dc-account-menu-row" onClick={openAccountEditor} style={{ paddingTop: '18px', paddingBottom: '18px' }}>
            <Lock size={24} className="dc-account-menu-icon" />
            <span>개인정보 수정</span>
            <ChevronRight size={23} className="dc-account-menu-chevron" />
          </button>

          <button
            type="button"
            className="dc-account-menu-row"
            style={{ paddingTop: '18px', paddingBottom: '18px' }}
            onClick={() => {
              refreshFeedbackList();
              setFeedbackNotice('');
              setIsSupportOpen(true);
            }}
          >
            <MessageSquarePlus size={24} className="dc-account-menu-icon" />
            <span>고객센터 · 건의사항 남기기</span>
            <ChevronRight size={23} className="dc-account-menu-chevron" />
          </button>

          <button type="button" className="dc-account-menu-row" onClick={() => onLogout?.()} style={{ paddingTop: '18px', paddingBottom: '18px' }}>
            <LogOut size={24} className="dc-account-menu-icon" />
            <span>로그아웃</span>
            <ChevronRight size={23} className="dc-account-menu-chevron" />
          </button>
        </div>
      </section>

      <footer className="page-footer" style={{ marginTop: '24px' }}>DREAM CAMPUS <span>나의 꿈을 향한 시작</span></footer>

      {/* 모달 0-A: 최근 채점 기록 관리 */}
      {isExamRecordsOpen && (
        <div className="dc-profile-modal-backdrop" role="presentation" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setIsExamRecordsOpen(false);
        }}>
          <section className="dc-profile-modal dc-support-modal" role="dialog" aria-modal="true" aria-labelledby="dc-exam-records-title">
            <div className="dc-profile-modal-heading">
              <div>
                <span className="eyebrow">MOCK EXAM RECORDS</span>
                <h2 id="dc-exam-records-title">최근 채점 기록</h2>
                <p>저장된 모의고사 채점 이력을 확인하거나 새 시험을 풀러 갈 수 있어요.</p>
              </div>
              <button type="button" className="dc-profile-modal-close" onClick={() => setIsExamRecordsOpen(false)} aria-label="닫기">
                <X size={22} />
              </button>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', marginBottom: '12px', flexWrap: 'wrap' }}>
              <button
                type="button"
                className="dc-profile-cancel-button"
                onClick={loadExamRecords}
                disabled={examRecordsLoading}
                style={{ padding: '6px 12px', fontSize: '0.85rem', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
              >
                <RefreshCw size={14} /> 기록 새로고침
              </button>
              <button
                type="button"
                className="dc-save-profile-button"
                onClick={() => {
                  setIsExamRecordsOpen(false);
                  openPage('mock');
                }}
              >
                모의고사 풀서비스 가기 <ArrowUpRight size={16} />
              </button>
            </div>

            {examRecordsNotice && <p className="dc-profile-notice" role="status">{examRecordsNotice}</p>}

            <div className="dc-feedback-history">
              {examRecordsLoading ? (
                <p className="dc-feedback-empty">채점 기록을 불러오고 있습니다...</p>
              ) : examRecords.length === 0 ? (
                <p className="dc-feedback-empty">아직 등록된 채점 기록이 없습니다. 모의고사 풀서비스에서 채점을 진행해 보세요.</p>
              ) : (
                <ul className="dc-feedback-list">
                  {examRecords.map((record) => (
                    <li key={record.id} className="dc-feedback-item">
                      <div className="dc-feedback-item-top">
                        <strong>{record.title}</strong>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          {record.score !== null && record.score !== undefined && record.score !== '' && (
                            <span className="dc-feedback-status">
                              {record.score}점{record.maxScore ? ` / ${record.maxScore}점` : ''}
                            </span>
                          )}
                          <button
                            type="button"
                            className="dc-profile-cancel-button"
                            onClick={() => handleDeleteExamRecord(record)}
                            aria-label={`${record.title} 채점 기록 삭제`}
                            style={{ padding: '2px 7px', fontSize: '0.75rem' }}
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </div>
                      {record.subject && <p style={{ margin: '4px 0 0' }}>과목: {record.subject}</p>}
                      {record.summaryText && <p style={{ margin: '4px 0 0' }}>{record.summaryText}</p>}
                      {record.date && <small>{formatRecordDate(record.date)}</small>}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>
        </div>
      )}

      {/* 모달 0-B: 공부 기록 확인 */}
      {isStudyRecordsOpen && (
        <div className="dc-profile-modal-backdrop" role="presentation" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setIsStudyRecordsOpen(false);
        }}>
          <section className="dc-profile-modal dc-support-modal" role="dialog" aria-modal="true" aria-labelledby="dc-study-records-title">
            <div className="dc-profile-modal-heading">
              <div>
                <span className="eyebrow">STUDY RECORDS</span>
                <h2 id="dc-study-records-title">공부 기록</h2>
                <p>저장된 공부 기록을 확인하거나 스터디 타이머로 이동할 수 있어요.</p>
              </div>
              <button type="button" className="dc-profile-modal-close" onClick={() => setIsStudyRecordsOpen(false)} aria-label="닫기">
                <X size={22} />
              </button>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', marginBottom: '12px', flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <input
                  type="date"
                  value={studyDate}
                  max={toDateString(new Date())}
                  onChange={(e) => {
                    if (!e.target.value) return;
                    setStudyDate(e.target.value);
                    loadStudyRecords(e.target.value);
                  }}
                />
                <button
                  type="button"
                  className="dc-profile-cancel-button"
                  onClick={() => loadStudyRecords(studyDate)}
                  disabled={studyRecordsLoading}
                  style={{ padding: '6px 10px', fontSize: '0.82rem', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                >
                  <RefreshCw size={13} /> 새로고침
                </button>
              </div>
              <button
                type="button"
                className="dc-save-profile-button"
                onClick={() => {
                  setIsStudyRecordsOpen(false);
                  openPage('timer');
                }}
              >
                스터디 타이머 가기 <ArrowUpRight size={16} />
              </button>
            </div>

            {studyRecordsNotice && <p className="dc-profile-notice" role="status">{studyRecordsNotice}</p>}

            <div className="dc-feedback-history">
              {studyRecordsLoading ? (
                <p className="dc-feedback-empty">공부 기록을 불러오고 있습니다...</p>
              ) : studyRecords.length === 0 ? (
                <p className="dc-feedback-empty">이 날은 공부 기록이 없어요.</p>
              ) : (
                <>
                  <p style={{ margin: '0 0 8px', fontSize: '0.88rem' }}>
                    이 날 공부 <strong>{formatDuration(studyTotalSeconds)}</strong> · {studyRecords.length}번
                  </p>
                  <ul className="dc-feedback-list">
                    {studyRecords.map((record) => (
                      <li key={record.sessionId} className="dc-feedback-item">
                        <div className="dc-feedback-item-top">
                          <strong>{record.studySubjectName ?? '자유 공부'}</strong>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <span className="dc-feedback-status">{formatDuration(record.elapsedSeconds)}</span>
                            {record.endedAt && (
                              <button
                                type="button"
                                className="dc-profile-cancel-button"
                                onClick={() => handleDeleteStudyRecord(record)}
                                aria-label="기록 삭제"
                                style={{ padding: '2px 7px', fontSize: '0.75rem' }}
                              >
                                <Trash2 size={13} />
                              </button>
                            )}
                          </div>
                        </div>
                        <small>
                          {formatTimeOfDay(record.startedAt)} ~{' '}
                          {record.endedAt ? formatTimeOfDay(record.endedAt) : '진행 중'}
                          {record.totalPausedSeconds > 0 ? ` · 쉼 ${formatDuration(record.totalPausedSeconds)}` : ''}
                        </small>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </div>
          </section>
        </div>
      )}

      {/* 모달 1: 학생증 · 목표 설정 */}
      {isCardModalOpen && (
        <div className="dc-profile-modal-backdrop" role="presentation" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setIsCardModalOpen(false);
        }}>
          <section className="dc-profile-modal" role="dialog" aria-modal="true" aria-labelledby="dc-card-modal-title">
            <div className="dc-profile-modal-heading">
              <div>
                <span className="eyebrow">STUDENT ID &amp; GOAL</span>
                <h2 id="dc-card-modal-title">학생증 · 목표 설정</h2>
                <p>목표 대학과 사진을 입력하면 나만의 미래 대학생 학생증이 완성돼요.</p>
              </div>
              <button type="button" className="dc-profile-modal-close" onClick={() => setIsCardModalOpen(false)} aria-label="닫기">
                <X size={22} />
              </button>
            </div>

            <form onSubmit={saveCardProfile} className="dc-profile-edit-form">
              <div className="dc-profile-edit-fields">
                <label className="dc-form-field">
                  이름
                  <input
                    type="text"
                    value={draft.name ?? ''}
                    onChange={(event) => updateDraft('name', event.target.value)}
                    maxLength={20}
                    placeholder="이름을 입력해 줘"
                  />
                </label>

                <label className="dc-form-field">
                  목표 대학
                  <input
                    list="dc-university-options"
                    type="text"
                    value={draft.university || ''}
                    onChange={(event) => updateDraft('university', event.target.value)}
                    maxLength={40}
                    placeholder="예: 고려대학교"
                  />
                  <datalist id="dc-university-options">
                    {universityOptions.map((university) => <option value={university} key={university} />)}
                  </datalist>
                </label>

                <label className="dc-form-field">
                  목표 학과
                  <input
                    type="text"
                    value={draft.major || ''}
                    onChange={(event) => updateDraft('major', event.target.value)}
                    maxLength={40}
                    placeholder="예: 컴퓨터소프트웨어학과"
                  />
                </label>

                <label className="dc-form-field">
                  입학 예정 연도
                  <input
                    type="number"
                    min="2026"
                    max="2035"
                    value={draft.admissionYear || ''}
                    onChange={(event) => updateDraft('admissionYear', event.target.value)}
                    placeholder="예: 2027"
                  />
                </label>

                <div className="dc-form-field dc-photo-field">
                  <span>프로필 사진</span>
                  <div className="dc-photo-controls">
                    <label className="dc-upload-button">
                      <input type="file" accept="image/*" onChange={handlePhotoChange} disabled={photoLoading} />
                      <span><Camera size={15} /> {photoLoading ? '사진 처리 중...' : '사진 선택'}</span>
                    </label>
                    {draft.photo && (
                      <button type="button" className="dc-remove-photo" onClick={() => updateDraft('photo', '')}>사진 삭제</button>
                    )}
                  </div>
                  <small>사진은 카드 크기에 맞춰 자동으로 줄여 저장해.</small>
                </div>
                {notice && <p className="dc-profile-notice" role="status">{notice}</p>}
              </div>

              <div className="dc-student-preview-wrap">
                <div className="dc-student-preview-heading">
                  <span className="eyebrow">YOUR FUTURE CAMPUS</span>
                  <strong>미래 대학생 학생증</strong>
                </div>
                <div className="dc-print-area"><StudentIdCard profile={{ ...draft, name: draft.name ?? displayName }} /></div>
                <button type="button" className="dc-print-button" onClick={() => window.print()}>
                  학생증 인쇄하기 <FileText size={15} />
                </button>
              </div>

              <div className="dc-profile-edit-actions">
                <button type="button" className="dc-profile-cancel-button" onClick={() => setIsCardModalOpen(false)}>취소</button>
                <button type="submit" className="dc-save-profile-button" disabled={photoLoading}>
                  저장하기 <CheckCircle2 size={17} />
                </button>
              </div>
            </form>
          </section>
        </div>
      )}

      {/* 모달 2: 개인정보 수정 */}
      {isAccountModalOpen && (
        <div className="dc-profile-modal-backdrop" role="presentation" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setIsAccountModalOpen(false);
        }}>
          <section className="dc-profile-modal dc-support-modal" role="dialog" aria-modal="true" aria-labelledby="dc-account-modal-title">
            <div className="dc-profile-modal-heading">
              <div>
                <span className="eyebrow">MY ACCOUNT</span>
                <h2 id="dc-account-modal-title">개인정보 수정</h2>
                <p>이름, 아이디(이메일), 비밀번호 및 목표 대학 정보를 변경할 수 있어요.</p>
              </div>
              <button type="button" className="dc-profile-modal-close" onClick={() => setIsAccountModalOpen(false)} aria-label="닫기">
                <X size={22} />
              </button>
            </div>

            <form onSubmit={saveAccountInfo} className="dc-support-form">
              <label className="dc-form-field">
                이름
                <input
                  type="text"
                  value={accountForm.name}
                  onChange={(e) => setAccountForm((prev) => ({ ...prev, name: e.target.value }))}
                  maxLength={20}
                  placeholder="이름을 입력해 주세요"
                />
              </label>

              <label className="dc-form-field">
                아이디 (이메일)
                <input
                  type="email"
                  value={accountForm.email}
                  onChange={(e) => setAccountForm((prev) => ({ ...prev, email: e.target.value }))}
                  maxLength={60}
                  placeholder="example@email.com"
                />
              </label>

              <label className="dc-form-field">
                현재 비밀번호
                <input
                  type="password"
                  value={accountForm.currentPassword}
                  onChange={(e) => setAccountForm((prev) => ({ ...prev, currentPassword: e.target.value }))}
                  placeholder="비밀번호 변경 시 현재 비밀번호 입력"
                />
              </label>

              <label className="dc-form-field">
                새 비밀번호
                <input
                  type="password"
                  value={accountForm.newPassword}
                  onChange={(e) => setAccountForm((prev) => ({ ...prev, newPassword: e.target.value }))}
                  placeholder="변경할 새 비밀번호 (4자 이상)"
                />
              </label>

              <label className="dc-form-field">
                새 비밀번호 확인
                <input
                  type="password"
                  value={accountForm.confirmPassword}
                  onChange={(e) => setAccountForm((prev) => ({ ...prev, confirmPassword: e.target.value }))}
                  placeholder="새 비밀번호를 한 번 더 입력해 주세요"
                />
              </label>

              <label className="dc-form-field">
                목표 대학
                <input
                  list="dc-account-univ-options"
                  type="text"
                  value={accountForm.university}
                  onChange={(e) => setAccountForm((prev) => ({ ...prev, university: e.target.value }))}
                  maxLength={40}
                  placeholder="예: 서울대학교"
                />
                <datalist id="dc-account-univ-options">
                  {universityOptions.map((university) => <option value={university} key={university} />)}
                </datalist>
              </label>

              {accountNotice && <p className="dc-profile-notice" role="status">{accountNotice}</p>}

              <div className="dc-support-actions" style={{ gap: '9px' }}>
                <button type="button" className="dc-profile-cancel-button" onClick={() => setIsAccountModalOpen(false)}>
                  취소
                </button>
                <button type="submit" className="dc-save-profile-button">
                  변경사항 저장 <CheckCircle2 size={16} />
                </button>
              </div>
            </form>
          </section>
        </div>
      )}

      {/* 모달 3: 고객센터 · 건의사항 */}
      {isSupportOpen && (
        <div className="dc-profile-modal-backdrop" role="presentation" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setIsSupportOpen(false);
        }}>
          <section className="dc-profile-modal dc-support-modal" role="dialog" aria-modal="true" aria-labelledby="dc-support-modal-title">
            <div className="dc-profile-modal-heading">
              <div>
                <span className="eyebrow">CUSTOMER CENTER</span>
                <h2 id="dc-support-modal-title">고객센터 · 건의사항</h2>
                <p>서비스 이용 중 불편한 점이나 추가되었으면 하는 기능을 남겨주세요.</p>
              </div>
              <button type="button" className="dc-profile-modal-close" onClick={() => setIsSupportOpen(false)} aria-label="닫기">
                <X size={22} />
              </button>
            </div>

            <form onSubmit={handleSubmitFeedback} className="dc-support-form">
              <label className="dc-form-field">
                건의 제목
                <input
                  type="text"
                  value={feedbackTitle}
                  onChange={(e) => setFeedbackTitle(e.target.value)}
                  maxLength={50}
                  placeholder="예: 탐구 선택과목 모의고사 추가 건의"
                />
              </label>

              <label className="dc-form-field">
                상세 내용
                <textarea
                  rows={4}
                  value={feedbackContent}
                  onChange={(e) => setFeedbackContent(e.target.value)}
                  maxLength={400}
                  placeholder="개선 의견이나 건의하실 내용을 자유롭게 적어주세요."
                />
              </label>

              {feedbackNotice && <p className="dc-profile-notice" role="status">{feedbackNotice}</p>}

              <div className="dc-support-actions">
                <button type="submit" className="dc-save-profile-button">
                  건의 등록하기 <Send size={15} />
                </button>
              </div>
            </form>

            <div className="dc-feedback-history">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h3>내가 남긴 건의 내역 ({feedbackList.length})</h3>
                <button type="button" className="dc-profile-cancel-button" onClick={refreshFeedbackList} style={{ padding: '4px 10px', fontSize: '0.8rem' }}>
                  답변 새로고침
                </button>
              </div>
              {feedbackList.length === 0 ? (
                <p className="dc-feedback-empty">아직 등록된 건의사항이 없습니다.</p>
              ) : (
                <ul className="dc-feedback-list">
                  {feedbackList.map((item, idx) => (
                    <li key={item.id ?? `fb-${idx}`} className="dc-feedback-item">
                      <div className="dc-feedback-item-top">
                        <strong>{item.title}</strong>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <span className="dc-feedback-status">{item.status || '접수됨'}</span>
                          <button
                            type="button"
                            className="dc-profile-cancel-button"
                            onClick={() => handleDeleteFeedback(item.id)}
                            aria-label={`${item.title} 건의사항 삭제`}
                            style={{ padding: '2px 7px', fontSize: '0.75rem' }}
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </div>
                      <p>{item.content}</p>
                      {item.reply ? (
                        <div className="dc-feedback-reply" style={{ marginTop: '8px', padding: '8px 10px', borderRadius: '8px', background: '#f5f7ff' }}>
                          <strong style={{ display: 'block', fontSize: '0.8rem', marginBottom: '2px' }}>관리자 답변</strong>
                          <p style={{ margin: 0, fontSize: '0.88rem' }}>{item.reply}</p>
                        </div>
                      ) : (
                        <small style={{ display: 'block', marginTop: '4px', opacity: 0.75 }}>답변 대기 중</small>
                      )}
                      <small>{item.date || (item.createdAt ? String(item.createdAt).slice(0, 10) : '')}</small>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}