import { useEffect, useState } from 'react';
import { ChevronRight, Landmark } from 'lucide-react';
import UniversityDetailPanel from './UniversityDetailPanel.jsx';
import UniversityListPanel from './UniversityListPanel.jsx';
import './UniversityPage.css';

// 브라우저 기록에 "지금 보는 대학 번호"를 남기는 키
const DETAIL_KEY = 'dreamCampusUniversityDetail';

export default function UniversityPage({ onOpenAuth }) {
  const [detailId, setDetailId] = useState(null);   // null 이면 목록, 번호가 있으면 그 대학의 상세
  // 목록의 검색 조건은 여기서 들고 있어서, 상세를 보고 돌아와도 검색어와 페이지가 그대로 남는다
  const [query, setQuery] = useState({ tab: 'all', keyword: '', category: '', page: 0 });

  // 브라우저 뒤로가기/앞으로가기: 기록에 담긴 대학 번호에 맞춰 상세와 목록을 바꾼다
  useEffect(() => {
    const handlePopState = (event) => {
      setDetailId(event.state?.[DETAIL_KEY] ?? null);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const openDetail = (id) => {
    window.history.pushState(
      { ...(window.history.state || {}), [DETAIL_KEY]: id },
      '',
      window.location.href,
    );
    setDetailId(id);
  };

  // "목록으로" 버튼도 뒤로가기와 같은 길을 쓴다 (기록이 어긋나지 않게)
  const closeDetail = () => {
    if (window.history.state?.[DETAIL_KEY] != null) {
      window.history.back();
    } else {
      setDetailId(null);
    }
  };

  return (
    <div className="page-content subpage-content">
      <div className="breadcrumb">DREAM CAMPUS <ChevronRight size={14} /> 대학교 정보</div>

      <section className="subpage-hero">
        <div className="subpage-icon"><Landmark size={30} /></div>
        <div>
          <span className="eyebrow">UNIVERSITY</span>
          <h1>대학교 정보</h1>
          <p>서울 소재 대학을 찾아보고 위치와 홈페이지를 확인해요. 마음에 드는 대학은 관심 대학으로 저장해 보세요.</p>
        </div>
      </section>

      {detailId === null ? (
        <UniversityListPanel query={query} setQuery={setQuery} onOpen={openDetail} onOpenAuth={onOpenAuth} />
      ) : (
        <UniversityDetailPanel key={detailId} universityId={detailId} onBack={closeDetail} />
      )}
    </div>
  );
}